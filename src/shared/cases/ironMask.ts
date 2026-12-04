import type { CaseDefinition } from '../types';

/**
 * Night 8 · Chronicles & Lore · Tier 2 (Bailiff Trial)
 * The Man in the Iron Mask (1703 · Paris)
 *
 * Historical Sources:
 * - Du Junca's Bastille Journal (1698–1703)
 * - Saint-Mars–Louvois Correspondence (1681–1691)
 * - Voltaire, Le Siècle de Louis XIV (1751)
 * - Parish Register of Saint-Paul Paris (November 20, 1703)
 */
export const IRON_MASK_CASE: CaseDefinition = {
  id: 'iron-mask',
  title: 'The Man in the Iron Mask',
  subtitle: 'A Sleet-Chilled Audit After the Burial at Saint-Paul',
  eraLine: '1703 · Paris · Reign of Louis XIV',
  locationLine: 'The Bastille & Parish of Saint-Paul',
  chroniclerRole: 'Royal Inspector of the King’s Archives',
  mission:
    'Unravel four guarded mysteries surrounding the masked Bastille prisoner buried as "Marchioly" before sealing the royal dossier.',
  briefingSummary:
    'On November 19, 1703, the Bastille’s oldest masked prisoner collapsed after Mass and died by ten that night; within twenty-four hours he was buried at Saint-Paul under the name "Marchioly," his clothes burned and his cell walls scraped bare. Three witnesses guard the secret: Bastille Governor Bénigne Dauvergne de Saint-Mars, King’s Lieutenant Étienne du Junca, and Bastille chaplain Father Giraut.',
  verdictLead:
    'The King’s Archives will preserve only the sentences you seal with crimson wax tonight. Record facts proven during cross-examination; unproven doubts must keep the official parish notice or remain sealed.',
  chronicleTitle: 'Registre de la Bastille · Anno 1703',
  backdropKey: 'mask_cover',
  openingShots: [
    {
      artKey: 'mask_open_1',
      caption: 'Paris, November 1703. Freezing sleet strikes the Bastille towers as a masked prisoner breathes his last.',
    },
    {
      artKey: 'mask_open_2',
      caption: 'Next dusk he is buried at Saint-Paul as "Marchioly," while flames swallow his linen and scrapers strip his walls.',
    },
    {
      artKey: 'mask_open_3',
      caption: 'Three sworn officers shelter behind court protocol and quiet poise. Light the wax tapers, Chronicler.',
    },
  ],
  bgmTheme: 'chronicle-hall',
  weatherTheme: 'sleet',
  difficultyTier: 2,
  category: 'lore',
  eraYear: 1703,
  historicalIntro:
    'In September 1698, Governor Bénigne Dauvergne de Saint-Mars entered the Bastille accompanied by a mysterious prisoner he had guarded across Pignerol, Exilles, and Sainte-Marguerite for decades—his face concealed beneath a black velvet mask whenever moved. Upon the prisoner’s sudden death in November 1703, the parish of Saint-Paul buried him as "Marchioly, aged about forty-five," sparking three centuries of legend popularized by Voltaire as the Man in the Iron Mask.',
  historicalRecords: [
    {
      id: 'rec-dujunca',
      bookTitle: "Du Junca's Bastille Journal (1698–1703)",
      authorEra: 'Étienne du Junca · King’s Lieutenant · 1698–1703',
      stanceLabel: 'The Black Velvet Mask & Sudden Death',
      excerpt:
        '“Governor Saint-Mars arrived from the Isles of Sainte-Marguerite bringing an old prisoner from Pignerol, always masked in black velvet, whose name is never spoken; on November 19 he felt ill leaving Mass and died at ten.”',
      modernNote:
        'Du Junca’s private Bastille diary is the primary eyewitness anchor, proving the mask was black velvet rather than solid iron and logging the immediate burial.',
    },
    {
      id: 'rec-louvois',
      bookTitle: 'Saint-Mars–Louvois Correspondence',
      authorEra: 'Marquis de Louvois & Bénigne de Saint-Mars · 1681–1691',
      stanceLabel: 'Versailles Silence Orders from Pignerol',
      excerpt:
        '“Keep your longtime prisoner under strictest solitude so that no soul hears him speak of his past; if he utters a word outside necessity, silence him at once.”',
      modernNote:
        'State war-ministry dispatches document decades of extraordinary secrecy, special sedan chairs, and prohibitions against unsupervised contact.',
    },
    {
      id: 'rec-voltaire',
      bookTitle: 'Le Siècle de Louis XIV',
      authorEra: 'Voltaire · 1751',
      stanceLabel: 'Birth of the Iron Mask Legend',
      excerpt:
        '“An unknown prisoner of noble stature, wearing a mask whose chin-piece moved on steel springs, was treated with deference until his death and buried by night at Saint-Paul.”',
      modernNote:
        'Imprisoned in the Bastille himself in 1717, Voltaire transformed whispers of the velvet-masked captive into Europe’s most famous iron-mask enigma.',
    },
    {
      id: 'rec-saint-paul',
      bookTitle: 'Parish Register of Saint-Paul Paris',
      authorEra: 'Parish Registry of Saint-Paul · November 20, 1703',
      stanceLabel: 'The Burial of "Marchioly"',
      excerpt:
        '“On the twentieth day of November 1703 was interred in the cemetery of Saint-Paul one Marchioly, aged about forty-five years, deceased at the Bastille, in the presence of M. de Rosarges and M. Reilh.”',
      modernNote:
        'The surviving burial entry lists an impossible age of forty-five for a captive guarded since Pignerol and omits any true family estate or parish origin.',
    },
  ],
  glossary: [
    { term: 'The Bastille', meaning: 'Royal state fortress in eastern Paris holding high-secrecy prisoners by direct royal warrant.' },
    { term: 'Pignerol', meaning: 'Alpine fortress in Piedmont where Saint-Mars first took custody of the masked prisoner decades earlier.' },
    { term: 'Black Velvet Mask', meaning: 'Heavy black velvet hood-mask worn during prison transfers, later romanticized into solid iron.' },
    { term: 'Bertaudière Tower', meaning: 'Third-floor stone chamber of the Bastille assigned to the masked captive from 1698 until his death.' },
    { term: 'Marchioly', meaning: 'Alias inscribed in the Saint-Paul burial register on November 20, 1703, echoing the Italian diplomat Mattioli.' },
    { term: 'King’s Lieutenant', meaning: 'Deputy fortress commander overseeing daily Bastille logs, guards, and cell inspections.' },
  ],
  candles: 10,
  timeSlots: [
    { label: 'Arrival Watch', clock: 'Sept 1698', caption: 'Bastille Drawbridge', artKey: 'mask_slot_0' },
    { label: 'Mass Watch', clock: 'Nov 19 · 16:00', caption: 'Bastille Chapel', artKey: 'mask_slot_1' },
    { label: 'Death Watch', clock: 'Nov 19 · 22:00', caption: 'Bertaudière Tower', artKey: 'mask_slot_2' },
    { label: 'Burial Watch', clock: 'Nov 20 · 16:00', caption: 'Saint-Paul Cemetery', artKey: 'mask_slot_3' },
  ],
  npcs: [
    {
      id: 'saintmars',
      name: 'Bénigne Dauvergne de Saint-Mars',
      title: 'Governor of the Bastille',
      shortDesc: 'Aging, flint-eyed career jailer who guarded the captive for decades across four royal fortresses.',
      historical: true,
      portraitKey: 'mask_npc_saintmars',
      initialCrack: 15,
      initialGuard: 60,
      secretMotive: 'Concealing Versailles’s lifelong gag order, the false "Marchioly" burial alias, and the total cell purge.',
      confessText:
        'Saint-Mars sets his brass cane down with a harsh clatter. "Enough! He was my old Pignerol charge under Louvois’s lifelong black-velvet order—never forty-five, never named Marchioly! I passed that false name at the graveside and burned every cloth he touched by royal command!"',
      confessFacts: ['a_truth'],
      missLine:
        '"Those two folios match royal garrison regulation, Inspector. Do not waste wax chasing tavern fables."',
    },
    {
      id: 'dujunca',
      name: 'Étienne du Junca',
      title: 'King’s Lieutenant at the Bastille',
      shortDesc: 'Methodical deputy governor whose private leather journal recorded every prisoner entering the drawbridge.',
      historical: true,
      portraitKey: 'mask_npc_dujunca',
      initialCrack: 20,
      initialGuard: 60,
      secretMotive: 'Hiding his direct supervision of scraping the Bertaudière walls and melting pewter plates under Saint-Mars’s order.',
      secretSlipId: 'd4',
      secretUnlockSummary: 'Produces his sealed destruction tally sheet',
      secretUnlockText:
        '"If Governor Saint-Mars blames my diary for Paris whispers, read this destruction tally I sealed behind my ledger—I scraped his plaster walls and melted every pewter dish strictly on his signed Versailles directive!"',
      secretUnlockFacts: [],
      confessText:
        'Du Junca exhales heavily, unclasping his ink-stained cuff. "I obeyed the Governor’s written directive to the letter—we burned his mattress and garments, scraped the Bertaudière plaster down to raw stone, and melted every tin plate lest he had scratched his true name!"',
      confessFacts: ['c_truth'],
      missLine:
        '"My Bastille dates are kept with military exactitude, Inspector. Those two entries show no flaw."',
    },
    {
      id: 'giraut',
      name: 'Father Giraut',
      title: 'Bastille Chaplain & Burial Witness',
      shortDesc: 'Quiet fortress priest summoned hastily to administer final prayers before the prisoner died.',
      historical: true,
      portraitKey: 'mask_npc_giraut',
      initialCrack: 20,
      initialGuard: 45,
      secretMotive: 'Hiding that officers cut his last rites short so the dying man could never whisper his true identity.',
      confessText:
        'Father Giraut bows over his rosary, voice trembling. "Forgive my silence! For five years I blessed him behind a chapel screen, and as he lay dying Saint-Mars and Du Junca stood at the latch cutting my prayers to two minutes so he could never speak his name!"',
      confessFacts: ['d_truth'],
      missLine:
        '"Peace, Inspector. Those two accounts rest in harmony and hold no hidden stain."',
    },
  ],
  relatedFigures: [
    {
      id: 'louvois',
      name: 'François-Michel le Tellier, Marquis de Louvois',
      title: 'Secretary of State for War',
      relationTag: 'Architect of Secrecy',
      portraitKey: 'mask_rel_louvois',
      bio: 'Louis XIV’s formidable war minister whose secret dispatches dictated the black velvet mask and absolute silence.',
    },
    {
      id: 'rosarges',
      name: 'Major de Rosarges',
      title: 'Bastille Major',
      relationTag: 'Burial Signatory',
      portraitKey: 'mask_rel_rosarges',
      bio: 'Longtime officer under Saint-Mars who accompanied the coffin to Saint-Paul and signed the "Marchioly" burial entry.',
    },
    {
      id: 'reilh',
      name: 'Antoine Reilh',
      title: 'Surgeon Major of the Bastille',
      relationTag: 'Examined the Body',
      portraitKey: 'mask_rel_reilh',
      bio: 'Fortress surgeon who co-signed the burial ledger after the prisoner’s abrupt collapse following afternoon Mass.',
    },
    {
      id: 'dauger',
      name: 'Eustache Dauger',
      title: 'Shadowy Pignerol Captive',
      relationTag: 'Leading Historical Suspect',
      portraitKey: 'mask_rel_dauger',
      bio: 'Mysterious valet arrested in 1669 and transferred across every fortress under Saint-Mars—widely linked by modern historians to the velvet mask.',
    },
  ],
  slips: [
    {
      id: 'sm1',
      npcId: 'saintmars',
      timeIndex: 0,
      summary: 'Brought only routine state detainees in 1698',
      location: 'Bastille Drawbridge',
      present: ['Saint-Mars', 'Fortress Guard'],
      originalText:
        '"When I assumed command of the Bastille in September 1698, my carriage escorted only ordinary provincial captives transferred under standard paperwork."',
    },
    {
      id: 'sm2',
      npcId: 'saintmars',
      timeIndex: 1,
      summary: 'Denies any velvet mask or Louvois gag order',
      location: 'Bastille Chapel',
      present: ['Saint-Mars', 'Tower Sentries'],
      originalText:
        '"This detainee was a late provincial arrival under no special Versailles dispatch, walking barefaced to chapel without any black velvet mask or silence order."',
    },
    {
      id: 'sm3',
      npcId: 'saintmars',
      timeIndex: 2,
      summary: 'Swears the dead man was Marchioly, aged forty-five',
      location: 'Bertaudière Tower',
      present: ['Saint-Mars', 'Major de Rosarges'],
      originalText:
        '"Our deceased prisoner was truthfully an Italian clerk named Marchioly, barely forty-five years old, entered accurately upon the parish register after natural illness."',
    },
    {
      id: 'sm4',
      npcId: 'saintmars',
      timeIndex: 3,
      summary: 'Left the Bertaudière chamber untouched after burial',
      location: 'Saint-Paul Cemetery',
      present: ['Saint-Mars', 'Turnkeys'],
      originalText:
        '"After the quiet funeral at Saint-Paul, his Bertaudière cell furnishings and linens were inventoried normally with nothing burned, scraped, or destroyed."',
    },
    {
      id: 'd1',
      npcId: 'dujunca',
      timeIndex: 0,
      summary: 'Logged the covered litter arriving from Provence',
      location: 'Bastille Drawbridge',
      present: ['Du Junca', 'Saint-Mars'],
      originalText:
        '"In September 1698 I waited beside the drawbridge as Governor Saint-Mars entered with a shuttered sedan chair brought all the way from Provence."',
    },
    {
      id: 'd2',
      npcId: 'dujunca',
      timeIndex: 1,
      summary: 'Treated November 19 as an ordinary fortress death',
      location: 'Bastille Registry',
      present: ['Du Junca'],
      originalText:
        '"On November 19 I treated the prisoner’s sudden evening collapse as an ordinary fortress death, receiving no extraordinary cleanup order from Governor Saint-Mars."',
    },
    {
      id: 'd3',
      npcId: 'dujunca',
      timeIndex: 2,
      summary: 'Only recorded the hour; never oversaw cell burning',
      location: 'Bertaudière Tower',
      present: ['Du Junca', 'Turnkeys'],
      originalText:
        '"My duty ended once I logged his ten o’clock death; I never supervised burning his garments, scraping plaster walls, or melting his pewter ware."',
    },
    {
      id: 'd4',
      npcId: 'dujunca',
      timeIndex: 3,
      summary: 'Folded inventory tucked inside leather journal cover',
      location: 'Bastille Registry',
      present: ['Du Junca'],
      originalText:
        '"Du Junca keeps his thumb pressed tightly along the leather binding of his ledger, concealing a folded tally while his officer’s composure holds."',
      locked: true,
      unlockHint:
        'His military restraint holds too firm to surrender the folded tally inside his journal. Force another witness to turn blame onto him.',
    },
    {
      id: 'g1',
      npcId: 'giraut',
      timeIndex: 0,
      summary: 'Never met the prisoner before his burial day',
      location: 'Bastille Chapel',
      present: ['Giraut'],
      originalText:
        '"Throughout all five years since 1698 I never encountered this unnamed inmate in chapel, hearing of him first when called to his graveside."',
    },
    {
      id: 'g2',
      npcId: 'giraut',
      timeIndex: 1,
      summary: 'Saw sentries guard a black-masked elder at Mass',
      location: 'Bastille Chapel',
      present: ['Giraut', 'Masked Prisoner', 'Sentries'],
      originalText:
        '"Leaving afternoon Mass on November 19, an elderly captive wearing a black velvet mask stumbled faint beside two armed guards who forbade anyone speaking."',
    },
    {
      id: 'g3',
      npcId: 'giraut',
      timeIndex: 2,
      summary: 'Heard no alias and merely trusted parish clerks',
      location: 'Bertaudière Tower',
      present: ['Giraut', 'Masked Prisoner'],
      originalText:
        '"At his bedside I heard only faint breathing beneath the dark hood and assumed the Saint-Paul clerks wrote Marchioly from authentic estate papers."',
    },
    {
      id: 'g4',
      npcId: 'giraut',
      timeIndex: 3,
      summary: 'Administered full private confession under church rite',
      location: 'Saint-Paul Cemetery',
      present: ['Giraut', 'Parish Clerk'],
      originalText:
        '"Before his death at ten I sat privately beside his straw bed for a full unhurried confession and extreme unction without any officer interrupting."',
    },
  ],
  evidences: [
    {
      id: 'ev-journal',
      title: "Du Junca's Bastille Journal",
      shortLabel: 'Logs Pignerol velvet mask, sudden death & full cell purge',
      artKey: 'mask_ev_journal',
      detail:
        'Lieutenant du Junca’s bound fortress diary recording the 1698 arrival of Saint-Mars’s longtime Pignerol captive in a black velvet mask, his collapse after Mass on November 19, and the burning of clothes plus scraping of cell walls.',
    },
    {
      id: 'ev-dispatch',
      title: "Saint-Mars's Dispatch to Louvois",
      shortLabel: 'Orders black velvet mask, total silence & barred confession',
      artKey: 'mask_ev_dispatch',
      detail:
        'A wax-sealed correspondence leaf between Saint-Mars and War Minister Louvois confirming decades of solitude from Pignerol, mandatory velvet masking in transit, and strict prohibition against unsupervised speech even with a priest.',
    },
    {
      id: 'ev-register',
      title: 'Saint-Paul Burial Register ("Marchioly")',
      shortLabel: 'Impossible age 45, fresh alias & marginal chaplain note',
      artKey: 'mask_ev_register',
      detail:
        'The November 20, 1703 parish entry burying "Marchioly, aged about forty-five," visibly overwritten beside a quiet clerk’s margin note reading "blessed five years behind screen by Bastille Chaplain Giraut."',
    },
  ],
  contradictions: [
    {
      id: 'r1-saintmars-register',
      pair: ['sm3', 'ev-register'],
      speakerNpcId: 'saintmars',
      revisedSlipId: 'sm3',
      action: 'COUNTER_ACCUSE',
      accuseNpcId: 'dujunca',
      newSummary: 'Age flawed; blames Giraut & Lieutenant du Junca',
      newText:
        '"A man kept since Pignerol could scarcely be forty-five—Father Giraut misheard a whispered Italian name at the deathbed, while Lieutenant du Junca filled his private diary with wild rumors!"',
      fallbackDialogue:
        'Saint-Mars taps his cane sharply against the flagstones. "Clearly the parish scribe erred on his age! Father Giraut garbled the name at his bedside, and Lieutenant du Junca has been peddling loose gossip in his ledger!"',
      crackDelta: 30,
      unlockFacts: ['b_scapegoat'],
      note: 'Confronted with the impossible age of forty-five, Saint-Mars blames Father Giraut for mishearing the alias and turns suspicion onto Du Junca.',
    },
    {
      id: 'r2-giraut-saintmars3',
      pair: ['g3', 'sm3'],
      requiresRules: ['r1-saintmars-register'],
      speakerNpcId: 'giraut',
      revisedSlipId: 'g3',
      action: 'COUNTER_ACCUSE',
      accuseNpcId: 'saintmars',
      newSummary: 'Saint-Mars slipped the false Marchioly note to clerks',
      newText:
        '"I spoke no Italian name! That dying voice belonged to a frail old man past sixty, and Governor Saint-Mars himself pressed a folded slip reading Marchioly into the parish clerk’s palm!"',
      fallbackDialogue:
        'Father Giraut straightens with quiet indignation. "I garbled nothing! That rasping breath belonged to an elder past sixty—it was Governor Saint-Mars who handed the clerk a slip bearing the false name Marchioly!"',
      crackDelta: 22,
      unlockFacts: ['b_truth'],
      note: 'Father Giraut refutes the blame and testifies Governor Saint-Mars personally supplied the false "Marchioly" alias at the graveside.',
    },
    {
      id: 'r3-saintmars-dispatch',
      pair: ['sm2', 'ev-dispatch'],
      speakerNpcId: 'saintmars',
      revisedSlipId: 'sm2',
      action: 'REVISE_ALIBI',
      newSummary: 'Admits Pignerol transfer & Louvois velvet-mask order',
      newText:
        '"Louvois’s seal strips away my shield... yes, I guarded that captive since Pignerol under strict Versailles orders, keeping a black velvet mask over his face whenever he crossed a courtyard."',
      fallbackDialogue:
        'Saint-Mars stares stone-faced at Louvois’s wax impression. "That dispatch was meant for Versailles eyes alone. Yes—he was my longtime Pignerol captive, kept beneath black velvet whenever moved."',
      crackDelta: 28,
      unlockFacts: ['a_truth'],
      note: 'The Louvois correspondence forces Saint-Mars to confess the decades-long custody from Pignerol and the black velvet mask order.',
      bluff: {
        breakGuardMax: 45,
        breakCrackMin: 40,
        newSummary: 'Claims old Alpine orders applied to another inmate',
        newText:
          '"In thirty years across four royal fortresses I guarded dozens of Italian and French state detainees. An old Louvois letter from Pignerol need not concern the man buried yesterday."',
        fallbackDialogue:
          'Saint-Mars answers with cool military detachment. "I commanded four royal prisons over thirty years, Inspector. An aging Louvois dispatch from Pignerol proves nothing about yesterday’s coffin."',
        crackDelta: 15,
        guardDrop: 10,
        note: 'Saint-Mars smoothly separates the old Louvois dispatch from the 1703 burial, betraying no unease.',
      },
    },
    {
      id: 'r4-saintmars-giraut2',
      pair: ['sm2', 'g2'],
      speakerNpcId: 'saintmars',
      revisedSlipId: 'sm2',
      action: 'REVISE_ALIBI',
      newSummary: 'Concedes the elderly captive wore black velvet to Mass',
      newText:
        '"If Father Giraut saw the black velvet hood beside the chapel steps on November 19, I concede it—we never permitted a single soul inside the Bastille to view his face."',
      fallbackDialogue:
        'Saint-Mars clenches his weathered knuckles. "So the priest watched the chapel steps. Very well—he wore a black velvet mask whenever leaving Bertaudière, and my sentries held orders to silence any chatter."',
      crackDelta: 25,
      unlockFacts: ['a_truth'],
      note: 'Father Giraut’s chapel sighting compels Saint-Mars to admit the black velvet mask and strict sentry silence.',
    },
    {
      id: 'r5-saintmars-journal',
      pair: ['sm4', 'ev-journal'],
      speakerNpcId: 'saintmars',
      revisedSlipId: 'sm4',
      action: 'REVISE_ALIBI',
      newSummary: 'Ordered clothes burned and Bertaudière plaster scraped',
      newText:
        '"Du Junca’s diary leaves me nowhere to hide... I ordered every shirt, blanket, and chair burned in the yard, and the Bertaudière plaster scraped white to erase any hidden marks."',
      fallbackDialogue:
        'Saint-Mars’s iron jaw drops an inch. "Curse that deputy’s inkpot! Yes—we burned his linen and furniture, scraped the walls down to stone, and searched every board lest he carved his identity."',
      crackDelta: 24,
      unlockFacts: ['a_truth'],
      note: 'Du Junca’s Bastille journal forces Saint-Mars to admit ordering the complete burning and wall-scraping of the cell.',
      bluff: {
        breakGuardMax: 45,
        breakCrackMin: 40,
        newSummary: 'Frames the cell purge as standard fever hygiene',
        newText:
          '"When an elderly inmate dies suddenly of winter flux, every royal fortress burns his bedding and whitewashes the chamber walls to stop contagion. That is prison hygiene, not conspiracy."',
        fallbackDialogue:
          'Saint-Mars lifts a gray eyebrow smoothly. "Whenever a prisoner dies swiftly of winter fever, we burn his mattress and limewash the stone against plague. Routine fortress sanitation, Inspector."',
        crackDelta: 15,
        guardDrop: 10,
        note: 'Saint-Mars calmly presents the cell destruction as ordinary plague hygiene, keeping his bearing rigid.',
      },
    },
    {
      id: 'r6-dujunca-journal',
      pair: ['d3', 'ev-journal'],
      speakerNpcId: 'dujunca',
      revisedSlipId: 'd3',
      action: 'REVISE_ALIBI',
      newSummary: 'Supervised burning clothes & scraping the cell walls',
      newText:
        '"My own handwriting in the journal condemns my denial... on November 20 I stood inside Bertaudière watching masons scrape the plaster, burn every garment, and melt his pewter plates."',
      fallbackDialogue:
        'Du Junca touches his open journal with quiet dread. "My own ink will not spare me. I stood in Bertaudière watching the garments burn and the plaster come off the stone wall."',
      crackDelta: 28,
      unlockFacts: ['c_truth'],
      note: 'Du Junca’s own Bastille journal breaks his alibi and confirms he personally supervised the cell purge.',
      bluff: {
        breakGuardMax: 45,
        breakCrackMin: 45,
        newSummary: 'Says his diary only copied turnkey hearsay',
        newText:
          '"A King’s Lieutenant logs turnkey reports handed in after watch change so nothing goes unrecorded. Entering what masons reported does not mean I personally ordered or oversaw their furnace."',
        fallbackDialogue:
          'Du Junca clasps his hands neatly behind his back. "I enter every turnkey’s evening report as fortress custom requires. Writing down what masons did proves diligence, not personal command."',
        crackDelta: 15,
        guardDrop: 10,
        note: 'Du Junca smoothly distances himself from the purge as a mere recorder of turnkey reports.',
      },
    },
    {
      id: 'r7-dujunca-secret',
      pair: ['d2', 'd4'],
      speakerNpcId: 'dujunca',
      revisedSlipId: 'd2',
      action: 'COUNTER_ACCUSE',
      accuseNpcId: 'saintmars',
      newSummary: 'Acted on Saint-Mars’s signed Versailles purge order',
      newText:
        '"My hidden tally sheet tells the truth—November 19 was no ordinary death! Governor Saint-Mars handed me a signed Versailles purge order demanding window lead, plates, and plaster destroyed!"',
      fallbackDialogue:
        'Du Junca slides the folded destruction tally across the oak table toward Saint-Mars. "Read your own countersignature, Governor! You ordered every pewter plate melted and every window frame checked for scratched letters!"',
      crackDelta: 30,
      unlockFacts: ['c_truth'],
      note: 'Du Junca’s hidden destruction tally proves Saint-Mars issued an extraordinary Versailles purge order on November 19.',
    },
    {
      id: 'r8-giraut-dispatch',
      pair: ['g4', 'ev-dispatch'],
      speakerNpcId: 'giraut',
      revisedSlipId: 'g4',
      action: 'COUNTER_ACCUSE',
      accuseNpcId: 'dujunca',
      newSummary: 'Officers cut his last rites short at the cell latch',
      newText:
        '"Louvois’s gag order ruled even his deathbed... Lieutenant du Junca stood just inside the iron latch ticking a pocket watch, forcing me to finish absolution in two minutes before the old man could whisper his name!"',
      fallbackDialogue:
        'Father Giraut trembles, gazing sadly at Du Junca. "No private confession was allowed! You stood inside the latch watching every breath, cutting my final blessing short the instant his lips moved to speak!"',
      crackDelta: 32,
      unlockFacts: ['d_truth'],
      note: 'Louvois’s silence dispatch pushes Father Giraut to confess that Du Junca cut the prisoner’s final rites to two minutes.',
    },
    {
      id: 'r9-giraut-register',
      pair: ['g1', 'ev-register'],
      speakerNpcId: 'giraut',
      revisedSlipId: 'g1',
      action: 'REVISE_ALIBI',
      newSummary: 'Blessed the masked prisoner behind a screen five years',
      newText:
        '"That clerk’s margin note exposes my vow of silence... for five years I blessed the masked elder behind a wooden chapel screen, forbidden under royal oath from ever asking who he was."',
      fallbackDialogue:
        'Father Giraut lowers his gray head. "Yes, I knew his bowed shoulders for five winters behind the chapel grille—yet every priest entering the Bastille swore never to ask a masked soul’s true name."',
      crackDelta: 26,
      unlockFacts: ['d_truth'],
      note: 'The Saint-Paul register margin note forces Father Giraut to admit five years of silent chapel ministrations.',
    },
  ],
  facts: [
    {
      id: 'A',
      question: 'Who was the Bastille captive and what mask did he truly wear?',
      initialVersionIds: ['a_official'],
      versions: [
        {
          id: 'a_official',
          text: 'An unmasked provincial detainee recently transferred to Paris under ordinary custody.',
          isTruth: false,
          isOfficial: true,
        },
        {
          id: 'a_truth',
          text: 'Saint-Mars’s decades-long Pignerol captive kept under Louvois’s gag order and hidden beneath a black velvet mask.',
          isTruth: true,
        },
      ],
      history: [
        { book: "Du Junca's Bastille Journal", versionId: 'a_truth', note: 'Explicitly records a longtime Pignerol prisoner always masked in black velvet.' },
        { book: 'Saint-Mars–Louvois Letters', versionId: 'a_truth', note: 'Confirms decades of strict royal secrecy predating the Bastille.' },
        { book: 'Voltaire', versionId: 'other', note: 'Popularized the dramatic legend of a solid iron mask with steel springs.' },
      ],
    },
    {
      id: 'B',
      question: 'Where did the Saint-Paul burial name "Marchioly, aged forty-five" originate?',
      initialVersionIds: ['b_official'],
      versions: [
        {
          id: 'b_official',
          text: 'Parish clerks copied the prisoner’s authentic Italian estate papers into the burial book.',
          isTruth: false,
          isOfficial: true,
        },
        {
          id: 'b_scapegoat',
          text: 'Father Giraut misheard a dying whisper and gave the parish clerks a garbled Italian name.',
          isTruth: false,
          scapegoat: true,
        },
        {
          id: 'b_truth',
          text: 'Governor Saint-Mars personally supplied the false "Marchioly" alias and impossible age to conceal an elder past sixty.',
          isTruth: true,
        },
      ],
      history: [
        { book: 'Saint-Paul Burial Register', versionId: 'b_official', note: 'Entered "Marchioly, aged about 45," witnessed by Bastille officers Rosarges and Reilh.' },
        { book: "Du Junca's Bastille Journal", versionId: 'b_truth', note: 'Confirms the prisoner had been guarded by Saint-Mars for decades since Pignerol.' },
        { book: 'Modern Archival Studies', versionId: 'b_truth', note: 'Recognizes "Marchioly" as a deliberate decoy echoing Count Ercole Mattioli.' },
      ],
    },
    {
      id: 'C',
      question: 'Why were the Bertaudière cell walls scraped and every garment destroyed?',
      initialVersionIds: ['c_official'],
      versions: [
        {
          id: 'c_official',
          text: 'Ordinary fortress sanitation following a sudden winter fever.',
          isTruth: false,
          isOfficial: true,
        },
        {
          id: 'c_truth',
          text: 'Lieutenant du Junca executed Saint-Mars’s signed Versailles purge order—burning linens, scraping plaster, and melting pewter lest a name survive.',
          isTruth: true,
        },
      ],
      history: [
        { book: "Du Junca's Bastille Journal", versionId: 'c_truth', note: 'Notes extreme secrecy surrounding the death and disposal of all personal effects.' },
        { book: 'Voltaire', versionId: 'c_truth', note: 'Recounts tales of scraped walls and melted silver plates to erase hidden inscriptions.' },
        { book: 'Fortress Custom', versionId: 'c_official', note: 'Official Bastille replies attributed post-mortem cleanings to hygiene.' },
      ],
    },
    {
      id: 'D',
      question: 'Was the dying captive granted a free, private confession before his death?',
      initialVersionIds: ['d_official'],
      versions: [
        {
          id: 'd_official',
          text: 'Father Giraut heard a full, private bedside confession without military interference.',
          isTruth: false,
          isOfficial: true,
        },
        {
          id: 'd_truth',
          text: 'Having blessed him behind a chapel screen for five years, Giraut was cut to two minutes under Du Junca’s watch so no true name could escape.',
          isTruth: true,
        },
      ],
      history: [
        { book: "Du Junca's Bastille Journal", versionId: 'd_truth', note: 'Records Father Giraut had barely time to speak briefly to the dying prisoner.' },
        { book: 'Saint-Mars–Louvois Letters', versionId: 'd_truth', note: 'Forbade unsupervised conversation with clergy or attendants.' },
        { book: 'Parish Notice', versionId: 'd_official', note: 'Recorded routine Christian burial rites without noting the shortened blessing.' },
      ],
    },
  ],
  endings: {
    truth: {
      stamp: 'VELVET\nUNVEILED',
      grade: 'Rank S · Iron Quill',
      gradeCode: 'S',
      title: 'Beneath the Black Velvet Hood',
      body: 'You seal every hidden mechanism into the royal archive: the decades-old Pignerol captive beneath black velvet rather than iron, Saint-Mars’s false "Marchioly" burial slip, Du Junca’s Versailles cell-scraping order, and the two-minute confession cut short at the latch.',
      aftermath:
        'Long after Voltaire’s iron-mask tale sweeps every salon in Europe, your crimson-sealed audit endures in the Paris archives—exposing how a king’s silence outlived both jailer and prisoner.',
      artKey: 'mask_end_truth',
    },
    curved: {
      stamp: 'VERSAILLES\nSEALED',
      grade: 'Rank A · Diplomatic Quill',
      gradeCode: 'A',
      title: 'The Crown Keeps Its Mask',
      body: 'You pierced the cell purge and the impossible burial register, yet when lifting your quill you endorsed the polite Versailles narrative: routine fever hygiene, an unmasked Italian clerk named Marchioly, and peaceful last rites.',
      aftermath:
        'Governor Saint-Mars bows stiffly as Louvois’s dispatch and Du Junca’s folded tally vanish into the royal furnace. Paris whispers on, while the Bastille keeps its secret.',
      artKey: 'mask_end_curved',
    },
    scapegoat: {
      stamp: 'CHAPLAIN\nREBUKED',
      grade: 'Rank B · Scapegoat Docket',
      gradeCode: 'B',
      title: 'A Silent Priest Bears the Error',
      body: 'You accepted Governor Saint-Mars’s smooth deflection and blamed Father Giraut for mishearing the name "Marchioly" at the bedside. The Bastille’s commanders walk away unblemished while the quiet chaplain is banished from Paris.',
      aftermath:
        'Beyond the drawbridge Giraut glances back through the sleet: "A priest may mishear a whisper, Inspector—but did I also scrape the plaster walls and melt the pewter plates?"',
      artKey: 'mask_end_scapegoat',
    },
    sealed: {
      stamp: 'DOSSIER\nSEALED',
      grade: 'Rank C · Unresolved Riddle',
      gradeCode: 'C',
      title: 'Sleet Over Saint-Paul Graves',
      body: 'All ten wax tapers have burned down, leaving only the cryptic parish entry of "Marchioly, aged forty-five" and locked Bastille doors. Three centuries of legend rush in to fill the silence.',
      aftermath:
        'Counsel for a fresh vigil: test the Saint-Paul Burial Register against Governor Saint-Mars first, and watch whose poise cracks when suspicion shifts across the fortress.',
      artKey: 'mask_end_sealed',
    },
    partial: {
      stamp: 'HALF\nCHRONICLE',
      grade: 'Rank B · Partial Record',
      gradeCode: 'B',
      title: 'Whispers Behind the Grate',
      body: 'You lifted one corner of the black velvet hood before dawn, yet disciplined Bastille excuses kept vital orders locked away. Proven fragments sit uneasily beside the official parish register.',
      aftermath:
        'Counsel for a fresh vigil: once another testimony shakes an officer’s composure, return to press their earlier deflection at zero taper cost.',
      artKey: 'mask_end_partial',
    },
  },
};
