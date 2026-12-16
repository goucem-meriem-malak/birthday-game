/* ============================================================
   Wizard's Birthday Mystery - EDIT EVERYTHING HERE
   (texts, answers, teases, riff). No need to touch game.js.
   ============================================================ */
const CONFIG = {
  title: "Wizard's Birthday",
  subtitle: "A happy birthday?",
  startButton: "Tap to start",

  /* Name tags shown on the title screen (like the in-game look) */
  tags: {
    wizard: { name: "W1Z4RD", sub: "White" }
  },

  cake: {
    wish: "Make a wish, princess.",
    micExplain: "Blow into your phone to put out the candles",
    micAllow: "Allow microphone",
    micSkip: "Tap to blow instead",
    blowNow: "Blow now!",
    tapBlow: "Tap to blow",
    bite: "Go on... take a bite, it's yummy.",
    eatButton: "Eat the cake",
    blowThreshold: 0.06,       // mic loudness needed to blow (lower = easier)
    fallbackAfterMs: 8000      // show "tap to blow" after this long
  },

  /* One line per tap */
  poison: [
    "You and your weakass immune system, princess...",
    "Oh, you never learned not to eat from strangers?",
    "My poor Princess."
  ],

  hubTaunt: "Finish the tasks, get your life back, princess.",
  lockedTease: "Finish tasks 1 to 4 first, princess.",
  backButton: "< Corridor",
  taskComplete: "TASK COMPLETE",
  continueButton: "Continue",

  /* Random teases on any wrong answer / failure (min 12) */
  teases: [
    "Wrong again, princess. Even the frog knew that one.",
    "Ribbit says you're embarrassing yourself.",
    "Poor Princess.",
    "Did you even try, princess?",
    "Is that your brain glowing, or just a night light, princess?",
    "Dead AND wrong. Impressive, princess.",
    "My grandma's ghost plays better than you, princess.",
    "Take your time, princess. You have all of eternity.",
    "Cute attempt, princess. Wrong, but cute.",
    "Ribbit is laughing at you. Listen.",
    "Even the vents are judging you, princess.",
    "Not even close, princess. Not even a little.",
    "Maybe try thinking next time, princess?",
    "I'd say 'nice try' but I'm not a liar, princess.",
    "The ghost of your last brain cell says hi, princess."
  ],

  puzzles: {
    honey: {
      title: "WORD",
      text: "5 letters.",
      answer: "BUNNY",
      near: "HONEY",
      nearMsg: "Warm... what comes after honey, princess?",
      /* fails 1 and 2: Angel bullies him (random lines). fail 3+: the hint */
      bully: [
        "Wrong. Five letters, princess. Five. Do you need me to count for you?",
        "Is that your best guess? My grandma's ghost types faster, princess.",
        "That's not even close, princess. Try using the fat thing inside your head.",
        "Wrong again. Ribbit is embarrassed to know you."
      ],
      hint: "Can't you see the honey, blind mf?"
    },
    guitar: {
      title: "GUITAR",
      clue: "Your song, princess.",
      watch: "Listen...",
      yourTurn: "Your turn. Repeat it.",
      backwards: "Now play it backwards.",
      slow: "Watch closely...",
      replay: "Watch again",
      slowAfterFails: 2
    },
    fat: {
      title: "FEAST",
      info: "The fatter, the better",
      seconds: 10,
      tapGoal: 80,               // taps shown as the goal
      chanceBase: 70,            // boss roll win chance = min(95, base + perTap * taps)
      chancePerTap: 0.5,
      startButton: "START",
      tapButton: "TAP TAP TAP!",
      rollTitle: "BOSS ROLL",
      failLine: "Skill issue, princess.",
      retryButton: "Retry"
    },
    cats: {
      title: "MIJAU",
      info: "Match the mijau",
      lookAgain: "Look closely, princess. 5 seconds.",
      pairs: 6,                  // 2 to 6
      previewMs: 3000,
      previewAfterFailsMs: 5000,
      previewAfterFails: 3,
      teases: [
        "No wonder Mina ran away. Princess, lock in.",
        "Mijau? What kind of cat says mijau?",
        "Mijau mijau. Wrong, princess.",
        "A cat that says mijau would match better than you.",
        "The cats are laughing. Mijau."
      ]
    },
    lock: {
      title: "LOCK",
      clue: "Three numbers. Use that fat brain, princess.",
      answer: "111",
      /* fails 1 and 2: bullying. fail 3: hint. fail 5+: hint2 */
      bully: [
        "Wrong. Did you eat you brain, princess?",
        "Nope. Was that your last brain cell attempting something, at least?",
        "Not even close. Think, princess. THINK.",
        "Ribbit could crack this faster, and he's a frog."
      ],
      hint: "Your lucky day, princess.",
      hint2: "Month, day... and then the first one again.",
      openButton: "OPEN"
    }
  },

  /* ORIGINAL placeholder pattern, NOT the real melody.
     Replace with the riff of the song, pad index per note (0 to 3), 6 to 8 notes. */
  guitarRiff: [0, 2, 1, 3, 2, 0, 3, 1],
  /* Frequencies (Hz) of the 4 pads: G3, B3, D4, G4 */
  padNotes: [196.0, 246.94, 293.66, 392.0],

  finale: {
    lines: [
      "Okay, okay... you did it, princess.",
      "The cake was fine, princess. I just wanted to see you die."
    ],
    message: "Happy birthday to the one and only MF. I wish you to get taller, fatTER, and happier. Get older so you can feed more people their own hearts krkrkr. Smell you later my princess.",
    signature: "Ribbit",
    playAgain: "Play again"
  }
};
if (typeof module !== 'undefined') module.exports = CONFIG;
