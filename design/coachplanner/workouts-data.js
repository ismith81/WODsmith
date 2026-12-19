// The sample workouts: a name, free tags, the text, and for some a day and month on which they come back every year.
// Workouts edits them; Events shows the ones with a yearly date.
var WODS = [
{ naam: 'MURPH', tags: ['Hero', 'Chipper'], text: 'For time\n1600 m run\n100 pull ups\n200 push ups\n300 air squats\n1600 m run' },
{ naam: 'The Suus', tags: ['Hero', 'Chipper'], text: 'For time\n400 m run\n80 double unders\n70 KB swings\n60 wallballs\n50 sit ups\n40 burpees\n30 clean & jerks\n20 snatches\n10 oh squats\n400 m run' },
{ naam: 'JADE', tags: ['Hero'], text: '5 RFT\n20 jumping lunges\n20 alt DB C&J\n20 DB squats\n20 (elevated) push ups\ncashout: 11 x 250 m run\nTC 40 min' },
{ naam: 'The Nova', tags: ['Hero'], text: '20 min amrap\n12 power cleans\n9 pull ups\n6 front squats\n1 rope climb' },
{ naam: 'Woodline 9 jaarswod', tags: ['Anniversary', 'Team'], jaar: { d: 1, m: 9 }, text: '9 rounds\n3 min amrap\n9 hang clean & jerks 70/55\n9 chest 2 bar pull ups\nmax wallballs\n3 min rest' },
{ naam: 'Jeroen BDay wod', tags: ['Birthday', 'Partner'], jaar: { d: 22, m: 9 }, text: 'Buddy wod, 6 rounds for time\n24 plate G2OH\n20 plate OH lunges\n16 box jumps\n200 m synch run\n35 min cap' },
{ naam: 'Optimus Prime', tags: ['Benchmark'], text: '8 rounds\n10 deadlifts\n8 hang power cleans\n6 front squats\n4 push jerks\nRX 80/55\n18 min time cap' },
{ naam: 'Leaping fran', tags: ['Benchmark'], text: 'For time\n60 double unders\n21 thrusters\n21 pull ups\n60 double unders\n15 thrusters\n15 pull ups\n60 double unders\n9 thrusters\n9 pull ups\n15 min cap' },
{ naam: 'Kerst WOD', tags: ['Holiday'], jaar: { d: 24, m: 12 }, text: '' },
{ naam: 'Pietenwod', tags: ['Holiday'], jaar: { d: 5, m: 12 }, text: '' }
];
