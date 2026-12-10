-- Code questions: allow a third question type, and keep per-test results
-- (compile output, which tests passed, the learner's own output) with each grade.
-- Hidden test harnesses are NOT stored here: they live in content/code/*.cs on
-- the server, so a signed-in user cannot read the expected answers.

alter table questions drop constraint if exists questions_type_check;
alter table questions add constraint questions_type_check
  check (type in ('mcq', 'open', 'code'));

alter table grades add column if not exists details jsonb;
