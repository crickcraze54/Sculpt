/* Maps SCULPT exercise ids (hybrid/program.js) to 3D demonstration assets.
   Two sources, checked by priority: Movement Lab first (primary interactive
   engine, viewer/exercise-demo), then Forge Motion (supplementary rendered
   clips, viewer/forge, CC0 — see docs/LICENSES.md) for ids Movement Lab
   doesn't cover. Every pair here was checked against the REAL exercise
   definition on both sides (name + equipment), not just id-string equality —
   several ids collide (e.g. SCULPT 'squat' = bodyweight squat, Movement Lab
   'squat' = barbell back squat; SCULPT 'curl' = dumbbell curl, Movement Lab
   'curl' = barbell curl) and would silently show the wrong equipment if
   matched by id alone. See docs/ASSET-MATRIX.md and docs/PROGRESS.md
   (sessions 3-4) for the audits that caught this.

   Ids deliberately left unmapped (no honest match in EITHER source) fall
   through to "3D demonstration not available" rather than a similar-looking
   but wrong exercise. Notable ones and why: hinge (bodyweight hip hinge —
   both sources only have loaded barbell/dumbbell RDL/good-morning variants),
   row (chest-supported machine row — closest available is a free bent-over
   row, a different support condition), chin (gentle chin-tuck retractions,
   a neck posture drill — collided with Movement Lab's "pullup" by name
   coincidence only, not a real match), wristext (dumbbell wrist extension —
   Forge's wrist_curl is a flexion movement, the opposite direction),
   hipkick (standing cable hip extension — Forge's "glute_kickback" preview
   was checked and shows a quadruped bodyweight kickback, a different body
   position and equipment entirely, not the standing-cable version
   prescribed here, so it was rejected rather than used), pullthrough
   (standing cable pull-through — neither source has a pull-through-specific
   rig; closest are loaded hip-hinge variants with different equipment/loading
   context), adduct/abduct (hip adduction/abduction machine — neither source
   has this specific machine pattern), tib (tibialis raise against a wall —
   no match in either source), belt (supported belt squat — neither source
   has a belt-squat rig; visually distinct from the barbell/goblet squats
   both sources do have). These are all genuinely prescribed in the built-in
   programs and were checked specifically, not skipped. */
window.EXERCISE_VISUALS = {
  squat: { movementLabId: 'bodyweight-squat', matchQuality: 'exact' },
  split: { movementLabId: 'split-squat', matchQuality: 'variant' }, // SCULPT uses stable support; Movement Lab shows free-standing
  revlunge: { movementLabId: 'reverse-lunge', matchQuality: 'variant' }, // SCULPT uses stable support; Movement Lab shows free-standing
  press: { movementLabId: 'machine-chest-press', matchQuality: 'variant' }, // grip (neutral vs shown grip) differs
  cablerow: { movementLabId: 'cable-row', matchQuality: 'exact' },
  pulldown: { movementLabId: 'lat-pulldown', matchQuality: 'variant' }, // SCULPT prescribes neutral grip; shown grip may differ
  pushdown: { movementLabId: 'cable-pushdown', matchQuality: 'variant' }, // rope vs straight-bar attachment not confirmed
  cablefly: { movementLabId: 'reverse-fly', matchQuality: 'variant' }, // correct muscle (rear delt) + movement pattern; shown with dumbbells, not cable
  hammer: { movementLabId: 'hammer-curl', matchQuality: 'exact' },
  curl: { movementLabId: 'dumbbell-curl', matchQuality: 'exact' },
  calf: { movementLabId: 'calf-raise', matchQuality: 'variant' }, // SCULPT allows machine or bodyweight/support; Movement Lab shows the bodyweight/support version
  lateral: { forgeId: 'cable_lateral', matchQuality: 'exact' }, // confirmed via preview image: single-arm at a cable tower, matches "single-arm cable lateral raise" exactly
  'bb-shrug': { movementLabId: 'dumbbell-shrug', matchQuality: 'exact' }, // confirmed via preview: genuine dumbbell shrug, matches "Supported dumbbell shrug" equipment exactly
  'bb-pec-fly': { forgeId: 'cable_fly', matchQuality: 'variant' }, // confirmed via preview: real chest fly pattern; cable tower, not the pec-deck machine prescribed
  'bb-preacher': { forgeId: 'preacher_curl', matchQuality: 'variant' }, // confirmed via preview: genuine preacher curl position; shown with a barbell on an angled bench, not the seated preacher machine prescribed

  bike: { forgeId: 'bike', matchQuality: 'exact' },
  butterfly: { forgeId: 'stretch_butterfly', matchQuality: 'exact' },
  calfstretch: { forgeId: 'stretch_calf', matchQuality: 'variant' }, // knee angle (straight vs shown) not confirmed
  soleus: { forgeId: 'stretch_calf', matchQuality: 'variant' }, // same clip as calfstretch; Forge has one generic calf stretch, not knee-angle variants
  hamstretch: { forgeId: 'stretch_hamstring', matchQuality: 'variant' }, // support (platform vs shown) not confirmed
  hipflex: { forgeId: 'stretch_hip_flexor', matchQuality: 'variant' }, // kneeling position likely matches, not confirmed
  legcurl: { forgeId: 'leg_curl', matchQuality: 'exact' },
  legext: { forgeId: 'leg_extension', matchQuality: 'exact' },
  seatedcalf: { forgeId: 'calf_raise_seated', matchQuality: 'exact' },
  straightleg: { forgeId: 'leg_raise', matchQuality: 'variant' }, // generic leg raise, position (lying/standing) not confirmed to match
  reverse: { forgeId: 'rear_fly', matchQuality: 'variant' }, // correct muscle (rear delt); shown with free weight, not the pec-deck machine prescribed
  rollback: { forgeId: 'foam_roll', matchQuality: 'variant' }, // generic foam-rolling technique demo, not region-specific
  rollglute: { forgeId: 'foam_roll', matchQuality: 'variant' },
  rollham: { forgeId: 'foam_roll', matchQuality: 'variant' },
  rollquad: { forgeId: 'foam_roll', matchQuality: 'variant' },
  walk: { forgeId: 'walk', matchQuality: 'exact' },
  wristflex: { forgeId: 'wrist_curl', matchQuality: 'variant' }, // flexion direction assumed to match; attachment not confirmed
  squathold: { forgeId: 'wall_sit', matchQuality: 'variant' }, // confirmed via preview image: real isometric squat hold; support differs (wall-backed vs SCULPT's hand-supported version)
};
