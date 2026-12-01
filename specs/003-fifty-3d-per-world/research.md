# Research: 003-fifty-3d-per-world

## R1 Why 50
Progression needs difficulty 1..5 and each quest window `[grade-1, grade]` needs >= 8 published questions. Below ~40 approved scenes a world repeats within a session. Decision: minimum 50, target 55 per world to absorb rejections.

## R2 Gap per world
Seed counts read 2026-12-01 from numerix-api `seed/questions/*.json`: echecs 143, medecine 138, histoires 3, francais 3, english 3. Approved counts from the owner brief: espace 72, echecs 44, medecine 18.
- echecs, medecine: many seed questions have no approved scene. Cheapest path is render, review, approve existing questions (no authoring). Medicine has 120 unapproved; 101 re-rendered on `feat/3d-medecine`.
- histoires, francais, english: content authored from scratch plus new archetypes. Largest cost.

## R3 Content design for the new worlds
Chapters of 5 questions share one skill, difficulty 1..5 inside the chapter (existing seed style). 50 questions = 10 chapters, about 2-3 per grade.
- histoires (draft chapters): regions of Africa, countries and capitals (accurate, well known), animals of savanna, forest and Nile, rivers and lakes, instruments (djembe, kora, balafon), markets and counting, textile patterns (kente, bogolan, Ndebele), folk-tale morals (Anansi, hare and tortoise), famous people (Mandela, Wangari Maathai, Miriam Makeba), farming and seasons.
- francais (draft): letters and vowels, syllable counting, first syllable, word to picture, plural -s, order letters, rhymes, sentence order, un/une, the verb.
- english (draft): alphabet, colours, numbers 1-20, animals, body, family, food, classroom objects, simple sentences, opposites.
- Machine check: curated word list with stored syllables; script verifies every syllable or letter count answer. No ambiguous syllabification.

## R4 New 3D archetypes (in `gl3d/scenes`)
letter-blocks, syllable-beads, word-card plus picture-card matcher, sentence-ribbon, Africa map-globe, instrument-stage, market-stall, animal-habitat diorama, pattern-loom, speech-bubble pair. Reuse `kit.ts`, `geo.ts`, `tokens.ts`, `bars.ts`, `chain.ts`, `grid.ts`, `pile.ts` first. Each archetype gets an owner-approved sample before scaling.

## R5 Review cost and constraint
FAST matrix (3 viewports) under the shared render lock `bash C:/nx/lock-acquire.sh <name> 240`; one server only, memory tight. 188 ids x 3 frames = 564 frames per round minimum; plan 1.5 rounds. Reviewers get index slices of 12-17 ids.

## R6 Lessons carried over
Frozen live scenes; seed must satisfy progression rules; a scenes-only world with approved ids plays only approved ids (approved list and seed ship together); picture must match story and answer; no medicine given to people or animals; phone text >= 11 px; voice clips stale for 54 changed lines.

## R7 Curriculum
PFEQ French language of instruction (cycle 1) and English as a second language guide skill choice. Language reviewer verifies against current ministry documents (not fetched in this spec). Exact skill ids recorded in each question `skill` field.
