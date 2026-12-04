import type { CaseDefinition } from '../types';

/**
 * Night 7 · Trials of State · Tier 2 (Bailiff Trial)
 * The Relapse of Joan of Arc (1431 · Rouen)
 *
 * Historical Sources:
 * - 1431 Rouen Trial Latin Transcripts (Procès de Condamnation)
 * - 1455–1456 Nullification Trial Depositions (Procès en Nullité)
 * - Journal d'un bourgeois de Paris (1431)
 * - Gilles le Bouvier, Berry Herald Chronicle (c. 1455)
 */
export const JOAN_OF_ARC_CASE: CaseDefinition = {
  id: 'joan-of-arc',
  title: 'The Relapse of Joan of Arc',
  subtitle: 'An Autumn Inquest Behind the Bouvreuil Prison Bars',
  eraLine: '1431 · Rouen · Hundred Years’ War',
  locationLine: 'Saint-Ouen Cemetery & Château de Bouvreuil',
  chroniclerRole: 'Auditor of the Apostolic Nullification Court',
  mission:
    'Examine four disputed charges surrounding Joan of Arc’s abjuration and relapse at Rouen before sealing the apostolic inquest.',
  briefingSummary:
    'On May 24, 1431, Joan of Arc marked a brief abjuration on the scaffold at Saint-Ouen, exchanging her life for canonical imprisonment. Four days later she was declared a relapsed heretic for wearing soldier’s garments in her cell. Three officers of that court stand before you: presiding judge Bishop Pierre Cauchon, chief notary Guillaume Manchon, and escort bailiff Brother Jean Massieu.',
  verdictLead:
    'The apostolic archive will bind only the findings proven beneath crimson wax tonight. Inscribe verified contradictions from this inquest; unproven matters must retain the Rouen tribunal’s official sentence or remain open.',
  chronicleTitle: 'Processus Nullitatis · Rothomagi 1431',
  backdropKey: 'joan_cover',
  openingShots: [
    {
      artKey: 'joan_open_1',
      caption: 'Rouen, May 1431. Cold rain falls on Saint-Ouen scaffold while an executioner’s cart waits below.',
    },
    {
      artKey: 'joan_open_2',
      caption: 'By Trinity Sunday her woman’s gown vanishes, chains stay fast, and a forty-line recantation fills the dossier.',
    },
    {
      artKey: 'joan_open_3',
      caption: 'Three court officers shelter behind Latin parchment and pious poise. Light the wax tapers, Chronicler.',
    },
  ],
  bgmTheme: 'state-tribunal',
  weatherTheme: 'autumn-rain',
  difficultyTier: 2,
  category: 'state',
  eraYear: 1431,
  historicalIntro:
    'In May 1431, Joan of Arc stood trial for heresy in English-held Rouen under Bishop Pierre Cauchon. After marking a short abjuration at Saint-Ouen cemetery, she expected transfer to a church prison guarded by women. Instead, she remained shackled in a secular English castle cell; within seventy-two hours her woman’s dress disappeared and she resumed male tunic and hose, triggering an immediate verdict of relapse and execution at the Old Market Square.',
  historicalRecords: [
    {
      id: 'rec-rouen-1431',
      bookTitle: '1431 Rouen Trial Latin Transcripts',
      authorEra: 'Rouen Tribunal Registry · May 1431',
      stanceLabel: 'The Forty-Line Abjuration & Relapse Sentence',
      excerpt:
        '“The said Jeanne of her own free will cast aside womanly dress and resumed male attire, thereby falling back into her former errors as a relapsed heretic.”',
      modernNote:
        'The official 1431 Latin record inserted a lengthy forty-line abjuration and portrayed Joan’s return to male clothing as willful defiance.',
    },
    {
      id: 'rec-nullification-1456',
      bookTitle: '1455–1456 Nullification Trial Depositions',
      authorEra: 'Apostolic Rehabilitation Court · 1455–1456',
      stanceLabel: 'Sworn Testimonies of Manchon & Massieu',
      excerpt:
        '“Brother Jean Massieu deposed that the schedule read aloud was scarcely six or seven lines long, and that English guards seized her gown before sunrise leaving only a sack of men’s clothes.”',
      modernNote:
        'Twenty-five years later, both notary Guillaume Manchon and bailiff Jean Massieu testified under oath about transcript tampering and the stolen gown.',
    },
    {
      id: 'rec-bourgeois',
      bookTitle: "Journal d'un bourgeois de Paris",
      authorEra: 'Anonymous Parisian Cleric · 1431',
      stanceLabel: 'Anglo-Burgundian Street Chronicle',
      excerpt:
        '“In Rouen it was proclaimed that the Maid had abjured her errors publicly, yet shortly thereafter resumed soldier’s garb in defiance of the prelates.”',
      modernNote:
        'Reflects the official version circulated rapidly across English-occupied Paris to justify the swift burning on May 30.',
    },
    {
      id: 'rec-berry-herald',
      bookTitle: 'Berry Herald Chronicle',
      authorEra: 'Gilles le Bouvier · c. 1455',
      stanceLabel: 'French Royal Account of the Prison Trap',
      excerpt:
        '“Though promised an ecclesiastical prison after her submission, she was led straight back into iron fetters under English soldiers until a pretext for fire was contrived.”',
      modernNote:
        'Highlights the canonical breach of keeping a repentant female prisoner shackled inside a secular military fortress.',
    },
  ],
  glossary: [
    { term: 'Abjuration', meaning: 'Solemn sworn recantation of heresy, sparing a penitent defendant from the stake.' },
    { term: 'Relapse', meaning: 'Returning to condemned error after abjuration, carrying mandatory handover to secular execution.' },
    { term: 'Ecclesiastical Prison', meaning: 'Church-run detention cell staffed by religious wardens—by canon law, women for female penitents.' },
    { term: 'Château de Bouvreuil', meaning: 'English military fortress in Rouen where Joan remained shackled throughout her trial.' },
    { term: 'Pater Noster', meaning: 'The Lord’s Prayer; witnesses timed the short Saint-Ouen schedule as no longer than reciting it.' },
    { term: 'Notary Public', meaning: 'Sworn court clerk charged with producing faithful Latin minutes of every question and reply.' },
  ],
  candles: 10,
  timeSlots: [
    { label: 'Scaffold Watch', clock: 'May 24 · 10:00', caption: 'Saint-Ouen Cemetery', artKey: 'joan_slot_0' },
    { label: 'Evening Watch', clock: 'May 24 · 18:00', caption: 'Bouvreuil Tower Cell', artKey: 'joan_slot_1' },
    { label: 'Trinity Dawn', clock: 'May 27 · 06:00', caption: 'Prison Linen Corridor', artKey: 'joan_slot_2' },
    { label: 'Inquest Watch', clock: 'May 28 · 11:00', caption: 'Prison Chapter Room', artKey: 'joan_slot_3' },
  ],
  npcs: [
    {
      id: 'cauchon',
      name: 'Bishop Pierre Cauchon',
      title: 'Bishop of Beauvais & Presiding Judge',
      shortDesc: 'Commanding, ambitious prelate who insists Joan willingly signed a long recantation and freely relapsed.',
      historical: true,
      portraitKey: 'joan_npc_cauchon',
      initialCrack: 15,
      initialGuard: 60,
      secretMotive: 'Concealing the substitution of the short abjuration schedule and the deliberate trap set in the secular cell.',
      confessText:
        'Cauchon’s gloved fingers grip the oak table, his purple sleeve trembling. "Very well! We read her six brisk lines on the scaffold to calm the English captains, bound the forty-line confession into the Latin book afterward, and left her iron-shackled until her dress vanished!"',
      confessFacts: ['a_truth'],
      missLine:
        '"Those two folios agree with canon procedure, Auditor. Do not waste wax questioning an anointed judge."',
    },
    {
      id: 'manchon',
      name: 'Guillaume Manchon',
      title: 'Chief Notary of the Rouen Tribunal',
      shortDesc: 'Meticulous Latin scribe who copied the official record under heavy English intimidation.',
      historical: true,
      portraitKey: 'joan_npc_manchon',
      initialCrack: 20,
      initialGuard: 60,
      secretMotive: 'Hiding that he copied a substituted forty-line abjuration and omitted Joan’s prison protest on Cauchon’s order.',
      secretSlipId: 'm4',
      secretUnlockSummary: 'Produces his hidden margin-notes folio',
      secretUnlockText:
        '"If Bishop Cauchon dares pin his forgery on my pen, inspect this draft leaf I hid inside my chest—he thrust the forty-line schedule onto my desk hours after the scaffold and threatened my stipend!"',
      secretUnlockFacts: [],
      confessText:
        'Manchon bows his ink-stained forehead over the ledger. "God have mercy on a frightened scribe! Bishop Cauchon handed me a forty-line abjuration after dusk to replace the seven lines she marked, and ordered me to strike her plea for a church cell from the minutes!"',
      confessFacts: ['c_truth'],
      missLine:
        '"Check the foliation closely, Auditor. Those two Latin entries present no contradiction whatsoever."',
    },
    {
      id: 'massieu',
      name: 'Brother Jean Massieu',
      title: 'Bailiff & Escort Priest of the Court',
      shortDesc: 'Anxious young cleric who escorted Joan daily between tower cell and judgment hall.',
      historical: true,
      portraitKey: 'joan_npc_massieu',
      initialCrack: 20,
      initialGuard: 45,
      secretMotive: 'Terrified to confess he witnessed the short schedule, the stolen dress, and the omitted courtroom plea.',
      confessText:
        'Massieu falls to his knees in tears. "I kept silent out of terror of the English garrison! The paper she marked was barely seven lines, soldiers tore away her woman’s gown before dawn, and she begged in tears for a church prison before the court shut its ears!"',
      confessFacts: ['d_truth'],
      missLine:
        '"Forgive me, Auditor, yet those two passages match what I saw along the corridor."',
    },
  ],
  relatedFigures: [
    {
      id: 'joan',
      name: 'Joan of Arc',
      title: 'La Pucelle d’Orléans',
      relationTag: 'The Accused',
      portraitKey: 'joan_rel_joan',
      bio: 'Peasant-born commander of Orléans captured at Compiègne, tried in Rouen, and condemned for relapsing into male dress.',
    },
    {
      id: 'warwick',
      name: 'Richard Beauchamp, Earl of Warwick',
      title: 'English Captain of Rouen',
      relationTag: 'Castle Commander',
      portraitKey: 'joan_rel_warwick',
      bio: 'Senior English nobleman furious at the Saint-Ouen reprieve, pressing Cauchon for a rapid final sentence.',
    },
    {
      id: 'loiseleur',
      name: 'Nicolas Loiseleur',
      title: 'Canon of Rouen',
      relationTag: 'Cauchon’s Confidant',
      portraitKey: 'joan_rel_loiseleur',
      bio: 'Clerical agent of Bishop Cauchon who posed as a sympathetic prisoner and advised court officers on cell arrangements.',
    },
    {
      id: 'ladvenu',
      name: 'Brother Martin Ladvenu',
      title: 'Dominican Confessor',
      relationTag: 'Final Witness',
      portraitKey: 'joan_rel_ladvenu',
      bio: 'Dominican friar who later corroborated Joan’s distress over English guards seizing her dress inside the Bouvreuil cell.',
    },
  ],
  slips: [
    {
      id: 'c1',
      npcId: 'cauchon',
      timeIndex: 0,
      summary: 'Presided serenely over a lawful reprieve',
      location: 'Saint-Ouen Cemetery',
      present: ['Cauchon', 'Assessors', 'Crowd'],
      originalText:
        '"On the Saint-Ouen scaffold I welcomed Joan’s tearful submission with Christian mercy, sparing her from the stake under full canonical authority."',
    },
    {
      id: 'c2',
      npcId: 'cauchon',
      timeIndex: 1,
      summary: 'Insists Joan signed the forty-line Latin confession',
      location: 'Bouvreuil Tower Cell',
      present: ['Cauchon', 'Court Officers'],
      originalText:
        '"Joan knowingly affixed her sign to the full forty-line abjuration read aloud word for word, accepting every clause without confusion or haste."',
    },
    {
      id: 'c3',
      npcId: 'cauchon',
      timeIndex: 2,
      summary: 'Claims Joan willfully discarded her woman’s dress',
      location: 'Prison Linen Corridor',
      present: ['Cauchon', 'Castle Warders'],
      originalText:
        '"On Trinity Sunday morning Joan stubbornly cast off her gray woman’s gown inside her cell and resumed soldier’s hose by her own obstinate choice."',
    },
    {
      id: 'c4',
      npcId: 'cauchon',
      timeIndex: 3,
      summary: 'Swears secular guards and chains were removed',
      location: 'Prison Chapter Room',
      present: ['Cauchon', 'Notaries'],
      originalText:
        '"Immediately after abjuration we relieved all armed English guards and removed her leg irons, granting her peaceful custody compliant with church law."',
    },
    {
      id: 'm1',
      npcId: 'manchon',
      timeIndex: 0,
      summary: 'Sat below the pulpit copying Latin minutes',
      location: 'Saint-Ouen Cemetery',
      present: ['Manchon', 'Assistant Clerks'],
      originalText:
        '"Seated beneath the wooden pulpit at Saint-Ouen, I dipped my quill steadily and recorded the ceremonial sermon without lifting my eyes."',
    },
    {
      id: 'm2',
      npcId: 'manchon',
      timeIndex: 1,
      summary: 'Compiled evening minutes free of judicial pressure',
      location: 'Tribunal Scriptorium',
      present: ['Manchon'],
      originalText:
        '"That evening I bound my Latin trial folios alone inside the scriptorium, never once pressured by Bishop Cauchon to alter or insert any leaf."',
    },
    {
      id: 'm3',
      npcId: 'manchon',
      timeIndex: 2,
      summary: 'Bound the exact schedule read at Saint-Ouen',
      location: 'Tribunal Scriptorium',
      present: ['Manchon', 'Court Sealers'],
      originalText:
        '"The forty-line abjuration sewn into the official Rouen book matches word for word the exact parchment Joan marked with her cross at Saint-Ouen."',
    },
    {
      id: 'm4',
      npcId: 'manchon',
      timeIndex: 3,
      summary: 'Hidden Latin draft folded inside ink satchel',
      location: 'Prison Chapter Room',
      present: ['Manchon'],
      originalText:
        '"Manchon presses his palm flat across a leather folio case, keeping a creased draft leaf hidden while his clerical composure remains steady."',
      locked: true,
      unlockHint:
        'His clerical caution holds too firm to surrender his hidden draft leaf. Force another witness to turn blame directly onto him.',
    },
    {
      id: 'e1',
      npcId: 'massieu',
      timeIndex: 0,
      summary: 'Escorted Joan smoothly to church-approved custody',
      location: 'Saint-Ouen Cemetery',
      present: ['Massieu', 'Joan of Arc'],
      originalText:
        '"When the scaffold sermon concluded, I escorted Joan calmly back to quarters prepared under church supervision, seeing nothing unusual in the castle linen books."',
    },
    {
      id: 'e2',
      npcId: 'massieu',
      timeIndex: 1,
      summary: 'Read a brief seven-line schedule on the stage',
      location: 'Saint-Ouen Pulpit',
      present: ['Massieu', 'Joan of Arc', 'English Guards'],
      originalText:
        '"I myself read the French abjuration aloud to Joan—it ran barely seven brief lines, finished faster than a priest recites the Pater Noster."',
    },
    {
      id: 'e3',
      npcId: 'massieu',
      timeIndex: 2,
      summary: 'Found Joan already dressed in male hose at dawn',
      location: 'Prison Linen Corridor',
      present: ['Massieu', 'English Soldiers'],
      originalText:
        '"Arriving outside her bolted door on Trinity morning, I merely found Joan wearing men’s hose already and knew nothing of where her gown went."',
    },
    {
      id: 'e4',
      npcId: 'massieu',
      timeIndex: 3,
      summary: 'Heard Joan offer no protest at the relapse inquest',
      location: 'Prison Chapter Room',
      present: ['Massieu', 'Cauchon', 'Manchon'],
      originalText:
        '"During Monday’s relapse questioning inside the tower room, Joan spoke coldly and raised no complaint regarding guards, chains, or her promised church prison."',
    },
  ],
  evidences: [
    {
      id: 'ev-abjuration',
      title: 'The Short Abjuration Parchment',
      shortLabel: 'Seven French lines & Joan’s small cross—not forty lines',
      artKey: 'joan_ev_abjuration',
      detail:
        'A narrow slip of coarse French parchment bearing only seven brief lines and Joan’s small inked cross—wholly different in length, ink, and calfskin from the forty-line Latin text bound into the dossier.',
    },
    {
      id: 'ev-gownlog',
      title: "The Missing Woman's Gown Log",
      shortLabel: 'Pre-dawn removal of gray gown into secular tower ledger',
      artKey: 'joan_ev_gownlog',
      detail:
        'The Château de Bouvreuil wardrobe tally dated May 27 before sunrise, logging "gray woman’s dress retrieved from secular tower cell; one sack of old soldier’s hose left," initialed by Cauchon’s beadle.',
    },
    {
      id: 'ev-boltnote',
      title: 'Guard-Cell Bolt Inspection Note',
      shortLabel: 'Three English soldiers & iron leg-chains logged May 27',
      artKey: 'joan_ev_boltnote',
      detail:
        'A Bouvreuil garrison inspection chit dated Trinity Sunday confirming three armed English guards locked inside Joan’s secular cell with her ankles chained to a wooden beam—never moved to a church prison.',
    },
  ],
  contradictions: [
    {
      id: 'r1-cauchon-gownlog',
      pair: ['c3', 'ev-gownlog'],
      speakerNpcId: 'cauchon',
      revisedSlipId: 'c3',
      action: 'COUNTER_ACCUSE',
      accuseNpcId: 'manchon',
      newSummary: 'Gown swapped; blames Massieu & notary Manchon',
      newText:
        '"If my beadle logged that dress for washing, Brother Massieu carelessly left an old soldier’s sack beside her pallet—and Notary Manchon failed to enter our linen receipt properly!"',
      fallbackDialogue:
        'Cauchon’s brows knit furiously. "A damp gown went to the laundry! Brother Massieu foolishly left a bag of soldier’s hose in her room, and Notary Manchon bungled the court inventory!"',
      crackDelta: 30,
      unlockFacts: ['b_scapegoat'],
      note: 'Confronted with the pre-dawn gown log, Bishop Cauchon blames Massieu for leaving soldier’s clothes and turns anger onto Notary Manchon.',
    },
    {
      id: 'r2-massieu-cauchon3',
      pair: ['e3', 'c3'],
      requiresRules: ['r1-cauchon-gownlog'],
      speakerNpcId: 'massieu',
      revisedSlipId: 'e3',
      action: 'COUNTER_ACCUSE',
      accuseNpcId: 'cauchon',
      newSummary: 'Guards stole her dress & forced the male sack on her',
      newText:
        '"That is a cruel slander! Joan wept at her door telling me English guards snatched her gown before sunrise, dumped a bag of men’s clothes on her bed, and kept her bare until noon!"',
      fallbackDialogue:
        'Massieu clasps his hands in anguish, glaring at Cauchon. "You know I left no sack! Soldiers stripped away her dress before dawn, threw men’s hose at her, and refused her gown until midday!"',
      crackDelta: 22,
      unlockFacts: ['b_truth'],
      note: 'Brother Massieu exposes the prison trap: English guards confiscated Joan’s dress before sunrise and forced her back into male clothes.',
    },
    {
      id: 'r3-cauchon-abjuration',
      pair: ['c2', 'ev-abjuration'],
      speakerNpcId: 'cauchon',
      revisedSlipId: 'c2',
      action: 'REVISE_ALIBI',
      newSummary: 'Admits Joan marked only the seven-line schedule',
      newText:
        '"Her little cross on those seven French lines cannot be erased... yes, we hurried her through a short text on the scaffold and bound the fuller Latin formula into the record later."',
      fallbackDialogue:
        'Cauchon stares grimly at the tiny inked cross. "So someone preserved that scrap. Yes—we read her seven brief lines before the impatient English soldiers and drafted the full forty-line act afterward."',
      crackDelta: 28,
      unlockFacts: ['a_truth'],
      note: 'The seven-line abjuration parchment forces Bishop Cauchon to admit substituting the forty-line confession afterward.',
      bluff: {
        breakGuardMax: 45,
        breakCrackMin: 40,
        newSummary: 'Claims the short slip was merely a draft cue',
        newText:
          '"Every ecclesiastical tribunal keeps a short French cue card for the herald before filing the complete Latin instrument. A brief cue does not invalidate the full solemn act."',
        fallbackDialogue:
          'Cauchon folds his ringed hands serenely. "Tribunals routinely prepare a short French cue for the pulpit alongside the complete Latin instrument. Brevity on paper proves nothing irregular."',
        crackDelta: 15,
        guardDrop: 10,
        note: 'Bishop Cauchon smoothly frames the seven-line parchment as a routine pulpit cue, his voice steady.',
      },
    },
    {
      id: 'r4-cauchon-massieu2',
      pair: ['c2', 'e2'],
      speakerNpcId: 'cauchon',
      revisedSlipId: 'c2',
      action: 'REVISE_ALIBI',
      newSummary: 'Concedes the scaffold reading lasted one prayer',
      newText:
        '"If Brother Massieu swears the scaffold text lasted barely one Pater Noster, so be it—Warwick’s soldiers were shouting for blood, so we abbreviated the reading on stage."',
      fallbackDialogue:
        'Cauchon scowls darkly. "So the bailiff remembers every syllable. Yes—English captains were howling below the platform, so I cut the public reading to seven lines and expanded the Latin text later."',
      crackDelta: 25,
      unlockFacts: ['a_truth'],
      note: 'Massieu’s Pater Noster timing forces Cauchon to concede the scaffold abjuration was radically shorter than the bound record.',
    },
    {
      id: 'r5-cauchon-boltnote',
      pair: ['c4', 'ev-boltnote'],
      speakerNpcId: 'cauchon',
      revisedSlipId: 'c4',
      action: 'REVISE_ALIBI',
      newSummary: 'Admits keeping Joan chained under English troops',
      newText:
        '"The garrison bolt chit exposes our hand... Earl Warwick refused to release her to a convent, so I sent her straight back into iron chains under English soldiers in Bouvreuil."',
      fallbackDialogue:
        'Cauchon’s dignified mask slips into bitter anger. "Warwick swore the king’s gold bought her! I returned her to iron fetters inside the secular castle where English guards controlled every bolt."',
      crackDelta: 24,
      unlockFacts: ['a_truth'],
      note: 'The garrison bolt inspection note shatters Cauchon’s claim of canonical custody and proves Joan remained chained under English soldiers.',
      bluff: {
        breakGuardMax: 45,
        breakCrackMin: 40,
        newSummary: 'Calls the castle watch mere outer security',
        newText:
          '"In a besieged border city, garrison sergeants inspect every castle corridor by royal decree. Posting English watchmen outside a stone door is military prudence, not a breach of canon law."',
        fallbackDialogue:
          'Cauchon lifts his chin calmly. "Rouen is a wartime fortress, Auditor. Garrison sergeants inspect every corridor by military decree; outer watchmen do not violate ecclesiastical justice."',
        crackDelta: 15,
        guardDrop: 10,
        note: 'Cauchon invokes wartime fortress security with practiced calm, conceding nothing on custody.',
      },
    },
    {
      id: 'r6-manchon-abjuration',
      pair: ['m3', 'ev-abjuration'],
      speakerNpcId: 'manchon',
      revisedSlipId: 'm3',
      action: 'REVISE_ALIBI',
      newSummary: 'Copied a forty-line text never read on stage',
      newText:
        '"Comparing the calfskin exposes my compromise... Joan marked only those seven French lines at Saint-Ouen, yet I sewed a forty-line Latin abjuration into the finished volume."',
      fallbackDialogue:
        'Manchon stares silently at the narrow strip of parchment. "I cannot lie beside the original ink. She marked seven short lines, and I was commanded to bind a forty-line confession in its place."',
      crackDelta: 28,
      unlockFacts: ['c_truth'],
      note: 'Side-by-side comparison with the seven-line parchment forces Notary Manchon to admit binding an altered text.',
      bluff: {
        breakGuardMax: 45,
        breakCrackMin: 45,
        newSummary: 'Claims Latin expansion naturally doubles length',
        newText:
          '"Translating colloquial French phrases into formal canonical Latin clauses routinely triples the number of lines on vellum. Longer parchment reflects notary style, not altered meaning."',
        fallbackDialogue:
          'Manchon adjusts his spectacles coolly. "Rendering brisk spoken French into formal canonical Latin clauses naturally expands seven lines into forty. That is standard scribal translation."',
        crackDelta: 15,
        guardDrop: 10,
        note: 'Manchon cites formal Latin translation conventions, keeping his scholarly tone composed.',
      },
    },
    {
      id: 'r7-manchon-secret',
      pair: ['m2', 'm4'],
      speakerNpcId: 'manchon',
      revisedSlipId: 'm2',
      action: 'COUNTER_ACCUSE',
      accuseNpcId: 'cauchon',
      newSummary: 'Cauchon coerced him to bind the substituted folio',
      newText:
        '"My hidden draft leaf tells why I obeyed—Bishop Cauchon stormed into the scriptorium after vespers, threw down the forty-line text, and asked aloud whose gold paid my clerk’s wages!"',
      fallbackDialogue:
        'Manchon unfolds the creased margin sheet, pointing straight at Cauchon. "Read my own marginal note! You entered my scriptorium at dusk, slammed down that forty-line text, and threatened my life if I refused!"',
      crackDelta: 30,
      unlockFacts: ['c_truth'],
      note: 'Manchon’s hidden draft leaf exposes Bishop Cauchon’s direct evening coercion in the tribunal scriptorium.',
    },
    {
      id: 'r8-massieu-boltnote',
      pair: ['e4', 'ev-boltnote'],
      speakerNpcId: 'massieu',
      revisedSlipId: 'e4',
      action: 'COUNTER_ACCUSE',
      accuseNpcId: 'manchon',
      newSummary: 'Joan begged for a church cell; Manchon omitted it',
      newText:
        '"She did protest while rattling those very leg irons! Joan wept that she would wear a dress at once inside a church prison with women—yet Notary Manchon cut her plea from the clean book!"',
      fallbackDialogue:
        'Massieu trembles, turning toward Manchon. "Joan rattled those iron chains before us all and cried that she only dressed as a soldier to guard her modesty from English troops—and you left it out of the fair copy!"',
      crackDelta: 32,
      unlockFacts: ['d_truth'],
      note: 'The bolt inspection note breaks Massieu’s silence: Joan pleaded for a canonical women’s prison, and Manchon omitted her protest.',
    },
    {
      id: 'r9-massieu-gownlog',
      pair: ['e1', 'ev-gownlog'],
      speakerNpcId: 'massieu',
      revisedSlipId: 'e1',
      action: 'REVISE_ALIBI',
      newSummary: 'Knew the castle wardrobe kept her in secular chains',
      newText:
        '"The wardrobe ledger condemns my quiet compliance... after the scaffold we led her straight back to the English tower cell, never to a church convent as the court had promised."',
      fallbackDialogue:
        'Massieu lowers his eyes in shame. "We broke our word the very hour she stepped off the scaffold. Her gray dress was logged in Bouvreuil’s secular fortress, sealing her fate before Trinity Sunday."',
      crackDelta: 26,
      unlockFacts: ['d_truth'],
      note: 'The Bouvreuil wardrobe entry forces Massieu to admit Joan was returned straight to English military custody after abjuration.',
    },
  ],
  facts: [
    {
      id: 'A',
      question: 'What abjuration text did Joan of Arc actually mark at Saint-Ouen cemetery?',
      initialVersionIds: ['a_official'],
      versions: [
        {
          id: 'a_official',
          text: 'Joan knowingly signed the complete forty-line Latin confession entered in the Rouen register.',
          isTruth: false,
          isOfficial: true,
        },
        {
          id: 'a_truth',
          text: 'Joan marked only a seven-line French schedule lasting one Pater Noster; Cauchon substituted a forty-line text afterward.',
          isTruth: true,
        },
      ],
      history: [
        { book: '1455–1456 Nullification Trial', versionId: 'a_truth', note: 'Multiple eyewitnesses swore the scaffold paper ran only six or seven lines.' },
        { book: '1431 Rouen Transcripts', versionId: 'a_official', note: 'Preserves the lengthy forty-line abjuration bound into the official condemnation.' },
        { book: 'Berry Herald Chronicle', versionId: 'a_truth', note: 'Records widespread outrage that the Maid was tricked on the scaffold.' },
      ],
    },
    {
      id: 'B',
      question: 'Why did Joan resume male soldier’s clothing on Trinity Sunday?',
      initialVersionIds: ['b_official'],
      versions: [
        {
          id: 'b_official',
          text: 'Out of defiant heresy, Joan freely cast off her gray dress and chose soldier’s attire.',
          isTruth: false,
          isOfficial: true,
        },
        {
          id: 'b_scapegoat',
          text: 'Bailiff Jean Massieu carelessly left an old sack of male garments inside her tower cell.',
          isTruth: false,
          scapegoat: true,
        },
        {
          id: 'b_truth',
          text: 'English guards confiscated her woman’s dress before sunrise and left only male clothes to engineer a relapse.',
          isTruth: true,
        },
      ],
      history: [
        { book: '1455–1456 Nullification Trial', versionId: 'b_truth', note: 'Massieu and Ladvenu deposed that guards took her gown and tossed a sack of male garments on her bed.' },
        { book: "Journal d'un bourgeois de Paris", versionId: 'b_official', note: 'Repeated the tribunal’s proclamation that Joan willingly relapsed.' },
        { book: '1431 Rouen Transcripts', versionId: 'b_official', note: 'Recorded the change of clothing as decisive legal proof of relapse.' },
      ],
    },
    {
      id: 'C',
      question: 'How did the forty-line confession enter the official Rouen Latin volume?',
      initialVersionIds: ['c_official'],
      versions: [
        {
          id: 'c_official',
          text: 'Chief Notary Guillaume Manchon independently transcribed the exact text read on the scaffold.',
          isTruth: false,
          isOfficial: true,
        },
        {
          id: 'c_truth',
          text: 'Bishop Cauchon intimidated Manchon in the scriptorium after vespers to bind a substituted forty-line text.',
          isTruth: true,
        },
      ],
      history: [
        { book: '1455–1456 Nullification Trial', versionId: 'c_truth', note: 'Manchon testified he worked under fear of English threats and judicial interference.' },
        { book: '1431 Rouen Transcripts', versionId: 'c_official', note: 'Bears notarized signatures attesting regular compilation.' },
        { book: 'Berry Herald Chronicle', versionId: 'c_truth', note: 'Charges the Rouen prelates with manipulating the written dossier.' },
      ],
    },
    {
      id: 'D',
      question: 'Did the court honor canonical prison law and record Joan’s protest on May 28?',
      initialVersionIds: ['d_official'],
      versions: [
        {
          id: 'd_official',
          text: 'Joan received lawful ecclesiastical custody without irons and offered no plea for transfer.',
          isTruth: false,
          isOfficial: true,
        },
        {
          id: 'd_truth',
          text: 'Joan remained shackled under three English soldiers in Bouvreuil, and her plea for a women’s church prison was omitted.',
          isTruth: true,
        },
      ],
      history: [
        { book: '1455–1456 Nullification Trial', versionId: 'd_truth', note: 'Confirmed Joan begged to be held by women in a church prison to protect her modesty.' },
        { book: 'Berry Herald Chronicle', versionId: 'd_truth', note: 'Condemns the broken promise of ecclesiastical detention.' },
        { book: '1431 Rouen Transcripts', versionId: 'd_official', note: 'Treated secular castle custody as an uncontested background fact.' },
      ],
    },
  ],
  endings: {
    truth: {
      stamp: 'VERDICT\nANNULLED',
      grade: 'Rank S · Iron Quill',
      gradeCode: 'S',
      title: 'The Nullification of Rouen',
      body: 'You bind every concealed truth into the apostolic record: the seven-line French schedule swapped for forty Latin lines, Cauchon’s intimidation of the scriptorium, the pre-dawn theft of Joan’s dress, and the iron leg-chains kept fast inside Bouvreuil.',
      aftermath:
        'At the cathedral of Notre-Dame de Rouen, the papal commissioners publicly tear up the 1431 sentence—exposing the relapse as a crafted legal trap for all Christendom to read.',
      artKey: 'joan_end_truth',
    },
    curved: {
      stamp: 'TRIAL\nUPHELD',
      grade: 'Rank A · Diplomatic Quill',
      gradeCode: 'A',
      title: 'Parchment Over Conscience',
      body: 'You uncovered the swapped abjuration and the stolen gown, yet when sealing the apostolic decree you upheld the Rouen tribunal’s tidy formula: lawful custody, faithful minutes, and willful relapse.',
      aftermath:
        'The seven-line slip and garrison bolt note vanish into sealed episcopal chests. Ecclesiastical order survives intact, while the ashes of Rouen speak no further.',
      artKey: 'joan_end_curved',
    },
    scapegoat: {
      stamp: 'BAILIFF\nCENSURED',
      grade: 'Rank B · Scapegoat Docket',
      gradeCode: 'B',
      title: 'A Minor Cleric Takes the Blame',
      body: 'You endorsed Bishop Cauchon’s smooth deflection and blamed Brother Jean Massieu for negligently leaving a sack of soldier’s clothes in the cell. The presiding prelate walks away vindicated while the trembling bailiff is stripped of office.',
      aftermath:
        'Outside the chapter door Massieu murmurs in the rain: "A humble bailiff can misplace a sack, Auditor—but did I also write forty lines of Latin after vespers?"',
      artKey: 'joan_end_scapegoat',
    },
    sealed: {
      stamp: 'DOSSIER\nSEALED',
      grade: 'Rank C · Unresolved Riddle',
      gradeCode: 'C',
      title: 'Rain Over the Old Market',
      body: 'All ten wax tapers have guttered out, leaving only the official 1431 Latin roll undisturbed. The apostolic inquest adjourns without disproving the charge of willful relapse.',
      aftermath:
        'Counsel for a fresh vigil: confront Bishop Cauchon with The Missing Woman’s Gown Log first, and watch whose poise fractures once blame shifts across the table.',
      artKey: 'joan_end_sealed',
    },
    partial: {
      stamp: 'HALF\nCHRONICLE',
      grade: 'Rank B · Partial Record',
      gradeCode: 'B',
      title: 'Torn Leaves of Rouen',
      body: 'You broke through part of the Rouen tribunal’s facade before daybreak, yet measured clerical excuses kept key folios shut. Proven contradictions sit uneasily beside the original condemnation.',
      aftermath:
        'Counsel for a fresh vigil: once another witness shakes a prelate’s or notary’s composure, return to press their earlier deflection at zero taper cost.',
      artKey: 'joan_end_partial',
    },
  },
};
