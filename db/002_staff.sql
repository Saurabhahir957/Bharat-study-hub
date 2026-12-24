-- Optional Supabase Auth integration. Apply only after 001_catalog.sql.
begin;
create schema study_private;
revoke all on schema study_private from public,anon,authenticated;
create table study_private.staff (
 user_id uuid primary key references auth.users(id) on delete cascade,
 privilege text not null check(privilege in ('editor','reviewer'))
);
alter table study_private.staff enable row level security;
revoke all on study_private.staff from public,anon,authenticated;
-- Membership is provisioned only by the database owner. Keep this schema outside PostgREST.
create function study_private.staff_role() returns text language sql stable security definer
set search_path = '' as $$
 select privilege from study_private.staff where user_id=(select auth.uid()) and (select auth.uid()) is not null
$$;
revoke all on function study_private.staff_role() from public,anon;
grant usage on schema study_private to authenticated;
grant execute on function study_private.staff_role() to authenticated;
grant insert (id,title,category,source_id,chapter_id),update(title,category,chapter_id,source_id,review_state,published)
 on study.resources to authenticated;
create policy staff_read on study.resources for select to authenticated
 using ((select study_private.staff_role()) in ('editor','reviewer'));
create policy staff_draft on study.resources for insert to authenticated
 with check ((select study_private.staff_role())='editor' and not published and review_state='pending');
create policy staff_edit on study.resources for update to authenticated
 using ((select study_private.staff_role())='editor' and not published and review_state='pending')
 with check ((select study_private.staff_role())='editor' and not published and review_state='pending');
create policy staff_review on study.resources for update to authenticated
 using ((select study_private.staff_role())='reviewer')
 with check ((select study_private.staff_role())='reviewer' and (not published or review_state='checked'));
create function study_private.record_change() returns trigger language plpgsql security definer
set search_path = '' as $$
begin
 if (select auth.uid()) is null then
   if current_setting('role',true)='authenticated' then raise exception 'Missing staff identity'; end if;
   return new;
 end if;
 if tg_op='UPDATE' and study_private.staff_role()='reviewer' and
    (old.title,old.source_id,old.category,old.chapter_id) is distinct from
    (new.title,new.source_id,new.category,new.chapter_id) then raise exception 'Reviewers may only change review state and publication'; end if;
 insert into study.admin_audit(actor,action,record_key)
 values((select auth.uid())::text,tg_op||' '||new.review_state||' published='||new.published::text,new.id);
 return new;
end $$;
revoke all on function study_private.record_change() from public,anon,authenticated;
create trigger resource_history before insert or update on study.resources
for each row execute function study_private.record_change();
commit;
