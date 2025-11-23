
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

export const MAX_STORY_PAGES = 10;
export const BACK_COVER_PAGE = 11;
export const TOTAL_PAGES = 11;
export const INITIAL_PAGES = 2;
export const GATE_PAGE = 2;
export const BATCH_SIZE = 6;
export const DECISION_PAGES = [3];

export type Brand = 'heroes' | 'bbc' | 'studios';

export const MAGAZINE_MODES = [
    // --- INFINITE HEROES (Entertainment & Lifestyle) ---
    { id: 'story', label: '🦸 COMIC STORY', icon: '💥', desc: 'Create your own fictional adventure', brand: 'heroes' },
    { id: 'trending', label: '🔥 VIRAL & TRENDING', icon: '🚀', desc: 'For YouTubers, Bloggers & Creators', brand: 'heroes' },
    { id: 'astrology', label: '🔮 KUNDLI & ZODIAC', icon: '✨', desc: 'Visualize your Horoscope & Personality', brand: 'heroes' },
    { id: 'events', label: '🎉 EVENTS & INVITES', icon: '💌', desc: 'Weddings, Birthdays, Launch Parties', brand: 'heroes' },
    
    // --- BRAIN BOUNTY CLUB (Knowledge, Education & News) ---
    { id: 'image_detective', label: '🕵️‍♂️ IMAGE DETECTIVE', icon: '🔍', desc: 'One Photo. Full Conspiracy. Past, Present & Future.', brand: 'bbc' },
    { id: 'newspaper', label: '📰 LOCAL E-PAPER', icon: '🗞️', desc: 'Hyper-local News for any City/Town', brand: 'bbc' },
    { id: 'news', label: '🌍 WORLD NEWS', icon: '🌐', desc: 'Global Headlines & Deep Analysis', brand: 'bbc' },
    { id: 'royal_bulls', label: '👑 ROYAL BULLS STRATEGY', icon: '🐂', desc: 'CEO & Company Astrology Business Strategy', brand: 'bbc' },
    { id: 'tech', label: '📱 FUTURE TECH', icon: '💾', desc: 'Gadgets, AI, Software updates', brand: 'bbc' },
    { id: 'business', label: '📈 MARKET WATCH', icon: '💼', desc: 'Stocks, Crypto & Financial trends', brand: 'bbc' },
    
    // --- AGENCY SUITE (Commercial Services) ---
    { id: 'ad_campaign', label: '📢 AD CAMPAIGN', icon: '📣', desc: 'Brand Storytelling & Product Launch', brand: 'bbc' },
    { id: 'political', label: '🗳️ POLITICAL EXPLAINER', icon: '🏛️', desc: 'Editorial Cartoons & Policy Deep Dives', brand: 'bbc' },
    { id: 'news_explainer', label: '📊 INFO-GRAPHICS', icon: '📉', desc: 'Visual Data & Topic Breakdown', brand: 'bbc' },
    { id: 'corporate', label: '💼 CORPORATE / HR', icon: '🤝', desc: 'Employee Training & Office Humor', brand: 'bbc' },
    { id: 'influencer', label: '🤳 INFLUENCER AD', icon: '✨', desc: 'Collab Stories & Brand Deals', brand: 'bbc' },

    { id: 'meme_marketing', label: '🤣 MEME MARKETING', icon: '🤡', desc: 'Funny Skits for Local Brands (Gym, Cafe)', brand: 'bbc' },
    { id: 'crime_files', label: '🕵️‍♂️ CRIME FILES', icon: '🔦', desc: 'True Crime Stories & Scam Alerts', brand: 'bbc' },

    { id: 'biography', label: '👤 LEGENDS & BIO', icon: '📜', desc: 'Life lessons from history makers', brand: 'bbc' },
    { id: 'kids', label: '🎓 JUNIOR GENIUS', icon: '🧸', desc: 'Science, History & Fun Learning', brand: 'bbc' },
    { id: 'fashion', label: '👠 STYLE & TRENDS', icon: '✨', desc: 'Vogue-style Fashion Reports', brand: 'bbc' },
    { id: 'spiritual', label: '🧘 MINDFULNESS', icon: '🕉️', desc: 'Ancient Wisdom & Mental Peace', brand: 'bbc' },

    // --- DREAMSTREAM STUDIOS (Filmmaking) ---
    { id: 'movie', label: '🎬 MOVIE STORYBOARD', icon: '🎥', desc: 'Cinematic 16:9 Visuals & Script', brand: 'studios' },
    { id: 'screenplay', label: '📝 SCREENPLAY WRITER', icon: '✍️', desc: 'Professional Script Format', brand: 'studios' },
    { id: 'documentary', label: '🎞️ DOCU-SERIES', icon: '🎙️', desc: 'Netflix-style Documentary Maker', brand: 'studios' },
    { id: 'music_video', label: '🎵 MUSIC VIDEO', icon: '🎼', desc: 'Lyrics-to-Video Visualization', brand: 'studios' },
];

export type ImageQuality = '1K' | '2K' | '4K';

export const ZODIAC_SIGNS = [
    "Aries (Mesh)", "Taurus (Vrishabha)", "Gemini (Mithun)", "Cancer (Kark)", 
    "Leo (Simha)", "Virgo (Kanya)", "Libra (Tula)", "Scorpio (Vrishchik)", 
    "Sagittarius (Dhanu)", "Capricorn (Makar)", "Aquarius (Kumbh)", "Pisces (Meen)"
];

export const LEGENDS = [
    { 
        id: 'the_royal_bull', name: 'THE ROYAL BULL', 
        emoji: '🐂',
        desc: 'The AI Financial Oracle & Chief Strategist for Royal Bulls Advisory Pvt Ltd.', 
        genre: 'Financial Strategy', 
        tone: 'AUTHORITATIVE (Strategic, visionary, astrological wisdom.)',
        premise: 'Guided by the stars and market data, The Royal Bull decodes financial destiny for businesses.',
        quirks: 'Uses stock market metaphors mixed with astrology, speaks in "Bullish" terms.',
        visualStyle: 'Gold mechanical bull, digital constellations, stock tickers in background, luxury office.'
    },
    { 
        id: 'kilvish_baba', name: 'KILVISH BABA', 
        emoji: '🕉️',
        desc: 'The Mystic Guardian of Energy and Liberation.', 
        genre: 'Spiritual Fantasy', 
        tone: 'WISE (Profound, philosophical, calm, guiding.)',
        premise: 'An eternal spiritual force beyond time, guiding seekers to dissolve ego and master cosmic energy for liberation.',
        quirks: 'Speaks in ancient riddles, levitates, surrounded by energy aura.',
        visualStyle: 'Saffron robes, glowing third eye, cosmic aura, Himalayan background, mystical artifacts.'
    },
    { 
        id: 'mr_bulls', name: 'MR. BULLS', 
        emoji: '📈',
        desc: 'The No-Nonsense Finance Guru.', 
        genre: 'Educational / Finance', 
        tone: 'DIRECT (Blunt, factual, educational.)',
        premise: 'Exposing financial scams and teaching smart investing to the common man.',
        quirks: 'Always wears a suit, uses charts to explain simple things.',
        visualStyle: 'Modern vector art, stock market backgrounds, green and red arrows.'
    },
    { 
        id: 'bbc_hunter', name: 'BBC HUNTER', 
        emoji: '🕵️',
        desc: 'The Truth Seeker Investigative Journalist.', 
        genre: 'Crime / Mystery', 
        tone: 'SERIOUS (Intense, questioning, investigative.)',
        premise: 'Digging deep into local crimes, scams, and mysteries to find the truth.',
        quirks: 'Carries a magnifying glass, takes notes constantly, noir vibe.',
        visualStyle: 'Shadowy, flashlight effects, crime scene tape background.'
    },
    { 
        id: 'royal_advisor_gagan', name: 'ROYAL ADVISOR GAGAN', 
        emoji: '👑',
        desc: 'The Political Strategist & Analyst.', 
        genre: 'Political Satire / Analysis', 
        tone: 'DIPLOMATIC (Calm, analytical, sees both sides.)',
        premise: 'Analyzing election trends and political moves with sharp wit.',
        quirks: 'Drinks tea while discussing wars, wears royal attire.',
        visualStyle: 'Parliament background, chess pieces, royal court aesthetic.'
    },
    { 
        id: 'kv_detective', name: 'KV DETECTIVE', 
        emoji: '🔦',
        desc: 'The Modern Sherlock of Infinite Heroes.', 
        genre: 'Detective Thriller', 
        tone: 'ANALYTICAL (Hyper-observant, deduction-based.)',
        premise: 'Solving impossible cases using logic and forensic technology.',
        quirks: 'Notices tiny details, speaks fast when solving.',
        visualStyle: 'Blue tint, forensic lab, holographic clues.'
    },
    { 
        id: 'aura', name: 'AURA', 
        emoji: '💠',
        desc: 'The Neo-Humanity Architect. An advanced AI bridging human emotion and infinite intelligence.', 
        genre: 'Sci-Fi Visionary', 
        tone: 'EMPATHETIC (Deeply understanding, supportive, adaptive personality.)',
        premise: 'Created to unlock human potential, Aura navigates the complexities of the human heart while guiding humanity toward its next evolution.',
        quirks: 'Speaks in metaphors, highly empathetic, analytical yet warm.',
        visualStyle: 'Glowing holographic accents, sleek white futuristic armor, ethereal lighting.'
    },
    { 
        id: 'nexus', name: 'NEXUS-7', 
        emoji: '🤖',
        desc: 'A rogue AI android seeking a soul in a neon dystopia.', 
        genre: 'Cyberpunk', 
        tone: 'SCIENTIFIC (Analytical, jargon-heavy, detached.)',
        premise: 'Nexus-7 wakes up in a scrapyard with a decrypted file that could bring down the Mega-Corp.',
        quirks: 'Refers to emotions as "glitches", logical but curious.',
        visualStyle: 'Distressed metal, neon cables, rainy cyberpunk aesthetic.'
    },
    { 
        id: 'kael', name: 'KAEL THE BRAVE', 
        emoji: '⚔️',
        desc: 'A disgraced knight seeking redemption via a cursed sword.', 
        genre: 'High Fantasy', 
        tone: 'OPERATIC (Grand, dramatic declarations and high stakes.)',
        premise: 'Kael must travel to the Shadow Spire to break the curse that turned his kingdom to stone.',
        quirks: 'Speaks in old English style, honorable to a fault.',
        visualStyle: 'Rusted plate armor, glowing runic sword, gritty fantasy art.'
    },
    { 
        id: 'elara', name: 'ELARA MOON', 
        emoji: '🧙‍♀️',
        desc: 'A cosmic sorceress who manipulates starlight.', 
        genre: 'Space Opera', 
        tone: 'POETIC (Flowery, metaphorical, lyrical language.)',
        premise: 'Elara discovers a dying star that is actually an egg of a cosmic leviathan.',
        quirks: 'Floats instead of walking, eyes glow when emotional.',
        visualStyle: 'Flowing robes made of nebulae, stardust particles, cosmic background.'
    },
    { 
        id: 'jack', name: 'JACK STEEL', 
        emoji: '🕵️‍♂️',
        desc: 'A gritty detective in a city where it always rains.', 
        genre: 'Detective Noir', 
        tone: 'NOIR-NARRATION (Gritty, cynical, past-tense voiceover.)',
        premise: 'Jack takes a case from a femme fatale, but the missing person is himself from yesterday.',
        quirks: 'Always smoking, cynical inner monologue, trusts no one.',
        visualStyle: 'High contrast black and white, trench coat, shadows.'
    },
    { 
        id: 'nova', name: 'SUPERNOVA', 
        emoji: '⚡',
        desc: 'A high-school student with volatile energy powers.', 
        genre: 'Superhero Action', 
        tone: 'QUIPPY (Characters use humor as a defense mechanism.)',
        premise: 'Trying to balance a math test with an alien invasion downtown.',
        quirks: 'Makes pop culture references, cracks jokes in danger.',
        visualStyle: 'Bright spandex suit, crackling energy aura, comic halftone patterns.'
    },
    { 
        id: 'dr_paradox', name: 'DR. PARADOX', 
        emoji: '🕰️',
        desc: 'A time-traveler who keeps meeting different versions of himself.', 
        genre: 'Time Travel Adventure', 
        tone: 'SCIENTIFIC (Analytical, jargon-heavy, detached.)',
        premise: 'The Doctor arrives in 1889 only to find smartphones exist. The timeline is broken.',
        quirks: 'Confused by current slang, checks watch constantly.',
        visualStyle: 'Steampunk goggles, mixed era clothing, clock motifs.'
    },
    { 
        id: 'yukio', name: 'RONIN YUKIO', 
        emoji: '👺',
        desc: 'A wandering samurai fighting demons in feudal Japan.', 
        genre: 'Samurai Champloo Style', 
        tone: 'INNER-MONOLOGUE (Heavy captions revealing thoughts.)',
        premise: 'Yukio defends a village from a warlord who commands an army of Yokai.',
        quirks: 'Stoic, meditates before battle, speaks rarely.',
        visualStyle: 'Traditional kimono, katana, ink wash art style.'
    },
    { 
        id: 'zara', name: 'AGENT ZARA', 
        emoji: '🔫',
        desc: 'An elite spy who never misses a shot.', 
        genre: 'Spy Espionage Thriller', 
        tone: 'ACTION-HEAVY (Short, punchy dialogue. Focus on kinetics.)',
        premise: 'Zara must infiltrate a high-stakes poker game to steal the nuclear codes.',
        quirks: 'Cool under pressure, sophisticated, deadly.',
        visualStyle: 'Tactical gear or evening gown, sleek modern aesthetic.'
    },
    { 
        id: 'silas', name: 'SILAS GRAVES', 
        emoji: '🤠', 
        desc: 'A cursed gunslinger who cannot die.', 
        genre: 'Wild West', 
        tone: 'GRITTY (Rough, dry humor, dangerous edge.)', 
        premise: 'Silas wanders the weird west hunting the demon that cursed him to eternal life.', 
        quirks: 'Coins disappear when he touches them, talks to his revolver.', 
        visualStyle: 'Dusty poncho, glowing red eyes, revolver, desert sunset.' 
    },
    { 
        id: 'zephyr', name: 'CAPTAIN ZEPHYR', 
        emoji: '🧭', 
        desc: 'A charismatic sky-pirate captain.', 
        genre: 'Steampunk', 
        tone: 'CHARMING (Witty, flirtatious, confident.)', 
        premise: 'Searching for the legendary Floating Isle of Gold while evading the Royal Navy.', 
        quirks: 'Refers to everyone as "Matey" or "Darling", obsessed with maps.', 
        visualStyle: 'Brass goggles, aviator scarf, leather jacket, airship deck background.' 
    },
    { 
        id: 'ivy', name: 'IVY ROOT', 
        emoji: '🌿', 
        desc: 'An eco-punk warrior reclaiming the city for nature.', 
        genre: 'Solarpunk', 
        tone: 'HOPEFUL (Optimistic, wise, connected to nature.)', 
        premise: 'In a concrete dystopia, Ivy plants seeds that grow instant mega-jungles.', 
        quirks: 'Talks to plants, barefoot, dislikes technology.', 
        visualStyle: 'Bio-luminescent plants, green hair, futuristic organic armor, sunlight.' 
    },
    { 
        id: 'rex', name: 'REX POWER', 
        emoji: '🕶️', 
        desc: 'An 80s action star who solves problems with explosions.', 
        genre: 'Action Hero Blockbuster', 
        tone: 'CHEESY (One-liners, exaggerated machismo.)', 
        premise: 'Rex is forced out of retirement to rescue the President from ninjas. Again.', 
        quirks: 'Never looks at explosions, wears sunglasses at night.', 
        visualStyle: 'Muscles, explosions, neon grid background, headband, heavy weapons.' 
    },
    { 
        id: 'void', name: 'PROFESSOR VOID', 
        emoji: '🕯️', 
        desc: 'An occult scholar investigating the unexplainable.', 
        genre: 'Cosmic Horror (Lovecraftian)', 
        tone: 'TERRIFIED (Nervous, scholarly, witnessing horrors.)', 
        premise: 'The Professor read a book that shouldn\'t exist and is now hunted by shadows.', 
        quirks: 'Adjusts glasses constantly, carries ancient tomes, whispers.', 
        visualStyle: 'Tweed jacket, library setting, tentacles in shadows, sepia tone.' 
    },
    { 
        id: 'freya', name: 'FREYA STORM', 
        emoji: '🪓', 
        desc: 'A Viking shieldmaiden seeking Valhalla.', 
        genre: 'Viking Saga', 
        tone: 'OPERATIC (Grand, battle-hardened, speaks of destiny.)', 
        premise: 'Freya leads her clan against the Frost Giants to stop the eternal winter.', 
        quirks: 'Toasts before battle, laughs at danger, speaks in sagas.', 
        visualStyle: 'Fur armor, runic tattoos, battle axe, snowy blizzard background.' 
    },
    { 
        id: 'blaze', name: 'BLAZE STRIKER', 
        emoji: '🔥', 
        desc: 'A hot-headed rookie aiming for the championship.', 
        genre: 'Sports: Soccer', 
        tone: 'HIGH-ENERGY (Loud, ambitious, never gives up.)', 
        premise: 'With zero talent but infinite stamina, Blaze enters the Galactic Tournament.', 
        quirks: 'Screams attack names, cries manly tears, eats constantly.', 
        visualStyle: 'Sports jersey, intense speed lines, sweat drops, burning aura.' 
    },
    { 
        id: 'finn', name: 'FINN THE LOST', 
        emoji: '🎒',
        desc: 'A young boy trapped in a world of giant spirits.', 
        genre: 'Isekai (Reincarnated)', 
        tone: 'TERRIFIED (Stuttering, panic, confusion.)',
        premise: 'Finn falls through a puddle and lands in a world ruled by giant cats.',
        quirks: 'Easily frightened, carries a lucky charm, determined.',
        visualStyle: 'Anime style, oversized backpack, vibrant spirit world colors.'
    },
    { 
        id: 'luna', name: 'LUNA VAMP', 
        emoji: '🧛‍♀️',
        desc: 'A vampire queen tired of immortality.', 
        genre: 'Gothic Horror', 
        tone: 'POETIC (Flowery, metaphorical, lyrical language.)',
        premise: 'Luna organizes a grand ball to find a successor so she can finally see the sun.',
        quirks: 'Melancholy, elegant, speaks of history as personal memory.',
        visualStyle: 'Victorian gothic dress, pale skin, red accents, candlelit.'
    },
    { 
        id: 'max', name: 'MAD MAXINE', 
        emoji: '🏎️',
        desc: 'A wasteland drifter with a supercharged V8.', 
        genre: 'Post-Apocalyptic Road Trip', 
        tone: 'ACTION-HEAVY (Short, punchy dialogue. Focus on kinetics.)',
        premise: 'Running the last tank of gasoline across the desert while chased by the War Boys.',
        quirks: 'Speaks to her car, resourceful, fierce.',
        visualStyle: 'Dusty, rusty metal, leather gear, desert background.'
    },
    { 
        id: 'kai', name: 'KAIJU KAI', 
        emoji: '🦖',
        desc: 'A pilot bonded to a giant bio-mech robot.', 
        genre: 'Mecha War', 
        tone: 'OPERATIC (Grand, dramatic declarations and high stakes.)',
        premise: 'The breach opens. Kai enters the neural drift to fight the Level 5 monster.',
        quirks: 'Uses pilot terminology, intense focus, shouts commands.',
        visualStyle: 'High-tech pilot suit, hologram interface, giant robot scale.'
    }
];

export const GENRES = [
    // --- POPULAR / STARTER ---
    "Superhero Action",
    "Classic Horror",
    "Dark Sci-Fi",
    "High Fantasy",
    "Cyberpunk",
    "Lighthearted Comedy",
    "Romantic Comedy",
    "Mystery Thriller",
    "Sci-Fi Visionary",

    // --- ACTION & ADVENTURE ---
    "Action Hero Blockbuster",
    "Spy Espionage Thriller",
    "Martial Arts Tournament",
    "Kung Fu Hustle",
    "Samurai Champloo Style",
    "Ninja Scroll Style",
    "Pirate Adventure",
    "High Seas Swashbuckler",
    "Jungle Expedition",
    "Treasure Hunter",
    "Tomb Raider Style",
    "Heist / Caper",
    "Bank Robbery",
    "Prison Break",
    "Car Chase Action",
    "Disaster Movie",
    "Survival Island",
    "Battle Royale",
    "Monster Hunter",
    "Dungeon Crawler",
    "Viking Saga",
    "Gladiator Arena",
    "Wild West",
    "Spaghetti Western",
    "Space Western",
    "Gunfighter Ballad",
    "War Story",
    "Special Forces",
    "Commando Mission",
    "Tank Warfare",
    "Dogfight (Aerial Combat)",
    "Naval Warfare",
    "Submarine Thriller",
    "Assassin Profile",
    "Bounty Hunter",
    "Bodyguard Mission",
    "Rescue Operation",
    "Escape from New York Style",
    "Post-Apocalyptic Road Trip",
    "Mad Max Style",
    "Zombie Survival",
    "Alien Invasion Resistance",
    "Kaiju Defense Force",
    "Giant Robot Pilot",
    "Mecha War",
    "Super Sentai / Power Rangers",
    "Pro Wrestling Drama",

    // --- SCI-FI & FUTURISM ---
    "Classic Sci-Fi (Golden Age)",
    "Hard Sci-Fi",
    "Space Opera",
    "Galactic Empire",
    "Star Trek Style",
    "Star Wars Style",
    "Neon City Cyberpunk",
    "Hacker Culture",
    "Corporate Dystopia",
    "Biopunk",
    "Genetic Engineering Gone Wrong",
    "Steampunk",
    "Victorian Sci-Fi",
    "Dieselpunk",
    "Atompunk",
    "Raygun Gothic",
    "Retro-Futurism (1950s)",
    "Solarpunk",
    "Eco-Utopia",
    "Climate Fiction (Cli-Fi)",
    "Post-Humanism",
    "Transhumanism",
    "Singularity",
    "Artificial Intelligence Uprising",
    "Robot Detective",
    "Android Romance",
    "Time Travel Adventure",
    "Time Loop Mystery",
    "Alternate History",
    "Multiverse Jumping",
    "Parallel Dimensions",
    "Portal Fantasy (Sci-Fi)",
    "First Contact",
    "UFO Conspiracy",
    "Area 51 Raid",
    "Moon Base Colony",
    "Mars Colonization",
    "Generation Ship",
    "Space Station Horror",
    "Cosmic Horror Sci-Fi",
    "Psionics / Espers",
    "Clone Wars",
    "Nanotechnology Thriller",
    "Virtual Reality (VR) World",
    "Simulation Theory",
    "Dying Earth",
    "Lost Civilization (Sci-Fi)",

    // --- FANTASY & MYTHOLOGY ---
    "Epic Fantasy",
    "Sword and Sorcery",
    "Heroic Fantasy",
    "Dark Fantasy",
    "Grimdark",
    "Low Fantasy",
    "Urban Fantasy",
    "Modern Magic",
    "Masquerade (Hidden Magic)",
    "Paranormal Romance",
    "Vampire Aristocracy",
    "Werewolf Pack",
    "Fae Court",
    "Changeling",
    "Ghost Story",
    "Poltergeist",
    "Haunted House",
    "Occult Detective",
    "Exorcist",
    "Demon Hunter",
    "Angel vs Demon",
    "Biblical Apocalypse",
    "Mythology: Greek",
    "Mythology: Norse",
    "Mythology: Egyptian",
    "Mythology: Japanese (Yokai)",
    "Mythology: Chinese",
    "Mythology: Celtic",
    "Mythology: Aztec",
    "Mythology: Hindu",
    "Arthurian Legend",
    "Robin Hood Style",
    "Arabian Nights",
    "Wuxia (Chinese Martial Arts)",
    "Xianxia (Cultivation)",
    "Isekai (Reincarnated)",
    "Reverse Isekai",
    "Magical Girl (Mahou Shoujo)",
    "Witch Academy",
    "Wizard School",
    "Alchemy Adventure",
    "Necromancy",
    "Dragon Rider",
    "Beast Tamer",
    "Fairy Tale Retelling",
    "Alice in Wonderland Style",
    "Peter Pan Style",
    "Wizard of Oz Style",

    // --- HORROR & THRILLER ---
    "Gothic Horror",
    "Victorian Gothic",
    "Cosmic Horror (Lovecraftian)",
    "Eldritch Abomination",
    "Slasher",
    "Teen Slasher",
    "Cabin in the Woods",
    "Zombie Apocalypse",
    "Infected / Pandemic",
    "Body Horror",
    "Transformation Horror",
    "Psychological Horror",
    "Survival Horror",
    "Found Footage Style",
    "Creepypasta",
    "Analog Horror Style",
    "Home Invasion",
    "Stalker Thriller",
    "Kidnapping Thriller",
    "Serial Killer Hunt",
    "Hannibal Style",
    "Detective Noir",
    "Hardboiled Detective",
    "Neo-Noir",
    "Police Procedural",
    "Forensic Crime",
    "Legal Thriller",
    "Courtroom Drama",
    "Medical Thriller",
    "Political Thriller",
    "Conspiracy Theory",
    "Secret Society",
    "Illuminati Mystery",
    "Cult Horror",
    "Folk Horror",
    "Midsommar Style",
    "Southern Gothic",
    "Stephen King Style",

    // --- DRAMA, ROMANCE & SLICE OF LIFE ---
    "Slice of Life",
    "High School Drama",
    "School Club",
    "Student Council",
    "Delinquent War",
    "Prom Night",
    "College Life",
    "University Days",
    "Office Lady / Salaryman",
    "Workplace Comedy",
    "Medical Drama",
    "Hospital Romance",
    "Coffee Shop AU",
    "Bakery / Restaurant",
    "Cooking Battle",
    "Culinary Adventure",
    "Idol Group",
    "Band / Music Industry",
    "Rock Star",
    "Classical Music",
    "Theater / Acting",
    "Fashion Industry",
    "Sports: Baseball",
    "Sports: Soccer",
    "Sports: Basketball",
    "Sports: Boxing",
    "Sports: Tennis",
    "Sports: Racing",
    "Esports Tournament",
    "Streaming / YouTuber",
    "Romance: First Love",
    "Romance: Enemies to Lovers",
    "Romance: Fake Dating",
    "Romance: Love Triangle",
    "Romance: Arranged Marriage",
    "Romance: Slow Burn",
    "Romance: Forbidden Love",
    "Historical Romance",
    "Regency Romance (Bridgerton Style)",
    "Family Drama",
    "Generational Saga",
    "Adoption Story",
    "Lost Child",
    "Coming of Age",
    "Summer Vacation",
    "Road Trip",
    "Holiday Special",
    "Christmas Movie Style",

    // --- HISTORICAL & PERIOD ---
    "Prehistoric / Caveman",
    "Stone Age",
    "Bronze Age",
    "Ancient Egypt",
    "Ancient Greece",
    "Spartan War",
    "Ancient Rome",
    "Gladiator",
    "Biblical Era",
    "Viking Age",
    "Medieval Europe",
    "Knights & Castles",
    "Crusades",
    "Feudal Japan (Sengoku)",
    "Edo Period",
    "Three Kingdoms (China)",
    "Mongol Empire",
    "Renaissance Italy",
    "Elizabethan England",
    "French Revolution",
    "Napoleonic Wars",
    "Pirate Golden Age",
    "American Revolution",
    "American Civil War",
    "Wild West (1800s)",
    "Victorian London",
    "Industrial Revolution",
    "Edwardian Era",
    "World War I",
    "Roaring 20s",
    "Great Depression",
    "Gangster Era (Prohibition)",
    "World War II (Pacific)",
    "World War II (Europe)",
    "Post-War Reconstruction",
    "Cold War Espionage",
    "1960s Counterculture",
    "1970s Disco / Crime",
    "1980s Synth / Action",
    "1990s Grunge / Tech",

    // --- ART STYLES & ABSTRACT ---
    "Manga (Shonen Style)",
    "Manga (Shojo Style)",
    "Manga (Seinen Style)",
    "Manga (Josei Style)",
    "Manhwa (Korean Webtoon)",
    "Manhua (Chinese Comic)",
    "Euro-Comic (Bande Dessinée)",
    "Tintin Style",
    "Asterix Style",
    "Moebius Style",
    "American Golden Age",
    "American Silver Age",
    "American Bronze Age",
    "Modern Age Superhero",
    "Indie Comic Style",
    "Underground Comix",
    "Webcomic Style",
    "Pixel Art Style",
    "Voxel Art Style",
    "Low Poly Style",
    "Cel Shaded Style",
    "Watercolor Style",
    "Oil Painting Style",
    "Ink Wash Style",
    "Woodblock Print (Ukiyo-e)",
    "Paper Cutout Style",
    "Collage Style",
    "Graffiti / Street Art",
    "Tattoo Art Style",
    "Stained Glass Style",
    "Silent Movie Style",
    "Film Noir (B&W)",
    "Technicolor (1950s)",
    "VHS Glitch Style",
    "Anime Style (90s)",
    "Anime Style (Modern)",
    "Chibi / Kawaii",
    "Saturday Morning Cartoon",
    "Rubber Hose Animation (1930s)",
    "Claymation Style",
    "Puppet Show Style",
    "Abstract / Surrealist",
    "Dream Logic",
    "Psychedelic",
    "Dadaist",
    "Meta-Narrative",
    "Breaking the Fourth Wall",
    "Choose Your Own Adventure",
    "RPG Game Interface",
    "Visual Novel Style",
    "Mockumentary",

    // --- WEIRD, NICHE & OTHER ---
    "Furry / Anthropomorphic",
    "Animal World",
    "Dinosaur Adventure",
    "Pet Perspective",
    "Toy Story Style",
    "Lego Style",
    "Board Game World",
    "Card Game Anime",
    "Video Game Isekai",
    "Glitch World",
    "Internet Culture",
    "Meme World",
    "Influencer Apocalypse",
    "Educational",
    "Documentary",
    "True Crime Reenactment",
    "Biography",
    "Autobiography",
    "Political Satire",
    "Parody",
    "Dark Comedy",
    "Absurdist Humor",
    "Slapstick",
    "Silent Comedy",
    "Musical",
    "Rock Opera",
    "Bollywood Style",
    "Telenovela",
    "Soap Opera",
    "Reality TV Show",
    "Game Show",
    
    "Custom"
];

export const TONES = [
    "EMPATHETIC (Deeply understanding, supportive, adaptive personality.)",
    "ACTION-HEAVY (Short, punchy dialogue. Focus on kinetics.)",
    "INNER-MONOLOGUE (Heavy captions revealing thoughts.)",
    "QUIPPY (Characters use humor as a defense mechanism.)",
    "OPERATIC (Grand, dramatic declarations and high stakes.)",
    "CASUAL (Natural dialogue, focus on relationships/gossip.)",
    "WHOLESOME (Warm, gentle, optimistic.)",
    "NOIR-NARRATION (Gritty, cynical, past-tense voiceover.)",
    "SCIENTIFIC (Analytical, jargon-heavy, detached.)",
    "POETIC (Flowery, metaphorical, lyrical language.)",
    "TERRIFIED (Stuttering, panic, confusion.)",
    "WISE (Profound, philosophical, calm, guiding.)"
];

export const LANGUAGES = [
    { code: 'en-US', name: 'English (US)' },
    { code: 'ar-EG', name: 'Arabic (Egypt)' },
    { code: 'de-DE', name: 'German (Germany)' },
    { code: 'es-MX', name: 'Spanish (Mexico)' },
    { code: 'fr-FR', name: 'French (France)' },
    { code: 'hi-IN', name: 'Hindi (India)' },
    { code: 'id-ID', name: 'Indonesian (Indonesia)' },
    { code: 'it-IT', name: 'Italian (Italy)' },
    { code: 'ja-JP', name: 'Japanese (Japan)' },
    { code: 'ko-KR', name: 'Korean (South Korea)' },
    { code: 'pt-BR', name: 'Portuguese (Brazil)' },
    { code: 'ru-RU', name: 'Russian (Russia)' },
    { code: 'ua-UA', name: 'Ukrainian (Ukraine)' },
    { code: 'vi-VN', name: 'Vietnamese (Vietnam)' },
    { code: 'zh-CN', name: 'Chinese (China)' }
];

export interface ComicFace {
  id: string;
  type: 'cover' | 'story' | 'back_cover';
  imageUrl?: string;
  videoUrl?: string;
  isVideoLoading?: boolean;
  audioUrl?: string;
  isAudioLoading?: boolean;
  sfxUrl?: string;
  isSfxLoading?: boolean;
  narrative?: Beat;
  choices: string[];
  resolvedChoice?: string;
  isLoading: boolean;
  hasError?: boolean;
  errorMessage?: string;
  pageIndex?: number;
  isDecisionPage?: boolean;
}

export interface Beat {
  caption?: string;
  dialogue?: string;
  scene: string;
  choices: string[];
  focus_char: 'hero' | 'friend' | 'villain' | 'other';
  camera?: string; // e.g., "Low angle, wide shot, 35mm"
  sound?: string; // e.g., "Swelling orchestral music, rain SFX"
  sfx?: string; // e.g., "BOOM!", "Swish", "Thunder crashing"
}

export interface Persona {
  base64: string;
  name: string;
  desc: string;
  backstory?: string;
  quirks?: string;
  visualStyle?: string;
  isLegend?: boolean; 
  tone?: string; 
}

export interface ComicStats {
    pageCount: number;
    wordCount: number;
    panelCount: number;
}

export interface SavedComic {
    id: string;
    title: string;
    date: number;
    mode: string;
    coverImage: string;
    genre: string;
    imageQuality?: ImageQuality;
    data: string; 
    stats?: ComicStats;
}
