# How WODsmith programs a workout

This page is for anyone who edits the tables in `index.html` (`<script id="wodsmith-data">`) or the engine (`<script id="wodsmith-engine">`).
It separates the CrossFit programming principles the engine follows from the numbers and rules this software adds.

## Established CrossFit programming principles

These come from common CrossFit methodology (CrossFit Level 1 material and standard affiliate programming).

- **Stimulus first.** The engine fixes the stimulus and time domain, then picks movements. It randomizes movements, never the intent.
- **Three modalities.** Every movement is weightlifting (W), gymnastics (G) or monostructural (M). A workout mixes modalities when that serves the stimulus. It does not force all three.
- **Recognizable structures.** Couplets, triplets, chippers, fixed rounds for time, 21-15-9, 15-12-9, 12-9-6, ascending and descending ladders, AMRAP intervals, sets for time with rest, and EMOMs.
- **Complementary pairings.** Push with pull, upper with lower body, knee-dominant with hip-dominant, anterior with posterior chain. Examples are thrusters with pull-ups, deadlifts with push-ups, and running with handstand push-ups.
- **Avoid accidental redundancy.** Movements that load the same local area (grip, shoulders, low back) compound fatigue. Examples are deadlifts with toes-to-bar, and handstand push-ups with dips. Overlap is tolerated more for Muscular Endurance, where repeated local fatigue is the point.
- **Sprint means few transitions.** Short, intense pieces use two or three movements on little equipment.
- **A sprint stays short, or it rests.** CrossFit preserves a sprint stimulus through a short time domain and through the work-to-rest ratio. A long sprint session is a series of short all-out efforts separated by rest, never one continuous piece.
- **Volume grows slower than time.** Local muscular fatigue accumulates, so a piece twice as long does not tolerate twice the reps of one movement. Beginners tolerate less local volume and smaller sets than their slower pace alone implies.
- **Engine means sustainable.** Longer pieces lean on monostructural work and keep local muscular fatigue manageable.
- **Symmetry.** Unilateral movements always get even totals, so each side does equal work.
- **Scale by volume, not load.** Beginners get the same structures with fewer reps and simpler movements. No weights are prescribed.
- **Meaningful cardio.** Calories and distances are rounded to familiar values, and very short efforts are avoided unless the stimulus is a sprint.

## Assumptions this software introduces

Every number below is an estimate chosen for this engine. None is an official CrossFit standard or measured athlete data. Tune them in the data tables.

- **Pace.** Each movement has a sustainable seconds-per-rep (or per calorie or metre) for an intermediate athlete inside a mixed-modal workout. For example, thrusters are 2.8 s, a rowed calorie is 3.6 s and running is 0.33 s per metre. Paces are used only internally and are never displayed.
- **Difficulty multipliers.** Beginner paces are multiplied by 1.7 and advanced paces by 0.85. The beginner value is calibrated so a 20-minute AMRAP of 5 pull-ups, 10 push-ups and 15 air squats estimates about 10 rounds for a beginner and 16 for an intermediate athlete. Difficulty also gates movements through `minLevel` and `maxLevel`, for example jumping pull-ups for beginners only.
- **Fatigue scores.** Each movement carries a local fatigue score of 0 to 3 for grip, shoulder, low back, legs and core. A pair is penalized for the load both movements put on the same area beyond 1, because a 1 is stabilising involvement, not local fatigue. Thrusters with pull-ups overlap nowhere. Deadlifts with toes-to-bar overlap on grip, and handstand push-ups with dips overlap on the shoulders. There is no penalty on an area's total, so load alone is never penalized.
- **Compatibility score.** The engine combines weighted bonuses and penalties for push/pull, upper/lower, knee/hip, anterior/posterior, shared primary patterns, modality mix, average complexity, equipment changes and missing cardio (Engine only). The weights per stimulus live in `STIMULI[*].weights`.
- **Hard redundancy rule.** Two movements with the same primary patterns on the same equipment, such as pull-ups and chest-to-bar, never appear together unless the user requires both.
- **Monostructural limit.** At most one monostructural movement is added automatically (two for Engine), and at least one movement is always weightlifting or gymnastics.
- **Long pieces.** From 25 minutes (`LONG_PIECE`), a couplet's structure weight is multiplied by 0.3 (`longWeight`), so long pieces lean on triplets and chippers. A chipper takes its own 4 to 6 movements, not the stimulus movement limit, because one pass has no repeated transitions.
- **Time domains.** The defaults per stimulus are Sprint 5 to 10 minutes, Balanced and Muscular Endurance 10 to 20, and Engine 15 to 30.
- **Round targets.** One AMRAP round should take 35 to 80 s (Sprint), 70 to 160 s (Balanced), 80 to 180 s (Muscular Endurance) or 100 to 240 s (Engine).
- **Cap fill.** A For Time workout is built to finish in 65 to 85 percent of its cap. It is rejected if the estimate falls outside 50 to 92 percent.
- **EMOM work.** Work fills 40 to 75 percent of each interval, depending on the stimulus, and never more than 85 percent.
- **Sprint limit.** A Sprint piece runs at most 12 minutes without rest (`STIMULI.sprint.maxContinuous`). Past that, only structures marked `rests` qualify: AMRAP intervals, sets for time and EMOMs.
- **Sets for time.** Each set is one pass through the movements, sized to fill 65 to 85 percent of its per-set cap, with 1 to 2 minutes of rest for Sprint.
- **Skill volume.** Ring and bar muscle-ups share a budget of 40 reps per workout, and double-unders have 600, whatever the duration (`SKILL_VOLUME`). Technique on these breaks down before the clock runs out. The engine sizes each round so the budget holds. Pistols are not in the budget, because benchmark Mary programs 10 a round for 20 minutes. They follow the general volume cap.
- **Volume cap.** One movement's total reps may not exceed `reps.max × volumeCap × √(max(1, minutes / 15)) × difficulty volume`. `volumeCap` is 5 (Sprint), 6 (Balanced, Engine) or 6.5 (Muscular Endurance). The difficulty volume is 0.66 (Beginner), 1.05 (Intermediate) or 1.3 (Advanced). For push-ups in a Muscular Endurance piece, this allows about 150 for a beginner in 30 minutes, 200 for an intermediate athlete in 20 minutes, and 300 for an advanced athlete in 30 minutes.
- **Beginner set size.** A beginner set uses at most 60 percent of a movement's per-round maximum (`DIFFICULTY.beginner.repCeiling`).
- **Engine set size.** Engine sets use at most 70 percent of a movement's per-round maximum.
- **Transitions.** A change between movements costs 3 s on the same equipment and 10 s otherwise.
- **Rounding steps.** Reps snap to familiar numbers (for example 12, 15, 21, 25 and 30). Calories step by 5 up to 30 and by 10 above. Runs use 100, 200, 400 or 800 m. Rows and skis are prescribed in calories only.
- **Cardio effort.** A calorie or distance piece gets at least `cardioSeconds` of work inside a round or a ladder rung, drawn at random from a range: 45 to 90 s for Balanced, 50 to 110 s for Engine, 45 to 80 s for Muscular Endurance and 25 to 45 s for Sprint. Outside Sprint that is roughly 10 to 30 calories at Intermediate pace, so cardio pieces vary instead of settling on one value. The round grows to fit the effort, and the other movements keep their share. A one-minute EMOM station keeps its own work window, so 10 calories stays right there.
- **Cardio floors.** The minimum is 10 calories and 200 m. Sprint allows a 100 m run.
- **Ladders.** Rungs are multiplied by a per-movement `schemeFactor`, so 21-15-9 double-unders become 42-30-18. The first rung may reach 1.5 times a movement's per-round maximum, as one big opening set. Calories and distances stay constant across rungs.
- **Selection.** For one structure, the engine builds up to 200 candidates and stops early at 40 valid ones. It keeps those whose score is within 2.5 of the best, then picks one of the top 5 at random.

## Checking changes

Run `node tests/engine.test.mjs` after editing any table. It sweeps several thousand seeded generations and fails on any broken rule.
It also measures what an athlete sees across many default sessions (the weightlifting and barbell share, movement coverage, calories on the floor, couplets in long For Time pieces) against fixed thresholds, and prints those numbers.
Add `--samples 20` to print workouts to read as a coach.
