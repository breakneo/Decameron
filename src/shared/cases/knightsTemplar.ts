import type { CaseDefinition } from '../types';

/**
 * Night 10 · Trials of State · Tier 3 (Royal Inquisitor — Same-Card Revision Cascades)
 * The Fall of the Knights Templar (1307 · Paris)
 *
 * Historical Sources:
 * - The Chinon Parchment (1308, Vatican Apostolic Archive)
 * - Paris Inquisition Trial Transcripts (1307–1311, Michelet Procès des Templiers)
 * - Chronicle of Guillaume de Nangis (Continuatio, early 14th century)
 * - Papal Bull Pastoralis Praeeminentiae (Pope Clement V, November 22, 1307)
 */
export const KNIGHTS_TEMPLAR_CASE: CaseDefinition = {
  id: 'knights-templar',
  title: 'The Fall of the Knights Templar',
  subtitle: 'A Snowbound Tribunal Beneath the Towers of the Paris Temple',
  eraLine: '1307 · Paris · Friday, October 13',
  locationLine: 'The Paris Temple Keep & Royal Chancery',
  chroniclerRole: 'Apostolic Notary to the Papal Commission',
  mission:
    'Expose four buried truths behind the dawn arrest of the Knights Templar before sealing the Papal Commission Roll.',
  briefingSummary:
    'At dawn on Friday, October 13, 1307, royal bailiffs across France broke open identical crimson seals and arrested the Knights Templar in one coordinated stroke. Within days, Grand Master Jacques de Molay signed a stunning heresy confession in Paris—yet the Temple vaults stood mysteriously light of silver. Three men hold the hidden threads of that freezing week: Grand Master Jacques de Molay, Keeper of the Royal Seal Guillaume de Nogaret, and Defector Bursar Esquieu de Floyran. Test every alibi carefully; each forced revision unlocks a sharper fracture elsewhere.',
  verdictLead:
    'Kings and popes alike watch what your notary seal preserves tonight. Record only facts proven through examination; unproven doubts must follow the Royal Chancery’s official indictment or remain open.',
  chronicleTitle: 'Acta Commissionis · Paris 1307',
  backdropKey: 'templar_cover',
  openingShots: [
    {
      artKey: 'templar_open_1',
      caption: 'Paris, October 1307. Early snow lashes the stone keep of the Knights Templar before sunrise.',
    },
    {
      artKey: 'templar_open_2',
      caption: 'Across France royal bailiffs crack identical wax writs to seize every knight, ledger, and vault.',
    },
    {
      artKey: 'templar_open_3',
      caption: 'Grand Master, Royal Keeper, and Defector Bursar face your desk. Light the wax tapers, Notary.',
    },
  ],
  bgmTheme: 'state-tribunal',
  weatherTheme: 'blizzard',
  difficultyTier: 3,
  category: 'state',
  eraYear: 1307,
  historicalIntro:
    'On Friday, October 13, 1307, King Philip IV of France and his chief minister Guillaume de Nogaret arrested Grand Master Jacques de Molay and hundreds of Knights Templar on sweeping charges of heresy and idolatry. Although early Parisian confessions were extracted under torture, the rediscovered Chinon Parchment of 1308 proved papal cardinals later absolved the Order’s leaders—while historians still debate what became of the Paris Temple’s vanished silver treasury.',
  historicalRecords: [
    {
      id: 'rec-chinon',
      bookTitle: 'The Chinon Parchment (1308)',
      authorEra: 'Cardinals Berengar, Stephen & Landolfo · August 1308',
      stanceLabel: 'Papal Absolution & Torture Inquiry',
      excerpt:
        '“Having examined Grand Master Jacques de Molay away from royal jailers, we find no obstinate heresy and restore him to the sacraments of the Church, noting his earlier Paris words were forced by grievous torment.”',
      modernNote:
        'Rediscovered in the Vatican archives in 2001, the Chinon Parchment proves Pope Clement V’s envoys rejected the Crown’s heresy case before royal pressure forced suppression of the Order.',
    },
    {
      id: 'rec-paris-transcripts',
      bookTitle: 'Paris Inquisition Trial Transcripts (1307–1311)',
      authorEra: 'Royal & Papal Notaries · 1307–1311',
      stanceLabel: 'Coerced Confessions & Retractions',
      excerpt:
        '“Brother Jacques de Molay displayed bruised wrists before the later papal commissioners and cried out that he was a poor unlettered knight stunned by the king’s articles read aloud in the cellar.”',
      modernNote:
        'Published by Jules Michelet, the surviving transcripts reveal stark contradictions between confessions taken under royal torture in 1307 and subsequent retractions.',
    },
    {
      id: 'rec-nangis',
      bookTitle: 'Chronicle of Guillaume de Nangis (Continuatio)',
      authorEra: 'Monks of Saint-Denis · c. 1315',
      stanceLabel: 'The Dawn Raid & Vanished Bullion',
      excerpt:
        '“On a single Friday morning the king’s seneschals opened sealed letters sent weeks beforehand across every bailliage; yet many whispered that carts of Temple silver had already slipped toward the sea.”',
      modernNote:
        'The Saint-Denis chroniclers highlight both the month-long secrecy of Nogaret’s arrest orders and widespread rumors that the Order’s mobile treasure escaped capture.',
    },
    {
      id: 'rec-pastoralis',
      bookTitle: 'Papal Bull Pastoralis Praeeminentiae',
      authorEra: 'Pope Clement V · November 22, 1307',
      stanceLabel: 'Reluctant Papal Seizure Mandate',
      excerpt:
        '“Moved by reports laid before us by the French Crown and royal informers, we command Christian princes to hold Templar persons and estates in papal custody pending canonical judgment.”',
      modernNote:
        'Issued six weeks after Philip IV’s unilateral arrests, Clement V’s bull attempted to reclaim papal jurisdiction over Templar estates coveted by the bankrupt French treasury.',
    },
  ],
  glossary: [
    { term: 'Grand Master', meaning: 'Supreme elected commander of the Poor Fellow-Soldiers of Christ and of the Temple of Solomon.' },
    { term: 'Keeper of the Seal', meaning: 'Chief royal minister and legal architect of King Philip IV; Guillaume de Nogaret held this office.' },
    { term: 'Chinon Parchment', meaning: 'The 1308 papal inquiry charter recording cardinals’ absolution of de Molay at Chinon Castle.' },
    { term: 'Bailliage', meaning: 'A French royal judicial district governed by a bailiff empowered to execute sealed royal writs.' },
    { term: 'Preceptory', meaning: 'A regional Templar manor, fortress, or estate administering revenues, barns, and silver vaults.' },
    { term: 'Bursar', meaning: 'Senior financial knight responsible for Templar treasury ledgers, rent rolls, and debt accounts.' },
  ],
  candles: 10,
  timeSlots: [
    { label: 'Vespers', clock: 'c. 18:00', caption: 'The Paris Temple Keep', artKey: 'templar_slot_0' },
    { label: 'Matins', clock: 'c. 02:00', caption: 'Seine Postern Gate', artKey: 'templar_slot_1' },
    { label: 'Lauds', clock: 'c. 05:00', caption: 'Royal Chancery Vault', artKey: 'templar_slot_2' },
    { label: 'Prime', clock: 'c. 07:00', caption: 'Inquisition Cellar', artKey: 'templar_slot_3' },
  ],
  npcs: [
    {
      id: 'molay',
      name: 'Jacques de Molay',
      title: 'Grand Master of the Temple',
      shortDesc: 'Gray-bearded crusader chief arrested at dawn inside the Paris Temple and broken in the royal cellar.',
      historical: true,
      portraitKey: 'templar_npc_molay',
      initialCrack: 15,
      initialGuard: 60,
      secretMotive: 'Hiding that he smuggled twelve wagons of Temple silver out before the raid and later recanted his tortured confession at Chinon.',
      confessText:
        'De Molay raises his scarred wrists toward the candle flame. "Yes! I shipped twelve wagons of silver past the Seine postern two nights before Friday—and Nogaret’s iron rack tore that false heresy confession from my bones before the papal cardinals absolved us!"',
      confessFacts: ['a_truth'],
      missLine:
        '"Those two records hold no quarrel, Notary. Weigh the Crown’s parchment with clearer eyes."',
    },
    {
      id: 'nogaret',
      name: 'Guillaume de Nogaret',
      title: 'Keeper of the Royal Seal',
      shortDesc: 'King Philip IV’s ruthless chief legist who engineered the nationwide Friday arrest writs.',
      historical: true,
      portraitKey: 'templar_npc_nogaret',
      initialCrack: 20,
      initialGuard: 60,
      secretMotive: 'Concealing that he drafted the arrest writs a full month early to wipe out royal debts and bribed Floyran with estates.',
      secretSlipId: 'n4',
      secretUnlockSummary: 'Reveals King Philip’s September warrant ledger',
      secretUnlockText:
        '"If that stubborn Templar cries conspiracy, read my private September chancery warrant—I acted early only because treasonous debts and secret vaults threatened the French Crown itself."',
      secretUnlockFacts: [],
      confessText:
        'Nogaret’s icy smile cracks for an instant. "Very well, Notary! The royal treasury stood empty, so I sealed the nationwide arrest writs on September fourteenth and bought Floyran’s ledgers with a Languedoc pardon to break the Order in one dawn!"',
      confessFacts: ['c_truth'],
      missLine:
        '"Thin canon quibbling, Notary. Those entries stand in harmony under royal law."',
    },
    {
      id: 'floyran',
      name: 'Esquieu de Floyran',
      title: 'Defector Temple Bursar',
      shortDesc: 'Former Templar financial officer who turned royal informer and supplied the Crown’s indictment.',
      historical: true,
      portraitKey: 'templar_npc_floyran',
      initialCrack: 20,
      initialGuard: 45,
      secretMotive: 'Hiding that Nogaret recruited him in September with a royal pardon and promised share of seized Templar estates.',
      confessText:
        'Floyran slumps forward, clutching his fur collar. "Mercy, Notary! Nogaret summoned me in September with a sealed pardon and promised Languedoc estates—I copied the preceptory keys and sat beside the cellar rack feeding articles to the scribes!"',
      confessFacts: ['d_truth'],
      missLine:
        '"Forgive me, Apostolic Notary, yet those two accounts agree completely. My conscience is spotless there."',
    },
  ],
  relatedFigures: [
    {
      id: 'philip-iv',
      name: 'King Philip IV of France',
      title: 'Philip the Fair',
      relationTag: 'Royal Debtor & Prosecutor',
      portraitKey: 'templar_rel_philip',
      bio: 'Deeply indebted to the Paris Temple after costly wars in Flanders, he authorized the simultaneous October 13 arrests.',
    },
    {
      id: 'clement-v',
      name: 'Pope Clement V',
      title: 'Supreme Pontiff',
      relationTag: 'Ordered Chinon Inquiry',
      portraitKey: 'templar_rel_clement',
      bio: 'Caught between French royal coercion and canon law, he dispatched three cardinals to examine de Molay privately at Chinon.',
    },
    {
      id: 'imbert',
      name: 'William of Paris',
      title: 'Grand Inquisitor of France',
      relationTag: 'Presided Over Cellar',
      portraitKey: 'templar_rel_imbert',
      bio: 'King Philip’s personal Dominican confessor who supervised the rapid October 1307 interrogations inside Paris.',
    },
    {
      id: 'charnay',
      name: 'Geoffroi de Charney',
      title: 'Preceptor of Normandy',
      relationTag: 'Arrested Alongside Molay',
      portraitKey: 'templar_rel_charnay',
      bio: 'Veteran Templar commander who later stood beside Jacques de Molay to repudiate their tortured confessions.',
    },
  ],
  slips: [
    {
      id: 'm1',
      npcId: 'molay',
      timeIndex: 0,
      summary: 'Audited alms rolls in chapter hall',
      location: 'The Paris Temple Keep',
      present: ['de Molay', 'Temple Brothers'],
      originalText:
        '"At Vespers I sat inside the Paris Temple chapter hall auditing routine alms rolls and left every strongbox untouched behind iron doors."',
    },
    {
      id: 'm2',
      npcId: 'molay',
      timeIndex: 1,
      summary: 'Kept the Seine postern bolted shut',
      location: 'Seine Postern Gate',
      present: ['de Molay', 'Gate Wardens'],
      originalText:
        '"Through winter snow our Seine postern gate remained double-bolted all week, and not one shrouded wagon rolled out of the Temple before Friday."',
    },
    {
      id: 'm3',
      npcId: 'molay',
      timeIndex: 2,
      summary: 'Signed no retraction before papal cardinals',
      location: 'Royal Chancery Vault',
      present: ['de Molay', 'Royal Clerks'],
      originalText:
        '"After my Paris deposition I stood quietly by the king’s record and never swore a formal retraction before papal cardinals regarding royal torture."',
    },
    {
      id: 'm4',
      npcId: 'molay',
      timeIndex: 3,
      summary: 'Confessed freely without iron or chains',
      location: 'Inquisition Cellar',
      present: ['de Molay', 'Inquisitors'],
      originalText:
        '"In the October hearing no iron rack or rope touched my wrists; I signed the royal heresy confession freely to spare my brothers."',
    },
    {
      id: 'n1',
      npcId: 'nogaret',
      timeIndex: 0,
      summary: 'Acted solely to defend orthodox faith',
      location: 'The Paris Temple Keep',
      present: ['Nogaret', 'Royal Council'],
      originalText:
        '"King Philip owed no ruinous debts to the Temple vault; the Crown intervened solely out of pious horror at sudden blasphemies inside Paris."',
    },
    {
      id: 'n2',
      npcId: 'nogaret',
      timeIndex: 1,
      summary: 'Drafted arrest writs three nights prior',
      location: 'Seine Postern Gate',
      present: ['Nogaret', 'Chancery Scribes'],
      originalText:
        '"My bailiffs learned of Templar heresy only three nights before Friday and drafted the Parisian arrest writs in urgent haste before sunrise."',
    },
    {
      id: 'n3',
      npcId: 'nogaret',
      timeIndex: 2,
      summary: 'Promised Floyran neither land nor pardon',
      location: 'Royal Chancery Vault',
      present: ['Nogaret', 'Seal Clerks'],
      originalText:
        '"I never offered Esquieu de Floyran a single crown, royal pardon, or confiscated estate in exchange for sworn accusations against his Grand Master."',
    },
    {
      id: 'n4',
      npcId: 'nogaret',
      timeIndex: 3,
      summary: 'Sealed chancery ledger beneath his robe',
      location: 'Inquisition Cellar',
      present: ['Nogaret'],
      originalText:
        '"Nogaret guards a bound September chancery warrant ledger hidden beneath his scarlet robe, refusing to unseal its pages while his composure holds."',
      locked: true,
      unlockHint:
        'His legalistic composure remains too cold to open his private warrant ledger. Force another witness to turn on him directly.',
    },
    {
      id: 'e1',
      npcId: 'floyran',
      timeIndex: 0,
      summary: 'Never met Nogaret before Thursday dusk',
      location: 'The Paris Temple Keep',
      present: ['Floyran', 'Parish Priests'],
      originalText:
        '"I never stepped inside the Royal Chancery or met Keeper Nogaret before Thursday evening, coming forward suddenly solely out of troubled Christian conscience."',
    },
    {
      id: 'e2',
      npcId: 'floyran',
      timeIndex: 1,
      summary: 'Watched twelve silver carts reach Seine',
      location: 'Seine Postern Gate',
      present: ['Floyran', 'Wagon Drivers'],
      originalText:
        '"Two nights before Friday I watched twelve tarred wagons bearing Temple iron chests creep through blowing snow out the Seine postern toward barges."',
    },
    {
      id: 'e3',
      npcId: 'floyran',
      timeIndex: 2,
      summary: 'Handed over only public alms tallies',
      location: 'Royal Chancery Vault',
      present: ['Floyran', 'Royal Clerks'],
      originalText:
        '"I surrendered only public charity lists to the court and never copied secret Temple preceptory key charts or estate inventories for royal bailiffs."',
    },
    {
      id: 'e4',
      npcId: 'floyran',
      timeIndex: 3,
      summary: 'Heard Molay confess calmly without chains',
      location: 'Inquisition Cellar',
      present: ['Floyran', 'Notaries'],
      originalText:
        '"At Prime I listened outside the warm upper chamber as Grand Master de Molay confessed calmly without ropes, chains, or royal torturers present."',
    },
  ],
  evidences: [
    {
      id: 'ev-chinon',
      title: 'The Chinon Parchment',
      shortLabel: 'Three cardinals’ seals recording torture & absolution',
      artKey: 'templar_ev_chinon',
      detail:
        'A Vatican-sealed papal inquiry charter bearing three cardinals’ crimson stamps. It records Jacques de Molay’s scarred wrists, his formal retraction of the tortured Paris confession, and full papal absolution of the Order.',
    },
    {
      id: 'ev-manifest',
      title: 'Temple Treasury Cart Manifest',
      shortLabel: 'Toll-gate log of twelve bullion carts two nights prior',
      artKey: 'templar_ev_manifest',
      detail:
        'A singed Paris river-gate toll ledger dated October 11, 1307—forty-eight hours before the Friday raid—recording twelve heavy covered wagons bearing the Red Cross seal hauling silver coffers down to Seine river barges.',
    },
    {
      id: 'ev-orders',
      title: 'Sealed Friday Arrest Orders',
      shortLabel: 'Writs dated September 14 with Floyran’s key chart',
      artKey: 'templar_ev_orders',
      detail:
        'King Philip IV’s nationwide arrest mandate stamped with Nogaret’s private fleur-de-lis wax seal and dated September 14, 1307—a full month before Friday’s raid—pinned directly to a Templar preceptory key chart copied in Floyran’s hand.',
    },
  ],
  contradictions: [
    {
      id: 'r1-molay-chinon',
      pair: ['m4', 'ev-chinon'],
      speakerNpcId: 'molay',
      revisedSlipId: 'm4',
      action: 'COUNTER_ACCUSE',
      accuseNpcId: 'nogaret',
      newSummary: 'Broken on Nogaret’s rack while Floyran dictated',
      newText:
        '"The cardinals saw my torn wrists! Nogaret’s men stretched me on the cellar rack until blood blurred the ink, while that traitor Floyran sat beside the ropes dictating every filthy heresy article!"',
      fallbackDialogue:
        'De Molay slams his scarred palms onto the parchment. "Those papal seals do not lie! Nogaret’s torturers broke my wrists in the damp cellar while Esquieu de Floyran sat beside the rack dictating the charges!"',
      crackDelta: 26,
      unlockFacts: ['a_scapegoat'],
      note: 'The Chinon Parchment shatters de Molay’s free-confession claim; he exposes Nogaret’s cellar torture and places Floyran beside the rack.',
    },
    {
      id: 'r2-floyran-cellar',
      pair: ['e4', 'm4'],
      requiresRules: ['r1-molay-chinon'],
      speakerNpcId: 'floyran',
      revisedSlipId: 'e4',
      action: 'COUNTER_ACCUSE',
      accuseNpcId: 'molay',
      newSummary: 'Stood by the cellar rack for a royal pardon',
      newText:
        '"Fine—there was no warm upper chamber! I stood beside the creaking cellar ropes feeding questions to the inquisitors because Nogaret guaranteed my pardon and a share of de Molay’s seized estates!"',
      fallbackDialogue:
        'Floyran flinches as the Grand Master’s accusation lands. "Very well, it was the damp cellar! I read out the articles beside the rack because Nogaret signed my pardon and promised me Temple lands!"',
      crackDelta: 24,
      unlockFacts: ['d_truth'],
      note: 'Triggered by de Molay’s revised cellar testimony: Floyran admits attending the torture in exchange for Nogaret’s pardon and estates.',
    },
    {
      id: 'r3-molay-manifest',
      pair: ['m2', 'ev-manifest'],
      speakerNpcId: 'molay',
      revisedSlipId: 'm2',
      action: 'REVISE_ALIBI',
      newSummary: 'Evacuated twelve silver wagons two nights early',
      newText:
        '"The river-gate tally caught our tracks... Two nights before Friday I ordered twelve wagons of Temple silver rolled through the Seine postern toward coast-bound barges before the king’s men could steal it."',
      fallbackDialogue:
        'De Molay exhales slowly over the burnt toll manifest. "You found the Seine ledger. Yes—two nights before Friday I sent twelve carts of silver through the postern so Philip would seize bare stone!"',
      crackDelta: 28,
      unlockFacts: ['b_truth'],
      note: 'The October 11 toll manifest forces de Molay to confess evacuating the Paris Temple’s silver bullion before the raid.',
      bluff: {
        breakGuardMax: 45,
        breakCrackMin: 40,
        newSummary: 'Claims the carts hauled winter grain to river mills',
        newText:
          '"The Order ships autumn wheat and wool down the Seine every October before ice closes the river. A singed toll slip listing twelve covered wagons proves harvest trade, not vanished bullion."',
        fallbackDialogue:
          'De Molay lifts his brow calmly. "The Temple sends wheat and winter wool down the Seine every October before frost locks the water. Twelve covered wagons prove honest harvest trade, nothing else."',
        crackDelta: 15,
        guardDrop: 10,
        note: 'De Molay calmly dismisses the river-gate cart manifest as ordinary autumn grain shipments.',
      },
    },
    {
      id: 'r4-molay-wagons',
      pair: ['m2', 'e2'],
      speakerNpcId: 'molay',
      revisedSlipId: 'm2',
      action: 'REVISE_ALIBI',
      newSummary: 'Admits shifting bullion chests through snow',
      newText:
        '"So Floyran spied on the postern in the snow before running to the Crown... Yes, those tarred wagons carried our strongboxes down to the Seine docks before Friday’s trap closed."',
      fallbackDialogue:
        'De Molay glares darkly at the defector bursar. "Of course the Judas watched our postern in the dark! Yes, I moved the silver coffers to the Seine barges before Philip’s bailiffs arrived!"',
      crackDelta: 26,
      unlockFacts: ['b_truth'],
      note: 'Floyran’s midnight sighting forces de Molay to concede the pre-raid silver evacuation.',
    },
    {
      id: 'r5-molay-absolution',
      pair: ['m3', 'ev-chinon'],
      speakerNpcId: 'molay',
      revisedSlipId: 'm3',
      action: 'REVISE_ALIBI',
      newSummary: 'Recanted tortured confession before papal envoys',
      newText:
        '"I hid my Chinon oath only because Nogaret threatened to burn our surviving brothers... Before three papal cardinals I swore my Paris confession was wrung out by iron torture, and they absolved us."',
      fallbackDialogue:
        'De Molay’s voice rings with sudden iron. "I denied the Chinon charter only to shield our imprisoned knights! Three papal cardinals examined my wounds, heard my retraction, and absolved the Order!"',
      crackDelta: 24,
      unlockFacts: ['a_truth'],
      note: 'The Chinon Parchment exposes de Molay’s formal retraction of his tortured Paris confession and papal absolution.',
      bluff: {
        breakGuardMax: 45,
        breakCrackMin: 40,
        newSummary: 'Claims Chinon was routine pastoral penance only',
        newText:
          '"Every imprisoned knight seeks ordinary priestly confession when locked in stone towers. Three cardinals hearing prayers at Chinon Castle does not overturn a signed Parisian court roll."',
        fallbackDialogue:
          'De Molay folds his hands with quiet gravity. "A prisoner asking cardinals for routine confession and absolution is a matter of the soul, Notary—not a formal legal retraction."',
        crackDelta: 15,
        guardDrop: 10,
        note: 'De Molay deflects the Chinon inquiry as routine pastoral confession, keeping his composure intact.',
      },
    },
    {
      id: 'r6-nogaret-secret',
      pair: ['n3', 'n4'],
      speakerNpcId: 'nogaret',
      revisedSlipId: 'n3',
      action: 'COUNTER_ACCUSE',
      accuseNpcId: 'floyran',
      newSummary: 'Signed Floyran’s September grant after his visit',
      newText:
        '"Yes, my September warrant ledger grants Floyran a Languedoc pension—only because that greedy bursar crept to my chancery door a full month early begging to sell his Order’s vault deeds!"',
      fallbackDialogue:
        'Nogaret snaps his ledger shut, eyes blazing at Floyran. "Fine! I inked his Languedoc pension in September—because this treacherous bursar came knocking at my chancery door a full month before the raid!"',
      crackDelta: 30,
      unlockFacts: ['c_truth'],
      note: 'Nogaret’s September warrant ledger breaks his clean-hands claim; he now reveals Floyran came to the chancery a full month early.',
    },
    {
      id: 'r7-nogaret-orders',
      pair: ['n2', 'ev-orders'],
      speakerNpcId: 'nogaret',
      revisedSlipId: 'n2',
      action: 'REVISE_ALIBI',
      newSummary: 'Sealed nationwide arrest writs a month early',
      newText:
        '"The September fourteenth date leaves no maneuver... I drafted and wax-sealed King Philip’s arrest writs a full month ahead so every bailiff would strike simultaneously and erase the Crown’s debts."',
      fallbackDialogue:
        'Nogaret’s pale cheek twitches beside the fleur-de-lis wax. "September fourteenth—yes, I sealed every writ a full month in advance so the Temple’s gold would fall to the Crown in a single dawn!"',
      crackDelta: 28,
      unlockFacts: ['c_truth'],
      note: 'The September 14 royal writ proves the nationwide arrests were planned a month early to wipe out Crown debts.',
      bluff: {
        breakGuardMax: 45,
        breakCrackMin: 45,
        newSummary: 'Claims scribes reuse pre-dated parchment blanks',
        newText:
          '"Chancery clerks routinely copy urgent decrees onto pre-dated royal parchment blanks prepared at the start of autumn. A September heading on a Friday writ reflects clerical thrift, not premeditation."',
        fallbackDialogue:
          'Nogaret smiles thinly. "Chancery clerks draft urgent orders onto pre-dated parchment stock prepared each September. An old heading proves royal thrift, Notary, nothing more."',
        crackDelta: 15,
        guardDrop: 10,
        note: 'Nogaret smoothly explains away the September 14 date as recycled chancery parchment stock.',
      },
    },
    {
      id: 'r8-floyran-september',
      pair: ['e1', 'n3'],
      requiresRules: ['r6-nogaret-secret'],
      speakerNpcId: 'floyran',
      revisedSlipId: 'e1',
      action: 'COUNTER_ACCUSE',
      accuseNpcId: 'nogaret',
      newSummary: 'Summoned by Nogaret in September for debt files',
      newText:
        '"He lies—I did not creep to him! Nogaret summoned me secretly in mid-September, dangled a royal pardon over my debts, and commanded me to copy the Temple’s vault ledgers before the October arrest!"',
      fallbackDialogue:
        'Floyran’s voice cracks in panic. "I never begged at his door! Nogaret summoned me in September, promised me full pardon and Languedoc rents, and ordered me to map every Temple vault!"',
      crackDelta: 26,
      unlockFacts: ['d_truth'],
      note: 'Triggered by Nogaret’s revised September claim: Floyran breaks his Thursday-conscience alibi and exposes Nogaret’s September recruitment.',
    },
    {
      id: 'r9-floyran-keys',
      pair: ['e3', 'ev-orders'],
      speakerNpcId: 'floyran',
      revisedSlipId: 'e3',
      action: 'REVISE_ALIBI',
      newSummary: 'Copied preceptory key charts for royal bailiffs',
      newText:
        '"That cursive key chart pinned to the arrest writ is mine... I traced every preceptory lock and treasury corridor for Nogaret’s bailiffs in exchange for my royal pardon."',
      fallbackDialogue:
        'Floyran recoils from the pinned parchment chart. "That is my bursar’s hand... I drew the preceptory key chart and strongroom locks so the king’s bailiffs could storm the keep at dawn."',
      crackDelta: 28,
      unlockFacts: ['d_truth'],
      note: 'Floyran’s handwritten preceptory key chart pinned to the arrest orders exposes his paid betrayal.',
    },
  ],
  facts: [
    {
      id: 'A',
      question: 'Were the Templar heresy confessions voluntary or wrung out by royal torture?',
      initialVersionIds: ['a_official'],
      versions: [
        {
          id: 'a_official',
          text: 'Grand Master de Molay confessed freely before Paris inquisitors to hidden idolatry.',
          isTruth: false,
          isOfficial: true,
        },
        {
          id: 'a_scapegoat',
          text: 'Defector Bursar Floyran fabricated the heresy articles alone without royal coercion.',
          isTruth: false,
          scapegoat: true,
        },
        {
          id: 'a_truth',
          text: 'Royal torturers broke de Molay in the cellar, and papal cardinals at Chinon later absolved the Order.',
          isTruth: true,
        },
      ],
      history: [
        { book: 'The Chinon Parchment', versionId: 'a_truth', note: 'Records papal cardinals absolving de Molay after noting his coerced Paris confession.' },
        { book: 'Paris Trial Transcripts', versionId: 'a_truth', note: 'Preserves de Molay’s stunned protests and later repudiation of his tortured testimony.' },
        { book: 'Royal Chancery Edict', versionId: 'a_official', note: 'King Philip’s proclamation broadcast the coerced October confessions across Europe.' },
      ],
    },
    {
      id: 'B',
      question: 'What became of the Paris Temple’s silver bullion before Friday’s dawn raid?',
      initialVersionIds: ['b_official'],
      versions: [
        {
          id: 'b_official',
          text: 'Royal bailiffs seized the intact Temple treasury inside Paris to settle war accounts.',
          isTruth: false,
          isOfficial: true,
        },
        {
          id: 'b_truth',
          text: 'De Molay quietly evacuated twelve wagons of Temple silver out the Seine postern two nights earlier.',
          isTruth: true,
        },
      ],
      history: [
        { book: 'Chronicle of Guillaume de Nangis', versionId: 'b_truth', note: 'Reports widespread accounts of Temple bullion spirited away before the Friday sweep.' },
        { book: 'Paris Trial Transcripts', versionId: 'b_truth', note: 'Witness Jean de Châlon later testified under oath that wagons of treasure left Paris before dawn.' },
        { book: 'Royal Treasury Rolls', versionId: 'b_official', note: 'Recorded meager silver yields from the Paris Keep compared to King Philip’s expectations.' },
      ],
    },
    {
      id: 'C',
      question: 'Did the October 13 arrests follow urgent heresy news or a month-old seizure plot?',
      initialVersionIds: ['c_official'],
      versions: [
        {
          id: 'c_official',
          text: 'Keeper Nogaret acted in sudden haste upon fresh Parisian denunciations three nights prior.',
          isTruth: false,
          isOfficial: true,
        },
        {
          id: 'c_truth',
          text: 'Nogaret drafted and sealed the nationwide arrest writs on September 14 to wipe out royal debts.',
          isTruth: true,
        },
      ],
      history: [
        { book: 'Chronicle of Guillaume de Nangis', versionId: 'c_truth', note: 'Explicitly records secret royal arrest letters dispatched weeks ahead to every bailliage.' },
        { book: 'Pastoralis Praeeminentiae', versionId: 'other', note: 'Pope Clement V initially protested Philip IV’s unilateral raid before issuing his own seizure bull.' },
        { book: 'Royal Chancery Proclamation', versionId: 'c_official', note: 'Claimed King Philip struck as a reluctant defender of Christendom against sudden scandal.' },
      ],
    },
    {
      id: 'D',
      question: 'Why did Esquieu de Floyran surrender the Temple’s secret ledgers and key charts?',
      initialVersionIds: ['d_official'],
      versions: [
        {
          id: 'd_official',
          text: 'Floyran stepped forward on Thursday eve purely from pious horror at hidden heresy.',
          isTruth: false,
          isOfficial: true,
        },
        {
          id: 'd_truth',
          text: 'Nogaret recruited Floyran in September with a sealed royal pardon and promised Temple estates.',
          isTruth: true,
        },
      ],
      history: [
        { book: 'Paris Trial Transcripts', versionId: 'd_truth', note: 'Surviving royal letters show Esquieu de Floyran later petitioning the Crown for promised rewards.' },
        { book: 'Pastoralis Praeeminentiae', versionId: 'd_official', note: 'Cites denunciations laid before royal officers without detailing the informer’s promised pension.' },
        { book: 'Modern Scholarship', versionId: 'd_truth', note: 'Historians recognize Floyran as a disgraced informer seeking royal pardon and financial reward.' },
      ],
    },
  ],
  endings: {
    truth: {
      stamp: 'VERITAS\nSEALED',
      grade: 'Rank S · Iron Quill',
      gradeCode: 'S',
      title: 'The Unsealed Chinon Roll',
      body: 'You pierce every interlocking oath before sunrise: the tortured Paris cellar, the papal absolution at Chinon, de Molay’s twelve vanished silver wagons, Nogaret’s month-old September arrest writs, and Floyran’s purchased betrayal.',
      aftermath:
        'Your crimson-sealed notary copy is spirited away into the papal archive—preserving for centuries the true anatomy of a bankrupt crown destroying Europe’s wealthiest military order.',
      artKey: 'templar_end_truth',
    },
    curved: {
      stamp: 'CROWN\nDECREE',
      grade: 'Rank A · Diplomatic Quill',
      gradeCode: 'A',
      title: 'The Parchment Buried in Stone',
      body: 'You uncovered the month-old writs, the bribed bursar, and the cellar rack, yet your hand inscribed the Crown’s orthodox indictment to avert open schism with France. Nogaret folds the Chinon Charter out of sight with a cold bow.',
      aftermath:
        'Seven centuries will pass before dust-covered clerks unearth the hidden absolution inside the Vatican vaults.',
      artKey: 'templar_end_curved',
    },
    scapegoat: {
      stamp: 'BURSAR\nCONDEMNED',
      grade: 'Rank B · Scapegoat Docket',
      gradeCode: 'B',
      title: 'One Informer Takes the Blame',
      body: 'You accepted de Molay’s furious revision and pinned the entire heresy fabrication on Esquieu de Floyran alone. Keeper Nogaret quietly pockets the September warrant ledger while the royal bailiffs keep every seized preceptory.',
      aftermath:
        'Dragged down the snowy steps, Floyran shouts through the wind: "I copied the locks, Notary—but could one disgraced bursar seal arrest writs across all of France a month before dawn?"',
      artKey: 'templar_end_scapegoat',
    },
    sealed: {
      stamp: 'DOSSIER\nSEALED',
      grade: 'Rank C · Unresolved Riddle',
      gradeCode: 'C',
      title: 'Ashes Before the Temple Keep',
      body: 'All ten wax tapers have guttered out inside the freezing Paris chamber, leaving only royal proclamations and unanswered margins. Friday the Thirteenth passes into legend wrapped in smoke.',
      aftermath:
        'Counsel for a fresh vigil: once a relic forces a witness to revise his testimony, check whether his new excuse now shatters another witness’s previously spotless alibi.',
      artKey: 'templar_end_sealed',
    },
    partial: {
      stamp: 'HALF\nCHRONICLE',
      grade: 'Rank B · Partial Record',
      gradeCode: 'B',
      title: 'Snow Over the Seine',
      body: 'You cracked part of the royal plot before daybreak, yet crucial seals remained locked behind chancery composure. The Commission Roll closes with jagged half-truths beside King Philip’s decrees.',
      aftermath:
        'Counsel for a fresh vigil: trace every counter-accusation carefully—breaking one alibi often exposes a brand-new contradiction on that very same card.',
      artKey: 'templar_end_partial',
    },
  },
};
