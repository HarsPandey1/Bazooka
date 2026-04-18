-- Subjects shared across JEE and NEET where applicable.
insert into public.subjects (slug, name, exam_track, icon, color, display_order) values
  ('physics',    'Physics',   'both', 'atom',     'blue',   1),
  ('chemistry',  'Chemistry', 'both', 'flask',    'amber',  2),
  ('mathematics','Mathematics','jee', 'sigma',    'indigo', 3),
  ('biology',    'Biology',   'neet', 'leaf',     'emerald',4)
on conflict (slug) do nothing;

-- Chapters per subject. Keep it to a handful that cover the breadth of the syllabus.
with s as (select id, slug from public.subjects)
insert into public.chapters (subject_id, slug, name, display_order)
select s.id, c.slug, c.name, c.display_order
from s
join (values
  -- Physics
  ('physics', 'kinematics',             'Kinematics',                     1),
  ('physics', 'laws-of-motion',         'Laws of Motion',                 2),
  ('physics', 'work-energy-power',      'Work, Energy and Power',         3),
  ('physics', 'rotational-motion',      'Rotational Motion',              4),
  ('physics', 'thermodynamics',         'Thermodynamics',                 5),
  ('physics', 'electrostatics',         'Electrostatics',                 6),
  ('physics', 'current-electricity',    'Current Electricity',            7),
  ('physics', 'modern-physics',         'Modern Physics',                 8),
  -- Chemistry
  ('chemistry', 'atomic-structure',     'Atomic Structure',               1),
  ('chemistry', 'chemical-bonding',     'Chemical Bonding',               2),
  ('chemistry', 'thermodynamics-chem',  'Thermodynamics',                 3),
  ('chemistry', 'equilibrium',          'Equilibrium',                    4),
  ('chemistry', 'organic-basics',       'Organic Chemistry Basics',       5),
  ('chemistry', 'hydrocarbons',         'Hydrocarbons',                   6),
  ('chemistry', 'coordination',         'Coordination Compounds',         7),
  -- Mathematics (JEE)
  ('mathematics', 'sets-relations',     'Sets and Relations',             1),
  ('mathematics', 'trigonometry',       'Trigonometry',                   2),
  ('mathematics', 'calculus-limits',    'Limits and Continuity',          3),
  ('mathematics', 'differentiation',    'Differentiation',                4),
  ('mathematics', 'integration',        'Integration',                    5),
  ('mathematics', 'vectors-3d',         'Vectors and 3D Geometry',        6),
  ('mathematics', 'probability',        'Probability',                    7),
  -- Biology (NEET)
  ('biology', 'cell-structure',         'Cell: Structure and Function',   1),
  ('biology', 'plant-physiology',       'Plant Physiology',               2),
  ('biology', 'human-physiology',       'Human Physiology',               3),
  ('biology', 'reproduction',           'Reproduction',                   4),
  ('biology', 'genetics',               'Genetics and Evolution',         5),
  ('biology', 'ecology',                'Ecology and Environment',        6)
) as c(subject_slug, slug, name, display_order) on c.subject_slug = s.slug
on conflict (subject_id, slug) do nothing;
