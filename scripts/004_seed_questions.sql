-- Helper: seed questions via a CTE that resolves chapter ids from slugs.
-- We insert ~4 questions per chapter covering easy/medium/hard.

with ch as (
  select c.id as chapter_id, c.slug as chapter_slug, s.slug as subject_slug
  from public.chapters c join public.subjects s on s.id = c.subject_id
)
insert into public.questions (chapter_id, question_text, options, correct_index, solution_text, difficulty)
select ch.chapter_id, q.question_text, q.options::jsonb, q.correct_index, q.solution_text, q.difficulty
from ch
join (values
  -- Physics > Kinematics
  ('physics','kinematics','A particle moves with velocity v = 4t m/s. What is the distance covered in first 3 seconds?','["12 m","18 m","9 m","36 m"]',1,'Distance = ∫0 to 3 of 4t dt = 2t² from 0 to 3 = 18 m.','easy'),
  ('physics','kinematics','A body is thrown vertically upward with velocity 20 m/s. Time to reach the maximum height (g = 10 m/s²)?','["1 s","2 s","3 s","4 s"]',1,'At max height v = 0 → t = u/g = 20/10 = 2 s.','easy'),
  ('physics','kinematics','Two trains move toward each other at 30 m/s and 20 m/s. Initial separation 500 m. Time to meet?','["5 s","10 s","15 s","25 s"]',1,'Relative velocity 50 m/s, t = 500/50 = 10 s.','medium'),
  ('physics','kinematics','A ball is dropped from 80 m. Speed just before hitting the ground (g = 10 m/s²)?','["20 m/s","30 m/s","40 m/s","50 m/s"]',2,'v² = 2gh = 1600 → v = 40 m/s.','medium'),

  -- Physics > Laws of Motion
  ('physics','laws-of-motion','A 5 kg block is pushed with a force of 20 N on a frictionless surface. Acceleration?','["2 m/s²","4 m/s²","5 m/s²","10 m/s²"]',1,'a = F/m = 20/5 = 4 m/s².','easy'),
  ('physics','laws-of-motion','What is the minimum coefficient of static friction required to keep a 2 kg block stationary on a 30° incline?','["0.25","0.58","0.75","1.00"]',1,'μ_min = tan(30°) ≈ 0.577.','medium'),
  ('physics','laws-of-motion','Two masses 3 kg and 2 kg connected by a string over a pulley. Find acceleration (g = 10).','["1 m/s²","2 m/s²","4 m/s²","5 m/s²"]',1,'a = (m1-m2)g/(m1+m2) = 10/5 = 2 m/s².','medium'),

  -- Physics > Work, Energy and Power
  ('physics','work-energy-power','A 2 kg object moves with velocity 5 m/s. Kinetic energy?','["10 J","15 J","25 J","50 J"]',2,'KE = 0.5·m·v² = 0.5·2·25 = 25 J.','easy'),
  ('physics','work-energy-power','A spring with k = 200 N/m is compressed by 10 cm. Potential energy stored?','["0.5 J","1 J","2 J","5 J"]',1,'U = 0.5·k·x² = 0.5·200·(0.1)² = 1 J.','easy'),
  ('physics','work-energy-power','A 1000 kg car accelerates from 0 to 20 m/s in 10 s. Average power?','["10 kW","20 kW","40 kW","100 kW"]',1,'Work = 0.5·1000·400 = 200000 J. P = W/t = 20 kW.','medium'),

  -- Physics > Rotational Motion
  ('physics','rotational-motion','Moment of inertia of a uniform disc of mass M and radius R about its axis?','["MR²","MR²/2","MR²/4","2MR²/5"]',1,'I = MR²/2 for a solid disc about its central axis.','easy'),
  ('physics','rotational-motion','A wheel rotates at 300 rpm. Angular velocity in rad/s?','["10π","5π","20π","π"]',0,'ω = 2π·(300/60) = 10π rad/s.','medium'),

  -- Physics > Thermodynamics
  ('physics','thermodynamics','First law of thermodynamics is a statement of conservation of:','["Momentum","Energy","Mass","Charge"]',1,'ΔU = Q - W expresses conservation of energy.','easy'),
  ('physics','thermodynamics','An ideal gas is compressed isothermally. Its internal energy:','["Increases","Decreases","Remains constant","Becomes zero"]',2,'For an ideal gas at constant T, U depends only on T, so ΔU = 0.','medium'),

  -- Physics > Electrostatics
  ('physics','electrostatics','Two point charges of +2 μC and -2 μC are 1 m apart. Force between them?','["0.036 N","0.36 N","3.6 N","36 N"]',0,'F = kq1q2/r² = 9e9·(2e-6)²/1 = 0.036 N (attractive).','medium'),
  ('physics','electrostatics','Electric field inside a hollow conducting sphere is:','["Zero","Maximum at center","Equal to surface field","Inversely proportional to r"]',0,'Inside a conductor at electrostatic equilibrium, E = 0.','easy'),

  -- Physics > Current Electricity
  ('physics','current-electricity','Two resistors 6 Ω and 3 Ω in parallel. Equivalent resistance?','["2 Ω","4.5 Ω","9 Ω","18 Ω"]',0,'1/R = 1/6 + 1/3 = 1/2 → R = 2 Ω.','easy'),
  ('physics','current-electricity','A 60 W bulb operates at 120 V. Current drawn?','["0.25 A","0.5 A","1 A","2 A"]',1,'I = P/V = 60/120 = 0.5 A.','easy'),

  -- Physics > Modern Physics
  ('physics','modern-physics','The de Broglie wavelength is given by:','["h/p","hp","h·c/E","E/hc"]',0,'λ = h/p, where p is momentum.','easy'),
  ('physics','modern-physics','Threshold frequency of a metal is 5·10¹⁴ Hz. Work function (h = 6.6e-34 Js)?','["1.65 eV","2.06 eV","3.3 eV","4.13 eV"]',1,'φ = hν₀ = 6.6e-34·5e14 ≈ 3.3e-19 J ≈ 2.06 eV.','hard'),

  -- Chemistry > Atomic Structure
  ('chemistry','atomic-structure','Maximum number of electrons that can be accommodated in n = 3 shell?','["8","10","18","32"]',2,'2n² = 2·9 = 18.','easy'),
  ('chemistry','atomic-structure','The quantum number that determines the shape of an orbital is:','["n","l","m","s"]',1,'Azimuthal quantum number l determines shape.','easy'),
  ('chemistry','atomic-structure','Electronic configuration of Cr (Z = 24) is:','["[Ar] 3d⁴ 4s²","[Ar] 3d⁵ 4s¹","[Ar] 3d⁶ 4s⁰","[Ar] 3d³ 4s²"]',1,'Half-filled stability gives [Ar] 3d⁵ 4s¹.','medium'),

  -- Chemistry > Chemical Bonding
  ('chemistry','chemical-bonding','Which molecule has sp³ hybridization on the central atom?','["BF₃","CO₂","CH₄","C₂H₂"]',2,'CH₄ has four equivalent sp³ bonds in a tetrahedral shape.','easy'),
  ('chemistry','chemical-bonding','The shape of SF₆ molecule is:','["Tetrahedral","Trigonal bipyramidal","Octahedral","Square planar"]',2,'SF₆ is sp³d² hybridized, octahedral.','medium'),

  -- Chemistry > Thermodynamics
  ('chemistry','thermodynamics-chem','For a reaction, ΔG = -RT ln K at equilibrium when:','["K = 0","K = 1","K > 1","K < 1"]',2,'ΔG° < 0 implies K > 1 (spontaneous forward).','medium'),
  ('chemistry','thermodynamics-chem','Enthalpy is a:','["Path function","State function","Depends on temperature alone","Depends on volume alone"]',1,'H = U + PV is a state function.','easy'),

  -- Chemistry > Equilibrium
  ('chemistry','equilibrium','For the reaction N₂ + 3H₂ ⇌ 2NH₃, Kp and Kc are related by:','["Kp = Kc","Kp = Kc(RT)","Kp = Kc(RT)⁻²","Kp = Kc(RT)²"]',2,'Δn = 2 − 4 = −2, so Kp = Kc(RT)⁻².','medium'),
  ('chemistry','equilibrium','Le Chatelier''s principle predicts that increasing pressure on N₂ + 3H₂ ⇌ 2NH₃ shifts equilibrium:','["Left","Right","No change","Depends on temperature"]',1,'Fewer moles of gas on the right, so equilibrium shifts right.','easy'),

  -- Chemistry > Organic Basics
  ('chemistry','organic-basics','IUPAC name of CH₃-CH(OH)-CH₃ is:','["1-Propanol","2-Propanol","Propan-1-ol","Methoxyethane"]',1,'OH on middle carbon of 3-carbon chain → propan-2-ol.','easy'),
  ('chemistry','organic-basics','Which of the following is an electrophile?','["NH₃","H₂O","NO₂⁺","OH⁻"]',2,'NO₂⁺ is a classic electrophile.','easy'),

  -- Chemistry > Hydrocarbons
  ('chemistry','hydrocarbons','Addition of HBr to propene gives predominantly:','["1-bromopropane","2-bromopropane","1,2-dibromopropane","no reaction"]',1,'Markovnikov addition gives 2-bromopropane.','easy'),
  ('chemistry','hydrocarbons','Benzene undergoes which type of reaction preferentially?','["Electrophilic addition","Electrophilic substitution","Nucleophilic substitution","Free radical addition"]',1,'Benzene''s aromatic stability favors electrophilic aromatic substitution.','medium'),

  -- Chemistry > Coordination Compounds
  ('chemistry','coordination','Oxidation state of Fe in K₄[Fe(CN)₆] is:','["+1","+2","+3","+4"]',1,'+4 (total) + x + 6(-1) = 0 → x = +2.','medium'),
  ('chemistry','coordination','IUPAC name of [Cu(NH₃)₄]SO₄ is:','["Tetraamminecopper(II) sulfate","Copper ammine sulfate","Tetraamminecuprate sulfate","Sulfato copper ammine"]',0,'Ligand before metal, -ate only for anionic complex. Cu is +2.','medium'),

  -- Mathematics > Sets and Relations
  ('mathematics','sets-relations','If A = {1,2,3} and B = {3,4}, A ∩ B =','["{3}","{1,2,3,4}","{1,2,4}","{}"]',0,'Only 3 is common.','easy'),
  ('mathematics','sets-relations','Number of subsets of a set with 4 elements is:','["8","12","16","32"]',2,'2⁴ = 16.','easy'),

  -- Mathematics > Trigonometry
  ('mathematics','trigonometry','The value of sin(π/2) is:','["0","1","-1","1/2"]',1,'sin 90° = 1.','easy'),
  ('mathematics','trigonometry','If cos θ = 3/5, then sin θ is:','["2/5","3/5","4/5","1/5"]',2,'sin²θ = 1 - 9/25 = 16/25 → sin θ = 4/5.','easy'),
  ('mathematics','trigonometry','tan(15°) equals:','["2 - √3","√3 - 1","(√3 - 1)/(√3 + 1)","2 + √3"]',0,'tan(45° − 30°) = (1 − 1/√3)/(1 + 1/√3) = 2 − √3.','hard'),

  -- Mathematics > Limits
  ('mathematics','calculus-limits','lim x→0 (sin x)/x =','["0","1","∞","does not exist"]',1,'Standard limit = 1.','easy'),
  ('mathematics','calculus-limits','lim x→0 (1 − cos x)/x² =','["0","1/2","1","2"]',1,'Use Taylor: 1 − cos x ≈ x²/2, so limit = 1/2.','medium'),

  -- Mathematics > Differentiation
  ('mathematics','differentiation','d/dx(x² sin x) =','["2x sin x","x² cos x","2x sin x + x² cos x","2x cos x"]',2,'Product rule: f''g + fg''.','easy'),
  ('mathematics','differentiation','Derivative of ln(x) is:','["1/x","x","-1/x","e^x"]',0,'d/dx ln x = 1/x.','easy'),

  -- Mathematics > Integration
  ('mathematics','integration','∫ (2x) dx =','["x² + C","2x² + C","x + C","x²/2 + C"]',0,'Power rule.','easy'),
  ('mathematics','integration','∫₀^π sin x dx =','["0","1","2","π"]',2,'[-cos x]₀^π = 1 - (-1) = 2.','medium'),

  -- Mathematics > Vectors and 3D
  ('mathematics','vectors-3d','If a = i + 2j + 3k and b = 2i − j + k, a·b =','["3","-1","2","7"]',0,'1·2 + 2·(-1) + 3·1 = 2 - 2 + 3 = 3.','easy'),
  ('mathematics','vectors-3d','Magnitude of 3i + 4j is:','["3","4","5","7"]',2,'√(9+16) = 5.','easy'),

  -- Mathematics > Probability
  ('mathematics','probability','Probability of getting a head in a single coin toss?','["0","1/2","1","1/4"]',1,'Fair coin.','easy'),
  ('mathematics','probability','Probability of drawing an ace from a standard deck?','["1/13","1/26","1/52","4/13"]',0,'4/52 = 1/13.','easy'),

  -- Biology > Cell Structure
  ('biology','cell-structure','Powerhouse of the cell is:','["Ribosome","Mitochondria","Golgi apparatus","Nucleus"]',1,'Mitochondria produce ATP.','easy'),
  ('biology','cell-structure','Which organelle is absent in animal cells?','["Mitochondria","Ribosome","Chloroplast","Lysosome"]',2,'Chloroplasts are found in plant cells.','easy'),

  -- Biology > Plant Physiology
  ('biology','plant-physiology','Photosynthesis occurs primarily in:','["Mitochondria","Chloroplasts","Nucleus","Ribosomes"]',1,'Chloroplasts contain chlorophyll.','easy'),
  ('biology','plant-physiology','The opening and closing of stomata is regulated by:','["Epidermal cells","Guard cells","Xylem","Phloem"]',1,'Guard cells flank the stomata.','easy'),

  -- Biology > Human Physiology
  ('biology','human-physiology','Which blood cells are responsible for oxygen transport?','["White blood cells","Red blood cells","Platelets","Plasma cells"]',1,'RBCs contain hemoglobin.','easy'),
  ('biology','human-physiology','Insulin is produced by which cells?','["Alpha cells","Beta cells","Delta cells","Acinar cells"]',1,'Beta cells of the pancreatic islets.','medium'),

  -- Biology > Reproduction
  ('biology','reproduction','In humans, fertilization normally occurs in:','["Uterus","Ovary","Fallopian tube","Vagina"]',2,'Fertilization occurs in the fallopian tube (ampulla).','medium'),
  ('biology','reproduction','The haploid number of chromosomes in humans is:','["23","46","22","44"]',0,'Gametes have n = 23.','easy'),

  -- Biology > Genetics
  ('biology','genetics','The law of segregation was proposed by:','["Darwin","Mendel","Watson","Morgan"]',1,'Mendel''s first law.','easy'),
  ('biology','genetics','DNA replication is:','["Conservative","Semi-conservative","Dispersive","Random"]',1,'Meselson and Stahl showed semi-conservative replication.','medium'),

  -- Biology > Ecology
  ('biology','ecology','Primary producers in an ecosystem are:','["Herbivores","Carnivores","Green plants","Decomposers"]',2,'Plants fix solar energy via photosynthesis.','easy'),
  ('biology','ecology','Which of the following is a greenhouse gas?','["N₂","O₂","CO₂","Ar"]',2,'CO₂ is the primary greenhouse gas of concern.','easy')
) as q(subject_slug, chapter_slug, question_text, options, correct_index, solution_text, difficulty)
  on q.chapter_slug = ch.chapter_slug and q.subject_slug = ch.subject_slug
on conflict do nothing;
