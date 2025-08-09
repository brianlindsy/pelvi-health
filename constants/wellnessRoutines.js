const routines = [
  {
    id: 'bedtime-bladder',
    title: 'Pre-Bedtime Bladder Relaxation',
    tagline: 'A calming routine to help you relax your bladder before sleep',
    description: 'This gentle evening routine will help you relax your pelvic floor muscles and prepare your bladder for a restful night. Perfect for those who experience nighttime urgency or want to improve their sleep quality.',
    image: 'https://example.com/bedtime-routine.jpg',
    duration: '5-7 minutes',
    category: 'Evening',
    steps: [
      {
        "id": 1,
        "title": "Find Your Comfort",
        "content": "Sit or lie in a comfortable position. Settle in and feel the support beneath you.",
        "instruction": "Take 3 deep breaths, inhaling through your nose and exhaling through your mouth.",
        "duration": 60,
        "type": "breathing",
        "visual": "comfort-icon"
      },
      {
        "id": 2,
        "title": "Diaphragmatic Breathing",
        "content": "Deep, gentle breaths expand your abdomen, relaxing your pelvic floor with each exhale.",
        "instruction": "Place one hand on your belly. Inhale slowly for 4 seconds, exhale gently for 6.",
        "duration": 120,
        "type": "breathing",
        "visual": "breathing-icon"
      },
      {
        "id": 3,
        "title": "Child’s Pose Stretch",
        "content": "Gently stretch your lower back and pelvis, helping to release tension.",
        "instruction": "Kneel and sit back onto your heels, arms forward, forehead resting down. Hold and breathe deeply.",
        "duration": 120,
        "type": "stretch",
        "visual": "stretch-icon"
      },
      {
        "id": 4,
        "title": "Happy Baby Pose",
        "content": "Open your hips and release tension in the pelvis.",
        "instruction": "Lie on your back, hold your feet or ankles, gently pull knees toward armpits. Relax and breathe.",
        "duration": 90,
        "type": "stretch",
        "visual": "happybaby-icon"
      },
      {
        "id": 5,
        "title": "Pelvic Floor Drop",
        "content": "Let go of any remaining pelvic tension.",
        "instruction": "While sitting or lying, imagine your pelvic floor muscles melting downward with each exhale.",
        "duration": 60,
        "type": "relaxation",
        "visual": "pelvicdrop-icon"
      },
    ],
    benefits: [
      'Reduces nighttime urgency',
      'Improves sleep quality',
      'Relaxes pelvic floor tension',
      'Creates evening calm',
    ],
    tips: [
      'Practice this routine 30 minutes before bed',
      'Avoid drinking large amounts of water 2 hours before sleep',
      'Keep the room cool and comfortable',
      'Be patient with yourself - this is a practice',
    ],
  },
  {
    "id": "evening-wind-down",
    "title": "Evening Wind-Down Stretch and Scan",
    "tagline": "Let go of tension and prepare your body for deep rest",
    "description": "Ease muscular tension and quiet your mind with these gentle stretches and a calming body scan.",
    "image": "https://example.com/wind-down.jpg",
    "duration": "10 minutes",
    "category": "Evening",
    "steps": [
      {
        "id": 1,
        "title": "Cat-Cow Stretch",
        "content": "Wake up your spine and release tension.",
        "instruction": "On hands and knees, alternate arching your back (cat) and dropping your belly (cow) with slow breaths.",
        "duration": 60,
        "type": "stretch",
        "visual": "catcow-icon"
      },
      {
        "id": 2,
        "title": "Seated Forward Fold",
        "content": "Relax your back and gently stretch your hamstrings.",
        "instruction": "Sit with legs extended, fold forward from your hips, reach toward your feet, and relax.",
        "duration": 60,
        "type": "stretch",
        "visual": "forwardfold-icon"
      },
      {
        "id": 3,
        "title": "Deep Squat Pose",
        "content": "Open your hips and relieve pelvic tension.",
        "instruction": "Squat with your feet flat if possible, let your pelvis relax, support yourself with your hands if needed.",
        "duration": 60,
        "type": "stretch",
        "visual": "squat-icon"
      },
      {
        "id": 4,
        "title": "Legs-Up-the-Wall Pose",
        "content": "Calm your lower body and support circulation.",
        "instruction": "Lie down, place your legs up against a wall, and relax.",
        "duration": 120,
        "type": "relaxation",
        "visual": "legsup-icon"
      },
      {
        "id": 5,
        "title": "Full-Body Scan",
        "content": "Release stress with a mindful scan.",
        "instruction": "Lie comfortably and slowly scan from your head to your toes, relaxing each part as you go.",
        "duration": 180,
        "type": "distraction",
        "visual": "bodyscan-icon"
      }
    ],
    benefits: [
      'Reduces pelvic tension',
      'Improves sleep quality',
      'Promotes overall relaxation',
    ],
    tips: [
      'Use this routine before bed to help you relax and sleep better',
    ],
  },
  {
    "id": "mid-night-relief",
    "title": "Mid-Night Quick Relief Routine",
    "tagline": "Rapid calm and reset during brief nighttime awakenings",
    "description": "A fast-acting set of calming steps you can use if you wake up and need to quickly soothe your body and mind.",
    "image": "https://example.com/midnight-relief.jpg",
    "duration": "3 minutes",
    "category": "Night",
    "steps": [
      {
        "id": 1,
        "title": "Quick Breath Reset",
        "content": "Center yourself and calm your nervous system.",
        "instruction": "Take two or three slow, gentle breaths.",
        "duration": 30,
        "type": "breathing",
        "visual": "quickbreath-icon"
      },
      {
        "id": 2,
        "title": "Pelvic Floor Drop",
        "content": "Release pelvic tension with each breath.",
        "instruction": "With each exhale, gently imagine your pelvic floor dropping down.",
        "duration": 30,
        "type": "relaxation",
        "visual": "pelvicdrop-icon"
      },
      {
        "id": 3,
        "title": "Toe Wiggling Distraction",
        "content": "Shift your mind and relax your body.",
        "instruction": "Wiggle your toes slowly, focusing all your attention on the sensation for one minute.",
        "duration": 60,
        "type": "distraction",
        "visual": "toe-icon"
      }
    ],
    benefits: [
      'Improves sleep quality',
      'Reduces pelvic tension',
      'Improves bladder control',
    ],
    tips: [
      'Use this routine when you wake up in the middle of the night with a sudden urge to pee',
    ],
  },
  {
    id: 'stress-relief-pelvic',
    title: 'Stress Relief for Pelvic Health',
    tagline: 'Release tension and stress that affects your pelvic floor',
    description: 'Stress can cause pelvic floor tension and bladder issues. This routine helps you release stress and tension while promoting pelvic health and relaxation.',
    image: 'https://example.com/stress-relief.jpg',
    duration: '10-12 minutes',
    category: 'Stress Relief',
    steps: [
      {
        id: 1,
        title: 'Stress Awareness',
        content: 'Begin by acknowledging any stress or tension you\'re carrying. Notice where you feel it in your body, especially around your pelvis.',
        instruction: 'Scan your body from head to toe, noticing areas of tension.',
        duration: 60,
        type: 'awareness',
        visual: 'scan-icon',
      },
      {
        id: 2,
        title: 'Progressive Relaxation',
        content: 'Starting from your toes, progressively relax each part of your body, working your way up to your pelvic area.',
        instruction: 'Tense and release each muscle group, spending extra time on your pelvic area.',
        duration: 120,
        type: 'relaxation',
        visual: 'progressive-icon',
      },
      {
        id: 3,
        title: 'Pelvic Floor Release',
        content: 'Focus specifically on releasing tension in your pelvic floor. Imagine stress melting away from this area.',
        instruction: 'Breathe into your pelvic area, feeling it expand and relax with each breath.',
        duration: 90,
        type: 'release',
        visual: 'release-icon',
      },
      {
        id: 4,
        title: 'Calming Visualization',
        content: 'Visualize a warm, healing light surrounding your pelvic area, dissolving any remaining tension.',
        instruction: 'Imagine a gentle, golden light bathing your pelvic area in warmth and peace.',
        duration: 75,
        type: 'visualization',
        visual: 'light-icon',
      },
      {
        id: 5,
        title: 'Integration',
        content: 'Take a moment to feel the difference in your body. Notice the sense of calm and relaxation you\'ve created.',
        instruction: 'Take 5 deep breaths, feeling the peace and relaxation throughout your body.',
        duration: 60,
        type: 'integration',
        visual: 'peace-icon',
      },
    ],
    benefits: [
      'Reduces pelvic tension',
      'Lowers stress levels',
      'Improves bladder function',
      'Promotes overall relaxation',
    ],
    tips: [
      'Practice when you feel stressed',
      'Find a quiet, comfortable space',
      'Allow yourself to fully relax',
      'Be patient with the process',
    ],
  },
  {
    "id": "posture-reset",
    "title": "Posture Reset Routine",
    "tagline": "A quick break to realign your posture and reduce tension",
    "description": "A short series of movements to restore good posture, ease body tension, and support your pelvic floor throughout the day.",
    "image": "https://example.com/posture-reset.jpg",
    "duration": "5 minutes",
    "category": "Anytime",
    "steps": [
      {
        "id": 1,
        "title": "Standing Alignment Check",
        "content": "Reset your whole-body alignment.",
        "instruction": "Stand tall with your ears, shoulders, hips, knees, and ankles stacked in a straight line.",
        "duration": 60,
        "type": "posture",
        "visual": "alignment-icon"
      },
      {
        "id": 2,
        "title": "Shoulder Roll and Drop",
        "content": "Relax upper-body tension.",
        "instruction": "Roll shoulders backward several times, then drop and relax them.",
        "duration": 60,
        "type": "mobility",
        "visual": "shoulder-icon"
      },
      {
        "id": 3,
        "title": "Pelvic Rocking",
        "content": "Loosen your lower back and pelvis.",
        "instruction": "Gently tilt your pelvis forward and backward while standing, using a small range of motion.",
        "duration": 60,
        "type": "mobility",
        "visual": "pelvicrock-icon"
      },
      {
        "id": 4,
        "title": "Seated Pelvic Rest",
        "content": "Complete your reset with a focused relaxation.",
        "instruction": "Sit upright, take slow breaths, and relax your pelvic floor downward with each exhale.",
        "duration": 120,
        "type": "relaxation",
        "visual": "rest-icon"
      }
    ],
    benefits: [
      'Improves posture',
      'Reduces pelvic tension',
      'Promotes overall relaxation',
    ],
    tips: [
      'Practice daily to maintain good posture',
      'Focus on deep breathing',
      'Use a mirror to check your posture',
      'Make this part of your daily routine',
    ],
  }
];

export default routines; 