-- Run as database owner. No web admin role or grants to browser writers.
begin;
create schema study;
set local search_path=study,public;
create table boards(id text primary key, name text not null, jurisdiction text not null,
  website text check(website like 'https://%'), published boolean not null default false, unique(name,jurisdiction));
create table academic_years(id text primary key, starts date, ends date, check(starts is null or ends>starts));
create table classes(id smallint primary key check (id between 1 and 12));
insert into classes select generate_series(1,12);
create table streams(id text primary key);
create table languages(id text primary key, native_name text not null);
create table subjects(id text primary key);
create table examinations(id text primary key,title text not null, published boolean not null default false);
create table courses(id bigint generated always as identity primary key, board_id text references boards,
 year_id text references academic_years, class_id smallint references classes, subject_id text not null references subjects,
 language_id text references languages, stream_id text references streams, exam_id text references examinations,
 check(num_nonnulls(board_id,exam_id)<=1), unique nulls not distinct(board_id,year_id,class_id,subject_id,language_id,stream_id,exam_id));
create table chapters(id text primary key, course_id bigint not null references courses, title text not null, position integer check(position>0), unique(course_id,title));
create table topics(id bigint generated always as identity primary key, chapter_id text not null references chapters, title text not null, unique(chapter_id,title));
create table licenses(id text primary key, redistribution boolean not null default false, terms text not null);
create table sources(id bigint generated always as identity primary key,url text unique not null check(url ~ '^https://[^[:space:]]+$'),publisher text not null, license_id text not null references licenses);
create table resources(id text primary key, title text not null, category text not null, chapter_id text references chapters, source_id bigint not null references sources,
 review_state text not null default 'pending' check(review_state in ('pending','checked','rejected')),published boolean not null default false,
 check(not published or review_state='checked'),unique nulls not distinct(source_id,category,chapter_id,title));
create table course_resources(course_id bigint references courses,resource_id text references resources, primary key(course_id,resource_id));
create table textbooks(resource_id text primary key references resources,edition text);
create table videos(resource_id text primary key references resources,duration_seconds integer check(duration_seconds>0));
create table notes(resource_id text primary key references resources,markdown text not null,objective text not null);
create table formulas(id bigint generated always as identity primary key,resource_id text not null references resources,tex text not null,unique(resource_id,tex));
create table questions(id bigint generated always as identity primary key,topic_id bigint references topics,exam_id text references examinations,prompt text not null,explanation text not null,
 check(num_nonnulls(topic_id,exam_id)=1),unique nulls not distinct(topic_id,exam_id,prompt));
create table answers(id bigint generated always as identity primary key,question_id bigint not null references questions,choice text not null,correct boolean not null,unique(question_id,choice));
create unique index one_correct on answers(question_id) where correct;
create table mock_tests(id text primary key,title text not null,exam_id text references examinations,duration_seconds integer not null check(duration_seconds>0));
create table mock_questions(test_id text references mock_tests,question_id bigint references questions,position integer not null check(position>0),primary key(test_id,position),unique(test_id,question_id));
create table verifications(id bigint generated always as identity primary key,source_id bigint not null references sources,checked_at timestamptz not null default now(),status text not null,http_status smallint check(http_status between 100 and 599));
create table content_reports(id bigint generated always as identity primary key,resource_id text references resources,message text not null check(length(message) between 1 and 1800),state text default 'open' check(state in ('open','resolved','dismissed')),created_at timestamptz default now());
create table admin_audit(id bigint generated always as identity primary key,actor text not null default current_user,action text not null,record_key text not null,logged_at timestamptz default now());
create index resources_search on resources using gin(to_tsvector('simple',title));
create index catalog_filter on courses(class_id,subject_id,language_id);
create index link_history on verifications(source_id, checked_at desc);
create index pending_reports on content_reports(state,created_at);
revoke all on schema study from public;
revoke all on all tables in schema study from public;
revoke all on all sequences in schema study from public;
do $$
declare t text;
begin
 for t in select tablename from pg_tables where schemaname='study' loop
  execute format('alter table study.%I enable row level security',t);
  execute format('revoke all on study.%I from anon,authenticated',t);
 end loop;
end $$;
grant usage on schema study to anon,authenticated;
-- Only explicitly approved rows are visible. Draft detail tables stay private.
grant select on boards, resources, examinations to anon,authenticated;
create policy public_boards on boards for select to anon,authenticated using(published);
create policy public_resources on resources for select to anon,authenticated using(published and review_state='checked');
create policy public_exams on examinations for select to anon,authenticated using(published);
commit;
