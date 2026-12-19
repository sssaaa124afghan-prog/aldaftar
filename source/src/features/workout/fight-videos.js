// «فيديو الأداء» for the fight5 plan (19/12/2026): the power / grip / neck exercises added to the library and the techniques of
// the grip & bone block (boxing-plan.js gripPhases) and «روتين الصبح» (morning-plan.js), keys 'grip.*'.
// Same shape as exercise-videos.js VIDEOS and merged into it, so videoLink('grip.hang') works everywhere.
// Each id was checked on FIGHT_VERIFIED with YouTube oEmbed (exists, public); title + channel are copied from that response.
// To re-check: node scripts/check-videos.mjs
export const FIGHT_VERIFIED = '2026-12-19';
const v = (id, channel, title, dur) => Object.freeze({ id, channel, title, dur, verified: FIGHT_VERIFIED });

export const FIGHT_VIDEOS = Object.freeze({
  // power (first move of each lifting day)
  exMBR: v('DttZ5JU-b_U', 'CORE Strong Fitness', 'How to Perform Rotational Med Ball Throws', '0:50'),
  exMBS: v('QxYhFwMd1Ks', 'CORE Strong Fitness', 'How to Perform the Med Ball Slam', '0:43'),
  exBJ: v('kNIInK_Le8I', 'National Academy of Sports Medicine (NASM)', 'How to Do Beginner Box Jump Exercises', '1:02'),
  exKBS: v('bDCeXbMJVNs', 'Zack Henderson', 'How To Kettlebell Swing (in 3 minutes)', '2:59'),
  // strength + accessories new to the plan
  ex21: v('_RlRDWO2jfg', 'Jeff Nippard', 'Build Bigger Shoulders With Perfect Training Technique (The Overhead Press)', '7:58'),
  exPAL: v('5_8d8vHgZvU', "Girls Gone Strong | Women's Health & Fitness", 'Pallof Press - How To Do Pallof Presses + Variations', '1:58'),
  ex30: v('8XLxfXROrTo', 'ScottHermanFitness', 'HOW TO: Dumbbell Hammer Curl (BICEPS PEAK BUILDER!) || PERFECT FORM', ''),
  ex4: v('ua6cX6lz9JI', 'Osamoje', 'How To: Low-to-High Cable Crossover (Upper Chest Exercise)', ''),
  exNECK: v('thF5KWUHuqY', 'Tony Jeffries', 'Mike Tyson Neck Workout | You Can do It', ''),
  // grip (Lower B tri-set)
  exFW: v('VBobkldqqvk', 'SET FOR SET', "How To Do The FARMER'S WALK Correctly", ''),
  exWR: v('gUYXMoBpT8o', 'Seriously Strong Training', 'How to use The Wrist Roller for Stronger Wrists and Forearms', ''),
  exFE: v('rbV3rOvKUZM', 'Zack Henderson', 'Banded Finger Extension', ''),
  exPS: v('9XVf_yGLXNk', 'Pure Physiotherapy | Expert Physiotherapists', 'Wrist Strengthening - Pronation and Supination with Dumbbell', ''),
  // grip & bone block (Thursday) + morning routine techniques
  'grip.hang': v('OT-wTpxP9uo', 'Flow Motion Fitness', 'Everyone Skips This Before Pull-Ups (Dead Hang Basics)', ''),
  'grip.pinch': v('LARw21BBiDk', 'FIT.nl', 'Plate Pinch | Proper Form Tutorial for Grip Strength', ''),
  'grip.knuckle': v('fJndeFikDr0', "Kovar's Satori Academy of Martial Arts - Waterman", 'Knuckle Plank & Pushup (Fist & Wrist Positioning & Strength for Striking with 2 Big Knuckles)', ''),
  'grip.towel': v('TjgN5RRY3vc', 'Dr. Christy Lee', 'Towel Wring Out - Elbow Tendinopathy', ''),
  'grip.wrist': v('IJvS9bYl_cs', 'Blind Athletes Exercise', 'How to Do Wrist Circles', ''),
  'grip.fist': v('y3ewzqaaHHg', 'Boxing Science', "Hand Strength Exercises for Boxing - By Ian Gatt - Anthony Joshua's Physiotherapist", ''),
  'grip.neck': v('ZqWEXUULB7M', 'Richard Lobbenberg', 'How To Do Isometric Neck Exercises', ''),
  'grip.rice': v('iVum3vWlh4Q', 'Onlykinds Fitness', 'Rice Bucket Training - Follow Along Workout', ''),
  // body conditioning block (boxing-plan.js bodyPhases)
  'body.brace': v('-eTsdAag0i8', 'Gabriel Varga', 'Stomach Conditioning Workout For Kickboxing | Take Body Punches Better!', ''),
  'body.drop': v('3JfSwHjnNqk', "Lori O'Connell", 'Medicine Ball Exercise: Standing Abdominal Drop', ''),
  'body.recover': v('Ta9kawWqvlk', 'Your Boxing Mind', 'How to Recover from Body shots in Boxing. Stay calm, breathe deep, then get back after it.', ''),
});
