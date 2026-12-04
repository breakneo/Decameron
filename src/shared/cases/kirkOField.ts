import type { CaseDefinition } from '../types';

/**
 * Night 6 · Magistrate's Docket · Tier 2 (Bailiff Trial)
 * The Murder at Kirk o' Field (1567 · Edinburgh)
 *
 * Historical Sources:
 * - Scottish Privy Council Depositions (1567)
 * - George Buchanan, Detectio Mariae Reginae (1571)
 * - York-Westminster Conference Records (1568)
 * - English Ambassador Randolph's Dispatches (1567)
 */
export const KIRK_O_FIELD_CASE: CaseDefinition = {
  id: 'kirk-o-field',
  title: "The Murder at Kirk o' Field",
  subtitle: 'A Snowbound Inquest Amid the Shattered Provost’s House',
  eraLine: '1567 · Edinburgh · Reign of Mary, Queen of Scots',
  locationLine: "Kirk o' Field & Holyroodhouse",
  chroniclerRole: 'Clerk to the Scottish Privy Council',
  mission:
    "Unravel four disputed questions from the night Lord Darnley perished at Kirk o' Field before sealing the Privy Council record.",
  briefingSummary:
    "Before two in the morning on February 10, 1567, a deafening gunpowder blast reduced the Old Provost's Lodging at Kirk o' Field to rubble—yet King Consort Lord Darnley was found dead in the orchard outside, unmarked by fire. Three men hold the keys to that frozen night: Earl Bothwell's valet Nicholas Hubert 'French Paris', surviving bedchamber servant Thomas Nelson, and Lady Jean Gordon's Steward.",
  verdictLead:
    'The Privy Council will preserve only the findings you seal in crimson wax tonight. Inscribe facts proven by sworn contradiction; unproven questions must keep the Crown’s official account or remain open.',
  chronicleTitle: "Acta Consilii · Kirk o' Field",
  backdropKey: 'kirk_cover',
  openingShots: [
    {
      artKey: 'kirk_open_1',
      caption: "Edinburgh, February 9, 1567. Snow drifts against the wall of Kirk o' Field while torches depart for Holyrood.",
    },
    {
      artKey: 'kirk_open_2',
      caption: 'At two after midnight, black powder rips the house apart—yet Lord Darnley lies cold in the orchard unburned.',
    },
    {
      artKey: 'kirk_open_3',
      caption: 'Three witnesses hide behind smooth alibis and courtly dread. Light the wax tapers, Chronicler.',
    },
  ],
  bgmTheme: 'magistrate-court',
  weatherTheme: 'snow',
  difficultyTier: 2,
  category: 'magistrate',
  eraYear: 1567,
  historicalIntro:
    "In the early hours of February 10, 1567, Henry Stuart, Lord Darnley—husband to Mary, Queen of Scots—died at Kirk o' Field outside Edinburgh's city wall. Although a massive gunpowder charge shattered the lodging, Darnley and his page lay strangled in the neighboring orchard without burns. Scottish depositions, diplomatic dispatches, and the York-Westminster hearings collided fiercely over how powder entered the cellar, why royal furnishings were removed beforehand, and who waited beyond the orchard wall.",
  historicalRecords: [
    {
      id: 'rec-privy-council',
      bookTitle: 'Scottish Privy Council Depositions (1567)',
      authorEra: 'Privy Council of Scotland · 1567–1569',
      stanceLabel: 'Testimony of Nelson & French Paris',
      excerpt:
        '“Thomas Nelson deposed that the Queen’s rich black velvet bed was taken down and replaced with an old purple bed before the blast; French Paris confessed bearing duplicate keys.”',
      modernNote:
        'The 1567–1569 depositions preserve Thomas Nelson’s survivor testimony alongside Nicholas Hubert’s explosive confession regarding cellar powder and house keys.',
    },
    {
      id: 'rec-buchanan',
      bookTitle: 'Detectio Mariae Reginae',
      authorEra: 'George Buchanan · 1571',
      stanceLabel: 'The Orchard Strangulation & Removed Hangings',
      excerpt:
        '“Neither flesh nor linen upon the King’s body bore touch of fire or powder, proving he was drawn forth and strangled ere the vault blew skyward.”',
      modernNote:
        'Though fiercely partisan against Mary, Buchanan records the striking physical puzzle noted across Edinburgh: an unscorched body outside a pulverized house.',
    },
    {
      id: 'rec-york-westminster',
      bookTitle: 'York-Westminster Conference Records',
      authorEra: 'English & Scottish Commissioners · 1568',
      stanceLabel: 'The Disputed Casket Letters & Cellar Plot',
      excerpt:
        '“The Scottish lords produced French papers from a silver gilt casket concerning the removal of royal hangings and the sudden departure for Bastian’s wedding masque.”',
      modernNote:
        'Commissioners examined contested letters, servant statements, and key records while debating whether the Casket papers were authentic or doctored.',
    },
    {
      id: 'rec-randolph',
      bookTitle: "English Ambassador Randolph's Dispatches",
      authorEra: 'Thomas Randolph & Sir William Drury · 1567',
      stanceLabel: 'Diplomatic Intelligence from Edinburgh',
      excerpt:
        '“Word runs through the town that barrels from Dunbar Castle were carried by night through the postern gate while the Queen’s household made ready for Holyrood.”',
      modernNote:
        'Contemporary English border dispatches capture immediate street rumors, Dunbar powder shipments, and suspicion falling swiftly upon Earl Bothwell’s retainers.',
    },
  ],
  glossary: [
    { term: "Kirk o' Field", meaning: 'Collegiate church precinct on Edinburgh’s southern edge where Lord Darnley lodged while recovering.' },
    { term: 'Holyroodhouse', meaning: 'Royal palace at the foot of the Canongate where Queen Mary hosted a servant’s wedding banquet.' },
    { term: 'Dunbar Castle', meaning: 'Coastal fortress controlled by James Hepburn, Earl of Bothwell, housing royal gunpowder stores.' },
    { term: 'Casket Letters', meaning: 'French letters allegedly recovered from Earl Bothwell’s silver casket and presented in 1568.' },
    { term: 'Postern Gate', meaning: 'Small rear garden door in the town wall allowing discreet passage beneath the cellar vault.' },
    { term: 'Velvet Tester Bed', meaning: 'Costly black figured velvet canopy bed quietly stripped from the Queen’s lower room before the blast.' },
  ],
  candles: 10,
  timeSlots: [
    { label: 'Dusk Watch', clock: 'c. 19:00', caption: 'Queen’s Lower Chamber', artKey: 'kirk_slot_0' },
    { label: 'Banquet Watch', clock: 'c. 22:00', caption: 'Cellar & Postern Gate', artKey: 'kirk_slot_1' },
    { label: 'Midnight Watch', clock: 'c. 01:30', caption: 'Orchard Garden Wall', artKey: 'kirk_slot_2' },
    { label: 'Blast Watch', clock: 'c. 02:15', caption: "Ruins of Kirk o' Field", artKey: 'kirk_slot_3' },
  ],
  npcs: [
    {
      id: 'paris',
      name: 'Nicholas Hubert "French Paris"',
      title: 'Valet to Earl Bothwell',
      shortDesc: 'Quick-witted French servant who held duplicate chamber keys yet denies touching any Dunbar powder.',
      historical: true,
      portraitKey: 'kirk_npc_paris',
      initialCrack: 15,
      initialGuard: 60,
      secretMotive: 'Hiding that he signed in iron-hooped Dunbar gunpowder casks and guided armed men into the orchard.',
      confessText:
        'Paris drops to one knee, voice cracking in panic. "Mercy, Clerk! I signed for the Dunbar powder barrels in the cellar and unlocked the lower chamber with my duplicate key—Bothwell’s men waited beyond the orchard wall when Darnley climbed down in his nightshirt!"',
      confessFacts: ['a_truth'],
      missLine:
        '"Pardon, Magistrate, those two papers do not cross paths at all. A servant’s memory holds straighter than that."',
    },
    {
      id: 'steward',
      name: "Lady Jean Gordon's Steward",
      title: 'Keeper of the Royal Lodgings',
      shortDesc: 'Immaculate estate steward overseeing keys, hangings, and cellar tallies for Bothwell’s circle.',
      historical: false,
      portraitKey: 'kirk_npc_steward',
      initialCrack: 20,
      initialGuard: 60,
      secretMotive: 'Concealing that he countersigned the cellar powder tally and removed the Queen’s velvet bed before the blast.',
      secretSlipId: 's4',
      secretUnlockSummary: 'Yields his hidden furnishings removal tally',
      secretUnlockText:
        '"If French Paris drags my ledger through the mire, inspect this removal receipt I kept locked in my strongbox—orders came at dusk to strip the black velvet bed and hand over the postern key!"',
      secretUnlockFacts: [],
      confessText:
        'The Steward sets his quill down with stiff resignation. "So be it. I countersigned the Dunbar barrels under false linen labels, stripped the black velvet tester bed at dusk, and surrendered the postern gate key so Bothwell’s men could clear the watch!"',
      confessFacts: ['c_truth'],
      missLine:
        '"A tidy clerk checks his columns twice. There is no discrepancy between those two entries."',
    },
    {
      id: 'nelson',
      name: 'Thomas Nelson',
      title: 'Surviving Servant to Lord Darnley',
      shortDesc: 'Shaken bedchamber valet pulled alive from the fallen stones of the Provost’s House.',
      historical: true,
      portraitKey: 'kirk_npc_nelson',
      initialCrack: 20,
      initialGuard: 45,
      secretMotive: 'Terrified to admit Darnley smelled treason at dusk and fled into the orchard before the roof blew.',
      confessText:
        'Nelson shudders, clutching his wool coat. "God spare me! My lord saw the velvet bed stripped and set a rope by the window—minutes before the blast he scrambled out into the orchard, and I heard French voices seize him by the wall!"',
      confessFacts: ['d_truth'],
      missLine:
        '"My head still rings from the fallen timber, sir, yet those two accounts do not clash at all."',
    },
  ],
  relatedFigures: [
    {
      id: 'darnley',
      name: 'Henry Stuart, Lord Darnley',
      title: 'King Consort of Scotland',
      relationTag: 'Slain in the Orchard',
      portraitKey: 'kirk_rel_darnley',
      bio: 'Estranged husband of Queen Mary, found dead beside his page outside the blasted house without a single burn.',
    },
    {
      id: 'bothwell',
      name: 'James Hepburn, Earl of Bothwell',
      title: 'Lord High Admiral',
      relationTag: 'Commander of Dunbar',
      portraitKey: 'kirk_rel_bothwell',
      bio: 'Powerful Scottish border lord whose retainers carried black powder from Dunbar Castle into Edinburgh.',
    },
    {
      id: 'mary-stuart',
      name: 'Mary, Queen of Scots',
      title: 'Queen Regnant',
      relationTag: 'Departed for Holyrood',
      portraitKey: 'kirk_rel_mary',
      bio: 'Visited Darnley until late evening before returning by torchlight to Holyroodhouse for her servant’s wedding.',
    },
    {
      id: 'taylor',
      name: 'William Taylor',
      title: 'Lord Darnley’s Page',
      relationTag: 'Found Beside Darnley',
      portraitKey: 'kirk_rel_taylor',
      bio: 'Young personal attendant discovered strangled in the snow only paces from his master’s unscorched cloak.',
    },
  ],
  slips: [
    {
      id: 'p1',
      npcId: 'paris',
      timeIndex: 0,
      summary: 'Waited quietly outside the Queen’s supper door',
      location: 'Queen’s Lower Chamber',
      present: ['Paris', 'Royal Footmen'],
      originalText:
        '"At seven o’clock I stood quietly beside the torchbearers in the corridor while Queen Mary sat chatting warmly beside Lord Darnley’s hearth."',
    },
    {
      id: 'p2',
      npcId: 'paris',
      timeIndex: 1,
      summary: 'Carried only winter linen chests to the cellar',
      location: 'Cellar & Postern Gate',
      present: ['Paris', 'Two Porters'],
      originalText:
        '"Around ten I helped two porters carry ordinary winter linen boxes through the postern gate, seeing no iron-hooped powder barrels anywhere below."',
    },
    {
      id: 'p3',
      npcId: 'paris',
      timeIndex: 2,
      summary: 'Returned to Holyrood long before midnight',
      location: 'Holyrood Courtyard',
      present: ['Paris', 'Bothwell’s Retinue'],
      originalText:
        '"Long before half past one I walked back with Earl Bothwell’s torches to Holyroodhouse and never set foot near the frozen orchard wall."',
    },
    {
      id: 'p4',
      npcId: 'paris',
      timeIndex: 3,
      summary: 'Blamed a stray kitchen spark for the blast',
      location: "Ruins of Kirk o' Field",
      present: ['Paris', 'Town Watch'],
      originalText:
        '"When the blast shook Edinburgh, no royal furniture had been moved early and no duplicate keys existed—some careless servant must have spilled sparks."',
    },
    {
      id: 's1',
      npcId: 'steward',
      timeIndex: 0,
      summary: 'Checked household accounts at Holyrood desk',
      location: 'Steward’s Counting Room',
      present: ['Steward'],
      originalText:
        '"At dusk I sat balancing candle tallies inside Lady Jean’s counting room, giving no thought to the royal furnishings over at Kirk o’ Field."',
    },
    {
      id: 's2',
      npcId: 'steward',
      timeIndex: 1,
      summary: 'Left all beds and doors untouched that night',
      location: 'Queen’s Lower Chamber',
      present: ['Steward', 'Housemaids'],
      originalText:
        '"Every velvet hanging, canopy bed, and iron door lock inside the Provost’s House remained untouched in its customary order throughout that Sunday evening."',
    },
    {
      id: 's3',
      npcId: 'steward',
      timeIndex: 2,
      summary: 'Never signed any cellar cask delivery ledger',
      location: 'Cellar Stairway',
      present: ['Steward'],
      originalText:
        '"The stone vault beneath the Queen’s chamber stayed bolted shut after curfew, and my seal never authorized a single cask into that cellar."',
    },
    {
      id: 's4',
      npcId: 'steward',
      timeIndex: 3,
      summary: 'Sealed inventory hidden inside brass dispatch box',
      location: 'Steward’s Counting Room',
      present: ['Steward'],
      originalText:
        '"The Steward keeps one hand resting steadily over a locked brass strongbox, refusing to produce its receipts while his composure remains unbroken."',
      locked: true,
      unlockHint:
        'His discipline holds too firm to surrender the strongbox ledger. Force another witness to turn accusation directly against him.',
    },
    {
      id: 'n1',
      npcId: 'nelson',
      timeIndex: 0,
      summary: 'Saw Darnley calm and unsuspecting at dusk',
      location: 'Darnley’s Bedchamber',
      present: ['Nelson', 'Lord Darnley'],
      originalText:
        '"At dusk Lord Darnley smiled peacefully over his psalm book, suspecting no treachery in the house and preparing no means of sudden escape."',
    },
    {
      id: 'n2',
      npcId: 'nelson',
      timeIndex: 1,
      summary: 'Smelled sulfur and heard iron hoops below',
      location: 'Upper Bedchamber Floor',
      present: ['Nelson', 'William Taylor'],
      originalText:
        '"At ten o’clock sharp sulfur drifted up through the floorboards while heavy iron-hooped barrels rolled across the stone vault directly beneath our beds."',
    },
    {
      id: 'n3',
      npcId: 'nelson',
      timeIndex: 2,
      summary: 'Slept undisturbed until falling beams woke him',
      location: 'Servant’s Alcove',
      present: ['Nelson'],
      originalText:
        '"I slept straight through half past one inside my alcove, hearing neither footsteps in the orchard nor any cry from my master outside."',
    },
    {
      id: 'n4',
      npcId: 'nelson',
      timeIndex: 3,
      summary: 'Believed the Queen left purely by sudden whim',
      location: "Ruins of Kirk o' Field",
      present: ['Nelson', 'Bailies of Edinburgh'],
      originalText:
        '"Queen Mary rode back to Holyrood only because she suddenly remembered a servant’s wedding masque, with no prior signs inside the house."',
    },
  ],
  evidences: [
    {
      id: 'ev-cord',
      title: 'The Unscorched Silk Cord',
      shortLabel: 'Clean of soot; smeared with French tack resin',
      artKey: 'kirk_ev_cord',
      detail:
        'A braided silk garrote cord found beside Lord Darnley’s unburned body in the orchard snow. It carries zero blast soot, yet holds tufts of Darnley’s furred nightgown and French saddle resin.',
    },
    {
      id: 'ev-ledger',
      title: 'Cellar Gunpowder Ledger',
      shortLabel: 'Dunbar iron-hooped casks logged by N.H. & Steward',
      artKey: 'kirk_ev_ledger',
      detail:
        'A torn cellar tally listing two iron-hooped casks from Dunbar Castle disguised as "winter linen chests," signed with the initials N.H. and stamped by the lodging Steward’s audit seal.',
    },
    {
      id: 'ev-letter',
      title: 'The Casket Letter Fragment',
      shortLabel: 'Dusk note ordering velvet bed removal & postern key',
      artKey: 'kirk_ev_letter',
      detail:
        'A French fragment copied from the silver casket, dated dusk on February 9, instructing that the costly black velvet bed be swapped out and the postern key left ready before the Holyrood masque.',
    },
  ],
  contradictions: [
    {
      id: 'r1-paris-cord',
      pair: ['p3', 'ev-cord'],
      speakerNpcId: 'paris',
      revisedSlipId: 'p3',
      action: 'COUNTER_ACCUSE',
      accuseNpcId: 'steward',
      newSummary: 'Passed the orchard; blames Nelson & the Steward',
      newText:
        '"My French saddle wax only brushed a bridle in the lane—Thomas Nelson unlatched the back door for strangers, while Lady Jean’s Steward dismissed the gate watch before midnight!"',
      fallbackDialogue:
        'Paris flicks sweat from his collar and points furiously. "That resin proves nothing! Servant Nelson unbolted the rear stair for intruders, and the Steward pulled the gate watch away early!"',
      crackDelta: 30,
      unlockFacts: ['b_scapegoat'],
      note: 'Cornered by the unscorched silk cord, French Paris accuses Thomas Nelson of opening the rear door and turns blame on the Steward.',
    },
    {
      id: 'r2-nelson-paris3',
      pair: ['n3', 'p3'],
      requiresRules: ['r1-paris-cord'],
      speakerNpcId: 'nelson',
      revisedSlipId: 'n3',
      action: 'COUNTER_ACCUSE',
      accuseNpcId: 'paris',
      newSummary: 'Heard Darnley flee & French voices seize him',
      newText:
        '"Liar! I never let killers inside—my lord smelled the slow match, climbed out the window into the orchard, and I heard your French voice bark orders by the wall before the blast!"',
      fallbackDialogue:
        'Nelson shakes with rage, pointing straight at Paris. "I unlocked nothing! Lord Darnley fled out the window in his nightshirt, and your French voice shouted in the orchard minutes before the house blew!"',
      crackDelta: 22,
      unlockFacts: ['b_truth'],
      note: 'Thomas Nelson refutes Paris’s slander and reveals Lord Darnley fled into the orchard where French-speaking men intercepted him.',
    },
    {
      id: 'r3-paris-ledger',
      pair: ['p2', 'ev-ledger'],
      speakerNpcId: 'paris',
      revisedSlipId: 'p2',
      action: 'REVISE_ALIBI',
      newSummary: 'Signed for Dunbar gunpowder casks as linen',
      newText:
        '"Those initials N.H. leave me trapped... yes, I signed in two iron-hooped Dunbar gunpowder barrels under linen labels and poured the powder straight beneath the King’s floor."',
      fallbackDialogue:
        'Paris stares at his own initials, color draining from his cheeks. "Very well! They were Dunbar gunpowder casks disguised as winter linen—I carried them down and stacked the train myself!"',
      crackDelta: 28,
      unlockFacts: ['a_truth'],
      note: 'The cellar gunpowder ledger breaks Paris’s linen cover story and links him directly to the Dunbar barrels.',
      bluff: {
        breakGuardMax: 45,
        breakCrackMin: 40,
        newSummary: 'Claims porters reuse old Dunbar cargo casks',
        newText:
          '"Scottish porters pack dry linen inside old iron-hooped Dunbar casks to keep out sleet. Signing N.H. on a household delivery list proves thrift, not treason."',
        fallbackDialogue:
          'Paris shrugs with practiced courtly ease. "Porters reuse old Dunbar casks for winter linens to keep out snow. Signing my initials on a luggage slip proves thrift, nothing more."',
        crackDelta: 15,
        guardDrop: 10,
        note: 'Paris smoothly dismisses the iron-hooped Dunbar barrels as recycled luggage containers, his poise intact.',
      },
    },
    {
      id: 'r4-paris-nelson2',
      pair: ['p2', 'n2'],
      speakerNpcId: 'paris',
      revisedSlipId: 'p2',
      action: 'REVISE_ALIBI',
      newSummary: 'Concedes rolling black-powder casks at ten',
      newText:
        '"If Nelson smelled raw sulfur through the boards at ten, I cannot deny it—we rolled heavy Dunbar powder barrels into the vault while the masque began at Holyrood."',
      fallbackDialogue:
        'Paris clenches his fists. "Curse those thin floorboards! Yes—we rolled the powder casks under the bedchamber at ten o’clock and laid a slow fuse toward the doorway."',
      crackDelta: 25,
      unlockFacts: ['a_truth'],
      note: 'Nelson’s sulfur testimony forces Paris to admit rolling powder casks beneath the bedchamber at ten.',
    },
    {
      id: 'r5-paris-letter',
      pair: ['p4', 'ev-letter'],
      speakerNpcId: 'paris',
      revisedSlipId: 'p4',
      action: 'REVISE_ALIBI',
      newSummary: 'Admits duplicate keys & planned bed removal',
      newText:
        '"No stray kitchen spark blew that house... I delivered duplicate chamber keys after dusk once the costly velvet bed was cleared out for the night’s work."',
      fallbackDialogue:
        'Paris drops his suave mask at last. "It was no kitchen spark. The black velvet bed came down before dusk, and I handed over duplicate keys so the fuse could be lit cleanly."',
      crackDelta: 24,
      unlockFacts: ['a_truth'],
      note: 'The Casket Letter fragment shatters Paris’s accidental-spark claim and confirms duplicate keys were prepared beforehand.',
      bluff: {
        breakGuardMax: 45,
        breakCrackMin: 40,
        newSummary: 'Dismisses the French fragment as forged gossip',
        newText:
          '"Half of Edinburgh scribbles French court gossip and calls it silver-casket proof. An unsigned scrap about velvet curtains cannot prove how a cellar caught fire."',
        fallbackDialogue:
          'Paris smiles thinly and waves a hand. "Half of Edinburgh copies French gossip and claims it came from a silver casket. An unsigned note about curtains proves no crime."',
        crackDelta: 15,
        guardDrop: 10,
        note: 'Paris lightly questions the provenance of the French fragment, maintaining a composed expression.',
      },
    },
    {
      id: 'r6-steward-ledger',
      pair: ['s3', 'ev-ledger'],
      speakerNpcId: 'steward',
      revisedSlipId: 's3',
      action: 'REVISE_ALIBI',
      newSummary: 'Countersigned the false cellar cask entry',
      newText:
        '"My audit stamp leaves no room for evasion... I unlocked the vault at ten and countersigned the Dunbar casks under false linen entries on Earl Bothwell’s private word."',
      fallbackDialogue:
        'The Steward’s rigid shoulders sag. "My own audit seal convicts me. I opened the stone cellar at ten and stamped Bothwell’s powder barrels as ordinary linen chests."',
      crackDelta: 28,
      unlockFacts: ['c_truth'],
      note: 'The audit seal on the cellar ledger forces the Steward to admit clearing the Dunbar powder casks into the vault.',
      bluff: {
        breakGuardMax: 45,
        breakCrackMin: 45,
        newSummary: 'Insists junior clerks stamp routine store sheets',
        newText:
          '"My counting-room stamp sits on an open desk for junior pantry clerks to mark firewood and linen deliveries. An ink mark proves office routine, not my presence."',
        fallbackDialogue:
          'The Steward replies with icy precision. "Junior pantry clerks use my office stamp on every winter linen sheet. An ink mark confirms clerical routine, not my own hand."',
        crackDelta: 15,
        guardDrop: 10,
        note: 'The Steward coolly deflects responsibility onto junior clerks without breaking his formal posture.',
      },
    },
    {
      id: 'r7-steward-secret',
      pair: ['s2', 's4'],
      speakerNpcId: 'steward',
      revisedSlipId: 's2',
      action: 'COUNTER_ACCUSE',
      accuseNpcId: 'paris',
      newSummary: 'Stripped the velvet bed & gave Paris the key',
      newText:
        '"My strongbox receipt tells the ugly truth—I had the Queen’s rich black velvet bed replaced with an old frame at dusk, and French Paris took the postern key straight from my palm!"',
      fallbackDialogue:
        'The Steward lays the hidden inventory on the table, eyes flashing at Paris. "Look at the receipt! I removed the velvet bed at dusk, and French Paris himself pocketed the postern gate key!"',
      crackDelta: 30,
      unlockFacts: ['c_truth'],
      note: 'The Steward’s hidden removal tally ruins his claim that furnishings stayed untouched and implicates Paris with the postern key.',
    },
    {
      id: 'r8-nelson-letter',
      pair: ['n4', 'ev-letter'],
      speakerNpcId: 'nelson',
      revisedSlipId: 'n4',
      action: 'COUNTER_ACCUSE',
      accuseNpcId: 'steward',
      newSummary: 'Saw the Steward strip hangings before departure',
      newText:
        '"The wedding departure was no sudden whim—I watched Lady Jean’s Steward haul out the black velvet bed and tapestries hours before the Queen even called for her torches!"',
      fallbackDialogue:
        'Nelson’s voice trembles with sudden courage. "It was planned long before the torches came! That Steward had men stripping the Queen’s velvet bed and hangings while dusk still hung over the yard!"',
      crackDelta: 32,
      unlockFacts: ['d_truth'],
      note: 'The Casket Letter fragment pushes Nelson to confirm the Steward stripped valuable royal furnishings hours before the blast.',
    },
    {
      id: 'r9-nelson-cord',
      pair: ['n1', 'ev-cord'],
      speakerNpcId: 'nelson',
      revisedSlipId: 'n1',
      action: 'REVISE_ALIBI',
      newSummary: 'Darnley feared ambush & kept a chair rope ready',
      newText:
        '"My lord was not calm at dusk... seeing the velvet hangings stripped frightened him deeply, so he kept his furred cloak and an escape rope coiled beside the window."',
      fallbackDialogue:
        'Nelson wipes his eyes grimly. "Lord Darnley knew danger closed in once the velvet bed vanished. He laid his furred cloak and a knotted rope beside the shutter—yet the silk cord waited in the snow."',
      crackDelta: 26,
      unlockFacts: ['d_truth'],
      note: 'Fur tufts from Darnley’s nightgown on the silk cord lead Nelson to admit his master sensed a trap and fled by the window.',
    },
  ],
  facts: [
    {
      id: 'A',
      question: "How did black powder reach the vault beneath Kirk o' Field?",
      initialVersionIds: ['a_official'],
      versions: [
        {
          id: 'a_official',
          text: 'Unknown night raiders forced the cellar door without help from inside the household.',
          isTruth: false,
          isOfficial: true,
        },
        {
          id: 'a_truth',
          text: 'French Paris brought iron-hooped Dunbar powder casks through the postern gate disguised as winter linens.',
          isTruth: true,
        },
      ],
      history: [
        { book: 'Privy Council Depositions', versionId: 'a_truth', note: 'French Paris confessed admitting powder casks and holding duplicate keys.' },
        { book: 'Randolph’s Dispatches', versionId: 'a_truth', note: 'Tracked gunpowder transport from Earl Bothwell’s fortress at Dunbar.' },
        { book: 'Initial Proclamation', versionId: 'a_official', note: 'Early royal proclamations blamed unidentified conspirators.' },
      ],
    },
    {
      id: 'B',
      question: 'How did Lord Darnley actually meet his death that winter night?',
      initialVersionIds: ['b_official'],
      versions: [
        {
          id: 'b_official',
          text: 'The sudden gunpowder blast hurled Lord Darnley from his upper bedchamber into the orchard.',
          isTruth: false,
          isOfficial: true,
        },
        {
          id: 'b_scapegoat',
          text: 'Servant Thomas Nelson negligently unbolted the rear door, letting street brigands enter.',
          isTruth: false,
          scapegoat: true,
        },
        {
          id: 'b_truth',
          text: 'Darnley fled through the window before the blast and was strangled by Bothwell’s men in the orchard.',
          isTruth: true,
        },
      ],
      history: [
        { book: 'George Buchanan', versionId: 'b_truth', note: 'Emphasizes that Darnley’s unscorched body proved strangulation prior to the explosion.' },
        { book: 'Privy Council Depositions', versionId: 'b_truth', note: 'Notes cloak, slippers, and rope found beside the orchard body.' },
        { book: 'Official Blast Notice', versionId: 'b_official', note: 'First bulletins attributed the King Consort’s death solely to the ruined house.' },
      ],
    },
    {
      id: 'C',
      question: 'Who cleared the royal furnishings and opened cellar access beforehand?',
      initialVersionIds: ['c_official'],
      versions: [
        {
          id: 'c_official',
          text: 'All hangings, beds, and cellar locks remained untouched until the explosion struck.',
          isTruth: false,
          isOfficial: true,
        },
        {
          id: 'c_truth',
          text: "Lady Jean Gordon's Steward stripped the black velvet bed at dusk, stamped the false ledger, and gave Paris the postern key.",
          isTruth: true,
        },
      ],
      history: [
        { book: 'Privy Council Depositions', versionId: 'c_truth', note: 'Records the quiet swap of Queen Mary’s costly velvet bed for an old frame.' },
        { book: 'York-Westminster Records', versionId: 'c_truth', note: 'Examined household orders and duplicate key custody before the blast.' },
        { book: 'Palace Defense', versionId: 'c_official', note: 'Supporters argued furniture changes reflected ordinary travel arrangements.' },
      ],
    },
    {
      id: 'D',
      question: 'Was the Queen’s evening departure to Holyroodhouse truly an unannounced whim?',
      initialVersionIds: ['d_official'],
      versions: [
        {
          id: 'd_official',
          text: 'The departure occurred spontaneously for a wedding masque, leaving Darnley wholly reassured.',
          isTruth: false,
          isOfficial: true,
        },
        {
          id: 'd_truth',
          text: 'Stripped hangings and dusk orders preceded the masque; Darnley sensed a trap and prepared his window escape.',
          isTruth: true,
        },
      ],
      history: [
        { book: 'York-Westminster Records', versionId: 'd_truth', note: 'Debated the Casket Letter timing alongside the household removal of valuables.' },
        { book: 'Privy Council Depositions', versionId: 'd_truth', note: 'Nelson testified Darnley noticed the house changes and grew fearful before retiring.' },
        { book: 'Queen’s Manifesto', versionId: 'd_official', note: 'Maintained the return to Holyrood was an innocent wedding engagement.' },
      ],
    },
  ],
  endings: {
    truth: {
      stamp: 'PLOT\nUNMASKED',
      grade: 'Rank S · Iron Quill',
      gradeCode: 'S',
      title: 'The Silk Cord in the Snow',
      body: "You enter the full conspiracy into the Privy Council register: Dunbar gunpowder disguised as winter linen, the Steward's dusk removal of the velvet bed, Darnley's desperate flight through the window, and the unscorched silk cord waiting beside the orchard wall.",
      aftermath:
        'Before summer closes, Scotland erupts at Carberry Hill—and your sealed depositions become the sharpest blade laid before the commissioners at York and Westminster.',
      artKey: 'kirk_end_truth',
    },
    curved: {
      stamp: 'COURT\nACQUITTAL',
      grade: 'Rank A · Diplomatic Quill',
      gradeCode: 'A',
      title: 'Ash Covers the Orchard',
      body: 'You exposed the cellar powder train and the stripped velvet bed, yet when sealing the docket you signed the tactful court verdict: unknown raiders, an accidental blast, and an innocent wedding masque.',
      aftermath:
        'Earl Bothwell strides free through Edinburgh escorted by armed retainers, while the cellar tally and unscorched silk cord disappear into the Holyrood hearth.',
      artKey: 'kirk_end_curved',
    },
    scapegoat: {
      stamp: 'SERVANT\nCONDEMNED',
      grade: 'Rank B · Scapegoat Docket',
      gradeCode: 'B',
      title: 'The Survivor Pays the Price',
      body: 'You accepted French Paris’s glib deflection and blamed Thomas Nelson for unbolting the rear door to street brigands. Bothwell’s household leaves the tolbooth untouched while the bruised survivor is led away in irons.',
      aftermath:
        'At the iron grille Nelson turns back through the snow: "I barely crawled alive from those stones, Clerk—did I also carry iron powder casks from Dunbar Castle?"',
      artKey: 'kirk_end_scapegoat',
    },
    sealed: {
      stamp: 'DOSSIER\nSEALED',
      grade: 'Rank C · Unresolved Riddle',
      gradeCode: 'C',
      title: 'Frost Over Shattered Stone',
      body: "All ten wax tapers have burned to ash, leaving only official proclamations over the ruined Provost's House. The docket closes without naming who carried the powder or waited by the orchard wall.",
      aftermath:
        'Counsel for a fresh vigil: test The Unscorched Silk Cord against French Paris first, and watch whose composure breaks once the accusation flies.',
      artKey: 'kirk_end_sealed',
    },
    partial: {
      stamp: 'HALF\nCHRONICLE',
      grade: 'Rank B · Partial Record',
      gradeCode: 'B',
      title: 'Smoke Over Edinburgh',
      body: 'You cracked part of the Kirk o’ Field conspiracy before dawn, yet cool household excuses kept crucial tallies sealed. Half-proven facts sit awkwardly beside official evasions.',
      aftermath:
        'Counsel for a fresh vigil: once you shake a guarded witness through another testimony, return to pierce their earlier excuse at zero taper cost.',
      artKey: 'kirk_end_partial',
    },
  },
};
