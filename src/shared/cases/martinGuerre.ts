import type { CaseDefinition } from '../types';

/**
 * Night 3 · Magistrate's Docket · Tier 1 (Novice Scribe)
 * The Return of Martin Guerre (1560 · Toulouse)
 *
 * Historical Sources:
 * - Jean de Coras, Arrest Memorable (1561)
 * - Guillaume Le Sueur, Admiranda Historia (1561)
 * - Michel de Montaigne, Essays (Of Cripples, Book III, Ch. 11)
 * - Parliament of Toulouse Court Rolls (Registres du Parlement de Toulouse, 1560)
 */
export const MARTIN_GUERRE_CASE: CaseDefinition = {
  id: 'martin-guerre',
  title: 'The Return of Martin Guerre',
  subtitle: 'A Stolen Name Before the Parlement of Toulouse',
  eraLine: '1560 · Toulouse · Languedoc',
  locationLine: 'Parlement of Toulouse & Village of Artigat',
  chroniclerRole: 'Reporting Counsellor of the Parlement of Toulouse',
  mission:
    'Resolve four disputed questions surrounding the claimed return of Martin Guerre before sealing the Arrest Memorable.',
  briefingSummary:
    'Eight years after young Basque farmer Martin Guerre vanished from Artigat, a warm-voiced stranger walked through the door reciting secret wedding memories and lived beside Bertrande de Rols for three peaceful years. Now Uncle Pierre Guerre denounces him as the Gascon rogue Arnaud du Tilh—yet every witness before the Toulouse court hides half the truth behind three stubborn relics.',
  verdictLead:
    'The crimson wax of Toulouse binds life, land, and honor tonight. Enter only facts proven during examination; unproven doubts must stand under the initial court claim or remain unresolved.',
  chronicleTitle: 'Arrest Memorable · Parlement de Toulouse',
  backdropKey: 'guerre_cover',
  openingShots: [
    {
      artKey: 'guerre_open_1',
      caption: 'Toulouse, September 1560. Dawn mist curls around the brick gables of the high court.',
    },
    {
      artKey: 'guerre_open_2',
      caption: 'For three years a whole village called this eloquent stranger Martin Guerre—until the rents came due.',
    },
    {
      artKey: 'guerre_open_3',
      caption: 'Wife, uncle, and claimant each swear before God. Light the wax tapers, Chronicler.',
    },
  ],
  bgmTheme: 'magistrate-court',
  weatherTheme: 'dawn-mist',
  difficultyTier: 1,
  category: 'magistrate',
  eraYear: 1560,
  historicalIntro:
    'In 1548 Martin Guerre abandoned his wife Bertrande de Rols and his family farm in Artigat. Eight years later a silver-tongued man appeared claiming to be Martin, won over the household with uncanny personal memories, and fathered a child before Uncle Pierre accused him of being the Gascon impostor Arnaud du Tilh. Even after the one-legged true Martin arrived at Toulouse, judge Jean de Coras and essayist Michel de Montaigne wrestled with how far Bertrande and Pierre had known the truth.',
  historicalRecords: [
    {
      id: 'rec-coras',
      bookTitle: 'Arrest Memorable du Parlement de Tholose',
      authorEra: 'Jean de Coras · 1561',
      stanceLabel: 'The Trial Judge’s Official Commentary',
      excerpt:
        '“The prisoner spoke so fluently of marriage secrets and Basque customs that forty witnesses swore he was Martin, until physical measurements and the wooden-legged soldier undid him.”',
      modernNote:
        'Presiding rapporteur Jean de Coras marveled at Arnaud’s astonishing memory while acquitting Bertrande on the compassionate grounds of female deception.',
    },
    {
      id: 'rec-lesueur',
      bookTitle: 'Admiranda Historia de Pseudo-Martino',
      authorEra: 'Guillaume Le Sueur · 1561',
      stanceLabel: 'Contemporary Languedoc Court Chronicle',
      excerpt:
        '“For nearly three harvests Uncle Pierre embraced the newcomer as his nephew, breaking into open fury only after the claimant demanded an accounting of eight years’ estate revenues.”',
      modernNote:
        'Written by a Toulouse legal observer present at the trial, Le Sueur emphasizes the bitter land and rent feud between Pierre Guerre and Arnaud.',
    },
    {
      id: 'rec-montaigne',
      bookTitle: 'Essays (Of Cripples, Book III, Ch. 11)',
      authorEra: 'Michel de Montaigne · 1588',
      stanceLabel: 'Philosophical Skepticism of Certainty',
      excerpt:
        '“I saw the impostor Martin Guerre tried at Toulouse; Coras’s sentence seemed to me somewhat bold, for human testimony is too slippery to hang a man without doubt.”',
      modernNote:
        'Montaigne attended the Toulouse proceedings in person and questioned how cleanly the magistrates could untangle collusion, self-interest, and mistaken memory.',
    },
    {
      id: 'rec-rolls',
      bookTitle: 'Parliament of Toulouse Court Rolls',
      authorEra: 'Registres du Parlement de Toulouse · 1560',
      stanceLabel: 'Depositions of Rieux & Artigat Artisans',
      excerpt:
        '“The village cobbler produced Martin Guerre’s walnut last of twelve points, whereas the accused stood barely nine points; the parish barber noted a missing brow scar.”',
      modernNote:
        'The surviving Languedoc judicial registers document how modest village craft records—a cobbler’s shoe last and a surgeon’s scar note—outweighed eloquent rhetoric.',
    },
  ],
  glossary: [
    { term: 'Parlement of Toulouse', meaning: 'Sovereign royal appellate court of Languedoc holding supreme criminal jurisdiction over Artigat.' },
    { term: 'Artigat', meaning: 'Prosperous farming village south of Toulouse where the Basque Guerre family settled and held grain lands.' },
    { term: 'Wooden Shoe Last', meaning: 'Carved wooden foot form kept by village cobblers to shape custom leather shoes for each patron.' },
    { term: 'French Points', meaning: 'Sixteenth-century shoemaker measure used across France; three points equal nearly an inch of length.' },
    { term: 'Pansette', meaning: 'Gascon nickname ("Little Belly") by which neighbors in Sajas knew the clever rogue Arnaud du Tilh.' },
    { term: 'Livres Tournois', meaning: 'Standard royal French money of account used in notarized harvest leases and dowry contracts.' },
  ],
  candles: 10,
  timeSlots: [
    { label: 'First Arrival', clock: 'Summer 1556', caption: 'The Artigat Threshold', artKey: 'guerre_slot_0' },
    { label: 'Quiet Harvests', clock: '1557–1558', caption: 'Hearth & Cobbler’s Shop', artKey: 'guerre_slot_1' },
    { label: 'Rent Quarrel', clock: 'Spring 1559', caption: 'Notary’s Table at Rieux', artKey: 'guerre_slot_2' },
    { label: 'The High Bench', clock: 'Sept 1560', caption: 'Parlement of Toulouse', artKey: 'guerre_slot_3' },
  ],
  npcs: [
    {
      id: 'arnaud',
      name: 'Arnaud du Tilh',
      title: 'Claimant to Martin Guerre’s Name',
      shortDesc: 'Silver-tongued Gascon known in Sajas as Pansette, dazzling the bench with intimate memories.',
      historical: true,
      portraitKey: 'guerre_npc_arnaud',
      initialCrack: 15,
      initialGuard: 60,
      secretMotive: 'Concealing that he learned Martin’s youth from Basque veterans in Picardy and assumed the name to claim Artigat.',
      confessText:
        'Arnaud’s charming poise finally crumbles before the bench. "Mercy, Messieurs! I am Arnaud du Tilh of Sajas, not Martin Guerre! Two Basque soldiers in Picardy mistook me for him and spilled every tale of Artigat—I learned the name, won Bertrande’s heart, and dared to live another man’s life!"',
      confessFacts: ['a_truth'],
      missLine:
        '"Look closer, Counsellor—those two records do not contradict my birthright. A husband’s memory outlives village gossip."',
    },
    {
      id: 'pierre',
      name: 'Pierre Guerre',
      title: 'Patriarch & Estate Guardian',
      shortDesc: 'Gruff Basque uncle who welcomed the claimant for two years before crying impostor at Rieux.',
      historical: true,
      portraitKey: 'guerre_npc_pierre',
      initialCrack: 20,
      initialGuard: 60,
      secretMotive: 'Hiding the sealed grain tally proving he skimmed four hundred livres of Artigat rents and stayed silent until sued.',
      secretSlipId: 'p4',
      secretUnlockSummary: 'Produces his hidden wheat-rent tally',
      secretUnlockText:
        '"If that Gascon rogue dares slander my stewardship before Toulouse, behold my private grain tally—I kept Artigat’s surplus wheat safe in my own granary while Martin roamed Spain!"',
      secretUnlockFacts: [],
      confessText:
        'Pierre slams his gnarled fist onto the oak rail. "Enough! Yes, I doubted the man’s Basque accent in the second harvest—yet while he left my granary ledgers alone, Artigat stayed peaceful! Only when he sued me at Rieux for four hundred livres of wheat did I swear to break him!"',
      confessFacts: ['c_truth'],
      missLine:
        '"Nonsense, Counsellor! Those two entries hold no quarrel. Stop poking at an honest uncle and hang the thief!"',
    },
    {
      id: 'bertrande',
      name: 'Bertrande de Rols',
      title: 'Wife of Martin Guerre',
      shortDesc: 'Proud Artigat matron who lived three tender years beside the claimant before signing Pierre’s charge.',
      historical: true,
      portraitKey: 'guerre_npc_bertrande',
      initialCrack: 20,
      initialGuard: 45,
      secretMotive: 'Hiding that she spotted the missing scythe scar and narrower shoes early on, yet chose peace over ruin.',
      confessText:
        'Bertrande bows her head, tears glistening along her linen wimple. "Judge me gently, Counsellor. Within weeks I saw the missing scythe scar and ordered narrower nine-point shoes—yet he treated me with kindness Martin never showed, until Uncle Pierre locked my door and threatened my dowry!"',
      confessFacts: ['d_truth'],
      missLine:
        '"Forgive me, Counsellor, yet those two statements agree in full. A lonely wife does not betray her own oath lightly."',
    },
  ],
  relatedFigures: [
    {
      id: 'real_martin',
      name: 'Martin Guerre',
      title: 'One-Legged Basque Soldier',
      relationTag: 'Returned from Flanders',
      portraitKey: 'guerre_rel_martin',
      bio: 'Born in Hendaye, fled Artigat in 1548 after a grain theft quarrel, lost a leg at Saint-Quentin, and reappeared in Toulouse.',
    },
    {
      id: 'jean_coras',
      name: 'Jean de Coras',
      title: 'Parlement Rapporteur',
      relationTag: 'Presiding Magistrate',
      portraitKey: 'guerre_rel_coras',
      bio: 'Renowned humanist jurist who examined more than one hundred witnesses and authored the celebrated Arrest Memorable.',
    },
    {
      id: 'cobbler',
      name: 'Master Jean the Cobbler',
      title: 'Artigat Shoemaker',
      relationTag: 'Keeper of the Last',
      portraitKey: 'guerre_rel_cobbler',
      bio: 'Village artisan who preserved Martin Guerre’s twelve-point walnut shoe last and quietly stitched nine-point boots in 1557.',
    },
    {
      id: 'barber',
      name: 'Master Antoine',
      title: 'Parish Barber-Surgeon',
      relationTag: 'Keeper of Scar Ledger',
      portraitKey: 'guerre_rel_barber',
      bio: 'Artigat healer who recorded young Martin’s crescent scythe gash and flattened left thumbnail in the 1545 parish roll.',
    },
  ],
  slips: [
    {
      id: 'u1',
      npcId: 'arnaud',
      timeIndex: 0,
      summary: 'Recognized every Artigat lane from youth',
      location: 'Artigat Village Gate',
      present: ['Arnaud', 'Bertrande', 'Pierre'],
      originalText:
        '"When I walked back into Artigat in summer, I named every neighbor from childhood memory without ever hearing Basque tales in Picardy."',
    },
    {
      id: 'u2',
      npcId: 'arnaud',
      timeIndex: 1,
      summary: 'Claims Martin’s old wooden last still fits',
      location: 'Artigat Cobbler’s Shop',
      present: ['Arnaud', 'Master Jean'],
      originalText:
        '"Eight years of wet army boots shrank my heels slightly, yet my feet still fit young Martin Guerre’s old carved walnut last neatly."',
    },
    {
      id: 'u3',
      npcId: 'arnaud',
      timeIndex: 2,
      summary: 'Never touched Basque freehold land titles',
      location: 'Notary’s Table at Rieux',
      present: ['Arnaud', 'Pierre'],
      originalText:
        '"At Rieux I asked Uncle Pierre only for modest family peace and never attempted to sell or audit Artigat’s inherited Basque freehold lands."',
    },
    {
      id: 'u4',
      npcId: 'arnaud',
      timeIndex: 3,
      summary: 'Bears every boyhood mark from Artigat',
      location: 'Parlement of Toulouse',
      present: ['Arnaud', 'Bertrande', 'Pierre'],
      originalText:
        '"Inspect my face and hands before this bench, Messieurs—every boyhood scythe scar and thumbnail mark from Martin’s youth remains plain upon me."',
    },
    {
      id: 'p1',
      npcId: 'pierre',
      timeIndex: 0,
      summary: 'Doubted the stranger’s voice at first',
      location: 'Artigat Farmhouse',
      present: ['Pierre', 'Arnaud'],
      originalText:
        '"From the very first afternoon this glib stranger crossed our stone threshold, his Gascon cadence troubled my ear and roused my deepest suspicion."',
    },
    {
      id: 'p2',
      npcId: 'pierre',
      timeIndex: 1,
      summary: 'Kept every bushel of wheat in trust',
      location: 'Artigat Granary',
      present: ['Pierre'],
      originalText:
        '"During Martin’s eight absent harvests I guarded his wheat fields like sacred trust and never diverted a single livre into my own coffers."',
    },
    {
      id: 'p3',
      npcId: 'pierre',
      timeIndex: 2,
      summary: 'Denounced the fraud out of pure honor',
      location: 'Rieux Courthouse',
      present: ['Pierre', 'Bertrande'],
      originalText:
        '"I brought criminal charges at Rieux solely for family honor after a passing soldier from Rochefort warned me Martin had lost a leg."',
    },
    {
      id: 'p4',
      npcId: 'pierre',
      timeIndex: 3,
      summary: 'Sealed grain ledger inside his cloak',
      location: 'Parlement of Toulouse',
      present: ['Pierre'],
      originalText:
        '"Pierre clutches a wax-tied farm account book hidden inside his wool cloak, refusing to open its harvest columns while his composure holds."',
      locked: true,
      unlockHint:
        'His patriarchal composure remains too stiff to open that hidden account book. Force another witness to accuse him directly.',
    },
    {
      id: 'b1',
      npcId: 'bertrande',
      timeIndex: 0,
      summary: 'Too overjoyed to notice any scars',
      location: 'Artigat Threshold',
      present: ['Bertrande', 'Arnaud'],
      originalText:
        '"After eight bitter summers alone, sheer joy misted my eyes when he returned, so I never thought to inspect his brow for scars."',
    },
    {
      id: 'b2',
      npcId: 'bertrande',
      timeIndex: 1,
      summary: 'Ordered narrower nine-point shoes in secret',
      location: 'Artigat Cobbler’s Shop',
      present: ['Bertrande', 'Master Jean'],
      originalText:
        '"In the second harvest I quietly paid Master Jean to stitch narrower nine-point leather shoes because Martin’s old wooden boots pinched too loosely."',
    },
    {
      id: 'b3',
      npcId: 'bertrande',
      timeIndex: 2,
      summary: 'Never coached the stranger on family lore',
      location: 'Artigat Hearth',
      present: ['Bertrande', 'Arnaud'],
      originalText:
        '"Every detail he spoke of our wedding night came from his own lips alone; I never whispered household clues before Pierre’s court complaint."',
    },
    {
      id: 'b4',
      npcId: 'bertrande',
      timeIndex: 3,
      summary: 'Never suspected his size until Toulouse',
      location: 'Parlement of Toulouse',
      present: ['Bertrande', 'Pierre'],
      originalText:
        '"Before this high bench I swear I never measured his foot against Martin’s walnut last and believed him wholly until Uncle Pierre spoke."',
    },
  ],
  evidences: [
    {
      id: 'ev-last',
      title: 'The Cobbler’s Wooden Last',
      shortLabel: 'Martin’s 12-point walnut last vs claimant’s 9-point foot',
      artKey: 'guerre_ev_last',
      detail:
        'Master Jean’s preserved 1548 walnut shoe last for Martin Guerre measures twelve French points; the claimant’s foot measures barely nine points, and the cobbler’s margin note records Bertrande paying for nine-point boots in 1557.',
    },
    {
      id: 'ev-deed',
      title: 'Artigat Land Deed',
      shortLabel: 'Arnaud’s rent lawsuit predates Pierre’s charge by 11 days',
      artKey: 'guerre_ev_deed',
      detail:
        'A notarized 1559 Rieux freehold deed showing the claimant selling Basque acreage and demanding eight years of withheld wheat rents from Pierre Guerre—filed exactly eleven days before Pierre cried impostor.',
    },
    {
      id: 'ev-scar',
      title: 'The Old Scythe Scar Record',
      shortLabel: '1545 parish roll notes brow crescent & flat thumbnail',
      artKey: 'guerre_ev_scar',
      detail:
        'The Artigat parish barber-surgeon’s 1545 ledger logs a jagged crescent scythe scar above Martin Guerre’s left brow—stitched with young Bertrande holding the basin—plus a crushed left thumbnail absent from the claimant.',
    },
  ],
  contradictions: [
    {
      id: 'r1-arnaud-scar',
      pair: ['u4', 'ev-scar'],
      speakerNpcId: 'arnaud',
      revisedSlipId: 'u4',
      action: 'COUNTER_ACCUSE',
      accuseNpcId: 'pierre',
      newSummary: 'Missing scars; claims Bertrande coached him & Pierre stole',
      newText:
        '"My brow is smooth, yes—Bertrande whispered her husband’s private wedding secrets to me the first evening so we could live in peace, while Uncle Pierre happily kept quiet until I audited his stolen rents!"',
      fallbackDialogue:
        'Arnaud’s smooth grin stiffens at the parish ledger. "No scar marks my brow, fine! Bertrande herself whispered every wedding secret to me on night one—and Uncle Pierre smiled beside us until I demanded his stolen rents!"',
      crackDelta: 30,
      unlockFacts: ['b_scapegoat'],
      note: 'The missing scythe scar shatters Arnaud’s physical claim; he shifts blame onto Bertrande and accuses Pierre of rent theft.',
    },
    {
      id: 'r2-bertrande-rebuttal',
      pair: ['b3', 'u4'],
      requiresRules: ['r1-arnaud-scar'],
      speakerNpcId: 'bertrande',
      revisedSlipId: 'b3',
      action: 'COUNTER_ACCUSE',
      accuseNpcId: 'arnaud',
      newSummary: 'Arnaud brought Picardy soldiers’ tales himself',
      newText:
        '"Liar! I never fed you Martin’s wedding secrets on night one—you arrived already repeating Basque camp stories stolen from soldiers in Picardy, then pried little habits from our village hearth!"',
      fallbackDialogue:
        'Bertrande rises, voice ringing across the chamber. "How dare you blame me, Arnaud! You walked through my gate spouting Martin’s youth from Picardy veterans—and only afterward fished for small household details!"',
      crackDelta: 22,
      unlockFacts: ['b_truth'],
      note: 'Bertrande refutes Arnaud’s coaching slander and exposes how he gathered Martin’s biography from Picardy veterans.',
    },
    {
      id: 'r3-arnaud-last',
      pair: ['u2', 'ev-last'],
      speakerNpcId: 'arnaud',
      revisedSlipId: 'u2',
      action: 'REVISE_ALIBI',
      newSummary: 'Admits twelve-point last is far too large',
      newText:
        '"Three full French points cannot shrink away in Flemish rain... my foot has never filled Martin Guerre’s twelve-point walnut last, because I am Arnaud du Tilh of Sajas."',
      fallbackDialogue:
        'Arnaud stares down at the carved walnut block, his voice dropping low. "No army boot shrinks a man’s bone by three full points... that twelve-point last belongs to Martin Guerre, not to me."',
      crackDelta: 28,
      unlockFacts: ['a_truth'],
      note: 'The three-point discrepancy on The Cobbler’s Wooden Last decisively exposes Arnaud du Tilh as an impostor.',
      bluff: {
        breakGuardMax: 45,
        breakCrackMin: 40,
        newSummary: 'Claims the cobbler swapped wooden lasts years ago',
        newText:
          '"Master Jean keeps fifty dusty walnut blocks stacked under his bench! Pulling down some plowman’s oversized twelve-point last after twelve years proves only an old cobbler’s muddled memory."',
        fallbackDialogue:
          'Arnaud chuckles lightly, leaning over the rail. "Master Jean stacks fifty dusty lasts beneath his bench, Counsellor. Fetching some taller neighbor’s block after twelve years proves only a cobbler’s bad eyesight."',
        crackDelta: 15,
        guardDrop: 10,
        note: 'Arnaud smoothly dismisses the walnut last as a cobbler’s mix-up, maintaining his composure.',
      },
    },
    {
      id: 'r4-arnaud-bertrande-shoes',
      pair: ['u2', 'b2'],
      speakerNpcId: 'arnaud',
      revisedSlipId: 'u2',
      action: 'REVISE_ALIBI',
      newSummary: 'Concedes he wore nine-point boots in 1557',
      newText:
        '"So Bertrande remembered those nine-point leather boots... very well, Martin’s old wooden last never fit me from the first autumn I set foot in Artigat."',
      fallbackDialogue:
        'Arnaud winces at Bertrande’s quiet testimony. "So she kept the cobbler’s measure in mind... yes, I wore nine-point leather from 1557 onward because Martin’s old shoes hung loose off my heels."',
      crackDelta: 25,
      unlockFacts: ['a_truth'],
      note: 'Bertrande’s 1557 cobbler order corroborates that the claimant’s feet were far smaller than Martin Guerre’s.',
    },
    {
      id: 'r5-arnaud-deed',
      pair: ['u3', 'ev-deed'],
      speakerNpcId: 'arnaud',
      revisedSlipId: 'u3',
      action: 'REVISE_ALIBI',
      newSummary: 'Admits forging Martin’s mark to sell land',
      newText:
        '"I pressed Martin Guerre’s mark onto that Rieux deed to liquidate the Basque strips and audit Pierre’s wheat rents before any real soldier marched home from Flanders."',
      fallbackDialogue:
        'Arnaud exhales sharply over the notarized parchment. "Yes, I signed that Rieux land deed in Martin’s name! I wanted to sell the outer fields and collect Pierre’s rents before the real Martin ever walked home."',
      crackDelta: 24,
      unlockFacts: ['a_truth'],
      note: 'The 1559 Artigat Land Deed exposes Arnaud trying to cash out the Guerre estate before detection.',
      bluff: {
        breakGuardMax: 45,
        breakCrackMin: 40,
        newSummary: 'Claims any true heir may audit his uncle’s farm',
        newText:
          '"What returning Basque husband would not demand an honest reckoning from an uncle who farmed his wheat for eight years? Filing a notary deed shows lawful ownership, not imposture."',
        fallbackDialogue:
          'Arnaud spreads his hands with theatrical poise. "Any returning heir asks his uncle for eight years of wheat rents, Counsellor. A notarized claim proves a rightful husband, not a rogue."',
        crackDelta: 15,
        guardDrop: 10,
        note: 'Arnaud reframes the Rieux land deed as an heir’s lawful audit without losing his poise.',
      },
    },
    {
      id: 'r6-pierre-deed',
      pair: ['p3', 'ev-deed'],
      speakerNpcId: 'pierre',
      revisedSlipId: 'p3',
      action: 'REVISE_ALIBI',
      newSummary: 'Filed impostor charges eleven days after rent suit',
      newText:
        '"Eleven days... blast the notary’s ink! I tolerated that silver-tongued rogue at our hearth until he dragged my wheat accounts before Rieux—then I swore to send him to the gallows!"',
      fallbackDialogue:
        'Pierre’s weathered face flushes crimson over the eleven-day gap. "Curse the notary’s date! Yes, I left him alone for two harvests until he sued me for eight years’ rents—only then did I cry impostor!"',
      crackDelta: 28,
      unlockFacts: ['c_truth'],
      note: 'The eleven-day timeline on the Artigat Land Deed proves Pierre denounced Arnaud only when his estate profits were threatened.',
      bluff: {
        breakGuardMax: 45,
        breakCrackMin: 45,
        newSummary: 'Claims the rent greed finally opened his eyes',
        newText:
          '"True Martin loved Basque soil and would never auction his father’s fields to strangers! That shameless notary deed simply confirmed the passing soldier’s warning about a Gascon thief."',
        fallbackDialogue:
          'Pierre folds his thick arms sternly. "True Martin would never sell Basque soil, Counsellor! That greedy notary deed merely proved the Rochefort soldier right—it was duty, not malice."',
        crackDelta: 15,
        guardDrop: 10,
        note: 'Pierre argues the land sale awakened his suspicions, keeping his stern composure intact.',
      },
    },
    {
      id: 'r7-pierre-secret',
      pair: ['p2', 'p4'],
      speakerNpcId: 'pierre',
      revisedSlipId: 'p2',
      action: 'COUNTER_ACCUSE',
      accuseNpcId: 'arnaud',
      newSummary: 'Skimmed 400 livres of Artigat wheat harvests',
      newText:
        '"Fine—four hundred livres of Martin’s wheat filled my own granary while I played guardian! Yet Arnaud du Tilh would have sold every Basque furrow had I not hauled him before Toulouse!"',
      fallbackDialogue:
        'Pierre slams the hidden grain ledger shut, teeth clenched. "Yes, I pocketed four hundred livres of wheat rents while Martin was gone! Still, that silver-tongued thief Arnaud stole a living man’s name!"',
      crackDelta: 30,
      unlockFacts: ['c_truth'],
      note: 'Pierre’s sealed granary ledger destroys his faithful-guardian alibi and proves his financial motive.',
    },
    {
      id: 'r8-bertrande-last',
      pair: ['b4', 'ev-last'],
      speakerNpcId: 'bertrande',
      revisedSlipId: 'b4',
      action: 'COUNTER_ACCUSE',
      accuseNpcId: 'pierre',
      newSummary: 'Knew the smaller foot; Pierre forced her complaint',
      newText:
        '"Master Jean’s margin note leaves me nowhere to hide... I knew his nine-point foot was never Martin’s, yet I kept quiet for peace until Uncle Pierre locked my chamber and forced my signature!"',
      fallbackDialogue:
        'Bertrande clasps her hands tightly, voice trembling. "Yes, I paid Master Jean for nine-point shoes knowing he was not Martin! I stayed silent for a kind roof—until Uncle Pierre threatened my dowry to make me sign!"',
      crackDelta: 32,
      unlockFacts: ['d_truth'],
      note: 'The cobbler’s 1557 notation proves Bertrande recognized the impostor early and signed Pierre’s complaint under pressure.',
    },
    {
      id: 'r9-bertrande-scar',
      pair: ['b1', 'ev-scar'],
      speakerNpcId: 'bertrande',
      revisedSlipId: 'b1',
      action: 'REVISE_ALIBI',
      newSummary: 'Held the basin in 1545; noticed missing brow scar',
      newText:
        '"I held Master Antoine’s copper basin in 1545 while he stitched Martin’s brow—I saw the smooth skin on his very first week back, and chose silence over destitute ruin."',
      fallbackDialogue:
        'Bertrande lowers her gaze over the 1545 barber roll. "You found my name beside the basin... yes, I saw the crescent scar was gone that first week, and I held my tongue to save my home."',
      crackDelta: 26,
      unlockFacts: ['d_truth'],
      note: 'The 1545 parish scar ledger proves Bertrande knew Martin’s brow wound intimately and spotted its absence immediately.',
    },
  ],
  facts: [
    {
      id: 'A',
      question: 'Is the eloquent claimant truly Martin Guerre or the Gascon impostor Arnaud du Tilh?',
      initialVersionIds: ['a_official'],
      versions: [
        {
          id: 'a_official',
          text: 'His flawless recall of Artigat customs proves he must be the true Martin Guerre.',
          isTruth: false,
          isOfficial: true,
        },
        {
          id: 'a_truth',
          text: 'The twelve-point walnut last and missing scythe scar expose him as Arnaud du Tilh.',
          isTruth: true,
        },
      ],
      history: [
        { book: 'Jean de Coras (Arrest Memorable)', versionId: 'a_truth', note: 'Records Arnaud’s final confession and execution before Martin’s house in Artigat.' },
        { book: 'Parliament of Toulouse Rolls', versionId: 'a_truth', note: 'Cites the cobbler’s three-point measurement gap and barber’s scar ledger as decisive proof.' },
        { book: 'Rieux Early Witnesses', versionId: 'a_official', note: 'Forty villagers initially swore under oath that his memory proved him Martin.' },
      ],
    },
    {
      id: 'B',
      question: 'How did the impostor know Martin’s intimate boyhood and wedding-night secrets?',
      initialVersionIds: ['b_official'],
      versions: [
        {
          id: 'b_official',
          text: 'Only a lawful husband could recall the hidden linen hose inside Bertrande’s cedar chest.',
          isTruth: false,
          isOfficial: true,
        },
        {
          id: 'b_scapegoat',
          text: 'Bertrande de Rols secretly coached a passing vagrant on night one to spite Uncle Pierre.',
          isTruth: false,
          scapegoat: true,
        },
        {
          id: 'b_truth',
          text: 'Arnaud learned Martin’s youth from Basque veterans in Picardy, then gleaned small hearth details.',
          isTruth: true,
        },
      ],
      history: [
        { book: 'Jean de Coras (Arrest Memorable)', versionId: 'b_truth', note: 'Details Arnaud’s confession that two soldiers in Picardy mistook him for Martin and told his life story.' },
        { book: 'Guillaume Le Sueur', versionId: 'b_truth', note: 'Notes Arnaud’s extraordinary ear for catching stray village remarks without revealing ignorance.' },
        { book: 'Michel de Montaigne', versionId: null, note: 'Treats the entire marvel of imposture as proof of how fragile courtroom certainty remains.' },
      ],
    },
    {
      id: 'C',
      question: 'Why did Uncle Pierre wait nearly three years before crying impostor at Rieux?',
      initialVersionIds: ['c_official'],
      versions: [
        {
          id: 'c_official',
          text: 'Pierre acted purely from family honor once a passing soldier from Rochefort warned him.',
          isTruth: false,
          isOfficial: true,
        },
        {
          id: 'c_truth',
          text: 'Pierre tolerated the impostor to hide 400 livres of skimmed wheat rents until Arnaud sued him.',
          isTruth: true,
        },
      ],
      history: [
        { book: 'Guillaume Le Sueur (Admiranda Historia)', versionId: 'c_truth', note: 'Links Pierre’s abrupt hostility directly to Arnaud’s demand for an estate rent audit.' },
        { book: 'Jean de Coras (Arrest Memorable)', versionId: 'c_truth', note: 'Notes the fierce civil litigation over Basque lands preceding the criminal accusation.' },
        { book: 'Pierre’s Rieux Petition', versionId: 'c_official', note: 'Framed the denunciation strictly as pious defense of an absent nephew’s honor.' },
      ],
    },
    {
      id: 'D',
      question: 'Was Bertrande de Rols wholly deceived, or did she knowingly shelter the impostor?',
      initialVersionIds: ['d_official'],
      versions: [
        {
          id: 'd_official',
          text: 'Bertrande was an innocent dupe fooled by an uncanny likeness until Toulouse opened her eyes.',
          isTruth: false,
          isOfficial: true,
        },
        {
          id: 'd_truth',
          text: 'Bertrande noticed the missing scar and smaller shoes early on, staying silent until Pierre forced her.',
          isTruth: true,
        },
      ],
      history: [
        { book: 'Jean de Coras (Arrest Memorable)', versionId: 'd_official', note: 'Acquitted Bertrande in law by treating her as wholly deceived by Arnaud’s craft.' },
        { book: 'Modern Historians (Natalie Zemon Davis)', versionId: 'd_truth', note: 'Argue Bertrande likely recognized the difference early and made a pragmatic pact for dignity and survival.' },
        { book: 'Michel de Montaigne', versionId: 'other', note: 'Expressed deep doubt that any judge could pierce the hidden heart of such a household.' },
      ],
    },
  ],
  endings: {
    truth: {
      stamp: 'VERITAS\nSEALED',
      grade: 'Rank S · Iron Quill',
      gradeCode: 'S',
      title: 'The Complete Arrest Memorable',
      body: 'You inscribe every inconvenient layer into the Toulouse register: Arnaud du Tilh’s stolen Picardy tales and nine-point foot, Pierre Guerre’s four hundred livres of skimmed wheat rents, and Bertrande’s quiet silence until her dowry was threatened.',
      aftermath:
        'Days later the one-legged true Martin limps into court, confirming your judgment to the letter. Michel de Montaigne leaves Toulouse marveling that one counsellor pierced pride, greed, and loneliness alike.',
      artKey: 'guerre_end_truth',
    },
    curved: {
      stamp: 'PARLEMENT\nDECREE',
      grade: 'Rank A · Diplomatic Quill',
      gradeCode: 'A',
      title: 'A Tidy Languedoc Judgment',
      body: 'You uncovered the household’s knotted motives, yet when lifting the quill you entered the neatest verdict for the parish rolls: a duped wife, an honorable uncle, and a simple marvel of memory. Uncle Pierre exhales quietly from the gallery.',
      aftermath:
        'Pierre’s hidden granary ledger stays locked in Artigat, and the published Arrest Memorable spares the family’s standing while burying the quiet truth beneath Languedoc parchment.',
      artKey: 'guerre_end_curved',
    },
    scapegoat: {
      stamp: 'WIFE\nCONDEMNED',
      grade: 'Rank B · Scapegoat Docket',
      gradeCode: 'B',
      title: 'Bertrande Bears the Blame Alone',
      body: 'You accepted Arnaud’s desperate claim that Bertrande de Rols coached a passing vagrant from night one to spite Uncle Pierre. The court turns its wrath on the quiet matron while Pierre’s stolen rents go unexamined.',
      aftermath:
        'Led from the bar in tears, Bertrande looks back toward the clerk’s desk: "Could a wife in Artigat teach a stranger Basque army tales from Picardy—or alter a cobbler’s wooden last?"',
      artKey: 'guerre_end_scapegoat',
    },
    sealed: {
      stamp: 'DOSSIER\nSEALED',
      grade: 'Rank C · Unresolved Riddle',
      gradeCode: 'C',
      title: 'Mist Over the Garonne',
      body: 'All ten wax tapers have burned down, leaving Toulouse with forty conflicting villagers and no settled truth. Even Montaigne shakes his head at how quickly certainty dissolves in court.',
      aftermath:
        'Counsel for a fresh vigil: set Arnaud du Tilh’s High Bench claim directly against The Old Scythe Scar Record, and watch whose composure breaks.',
      artKey: 'guerre_end_sealed',
    },
    partial: {
      stamp: 'HALF\nCHRONICLE',
      grade: 'Rank B · Partial Record',
      gradeCode: 'B',
      title: 'Half a Name in Artigat',
      body: 'You peeled back part of the Artigat masquerade before daybreak, yet stubborn composure kept the rest sealed. The Toulouse roll closes with sharp proofs stitched beside village alibis.',
      aftermath:
        'Counsel for a fresh vigil: counter-accusations shatter a patriarch’s guard and force hidden farm ledgers onto the clerk’s table.',
      artKey: 'guerre_end_partial',
    },
  },
};
