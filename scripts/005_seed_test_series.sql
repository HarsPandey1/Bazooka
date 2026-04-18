-- Seed a few test series per track.
insert into public.test_series (slug, title, exam_track, subject_id, duration_minutes, total_questions, description)
select x.slug, x.title, x.exam_track, s.id, x.duration_minutes, x.total_questions, x.description
from (values
  ('jee-physics-full-1',    'JEE Physics Mock Test 1',     'jee',  'physics',    60, 20, 'Full-length mock covering mechanics to modern physics.'),
  ('jee-chemistry-full-1',  'JEE Chemistry Mock Test 1',   'jee',  'chemistry',  60, 20, 'Physical, organic and inorganic. Mixed difficulty.'),
  ('jee-maths-full-1',      'JEE Mathematics Mock Test 1', 'jee',  'mathematics',60, 20, 'Calculus, algebra, vectors, probability.'),
  ('jee-mixed-1',           'JEE Main Sectional 1',         'jee',  null,         90, 30, 'Physics + Chemistry + Math sectional test.'),
  ('neet-biology-full-1',   'NEET Biology Mock Test 1',    'neet', 'biology',    45, 20, 'Covers cell, physiology, genetics, ecology.'),
  ('neet-physics-full-1',   'NEET Physics Mock Test 1',    'neet', 'physics',    45, 20, 'NEET-pattern physics problems.'),
  ('neet-chemistry-full-1', 'NEET Chemistry Mock Test 1',  'neet', 'chemistry',  45, 20, 'NEET-pattern chemistry.'),
  ('neet-mixed-1',          'NEET Grand Test 1',            'neet', null,        180, 50, 'Full-length NEET grand test across all three subjects.')
) as x(slug, title, exam_track, subject_slug, duration_minutes, total_questions, description)
left join public.subjects s on s.slug = x.subject_slug
on conflict (slug) do nothing;

-- Link each test to a set of questions from its subject (or mixed across all for null subject).
-- This is a best-effort link: take the first N questions from the subject's chapters by insertion order.
with numbered as (
  select
    q.id as question_id,
    s.slug as subject_slug,
    row_number() over (partition by s.slug order by q.created_at, q.id) as rn
  from public.questions q
  join public.chapters c on c.id = q.chapter_id
  join public.subjects s on s.id = c.subject_id
)
insert into public.test_questions (test_id, question_id, display_order)
select t.id, n.question_id, n.rn
from public.test_series t
join public.subjects ts on ts.id = t.subject_id
join numbered n on n.subject_slug = ts.slug
where n.rn <= t.total_questions
on conflict do nothing;

-- Mixed tests: pull questions from all subjects for the track.
with pool as (
  select q.id as question_id, s.exam_track, row_number() over (partition by s.exam_track order by random()) as rn
  from public.questions q
  join public.chapters c on c.id = q.chapter_id
  join public.subjects s on s.id = c.subject_id
)
insert into public.test_questions (test_id, question_id, display_order)
select t.id, p.question_id, p.rn
from public.test_series t
join pool p on (
  (t.exam_track = 'jee' and p.exam_track in ('jee','both')) or
  (t.exam_track = 'neet' and p.exam_track in ('neet','both'))
)
where t.subject_id is null and p.rn <= t.total_questions
on conflict do nothing;
