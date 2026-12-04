/* Maps SCULPT's free-text muscle group names (used in exercise primary/secondary
   fields) to Free Muscles' 17 selectable anatomy groups (viewer/anatomy). Only
   genuinely honest matches are listed — SCULPT's vocabulary includes several
   terms (Rotator cuff, Serratus, Tibialis anterior, Hip flexors, the various
   "*mobility" entries, and non-muscle attributes like Speed/Agility/Recovery
   left over from the removed hybrid-athlete programming) that have no faithful
   equivalent among the 17 groups the anatomy viewer's UI actually exposes —
   those are deliberately left unmapped rather than pointed at the nearest
   visually-similar group. */
window.MUSCLE_VISUALS = {
  Abductors: { group: 'abductors', matchQuality: 'exact' },
  Adductors: { group: 'adductors', matchQuality: 'exact' },
  Biceps: { group: 'biceps', matchQuality: 'exact' },
  Calves: { group: 'calves', matchQuality: 'exact' },
  Chest: { group: 'chest', matchQuality: 'exact' },
  Forearms: { group: 'forearms', matchQuality: 'exact' },
  Glutes: { group: 'glutes', matchQuality: 'exact' },
  Hamstrings: { group: 'hamstrings', matchQuality: 'exact' },
  Lats: { group: 'lats', matchQuality: 'exact' },
  'Mid-back': { group: 'middle back', matchQuality: 'exact' },
  Quadriceps: { group: 'quadriceps', matchQuality: 'exact' },
  Trapezius: { group: 'traps', matchQuality: 'exact' },
  Triceps: { group: 'triceps', matchQuality: 'exact' },
  Core: { group: 'abdominals', matchQuality: 'variant' }, // "Core" also covers deep stabilizers the anatomy viewer doesn't isolate
  Obliques: { group: 'abdominals', matchQuality: 'variant' }, // not split out as its own selectable group
  'Anterior deltoids': { group: 'shoulders', matchQuality: 'variant' }, // deltoid heads aren't individually selectable
  'Lateral deltoids': { group: 'shoulders', matchQuality: 'variant' },
  'Rear deltoids': { group: 'shoulders', matchQuality: 'variant' },
  'Spinal stabilizers': { group: 'lower back', matchQuality: 'variant' }, // closest is erector spinae ("Lower back")
};
