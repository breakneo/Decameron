import type { CaseDefinition } from '../types';

/**
 * Night 4 · Trials of State · Tier 1 (Novice Scribe)
 * The Pazzi Conspiracy (1478 · Florence)
 *
 * Historical Sources:
 * - Angelo Poliziano, Pactianae Coniurationis Commentarium (1478)
 * - Niccolò Machiavelli, Florentine Histories (Istorie Fiorentine, Book VIII)
 * - Montesecco's 1478 Confession (May 1478 Bargello Deposition)
 * - Medici Archive Letters (Mediceo avanti il Principato, 1478)
 */
export const PAZZI_CONSPIRACY_CASE: CaseDefinition = {
  id: 'pazzi-conspiracy',
  title: 'The Pazzi Conspiracy',
  subtitle: 'Steel Beneath the Dome of Santa Maria del Fiore',
  eraLine: '1478 · Florence · High Mass of April 26',
  locationLine: 'Cathedral of Santa Maria del Fiore & Palazzo Vecchio',
  chroniclerRole: 'Chancery Notary of the Florentine Signoria',
  mission:
    'Uncover four disputed truths behind the High Mass ambush in Florence’s cathedral before sealing the Signoria Tribunal Roll.',
  briefingSummary:
    'On Sunday morning, April 26, 1478, as the Sanctus bell rang for the Elevation of the Host inside Florence’s Duomo, blades struck down Giuliano de’ Medici while wounded Lorenzo escaped behind the bronze doors of the New Sacristy. Three witnesses now face the Signoria in the rain: papal captain Giovan Battista da Montesecco, conspirator priest Stefano da Bagnone, and Sacristy Deacon Lorenzo—each hiding his hand behind three seized relics.',
  verdictLead:
    'The Florentine Signoria will publish only the findings you seal with crimson wax tonight. Record only facts proven during examination; unproven doubts must follow the initial civic notice or stand unresolved.',
  chronicleTitle: 'Atti della Signoria · Congiura de’ Pazzi',
  backdropKey: 'pazzi_cover',
  openingShots: [
    {
      artKey: 'pazzi_open_1',
      caption: 'Florence, April 26, 1478. Storm rain lashes Brunelleschi’s red dome above the Arno.',
    },
    {
      artKey: 'pazzi_open_2',
      caption: 'At the chime of the Elevation bell, daggers flash beside the altar and bronze doors slam shut.',
    },
    {
      artKey: 'pazzi_open_3',
      caption: 'Soldier, priest, and cathedral deacon swear clean hands. Light the wax tapers, Chronicler.',
    },
  ],
  bgmTheme: 'state-tribunal',
  weatherTheme: 'rain',
  difficultyTier: 1,
  category: 'state',
  eraYear: 1478,
  historicalIntro:
    'Backed by rival bankers of the Pazzi family, Archbishop Francesco Salviati of Pisa, and Count Girolamo Riario in Rome, conspirators struck Lorenzo and Giuliano de’ Medici during High Mass in Florence’s cathedral on April 26, 1478. Giuliano died of nineteen wounds, yet Lorenzo survived behind the New Sacristy’s bronze doors, triggering swift civic reprisals and a bitter diplomatic war between Florence and Pope Sixtus IV.',
  historicalRecords: [
    {
      id: 'rec-poliziano',
      bookTitle: 'Pactianae Coniurationis Commentarium',
      authorEra: 'Angelo Poliziano · 1478',
      stanceLabel: 'Eyewitness Inside the New Sacristy',
      excerpt:
        '“At the Elevation of the Host, blades struck Giuliano by the choir while two priests lunged at Lorenzo; I helped heave the heavy bronze sacristy doors shut against their chase.”',
      modernNote:
        'Humanist poet Angelo Poliziano stood inches from Lorenzo de’ Medici during the ambush and published the earliest vivid Latin chronicle within months.',
    },
    {
      id: 'rec-machiavelli',
      bookTitle: 'Florentine Histories (Book VIII)',
      authorEra: 'Niccolò Machiavelli · 1525',
      stanceLabel: 'Statecraft & Conspiratorial Failure',
      excerpt:
        '“Because Montesecco shrank from adding sacrilege to murder inside the cathedral, two inexperienced priests took his charge—and their clumsy nerves saved Lorenzo’s life.”',
      modernNote:
        'Machiavelli analyzed the midnight switch from mercenary captain to clerical assassins as the fatal turning point of the entire Pazzi coup.',
    },
    {
      id: 'rec-montesecco',
      bookTitle: 'Montesecco’s 1478 Confession',
      authorEra: 'Giovan Battista da Montesecco · May 1478',
      stanceLabel: 'Sworn Bargello Deposition',
      excerpt:
        '“I told Archbishop Salviati and the Pazzi that I would strike in a banquet hall, never before the consecrated Host; so Stefano da Bagnone and Antonio Maffei took my dagger at midnight.”',
      modernNote:
        'Published by the Florentine Signoria in August 1478, Montesecco’s confession implicated Count Riario, Archbishop Salviati, and papal tacit consent in Rome.',
    },
    {
      id: 'rec-medici',
      bookTitle: 'Medici Archive Letters',
      authorEra: 'Mediceo avanti il Principato · April–May 1478',
      stanceLabel: 'Seized Dispatches & Civic Circulars',
      excerpt:
        '“Couriers seized sealed letters from Pisa and Rome directing hired lances to move on the Palazzo Vecchio the instant the Duomo bells signaled tumult.”',
      modernNote:
        'Florentine chancery dispatches preserved in the Medici archives trace the coordinated military threat outside the city gates alongside the cathedral ambush.',
    },
  ],
  glossary: [
    { term: 'Il Duomo', meaning: 'Cathedral of Santa Maria del Fiore, crowned by Brunelleschi’s dome at the heart of Florence.' },
    { term: 'Elevation of the Host', meaning: 'Solemn moment during High Mass when the priest lifts the consecrated bread as the Sanctus bell rings.' },
    { term: 'Signoria', meaning: 'Supreme governing council of the Republic of Florence seated inside the fortified Palazzo Vecchio.' },
    { term: 'Condottiero', meaning: 'Contracted Italian mercenary captain commanding armored lances for popes, princes, or republics.' },
    { term: 'New Sacristy', meaning: 'North vestry chamber beside the Duomo choir guarded by Luca della Robbia’s massive bronze doors.' },
    { term: 'Bargello', meaning: 'Fortified palace of Florence’s chief magistrate where state prisoners were interrogated.' },
  ],
  candles: 10,
  timeSlots: [
    { label: 'Villa Banquet', clock: 'April 25, Dusk', caption: 'Fiesole Villa of the Pazzi', artKey: 'pazzi_slot_0' },
    { label: 'Midnight Change', clock: 'April 26, 01:00', caption: 'Pazzi Palace Courtyard', artKey: 'pazzi_slot_1' },
    { label: 'High Mass', clock: 'April 26, 10:00', caption: 'Altar of the Duomo', artKey: 'pazzi_slot_2' },
    { label: 'Bronze Doors', clock: 'April 26, 11:00', caption: 'New Sacristy & Palazzo', artKey: 'pazzi_slot_3' },
  ],
  npcs: [
    {
      id: 'bagnone',
      name: 'Stefano da Bagnone',
      title: 'Apostolic Scribe & Conspirator Priest',
      shortDesc: 'Tight-lipped chancery priest in Jacopo de’ Pazzi’s household, dragged from Badia sanctuary.',
      historical: true,
      portraitKey: 'pazzi_npc_bagnone',
      initialCrack: 15,
      initialGuard: 60,
      secretMotive: 'Concealing that he took Montesecco’s dagger duty at midnight and marked the Elevation Bell Schedule in red ink.',
      confessText:
        'Bagnone sinks to his knees, ink-stained fingers trembling over his cassock. "Lord have mercy! When Captain Montesecco refused to spill blood before the Host at midnight, Antonio Maffei and I took his dagger—and I marked the second Elevation chime in red ink myself!"',
      confessFacts: ['a_truth'],
      missLine:
        '"Those two folios show no contradiction, Notary. Do not stain an apostolic scribe with faction malice."',
    },
    {
      id: 'montesecco',
      name: 'Giovan Battista da Montesecco',
      title: 'Papal Condottiero Captain',
      shortDesc: 'Disciplined mercenary captain of Count Riario who drew the line at bloodshed before the Host.',
      historical: true,
      portraitKey: 'pazzi_npc_montesecco',
      initialCrack: 20,
      initialGuard: 60,
      secretMotive: 'Hiding the sealed Roman campaign dispatch proving Riario and Salviati stationed his lances at Florence’s gates.',
      secretSlipId: 'm4',
      secretUnlockSummary: 'Produces Count Riario’s Roman dispatch',
      secretUnlockText:
        '"If a priest tries to pin this botched sacrilege on a soldier, read this sealed dispatch from Rome ordering my papal lances to hold the gates while Salviati seized the Palazzo!"',
      secretUnlockFacts: [],
      confessText:
        'Montesecco squares his scarred shoulders with grim dignity. "A soldier owns his contract, Notary. I refused to strike before the consecrated Host, yet I held papal lances near Florence’s gates under Count Riario and Archbishop Salviati’s sealed order to seize the Signoria on the cathedral chime!"',
      confessFacts: ['c_truth'],
      missLine:
        '"Those two papers do not cross swords, Notary. Bring firmer Florentine proof if you would question a captain."',
    },
    {
      id: 'deacon',
      name: 'Sacristy Deacon Lorenzo',
      title: 'Cathedral Sacristy Deacon',
      shortDesc: 'Earnest young Duomo deacon tending the Sanctus bell cues and the New Sacristy bronze doors.',
      historical: true,
      portraitKey: 'pazzi_npc_deacon',
      initialCrack: 20,
      initialGuard: 45,
      secretMotive: 'Hiding that Salviati’s clerk paid him ten florins to leave the north sacristy bolt loose before he panicked and saved Lorenzo.',
      confessText:
        'Deacon Lorenzo hides his face in his sleeves, sobbing. "Forgive me, Notary! Salviati’s clerk pressed ten florins into my palm last evening to leave the north sacristy latch loose—I never dreamed they would butcher Giuliano at the altar, so I threw my weight against the bronze doors to save Lorenzo!"',
      confessFacts: ['d_truth'],
      missLine:
        '"I swear by the altar cloth, Notary, those two accounts match completely. My hands shook only to save Lord Lorenzo."',
    },
  ],
  relatedFigures: [
    {
      id: 'lorenzo_medici',
      name: 'Lorenzo de’ Medici',
      title: 'Lord of Florence',
      relationTag: 'Wounded Survivor',
      portraitKey: 'pazzi_rel_lorenzo',
      bio: 'Slashed across the shoulder beside the Duomo altar, vaulted the choir rail, and survived inside the New Sacristy.',
    },
    {
      id: 'giuliano_medici',
      name: 'Giuliano de’ Medici',
      title: 'Co-Ruler of Florence',
      relationTag: 'Slain at the Altar',
      portraitKey: 'pazzi_rel_giuliano',
      bio: 'Coaxed to High Mass despite a bruised leg and cut down beneath nineteen dagger blows during the Elevation.',
    },
    {
      id: 'salviati',
      name: 'Archbishop Francesco Salviati',
      title: 'Archbishop of Pisa',
      relationTag: 'Palazzo Assault Leader',
      portraitKey: 'pazzi_rel_salviati',
      bio: 'Led armed retainers into the Palazzo Vecchio during Mass to seize the Signoria, only to be trapped and hanged.',
    },
    {
      id: 'poliziano',
      name: 'Angelo Poliziano',
      title: 'Medici Humanist',
      relationTag: 'Sacristy Eyewitness',
      portraitKey: 'pazzi_rel_poliziano',
      bio: 'Poet and scholar who barred the heavy bronze sacristy doors beside Lorenzo and chronicled the conspiracy.',
    },
  ],
  slips: [
    {
      id: 's1',
      npcId: 'bagnone',
      timeIndex: 0,
      summary: 'Drafted harmless letters at Fiesole villa',
      location: 'Fiesole Villa of the Pazzi',
      present: ['Bagnone', 'Jacopo de’ Pazzi'],
      originalText:
        '"At dusk in the Fiesole villa I copied ordinary banking letters for Master Jacopo and overheard no whispered plans against the Medici brothers."',
    },
    {
      id: 's2',
      npcId: 'bagnone',
      timeIndex: 1,
      summary: 'Slept peacefully inside his abbey cell',
      location: 'Badia Abbey Cell',
      present: ['Bagnone'],
      originalText:
        '"Past midnight I knelt at prayer inside my locked Badia abbey cell and never accepted any dagger assignment inside the Pazzi courtyard."',
    },
    {
      id: 's3',
      npcId: 'bagnone',
      timeIndex: 2,
      summary: 'Never touched the cathedral bell schedule',
      location: 'High Altar of the Duomo',
      present: ['Bagnone', 'Deacon Lorenzo'],
      originalText:
        '"During High Mass I stood quietly near the choir screen praying my office and never marked the cathedral’s Elevation bell schedule in ink."',
    },
    {
      id: 's4',
      npcId: 'bagnone',
      timeIndex: 3,
      summary: 'Knew nothing of any Palazzo assault',
      location: 'Badia Sanctuary',
      present: ['Bagnone'],
      originalText:
        '"When panic swept the nave I fled straight to abbey sanctuary, knowing nothing of Archbishop Salviati or any armed assault on the Palazzo."',
    },
    {
      id: 'm1',
      npcId: 'montesecco',
      timeIndex: 0,
      summary: 'Dined only as a polite visiting captain',
      location: 'Fiesole Villa of the Pazzi',
      present: ['Montesecco', 'Salviati', 'Pazzi'],
      originalText:
        '"At the Fiesole banquet I broke bread politely as a visiting condottiero and spoke only of Romagna roads with Archbishop Salviati."',
    },
    {
      id: 'm2',
      npcId: 'montesecco',
      timeIndex: 1,
      summary: 'Sent his papal horsemen back to Imola',
      location: 'Pazzi Palace Courtyard',
      present: ['Montesecco'],
      originalText:
        '"Once they shifted their plot inside a consecrated church at midnight, I washed my hands clean and sent my papal horsemen back toward Imola."',
    },
    {
      id: 'm3',
      npcId: 'montesecco',
      timeIndex: 2,
      summary: 'Waited idly at his inn during Mass',
      location: 'Inn by Porta alla Croce',
      present: ['Montesecco'],
      originalText:
        '"Throughout Sunday High Mass I sat quietly mending my stirrup leather at my inn without waiting for any bronze chime from the Duomo."',
    },
    {
      id: 'm4',
      npcId: 'montesecco',
      timeIndex: 3,
      summary: 'Sealed Roman dispatch in his saddlebag',
      location: 'Bargello Guardroom',
      present: ['Montesecco'],
      originalText:
        '"Montesecco guards a wax-sealed Roman dispatch tucked inside his saddlebag, refusing to surrender its orders while his soldier’s composure holds."',
      locked: true,
      unlockHint:
        'His veteran composure stays too steady to surrender that Roman dispatch. Force another witness to turn blame onto him.',
    },
    {
      id: 'd1',
      npcId: 'deacon',
      timeIndex: 0,
      summary: 'Took no coin from Salviati’s clerk',
      location: 'Duomo Cloister',
      present: ['Deacon Lorenzo'],
      originalText:
        '"On Saturday evening I polished the altar silver alone in the cloister and accepted neither florins nor secret errands from Archbishop Salviati’s clerk."',
    },
    {
      id: 'd2',
      npcId: 'deacon',
      timeIndex: 1,
      summary: 'Saw two priests pace the midnight choir',
      location: 'Duomo Choir Screen',
      present: ['Deacon Lorenzo', 'Bagnone', 'Maffei'],
      originalText:
        '"Past one in the morning two breathless priests slipped past the cloister lantern to measure the choir steps beside the Medici pew."',
    },
    {
      id: 'd3',
      npcId: 'deacon',
      timeIndex: 2,
      summary: 'Kept the bell cue sheet untouched',
      location: 'Duomo Bell Desk',
      present: ['Deacon Lorenzo', 'Choir Clerks'],
      originalText:
        '"My Elevation bell cue sheet stayed locked inside the oak choir desk all morning, untouched by any outsider’s quill before Mass began."',
    },
    {
      id: 'd4',
      npcId: 'deacon',
      timeIndex: 3,
      summary: 'Blames a worn bolt on sacristy door',
      location: 'New Sacristy Bronze Doors',
      present: ['Deacon Lorenzo', 'Poliziano', 'Lorenzo de’ Medici'],
      originalText:
        '"The north sacristy bronze door stood unlatched solely because an old iron spring snapped during Easter week—no hand of mine left it loose."',
    },
  ],
  evidences: [
    {
      id: 'ev-confession',
      title: 'Montesecco’s Signed Confession',
      shortLabel: 'Names Bagnone & Maffei taking the dagger at midnight',
      artKey: 'pazzi_ev_confession',
      detail:
        'A sworn parchment confession signed by Captain Montesecco in the Bargello, stating that when he refused sacrilege inside the Duomo at midnight, Stefano da Bagnone and Antonio Maffei volunteered to strike Lorenzo de’ Medici.',
    },
    {
      id: 'ev-bell',
      title: 'The Elevation Bell Schedule',
      shortLabel: 'Red chancery margin mark naming second chime & latch',
      artKey: 'pazzi_ev_bell',
      detail:
        'The cathedral liturgical cue sheet annotated in fresh red chancery ink matching Stefano da Bagnone’s hand, instructing assassins to strike on the second Elevation chime and keep the north sacristy latch clear.',
    },
    {
      id: 'ev-letter',
      title: 'Archbishop Salviati’s Waxed Letter',
      shortLabel: 'Orders Montesecco’s lances & notes 10 florins to sacristy',
      artKey: 'pazzi_ev_letter',
      detail:
        'A rain-spotted dispatch bearing Archbishop Salviati’s seal seized at the Palazzo Vecchio gates—ordering Montesecco’s lances to storm the Signoria on the Duomo chime, naming Bagnone as altar courier, and noting ten florins paid to the Duomo sacristy keeper.',
    },
  ],
  contradictions: [
    {
      id: 'r1-bagnone-bell',
      pair: ['s3', 'ev-bell'],
      speakerNpcId: 'bagnone',
      revisedSlipId: 's3',
      action: 'COUNTER_ACCUSE',
      accuseNpcId: 'montesecco',
      newSummary: 'Admits red ink; blames Deacon & Captain Montesecco',
      newText:
        '"My chancery quill touched that sheet only to steady the liturgy—Deacon Lorenzo rang the Elevation chime early himself, while Captain Montesecco set the whole cathedral signal with Salviati!"',
      fallbackDialogue:
        'Bagnone’s pale fingers jerk back from the red-inked sheet. "That margin mark was only a choir cue! Deacon Lorenzo rang the bell early on purpose—and ask Captain Montesecco who planned the cathedral timing!"',
      crackDelta: 30,
      unlockFacts: ['b_scapegoat'],
      note: 'Bagnone’s red chancery ink exposes him; he tries to pin the early bell on Deacon Lorenzo and turns blame onto Montesecco.',
    },
    {
      id: 'r2-deacon-bell',
      pair: ['d3', 's3'],
      requiresRules: ['r1-bagnone-bell'],
      speakerNpcId: 'deacon',
      revisedSlipId: 'd3',
      action: 'COUNTER_ACCUSE',
      accuseNpcId: 'bagnone',
      newSummary: 'Bagnone borrowed the quill and marked second chime',
      newText:
        '"Do not damn an innocent deacon! Father Bagnone himself pushed open my oak desk before dawn, inked the second Elevation chime in red, and hissed that I must not miss a beat!"',
      fallbackDialogue:
        'Deacon Lorenzo cries out, eyes wide with terror. "Falsehood, Father! You leaned across my choir desk before sunrise, marked the second chime in red ink yourself, and warned me to ring right on cue!"',
      crackDelta: 22,
      unlockFacts: ['b_truth'],
      note: 'Deacon Lorenzo shatters Bagnone’s slander: Bagnone personally inked the second Elevation chime as the assassins’ signal.',
    },
    {
      id: 'r3-bagnone-confession',
      pair: ['s2', 'ev-confession'],
      speakerNpcId: 'bagnone',
      revisedSlipId: 's2',
      action: 'REVISE_ALIBI',
      newSummary: 'Volunteered at midnight after Montesecco refused',
      newText:
        '"Montesecco’s Bargello ink condemns me... yes, when that mercenary shrank from blood before the Host at midnight, Antonio Maffei and I took his dagger inside the Pazzi courtyard."',
      fallbackDialogue:
        'Bagnone’s breath catches at Montesecco’s signature. "God forgive us... when the captain refused to strike inside a church at midnight, Maffei and I stepped forward in the courtyard to take his blade."',
      crackDelta: 28,
      unlockFacts: ['a_truth'],
      note: 'Montesecco’s signed Bargello confession breaks Bagnone’s abbey-cell alibi and proves the midnight switch to priests.',
      bluff: {
        breakGuardMax: 45,
        breakCrackMin: 40,
        newSummary: 'Dismisses dungeon confessions as coerced lies',
        newText:
          '"A mercenary locked inside the Bargello will sign any parchment the Signoria places under his thumb! One frightened captain’s ink cannot undo my abbey prayers."',
        fallbackDialogue:
          'Bagnone lifts his chin with brittle piety. "Any soldier held in the Bargello signs what his jailers dictate, Notary. A coerced confession cannot erase my midnight prayers."',
        crackDelta: 15,
        guardDrop: 10,
        note: 'Bagnone smoothly dismisses Montesecco’s Bargello confession as coerced testimony.',
      },
    },
    {
      id: 'r4-bagnone-deacon-midnight',
      pair: ['s2', 'd2'],
      speakerNpcId: 'bagnone',
      revisedSlipId: 's2',
      action: 'REVISE_ALIBI',
      newSummary: 'Admits pacing the Duomo choir past midnight',
      newText:
        '"If the deacon’s lantern caught us beside the choir rail at one in the morning, so be it—Maffei and I paced the Medici pew to rehearse our strike."',
      fallbackDialogue:
        'Bagnone glares coldly toward the young deacon. "So your lantern saw us past midnight... yes, Maffei and I paced the choir steps beside the Medici pew after taking Montesecco’s place."',
      crackDelta: 25,
      unlockFacts: ['a_truth'],
      note: 'Deacon Lorenzo’s midnight sighting corroborates that Bagnone and Maffei scouted the Medici pew after taking the dagger duty.',
    },
    {
      id: 'r5-bagnone-letter',
      pair: ['s4', 'ev-letter'],
      speakerNpcId: 'bagnone',
      revisedSlipId: 's4',
      action: 'REVISE_ALIBI',
      newSummary: 'Carried Salviati’s signal cues for Palazzo coup',
      newText:
        '"Archbishop Salviati’s wax names me plainly... I served as Jacopo de’ Pazzi’s altar courier so the cathedral outcry would loose Salviati’s retainers inside the Palazzo Vecchio."',
      fallbackDialogue:
        'Bagnone’s shoulders sag over the archiepiscopal seal. "Salviati wrote my name on that parchment... yes, our stroke at the altar was timed to trigger his seizure of the Palazzo Vecchio!"',
      crackDelta: 24,
      unlockFacts: ['a_truth'],
      note: 'Salviati’s waxed letter links Bagnone directly to the coordinated assault on Florence’s government.',
      bluff: {
        breakGuardMax: 45,
        breakCrackMin: 40,
        newSummary: 'Claims Salviati wrote names without his consent',
        newText:
          '"Great prelates scatter secretaries’ names across private letters every day without asking leave. Seeing my signature cited by Pisa’s Archbishop proves only clerical obedience, never treason."',
        fallbackDialogue:
          'Bagnone clasps his breviary calmly. "Archbishops cite humble household scribes in dispatches every week, Notary. Seeing my name under Salviati’s wax proves obedience, not bloodshed."',
        crackDelta: 15,
        guardDrop: 10,
        note: 'Bagnone calmly deflects Salviati’s waxed letter as routine clerical correspondence.',
      },
    },
    {
      id: 'r6-montesecco-letter',
      pair: ['m3', 'ev-letter'],
      speakerNpcId: 'montesecco',
      revisedSlipId: 'm3',
      action: 'REVISE_ALIBI',
      newSummary: 'Held armored lances poised for the Duomo bell',
      newText:
        '"Salviati’s wax leaves a soldier no shelter—I did not mend stirrups at an inn; I kept my armored lances saddled by the gate awaiting the Duomo chime to storm the Palazzo."',
      fallbackDialogue:
        'Montesecco’s stern gaze drops to Salviati’s wax seal. "No point lying against an archbishop’s seal. My lances stood saddled near the gate listening for the Duomo bells to march on the Signoria."',
      crackDelta: 28,
      unlockFacts: ['c_truth'],
      note: 'Salviati’s waxed letter proves Montesecco kept papal mercenaries ready at the gates for the cathedral signal.',
      bluff: {
        breakGuardMax: 45,
        breakCrackMin: 45,
        newSummary: 'Claims papal escorts merely guarded Salviati’s road',
        newText:
          '"A condottiero keeps armed lances saddled whenever a Roman prelate travels through restless Tuscan roads. Readiness at a city gate is military discipline, not an order to sack Florence."',
        fallbackDialogue:
          'Montesecco stands ramrod straight, voice level. "Armed escorts stay saddled whenever a prelate rides through Tuscany, Notary. Discipline at the city gate proves caution, not a coup."',
        crackDelta: 15,
        guardDrop: 10,
        note: 'Montesecco frames his saddled lances as routine military escort duty, holding his composure.',
      },
    },
    {
      id: 'r7-montesecco-secret',
      pair: ['m2', 'm4'],
      speakerNpcId: 'montesecco',
      revisedSlipId: 'm2',
      action: 'COUNTER_ACCUSE',
      accuseNpcId: 'bagnone',
      newSummary: 'Kept papal lances near Florence on Roman orders',
      newText:
        '"I never sent my horsemen back to Imola—Count Riario’s Roman dispatch ordered me to hold the Florentine gates while Father Bagnone and his fellow priest bungled the bloodwork inside the Duomo!"',
      fallbackDialogue:
        'Montesecco tosses the Roman dispatch across the table. "No, my riders never left for Imola! Count Riario ordered me to hold the gates—and if Father Bagnone had not lost his nerve at the altar, Florence would be ours!"',
      crackDelta: 30,
      unlockFacts: ['c_truth'],
      note: 'Montesecco’s own Roman dispatch shatters his Imola alibi and exposes Count Riario’s military backing.',
    },
    {
      id: 'r8-deacon-bell-latch',
      pair: ['d4', 'ev-bell'],
      speakerNpcId: 'deacon',
      revisedSlipId: 'd4',
      action: 'COUNTER_ACCUSE',
      accuseNpcId: 'montesecco',
      newSummary: 'Left latch loose; slammed door to save Lorenzo',
      newText:
        '"That iron spring never snapped! I left the north sacristy latch unbolted as ordered—yet when I saw blood pouring by the altar and feared Montesecco’s soldiers outside, I slammed the bronze doors to save Lorenzo!"',
      fallbackDialogue:
        'Deacon Lorenzo drops to his knees beside the desk. "The bolt was never broken! I left the north latch loose as instructed—but when Giuliano fell bleeding and I heard Montesecco’s riders coming, I barred the bronze doors to save Lord Lorenzo!"',
      crackDelta: 32,
      unlockFacts: ['d_truth'],
      note: 'The red-ink latch order forces Deacon Lorenzo to confess leaving the sacristy unbolted before saving Lorenzo in terror.',
    },
    {
      id: 'r9-deacon-coin',
      pair: ['d1', 'ev-letter'],
      speakerNpcId: 'deacon',
      revisedSlipId: 'd1',
      action: 'REVISE_ALIBI',
      newSummary: 'Took ten florins from Salviati’s clerk at dusk',
      newText:
        '"Salviati wrote those ten florins down in black and white... his clerk paid me on Saturday dusk to keep the north sacristy latch unbolted, swearing it was only for a private prelate’s exit."',
      fallbackDialogue:
        'Deacon Lorenzo goes pale at the postscript tally. "Ten florins... yes, Salviati’s clerk pressed gold into my sleeve on Saturday dusk! He swore the Archbishop only needed a quiet passage through the north sacristy!"',
      crackDelta: 26,
      unlockFacts: ['d_truth'],
      note: 'The ten-florin tally in Salviati’s letter proves Deacon Lorenzo was bribed the evening before High Mass.',
    },
  ],
  facts: [
    {
      id: 'A',
      question: 'Why did two priests strike Lorenzo de’ Medici inside the Duomo instead of a mercenary?',
      initialVersionIds: ['a_official'],
      versions: [
        {
          id: 'a_official',
          text: 'Two nervous clerics panicked beside the choir rail after a sudden dispute during Mass.',
          isTruth: false,
          isOfficial: true,
        },
        {
          id: 'a_truth',
          text: 'When Captain Montesecco refused sacrilege before the Host, Bagnone and Maffei took his blade at midnight.',
          isTruth: true,
        },
      ],
      history: [
        { book: 'Montesecco’s 1478 Confession', versionId: 'a_truth', note: 'Explicitly records his refusal to commit sacrilege and the midnight handover to two priests.' },
        { book: 'Niccolò Machiavelli (Florentine Histories)', versionId: 'a_truth', note: 'Credits the awkward clerical substitution with saving Lorenzo de’ Medici’s life.' },
        { book: 'Angelo Poliziano', versionId: 'a_truth', note: 'Names Stefano da Bagnone and Antonio Maffei lunging at Lorenzo beside the choir.' },
      ],
    },
    {
      id: 'B',
      question: 'How did the conspirators synchronize the ambush beside the high altar?',
      initialVersionIds: ['b_official'],
      versions: [
        {
          id: 'b_official',
          text: 'An accidental shout in the nave sparked chaotic, unplanned bloodshed during Sunday Mass.',
          isTruth: false,
          isOfficial: true,
        },
        {
          id: 'b_scapegoat',
          text: 'Sacristy Deacon Lorenzo deliberately rang the Elevation bell early to trap the Medici.',
          isTruth: false,
          scapegoat: true,
        },
        {
          id: 'b_truth',
          text: 'Bagnone inked the Elevation Bell Schedule so all daggers fell on the second bronze chime.',
          isTruth: true,
        },
      ],
      history: [
        { book: 'Angelo Poliziano', versionId: 'b_truth', note: 'Describes the exact strike occurring as the priest elevated the Host and heads bowed.' },
        { book: 'Niccolò Machiavelli', versionId: 'b_truth', note: 'Highlights the Elevation chime as the prearranged cue uniting the cathedral assassins.' },
        { book: 'Early Street Rumors', versionId: 'b_official', note: 'Initial panic in the nave left citizens unsure who had signaled the bloodshed.' },
      ],
    },
    {
      id: 'C',
      question: 'Was the Pazzi conspiracy a private Florentine feud or backed by Roman troops?',
      initialVersionIds: ['c_official'],
      versions: [
        {
          id: 'c_official',
          text: 'The attack was purely a private banking quarrel by the Pazzi family with no outside troops.',
          isTruth: false,
          isOfficial: true,
        },
        {
          id: 'c_truth',
          text: 'Archbishop Salviati and Count Riario stationed Montesecco’s papal lances to seize the Palazzo on cue.',
          isTruth: true,
        },
      ],
      history: [
        { book: 'Montesecco’s 1478 Confession', versionId: 'c_truth', note: 'Details conferences in Rome with Count Girolamo Riario and Pope Sixtus IV’s awareness of regime change.' },
        { book: 'Medici Archive Letters', versionId: 'c_truth', note: 'Document hostile troops massing along Tuscan borders in lockstep with April 26.' },
        { book: 'Papal Bull of Excommunication', versionId: 'c_official', note: 'Rome publicly denied authorizing bloodshed and condemned Florence for hanging Archbishop Salviati.' },
      ],
    },
    {
      id: 'D',
      question: 'Why was the north bronze door of the New Sacristy initially unlatched during High Mass?',
      initialVersionIds: ['d_official'],
      versions: [
        {
          id: 'd_official',
          text: 'A worn iron spring broke during Easter week, leaving the heavy bronze leaf loose by chance.',
          isTruth: false,
          isOfficial: true,
        },
        {
          id: 'd_truth',
          text: 'Deacon Lorenzo took ten florins to leave the latch loose, then slammed it shut in terror to save Lorenzo.',
          isTruth: true,
        },
      ],
      history: [
        { book: 'Angelo Poliziano', versionId: 'd_truth', note: 'Recounts frantically heaving the unbolted bronze doors closed just seconds ahead of pursuit.' },
        { book: 'Medici Archive Letters', versionId: 'd_truth', note: 'Reflect Signoria inquiries into every cathedral attendant who had access to the choir doors.' },
        { book: 'Cathedral Vestry Notice', versionId: 'd_official', note: 'Preferred attributing the open door to Easter crowd traffic rather than clerical bribery.' },
      ],
    },
  ],
  endings: {
    truth: {
      stamp: 'VERITAS\nSEALED',
      grade: 'Rank S · Iron Quill',
      gradeCode: 'S',
      title: 'The Signoria’s Unvarnished Roll',
      body: 'You seal every perilous fact into the Republic’s register: Bagnone and Maffei replacing Montesecco at midnight, the red-inked Elevation chime, Count Riario’s papal lances poised outside the gates, and Deacon Lorenzo’s ten-florin bribe redeemed by barring the bronze doors.',
      aftermath:
        'Florence prints Montesecco’s confession across every Italian court. Though war with Rome erupts by summer, your iron-gall chronicle cements Lorenzo de’ Medici’s legend across the Renaissance.',
      artKey: 'pazzi_end_truth',
    },
    curved: {
      stamp: 'SIGNORIA\nEDICT',
      grade: 'Rank A · Diplomatic Quill',
      gradeCode: 'A',
      title: 'A Caution Toward Rome',
      body: 'You uncovered Rome’s hand and the midnight switch, yet when lifting the quill you sealed the safest civic version: a local banking feud, an accidental choir uproar, and a broken iron spring. Florence’s diplomats breathe easier as the wax cools.',
      aftermath:
        'Archbishop Salviati’s waxed letter vanishes into a locked Medici strongbox to avoid provoking Rome further, leaving citizens to whisper the deeper truth beneath the Duomo colonnade.',
      artKey: 'pazzi_end_curved',
    },
    scapegoat: {
      stamp: 'DEACON\nCONDEMNED',
      grade: 'Rank B · Scapegoat Docket',
      gradeCode: 'B',
      title: 'The Bell-Ringer Pays Alone',
      body: 'You accepted Father Bagnone’s swift slander and pinned the cathedral signal on young Sacristy Deacon Lorenzo. The armed patrons and midnight plotters evade full scrutiny while the trembling deacon is dragged toward the Bargello.',
      aftermath:
        'At the rain-slick steps Deacon Lorenzo cries back: "I barred the bronze doors to save Lord Lorenzo’s life—could a humble deacon summon papal lances from Imola?"',
      artKey: 'pazzi_end_scapegoat',
    },
    sealed: {
      stamp: 'DOSSIER\nSEALED',
      grade: 'Rank C · Unresolved Riddle',
      gradeCode: 'C',
      title: 'Storm Above Brunelleschi’s Dome',
      body: 'All ten wax tapers have guttered out, leaving little beyond chaotic eyewitness cries and rain-washed marble. The Signoria docket records nineteen wounds and an unanswered chime.',
      aftermath:
        'Counsel for a fresh vigil: test Father Stefano da Bagnone’s High Mass deposition against The Elevation Bell Schedule, and watch whose composure breaks first.',
      artKey: 'pazzi_end_sealed',
    },
    partial: {
      stamp: 'HALF\nCHRONICLE',
      grade: 'Rank B · Partial Record',
      gradeCode: 'B',
      title: 'Cracks Beneath the Altar',
      body: 'You tore open part of the Pazzi conspiracy before dawn, yet veteran composure kept the deepest Roman dispatches sealed. The tribunal roll closes with proven daggers beside unanswered sponsors.',
      aftermath:
        'Counsel for a fresh vigil: counter-accusations shatter a condottiero’s poise and force sealed Roman dispatches onto the desk.',
      artKey: 'pazzi_end_partial',
    },
  },
};
