/* ============================================================
   Wizard's Birthday Mystery - EDIT EVERYTHING HERE
   (texts, answers, teases, riff). No need to touch game.js.
   ============================================================ */
const CONFIG = {
  title: "Wizard's Birthday Mystery",
  subtitle: "A pixel mystery for the one and only Wizard",
  startButton: "Tap to start",

  /* Name tags shown on the title screen (like the in-game look) */
  tags: {
    angel:  { name: "Angel",  sub: "Black" },
    wizard: { name: "W1Z4RD", sub: "White" }
  },

  cake: {
    wish: "Make a wish, princess.",
    micExplain: "Blow into your phone to put out the candles",
    micAllow: "Allow microphone",
    micSkip: "Tap to blow instead",
    blowNow: "Blow now!",
    tapBlow: "Tap to blow",
    bite: "Go on... take a bite.",
    eatButton: "Eat the cake",
    blowThreshold: 0.06,       // mic loudness needed to blow (lower = easier)
    fallbackAfterMs: 8000      // show "tap to blow" after this long
  },

  /* One line per tap */
  poison: [
    "You and your weak Victorian child immune system, princess...",
    "Oh, you never learned not to eat from strangers?",
    "Poor Princess.",
    "Smell you later."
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
      hint: "What do I call you back?",
      hintAfterFails: 2
    },
    guitar: {
      title: "GUITAR",
      song: "We Are The People",
      artist: "Empire Of The Sun",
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
      info: "Eat as much as you can. 10 seconds.",
      seconds: 10,
      startButton: "START",
      rollTitle: "BOSS ROLL",
      failLine: "I'll feed you your own heart, princess.",
      retryButton: "Retry"
    },
    cats: {
      title: "MIJAU",
      memorize: "Memorize, princess. Mijau.",
      go: "Find the pairs.",
      lookAgain: "Look closely, princess. 5 seconds.",
      previewMs: 3000,
      previewAfterFailsMs: 5000,
      previewAfterFails: 3,
      teases: [
        "Mijau? What kind of cat says mijau?",
        "Mijau mijau. Wrong, princess.",
        "A cat that says mijau would match better than you.",
        "The cats are laughing. Mijau.",
        "Mijau. That's cat for 'you failed', princess."
      ]
    },
    lock: {
      title: "LOCK",
      clue: "The day you were born.",
      answer: "111",
      hint: "Month, day... and then the first one again.",
      hintAfterFails: 2,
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
    message: "Happy birthday, Wizard. You survived the poison, the cats, the honey and the frog. I'm still laughing about the heart thing. Smell you later, princess.",
    signature: "Ribbit",
    playAgain: "Play again"
  }
};
if (typeof module !== 'undefined') module.exports = CONFIG;
