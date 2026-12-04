import type { CaseDefinition } from '../types';

/**
 * Night 2 · Chronicles & Lore · Tier 1 (Novice Scribe)
 * The Death of Christopher Marlowe (1593 · Deptford, London)
 *
 * Historical Sources:
 * - Coroner William Danby's 1593 Inquest (Chancery Roll, 1 June 1593)
 * - Richard Baines Note (British Library Harley MS 6848)
 * - Thomas Kyd's Torture Letters (Letters to Sir John Puckering, 1593)
 * - Privy Council Register (Acts of the Privy Council, May 1593)
 */
export const CHRISTOPHER_MARLOWE_CASE: CaseDefinition = {
  id: 'christopher-marlowe',
  title: 'The Death of Christopher Marlowe',
  subtitle: 'Eight Locked Hours in Mistress Bull’s Deptford Parlor',
  eraLine: '1593 · Deptford, London · Reign of Elizabeth I',
  locationLine: 'Eleanor Bull’s House by Deptford Strand',
  chroniclerRole: 'Clerk of the Queen’s Household Inquest',
  mission:
    'Uncover four contested truths from Christopher Marlowe’s final afternoon in Deptford before sealing the Crown Inquest Roll.',
  briefingSummary:
    'On May 30, 1593, England’s boldest playwright spent eight closed hours at Eleanor Bull’s Deptford lodging with three intelligence operatives: Ingram Frizer, Nicholas Skeres, and Robert Poley. At dusk Marlowe lay dead with a twelve-penny dagger driven two inches above his right eye. Every man swears it was a sudden brawl over the supper reckoning—yet three relics tell a darker tale.',
  verdictLead:
    'Crown parchment preserves only what you seal tonight. Record only facts proven through examination; unproven doubts must stand under the official inquest verdict or remain open to history.',
  chronicleTitle: 'Inquisitio Post Mortem · Deptford Strand',
  backdropKey: 'marlowe_cover',
  openingShots: [
    {
      artKey: 'marlowe_open_1',
      caption: 'Deptford Strand, May 30, 1593. Autumn-cold rain sheets across the Thames wharves.',
    },
    {
      artKey: 'marlowe_open_2',
      caption: 'Behind a latched parlor door, England’s fiercest dramatist falls beneath a twelve-penny blade.',
    },
    {
      artKey: 'marlowe_open_3',
      caption: 'Three intelligence men tell one tidy tavern tale. Light the wax tapers, Chronicler.',
    },
  ],
  bgmTheme: 'chronicle-hall',
  weatherTheme: 'autumn-rain',
  difficultyTier: 1,
  category: 'lore',
  eraYear: 1593,
  historicalIntro:
    'Ten days after the Elizabethan Privy Council summoned playwright Christopher Marlowe over Richard Baines’s heresy accusations, he dined in private at Deptford with three men tied to the Walsingham intelligence circle. Coroner William Danby accepted Ingram Frizer’s plea of self-defense over the supper bill, yet historians still debate why three Crown agents spent eight hours with a man awaiting Star Chamber.',
  historicalRecords: [
    {
      id: 'rec-danby',
      bookTitle: 'Coroner William Danby’s 1593 Inquest',
      authorEra: 'William Danby · June 1, 1593',
      stanceLabel: 'Official Verdict of Self-Defense',
      excerpt:
        '“In the struggle over the reckoning, Ingram Frizer struck Christopher Morley above the right eye with his own twelve-penny dagger, giving a mortal wound two inches deep.”',
      modernNote:
        'Discovered in the Public Record Office in 1925, Danby’s Latin inquest establishes the three witnesses’ names and Frizer’s rapid royal pardon twenty-eight days later.',
    },
    {
      id: 'rec-baines',
      bookTitle: 'Richard Baines Note',
      authorEra: 'Richard Baines · May 1593',
      stanceLabel: 'Informer’s Heresy Dossier',
      excerpt:
        '“Almost into every company he cometh he persuades men to atheism, and declares he has as good right to coin silver as the Queen of England.”',
      modernNote:
        'Delivered to the Privy Council just days before Deptford, the Baines Note placed Marlowe in mortal peril of torture and Star Chamber prosecution.',
    },
    {
      id: 'rec-kyd',
      bookTitle: 'Thomas Kyd’s Torture Letters',
      authorEra: 'Thomas Kyd · Summer 1593',
      stanceLabel: 'Roommate’s Confiscated Papers',
      excerpt:
        '“The heretical fragments found in my chamber were shuffled among my scripts two years since when I wrote in one chamber with Marlowe.”',
      modernNote:
        'Arrested and broken at Bridewell in May 1593, dramatist Thomas Kyd blamed Marlowe for treasonous tracts and pointed investigators straight toward Marlowe’s papers.',
    },
    {
      id: 'rec-council',
      bookTitle: 'Privy Council Register',
      authorEra: 'Acts of the Privy Council · May 18–20, 1593',
      stanceLabel: 'The Scadbury Arrest Warrant',
      excerpt:
        '“A warrant sent to Henry Maunder to repair to the house of Thomas Walsingham in Kent and bring Christopher Marlowe before their Lordships daily until licensed to depart.”',
      modernNote:
        'The Council register proves Marlowe was under strict daily bail from Scadbury just ten days before meeting Walsingham’s own agent Frizer and royal spy Poley at Deptford.',
    },
  ],
  glossary: [
    { term: 'The Reckoning', meaning: 'Elizabethan tavern slang for the chalked bill covering food, wine, and private parlor hire.' },
    { term: 'Deptford Strand', meaning: 'Royal dockyard parish on the south bank of the Thames, just outside London’s city jurisdiction.' },
    { term: 'Coroner of the Verge', meaning: 'Crown officer holding jurisdiction over deaths within twelve miles of the monarch’s court.' },
    { term: 'Star Chamber', meaning: 'Secretive English privy tribunal empowered to try sedition, blasphemy, and state treason.' },
    { term: 'Scadbury Manor', meaning: 'Kent estate of Sir Thomas Walsingham, patron of Marlowe and employer of Ingram Frizer.' },
    { term: 'Thames Wherry', meaning: 'Narrow wooden river taxi rowed along the Thames between London wharves and Deptford.' },
  ],
  candles: 10,
  timeSlots: [
    { label: 'Morning Tide', clock: 'c. 10:00', caption: 'Arrival at Deptford Strand', artKey: 'marlowe_slot_0' },
    { label: 'Noon Board', clock: 'c. 12:30', caption: 'Eleanor Bull’s Parlor', artKey: 'marlowe_slot_1' },
    { label: 'Garden Walk', clock: 'c. 15:00', caption: 'Behind the Yew Hedge', artKey: 'marlowe_slot_2' },
    { label: 'Evening Supper', clock: 'c. 18:00', caption: 'The Latched Chamber', artKey: 'marlowe_slot_3' },
  ],
  npcs: [
    {
      id: 'frizer',
      name: 'Ingram Frizer',
      title: 'Walsingham’s Business Agent',
      shortDesc: 'Sharp-edged Kent broker who held the fatal dagger and pleads desperate self-defense.',
      historical: true,
      portraitKey: 'marlowe_npc_frizer',
      initialCrack: 15,
      initialGuard: 60,
      secretMotive: 'Hiding that the reckoning was settled at noon and that he struck downward while Skeres pinned Marlowe’s arm.',
      confessText:
        'Frizer drops his quill, knuckles shaking against the oak table. "Have done, then! Mistress Bull’s slate was paid in full by midday—there was never a supper quarrel over coin. We lured Kit to Deptford on Scadbury orders, and I drove the blade downward when he refused to flee abroad!"',
      confessFacts: ['a_truth'],
      missLine:
        '"Those two entries agree plain as daylight, Clerk. Do not twist a lawful self-defense plea with tavern rumors."',
    },
    {
      id: 'poley',
      name: 'Robert Poley',
      title: 'Queen’s Spy & Double Agent',
      shortDesc: 'Veteran Babington Plot informer newly returned from The Hague with court dispatches.',
      historical: true,
      portraitKey: 'marlowe_npc_poley',
      initialCrack: 20,
      initialGuard: 60,
      secretMotive: 'Concealing the Privy Council river voucher proving he crossed from Nonsuch Palace to silence Marlowe.',
      secretSlipId: 'p4',
      secretUnlockSummary: 'Produces his Nonsuch river voucher',
      secretUnlockText:
        '"If Frizer tries to drag a Queen’s servant under his gallows, read this signed river pass from Nonsuch Palace ordering me to meet Marlowe privately at Deptford before dusk."',
      secretUnlockFacts: [],
      confessText:
        'Poley’s velvet smile vanishes into cold ash. "Very well, Clerk. I crossed straight from Nonsuch Palace under Privy Council seal. If Marlowe spoke his patrons’ names inside Star Chamber, half the Court would burn—my warrant was to see he never stood before their Lordships!"',
      confessFacts: ['c_truth'],
      missLine:
        '"A clever guess, Clerk, yet those scraps do not touch each other. Bring Crown parchment before pressing me."',
    },
    {
      id: 'skeres',
      name: 'Nicholas Skeres',
      title: 'Intelligence Courier & Broker',
      shortDesc: 'Sly moneylender and spy who sat wedged beside Frizer on the parlor bench.',
      historical: true,
      portraitKey: 'marlowe_npc_skeres',
      initialCrack: 20,
      initialGuard: 45,
      secretMotive: 'Hiding that he pinned Marlowe’s wrist on the bed and ferried the playwright’s notebooks down the Thames at dusk.',
      confessText:
        'Skeres shrinks back against his stool, palms sweating. "Mercy, Clerk! I held Kit’s sword wrist on the pallet while Frizer struck—and at dusk I stripped his leather satchel and rowed his heresy notebooks straight back toward Walsingham’s clerks so none of us would hang!"',
      confessFacts: ['d_truth'],
      missLine:
        '"Hold on, Clerk—nothing clashes between those two statements. I sat tight on that bench and minded my cup."',
    },
  ],
  relatedFigures: [
    {
      id: 'marlowe',
      name: 'Christopher Marlowe',
      title: 'Elizabethan Dramatist',
      relationTag: 'Slain at Deptford',
      portraitKey: 'marlowe_rel_marlowe',
      bio: 'Author of Tamburlaine and Doctor Faustus, out on Privy Council bail over heresy charges when he entered Eleanor Bull’s house.',
    },
    {
      id: 'eleanor_bull',
      name: 'Mistress Eleanor Bull',
      title: 'Deptford Hostess',
      relationTag: 'Keeper of the Slate',
      portraitKey: 'marlowe_rel_bull',
      bio: 'Well-connected widow who let private parlors near Deptford Strand and tallied every meal and boat fee on her slate.',
    },
    {
      id: 'walsingham',
      name: 'Sir Thomas Walsingham',
      title: 'Kentish Patron',
      relationTag: 'Frizer’s Master',
      portraitKey: 'marlowe_rel_walsingham',
      bio: 'Cousin to Elizabeth’s late spymaster, who sheltered Marlowe at Scadbury Manor and employed Ingram Frizer afterward.',
    },
    {
      id: 'danby',
      name: 'William Danby',
      title: 'Coroner of the Verge',
      relationTag: 'Author of the Roll',
      portraitKey: 'marlowe_rel_danby',
      bio: 'Royal household coroner who empaneled sixteen Deptford jurors two days later and recorded the fatal brow wound.',
    },
  ],
  slips: [
    {
      id: 'f1',
      npcId: 'frizer',
      timeIndex: 0,
      summary: 'Walked to Deptford for friendly leisure',
      location: 'Deptford Quay',
      present: ['Frizer', 'Marlowe', 'Skeres'],
      originalText:
        '"Master Marlowe and I strolled down to Deptford Strand at morning tide solely to escape the London plague over a quiet capon."',
    },
    {
      id: 'f2',
      npcId: 'frizer',
      timeIndex: 1,
      summary: 'Left the reckoning unpaid until dusk',
      location: 'Eleanor Bull’s Parlor',
      present: ['Frizer', 'Marlowe', 'Skeres', 'Poley'],
      originalText:
        '"Mistress Bull set roast capon and sack before us at noon, yet we left the entire reckoning unpaid until evening supper sparked our quarrel."',
    },
    {
      id: 'f3',
      npcId: 'frizer',
      timeIndex: 2,
      summary: 'Spoke only of playhouse verses outside',
      location: 'Parlor Garden',
      present: ['Frizer', 'Marlowe', 'Poley'],
      originalText:
        '"All afternoon beneath the yew hedge we laughed over stage verses and Latin epigrams, never once mentioning Star Chamber or any Council seal."',
    },
    {
      id: 'f4',
      npcId: 'frizer',
      timeIndex: 3,
      summary: 'Struck blindly backward in self-defense',
      location: 'The Latched Chamber',
      present: ['Frizer', 'Marlowe', 'Skeres', 'Poley'],
      originalText:
        '"Marlowe seized my dagger from behind, slashed my scalp deeply twice, and I blindly wrenched the steel upward in desperate self-defense."',
    },
    {
      id: 'p1',
      npcId: 'poley',
      timeIndex: 0,
      summary: 'Rode straight in from Dover road',
      location: 'Deptford High Street',
      present: ['Poley'],
      originalText:
        '"I rode into Deptford straight off the Dover post road after crossing from Holland and never set foot near Nonsuch Palace all week."',
    },
    {
      id: 'p2',
      npcId: 'poley',
      timeIndex: 1,
      summary: 'Carried no Court letters or seals',
      location: 'Eleanor Bull’s Parlor',
      present: ['Poley', 'Frizer', 'Marlowe'],
      originalText:
        '"At noon I shared sack merely as an old acquaintance from Flanders, carrying neither Privy Council warrants nor royal wax seals in my coat."',
    },
    {
      id: 'p3',
      npcId: 'poley',
      timeIndex: 2,
      summary: 'Read Dutch accounts alone in shade',
      location: 'Parlor Garden',
      present: ['Poley'],
      originalText:
        '"While the others paced beside the garden wall, I sat apart reviewing Dutch courier receipts and paid no heed to their private talk."',
    },
    {
      id: 'p4',
      npcId: 'poley',
      timeIndex: 3,
      summary: 'Sealed pass inside his doublet',
      location: 'The Latched Chamber',
      present: ['Poley'],
      originalText:
        '"Poley shields a folded royal river pass tucked inside his wool doublet, refusing to display its Court date while his composure holds."',
      locked: true,
      unlockHint:
        'His courtly composure stays too smooth to surrender that folded pass. Force another witness to implicate him directly.',
    },
    {
      id: 's1',
      npcId: 'skeres',
      timeIndex: 0,
      summary: 'Arrived on foot without any boat',
      location: 'Deptford Strand',
      present: ['Skeres', 'Frizer'],
      originalText:
        '"I walked across Greenwich fields on foot without hiring a Thames wherry and carried neither leather satchel nor papers away from Deptford."',
    },
    {
      id: 's2',
      npcId: 'skeres',
      timeIndex: 1,
      summary: 'Watched Mistress Bull clear the slate',
      location: 'Eleanor Bull’s Parlor',
      present: ['Skeres', 'Eleanor Bull', 'Frizer'],
      originalText:
        '"Right after midday capon, Mistress Bull wiped her chalked parlor reckoning clean once bright silver coins were counted out upon the oak board."',
    },
    {
      id: 's3',
      npcId: 'skeres',
      timeIndex: 2,
      summary: 'Saw no papers burned in hearth',
      location: 'Eleanor Bull’s Parlor',
      present: ['Skeres', 'Poley'],
      originalText:
        '"When rain drove us back inside at dusk, no sealed Council warrant touched the hearth embers and no one searched Marlowe’s leather satchel."',
    },
    {
      id: 's4',
      npcId: 'skeres',
      timeIndex: 3,
      summary: 'Sat cramped without touching Marlowe’s arm',
      location: 'The Latched Chamber',
      present: ['Skeres', 'Frizer', 'Marlowe', 'Poley'],
      originalText:
        '"Wedged tightly between bench and wall, I never laid a finger on Marlowe’s wrists or Frizer’s sleeve before the fatal outcry broke out."',
    },
  ],
  evidences: [
    {
      id: 'ev-inquest',
      title: 'Coroner Danby’s Inquest Roll',
      shortLabel: 'Steep downward brow thrust; Frizer’s hands unbruised',
      artKey: 'marlowe_ev_inquest',
      detail:
        'Coroner William Danby’s Latin roll records a two-inch dagger thrust driven cleanly downward above Marlowe’s right eye, while Frizer’s scalp cuts were barely skin-deep and his palms bore zero struggle bruises.',
    },
    {
      id: 'ev-reckoning',
      title: 'The Deptford Reckoning Bill',
      shortLabel: 'Paid in silver at noon; includes wherry wait fee',
      artKey: 'marlowe_ev_reckoning',
      detail:
        'Mistress Eleanor Bull’s tallied slate for May 30 marks the entire dinner, wine, and parlor fee paid in silver at midday—plus a sixpence quay fee holding Nicholas Skeres’s hired Thames wherry until dusk.',
    },
    {
      id: 'ev-summons',
      title: 'Privy Council Summons Seal',
      shortLabel: 'Charred Tudor wax tied to May 29 Nonsuch order',
      artKey: 'marlowe_ev_summons',
      detail:
        'A scorched crimson Tudor rose seal swept from Eleanor Bull’s parlor hearth, matching the May 29 Nonsuch Palace dispatch authorizing Robert Poley’s urgent river crossing to Deptford.',
    },
  ],
  contradictions: [
    {
      id: 'r1-frizer-inquest',
      pair: ['f4', 'ev-inquest'],
      speakerNpcId: 'frizer',
      revisedSlipId: 'f4',
      action: 'COUNTER_ACCUSE',
      accuseNpcId: 'poley',
      newSummary: 'Admits downward blow; blames Skeres & Poley',
      newText:
        '"My scalp scratches were shallow, yes—Skeres jostled my elbow on that cramped bench so the blade drove downward, while Robert Poley gave the quiet nod from across the board!"',
      fallbackDialogue:
        'Frizer’s jaw tightens over the Latin parchment. "Fine, my cuts were barely skin-deep! Skeres lurched into my elbow on that narrow bench—and ask Robert Poley why he signaled us before locking the latch!"',
      crackDelta: 30,
      unlockFacts: ['b_scapegoat'],
      note: 'Danby’s Inquest Roll breaks Frizer’s upward-struggle story; Frizer blames Skeres for jostling him and implicates Poley.',
    },
    {
      id: 'r2-skeres-jostle',
      pair: ['s4', 'f4'],
      requiresRules: ['r1-frizer-inquest'],
      speakerNpcId: 'skeres',
      revisedSlipId: 's4',
      action: 'COUNTER_ACCUSE',
      accuseNpcId: 'frizer',
      newSummary: 'Pinned Marlowe’s wrist on Frizer’s signal',
      newText:
        '"I never bumped his elbow by chance! Frizer hissed at me to pin Marlowe’s sword wrist flat against the pallet while he drove that dagger straight above the eye!"',
      fallbackDialogue:
        'Skeres leaps up, face white with fury. "Do not hang me for an accident, Ingram! You gave the word—I pinned Kit’s right wrist onto the bed while you drove the point downward yourself!"',
      crackDelta: 22,
      unlockFacts: ['b_truth'],
      note: 'Skeres shatters Frizer’s scapegoat lie: Skeres pinned Marlowe’s wrist while Frizer struck intentionally.',
    },
    {
      id: 'r3-frizer-reckoning',
      pair: ['f2', 'ev-reckoning'],
      speakerNpcId: 'frizer',
      revisedSlipId: 'f2',
      action: 'REVISE_ALIBI',
      newSummary: 'Admits midday slate was already settled',
      newText:
        '"Yes, silver cleared Mistress Bull’s reckoning at noon—we invented the unpaid supper bill afterward so Coroner Danby would call it a drunken brawl."',
      fallbackDialogue:
        'Frizer stares at Mistress Bull’s chalked ledger, color draining fast. "Very well—the silver was paid at noon. We agreed on the reckoning story afterward so the Coroner would look no deeper."',
      crackDelta: 28,
      unlockFacts: ['a_truth'],
      note: 'Mistress Bull’s settled midday slate proves the supper reckoning quarrel was fabricated.',
      bluff: {
        breakGuardMax: 45,
        breakCrackMin: 40,
        newSummary: 'Claims extra evening wine sparked a second bill',
        newText:
          '"Noon capon was settled early, true enough—yet Marlowe ordered three fresh flagons of Malmsey at dusk and refused to pay the evening tally."',
        fallbackDialogue:
          'Frizer smooths his doublet without blinking. "Midday capon was settled early, Clerk—our quarrel broke out over fresh evening flagons Mistress Bull had not yet chalked."',
        crackDelta: 15,
        guardDrop: 10,
        note: 'Frizer smoothly claims an unchalked evening wine tally caused the fight, composure steady.',
      },
    },
    {
      id: 'r4-frizer-skeres-noon',
      pair: ['f2', 's2'],
      speakerNpcId: 'frizer',
      revisedSlipId: 'f2',
      action: 'REVISE_ALIBI',
      newSummary: 'Concedes no coin dispute occurred at supper',
      newText:
        '"If Skeres blabbed that Mistress Bull wiped the slate clean after dinner, so be it—our evening quarrel was never about a few silver pence."',
      fallbackDialogue:
        'Frizer glares daggers at Skeres. "Trust Nicholas to wag his tongue! Yes, the slate was wiped clean at noon—the reckoning story was pure cover for the inquest."',
      crackDelta: 25,
      unlockFacts: ['a_truth'],
      note: 'Skeres’s midday account corroborates that the reckoning bill was already paid hours before the killing.',
    },
    {
      id: 'r5-frizer-summons',
      pair: ['f3', 'ev-summons'],
      speakerNpcId: 'frizer',
      revisedSlipId: 'f3',
      action: 'REVISE_ALIBI',
      newSummary: 'Debated the Privy Council warrant in garden',
      newText:
        '"We were not quoting Latin verses behind that hedge—we argued over the Privy Council warrant and whether Marlowe would name his patrons under torture."',
      fallbackDialogue:
        'Frizer swallows hard at the scorched Tudor wax. "No, we were not trading verses in the garden. We read that Council warrant and demanded Kit vanish overseas before Star Chamber broke him."',
      crackDelta: 24,
      unlockFacts: ['a_truth'],
      note: 'The scorched Privy Council seal proves the Deptford meeting centered on Marlowe’s arrest warrant.',
      bluff: {
        breakGuardMax: 45,
        breakCrackMin: 40,
        newSummary: 'Calls the charred wax old merchant rubbish',
        newText:
          '"Scores of royal dockyard clerks dine in Eleanor Bull’s parlors every week. Sweeping a burnt wax flake from a public hearth proves nothing about our garden walk."',
        fallbackDialogue:
          'Frizer lifts an eyebrow coolly. "Royal dockyard clerks hire that parlor every week, Clerk. A stray flake of red wax in the ashes proves nothing about my afternoon."',
        crackDelta: 15,
        guardDrop: 10,
        note: 'Frizer dismisses the charred Tudor wax as stray dockyard debris without yielding.',
      },
    },
    {
      id: 'r6-poley-summons',
      pair: ['p2', 'ev-summons'],
      speakerNpcId: 'poley',
      revisedSlipId: 'p2',
      action: 'REVISE_ALIBI',
      newSummary: 'Brought Nonsuch orders and burned the wax',
      newText:
        '"That scorched Tudor rose came off my own May 29 Nonsuch dispatch—I tossed the cover into Mistress Bull’s hearth once Marlowe read the Council’s terms."',
      fallbackDialogue:
        'Poley’s calm mask cracks at the sight of the wax seal. "You tracked the Nonsuch registry... yes, I carried that May 29 Council dispatch myself and fed its cover to the parlor fire."',
      crackDelta: 28,
      unlockFacts: ['c_truth'],
      note: 'The charred Tudor seal ties Robert Poley directly to the May 29 Nonsuch Palace dispatch.',
      bluff: {
        breakGuardMax: 45,
        breakCrackMin: 45,
        newSummary: 'Claims routine Dutch courier passes use Tudor wax',
        newText:
          '"Every messenger crossing from The Hague carries royal travel wax, Clerk. Finding a broken seal near Deptford dockyard scarcely hints at an order against Marlowe."',
        fallbackDialogue:
          'Poley smiles faintly, fingertips steepled. "Every courier returning from Holland carries royal travel wax, Clerk. A scorched seal at Deptford proves travel, not assassination."',
        crackDelta: 15,
        guardDrop: 10,
        note: 'Poley calmly waves off the scorched seal as routine courier wax, keeping his poise.',
      },
    },
    {
      id: 'r7-poley-secret',
      pair: ['p1', 'p4'],
      speakerNpcId: 'poley',
      revisedSlipId: 'p1',
      action: 'COUNTER_ACCUSE',
      accuseNpcId: 'frizer',
      newSummary: 'Crossed from Nonsuch Court under secret order',
      newText:
        '"I did not ride in from Dover—I crossed straight from Nonsuch Palace under secret Court order, and Ingram Frizer knew our masters would not let Marlowe reach Star Chamber!"',
      fallbackDialogue:
        'Poley slams the river voucher onto the desk. "Fine! I came straight from Nonsuch Palace, not Dover—and Ingram Frizer knew from the first hour that Kit could never live to testify!"',
      crackDelta: 30,
      unlockFacts: ['c_truth'],
      note: 'Poley’s own Nonsuch river pass destroys his Dover alibi and exposes Court backing behind Deptford.',
    },
    {
      id: 'r8-skeres-summons',
      pair: ['s3', 'ev-summons'],
      speakerNpcId: 'skeres',
      revisedSlipId: 's3',
      action: 'COUNTER_ACCUSE',
      accuseNpcId: 'poley',
      newSummary: 'Poley burned the warrant; Skeres took satchel',
      newText:
        '"I watched Poley drop that crimson Council seal into the embers while ordering me to empty Marlowe’s leather satchel before Mistress Bull unlocked the door!"',
      fallbackDialogue:
        'Skeres wipes cold sweat from his neck. "It was Poley who tossed that Tudor seal in the grate! He ordered me to clear Kit’s leather satchel and hide his heresy notebooks before the coroner came!"',
      crackDelta: 30,
      unlockFacts: ['d_truth'],
      note: 'Skeres confesses seizing Marlowe’s notebooks while Poley burned the Council warrant cover.',
    },
    {
      id: 'r9-skeres-reckoning',
      pair: ['s1', 'ev-reckoning'],
      speakerNpcId: 'skeres',
      revisedSlipId: 's1',
      action: 'REVISE_ALIBI',
      newSummary: 'Held a Thames wherry to ferry the notebooks',
      newText:
        '"I paid sixpence on Mistress Bull’s slate to hold my Thames wherry at the quay—at twilight I rowed Marlowe’s seized notebooks straight toward Scadbury’s clerks."',
      fallbackDialogue:
        'Skeres groans at the sixpence quay entry. "Curse Mistress Bull’s sharp tally! Yes, I held a wherry at the stairs so I could ferry Marlowe’s confiscated papers up-river after dark!"',
      crackDelta: 26,
      unlockFacts: ['d_truth'],
      note: 'The sixpence wherry fee proves Skeres planned to ferry Marlowe’s confiscated papers away at dusk.',
    },
  ],
  facts: [
    {
      id: 'A',
      question: 'Did Christopher Marlowe die in a sudden tavern quarrel over the supper reckoning?',
      initialVersionIds: ['a_official'],
      versions: [
        {
          id: 'a_official',
          text: 'A drunken brawl broke out at supper when Marlowe disputed Mistress Bull’s unpaid reckoning.',
          isTruth: false,
          isOfficial: true,
        },
        {
          id: 'a_truth',
          text: 'Mistress Bull’s slate was settled in silver at noon; the reckoning quarrel was an invented cover.',
          isTruth: true,
        },
      ],
      history: [
        { book: 'Coroner William Danby’s Inquest', versionId: 'a_official', note: 'Accepted the three companions’ sworn account of a sudden dispute over the reckoning.' },
        { book: 'Privy Council Register', versionId: 'a_truth', note: 'Places Marlowe under imminent Star Chamber peril just ten days earlier.' },
        { book: 'Richard Baines Note', versionId: 'a_truth', note: 'Supplies the explosive heresy charges hanging over the Deptford meeting.' },
      ],
    },
    {
      id: 'B',
      question: 'How did the twelve-penny dagger strike two inches above Marlowe’s right eye?',
      initialVersionIds: ['b_official'],
      versions: [
        {
          id: 'b_official',
          text: 'Frizer blindly wrenched his own dagger upward in self-defense while trapped between two men.',
          isTruth: false,
          isOfficial: true,
        },
        {
          id: 'b_scapegoat',
          text: 'Nicholas Skeres panicked on the cramped bench and accidentally jostled Frizer’s elbow downward.',
          isTruth: false,
          scapegoat: true,
        },
        {
          id: 'b_truth',
          text: 'Skeres pinned Marlowe’s sword wrist against the pallet while Frizer drove the blade downward.',
          isTruth: true,
        },
      ],
      history: [
        { book: 'Coroner William Danby’s Inquest', versionId: 'b_official', note: 'Recorded self-defense and led to Queen Elizabeth’s pardon for Frizer on June 28.' },
        { book: 'Modern Forensic Historians', versionId: 'b_truth', note: 'Note the implausibility of three seasoned operatives failing to restrain one man without a lethal thrust.' },
        { book: 'Thomas Kyd’s Letters', versionId: null, note: 'Focuses on Marlowe’s temperament and papers rather than the physical blow.' },
      ],
    },
    {
      id: 'C',
      question: 'Why was Queen’s spy Robert Poley sitting inside Eleanor Bull’s Deptford parlor?',
      initialVersionIds: ['c_official'],
      versions: [
        {
          id: 'c_official',
          text: 'Poley stopped in Deptford purely on private errands after returning from the Low Countries.',
          isTruth: false,
          isOfficial: true,
        },
        {
          id: 'c_truth',
          text: 'Poley crossed from Nonsuch Palace under Privy Council seal to stop Marlowe testifying before Star Chamber.',
          isTruth: true,
        },
      ],
      history: [
        { book: 'Chamber Accounts of 1593', versionId: 'c_truth', note: 'Show Poley remained on active Crown payroll continuously through May 30, 1593.' },
        { book: 'Coroner William Danby’s Inquest', versionId: 'c_official', note: 'Lists Poley merely as a gentleman guest without citing his Crown espionage service.' },
        { book: 'Privy Council Register', versionId: 'c_truth', note: 'Confirms high-level state urgency around Marlowe’s bail and patronage circle.' },
      ],
    },
    {
      id: 'D',
      question: 'What became of Marlowe’s private notebooks and heresy papers after dusk?',
      initialVersionIds: ['d_official'],
      versions: [
        {
          id: 'd_official',
          text: 'Marlowe arrived at Deptford empty-handed and left no papers inside Mistress Bull’s house.',
          isTruth: false,
          isOfficial: true,
        },
        {
          id: 'd_truth',
          text: 'Skeres emptied Marlowe’s satchel after the killing and ferried his notebooks away by hired wherry.',
          isTruth: true,
        },
      ],
      history: [
        { book: 'Thomas Kyd’s Torture Letters', versionId: 'd_truth', note: 'Demonstrates Crown investigators were aggressively hunting Marlowe’s loose manuscripts.' },
        { book: 'Richard Baines Note', versionId: 'd_truth', note: 'Quotes specific seditious writings attributed to Marlowe that vanished after Deptford.' },
        { book: 'Coroner William Danby’s Inquest', versionId: 'd_official', note: 'Makes no inventory of any satchel, letters, or manuscripts in the chamber.' },
      ],
    },
  ],
  endings: {
    truth: {
      stamp: 'VERITAS\nSEALED',
      grade: 'Rank S · Iron Quill',
      gradeCode: 'S',
      title: 'The Unspoken Deptford Warrant',
      body: 'You enter every buried fact into the Crown’s secret register: the noon-settled slate, Skeres pinning Marlowe’s wrist for Frizer’s downward blade, Poley’s Nonsuch river pass, and the twilight wherry carrying away the dramatist’s notebooks.',
      aftermath:
        'A month later Frizer still walks free by royal grace, yet your iron-gall transcript survives inside a locked Chancery chest—proving England’s brightest poet was silenced by statecraft, not a tavern bill.',
      artKey: 'marlowe_end_truth',
    },
    curved: {
      stamp: 'CROWN\nPARDON',
      grade: 'Rank A · Diplomatic Quill',
      gradeCode: 'A',
      title: 'A Tidy Tavern Reckoning',
      body: 'You uncovered the intelligence circle’s hand, yet when lifting the quill you sealed the Court’s tidy story: an unpaid supper bill, a desperate defensive thrust, and an empty-handed poet. Robert Poley bows once and steps into the rain.',
      aftermath:
        'Within four weeks Queen Elizabeth signs Ingram Frizer’s pardon, and the scorched Tudor wax disappears from the evidence box before sunrise. Court peace holds—at truth’s expense.',
      artKey: 'marlowe_end_curved',
    },
    scapegoat: {
      stamp: 'COURIER\nBLAMED',
      grade: 'Rank B · Scapegoat Docket',
      gradeCode: 'B',
      title: 'A Jostled Elbow on the Bench',
      body: 'You accepted Frizer’s swift turn and recorded the fatal angle as Nicholas Skeres’s clumsy panic on the parlor bench. Frizer and Poley depart Deptford unscathed while the trembling courier faces the magistrates alone.',
      aftermath:
        'Led toward the river stairs, Skeres mutters through the rain: "A courier can jostle an arm, Clerk—but did a courier write a Nonsuch river pass and pay Mistress Bull at noon?"',
      artKey: 'marlowe_end_scapegoat',
    },
    sealed: {
      stamp: 'DOSSIER\nSEALED',
      grade: 'Rank C · Unresolved Riddle',
      gradeCode: 'C',
      title: 'Rain Over Deptford Strand',
      body: 'All ten wax tapers have guttered out, leaving little beyond Coroner Danby’s brief Latin phrases. The Deptford docket closes as an ordinary tavern brawl over silver pence.',
      aftermath:
        'Counsel for a fresh vigil: test Ingram Frizer’s Evening Supper deposition against Coroner Danby’s Inquest Roll, and watch whose composure breaks first.',
      artKey: 'marlowe_end_sealed',
    },
    partial: {
      stamp: 'HALF\nCHRONICLE',
      grade: 'Rank B · Partial Record',
      gradeCode: 'B',
      title: 'Shadows Behind the Hedge',
      body: 'You tore through part of the Deptford alibi before dawn, yet courtly composure kept vital doors latched. The inquest roll closes with fragments of state intrigue stitched beside tavern excuses.',
      aftermath:
        'Counsel for a fresh vigil: counter-accusations shatter a spy’s composure and force hidden royal passes into the light.',
      artKey: 'marlowe_end_partial',
    },
  },
};
