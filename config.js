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
    wish: "Make a wish, wiz.",
    micExplain: "Blow into your phone to put out the candles",
    micAllow: "Allow microphone",
    micSkip: "Tap to blow instead",
    blowNow: "Blow now!",
    tapBlow: "Tap to blow",
    bite: "Go on... take a bite. It's all yours fatty",
    eatButton: "Eat the cake",
    blowThreshold: 0.06,       // mic loudness needed to blow (lower = easier)
    fallbackAfterMs: 8000      // show "tap to blow" after this long
  },

  /* One line per tap */
  poison: [
    "krkrkr, You and your weakass immune system...",
    "One slice wasn't enough for your fat ass, was it?",
    "My poor VICTORian child."
  ],

  hubTaunt: "Finish the tasks, get your life back",
  lockedTease: "Finish tasks 1 to 4 first, fatty",
  backButton: "< Corridor",
  taskComplete: "TASK COMPLETE",
  continueButton: "Continue",

  /* Random teases on any wrong answer / failure (min 12) */
  teases: [
    "Wrong again. Even the frog knew that one.",
    "Ribbit says you're embarrassing yourself.",
    "My poor Princess.",
    "Did you even try?",
    "Was that your last braincell, fatass?",
    "Losers are fat btw.",
    "Ribbit just lost respect for you.",
    "This is getting concerning, ngl",
    "Disappointing the VICTORs AND the EDWARDs",
    "You had ONE job",
    "A tragic performance, truly.",
    "Ribbit is considering legal action.",
    "Absolutely not.",
    "Fascinatingly stupid.",
    "I'm crying.",
    "You scare me.",
    "This is a safe space. Unfortunately.",
    "You deserve a Pizza, Send me your location.",
    "Imagine losing on your own bd game. Couldn't be me.",
    "One year older, zero braincells wiser.",
    "Take your time, meow. You have all of eternity.",
    "Cute attempt, princess.",
    "Error 404: Skill not found.",
    "Ribbit is laughing at you. Listen.",
    "Even WRY is judging you.",
    "Not even close, bro. Not even a little.",
    "Maybe try thinking next time?",
    "I'd say 'nice try' but I'm not a liar, princess.",
    "Hmm.",
    "Skill issue.",
    "Slap! Slap! Slap!",
    "Imma kill you if you don't get this right!",
    "... I have no words",
    "That's sad!",
    "Really?",
    "Even your birthday wish won't help with this",
    "Yikes",
    "Awh.",
    "Happy birthday! Your gift is this massive L.",
    "Aging like milk on this task, bestie.",
    "Restart the game, blow out the candles, and wish for some common sense.",
    "No thoughts behind those eyes i bet",
    "Oh honey. No. Just... no.",
    "You fucking donut.",
    "Well, that was a bit shit, wasn't it?",
    "I'm clutching my pearls rn",
    "Wrong again. Ribbit is embarrassed to know you."
  ],

  puzzles: {
    honey: {
      title: "WORD",
      win: "The biggest beef steak?",
      text: "5 letters.",
      answer: "BUNNY",
      near: "HONEY",
      nearMsg: "Warm... what comes after honey?",
      /* fails 1 and 2: Angel bullies him (random lines). fail 3+: the hint */
      bully: [
        "A bit special, innit?",
        "Swing and a massive miss.",
        "Absolutely not.",
        "I knew you were slow.",
        "Dead AND wrong. Impressive.",
        "The audacity to be wrong so confidently.",
        "Should've made the word FATTY."
      ],
      /* fails 1-2 bully, 3 = hint, 4-5 bully, 6 = hint2, then random teases from the big list */
      hint: "Why is the button melty melty?",
      hint2: "What do I call you?"
    },
    guitar: {
      title: "GUITAR",
      win: "Hard? You're a musician suck it up",
      clue: "Your song, honey bunny.",
      roundLabel: "Round",
      hint1: "I wrote the notes on the buttons. You're welcome.",
      hint2: "Fine. Watch closely. I'll play it for you.",
      /* One entry per round. notes = button names (see guitarButtons), words = ONE syllable per note,
         sung/highlighted every time a note is played right (karaoke style). PASTE YOUR LYRIC SYLLABLES in words. */
      rounds: [
        { notes: ["B4","B4","B4","B4","E5","D5","B4"],          words: ["Are","you","gon","na","leave","me","now?"] },
        { notes: ["B4","B4","B4","B4","D5","B4","A4"],     words: ["Can't","you","be","be","lie","ving","now?"] },
        { notes: ["E4","G4","B4","B4","B4","A4","G4","F#4"],    words: ["I","know","ev","ry","thing","about","you","uu"] },
        { notes: ["E4","G4","C5","C5","C5","B4","A4","G4"],   words: ["and","you","know","ev","ry","thing","about","me"] },
        { notes: ["E4","A4","A4","A4","A4","G4","F#4","E4"],    words: ["we","know","eve","ry","thing","about","uuu","us"] }
      ]
    },
    fat: {
      title: "FEAST",
      win: "Being a fatty finally came in handy",
      info: "The fatter, the better",
      seconds: 10,
      tapGoal: 75,              // reach this many taps in time = win, fewer = lose
      notEnough: "Not enough. Weak little fingers.",
      startButton: "START",
      tapButton: "TAP TAP TAP!",
      retryButton: "Retry"
    },
    cats: {
      title: "MIJAU",
      win: "Meow or THE Meow",
      info: "Match the mijau",
      lookAgain: "Look closely. 5 seconds.",
      /* fails 3 and 6 show an encouraging line instead of a tease */
      cheers: ["You got this. Probably.", "All yours, princess.", "Ribbit believes in you. Barely.", "THAT'S MY FAVORITE MF!",],
      pairs: 6,                  // 2 to 6
      previewMs: 3000,
      previewAfterFailsMs: 5000,
      previewAfterFails: 3,
      teases: [
        "No wonder Mina ran away. Bro, lock in.",
        "Mijau? What kind of cat says mijau?",
        "HOW DO YOU FORGET A FACE THAT CUTE?",
        "Mijau, mijau.. (=^ｪ^=)",
        "A cat that says mijau would match better than you.",
        "The cats are laughing. Mijau.",
        "Meow, meow, meow..",
        "Skill issue. Memory issue. Everything issue."
      ]
    },
    lock: {
      title: "LOCK",
      win: "Not bad for a dead guy.",
      clue: "Three numbers. Use that fat brain.",
      answer: "111",
      /* fails 1 and 2: bullying. fail 3: hint. fail 5+: hint2 */
      bully: [
        "Wrong. Did the brain rot away?",
        "Nope. Did the alcohol melt away your reason?",
        "Not even close. Think, and THINK.",
        "Ribbit could crack this faster, and he's a frog.",
        "How do you forget your own lore?",
        "One year older btw"
      ],
      hint: "The number isn't moving. YOU ARE.",
      hint2: "One too many times?",
      hint3: "Your lucky day... and then the first one again..",   // fails 1-2 bully, 3 hint, 4-5 bully, 6 hint2, 9 hint3, then random teases
      openButton: "OPEN"
    }
  },

  /* The 6 guitar buttons (he has to figure out which sounds like what) */
  guitarButtons: [
    { name: "E4",  freq: 329.63, color: "#f5c518" },
    { name: "F#4", freq: 369.99, color: "#3fcf4b" },
    { name: "G4",  freq: 392.00, color: "#29a8e8" },
    { name: "A4",  freq: 440.00, color: "#a46bff" },
    { name: "B4",  freq: 493.88, color: "#ff8a2a" },
    { name: "C5",  freq: 523.25, color: "#e8453c" },
    { name: "D5",  freq: 587.33, color: "#ff8fc7" },
    { name: "E5",  freq: 659.25, color: "#4be0c8" }
  ],

  /* Sung before the wish: one word per note, one row per line (last word is the name) */
  birthdaySong: [
    ["Hap","py","birth","day","to","you"],
    ["Hap","py","birth","day","to","you"],
    ["Happy","birth","day,"],
    ["Happy","birth","day ^^"],
    ["Hap","py","birth","day","to","WIZ"]
  ],

  finale: {
    lines: [
      "Okay, okay... you did it.",
      "The cake was fine. I just wanted to see you die, hehee"
    ],
    message: "Happy birthday to the one and only MF wizard! Wishing you a year of getting taller, fatTER, and happier. Grow older, so you can feed even more people their own hearts Krkrkr. Anyway, happy birthday you absolute MF ♡. Smell you later, my honey bunny :3",
    signature: "Ribbit",
    playAgain: "Play again"
  }
};
if (typeof module !== 'undefined') module.exports = CONFIG;
