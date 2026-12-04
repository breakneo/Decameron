import type { CaseDefinition } from '../types';

/**
 * Night 9 · Crown & Dagger · Tier 3 (Royal Inquisitor — Same-Card Revision Cascades)
 * The Poisoned Cup of Alexander (323 BC · Babylon)
 *
 * Historical Sources:
 * - Arrian, Anabasis of Alexander (Book VII)
 * - Plutarch, Parallel Lives: Life of Alexander
 * - Diodorus Siculus, Bibliotheca Historica (Book XVII)
 * - Justin, Epitome of Pompeius Trogus (Book XII)
 */
export const ALEXANDER_CUP_CASE: CaseDefinition = {
  id: 'alexander-cup',
  title: 'The Poisoned Cup of Alexander',
  subtitle: 'A Fevered Vigil Inside Nebuchadnezzar’s Summer Palace',
  eraLine: '323 BC · Babylon · Month of Daesius',
  locationLine: 'Palace of Nebuchadnezzar & Medius’s Courtyard',
  chroniclerRole: 'Chief Archivist of the Macedonian Court',
  mission:
    'Unravel four contested truths from Alexander’s final nights in Babylon before sealing the Royal Chronicle.',
  briefingSummary:
    'In June 323 BC, Alexander the Great drained the deep Cup of Heracles at Medius’s banquet in Babylon and collapsed with a blade-sharp stab beneath his ribs. Eleven days later he lay mute beside the Euphrates while empire hung on a signet ring. Three court insiders stood closest to the cup and bedchamber: Royal Cupbearer Iollas, Guard Commander Perdiccas, and Physician Philip of Acarnania. Every deposition locks tightly onto the next—yet three recovered relics threaten to fracture their pact.',
  verdictLead:
    'Empire will fracture along whatever lines you ink tonight. Record only facts proven through examination; unproven doubts must follow the official court bulletin or stand open to posterity.',
  chronicleTitle: 'Ephemerides Regiae · Babylon 323 BC',
  backdropKey: 'alexander_cover',
  openingShots: [
    {
      artKey: 'alexander_open_1',
      caption: 'Babylon, 323 BC. Dust hangs thick over the Euphrates as Alexander lifts the Cup of Heracles.',
    },
    {
      artKey: 'alexander_open_2',
      caption: 'Before midnight the conqueror of Persia cries out as though pierced by a spear beneath his ribs.',
    },
    {
      artKey: 'alexander_open_3',
      caption: 'Three Macedonian insiders guard the cup, the diary, and the signet. Light the tapers, Chronicler.',
    },
  ],
  bgmTheme: 'crown-chamber',
  weatherTheme: 'heat-dust',
  difficultyTier: 3,
  category: 'crown',
  eraYear: -323,
  historicalIntro:
    'Alexander III of Macedon died in Babylon in June 323 BC at age thirty-two after drinking deeply at a banquet hosted by Medius of Larissa. Ancient chroniclers fiercely dispute whether he succumbed to marsh fever and exhaustion or to cold Stygian poison from Nonacris smuggled in a mule’s hoof by Antipater’s sons, while his generals battled over the royal signet ring and the official court diary known as the Royal Ephemerides.',
  historicalRecords: [
    {
      id: 'rec-arrian',
      bookTitle: 'Anabasis of Alexander (Book VII)',
      authorEra: 'Arrian of Nicomedia · c. 140 AD',
      stanceLabel: 'The Royal Ephemerides & Fever Chronicle',
      excerpt:
        '“The Royal Diaries record that Alexander bathed, sacrificed, and grew steadily weaker with relentless fever, while rumors of poison carried in a mule’s hoof circulated only as whispered slander.”',
      modernNote:
        'Arrian relies heavily on the official Ephemerides while still preserving the persistent rumor implicating Antipater and cupbearer Iollas.',
    },
    {
      id: 'rec-plutarch',
      bookTitle: 'Parallel Lives: Life of Alexander',
      authorEra: 'Plutarch · c. 100 AD',
      stanceLabel: 'The Cup of Heracles & Nonacris Rumor',
      excerpt:
        '“At Medius’s carousal he drained the deep Cup of Heracles and cried out aloud as if struck by a spear; some later claimed Cassander brought Stygian water from Nonacris in an ass’s hoof.”',
      modernNote:
        'Plutarch notes that Aristotle and Antipater were accused years later, yet cautions that the Ephemerides mention no sudden poison symptoms.',
    },
    {
      id: 'rec-diodorus',
      bookTitle: 'Bibliotheca Historica (Book XVII)',
      authorEra: 'Diodorus Siculus · c. 40 BC',
      stanceLabel: 'The Signet Ring & Antipater’s Fear',
      excerpt:
        '“Fearing recall from Macedon, Antipater sent deadly draughts through his son Iollas; when the Companions asked to whom he left the kingdom, Alexander answered only ‘to the strongest’ and gave Perdiccas his ring.”',
      modernNote:
        'Diodorus presents both the succession struggle around Perdiccas’s possession of the signet and the palace conspiracy narrative involving Iollas.',
    },
    {
      id: 'rec-justin',
      bookTitle: 'Epitome of Pompeius Trogus (Book XII)',
      authorEra: 'Justin · c. 200 AD',
      stanceLabel: 'The Chilled Hoof & Court Silence',
      excerpt:
        '“The venom was of such icy strength that neither bronze nor iron could contain it, only a mule’s hoof; Alexander’s own marshals hushed the whisper lest civil war break out before dawn.”',
      modernNote:
        'Justin preserves the sharpest conspiracy tradition, emphasizing why senior officers like Perdiccas had strong motives to suppress any poisoning inquiry.',
    },
  ],
  glossary: [
    { term: 'Cup of Heracles', meaning: 'A massive ceremonial two-gallon wine chalice drained during Macedonian royal carousals.' },
    { term: 'Royal Ephemerides', meaning: 'The official daily court journals kept by royal secretaries recording Alexander’s banquets, hunts, and final illness.' },
    { term: 'Chiliarch', meaning: 'Supreme commander of the Companion cavalry and chief court vizier; Perdiccas held this rank in 323 BC.' },
    { term: 'Nonacris', meaning: 'A rugged Arcadian cliff spring whose frigid water was famed in Greek lore as Stygian venom stored only in a mule’s hoof.' },
    { term: 'Companions', meaning: 'The elite Macedonian noblemen and generals who formed Alexander’s inner council and cavalry guard.' },
    { term: 'Hellebore', meaning: 'A bitter classical purging root used sparingly by Greek physicians to treat severe fever and delirium.' },
  ],
  candles: 10,
  timeSlots: [
    { label: 'First Watch', clock: 'c. 21:00', caption: 'Medius’s Banquet Hall', artKey: 'alexander_slot_0' },
    { label: 'Midnight Watch', clock: 'c. 00:00', caption: 'The Cooling Cistern', artKey: 'alexander_slot_1' },
    { label: 'Third Watch', clock: 'c. 03:00', caption: 'The Fever Pavilion', artKey: 'alexander_slot_2' },
    { label: 'Dawn Watch', clock: 'c. 06:00', caption: 'The Euphrates Bedchamber', artKey: 'alexander_slot_3' },
  ],
  npcs: [
    {
      id: 'iollas',
      name: 'Iollas of Macedon',
      title: 'Royal Cupbearer',
      shortDesc: 'Regent Antipater’s son, who poured the Cup of Heracles on the night Alexander fell ill.',
      historical: true,
      portraitKey: 'alexander_npc_iollas',
      initialCrack: 15,
      initialGuard: 60,
      secretMotive: 'Concealing the chilled mule-hoof phial Cassander smuggled from Macedon and his own hand in lacing the royal chalice.',
      confessText:
        'Iollas collapses to his knees, palms trembling. "My father Antipater was marked for execution! Cassander brought the chilled Nonacris phial at dusk, and I poured its bitter drops into the Cup of Heracles before Medius’s final toast!"',
      confessFacts: ['a_truth'],
      missLine:
        '"Those two accounts agree cleanly, Chronicler. Do not accuse Antipater’s house on empty palace gossip."',
    },
    {
      id: 'perdiccas',
      name: 'Perdiccas',
      title: 'Chiliarch & Guard Commander',
      shortDesc: 'Senior Companion general who emerged from the dying king’s pavilion wearing the royal signet ring.',
      historical: true,
      portraitKey: 'alexander_npc_perdiccas',
      initialCrack: 20,
      initialGuard: 60,
      secretMotive: 'Hiding that he barred the Companions from the pavilion, pried the signet from Alexander’s numb hand, and doctored the Ephemerides.',
      secretSlipId: 'p4',
      secretUnlockSummary: 'Produces torn Ephemerides wax leaf',
      secretUnlockText:
        '"If that cupbearer drags my rank into his treason, inspect this torn Ephemerides wax leaf—I sealed the pavilion at third watch solely to keep frantic generals from tearing Babylon apart."',
      secretUnlockFacts: [],
      confessText:
        'Perdiccas’s iron jaw finally slackens. "Yes! I barred the pavilion curtains at third watch, drew the signet from Alexander’s failing fingers myself, and forced Philip to erase the poison notes so the phalanx would obey one regent!"',
      confessFacts: ['c_truth'],
      missLine:
        '"Soldier’s nonsense. Those entries show no flaw—bring harder metal before challenging the Chiliarch of Macedon."',
    },
    {
      id: 'philip',
      name: 'Philip of Acarnania',
      title: 'Royal Campaign Physician',
      shortDesc: 'Veteran court healer who tended Alexander’s fever and maintained the medical lines of the Ephemerides.',
      historical: true,
      portraitKey: 'alexander_npc_philip',
      initialCrack: 20,
      initialGuard: 45,
      secretMotive: 'Hiding that he recognized Stygian venom in the cup’s dregs yet excised the purge record under Perdiccas’s blade.',
      confessText:
        'Philip covers his eyes with ink-stained fingers. "Forgive me, Chronicler! I smelled mineral venom in the cup at once, yet Perdiccas put a dagger beside my wax tablets at third watch and made me rewrite the fever diary!"',
      confessFacts: ['d_truth'],
      missLine:
        '"With respect, Archivist, both statements accord with medical reason. Look elsewhere for your contradiction."',
    },
  ],
  relatedFigures: [
    {
      id: 'alexander',
      name: 'Alexander III of Macedon',
      title: 'King of Asia',
      relationTag: 'Stricken at Medius’s Feast',
      portraitKey: 'alexander_rel_alexander',
      bio: 'Conqueror of the Persian Empire, felled in Babylon at thirty-two after draining the ceremonial Cup of Heracles.',
    },
    {
      id: 'cassander',
      name: 'Cassander of Macedon',
      title: 'Antipater’s Eldest Son',
      relationTag: 'Courier from Macedon',
      portraitKey: 'alexander_rel_cassander',
      bio: 'Arrived in Babylon weeks before the banquet bearing urgent sealed dispatches from his threatened father, Regent Antipater.',
    },
    {
      id: 'medius',
      name: 'Medius of Larissa',
      title: 'Thessalian Host',
      relationTag: 'Host of the Banquet',
      portraitKey: 'alexander_rel_medius',
      bio: 'Close companion of Iollas who invited Alexander away from the palace for an unscheduled night of heavy drinking.',
    },
    {
      id: 'antipater',
      name: 'Regent Antipater',
      title: 'Viceroy of Macedon',
      relationTag: 'Summoned to Babylon',
      portraitKey: 'alexander_rel_antipater',
      bio: 'Aging Macedonian regent facing bitter complaints from Queen Olympias and rumored imminent removal by Alexander.',
    },
  ],
  slips: [
    {
      id: 'i1',
      npcId: 'iollas',
      timeIndex: 0,
      summary: 'Poured only pure Chian wine',
      location: 'Medius’s Banquet Hall',
      present: ['Alexander', 'Iollas', 'Perdiccas'],
      originalText:
        '"I filled the Cup of Heracles straight from Medius’s sealed amphora and served pure unmixed Chian wine without adding a single herb or powder."',
    },
    {
      id: 'i2',
      npcId: 'iollas',
      timeIndex: 1,
      summary: 'Never entered the cooling cistern',
      location: 'The Cooling Cistern',
      present: ['Iollas'],
      originalText:
        '"Past midnight I slept beside the wine pantry and never stepped into the courtyard cistern or touched any sealed parcel from Cassander’s Macedonian riders."',
    },
    {
      id: 'i3',
      npcId: 'iollas',
      timeIndex: 2,
      summary: 'Boiled the chalice spotless at dawn',
      location: 'The Fever Pavilion',
      present: ['Iollas', 'Cup Servants'],
      originalText:
        '"At third watch I scalded the Cup of Heracles clean in boiling water so not a drop of bitter sediment or mineral crust lingered inside."',
    },
    {
      id: 'i4',
      npcId: 'iollas',
      timeIndex: 3,
      summary: 'Wept quietly beside the bronze brazier',
      location: 'The Euphrates Bedchamber',
      present: ['Iollas', 'Palace Guards'],
      originalText:
        '"When sunrise gilded the Euphrates terrace I knelt weeping beside the outer bronze brazier and never approached the dying king’s royal signet ring."',
    },
    {
      id: 'p1',
      npcId: 'perdiccas',
      timeIndex: 0,
      summary: 'Watched the final toast from afar',
      location: 'Medius’s Banquet Hall',
      present: ['Perdiccas', 'Alexander', 'Medius'],
      originalText:
        '"During Medius’s carousal I sat across the ivory couch reviewing cavalry rolls and noticed nothing amiss when Alexander drained the heavy wine cup."',
    },
    {
      id: 'p2',
      npcId: 'perdiccas',
      timeIndex: 1,
      summary: 'Stayed far from the royal scribes',
      location: 'The Cooling Cistern',
      present: ['Perdiccas', 'Guard Officers'],
      originalText:
        '"At midnight I patrolled the Euphrates colonnade with my guard officers and never approached the chancery clerks or handled the Royal Ephemerides wax tablets."',
    },
    {
      id: 'p3',
      npcId: 'perdiccas',
      timeIndex: 2,
      summary: 'Left the pavilion curtains open to all',
      location: 'The Fever Pavilion',
      present: ['Perdiccas', 'Companions'],
      originalText:
        '"Through third watch the fever pavilion curtains remained wide open to every Companion general while I stood quietly beside the oil lamps listening."',
    },
    {
      id: 'p4',
      npcId: 'perdiccas',
      timeIndex: 3,
      summary: 'Sealed tablet tucked beneath his cuirass',
      location: 'The Euphrates Bedchamber',
      present: ['Perdiccas'],
      originalText:
        '"Perdiccas keeps a waxed Ephemerides leaf hidden beneath his bronze cuirass, refusing to surrender its lines while his composure stays unshaken."',
      locked: true,
      unlockHint:
        'His martial poise holds too firm to expose what rests beneath his cuirass. Force another witness to implicate him directly.',
    },
    {
      id: 'f1',
      npcId: 'philip',
      timeIndex: 0,
      summary: 'Never touched the banquet goblet',
      location: 'Medius’s Banquet Hall',
      present: ['Philip', 'Court Healers'],
      originalText:
        '"Throughout Medius’s supper I remained among the court healers in the gallery and never handed anyone a tonic or approached the king’s goblet."',
    },
    {
      id: 'f2',
      npcId: 'philip',
      timeIndex: 1,
      summary: 'Saw Iollas rinsing a hoof stopper',
      location: 'The Cooling Cistern',
      present: ['Philip', 'Iollas'],
      originalText:
        '"Drawing cold water at midnight from the courtyard cistern, I saw Iollas hurriedly rinsing a hollowed mule-hoof stopper wrapped inside oiled Thessalian linen."',
    },
    {
      id: 'f3',
      npcId: 'philip',
      timeIndex: 2,
      summary: 'Recorded every symptom faithfully in wax',
      location: 'The Fever Pavilion',
      present: ['Philip', 'Royal Scribes'],
      originalText:
        '"At third watch I dictated every chill and pulse beat honestly into the Royal Ephemerides and never excised a single midnight purge entry."',
    },
    {
      id: 'f4',
      npcId: 'philip',
      timeIndex: 3,
      summary: 'Waited while Perdiccas stayed outside',
      location: 'The Euphrates Bedchamber',
      present: ['Philip', 'Alexander'],
      originalText:
        '"Until dawn I stayed alone at Alexander’s wrist counting his fading pulse while Perdiccas waited respectfully outside the bronze screen awaiting the king’s summons."',
    },
  ],
  evidences: [
    {
      id: 'ev-cup',
      title: 'The Cup of Heracles Residue',
      shortLabel: 'Bitter pale-amber resin ring & cold mineral crust',
      artKey: 'alexander_ev_cup',
      detail:
        'Alexander’s massive ceremonial goblet retrieved unwashed from the pantry chest. Its inner rim still bears a bitter pale-amber resin ring and cold crystalline trace unknown to Chian wine.',
    },
    {
      id: 'ev-diary',
      title: 'The Royal Ephemerides Diary',
      shortLabel: 'Excised midnight leaf & Chiliarch’s pre-dawn seal',
      artKey: 'alexander_ev_diary',
      detail:
        'The official court wax-tablet journal of Alexander’s illness. One midnight purge entry has been cleanly scraped away and backdated in Philip’s hand beneath a fresh impression of Perdiccas’s signet stamped before sunrise.',
    },
    {
      id: 'ev-phial',
      title: 'The Mule-Hoof Phial from Nonacris',
      shortLabel: 'Chilled hoof vessel etched with Antipater’s crescent',
      artKey: 'alexander_ev_phial',
      detail:
        'A hollowed mule’s hoof sealed in oiled Thessalian linen fished from the cooling cistern behind Medius’s courtyard. Its silver collar bears Regent Antipater’s crescent mark and smells faintly of bitter spring venom.',
    },
  ],
  contradictions: [
    {
      id: 'r1-iollas-cup',
      pair: ['i1', 'ev-cup'],
      speakerNpcId: 'iollas',
      revisedSlipId: 'i1',
      action: 'COUNTER_ACCUSE',
      accuseNpcId: 'perdiccas',
      newSummary: 'Blames Philip’s tonic & Perdiccas’s command',
      newText:
        '"That bitter pale-amber crust was Physician Philip’s own hellebore tonic! He slipped me the draught at the sideboard, and Perdiccas himself signaled me to pour it into Alexander’s cup!"',
      fallbackDialogue:
        'Iollas’s composure snaps as he points across the hall. "That bitter resin came straight from Physician Philip’s hellebore tonic—and ask Commander Perdiccas why he nodded me forward with that very chalice!"',
      crackDelta: 26,
      unlockFacts: ['a_scapegoat'],
      note: 'Iollas concedes the chalice held a bitter additive, blames Philip’s hellebore tonic, and implicates Perdiccas in signaling the pour.',
    },
    {
      id: 'r2-philip-tonic',
      pair: ['f1', 'i1'],
      requiresRules: ['r1-iollas-cup'],
      speakerNpcId: 'philip',
      revisedSlipId: 'f1',
      action: 'COUNTER_ACCUSE',
      accuseNpcId: 'iollas',
      newSummary: 'Smelled Stygian venom, never brewed hellebore',
      newText:
        '"Slander! I brewed no hellebore that night—I approached the sideboard right after Alexander collapsed, sniffed the chalice dregs, and caught the icy mineral tang of Nonacris venom on Iollas’s fingers!"',
      fallbackDialogue:
        'Philip leaps to his feet, face pale with fury. "Hellebore? A shameless lie! I leaned over that chalice the instant Alexander fell—those crystals reeked of Nonacris spring venom, not any healer’s root!"',
      crackDelta: 24,
      unlockFacts: ['a_truth'],
      note: 'Triggered by Iollas’s revised claim: Philip refutes the hellebore excuse and reveals he smelled Nonacris venom in the dregs.',
    },
    {
      id: 'r3-iollas-phial',
      pair: ['i2', 'ev-phial'],
      speakerNpcId: 'iollas',
      revisedSlipId: 'i2',
      action: 'REVISE_ALIBI',
      newSummary: 'Hid Cassander’s chilled phial in cistern',
      newText:
        '"The silver crescent leaves me nowhere to turn... Cassander delivered my father’s mule-hoof phial at dusk, and I sank it inside the cooling cistern to keep the venom icy."',
      fallbackDialogue:
        'Iollas stares at the silver crescent collar, voice cracking. "My brother Cassander brought that mule-hoof phial from Macedon at dusk... I hid it in the cooling cistern before Medius’s guests arrived."',
      crackDelta: 28,
      unlockFacts: ['b_truth'],
      note: 'Antipater’s crescent mark on the mule-hoof phial forces Iollas to confess smuggling it with Cassander.',
      bluff: {
        breakGuardMax: 45,
        breakCrackMin: 40,
        newSummary: 'Claims mule-hoof charms are common cavalry amulets',
        newText:
          '"Every Macedonian courier carries silver-bound hoof charms for luck on desert roads. Fishing a dropped trinket from a crowded banquet cistern proves nothing against Antipater’s son."',
        fallbackDialogue:
          'Iollas lifts his chin smoothly. "Every Macedonian rider carries silver-bound hoof charms on the desert road. Fishing a lost trinket out of a busy cistern proves nothing against my house."',
        crackDelta: 15,
        guardDrop: 10,
        note: 'Iollas brushes off the cistern phial as a common Macedonian cavalry amulet without flinching.',
      },
    },
    {
      id: 'r4-iollas-cistern',
      pair: ['i2', 'f2'],
      speakerNpcId: 'iollas',
      revisedSlipId: 'i2',
      action: 'REVISE_ALIBI',
      newSummary: 'Admits rinsing the linen-wrapped hoof stopper',
      newText:
        '"If Philip spied on the courtyard cistern at midnight, then hear it—I was scrubbing away the oily Nonacris scent from Cassander’s mule-hoof stopper before guards checked the pantry."',
      fallbackDialogue:
        'Iollas grits his teeth, eyes darting to Philip. "So the Acarnanian watched me in the dark! Yes, I rinsed Cassander’s mule-hoof stopper in the cistern before the palace patrol passed!"',
      crackDelta: 26,
      unlockFacts: ['b_truth'],
      note: 'Philip’s midnight sighting corners Iollas into admitting he washed the smuggled Nonacris phial in the cistern.',
    },
    {
      id: 'r5-iollas-chalice',
      pair: ['i3', 'ev-cup'],
      speakerNpcId: 'iollas',
      revisedSlipId: 'i3',
      action: 'REVISE_ALIBI',
      newSummary: 'Left the laced chalice unwashed in panic',
      newText:
        '"I never boiled that goblet clean—the moment Alexander clutched his ribs, guards swarmed the sideboard and I shoved the unwashed poisoned chalice into the pantry chest."',
      fallbackDialogue:
        'Iollas trembles as the pale-amber rim catches the taper light. "I never had time to scald it! Guards flooded the hall when Alexander cried out, so I hid the poisoned chalice as it stood!"',
      crackDelta: 24,
      unlockFacts: ['a_truth'],
      note: 'The crusted residue inside the unwashed goblet shatters Iollas’s claim of boiling it spotless.',
      bluff: {
        breakGuardMax: 45,
        breakCrackMin: 40,
        newSummary: 'Claims resin comes from pitched wine amphorae',
        newText:
          '"Fine Greek amphorae are lined with pine resin to survive the Babylonian heat. A stale wine ring on a brass cup only proves some lazy pantry slave skipped his rinse."',
        fallbackDialogue:
          'Iollas shrugs with practiced ease. "Every Greek amphora is sealed with pine resin for the desert heat. A stale ring inside the chalice only proves a lazy servant failed to scrub it."',
        crackDelta: 15,
        guardDrop: 10,
        note: 'Iollas blames the chalice residue on ordinary Greek pine-resin wine lining, keeping his poise.',
      },
    },
    {
      id: 'r6-perdiccas-secret',
      pair: ['p3', 'p4'],
      speakerNpcId: 'perdiccas',
      revisedSlipId: 'p3',
      action: 'COUNTER_ACCUSE',
      accuseNpcId: 'philip',
      newSummary: 'Sealed pavilion; claims Philip summoned him inside',
      newText:
        '"Yes, I ordered the guards to bar the pavilion curtains at third watch—because Physician Philip stepped past the bronze screen himself and begged me to secure the royal signet before riot broke out!"',
      fallbackDialogue:
        'Perdiccas slams his gauntleted fist down. "Fine! I sealed the pavilion curtains at third watch—because Philip slipped out past the bronze screen and urged me to take charge of the royal signet!"',
      crackDelta: 30,
      unlockFacts: ['c_truth'],
      note: 'The torn Ephemerides leaf breaks Perdiccas’s open-curtain alibi; he now claims Philip summoned him inside to take the signet.',
    },
    {
      id: 'r7-perdiccas-diary',
      pair: ['p2', 'ev-diary'],
      speakerNpcId: 'perdiccas',
      revisedSlipId: 'p2',
      action: 'REVISE_ALIBI',
      newSummary: 'Stamped the altered Ephemerides before sunrise',
      newText:
        '"My signet impression in that wax settles it... I entered the chancery tent before dawn, ordered the poison lines scraped out, and sealed the fever bulletin to prevent mutiny."',
      fallbackDialogue:
        'Perdiccas’s eyes narrow over his own wax seal. "You found the pre-dawn stamp. Yes—I walked into the chancery tent myself and sealed the rewritten fever diary so Babylon would not burn!"',
      crackDelta: 28,
      unlockFacts: ['c_truth'],
      note: 'The Chiliarch’s pre-dawn wax seal proves Perdiccas personally oversaw the alteration of the Royal Ephemerides.',
      bluff: {
        breakGuardMax: 45,
        breakCrackMin: 45,
        newSummary: 'Insists clerks use routine Chiliarch stamps',
        newText:
          '"My chancery stewards stamp dozens of supply tallies and bulletins with the Chiliarch’s office seal every night. Finding my mark on court wax proves routine oversight, not presence."',
        fallbackDialogue:
          'Perdiccas folds his arms coldly. "My stewards press the Chiliarch’s office seal onto fifty palace tallies every night. Finding my crest in soft wax proves administration, nothing more."',
        crackDelta: 15,
        guardDrop: 10,
        note: 'Perdiccas coolly attributes the pre-dawn wax seal to subordinate chancery stewards.',
      },
    },
    {
      id: 'r8-philip-bedside',
      pair: ['f4', 'p3'],
      requiresRules: ['r6-perdiccas-secret'],
      speakerNpcId: 'philip',
      revisedSlipId: 'f4',
      action: 'COUNTER_ACCUSE',
      accuseNpcId: 'perdiccas',
      newSummary: 'Perdiccas forced the screen and took the ring',
      newText:
        '"I never summoned him! Perdiccas shoved past the bronze screen at third watch, pried the signet from Alexander’s numb fingers, and ordered me at knifepoint to conceal the seizure in the diary!"',
      fallbackDialogue:
        'Philip’s hands shake uncontrollably as he faces Perdiccas. "How dare you twist that night! You burst past the bronze screen, pried the ring from the king’s numb hand, and threatened my throat!"',
      crackDelta: 26,
      unlockFacts: ['d_truth'],
      note: 'Triggered by Perdiccas’s revised claim: Philip admits Perdiccas forced the bedchamber screen and coerced him into falsifying the record.',
    },
    {
      id: 'r9-philip-diary',
      pair: ['f3', 'ev-diary'],
      speakerNpcId: 'philip',
      revisedSlipId: 'f3',
      action: 'REVISE_ALIBI',
      newSummary: 'Scraped out the midnight poison purge entry',
      newText:
        '"My own stylus marks betray me... I scraped away the midnight entry describing bitter mineral purging and backdated the marsh-fever notes while Perdiccas’s guards stood behind my chair."',
      fallbackDialogue:
        'Philip sinks back into his stool, defeated. "Look closely at the scraped wax—that is my hand. I erased the poison purge entry at third watch and wrote simple marsh fever in its place."',
      crackDelta: 28,
      unlockFacts: ['d_truth'],
      note: 'The scraped wax and backdated handwriting force Philip to confess falsifying the Royal Ephemerides.',
    },
  ],
  facts: [
    {
      id: 'A',
      question: 'What struck Alexander down after lifting the Cup of Heracles?',
      initialVersionIds: ['a_official'],
      versions: [
        {
          id: 'a_official',
          text: 'Marsh fever and heavy unmixed wine overcame Alexander after relentless campaigning.',
          isTruth: false,
          isOfficial: true,
        },
        {
          id: 'a_scapegoat',
          text: 'Physician Philip misjudged a bitter hellebore draught mixed into the banquet cup.',
          isTruth: false,
          scapegoat: true,
        },
        {
          id: 'a_truth',
          text: 'Iollas laced the Cup of Heracles with chilled Nonacris venom while Philip smelled the poison afterward.',
          isTruth: true,
        },
      ],
      history: [
        { book: 'Arrian', versionId: 'a_official', note: 'Follows the Ephemerides in attributing Alexander’s decline primarily to relentless fever.' },
        { book: 'Diodorus Siculus', versionId: 'a_truth', note: 'Records the conspiracy implicating Antipater and royal cupbearer Iollas at Medius’s banquet.' },
        { book: 'Plutarch', versionId: 'other', note: 'Relates both the Cup of Heracles collapse and later Nonacris poison accusations without final judgment.' },
      ],
    },
    {
      id: 'B',
      question: 'How did the sealed mule-hoof phial reach Babylon’s banquet cistern?',
      initialVersionIds: ['b_official'],
      versions: [
        {
          id: 'b_official',
          text: 'No Macedonian poison vessel reached Babylon; the Nonacris tale was camp rumor.',
          isTruth: false,
          isOfficial: true,
        },
        {
          id: 'b_truth',
          text: 'Cassander smuggled Antipater’s chilled mule-hoof phial to Babylon, and Iollas hid it in the cistern.',
          isTruth: true,
        },
      ],
      history: [
        { book: 'Justin', versionId: 'b_truth', note: 'Describes icy venom carried from Nonacris inside a mule’s hoof by Antipater’s faction.' },
        { book: 'Plutarch', versionId: 'b_truth', note: 'Notes Cassander was accused of carrying the Stygian water from Macedon for his brother Iollas.' },
        { book: 'Arrian', versionId: 'b_official', note: 'Dismisses the mule-hoof courier story as unproven gossip circulated years later.' },
      ],
    },
    {
      id: 'C',
      question: 'How did Chiliarch Perdiccas obtain Alexander’s royal signet ring?',
      initialVersionIds: ['c_official'],
      versions: [
        {
          id: 'c_official',
          text: 'A conscious Alexander freely passed his signet ring to Perdiccas before the assembled Companions.',
          isTruth: false,
          isOfficial: true,
        },
        {
          id: 'c_truth',
          text: 'Perdiccas barred the pavilion at third watch and pried the ring from Alexander’s failing fingers.',
          isTruth: true,
        },
      ],
      history: [
        { book: 'Diodorus Siculus', versionId: 'c_official', note: 'Depicts the dying king handing his signet ring to Perdiccas as chief regent.' },
        { book: 'Justin', versionId: 'c_truth', note: 'Emphasizes fierce suspicion among the Companions over Perdiccas’s sudden command of the dying chamber.' },
        { book: 'Arrian', versionId: null, note: 'Notes Alexander had already lost speech as the soldiers filed silently past his bed.' },
      ],
    },
    {
      id: 'D',
      question: 'Why were the Royal Ephemerides altered before the army viewed the king?',
      initialVersionIds: ['d_official'],
      versions: [
        {
          id: 'd_official',
          text: 'Court clerks kept an untouched hourly bulletin of Alexander’s fever until sunrise.',
          isTruth: false,
          isOfficial: true,
        },
        {
          id: 'd_truth',
          text: 'Philip scraped out the midnight poison purge entry under Perdiccas’s threat and sealed a fever cover story.',
          isTruth: true,
        },
      ],
      history: [
        { book: 'Arrian', versionId: 'd_official', note: 'Treats the Royal Diaries as a sober day-by-day record of natural illness.' },
        { book: 'Justin', versionId: 'd_truth', note: 'Reports that senior generals actively suppressed poisoning talk to preserve control over the army.' },
        { book: 'Modern Scholarship', versionId: 'd_truth', note: 'Many historians suspect the Ephemerides were edited in Babylon to quell regicide rumors.' },
      ],
    },
  ],
  endings: {
    truth: {
      stamp: 'VERITAS\nSEALED',
      grade: 'Rank S · Iron Quill',
      gradeCode: 'S',
      title: 'The Unaltered Ephemerides',
      body: 'You pierce every layered alibi before dawn: Cassander’s chilled mule-hoof phial hidden in the cistern, Iollas’s laced Cup of Heracles, Perdiccas’s barred pavilion seizure of the signet ring, and the coerced erasure of the midnight purge diary.',
      aftermath:
        'Your secret copy travels west inside a sealed saddlebag before the Successors draw steel across Asia. Centuries later, chroniclers still whisper how Babylon fell to both venom and silence.',
      artKey: 'alexander_end_truth',
    },
    curved: {
      stamp: 'REGENT\nBULLETIN',
      grade: 'Rank A · Diplomatic Quill',
      gradeCode: 'A',
      title: 'Empire Requires a Fever',
      body: 'You uncovered the venom and the stolen ring, yet your quill inscribed the official marsh-fever chronicle to keep the phalanx from mutiny. Perdiccas slips Alexander’s signet into fresh crimson wax and nods once.',
      aftermath:
        'Before noon the mule-hoof phial vanishes beneath the Euphrates mud, and every clerk swears the conqueror died simply of Babylonian heat.',
      artKey: 'alexander_end_curved',
    },
    scapegoat: {
      stamp: 'HEALER\nCONDEMNED',
      grade: 'Rank B · Scapegoat Docket',
      gradeCode: 'B',
      title: 'The Physician Drinks the Blame',
      body: 'You accepted Iollas’s desperate revision and condemned Philip of Acarnania for a fatal hellebore blunder. Antipater’s son walks free into the desert dust while Perdiccas keeps both the signet ring and the silence of the pavilion.',
      aftermath:
        'Led toward the palace gate in irons, Philip glances back at your desk: "A physician knows bitter root from Nonacris frost, Chronicler—and so will the army when the empire tears apart."',
      artKey: 'alexander_end_scapegoat',
    },
    sealed: {
      stamp: 'DOSSIER\nSEALED',
      grade: 'Rank C · Unresolved Riddle',
      gradeCode: 'C',
      title: 'Dust Over the Euphrates',
      body: 'All ten wax tapers have guttered out inside the stifling summer palace, leaving only the court’s fever bulletin and unanswered margins. Babylon buries its king beneath polite silence.',
      aftermath:
        'Counsel for a fresh vigil: once a witness revises a sworn statement under proof, examine whether his new excuse now collides with another witness’s calm alibi.',
      artKey: 'alexander_end_sealed',
    },
    partial: {
      stamp: 'HALF\nCHRONICLE',
      grade: 'Rank B · Partial Record',
      gradeCode: 'B',
      title: 'Shadows in the Summer Palace',
      body: 'You broke through part of the palace pact before daybreak, yet vital truths remained locked behind rehearsed composure and altered wax leaves. History inherits fragments instead of justice.',
      aftermath:
        'Counsel for a fresh vigil: follow every forced revision to see which neighboring testimony suddenly turns into a fresh contradiction.',
      artKey: 'alexander_end_partial',
    },
  },
};
