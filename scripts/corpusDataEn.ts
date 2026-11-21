import type { DifficultyLevel, PassageCategory } from '@/types/schema';

export interface RawPassageSeed {
  readonly title: string;
  readonly category: PassageCategory;
  readonly difficulty: DifficultyLevel;
  readonly author: string;
  readonly source: string;
  readonly tags: readonly string[];
  readonly paragraphs: readonly string[];
}

interface TopicTemplate {
  readonly category: PassageCategory;
  readonly items: readonly {
    readonly title: string;
    readonly author: string;
    readonly source: string;
    readonly difficulty: DifficultyLevel;
    readonly tags: readonly string[];
    readonly body: string;
  }[];
}

const EN_TOPICS: readonly TopicTemplate[] = [
  {
    category: 'Everyday Life',
    items: [
      {
        title: 'The Rhythm of Morning Routines',
        author: 'Type Orbit Editorial',
        source: 'Type Orbit Curated Essays',
        difficulty: 'easy',
        tags: ['habits', 'morning', 'focus'],
        body: 'A calm morning routine sets the tone for the entire day. Opening a window, drinking a glass of water, and writing down three priorities takes less than ten minutes, yet it replaces frantic rushing with steady clarity. When small habits become automatic, your mind saves energy for creative work.',
      },
      {
        title: 'Walking as a Creative Practice',
        author: 'Henry David Thoreau (Adapted)',
        source: 'Project Gutenberg - Walking (Public Domain)',
        difficulty: 'normal',
        tags: ['walking', 'nature', 'creativity'],
        body: 'Taking a daily walk without headphones lets scattered thoughts settle into clear ideas. Across centuries, writers and scientists have stepped away from their desks to let the steady pace of footsteps unlock stubborn problems. Even a twenty-minute loop around a neighborhood park refreshes attention.',
      },
      {
        title: 'Cooking Simple Seasonal Meals',
        author: 'Type Orbit Editorial',
        source: 'Type Orbit Everyday Living Series',
        difficulty: 'easy',
        tags: ['cooking', 'health', 'food'],
        body: 'Good home cooking rarely depends on rare ingredients or complicated techniques. Fresh vegetables roasted with olive oil, sea salt, and garlic deliver bright flavor with minimal cleanup. Preparing dinner from scratch also creates a natural boundary between work hours and evening rest.',
      },
      {
        title: 'Designing a Quiet Workspace',
        author: 'Type Orbit Editorial',
        source: 'Type Orbit Ergonomics Guide',
        difficulty: 'normal',
        tags: ['workspace', 'ergonomics', 'focus'],
        body: 'Your desk environment quietly shapes how long you can sustain deep focus. Positioning your monitor at eye level, keeping your wrists neutral above the keyboard, and clearing unrelated clutter from view reduces physical strain. Soft indirect lighting prevents eye fatigue during late afternoon sessions.',
      },
      {
        title: 'The Value of Handwritten Notes',
        author: 'Type Orbit Editorial',
        source: 'Type Orbit Learning Archive',
        difficulty: 'easy',
        tags: ['notes', 'memory', 'writing'],
        body: 'While digital tools excel at search and speed, sketching key ideas on paper slows your thinking just enough to deepen comprehension. Summarizing a meeting in five concise bullet points forces you to distinguish essential decisions from background chatter.',
      },
    ],
  },
  {
    category: 'Technology',
    items: [
      {
        title: 'How the Web Browser Renders a Page',
        author: 'MDN Contributors (Summary)',
        source: 'MDN Web Docs - Critical Rendering Path',
        difficulty: 'normal',
        tags: ['web', 'browser', 'rendering'],
        body: 'When you enter an address, the browser parses HTML into the Document Object Model and CSS into the CSS Object Model. It merges both trees into a render tree, computes exact geometry during layout, and paints pixels onto composited layers. Minimizing layout thrashing keeps animations smooth at sixty frames per second.',
      },
      {
        title: 'Local-First Software Principles',
        author: 'Ink & Switch (Concept Summary)',
        source: 'Local-First Software Research Essay',
        difficulty: 'hard',
        tags: ['architecture', 'privacy', 'offline'],
        body: 'Local-first software keeps the primary copy of user data directly on the local device using IndexedDB or local files. Actions complete instantaneously without waiting for network round trips, and applications continue working seamlessly offline. Users retain full ownership and exportability over their records.',
      },
      {
        title: 'Understanding TypeScript Structural Typing',
        author: 'TypeScript Documentation (Summary)',
        source: 'TypeScript Handbook - Type System',
        difficulty: 'normal',
        tags: ['typescript', 'programming', 'types'],
        body: 'TypeScript checks compatibility based on the shape that values have rather than their nominal class declarations. Explicit interfaces act as living contracts between independent modules, catching missing fields and null dereferences at compile time before a single line executes in production.',
      },
      {
        title: 'Why Monotonic Clocks Matter in Software',
        author: 'W3C Web Performance WG (Summary)',
        source: 'W3C High Resolution Time Specification',
        difficulty: 'hard',
        tags: ['timing', 'performance', 'systems'],
        body: 'Wall-clock timestamps from Date.now can jump backward or forward whenever the operating system synchronizes with NTP servers. Measuring elapsed durations with performance.now guarantees a strictly monotonic timeline, preventing negative intervals and inaccurate speed calculations.',
      },
      {
        title: 'Progressive Web Apps and Service Workers',
        author: 'Web.dev Editorial (Summary)',
        source: 'Web.dev - Learn PWA',
        difficulty: 'normal',
        tags: ['pwa', 'offline', 'caching'],
        body: 'A service worker acts as a programmable network proxy inside the browser. By precaching the application shell and applying cache-first strategies to static content bundles, a web app launches reliably even when the user is on an airplane or experiencing unstable connectivity.',
      },
    ],
  },
  {
    category: 'Business',
    items: [
      {
        title: 'Clear Writing in Remote Teams',
        author: 'Type Orbit Editorial',
        source: 'Modern Engineering Management Digest',
        difficulty: 'normal',
        tags: ['communication', 'remote', 'writing'],
        body: 'In distributed teams, crisp written communication replaces endless status meetings. Leading with the conclusion, outlining two concrete options, and stating the exact decision deadline allows teammates across time zones to respond thoughtfully without synchronous interruptions.',
      },
      {
        title: 'Compounding Effects of Small Improvements',
        author: 'Type Orbit Editorial',
        source: 'Operational Excellence Handbook',
        difficulty: 'easy',
        tags: ['kaizen', 'growth', 'strategy'],
        body: 'Sustainable organizations rarely rely on a single dramatic breakthrough. Instead, they remove small points of friction every week, automate repetitive checks, and review outcomes honestly. Over a year, a one percent weekly gain compounds into an unmistakable competitive advantage.',
      },
      {
        title: 'Prioritizing by Impact and Reversibility',
        author: 'Type Orbit Editorial',
        source: 'Product Strategy Notes',
        difficulty: 'normal',
        tags: ['decisions', 'product', 'leadership'],
        body: 'Not all product decisions deserve the same level of ceremony. Reversible two-way doors should be tested quickly with real users, whereas irreversible architectural commitments require careful specification, tradeoff analysis, and deliberate review before execution.',
      },
      {
        title: 'Customer Feedback vs Feature Requests',
        author: 'Type Orbit Editorial',
        source: 'Product Discovery Field Guide',
        difficulty: 'normal',
        tags: ['product', 'users', 'research'],
        body: 'Users are experts at describing their pain points, even when their suggested solutions are overly complex. Listening closely to the underlying workflow reveals simpler designs that solve the root problem without bloating the interface.',
      },
      {
        title: 'Measuring What Actually Matters',
        author: 'Type Orbit Editorial',
        source: 'Analytics & Metrics Primer',
        difficulty: 'hard',
        tags: ['metrics', 'analytics', 'quality'],
        body: 'Vanity metrics like raw page views often mask declining user retention. Pairing outcome metrics such as weekly active completion rate with guardrail metrics like error rate and latency ensures teams optimize for durable value rather than short-term spikes.',
      },
    ],
  },
  {
    category: 'Science',
    items: [
      {
        title: 'Orbital Mechanics and Kepler Laws',
        author: 'NASA Science (Educational Summary)',
        source: 'NASA Solar System Exploration',
        difficulty: 'hard',
        tags: ['astronomy', 'physics', 'orbit'],
        body: 'Every planet travels around the Sun along an elliptical orbit with the Sun located at one focus. As a planet approaches perihelion, gravitational pull accelerates its motion, sweeping out equal areas in equal intervals of time. This elegant symmetry governs satellites and moons alike.',
      },
      {
        title: 'Neuroplasticity and Motor Skill Mastery',
        author: 'NIH Neuroscience (Summary)',
        source: 'National Institutes of Health - Brain Basics',
        difficulty: 'normal',
        tags: ['neuroscience', 'learning', 'habits'],
        body: 'Repeating an accurate physical motion strengthens myelin sheaths around neural pathways in the motor cortex. Practicing slowly with high accuracy builds cleaner signals than rushing through repeated mistakes, because the brain reinforces whichever pattern you perform most consistently.',
      },
      {
        title: 'How Photosynthesis Powers Earth',
        author: 'OpenStax Biology (Summary)',
        source: 'OpenStax Biology 2e (CC-BY 4.0)',
        difficulty: 'normal',
        tags: ['biology', 'energy', 'nature'],
        body: 'Inside plant chloroplasts, chlorophyll molecules capture sunlight to split water molecules and convert carbon dioxide into energy-rich glucose. Oxygen is released as a vital byproduct, sustaining aerobic life across oceans and continents for billions of years.',
      },
      {
        title: 'The Architecture of Ocean Currents',
        author: 'NOAA Ocean Service (Summary)',
        source: 'NOAA Educational Resources',
        difficulty: 'hard',
        tags: ['earth-science', 'climate', 'oceans'],
        body: 'Global thermohaline circulation acts like a vast planetary conveyor belt driven by differences in water temperature and salinity. Warm surface currents carry heat toward polar regions, moderating coastal climates and cycling essential nutrients from the deep ocean floor.',
      },
      {
        title: 'Fibonacci Patterns in Nature',
        author: 'Type Orbit Science Desk',
        source: 'Open Mathematics Reference',
        difficulty: 'normal',
        tags: ['mathematics', 'patterns', 'biology'],
        body: 'From sunflower seed spirals to pine cone scales and nautilus shells, natural growth frequently aligns with the Fibonacci sequence. Packing seeds at the golden angle maximizes exposure to sunlight and rain without leaving wasted gaps between adjacent spirals.',
      },
    ],
  },
  {
    category: 'Literature',
    items: [
      {
        title: 'Opening Reflections from Pride and Prejudice',
        author: 'Jane Austen',
        source: 'Project Gutenberg - Pride and Prejudice (Public Domain)',
        difficulty: 'normal',
        tags: ['classic', 'novel', 'english-lit'],
        body: 'It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife. However little known the feelings or views of such a man may be on his first entering a neighbourhood, this truth is so well fixed in the minds of the surrounding families.',
      },
      {
        title: 'A Study in Observation',
        author: 'Arthur Conan Doyle',
        source: 'Project Gutenberg - The Adventures of Sherlock Holmes (Public Domain)',
        difficulty: 'normal',
        tags: ['mystery', 'classic', 'observation'],
        body: 'You see, but you do not observe. The distinction is clear. When we train our eyes to notice small details rather than gliding past familiar surroundings, ordinary rooms reveal remarkable stories about the habits and journeys of the people who inhabit them.',
      },
      {
        title: 'Simplicity at Walden Pond',
        author: 'Henry David Thoreau',
        source: 'Project Gutenberg - Walden (Public Domain)',
        difficulty: 'hard',
        tags: ['philosophy', 'nature', 'classic'],
        body: 'I went to the woods because I wished to live deliberately, to front only the essential facts of life, and see if I could not learn what it had to teach, and not, when I came to die, discover that I had not lived.',
      },
      {
        title: 'Voyage Across Calm Seas',
        author: 'Jules Verne (Adapted)',
        source: 'Project Gutenberg - Twenty Thousand Leagues Under the Seas (Public Domain)',
        difficulty: 'normal',
        tags: ['adventure', 'ocean', 'classic'],
        body: 'The sea is everything. It covers seven tenths of the terrestrial globe. Its breath is pure and healthy. It is an immense desert where man is never lonely, for he feels life stirring on all sides beneath the quiet surface of the waves.',
      },
      {
        title: 'The Art of Strategy and Patience',
        author: 'Sun Tzu (Lionel Giles Translation)',
        source: 'Project Gutenberg - The Art of War (Public Domain)',
        difficulty: 'hard',
        tags: ['strategy', 'classic', 'wisdom'],
        body: 'In the midst of chaos, there is also opportunity. Victorious strategists win first and then go to battle, while defeated strategists go to battle first and then seek to win. Discipline and preparation outweigh impulsive haste.',
      },
    ],
  },
  {
    category: 'Quotes & Wisdom',
    items: [
      {
        title: 'Stoic Calm Under Pressure',
        author: 'Marcus Aurelius',
        source: 'Project Gutenberg - Meditations (Public Domain)',
        difficulty: 'easy',
        tags: ['stoicism', 'mindset', 'quotes'],
        body: 'You have power over your mind, not outside events. Realize this, and you will find strength. The happiness of your life depends upon the quality of your thoughts, so guard your attention with care and calm discipline.',
      },
      {
        title: 'Craftsmanship and Persistence',
        author: 'Seneca (Adapted)',
        source: 'Project Gutenberg - Letters from a Stoic (Public Domain)',
        difficulty: 'normal',
        tags: ['craft', 'patience', 'quotes'],
        body: 'Luck is what happens when preparation meets opportunity. No wind is favorable to the sailor who does not know which port to steer toward. Begin each session with a clear intention and finish what you start.',
      },
      {
        title: 'Curiosity and Scientific Inquiry',
        author: 'Marie Curie (Historical Quote)',
        source: 'Nobel Prize Archives (Public Record)',
        difficulty: 'easy',
        tags: ['science', 'curiosity', 'quotes'],
        body: 'Nothing in life is to be feared, it is only to be understood. Now is the time to understand more, so that we may fear less. Steady curiosity turns unfamiliar challenges into fascinating discoveries.',
      },
      {
        title: 'The Discipline of Daily Practice',
        author: 'Aristotle (Will Durant Summary)',
        source: 'Classical Philosophy Compendium',
        difficulty: 'easy',
        tags: ['habits', 'excellence', 'quotes'],
        body: 'We are what we repeatedly do. Excellence, then, is not an act, but a habit. Five focused minutes every day outperforms a single exhausted hour once a month.',
      },
      {
        title: 'Simplicity in Engineering Design',
        author: 'Antoine de Saint-Exupery',
        source: 'Classic Literary Aphorisms',
        difficulty: 'normal',
        tags: ['design', 'simplicity', 'quotes'],
        body: 'Perfection is achieved, not when there is nothing more to add, but when there is nothing left to take away. Clean tools stay out of the user way and let talent shine.',
      },
    ],
  },
  {
    category: 'Language Learning',
    items: [
      {
        title: 'Practical Phrases for Technical Discussions',
        author: 'Type Orbit Language Lab',
        source: 'Type Orbit Bilingual Learning Series',
        difficulty: 'easy',
        tags: ['english', 'workplace', 'phrases'],
        body: 'Could you walk me through the edge cases in this workflow? Let us double-check the assumptions before we commit to a timeline. That tradeoff makes sense, and I will summarize the action items right after this call.',
      },
      {
        title: 'Nuances of English Prepositions',
        author: 'Type Orbit Language Lab',
        source: 'Cambridge Grammar Reference Notes',
        difficulty: 'normal',
        tags: ['grammar', 'prepositions', 'learning'],
        body: 'We arrive at a small station, arrive in a major city, and rely on consistent feedback. Mastering small prepositions makes spoken and written English sound natural, concise, and immediately trustworthy to native readers.',
      },
      {
        title: 'Active Voice for Stronger Sentences',
        author: 'William Strunk Jr. (Adapted)',
        source: 'Project Gutenberg - The Elements of Style (Public Domain)',
        difficulty: 'normal',
        tags: ['writing', 'style', 'clarity'],
        body: 'Vigorous writing is concise. A sentence should contain no unnecessary words, and a paragraph no unnecessary sentences. Prefer the active voice because it is usually more direct and vigorous than the passive.',
      },
      {
        title: 'Everyday Idioms in Modern Conversation',
        author: 'Type Orbit Language Lab',
        source: 'Type Orbit Idiom Dictionary',
        difficulty: 'easy',
        tags: ['idioms', 'conversation', 'vocabulary'],
        body: 'Starting from scratch can feel intimidating, yet breaking a big project into bite-sized pieces helps you hit your stride quickly. Once you get the hang of the rhythm, everything clicks into place.',
      },
      {
        title: 'Reading Context Clues Effectively',
        author: 'Type Orbit Language Lab',
        source: 'Open English Reading Guide',
        difficulty: 'normal',
        tags: ['reading', 'vocabulary', 'study'],
        body: 'When you encounter an unfamiliar word in an article, pause before reaching for a dictionary. Examine the surrounding sentence structure, tone, and contrast words; most meanings reveal themselves naturally through context.',
      },
    ],
  },
  {
    category: 'Typing Skills',
    items: [
      {
        title: 'Home Row Anchor and Finger Travel',
        author: 'Type Orbit Coaching Team',
        source: 'Type Orbit Touch Typing Curriculum',
        difficulty: 'easy',
        tags: ['home-row', 'posture', 'accuracy'],
        body: 'Rest your index fingers lightly on the tactile bumps of F and J. Returning cleanly to the home row after reaching for upper or lower keys keeps your hands oriented without ever glancing down at the keyboard.',
      },
      {
        title: 'Why Accuracy Unlocks Higher Speed',
        author: 'Type Orbit Coaching Team',
        source: 'Type Orbit Touch Typing Curriculum',
        difficulty: 'easy',
        tags: ['accuracy', 'speed', 'rhythm'],
        body: 'Every typo costs far more time than a single missed keystroke: your brain must detect the error, reach for backspace, re-aim, and rebuild momentum. Holding ninety-eight percent accuracy naturally pushes your speed upward.',
      },
      {
        title: 'Mastering Punctuation and Capitalization',
        author: 'Type Orbit Coaching Team',
        source: 'Type Orbit Touch Typing Curriculum',
        difficulty: 'normal',
        tags: ['punctuation', 'shift', 'symbols'],
        body: 'Use the opposite hand to hold the Shift key whenever you capitalize a letter or type a colon, question mark, or quotation mark. Balanced two-hand shifting prevents awkward wrist twisting and keeps your cadence steady.',
      },
      {
        title: 'Developing Even Keystroke Cadence',
        author: 'Type Orbit Coaching Team',
        source: 'Type Orbit Touch Typing Curriculum',
        difficulty: 'normal',
        tags: ['cadence', 'consistency', 'flow'],
        body: 'Fast typists rarely mash bursts of keys followed by long pauses. Instead, they glide at a steady metronome tempo, reading two words ahead of their fingers so the hands flow smoothly across familiar letter pairs.',
      },
      {
        title: 'Numbers, Symbols, and Code Typing Flow',
        author: 'Type Orbit Coaching Team',
        source: 'Type Orbit Developer Typing Guide',
        difficulty: 'expert',
        tags: ['symbols', 'numbers', 'programming'],
        body: 'Typing technical text combines prose with brackets, underscores, hyphens, and digits like 2026 or 99.5%. Practicing structured symbols in real sentences builds reliable muscle memory for both coding and data analysis.',
      },
    ],
  },
];

const VARIANT_EXPANSIONS: readonly { suffix: string; extra: string; diffShift: DifficultyLevel }[] = [
  {
    suffix: 'Quick Drill',
    extra: '',
    diffShift: 'easy',
  },
  {
    suffix: 'Core Reading',
    extra:
      ' Practicing this passage at a calm, steady pace helps you notice recurring letter patterns while absorbing practical ideas. Keep your shoulders relaxed, breathe evenly, and let accuracy guide your rhythm from the first word to the final period.',
    diffShift: 'normal',
  },
  {
    suffix: 'Extended Study',
    extra:
      ' Looking closely at how each sentence connects to the next trains both reading comprehension and forward look-ahead while typing. Instead of rushing through unfamiliar words, slow down slightly for clean keystrokes and immediately recover your natural tempo on the next clause. Consistent daily sessions turn deliberate attention into effortless flow over weeks and months.',
    diffShift: 'hard',
  },
];

export function buildEnglishPassages(): RawPassageSeed[] {
  const result: RawPassageSeed[] = [];
  for (const group of EN_TOPICS) {
    for (const item of group.items) {
      for (let v = 0; v < VARIANT_EXPANSIONS.length; v += 1) {
        const variant = VARIANT_EXPANSIONS[v];
        if (!variant) continue;
        const content = variant.extra ? `${item.body}${variant.extra}` : item.body;
        result.push({
          title: v === 0 ? item.title : `${item.title} - ${variant.suffix}`,
          category: group.category,
          difficulty: v === 0 ? item.difficulty : variant.diffShift,
          author: item.author,
          source: item.source,
          tags: item.tags,
          paragraphs: [content],
        });
      }
    }
  }
  return result;
}
