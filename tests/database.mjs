import { PGlite } from '@electric-sql/pglite'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const db = new PGlite()
await db.exec('create role anon;create role authenticated;')
await db.exec(readFileSync('db/001_catalog.sql', 'utf8'))
await db.exec(
  "insert into study.boards(id,name,jurisdiction,published) values ('a','A','test',true),('b','B','test',false);",
)
await assert.rejects(db.exec('insert into study.classes values(13)'), /check constraint/)
await assert.rejects(
  db.exec("insert into study.boards(id,name,jurisdiction) values ('c','A','test')"),
  /unique/,
)
await db.exec(
  "insert into study.licenses values ('link',false,'Link only');insert into study.sources(url,publisher,license_id) values ('https://example.org','test','link');insert into study.resources(id,title,category,source_id) values ('a','Draft','book',1)",
)
await assert.rejects(db.exec('update study.resources set published=true'), /check constraint/)
for (const role of ['anon', 'authenticated']) {
  await db.exec('set role ' + role)
  assert.deepEqual((await db.query('select id from study.boards')).rows, [{ id: 'a' }])
  assert.equal((await db.query('select * from study.resources')).rows.length, 0)
  for (const sql of [
    'delete from study.boards',
    'select * from study.admin_audit',
    'select * from study.content_reports',
    'update study.resources set published=true',
  ])
    await assert.rejects(db.exec(sql), /permission denied/)
  await db.exec('reset role')
}
console.log(
  'PASS PostgreSQL migration, checks, duplicates, publication constraints, restricted reads and writes for both roles',
)
// Use a session fixture for the Auth identity function. No live service or keys.
await db.exec(`create schema auth;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$ 
 select nullif(current_setting('test.subject',true),'')::uuid
$$;`)
await db.exec(readFileSync('db/002_staff.sql', 'utf8'))
await db.exec(`insert into auth.users values ('00000000-0000-0000-0000-000000000001'),('00000000-0000-0000-0000-000000000002');
insert into study_private.staff values ('00000000-0000-0000-0000-000000000001','editor'),('00000000-0000-0000-0000-000000000002','reviewer');
set role authenticated;`)
const draft =
  "insert into study.resources(id,title,category,source_id) values('sample','Sample','book',1)"
await assert.rejects(db.exec(draft), /Missing staff identity|row-level security/)
await assert.rejects(db.exec('select * from study_private.staff'), /permission denied/)
await db.exec("set test.subject='00000000-0000-0000-0000-000000000001'")
await db.exec(draft)
await assert.rejects(
  db.exec("update study.resources set review_state='checked',published=true where id='sample'"),
  /row-level security/,
)
await db.exec("set test.subject='00000000-0000-0000-0000-000000000002'")
await assert.rejects(db.exec("update study.resources set title='Edited' where id='sample'"), /Reviewers/)
await db.exec(
  "update study.resources set review_state='checked',published=true where id='sample';reset role",
)
assert.equal((await db.query('select * from study.admin_audit')).rows.length, 2)
await db.exec('set role anon')
assert.deepEqual((await db.query('select id from study.resources')).rows, [{ id: 'sample' }])
console.log(
  'PASS optional staff migration with local auth fixture, editor and reviewer isolation and audit',
)
await db.close()
