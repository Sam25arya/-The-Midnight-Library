/**
 * The Midnight Library — Story Catalog, Wing Metadata, Mood Mapping & Branching Chapters
 */
(function (global) {
  'use strict';

  const WINGS = [
    {
      id: 'forgotten',
      index: 0,
      name: 'The Forgotten Wing',
      genre: 'Mystery & Suspense',
      mood: 'Mystery',
      symbol: '☾',
      accentHex: '#b497ff',
      threeColor: 0x7c5cff,
      fogColor: 0x100a20,
      atmosphere:
        'Tall obsidian shelves lean inward under silver dust, whispering the names of books that never meant to be catalogued.',
      bookId: 'unwritten-door'
    },
    {
      id: 'garden',
      index: 1,
      name: 'The Moonlit Garden',
      genre: 'Fantasy & Magical Tales',
      mood: 'Magic',
      symbol: '✧',
      accentHex: '#9be7c4',
      threeColor: 0x4fd1a5,
      fogColor: 0x091918,
      atmosphere:
        'Glass arches curl with night-blooming ivy where every petal cradles a fallen star waiting to be named.',
      bookId: 'borrowed-stars'
    },
    {
      id: 'crimson',
      index: 2,
      name: 'The Crimson Room',
      genre: 'Romance & Emotional Stories',
      mood: 'Love',
      symbol: '♡',
      accentHex: '#f0a6b8',
      threeColor: 0xd96b8a,
      fogColor: 0x1c0b16,
      atmosphere:
        'Velvet alcoves glow with beeswax candles and unfinished letters folded inside crimson silk.',
      bookId: 'last-train'
    },
    {
      id: 'timekeeper',
      index: 3,
      name: "The Timekeeper's Hall",
      genre: 'Science Fiction & Time Travel',
      mood: 'Adventure',
      symbol: '⌁',
      accentHex: '#f0cb7e',
      threeColor: 0xe6b863,
      fogColor: 0x0a1324,
      atmosphere:
        'Brass astrolabes tick in reverse beneath an astronomical dome, charting centuries that have not yet occurred.',
      bookId: 'atlas-elsewhere'
    }
  ];

  const BOOKS = {
    'unwritten-door': {
      id: 'unwritten-door',
      title: 'The Unwritten Door',
      author: 'M. Vance',
      wingId: 'forgotten',
      wingName: 'The Forgotten Wing',
      genre: 'Mystery & Suspense',
      mood: 'Mystery',
      moodTagline: 'A mystery for tonight',
      symbol: '☾',
      coverImage: 'assets/cover-unwritten-door.png',
      themeClass: 'theme-mystery',
      blurb:
        "At the end of a corridor that wasn't there yesterday, a narrow mahogany door appears with your name etched in silver.",
      chapters: [
        {
          label: 'Chapter I · The West Corridor',
          heading: "A door that wasn't there",
          text:
            "At twelve minutes past midnight, the library's oldest pendulum clock skipped a beat.\n\nMira heard it from the farthest aisle of the Forgotten Wing, where the mahogany shelves leaned close together like conspirators. Between Folio 809 and a shelf of unnamed ledgers stood a narrow door. It had not been there at dusk.\n\nAcross its dark grain, silver inlay shimmered into focus—spelling her full name in lettering still damp with starlight. From the far side came the crisp whisper of a single page turning."
        },
        {
          label: 'Chapter II · The Silver Lock',
          heading: 'An index card for tomorrow',
          text:
            "A brass reading lamp hung beside the frame, though no cord connected it to the floor. Beneath its pale halo sat a small cedar drawer labeled *Borrowers Who Returned Early*.\n\nMira slid it open. Inside lay a single cream card bearing tonight's date, her signature—written in an older, steadier hand—and a line in smudged graphite: *Do not open the door until you decide whether you wish to remember.*\n\nThe doorknob turned half an inch on its own, as though someone on the other side were testing the latch."
        },
        {
          label: 'Chapter III · The Choice at the Threshold',
          heading: 'Between memory and mystery',
          text:
            "Through the keyhole drifted the scent of winter rain and cedarwood—the exact scent of the summer house her family swore had burned down before she was born.\n\n\"You don't have to guess,\" a quiet voice murmured from behind the wood. It sounded startlingly like her own, older by ten winters. \"Step inside and read what was erased. Or press your ear to the oak and hear the secret without crossing.\"\n\nThe midnight chime trembled in the floorboards. The silver letters on the door began to fade.",
          isChoicePoint: true,
          choices: [
            {
              id: 'cross-threshold',
              label: 'Turn the latch and step through',
              hint: 'Discover what lies inside the hidden room'
            },
            {
              id: 'listen-keyhole',
              label: 'Listen at the keyhole first',
              hint: 'Hear the whispered truth before crossing'
            }
          ]
        }
      ],
      endings: {
        'cross-threshold': {
          label: 'Ending I · Beyond the Threshold',
          heading: 'The room of unreturned pages',
          text:
            "Mira pushed the door inward. Instead of a closet or stairwell, she stepped onto a circular balcony overlooking a sky where constellations formed sentences in ink.\n\nOn a low lectern lay an open leather volume bound in her childhood ribbon. Half its pages were filled with memories someone had carefully lifted from her mind to keep her safe; the second half remained blank ivory.\n\nWhen she touched the paper, a silver fountain pen rolled into her palm. She realized the Forgotten Wing had not hidden the door to trap her—it had waited until she was brave enough to finish her own chapter."
        },
        'listen-keyhole': {
          label: 'Ending II · The Whispered Key',
          heading: 'A secret kept for dawn',
          text:
            "Mira knelt and pressed her ear to the cool silver plate. Beyond the wood, footsteps paced a stone floor, followed by the soft clink of a teacup.\n\n\"Good,\" whispered the voice inside, warm with relief. \"Some truths are too bright for midnight. Wait until first light, and look inside the clock tower.\"\n\nA heavy cream envelope slid beneath the threshold. When Mira broke its wax seal, a warm brass key dropped into her hand—and when she looked up, the door had vanished back into seamless bookshelves, leaving only the key pulsing faintly like a heartbeat."
        }
      }
    },

    'borrowed-stars': {
      id: 'borrowed-stars',
      title: 'The Garden of Borrowed Stars',
      author: 'E. Thorne',
      wingId: 'garden',
      wingName: 'The Moonlit Garden',
      genre: 'Fantasy & Magical Tales',
      mood: 'Magic',
      moodTagline: 'A spell of wonder for tonight',
      symbol: '✧',
      coverImage: 'assets/cover-borrowed-stars.png',
      themeClass: 'theme-magic',
      blurb:
        'Inside a glass conservatory that blooms only under a full moon, every flower cradles a lost star—and one is calling your name.',
      chapters: [
        {
          label: 'Chapter I · The Glass Conservatory',
          heading: 'A bloom made of starlight',
          text:
            "The glasshouse appeared behind the library's east arcade only when moonlight struck the fountain at a precise angle. Tonight, its arched panes shimmered like a lake suspended overhead.\n\nElian stepped across the threshold of wet moss. Rows of night-orchids and silver ferns breathed gentle luminescence into the mist. At the center of each flower floated a speck of living starlight, humming like a distant choir.\n\nNear the stone sundial, one pale violet blossom leaned toward his sleeve and pulsed twice. A voice tiny as a firefly chimed from its petals: \"You're late.\""
        },
        {
          label: 'Chapter II · The Keeper of Fallen Light',
          heading: 'What the sky lent the earth',
          text:
            "A lantern bobbed between the trellises, carried by an old botanist whose apron pockets glowed with fireflies.\n\n\"Careful,\" the botanist said softly. \"Stars fall into stories all the time—when someone breaks a promise, or forgets a wish they made at nine years old. We root them here until someone comes to claim or release them.\"\n\nElian stared at the violet bloom. Inside its translucent heart hovered a miniature constellation shaped like a paper boat—the exact crest he used to draw in the margins of his childhood notebooks."
        },
        {
          label: 'Chapter III · The Choice Beneath the Dome',
          heading: 'A star that remembers you',
          text:
            "The conservatory clock struck a quarter to one. Overhead, the moon shifted behind thin clouds, and the petals around the paper-boat star began to curl shut for another year.\n\n\"You may keep it,\" the botanist murmured, offering a glass vial lined with velvet. \"Carry its light back into your waking life, and nothing will ever feel ordinary again. Or set it free through the roof, and let the sky mend what was broken.\"\n\nThe tiny star brightened, waiting for Elian's hands.",
          isChoicePoint: true,
          choices: [
            {
              id: 'cradle-star',
              label: 'Carry the star inside the glass vial',
              hint: 'Keep its quiet magic close to your heart'
            },
            {
              id: 'release-sky',
              label: 'Lift it to the open dome',
              hint: 'Return the borrowed star to the night sky'
            }
          ]
        }
      ],
      endings: {
        'cradle-star': {
          label: 'Ending I · The Lantern Within',
          heading: 'A constellation in your pocket',
          text:
            "Elian cupped the bloom gently until the star floated into the crystal vial. The instant the cork settled, a warm emerald glow spread up his arms—not burning, only waking every forgotten melody he had ever hummed as a child.\n\nAs he stepped back into the library rotunda, the ordinary ink in the margins of nearby books shimmered briefly in greeting. He hadn't stolen a star; he had simply remembered how to see by its light."
        },
        'release-sky': {
          label: 'Ending II · The Mended Constellation',
          heading: 'Homeward through the glass',
          text:
            "Elian lifted the violet blossom toward the unlatched skylight. With a sound like a plucked harp string, the tiny star rose through the mist, trailing ribbons of lavender fire.\n\nUpward it climbed until it snapped seamlessly into a dark gap in the northern sky. Across the Moonlit Garden, every other flower chimed once in unison—and on the stone sundial below, a silver compass appeared, pointing toward a journey Elian had been too afraid to begin."
        }
      }
    },

    'last-train': {
      id: 'last-train',
      title: 'Letters for the Last Train',
      author: 'C. Moreau',
      wingId: 'crimson',
      wingName: 'The Crimson Room',
      genre: 'Romance & Emotional Stories',
      mood: 'Love',
      moodTagline: 'A tender story for tonight',
      symbol: '♡',
      coverImage: 'assets/cover-last-train.png',
      themeClass: 'theme-love',
      blurb:
        'A forgotten letter, a hidden platform bathed in amber fog, and two strangers who keep missing each other by a single minute.',
      chapters: [
        {
          label: 'Chapter I · Platform Nine',
          heading: 'One minute to midnight',
          text:
            "The last train never appeared on any printed timetable. It glided into the Crimson Room's hidden alcove only when two clocks in the same city disagreed by sixty seconds.\n\nNora found the envelope resting on the velvet bench beneath a wrought-iron lamp. The parchment smelled faintly of autumn rain and crushed damask roses. On its front, in slanted ink she felt certain she knew from another life, were seven words: *For the person I keep missing.*\n\nDown the mist-wreathed tracks, a golden headlamp blinked through the dark."
        },
        {
          label: 'Chapter II · The Crimson Carriage',
          heading: 'Ink across the years',
          text:
            "Inside the envelope were three folded notes, each dated on a different leap year.\n\n*I saw your umbrella by the fountain, but the crowd turned before I reached you.*\n*I left my scarf on the reading table; when I came back, only a bookmark remained.*\n*Tonight I am boarding the 11:59 from the Crimson Room. If you are holding this, look toward the brass window.*\n\nThe train slowed with a hush of warm steam. Behind the frosted glass of the second carriage, a silhouette lifted a hand—holding a matching crimson envelope."
        },
        {
          label: 'Chapter III · The Choice on the Platform',
          heading: 'Sixty seconds left',
          text:
            "The platform bell rang once, clear and resonant. The conductor tipped his cap, leaving the brass carriage door unlatched for ten heartbeats more.\n\nNora felt the pulse in her throat. She could step onto the running board and finally share the ride with the stranger who had written across years—or leave her reply tucked into the lantern frame, trusting that some meetings are meant for the morning after.\n\nSteam curled around her ankles as the wheels began to sigh.",
          isChoicePoint: true,
          choices: [
            {
              id: 'board-train',
              label: 'Step aboard the midnight carriage',
              hint: 'Meet the writer before the whistle fades'
            },
            {
              id: 'leave-reply',
              label: 'Leave a reply beneath the amber lamp',
              hint: 'Write a new meeting into tomorrow'
            }
          ]
        }
      ],
      endings: {
        'board-train': {
          label: 'Ending I · The Shared Window',
          heading: 'No longer one minute apart',
          text:
            "Nora caught the warm brass rail and stepped inside. The carriage smelled of cedarwood, rain, and roasted chestnuts.\n\nThe figure by the window turned—eyes wide with quiet disbelief as they looked from her face to the letter in her hand. \"You got it in time,\" they breathed, offering the seat across from them.\n\nAs the train glided out into a sky bright with violet stars, neither of them checked a watch again."
        },
        'leave-reply': {
          label: 'Ending II · The Morning Postscript',
          heading: 'A promise in crimson ink',
          text:
            "Nora uncapped her pen and wrote three lines on the back of the parchment: *Same library. Same fountain. Noon, when the clocks agree.*\n\nShe slipped the envelope into the brass rib of the platform lamp just as the train pulled away. From the passing window, the stranger saw the paper catch the amber glow, smiled in sudden recognition, and pressed a palm to the glass.\n\nFor the first time in years, midnight felt like the shortest distance to noon."
        }
      }
    },

    'atlas-elsewhere': {
      id: 'atlas-elsewhere',
      title: 'The Atlas of Elsewhere',
      author: 'S. Kestrel',
      wingId: 'timekeeper',
      wingName: "The Timekeeper's Hall",
      genre: 'Science Fiction & Time Travel',
      mood: 'Adventure',
      moodTagline: 'An expedition for tonight',
      symbol: '⌁',
      coverImage: 'assets/cover-atlas-elsewhere.png',
      themeClass: 'theme-adventure',
      blurb:
        'An astrolabe-bound atlas redraws its coastlines each night, charting islands suspended between parallel centuries.',
      chapters: [
        {
          label: 'Chapter I · The Moving Map',
          heading: 'A chart with a pulse',
          text:
            "The atlas was chained to an oak lectern in the Timekeeper's Hall, yet the ink inside refused to stay still. Brass contour lines shifted like tides; mountain ranges rose and settled like sleeping leviathans.\n\nWhen Tavi placed his fingertips on an unmarked corner of vellum labeled *Terra Incognita*, a hairline thread of gold ignited beneath his skin and traced a spiral course past three moons.\n\nHigh above the rotunda, the giant armillary sphere clicked into alignment, and a distant bell answered from another century."
        },
        {
          label: 'Chapter II · The Clockwork Compass',
          heading: 'Coordinates of a lost century',
          text:
            "Beside the atlas rested a pocket astrolabe whose needles pointed not north, but toward *when*.\n\nReading the margin notes in faded sapphire ink, Tavi realized the book was not a record of geography at all—it was a ship's log left by librarians who sailed between timelines to rescue vanishing inventions and unspoken songs.\n\nOne island on the glowing chart carried an urgent annotation: *Archive 44 — Evacuation window closes at 00:59.*"
        },
        {
          label: 'Chapter III · The Choice at the Astrolabe',
          heading: 'Two trajectories in gold',
          text:
            "The brass rings of the lectern began to spin faster, projecting a holographic archipelago of floating libraries across the darkened chamber.\n\nTwo beacons pulsed on the projection. The nearer beacon led to **Archive 44**, where a forgotten solar engine waited to be rescued before its century collapsed. The farther beacon blinked beyond the rim of the known map—an uncharted island marked simply *Where All Stories Begin*.\n\nThe astrolabe clicked once, locking onto whichever ring Tavi steadied.",
          isChoicePoint: true,
          choices: [
            {
              id: 'rescue-archive',
              label: 'Set course for Archive 44',
              hint: 'Rescue a vanishing century before midnight ends'
            },
            {
              id: 'uncharted-rim',
              label: 'Sail beyond the edge of the map',
              hint: 'Explore the uncharted origin of the library'
            }
          ]
        }
      ],
      endings: {
        'rescue-archive': {
          label: 'Ending I · The Salvaged Century',
          heading: 'Light carried across time',
          text:
            "Tavi locked the outer ring onto Archive 44. Light folded cleanly around the lectern, and for an exhilarating minute he stood on a wind-swept glass bridge above a golden sea, gathering three sapphire memory-cylinders into his satchel.\n\nWhen the Timekeeper's Hall solidified around him once more, a brand-new shelf had appeared beside the lectern—gleaming softly with the rescued blueprints of a kinder tomorrow."
        },
        'uncharted-rim': {
          label: 'Ending II · Beyond the Cartography',
          heading: 'The first inkwell',
          text:
            "Tavi spun the inner ring past every numbered meridian. The ceiling dissolved into an endless nebula of spinning pages and brass constellations.\n\nAt the center of the quiet void floated a single oak desk holding an inkwell that never ran dry. Beside it lay a blank atlas waiting for a new cartographer.\n\nHe dipped the nib, drew a tiny crescent moon, and smiled as a brand-new star ignited in the dark."
        }
      }
    },

    'thirteenth-hour': {
      id: 'thirteenth-hour',
      title: 'The Thirteenth Hour',
      author: 'The Archivist',
      wingId: 'secret',
      wingName: 'The Secret Vault',
      genre: 'Hidden Tale · Secret Codex',
      mood: 'Secret',
      moodTagline: 'Unlocked by curiosity',
      symbol: '✦',
      coverImage: 'assets/cover-secret-codex.png',
      themeClass: 'theme-secret',
      isSecret: true,
      blurb:
        'A hidden chronicle bound in midnight velvet that appears only to readers who gather all three celestial seals scattered through the library.',
      chapters: [
        {
          label: 'Secret Folio I · The Hidden Minute',
          heading: 'Between 11:59 and 12:00',
          text:
            "Most visitors believe the Midnight Library opens at twelve and closes at dawn. Only those who notice the three celestial seals hidden in stone, glass, and starlight discover the truth.\n\nThere is a thirteenth hour tucked sideways between the last stroke of eleven and the first chime of midnight—an uncounted pocket of quiet where every unfinished tale lingers to greet its reader.\n\nThe velvet codex opened in your hands without a sound, smelling of ozone, old paper, and winter jasmine."
        },
        {
          label: 'Secret Folio II · The Mirror Shelf',
          heading: 'A library built for one',
          text:
            "Every wing you walked tonight—the Forgotten corridor, the Moonlit conservatory, the Crimson platform, the Timekeeper's brass dome—was never merely a room of paper and ink.\n\nLook closely at the spines along the secret shelf: they carry the adventures you hesitated to start, the letters you nearly sent, the questions you saved for quieter nights.\n\nAt the center of the final page shimmers a single golden seal, asking what gift you wish to take back past the massive doors."
        },
        {
          label: 'Secret Folio III · The Archivist’s Gift',
          heading: 'Choose your keepsake before dawn',
          text:
            "The stained-glass moon high above the chamber dims from violet to pearly silver. Soon the massive carved doors will swing shut until tomorrow night.\n\n\"Every explorer earns one quiet miracle,\" the Archivist's marginalia reads. \"Choose the gift that travels with you beyond the threshold.\"",
          isChoicePoint: true,
          choices: [
            {
              id: 'gift-ink',
              label: 'Accept the Ink of Second Chances',
              hint: 'Rewrite one regret into a beginning'
            },
            {
              id: 'gift-key',
              label: 'Accept the Brass Key of Return',
              hint: 'Open the Midnight Library whenever you wish'
            }
          ]
        }
      ],
      endings: {
        'gift-ink': {
          label: 'Secret Ending · The Living Margin',
          heading: 'Nothing is ever truly lost',
          text:
            "A drop of warm gold ink rose from the parchment and vanished into your fingertips. Suddenly every blank page in your life felt lighter—less like an exam, more like an invitation.\n\nAs the first streak of dawn touched the rose window, you knew the stories inside this chamber were never meant to keep you hidden from the world; they were here to remind you that you are still writing yours."
        },
        'gift-key': {
          label: 'Secret Ending · Keeper of the Threshold',
          heading: 'The doors remember your step',
          text:
            "A slender brass key materialized along the spine of the codex, engraved with a crescent moon and a tiny open book.\n\nWhenever a night grows too quiet or too heavy, the Midnight Library will recognize your knock—and the massive doors will always swing wide before the twelfth chime fades."
        }
      }
    }
  };

  const MOOD_TO_BOOK = {
    Mystery: 'unwritten-door',
    Magic: 'borrowed-stars',
    Love: 'last-train',
    Adventure: 'atlas-elsewhere'
  };

  global.MidnightLibrary = global.MidnightLibrary || {};
  global.MidnightLibrary.Data = {
    WINGS: WINGS,
    BOOKS: BOOKS,
    MOOD_TO_BOOK: MOOD_TO_BOOK
  };
})(window);
