import type { CaseDefinition } from '../types';

/**
 * Night 5 · Crown & Dagger · Tier 2 (Bailiff Trial)
 * The Princes in the Tower (1483 · London)
 *
 * Historical Sources:
 * - Thomas More, History of King Richard III (c. 1513)
 * - Dominic Mancini, De Occupatione Regni Anglie (1483)
 * - The Crowland Chronicle (Second Continuation, 1486)
 * - Polydore Vergil, Anglica Historia (c. 1513)
 */
export const PRINCES_IN_THE_TOWER_CASE: CaseDefinition = {
  id: 'princes-in-the-tower',
  title: 'The Princes in the Tower',
  subtitle: 'A Sleet-Swept Inquest Beneath the Garden Tower Stairs',
  eraLine: '1483 · London · Reign of Richard III',
  locationLine: 'The Tower of London & Warwick Castle',
  chroniclerRole: 'Royal Archivist of the Tudor Commission',
  mission:
    'Resolve four contested questions surrounding the disappearance of Edward V and Richard of Shrewsbury inside the Tower of London.',
  briefingSummary:
    'By late summer 1483, twelve-year-old Edward V and his younger brother vanished behind the stone shutters of the Tower’s inner ward. Three men stood closest to that night: Sir James Tyrrell of the King’s Horse, Tower Constable Sir Robert Brackenbury, and royal physician Dr. John Argentine. Their depositions clash sharply against three sealed exhibits from the Garden Tower.',
  verdictLead:
    'The commission will seal only the sentences you prove beneath crimson wax tonight. Record verified testimony from this vigil; unproven doubts must follow the Crown’s official silence or stay open.',
  chronicleTitle: 'Inquisitio Turris · Anno 1483',
  backdropKey: 'tower_cover',
  openingShots: [
    {
      artKey: 'tower_open_1',
      caption: 'London, 1483. Cold sleet lashes the battlements while two royal boys disappear behind the inner gate.',
    },
    {
      artKey: 'tower_open_2',
      caption: 'By morning the Garden Tower stands silent, its iron key greased fresh and its psalter shut wet with ink.',
    },
    {
      artKey: 'tower_open_3',
      caption: 'Three sworn men guard their poise behind courtly excuses. Light the wax tapers, Chronicler.',
    },
  ],
  bgmTheme: 'crown-chamber',
  weatherTheme: 'sleet',
  difficultyTier: 2,
  category: 'crown',
  eraYear: 1483,
  historicalIntro:
    'Following the death of Edward IV in April 1483, his sons Edward V and Richard, Duke of York, were lodged in the Tower of London by their uncle, Richard, Duke of Gloucester, who soon took the throne as Richard III. By autumn the boys were seen no more. Contemporary chroniclers and Tudor historians fiercely debated who surrendered the Tower keys, what warrant rode down from Warwick, and when the young king last received his physician.',
  historicalRecords: [
    {
      id: 'rec-more',
      bookTitle: 'History of King Richard III',
      authorEra: 'Sir Thomas More · c. 1513',
      stanceLabel: 'The Warwick Warrant & Tyrrell’s Night',
      excerpt:
        '“King Richard sent Sir James Tyrrell from Warwick with a letter bidding Brackenbury deliver all keys of the Tower for a single night.”',
      modernNote:
        'More records Brackenbury kneeling in the chapel to refuse an earlier order, followed by Tyrrell’s temporary command over the Garden Tower stairs.',
    },
    {
      id: 'rec-mancini',
      bookTitle: 'De Occupatione Regni Anglie',
      authorEra: 'Dominic Mancini · December 1483',
      stanceLabel: 'Dr. Argentine’s Eyewitness Testimony',
      excerpt:
        '“The young king, like a victim prepared for sacrifice, sought remission of his sins by daily confession and penance, as his physician Argentine reported.”',
      modernNote:
        'Written within months of the disappearance, Mancini provides the earliest eyewitness trace of Dr. John Argentine’s final visits to Edward V.',
    },
    {
      id: 'rec-crowland',
      bookTitle: 'The Crowland Chronicle (Second Continuation)',
      authorEra: 'Anonymous Royal Councillor · 1486',
      stanceLabel: 'Rumor of Violent Death in the Tower',
      excerpt:
        '“Meanwhile the two sons of King Edward remained under close guard in the Tower, until a grim rumor spread that both had perished by violence.”',
      modernNote:
        'Authored by a senior chancery insider, the Crowland continuation confirms that whispers of the princes’ death circulated well before the autumn rebellion.',
    },
    {
      id: 'rec-vergil',
      bookTitle: 'Anglica Historia',
      authorEra: 'Polydore Vergil · c. 1513',
      stanceLabel: 'Brackenbury’s Refusal & Secret Removal',
      excerpt:
        '“Robert Brackenbury hesitated to stain his hands with royal blood, whereupon the king entrusted the dark commission to James Tyrrell.”',
      modernNote:
        'Vergil corroborates the clash between the Tower Constable’s scruples and a royal courier bearing the privy signet from the north.',
    },
  ],
  glossary: [
    { term: 'Garden Tower', meaning: 'Later called the Bloody Tower, guarding the inner watergate entry to the Tower of London.' },
    { term: 'Constable of the Tower', meaning: 'Royal officer holding sole custody of the fortress keys and state prisoners.' },
    { term: 'Privy Signet', meaning: 'King Richard III’s personal boar-crested wax seal used for urgent confidential warrants.' },
    { term: 'Penitential Psalms', meaning: 'Seven Latin psalms of contrition read by devout prisoners preparing for death.' },
    { term: 'Master of the Horse', meaning: 'Senior household officer directing the king’s stables, couriers, and mounted escort.' },
    { term: 'Inner Bailey', meaning: 'The fortified inner courtyard of the Tower closed behind iron portcullises after dusk.' },
  ],
  candles: 10,
  timeSlots: [
    { label: 'First Watch', clock: 'c. 18:00', caption: 'Chapel of St. John', artKey: 'tower_slot_0' },
    { label: 'Evening Watch', clock: 'c. 21:00', caption: 'Constable’s Lodgings', artKey: 'tower_slot_1' },
    { label: 'Midnight Watch', clock: 'c. 00:30', caption: 'Garden Tower Stair', artKey: 'tower_slot_2' },
    { label: 'Dawn Watch', clock: 'c. 05:00', caption: 'Outer Bailey Gate', artKey: 'tower_slot_3' },
  ],
  npcs: [
    {
      id: 'tyrrell',
      name: 'Sir James Tyrrell',
      title: 'Master of the King’s Horse',
      shortDesc: 'Smooth-tongued royal confidant who denies riding south from Warwick with any secret Tower warrant.',
      historical: true,
      portraitKey: 'tower_npc_tyrrell',
      initialCrack: 15,
      initialGuard: 60,
      secretMotive: 'Concealing his midnight entry to the Garden Tower under Richard III’s privy signet warrant.',
      confessText:
        'Tyrrell’s cold poise fractures as his hand grips the oak rail. "Enough! I rode hard from Warwick with the king’s boar signet, took Brackenbury’s iron key for one night, and waited at the stair foot while Dighton and Forrest climbed to the boys’ bedchamber!"',
      confessFacts: ['a_truth'],
      missLine:
        '"Those two scraps share neither time nor proof, Chronicler. Do not waste wax accusing a knight of the realm."',
    },
    {
      id: 'brackenbury',
      name: 'Sir Robert Brackenbury',
      title: 'Constable of the Tower',
      shortDesc: 'Disciplined fortress commander who insists the inner keys never left his iron belt ring.',
      historical: true,
      portraitKey: 'tower_npc_brackenbury',
      initialCrack: 20,
      initialGuard: 60,
      secretMotive: 'Hiding that he yielded the Garden Tower keys for one night after receiving the royal signet warrant.',
      secretSlipId: 'k4',
      secretUnlockSummary: 'Produces his hidden key-transfer memorandum',
      secretUnlockText:
        '"If Tyrrell casts his filth upon my honor, read this parchment I hid beneath St. John’s kneeler—I refused his first message, yet yielded the iron key under the king’s own signet!"',
      secretUnlockFacts: [],
      confessText:
        'Brackenbury bows his iron-gray head in grim defeat. "God forgive a loyal soldier. I refused the first courier in the chapel, yet when Tyrrell laid the boar signet on my table, I surrendered the Garden Tower key until daybreak and ordered my men back!"',
      confessFacts: ['c_truth'],
      missLine:
        '"You strike at empty stone, Chronicler. Those two entries stand in perfect accord with Tower discipline."',
    },
    {
      id: 'argentine',
      name: 'Dr. John Argentine',
      title: 'Royal Physician to Edward V',
      shortDesc: 'Scholarly court doctor and the last outsider permitted to attend the young king.',
      historical: true,
      portraitKey: 'tower_npc_argentine',
      initialCrack: 20,
      initialGuard: 45,
      secretMotive: 'Hiding that Edward V expected imminent death and that soldiers barred him from the chamber at dawn.',
      confessText:
        'Argentine covers his face, voice shaking. "Mercy, Chronicler! Edward wept over the Penitential Psalms that evening saying death stood near, I saw Tyrrell mount the stairs at midnight, and at dawn Brackenbury’s warders barred me from an empty room!"',
      confessFacts: ['d_truth'],
      missLine:
        '"With respect, Chronicler, my medical notes show no contradiction between those two statements."',
    },
  ],
  relatedFigures: [
    {
      id: 'edwardv',
      name: 'King Edward V',
      title: 'Uncrowned Sovereign of England',
      relationTag: 'Eldest Prince',
      portraitKey: 'tower_rel_edwardv',
      bio: 'Twelve-year-old eldest son of Edward IV, lodged in the Tower awaiting a coronation that never came.',
    },
    {
      id: 'richard-york',
      name: 'Richard, Duke of York',
      title: 'Younger Prince',
      relationTag: 'Brother in the Tower',
      portraitKey: 'tower_rel_york',
      bio: 'Nine-year-old brother removed from Westminster Sanctuary in June 1483 to join Edward V behind inner walls.',
    },
    {
      id: 'richardiii',
      name: 'King Richard III',
      title: 'Lord Protector & King',
      relationTag: 'Issuer of the Signet',
      portraitKey: 'tower_rel_richardiii',
      bio: 'Uncle of the princes who rode north on royal progress through Warwick while the Tower fell strangely quiet.',
    },
    {
      id: 'dighton',
      name: 'John Dighton & Miles Forrest',
      title: 'Hired Keepers',
      relationTag: 'Stairway Accomplices',
      portraitKey: 'tower_rel_dighton',
      bio: 'Tyrrell’s burly horse-keeper and a Tower warder named in Tudor chronicles as the men who climbed the stair.',
    },
  ],
  slips: [
    {
      id: 't1',
      npcId: 'tyrrell',
      timeIndex: 0,
      summary: 'Remained at Warwick tending the royal stables',
      location: 'Warwick Castle',
      present: ['Tyrrell', 'Royal Grooms'],
      originalText:
        '"Throughout mid-August I remained beside King Richard’s progress at Warwick inspecting warhorses, far too distant to meddle in London fortress affairs."',
    },
    {
      id: 't2',
      npcId: 'tyrrell',
      timeIndex: 1,
      summary: 'Never met Brackenbury or handled Tower keys',
      location: 'Warwick Courtyard',
      present: ['Tyrrell'],
      originalText:
        '"That rainy evening I never met Constable Brackenbury inside his lodgings, nor did my gloved hands ever receive an iron key to the Garden Tower."',
    },
    {
      id: 't3',
      npcId: 'tyrrell',
      timeIndex: 2,
      summary: 'Held no warrant and never climbed the stairs',
      location: 'Thames Wharf',
      present: ['Tyrrell'],
      originalText:
        '"I carried no secret royal warrant south from Warwick, and neither I nor my mounted grooms stepped near the Garden Tower staircase at midnight."',
    },
    {
      id: 't4',
      npcId: 'tyrrell',
      timeIndex: 3,
      summary: 'Heard the boys remained well at daybreak',
      location: 'Outer Bailey Gate',
      present: ['Tyrrell', 'Gate Guards'],
      originalText:
        '"Every report reaching the court by daybreak affirmed both princes rose peacefully to morning prayer inside their chamber without turmoil or sudden alarm."',
    },
    {
      id: 'k1',
      npcId: 'brackenbury',
      timeIndex: 0,
      summary: 'Knelt in chapel refusing unsealed court rumors',
      location: 'Chapel of St. John',
      present: ['Brackenbury', 'Tower Chaplain'],
      originalText:
        '"At dusk I knelt alone inside Saint John’s chapel praying for the realm and dismissed every whispered rumor brought across the drawbridge."',
    },
    {
      id: 'k2',
      npcId: 'brackenbury',
      timeIndex: 1,
      summary: 'Admitted no Warwick envoy after evening bell',
      location: 'Constable’s Lodgings',
      present: ['Brackenbury', 'Sergeant of the Watch'],
      originalText:
        '"Once the evening curfew bell rang across the inner bailey, no rider from Warwick entered my lodgings or presented any sealed crown parchment."',
    },
    {
      id: 'k3',
      npcId: 'brackenbury',
      timeIndex: 2,
      summary: 'Kept the Garden Tower key chained all night',
      location: 'Constable’s Watchroom',
      present: ['Brackenbury'],
      originalText:
        '"The heavy iron key to the Garden Tower remained locked upon my own steel belt chain from dusk until the morning watch trumpets sounded."',
    },
    {
      id: 'k4',
      npcId: 'brackenbury',
      timeIndex: 3,
      summary: 'Hidden ledger tucked beneath chapel kneeler',
      location: 'Chapel of St. John',
      present: ['Brackenbury'],
      originalText:
        '"Brackenbury keeps his gaze fixed on the chapel flagstones, concealing a folded receipt beneath his cloak while his soldierly composure holds firm."',
      locked: true,
      unlockHint:
        'His discipline holds too steady to yield what he hid in St. John’s chapel. Force another witness to turn blame onto him.',
    },
    {
      id: 'j1',
      npcId: 'argentine',
      timeIndex: 0,
      summary: 'Found Edward V cheerful and free of dread',
      location: 'Garden Tower Chamber',
      present: ['Argentine', 'Edward V'],
      originalText:
        '"At six o’clock young Edward spoke cheerfully of autumn hawking, showing neither dark foreboding nor any need for calming evening draughts."',
    },
    {
      id: 'j2',
      npcId: 'argentine',
      timeIndex: 1,
      summary: 'Saw a Warwick rider enter Constable’s door',
      location: 'Inner Bailey Walkway',
      present: ['Argentine', 'Masked Courier'],
      originalText:
        '"Walking back past the Constable’s lodgings at nine, I glimpsed a mud-spattered knight in Warwick livery slipping a crimson wax tube inside the door."',
    },
    {
      id: 'j3',
      npcId: 'argentine',
      timeIndex: 2,
      summary: 'Slept through midnight without hearing footsteps',
      location: 'Apothecary Closet',
      present: ['Argentine'],
      originalText:
        '"After preparing herbal cordials I slept soundly inside my apothecary room past midnight and saw no strangers climbing the stone steps toward the princes."',
    },
    {
      id: 'j4',
      npcId: 'argentine',
      timeIndex: 3,
      summary: 'Checked both princes safely at dawn prayer',
      location: 'Outer Bailey Gate',
      present: ['Argentine', 'Tower Warders'],
      originalText:
        '"At five in the morning I entered the princes’ bedchamber as usual, examined Edward’s steady pulse beside his prayer desk, and departed calmly."',
    },
  ],
  evidences: [
    {
      id: 'ev-key',
      title: 'The Garden Tower Iron Key',
      shortLabel: 'Fresh tallow grease & Warwick stable clay in its teeth',
      artKey: 'tower_ev_key',
      detail:
        'The wrought-iron master key to the Garden Tower stairs. Its newly greased bit bears reddish clay matching the Warwick royal stables—never found on Thames flagstones.',
    },
    {
      id: 'ev-warrant',
      title: 'Privy Signet Warrant',
      shortLabel: 'Boar-crested order transferring Tower keys to Tyrrell',
      artKey: 'tower_ev_warrant',
      detail:
        'A folded vellum warrant bearing Richard III’s boar signet from Warwick, ordering Constable Brackenbury to yield every Tower key to Sir James Tyrrell for one night.',
    },
    {
      id: 'ev-psalter',
      title: "Edward V's Ink-Stained Psalter",
      shortLabel: 'Wet contrition margin note & calming herb slip from dusk',
      artKey: 'tower_ev_psalter',
      detail:
        'Edward V’s personal psalter found dropped beside the pallet, opened to the Penitential Psalms with an unfinished ink plea smudged shut at midnight and Dr. Argentine’s dusk sedative receipt tucked inside.',
    },
  ],
  contradictions: [
    {
      id: 'r1-tyrrell-warrant',
      pair: ['t3', 'ev-warrant'],
      speakerNpcId: 'tyrrell',
      revisedSlipId: 't3',
      action: 'COUNTER_ACCUSE',
      accuseNpcId: 'brackenbury',
      newSummary: 'Admits warrant; blames Brackenbury & Argentine',
      newText:
        '"I delivered the king’s warrant merely to inspect fortress security—Brackenbury already shifted the boys under cover of night while Doctor Argentine hid a sudden sweating fever!"',
      fallbackDialogue:
        'Tyrrell’s jaw tightens sharply. "Fine—I carried the royal warrant to audit Tower security! Ask Constable Brackenbury where he moved the boys, and ask Doctor Argentine why he concealed a mortal fever!"',
      crackDelta: 30,
      unlockFacts: ['b_scapegoat'],
      note: 'Confronted with the Warwick warrant, Tyrrell deflects blame onto Constable Brackenbury and claims Dr. Argentine concealed a sudden illness.',
    },
    {
      id: 'r2-argentine-tyrrell3',
      pair: ['j3', 't3'],
      requiresRules: ['r1-tyrrell-warrant'],
      speakerNpcId: 'argentine',
      revisedSlipId: 'j3',
      action: 'COUNTER_ACCUSE',
      accuseNpcId: 'tyrrell',
      newSummary: 'Saw Tyrrell lead two men up the stair at midnight',
      newText:
        '"There was no mortal fever! I stood trembling behind the gallery arch at midnight and watched Sir James Tyrrell wave that royal warrant while two heavy men mounted the boys’ stair!"',
      fallbackDialogue:
        'Argentine springs to his feet, hands trembling. "No fever killed that child! From the gallery arch at midnight I saw Tyrrell hold up that boar warrant while two thugs climbed straight to Edward’s door!"',
      crackDelta: 22,
      unlockFacts: ['b_truth'],
      note: 'Provoked by Tyrrell’s accusation, Dr. Argentine testifies he watched Tyrrell direct two accomplices up the Garden Tower stair at midnight.',
    },
    {
      id: 'r3-tyrrell-key',
      pair: ['t2', 'ev-key'],
      speakerNpcId: 'tyrrell',
      revisedSlipId: 't2',
      action: 'REVISE_ALIBI',
      newSummary: 'Admits taking the greased key from Brackenbury',
      newText:
        '"Red Warwick clay on the teeth leaves me little shelter... yes, I met Brackenbury at nine, greased the Garden Tower key to quiet the lock, and took charge of the stair."',
      fallbackDialogue:
        'Tyrrell’s gaze drops to the reddish mud in the iron teeth. "Warwick stable clay... very well. I took the iron key from Brackenbury at nine and oiled the bolt so the hinges would not wake the ward."',
      crackDelta: 28,
      unlockFacts: ['a_truth'],
      note: 'Warwick stable clay and fresh tallow on the Garden Tower key force Tyrrell to admit taking command of the lock.',
      bluff: {
        breakGuardMax: 45,
        breakCrackMin: 40,
        newSummary: 'Claims royal couriers track Warwick mud everywhere',
        newText:
          '"Forty royal grooms ride between Warwick and the Tower every month. Mud from a stable yard on an iron key ring proves courier traffic, not my own hand."',
        fallbackDialogue:
          'Tyrrell answers without a flicker in his eyes. "Forty royal grooms ride between Warwick and the Tower each month. Stable clay on a fortress key proves courier traffic, not my presence."',
        crackDelta: 15,
        guardDrop: 10,
        note: 'Tyrrell smoothly attributes the Warwick clay to routine royal couriers, keeping his bearing unruffled.',
      },
    },
    {
      id: 'r4-tyrrell-argentine2',
      pair: ['t2', 'j2'],
      speakerNpcId: 'tyrrell',
      revisedSlipId: 't2',
      action: 'REVISE_ALIBI',
      newSummary: 'Concedes visiting Constable’s door at nine',
      newText:
        '"If the physician spied my Warwick livery outside Brackenbury’s door at nine, so be it—I handed over the sealed tube myself and ordered every regular sentry relieved."',
      fallbackDialogue:
        'Tyrrell exhales coldly. "So the doctor lurked in the bailey at nine. Yes—I passed that crimson wax tube through Brackenbury’s doorway and dismissed the outer guards for the night."',
      crackDelta: 25,
      unlockFacts: ['a_truth'],
      note: 'Dr. Argentine’s sighting of Warwick livery breaks Tyrrell’s denial of visiting the Constable’s lodgings.',
    },
    {
      id: 'r5-tyrrell-psalter',
      pair: ['t4', 'ev-psalter'],
      speakerNpcId: 'tyrrell',
      revisedSlipId: 't4',
      action: 'REVISE_ALIBI',
      newSummary: 'Admits the chamber fell silent before dawn',
      newText:
        '"No boy rose for morning prayer... when my men came down the stair past midnight, the psalter lay dropped beside the straw pallet and the bedchamber breathed no more."',
      fallbackDialogue:
        'Tyrrell’s composure drains pale. "Nobody rose at daybreak. By one o’clock the wet psalter lay fallen by the bed, and my men wrapped two small bundles beneath the lower stair."',
      crackDelta: 24,
      unlockFacts: ['a_truth'],
      note: 'The smudged midnight psalter forces Tyrrell to abandon his dawn prayer claim and admit the chamber went silent.',
      bluff: {
        breakGuardMax: 45,
        breakCrackMin: 40,
        newSummary: 'Suggests a sleepy child merely blotted his book',
        newText:
          '"A twelve-year-old boy nodding off over Latin prayers often shuts a wet page and drops his book beside the rushes. An ink blot is no proof of murder."',
        fallbackDialogue:
          'Tyrrell folds his gloved fingers calmly. "A drowsy boy shutting a wet Latin page beside his rushes proves clumsy penmanship, Chronicler—nothing darker."',
        crackDelta: 15,
        guardDrop: 10,
        note: 'Tyrrell waves aside the blotted psalter as childish carelessness, his voice calm and clipped.',
      },
    },
    {
      id: 'r6-brackenbury-key',
      pair: ['k3', 'ev-key'],
      speakerNpcId: 'brackenbury',
      revisedSlipId: 'k3',
      action: 'REVISE_ALIBI',
      newSummary: 'Surrendered the greased key for one night',
      newText:
        '"I cannot explain Warwick clay upon my own key ring... I unhooked the Garden Tower iron key after curfew and handed it over to Tyrrell until first light."',
      fallbackDialogue:
        'Brackenbury stares grimly at the greased iron teeth. "No Thames watchman treads Warwick clay. I unfastened that key at nine and yielded custody of the Garden Tower until dawn."',
      crackDelta: 28,
      unlockFacts: ['c_truth'],
      note: 'Confronted with the greased key, Constable Brackenbury admits handing over custody of the Garden Tower overnight.',
      bluff: {
        breakGuardMax: 45,
        breakCrackMin: 45,
        newSummary: 'Claims armourers oil fortress keys against sleet',
        newText:
          '"My smiths grease every lock key before winter sleet sets in, and red dust clings to any boot crossing the inner yard. My belt chain never parted."',
        fallbackDialogue:
          'Brackenbury stands erect like a sentinel. "Tower smiths grease our locks before sleet freezes them, and boot dust clings to iron. That key never left my belt."',
        crackDelta: 15,
        guardDrop: 10,
        note: 'Brackenbury invokes routine winter lock maintenance, standing rigid without conceding the handoff.',
      },
    },
    {
      id: 'r7-brackenbury-secret',
      pair: ['k2', 'k4'],
      speakerNpcId: 'brackenbury',
      revisedSlipId: 'k2',
      action: 'COUNTER_ACCUSE',
      accuseNpcId: 'tyrrell',
      newSummary: 'Logged Tyrrell’s midnight key handoff under protest',
      newText:
        '"My hidden chapel note condemns my silence—Tyrrell did enter my lodgings at nine bearing the boar signet, and he alone demanded the Garden Tower key for the night!"',
      fallbackDialogue:
        'Brackenbury slams the folded receipt onto the bench. "Read my own ink! Tyrrell stood in my room at nine flashing Richard’s signet and forced the Garden Tower key out of my hand!"',
      crackDelta: 30,
      unlockFacts: ['c_truth'],
      note: 'Brackenbury’s own hidden chapel memorandum destroys his curfew alibi and confirms Tyrrell seized the key at nine.',
    },
    {
      id: 'r8-argentine-psalter',
      pair: ['j4', 'ev-psalter'],
      speakerNpcId: 'argentine',
      revisedSlipId: 'j4',
      action: 'COUNTER_ACCUSE',
      accuseNpcId: 'brackenbury',
      newSummary: 'Barred at dawn from an already silent chamber',
      newText:
        '"My herb slip stops at dusk because I never saw Edward at dawn—Brackenbury’s halberdiers crossed pikes at the stair foot and drove me away from a dead-quiet door!"',
      fallbackDialogue:
        'Argentine clutches his leather satchel, eyes wide. "I wrote no dawn pulse! Constable Brackenbury’s halberdiers blocked the stair at five and turned me back while the room above lay silent as a tomb!"',
      crackDelta: 32,
      unlockFacts: ['d_truth'],
      note: 'The dated dusk herb slip forces Dr. Argentine to confess he was barred from the chamber at dawn.',
    },
    {
      id: 'r9-argentine-dusk',
      pair: ['j1', 'ev-psalter'],
      speakerNpcId: 'argentine',
      revisedSlipId: 'j1',
      action: 'REVISE_ALIBI',
      newSummary: 'Edward V expected death and sought daily penance',
      newText:
        '"Edward spoke nothing of hawking... he gripped my sleeve weeping, wrote a prayer for remission of sins in his psalter, and said he expected death before the week closed."',
      fallbackDialogue:
        'Argentine bows his head in sorrow. "Forgive my cowardice. Young Edward knew his fate—he prepared like a lamb for sacrifice, begging confession while I mixed calming herbs for his sleepless nights."',
      crackDelta: 26,
      unlockFacts: ['d_truth'],
      note: 'The Penitential Psalms note and sedative receipt compel Dr. Argentine to confirm Edward V’s dread before the final night.',
    },
  ],
  facts: [
    {
      id: 'A',
      question: 'Who entered the Garden Tower to execute the secret commission that night?',
      initialVersionIds: ['a_official'],
      versions: [
        {
          id: 'a_official',
          text: 'No royal emissary entered the inner tower; the boys remained under ordinary household care.',
          isTruth: false,
          isOfficial: true,
        },
        {
          id: 'a_truth',
          text: 'Sir James Tyrrell rode from Warwick with the privy signet and directed two men up the stair at midnight.',
          isTruth: true,
        },
      ],
      history: [
        { book: 'Thomas More', versionId: 'a_truth', note: 'Names Sir James Tyrrell as commander of the midnight operation aided by Dighton and Forrest.' },
        { book: 'Polydore Vergil', versionId: 'a_truth', note: 'Confirms King Richard turned to Tyrrell after Brackenbury balked.' },
        { book: 'Official Crown Silence', versionId: 'a_official', note: 'Richard III issued no formal account of the princes’ fate.' },
      ],
    },
    {
      id: 'B',
      question: 'What caused the princes’ sudden disappearance from the bedchamber?',
      initialVersionIds: ['b_official'],
      versions: [
        {
          id: 'b_official',
          text: 'The boys were discreetly relocated from London for their own safety during unrest.',
          isTruth: false,
          isOfficial: true,
        },
        {
          id: 'b_scapegoat',
          text: 'Dr. Argentine concealed a sudden sweating fever while Brackenbury quietly moved the bodies.',
          isTruth: false,
          scapegoat: true,
        },
        {
          id: 'b_truth',
          text: 'Edward V was healthy; Tyrrell’s midnight men entered under warrant while the chamber fell silent.',
          isTruth: true,
        },
      ],
      history: [
        { book: 'Dominic Mancini', versionId: 'b_truth', note: 'Reports the boys healthy yet fearing imminent violence before vanishing from sight.' },
        { book: 'Crowland Chronicle', versionId: 'b_truth', note: 'Records widespread belief by autumn 1483 that the princes died by violence.' },
        { book: 'Tudor Rumors', versionId: 'b_official', note: 'Pretenders such as Perkin Warbeck later claimed one prince escaped abroad.' },
      ],
    },
    {
      id: 'C',
      question: 'How did the intruders obtain the iron key to the Garden Tower?',
      initialVersionIds: ['c_official'],
      versions: [
        {
          id: 'c_official',
          text: 'Constable Brackenbury retained unbroken custody of every Tower key through the night.',
          isTruth: false,
          isOfficial: true,
        },
        {
          id: 'c_truth',
          text: 'After refusing an earlier message, Brackenbury surrendered the greased key for one night under Richard’s signet.',
          isTruth: true,
        },
      ],
      history: [
        { book: 'Thomas More', versionId: 'c_truth', note: 'Details Brackenbury yielding all Tower keys for a single night upon royal letter.' },
        { book: 'Polydore Vergil', versionId: 'c_truth', note: 'Notes Brackenbury’s reluctance followed by compliance with sovereign authority.' },
        { book: 'Tower Rolls', versionId: 'c_official', note: 'Official accounts record no irregular handover of fortress custody.' },
      ],
    },
    {
      id: 'D',
      question: 'What really occurred during Dr. John Argentine’s final visits to Edward V?',
      initialVersionIds: ['d_official'],
      versions: [
        {
          id: 'd_official',
          text: 'Dr. Argentine tended a calm, untroubled young prince through the following morning.',
          isTruth: false,
          isOfficial: true,
        },
        {
          id: 'd_truth',
          text: 'Edward prepared for death over his psalter at dusk, and armed warders barred Argentine from the empty room at dawn.',
          isTruth: true,
        },
      ],
      history: [
        { book: 'Dominic Mancini', versionId: 'd_truth', note: 'Quotes Argentine directly on Edward V seeking daily penance in dread of death.' },
        { book: 'Crowland Chronicle', versionId: 'd_truth', note: 'Notes the princes were progressively cut off from all former attendants.' },
        { book: 'Household Ledger', versionId: 'd_official', note: 'Surviving court rolls omit the final date of medical attendance.' },
      ],
    },
  ],
  endings: {
    truth: {
      stamp: 'CROWN\nEXPOSED',
      grade: 'Rank S · Iron Quill',
      gradeCode: 'S',
      title: 'The Secret Beneath the Stair',
      body: 'You seal every shattered alibi into the commission’s private roll: Tyrrell’s ride from Warwick with the boar signet, Brackenbury’s reluctant surrender of the greased iron key, the midnight climb to the chamber, and Argentine’s expulsion from a silent doorway at dawn.',
      aftermath:
        'Centuries later, workmen dismantling a stone staircase in the White Tower unearth a small wooden chest—echoing every line your quill preserved through the sleet.',
      artKey: 'tower_end_truth',
    },
    curved: {
      stamp: 'SILENT\nCROWN',
      grade: 'Rank A · Diplomatic Quill',
      gradeCode: 'A',
      title: 'The Boar Signet Keeps Its Secret',
      body: 'You uncovered the bloodied machinery behind the Garden Tower lock, yet when lifting your quill you entered the tactful court formula: unbroken fortress guard, a calm prince, and an unexplained relocation.',
      aftermath:
        'The privy signet warrant and ink-stained psalter vanish into a locked chancery chest before sunrise. Stability endures, bought with a royal silence.',
      artKey: 'tower_end_curved',
    },
    scapegoat: {
      stamp: 'DOCTOR\nACCUSED',
      grade: 'Rank B · Scapegoat Docket',
      gradeCode: 'B',
      title: 'A Physician Bears the Crown’s Guilt',
      body: 'You endorsed Tyrrell’s swift deflection and laid the princes’ fate upon a concealed fever under Dr. Argentine’s watch. The Master of the Horse departs the chamber smiling while the trembling physician is escorted to the cells.',
      aftermath:
        'At the iron threshold Argentine whispers over his shoulder: "A doctor can brew herbs, Chronicler—but does a fever grease a fortress key with Warwick clay?"',
      artKey: 'tower_end_scapegoat',
    },
    sealed: {
      stamp: 'DOSSIER\nSEALED',
      grade: 'Rank C · Unresolved Riddle',
      gradeCode: 'C',
      title: 'Sleet Over Empty Battlements',
      body: 'All ten wax tapers have guttered out, leaving only courtly evasions and locked fortress ledgers. The official roll records little more than two boys last glimpsed behind barred windows.',
      aftermath:
        'Counsel for a fresh vigil: test the Privy Signet Warrant against Sir James Tyrrell first, and watch whose poise breaks once another witness turns on him.',
      artKey: 'tower_end_sealed',
    },
    partial: {
      stamp: 'HALF\nCHRONICLE',
      grade: 'Rank B · Partial Record',
      gradeCode: 'B',
      title: 'Shadows on the Inner Wall',
      body: 'You pierced part of the Tower conspiracy before daybreak, yet smooth courtly excuses kept vital doors shut. The chronicle closes with proven fragments stitched beside official silence.',
      aftermath:
        'Counsel for a fresh vigil: when a witness deflects behind calm poise, shatter their footing elsewhere and return to press the same contradiction at zero taper cost.',
      artKey: 'tower_end_partial',
    },
  },
};
