import type { CaseDefinition } from '../types';

/**
 * Night 1 · Crown & Dagger · Tier 1 (Novice Onboarding Trial)
 * The Ides of March: Caesar's Last Night (44 BC · Rome)
 *
 * Historical Sources:
 * - Plutarch, Parallel Lives: Life of Caesar
 * - Suetonius, De Vita Caesarum: Divus Julius
 * - Appian, Roman History: The Civil Wars (Book II)
 * - Nicolaus of Damascus, Life of Augustus
 */
export const IDES_OF_MARCH_CASE: CaseDefinition = {
  id: 'ides-of-march',
  title: "The Ides of March: Caesar's Last Night",
  subtitle: 'A Storm-Tossed Vigil Before the Portico of Pompey',
  eraLine: '44 BC · Rome · Idus Martiae',
  locationLine: 'Curia of Pompey & Temple of Vesta',
  chroniclerRole: 'Chief Archivist of the Roman Senate',
  mission:
    'Unravel four disputed questions from the hours surrounding Julius Caesar’s murder before sealing the Senate Chronicle.',
  briefingSummary:
    'On the stormy eve of March 15, 44 BC, Julius Caesar supped at Lepidus’s villa and fell beneath twenty-three blades in Pompey’s Curia before noon. Three men stood at the center of that night: Praetor Marcus Brutus, Consul Mark Antony, and Chief Secretary Gaius Faberius. Each swears his hands stayed clean—yet their depositions clash against three sealed relics.',
  starterPair: ['b3', 'ev-scroll'],
  starterHint:
    'Begin by pairing Marcus Brutus (Third Hour) with The Unread Scroll, then press Confront.',
  onboardingSteps: [
    {
      title: 'I. Ten Wax Tapers Until Dawn',
      body: 'You hold ten wax tapers for this vigil. Each confrontation burns one taper; uncover all four core doubts before daybreak.',
      highlight: 'tapers',
    },
    {
      title: 'II. Match Two Conflicting Pieces',
      body: 'Select any two depositions—or one deposition and one relic—whose details cannot both be true, then strike the gavel to confront.',
      highlight: 'grid',
    },
    {
      title: 'III. Shake Composure to Break Seals',
      body: 'When a witness counter-accuses an ally, that ally’s composure plunges, forcing hidden sealed depositions into the open.',
      highlight: 'witnesses',
    },
    {
      title: 'IV. Inscribe the Final Chronicle',
      body: 'When ready—or when the last taper dies—open the Verdict Desk and seal what history will remember.',
      highlight: 'verdict',
    },
  ],
  verdictLead:
    'History will preserve only the sentences you seal with crimson wax tonight. You may record only facts proven during examination; unproven doubts must follow the official Senate version or remain unresolved.',
  chronicleTitle: 'Acta Senatus · Idus Martiae',
  backdropKey: 'ides_cover',
  openingShots: [
    {
      artKey: 'ides_open_1',
      caption: 'Rome, March 14, 44 BC. Thunder shakes the roof tiles above Caesar’s bedchamber.',
    },
    {
      artKey: 'ides_open_2',
      caption: 'By the third hour next morning, twenty-three blades strike beneath Pompey’s marble gaze.',
    },
    {
      artKey: 'ides_open_3',
      caption: 'Three sworn depositions disagree on every watch. Light the wax tapers, Chronicler.',
    },
  ],
  bgmTheme: 'crown-chamber',
  weatherTheme: 'rain',
  difficultyTier: 1,
  category: 'crown',
  eraYear: -44,
  historicalIntro:
    'On the Ides of March in 44 BC, Dictator Perpetuo Gaius Julius Caesar was assassinated inside the Curia of Pompey by a faction of Roman senators led by Brutus and Cassius. Classical historians disagree sharply on whether Mark Antony suspected the plot, how Artemidorus’s warning scroll went unread, and who seized Caesar’s private papers and sealed testament within hours of the killing.',
  historicalRecords: [
    {
      id: 'rec-plutarch',
      bookTitle: 'Parallel Lives: Life of Caesar',
      authorEra: 'Plutarch · c. 100 AD',
      stanceLabel: 'The Unread Petition & Delayed Consul',
      excerpt:
        '“Artemidorus pressed close with a small roll listing the conspirators, bidding Caesar read it at once; meanwhile Trebonius drew Antony into lengthy discourse outside the hall.”',
      modernNote:
        'Plutarch emphasizes both the crowd blocking Caesar from opening the scroll and the deliberate detention of Mark Antony at the Curia threshold.',
    },
    {
      id: 'rec-suetonius',
      bookTitle: 'De Vita Caesarum: Divus Julius',
      authorEra: 'Suetonius · 121 AD',
      stanceLabel: 'The Left Hand & The Vestal Will',
      excerpt:
        '“The physician Antistius found only one mortal wound among twenty-three; Caesar’s sealed testament, kept by the chief Vestal, named Octavian chief heir and gifted gardens to Rome.”',
      modernNote:
        'Suetonius notes that Caesar still clutched unread petitions in his left hand and details the fierce political struggle around the unsealing of his will.',
    },
    {
      id: 'rec-appian',
      bookTitle: 'Roman History: The Civil Wars (Book II)',
      authorEra: 'Appian of Alexandria · c. 150 AD',
      stanceLabel: 'Banquet at Lepidus’s Villa & Seized Records',
      excerpt:
        '“The night before, Caesar dined with Marcus Lepidus; after the slaughter, Calpurnia delivered Caesar’s private papers and funds into Consul Antony’s hands before dusk.”',
      modernNote:
        'Appian highlights the uneasy eve-of-Ides supper and how swiftly Caesar’s acta and secretary Faberius fell under Antony’s political orbit.',
    },
    {
      id: 'rec-nicolaus',
      bookTitle: 'Life of Augustus',
      authorEra: 'Nicolaus of Damascus · c. 20 BC',
      stanceLabel: 'Near-Contemporary Account of the Portico',
      excerpt:
        '“The conspirators stationed guards along the colonnade and whispered signals across the marble steps, fearing Antony’s strength should he burst inside armed.”',
      modernNote:
        'Written within a generation of the murder, Nicolaus records coordinated watchmen at Pompey’s portico and conflicting rumors about who warned whom before dawn.',
    },
  ],
  glossary: [
    { term: 'Ides of March', meaning: 'March 15 on the Roman calendar, a day of debt settlement and Senate assembly.' },
    { term: 'Curia of Pompey', meaning: 'The portico meeting hall in the Campus Martius where the Senate convened that morning.' },
    { term: 'Praetor Urbanus', meaning: 'Senior Roman magistrate overseeing urban courts; Marcus Brutus held this office in 44 BC.' },
    { term: 'Consul', meaning: 'The highest elected executive magistrate of the Roman Republic; Mark Antony served alongside Caesar.' },
    { term: 'Vestal Vaults', meaning: 'Sacred archive of the Vestal Virgins in the Forum where prominent Romans deposited sealed wills.' },
    { term: 'Fibula', meaning: 'Bronze or gold cloak clasp worn by Roman magistrates to fasten the toga or wool mantle.' },
    { term: 'Acta Caesaris', meaning: 'Caesar’s official decrees and private memorandum ledgers maintained by his chief secretary.' },
  ],
  candles: 10,
  timeSlots: [
    { label: 'First Watch', clock: 'c. 20:00', caption: 'Supper at Lepidus’s Villa', artKey: 'ides_slot_0' },
    { label: 'Midnight Watch', clock: 'c. 00:00', caption: 'Calpurnia’s Storm', artKey: 'ides_slot_1' },
    { label: 'Third Hour', clock: 'c. 09:00', caption: 'Steps of Pompey’s Curia', artKey: 'ides_slot_2' },
    { label: 'Fifth Hour', clock: 'c. 11:00', caption: 'The Cloister & Vault', artKey: 'ides_slot_3' },
  ],
  npcs: [
    {
      id: 'brutus',
      name: 'Marcus Brutus',
      title: 'Praetor Urbanus',
      shortDesc: 'Stoic magistrate who claims the Republic struck spontaneously without prior stealth.',
      historical: true,
      portraitKey: 'ides_npc_brutus',
      initialCrack: 15,
      initialGuard: 60,
      secretMotive: 'Concealing the midnight caucus at his atrium and his own hand in intercepting Artemidorus’s scroll.',
      confessText:
        'Brutus lowers his eyes, knuckles white around his stylus. "Very well. Six of us rehearsed the ambush in my rain-swept atrium at midnight, and I pressed Artemidorus’s warning out of Caesar’s reach on the steps. Strike my name in red ink if you dare, Chronicler—Rome was dying."',
      confessFacts: ['a_truth'],
      missLine:
        '"Those two entries do not clash, Chronicler. Do not twist Stoic honor with idle guesswork."',
    },
    {
      id: 'antony',
      name: 'Mark Antony',
      title: 'Consul of Rome',
      shortDesc: 'Caesar’s fellow consul, detained outside the bronze portico doors during the slaughter.',
      historical: true,
      portraitKey: 'ides_npc_antony',
      initialCrack: 20,
      initialGuard: 60,
      secretMotive: 'Hiding the pre-dawn warning that kept him outside the doors and his rapid grab for Caesar’s sealed ledgers.',
      secretSlipId: 'a4',
      secretUnlockSummary: 'Produces Cassius’s dawn cipher note',
      secretUnlockText:
        '"If they sling mud at a Consul, read this wax slate delivered before sunrise warning me to linger outside Pompey’s bronze doors until the shouting died."',
      secretUnlockFacts: [],
      confessText:
        'Antony slams his palm onto the cedar desk. "Fine! I caught wind of steel before dawn and lingered at the portico threshold while Trebonius talked—one unarmed consul could not fight twenty blades! And yes, I moved fast for Caesar’s sealed papers before Brutus could burn them!"',
      confessFacts: ['c_truth'],
      missLine:
        '"Ha! Those scraps have nothing in common, Archivist. Bring solid Roman proof before questioning a Consul."',
    },
    {
      id: 'faberius',
      name: 'Gaius Faberius',
      title: 'Caesar’s Chief Secretary',
      shortDesc: 'Keeper of Caesar’s private signet, memoranda, and petitions on the morning of the Ides.',
      historical: true,
      portraitKey: 'ides_npc_faberius',
      initialCrack: 20,
      initialGuard: 45,
      secretMotive: 'Hiding that he pocketed Artemidorus’s scroll under Brutus’s gaze and later delivered Caesar’s signet ledger to Antony.',
      confessText:
        'Faberius trembles, ink trembling on his cuffs. "Mercy, Archivist! Brutus gripped my wrist on the steps and forced Artemidorus’s scroll into my satchel, and before noon I handed Caesar’s signet ledger straight to Antony’s couriers so I would live to see sunset!"',
      confessFacts: ['d_truth'],
      missLine:
        '"Forgive me, Chief Archivist, but those two records agree in full. My ledger entries hold no flaw there."',
    },
  ],
  relatedFigures: [
    {
      id: 'caesar',
      name: 'Gaius Julius Caesar',
      title: 'Dictator Perpetuo',
      relationTag: 'Slain at the Curia',
      portraitKey: 'ides_rel_caesar',
      bio: 'Conqueror of Gaul and perpetual dictator of Rome, cut down beneath Pompey’s statue while clutching unread petitions.',
    },
    {
      id: 'calpurnia',
      name: 'Calpurnia Pisonis',
      title: 'Caesar’s Wife',
      relationTag: 'Warned of Storm',
      portraitKey: 'ides_rel_calpurnia',
      bio: 'Woke weeping from nightmares of bloodied gables during the midnight storm and begged Caesar to adjourn the Senate.',
    },
    {
      id: 'artemidorus',
      name: 'Artemidorus of Cnidus',
      title: 'Greek Rhetorician',
      relationTag: 'Author of the Scroll',
      portraitKey: 'ides_rel_artemidorus',
      bio: 'Teacher of rhetoric who learned the conspirators’ names and pressed a crimson-sealed roll toward Caesar’s litter.',
    },
    {
      id: 'trebonius',
      name: 'Gaius Trebonius',
      title: 'Ex-Consul & Conspirator',
      relationTag: 'Detained Antony',
      portraitKey: 'ides_rel_trebonius',
      bio: 'Veteran officer tasked with holding Mark Antony in conversation just outside the Curia’s bronze doors.',
    },
  ],
  slips: [
    {
      id: 'b1',
      npcId: 'brutus',
      timeIndex: 0,
      summary: 'Spoke only of civic philosophy',
      location: 'Lepidus’s Villa',
      present: ['Caesar', 'Brutus', 'Antony'],
      originalText:
        '"At Lepidus’s supper I spoke only of Stoic virtue and law, never once mentioning Caesar’s Parthian campaign or any Senate plot."',
    },
    {
      id: 'b2',
      npcId: 'brutus',
      timeIndex: 1,
      summary: 'Kept vigil alone until dawn',
      location: 'Brutus’s Atrium',
      present: ['Brutus'],
      originalText:
        '"Storm rain rattled my shutters past midnight while I read Greek treatises alone; no armed senators entered my courtyard before the morning trumpets sounded."',
    },
    {
      id: 'b3',
      npcId: 'brutus',
      timeIndex: 2,
      summary: 'Never touched Artemidorus’s petition',
      location: 'Steps of Pompey’s Curia',
      present: ['Brutus', 'Caesar', 'Faberius'],
      originalText:
        '"At the Curia steps I stood clear of Caesar’s litter and never touched Artemidorus’s folded warning scroll before the senators crowded inside the portico."',
    },
    {
      id: 'b4',
      npcId: 'brutus',
      timeIndex: 3,
      summary: 'Marched empty-handed to the Capitol',
      location: 'Cloister of Pompey',
      present: ['Brutus'],
      originalText:
        '"When the tumult broke out inside Pompey’s hall, I marched straight toward the Capitol with bare hands and never sent couriers toward Caesar’s archives."',
    },
    {
      id: 'a1',
      npcId: 'antony',
      timeIndex: 0,
      summary: 'Drank late without hearing warnings',
      location: 'Lepidus’s Villa',
      present: ['Antony', 'Caesar', 'Brutus'],
      originalText:
        '"I drank Falernian wine at Lepidus’s table until late watch and heard no whispered warnings from any praetor about danger inside Pompey’s Curia."',
    },
    {
      id: 'a2',
      npcId: 'antony',
      timeIndex: 1,
      summary: 'Slept until Caesar’s litter passed',
      location: 'Consul’s Residence',
      present: ['Antony'],
      originalText:
        '"Thunder woke the city at midnight, yet I remained asleep behind barred shutters until word arrived that Caesar’s litter had crossed the Forum."',
    },
    {
      id: 'a3',
      npcId: 'antony',
      timeIndex: 2,
      summary: 'Detained innocently outside the doors',
      location: 'Portico Threshold',
      present: ['Antony', 'Trebonius'],
      originalText:
        '"Trebonius held my cloak outside the bronze doors over a dull provincial levy, so I heard nothing until screaming echoed beneath the marble colonnade."',
    },
    {
      id: 'a4',
      npcId: 'antony',
      timeIndex: 3,
      summary: 'Sealed pouch beneath his mantle',
      location: 'Portico Cloister',
      present: ['Antony'],
      originalText:
        '"Antony grips a wax-sealed dispatch pouch hidden beneath his consular mantle, refusing to display its contents while his composure holds firm."',
      locked: true,
      unlockHint:
        'His composure remains too steady to reveal what rests beneath his mantle. Force another witness to blame him directly.',
    },
    {
      id: 'f1',
      npcId: 'faberius',
      timeIndex: 0,
      summary: 'Locked Caesar’s signet inside study',
      location: 'Caesar’s Study',
      present: ['Faberius', 'Calpurnia’s Steward'],
      originalText:
        '"After evening dispatches I locked Caesar’s wax signet ring inside his cedar strongbox and handed the iron key to Calpurnia’s steward before supper."',
    },
    {
      id: 'f2',
      npcId: 'faberius',
      timeIndex: 1,
      summary: 'Saw armed cloaks gather at dawn',
      location: 'Cloister Arcade',
      present: ['Faberius', 'Six Senators'],
      originalText:
        '"Rain soaked the cloister before dawn when I noticed six senators whispering beside Brutus’s garden gate, their bronze cloak clasps glinting beneath dark wool."',
    },
    {
      id: 'f3',
      npcId: 'faberius',
      timeIndex: 2,
      summary: 'Filed every petition in routine order',
      location: 'Steps of Pompey’s Curia',
      present: ['Faberius', 'Petitioners'],
      originalText:
        '"On the Curia steps I gathered routine provincial rolls from petitioners, yet no crimson-sealed warning scroll ever passed through my clerks’ leather satchels."',
    },
    {
      id: 'f4',
      npcId: 'faberius',
      timeIndex: 3,
      summary: 'Left Caesar’s will untouched by law',
      location: 'Vestal Vaults',
      present: ['Faberius', 'Vestal Custodians'],
      originalText:
        '"Following the uproar I left Caesar’s sealed testament undisturbed with the Vestal custodians and never issued his private ledgers to any consular courier."',
    },
  ],
  evidences: [
    {
      id: 'ev-scroll',
      title: 'The Unread Scroll',
      shortLabel: 'Praetor’s thumbprint pressed in fresh crimson wax',
      artKey: 'ides_ev_scroll',
      detail:
        'Artemidorus’s folded warning list naming the conspirators. Its warm crimson seal bears the clear thumbprint of the Praetor Urbanus’s iron ring.',
    },
    {
      id: 'ev-will',
      title: 'Caesar’s Sealed Will',
      shortLabel: 'Consular counter-seal stamped before noon',
      artKey: 'ides_ev_will',
      detail:
        'The Vestal receipt ledger records Caesar’s testament and private acta inspected at the fifth hour, stamped with both Caesar’s cedar-box signet and a fresh consular counter-seal.',
    },
    {
      id: 'ev-clasp',
      title: 'The Bloodied Toga Clasp',
      shortLabel: 'Praetorian bronze fibula wedged under the portico door',
      artKey: 'ides_ev_clasp',
      detail:
        'A snapped bronze magistrate’s fibula engraved with a nocturnal owl—identical to clasps worn at Brutus’s courtyard—wedged tightly beneath the outer Curia bronze door.',
    },
  ],
  contradictions: [
    {
      id: 'r1-brutus-scroll',
      pair: ['b3', 'ev-scroll'],
      speakerNpcId: 'brutus',
      revisedSlipId: 'b3',
      action: 'COUNTER_ACCUSE',
      accuseNpcId: 'antony',
      newSummary: 'Brushed scroll; blames Faberius & Antony',
      newText:
        '"My ring brushed that roll only as I steadied the crowd—Faberius swept it into his satchel, while Consul Antony stood idle outside the doors letting chaos swallow the steps!"',
      fallbackDialogue:
        'Brutus stiffens, jaw tight. "My ring grazed that parchment when the crowd surged! Secretary Faberius pocketed the roll—and ask Consul Antony why he lingered outside the portico watching the crush!"',
      crackDelta: 30,
      unlockFacts: ['b_scapegoat'],
      note: 'Brutus admits touching the warning scroll, blames Faberius for pocketing it, and turns suspicion onto Mark Antony.',
    },
    {
      id: 'r2-faberius-scroll',
      pair: ['f3', 'b3'],
      requiresRules: ['r1-brutus-scroll'],
      speakerNpcId: 'faberius',
      revisedSlipId: 'f3',
      action: 'COUNTER_ACCUSE',
      accuseNpcId: 'brutus',
      newSummary: 'Brutus forced the warning scroll into my bag',
      newText:
        '"Do not blame a clerk! Brutus gripped my sleeve beside the litter, pushed Artemidorus’s red-sealed scroll into my satchel himself, and hissed that it must wait until the vote!"',
      fallbackDialogue:
        'Faberius pales and points sharply at Brutus. "Liar! You seized my arm by the litter, shoved that crimson-sealed warning straight into my bag, and ordered me to keep quiet until the Senate rose!"',
      crackDelta: 22,
      unlockFacts: ['b_truth'],
      note: 'Faberius counter-accuses Brutus: the Praetor personally shoved Artemidorus’s warning into the secretary’s satchel.',
    },
    {
      id: 'r3-brutus-clasp',
      pair: ['b2', 'ev-clasp'],
      speakerNpcId: 'brutus',
      revisedSlipId: 'b2',
      action: 'REVISE_ALIBI',
      newSummary: 'Admits midnight caucus at his atrium',
      newText:
        '"That snapped owl fibula belongs to Cassius’s cloak... yes, six senators entered my courtyard after midnight to rehearse the assembly and test the portico latch."',
      fallbackDialogue:
        'Brutus stares at the broken bronze clasp, color draining from his brow. "Cassius wore that owl fibula at midnight in my rain-soaked atrium... we rehearsed every step before dawn."',
      crackDelta: 28,
      unlockFacts: ['a_truth'],
      note: 'The bloodied toga clasp links Brutus’s midnight courtyard caucus directly to the Curia ambush.',
      bluff: {
        breakGuardMax: 45,
        breakCrackMin: 40,
        newSummary: 'Claims owl clasps are common magistrate wear',
        newText:
          '"Half the urban praetors buy bronze owl clasps from the same silversmith on the Via Sacra. Finding a broken fastener near a crowded doorway proves nothing about my atrium."',
        fallbackDialogue:
          'Brutus steadies his voice smoothly. "Half the urban praetors buy bronze owl clasps from the same silversmith on the Via Sacra. A snapped pin near a crowded door proves nothing about my house."',
        crackDelta: 15,
        guardDrop: 10,
        note: 'Brutus dismisses the bronze fibula as common magistrate wear, his expression unruffled.',
      },
    },
    {
      id: 'r4-brutus-faberius2',
      pair: ['b2', 'f2'],
      speakerNpcId: 'brutus',
      revisedSlipId: 'b2',
      action: 'REVISE_ALIBI',
      newSummary: 'Concedes six senators met by his gate',
      newText:
        '"If Faberius saw cloaked silhouettes beside my garden gate before sunrise, so be it—six senators met beneath my portico to swear an oath for the Republic."',
      fallbackDialogue:
        'Brutus exhales sharply. "So the secretary spied on my garden gate in the rain. Yes—six senators gathered before dawn to swear our oath before entering Pompey’s hall."',
      crackDelta: 25,
      unlockFacts: ['a_truth'],
      note: 'Faberius’s dawn sighting forces Brutus to admit the pre-dawn conspirators’ oath at his gate.',
    },
    {
      id: 'r5-brutus-will',
      pair: ['b4', 'ev-will'],
      speakerNpcId: 'brutus',
      revisedSlipId: 'b4',
      action: 'REVISE_ALIBI',
      newSummary: 'Sent watchers toward the Vestal archive',
      newText:
        '"I climbed toward the Capitol myself, yet I sent two freedmen to watch the Vestal steps lest Antony seize Caesar’s testament and inflame the legions."',
      fallbackDialogue:
        'Brutus clenches his jaw. "I walked to the Capitol bare-handed, yes—but I did send freedmen to monitor the Vestal steps before Antony could twist Caesar’s will against us!"',
      crackDelta: 24,
      unlockFacts: ['a_truth'],
      note: 'Brutus concedes the conspirators planned post-assassination moves around Caesar’s archive.',
      bluff: {
        breakGuardMax: 45,
        breakCrackMin: 40,
        newSummary: 'Insists the Vestal stamp concerns only consuls',
        newText:
          '"An extra wax counter-seal on a Vestal receipt points straight to a sitting consul, not a praetor marching up the Capitoline hill in full view of the Forum."',
        fallbackDialogue:
          'Brutus lifts his chin calmly. "An extra wax counter-seal on a Vestal receipt points straight to a sitting consul, not a praetor marching up the Capitoline hill in full view of Rome."',
        crackDelta: 15,
        guardDrop: 10,
        note: 'Brutus smoothly deflects the Vestal receipt toward consular clerks without yielding ground.',
      },
    },
    {
      id: 'r6-antony-clasp',
      pair: ['a3', 'ev-clasp'],
      speakerNpcId: 'antony',
      revisedSlipId: 'a3',
      action: 'REVISE_ALIBI',
      newSummary: 'Saw the jammed latch yet stayed outside',
      newText:
        '"I spotted that bronze clasp jammed beneath the bronze leaf while Trebonius talked—I knew steel was waiting inside, so I chose to stay outside alive."',
      fallbackDialogue:
        'Antony’s laugh dies in his throat. "Fine—I saw that snapped bronze fibula wedged under the door while Trebonius prattled. I smelled an ambush and refused to walk unarmed into twenty daggers!"',
      crackDelta: 28,
      unlockFacts: ['c_truth'],
      note: 'Antony admits spotting the jammed portico door and choosing to linger outside during the killing.',
      bluff: {
        breakGuardMax: 45,
        breakCrackMin: 45,
        newSummary: 'Claims panic tore clasps during the stampede',
        newText:
          '"Two hundred panicked senators bolted through those bronze leaves screaming for their lives! A trampled bronze clasp under a door sill proves chaos, not foreknowledge."',
        fallbackDialogue:
          'Antony scoffs lightly. "Two hundred panicked senators bolted through those bronze leaves screaming for their lives! A trampled clasp under the threshold proves chaos, not foreknowledge."',
        crackDelta: 15,
        guardDrop: 10,
        note: 'Antony waves off the jammed clasp as debris from fleeing senators, keeping his poise.',
      },
    },
    {
      id: 'r7-antony-secret',
      pair: ['a2', 'a4'],
      speakerNpcId: 'antony',
      revisedSlipId: 'a2',
      action: 'COUNTER_ACCUSE',
      accuseNpcId: 'brutus',
      newSummary: 'Awake before dawn reading the warning slate',
      newText:
        '"I was not asleep behind barred shutters—Cassius’s dawn cipher reached my porch before first light, and Brutus’s faction knew I would not die beside Caesar!"',
      fallbackDialogue:
        'Antony snarls, tossing the wax slate onto the table. "I never slept! That dawn cipher woke my household before sunrise—Brutus and his smug plotters wanted me spared outside the doors!"',
      crackDelta: 30,
      unlockFacts: ['c_truth'],
      note: 'Antony’s own dawn cipher shatters his sleep alibi and exposes foreknowledge of the portico trap.',
    },
    {
      id: 'r8-faberius-will',
      pair: ['f4', 'ev-will'],
      speakerNpcId: 'faberius',
      revisedSlipId: 'f4',
      action: 'COUNTER_ACCUSE',
      accuseNpcId: 'antony',
      newSummary: 'Delivered Caesar’s ledger to Antony before noon',
      newText:
        '"The Vestal receipt leaves me no shelter... Consul Antony’s couriers arrived before the fifth hour, and I surrendered Caesar’s private ledgers under his consular seal."',
      fallbackDialogue:
        'Faberius slumps forward, voice shaking. "The Vestal timestamp betrays me! Consul Antony’s riders came knocking before noon—I handed over Caesar’s private ledgers and stamped his counter-seal!"',
      crackDelta: 32,
      unlockFacts: ['d_truth'],
      note: 'Faberius confesses delivering Caesar’s private ledgers to Antony’s couriers before noon.',
    },
    {
      id: 'r9-faberius-signet',
      pair: ['f1', 'ev-will'],
      speakerNpcId: 'faberius',
      revisedSlipId: 'f1',
      action: 'REVISE_ALIBI',
      newSummary: 'Kept Caesar’s signet key past supper',
      newText:
        '"I never gave the cedar strongbox key to Calpurnia’s steward—I kept Caesar’s signet ring in my own belt and stamped the midday Vestal receipt myself."',
      fallbackDialogue:
        'Faberius wipes sweat from his brow. "You caught the second wax impression... I kept the cedar strongbox key overnight and pressed Caesar’s signet beside the consular seal at noon."',
      crackDelta: 26,
      unlockFacts: ['d_truth'],
      note: 'Caesar’s cedar-box signet impression proves Faberius kept the key to seal the midday transfer.',
    },
  ],
  facts: [
    {
      id: 'A',
      question: 'Was the killing in Pompey’s Curia a spontaneous quarrel or a rehearsed conspiracy?',
      initialVersionIds: ['a_official'],
      versions: [
        {
          id: 'a_official',
          text: 'A sudden senatorial outcry erupted after Caesar ignored the tribunes’ petition.',
          isTruth: false,
          isOfficial: true,
        },
        {
          id: 'a_truth',
          text: 'Brutus and five senators rehearsed the ambush at his atrium past midnight.',
          isTruth: true,
        },
      ],
      history: [
        { book: 'Plutarch', versionId: 'a_truth', note: 'Records secret meetings among Brutus, Cassius, and the conspirators prior to the Ides.' },
        { book: 'Nicolaus of Damascus', versionId: 'a_truth', note: 'Details coordinated sentries and signals arranged before the Senate convened.' },
        { book: 'Official Senate Edict', versionId: 'a_official', note: 'The March 17 amnesty decree framed the turmoil as a sudden civic crisis.' },
      ],
    },
    {
      id: 'B',
      question: 'Who stopped Artemidorus’s warning scroll from reaching Caesar’s eyes?',
      initialVersionIds: ['b_official'],
      versions: [
        {
          id: 'b_official',
          text: 'Caesar waved the scroll aside unread amid the press of petitioners.',
          isTruth: false,
          isOfficial: true,
        },
        {
          id: 'b_scapegoat',
          text: 'Secretary Faberius negligently buried the scroll among routine provincial rolls.',
          isTruth: false,
          scapegoat: true,
        },
        {
          id: 'b_truth',
          text: 'Brutus intercepted the scroll beside the litter and forced it into Faberius’s satchel.',
          isTruth: true,
        },
      ],
      history: [
        { book: 'Plutarch', versionId: 'b_official', note: 'Writes that the crowd’s jostling kept Caesar from unrolling Artemidorus’s scroll.' },
        { book: 'Suetonius', versionId: 'other', note: 'Notes unread petitions remained clutched in Caesar’s left hand when he fell.' },
        { book: 'Appian', versionId: null, note: 'Does not assign a single culprit to the intercepted warning.' },
      ],
    },
    {
      id: 'C',
      question: 'Why did Consul Mark Antony remain outside Pompey’s portico doors?',
      initialVersionIds: ['c_official'],
      versions: [
        {
          id: 'c_official',
          text: 'Trebonius innocently delayed Antony outside over routine provincial business.',
          isTruth: false,
          isOfficial: true,
        },
        {
          id: 'c_truth',
          text: 'Warned before dawn by a cipher slate, Antony lingered outside until the ambush ended.',
          isTruth: true,
        },
      ],
      history: [
        { book: 'Plutarch', versionId: 'c_official', note: 'Credits Trebonius with drawing Antony into protracted conversation at the entrance.' },
        { book: 'Appian', versionId: 'c_truth', note: 'Notes rumors and senatorial debate over whether Antony had prior hints of danger.' },
        { book: 'Nicolaus of Damascus', versionId: 'c_official', note: 'Emphasizes the conspirators’ fear of Antony’s physical strength inside the hall.' },
      ],
    },
    {
      id: 'D',
      question: 'Who moved Caesar’s private signet ledger and sealed testament before dusk?',
      initialVersionIds: ['d_official'],
      versions: [
        {
          id: 'd_official',
          text: 'The Vestal Virgins kept Caesar’s will and papers untouched under sacred law.',
          isTruth: false,
          isOfficial: true,
        },
        {
          id: 'd_truth',
          text: 'Faberius kept Caesar’s signet key and delivered the private ledgers to Antony’s couriers.',
          isTruth: true,
        },
      ],
      history: [
        { book: 'Suetonius', versionId: 'd_official', note: 'Records Caesar’s testament held in custody by the chief Vestal until its public reading.' },
        { book: 'Appian', versionId: 'd_truth', note: 'Reports Antony rapidly securing Caesar’s memoranda and funds with Faberius’s cooperation.' },
        { book: 'Cicero (Att. XIV.18)', versionId: 'd_truth', note: 'Repeatedly accuses Antony of altering Caesar’s acta through Secretary Faberius.' },
      ],
    },
  ],
  endings: {
    truth: {
      stamp: 'VERITAS\nSEALED',
      grade: 'Rank S · Iron Quill',
      gradeCode: 'S',
      title: 'The Secret Roll of the Ides',
      body: 'You ink every inconvenient truth into the Senate’s hidden register: the midnight caucus in Brutus’s atrium, the intercepted warning scroll, Antony’s dawn foreknowledge outside the doors, and Faberius’s midday surrender of Caesar’s signet ledger.',
      aftermath:
        'Two days later the Senate votes amnesty in public, yet your crimson-sealed copy survives inside the Tabularium vaults—explaining why Rome erupted into civil war before the month was out.',
      artKey: 'ides_end_truth',
    },
    curved: {
      stamp: 'CURIA\nAMNESTY',
      grade: 'Rank A · Diplomatic Quill',
      gradeCode: 'A',
      title: 'History Belongs to the Seal',
      body: 'You uncovered the conspiracy’s bones, yet when lifting the quill you inscribed the tactful consular version: a sudden senatorial uproar, a delayed consul, and untouched sacred archives. Mark Antony nods once as the crimson wax cools.',
      aftermath:
        'Your name rises swiftly in the Senate clerkship, while the unread scroll and bloodied clasp vanish from the evidence chest before morning. History remembers only what power permits.',
      artKey: 'ides_end_curved',
    },
    scapegoat: {
      stamp: 'CLERK\nCONDEMNED',
      grade: 'Rank B · Scapegoat Docket',
      gradeCode: 'B',
      title: 'One Secretary Bears the Fall',
      body: 'You accepted Brutus’s swift revision and pinned the vanished warning on Gaius Faberius. Both patrician factions leave the chamber untouched while the trembling secretary is led down the marble steps in chains.',
      aftermath:
        'At the door Faberius glances back through the rain: "A humble clerk can hide a parchment, Archivist—but could a clerk jam the Curia doors and silence a Consul?"',
      artKey: 'ides_end_scapegoat',
    },
    sealed: {
      stamp: 'DOSSIER\nSEALED',
      grade: 'Rank C · Unresolved Riddle',
      gradeCode: 'C',
      title: 'Ash on the Senate Floor',
      body: 'All ten wax tapers have guttered out, leaving only official platitudes and unanswered margins. The Acta Senatus records little more than twenty-three wounds and a sudden tempest over Rome.',
      aftermath:
        'Counsel for a fresh vigil: test Marcus Brutus’s Third Hour deposition against The Unread Scroll first, and watch whose composure cracks next.',
      artKey: 'ides_end_sealed',
    },
    partial: {
      stamp: 'HALF\nCHRONICLE',
      grade: 'Rank B · Partial Record',
      gradeCode: 'B',
      title: 'Fragments in the Rain',
      body: 'You cracked part of the conspiracy before dawn, yet key doors remained barred behind senatorial composure. The docket closes with half-truths stitched alongside official excuses.',
      aftermath:
        'Counsel for a fresh vigil: counter-accusations shatter an ally’s composure and force sealed pouches into the light.',
      artKey: 'ides_end_partial',
    },
  },
};
