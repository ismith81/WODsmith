# How WODsmith programs a workout

This page is for anyone who edits the tables in `index.html` (`<script id="wodsmith-data">`) or the engine (`<script id="wodsmith-engine">`).
It separates the CrossFit programming principles the engine follows from the numbers and rules this software adds.

## Established CrossFit programming principles

These come from common CrossFit methodology (CrossFit Level 1 material and standard affiliate programming).

- **Stimulus first.** The engine fixes the stimulus and time domain, then picks movements. It randomizes movements, never the intent.
- **Three modalities.** Every movement is weightlifting (W), gymnastics (G) or monostructural (M). A workout mixes modalities when that serves the stimulus. It does not force all three.
- **Recognizable structures.** Couplets, triplets, chippers, fixed rounds for time, 21-15-9, 15-12-9, 12-9-6, ascending and descending ladders, AMRAP intervals and EMOMs.
- **Complementary pairings.** Push with pull, upper with lower body, knee-dominant with hip-dominant, anterior with posterior chain. Examples are thrusters with pull-ups, deadlifts with push-ups, and running with handstand push-ups.
- **Avoid accidental redundancy.** Movements that load the same local area (grip, shoulders, low back) compound fatigue. Examples are deadlifts with toes-to-bar, and handstand push-ups with dips. Overlap is tolerated more for Muscular Endurance, where repeated local fatigue is the point.
- **Sprint means few transitions.** Short, intense pieces use two or three movements on little equipment.
- **Engine means sustainable.** Longer pieces lean on monostructural work and keep local muscular fatigue manageable.
- **Symmetry.** Unilateral movements always get even totals, so each side does equal work.
- **Scale by volume, not load.** Beginners get the same structures with fewer reps and simpler movements. No weights are prescribed.
- **Meaningful cardio.** Calories and distances are rounded to familiar values, and very short efforts are avoided unless the stimulus is a sprint.

## Assumptions this software introduces

Every number below is an estimate chosen for this engine. None is an official CrossFit standard or measured athlete data. Tune them in the data tables.

- **Pace.** Each movement has a sustainable seconds-per-rep (or per calorie or metre) for an intermediate athlete inside a mixed-modal workout. For example, thrusters are 2.8 s, a rowed calorie is 3.6 s and running is 0.33 s per metre. Paces are used only internally and are never displayed.
- **Difficulty multipliers.** Beginner paces are multiplied by 1.35 and advanced paces by 0.85. Difficulty also gates movements through `minLevel` and `maxLevel`, for example jumping pull-ups for beginners only.
- **Fatigue scores.** Each movement carries a local fatigue score of 0 to 3 for grip, shoulder, low back, legs and core. Pairs are penalized by their summed overlap, and a workout is penalized when any area totals more than 4.
- **Compatibility score.** The engine combines weighted bonuses and penalties for push/pull, upper/lower, knee/hip, anterior/posterior, shared primary patterns, modality mix, average complexity, equipment changes and missing cardio (Engine only). The weights per stimulus live in `STIMULI[*].weights`.
- **Hard redundancy rule.** Two movements with the same primary patterns on the same equipment, such as pull-ups and chest-to-bar, never appear together unless the user requires both.
- **Monostructural limit.** At most one monostructural movement is added automatically (two for Engine), and at least one movement is always weightlifting or gymnastics.
- **Time domains.** The defaults per stimulus are Sprint 5 to 10 minutes, Balanced and Muscular Endurance 10 to 20, and Engine 15 to 30.
- **Round targets.** One AMRAP round should take 35 to 80 s (Sprint), 70 to 160 s (Balanced), 80 to 180 s (Muscular Endurance) or 100 to 240 s (Engine).
- **Cap fill.** A For Time workout is built to finish in 65 to 85 percent of its cap. It is rejected if the estimate falls outside 50 to 92 percent.
- **EMOM work.** Work fills 40 to 75 percent of each interval, depending on the stimulus, and never more than 85 percent.
- **Volume cap.** One movement's total reps may not exceed its per-round maximum times 5 to 8 (by stimulus), per 15 minutes, adjusted for difficulty pace.
- **Engine set size.** Engine sets use at most 70 percent of a movement's per-round maximum.
- **Transitions.** A change between movements costs 3 s on the same equipment and 10 s otherwise.
- **Rounding steps.** Reps snap to familiar numbers (for example 12, 15, 21, 25 and 30). Calories step by 5 up to 30 and by 10 above. Runs use 100, 200, 400 or 800 m. Rows and skis are prescribed in calories only.
- **Cardio floors.** The minimum is 10 calories and 200 m. Sprint allows a 100 m run.
- **Ladders.** Rungs are multiplied by a per-movement `schemeFactor`, so 21-15-9 double-unders become 42-30-18. Calories and distances stay constant across rungs.
- **Selection.** For one structure, the engine builds up to 200 candidates and stops early at 40 valid ones. It keeps those whose score is within 2.5 of the best, then picks one of the top 5 at random.

## Checking changes

Run `node tests/engine.test.mjs` after editing any table. It sweeps several thousand seeded generations and fails on any broken rule.
Add `--samples 20` to print workouts to read as a coach.
