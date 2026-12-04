/**
 * Decameron — Daily Historical Trials · Phase 3C 美术批量生产脚本
 * 生成 Nights 6–10（5 卷 × 20 张 = 100 张）Caravaggio / Rembrandt Chiaroscuro 暗调写实油画 WebP 美术：
 * - kirk-o-field (Night 6 · 1567 Edinburgh)
 * - joan-of-arc (Night 7 · 1431 Rouen)
 * - iron-mask (Night 8 · 1703 Paris)
 * - alexander-cup (Night 9 · 323 BC Babylon)
 * - knights-templar (Night 10 · 1307 Paris)
 *
 * 每卷固定 20 张（输出至 public/art/<caseId>/<key>.webp）：
 *   cover.webp (16:9, <=960px)
 *   open_0.webp / open_1.webp / open_2.webp (16:9, <=960px)
 *   3 证人 × 4 表情：<witnessId>_{calm,nervous,defensive,broken}.webp (1:1, <=640px, calm 图生图保持同人同服)
 *   3 物证：<evidenceId>.webp (1:1, <=640px, 暗调静物油画特写)
 *   verdict_bg.webp (16:9, <=960px)
 *
 * 用法：
 *   node scripts/gen_art_part2.mjs
 *   node scripts/gen_art_part2.mjs --force
 *   node scripts/gen_art_part2.mjs --only=kirk-o-field
 *   node scripts/gen_art_part2.mjs --only=kirk-o-field/cover,joan-of-arc/cauchon_calm
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PUB_ART_DIR = path.join(ROOT, 'public', 'art');
const RAW_CACHE_DIR = path.join(os.tmpdir(), 'decameron-art-part2-raw');
fs.mkdirSync(PUB_ART_DIR, { recursive: true });
fs.mkdirSync(RAW_CACHE_DIR, { recursive: true });

const keyPath = path.join(os.homedir(), '.config', 'gemini', 'api_key');
const API_KEY =
  process.env.GEMINI_API_KEY ||
  (fs.existsSync(keyPath) ? fs.readFileSync(keyPath, 'utf8').trim() : '');
if (!API_KEY) {
  console.error('缺少 ~/.config/gemini/api_key 或环境变量 GEMINI_API_KEY');
  process.exit(1);
}

const FORCE = process.argv.includes('--force');
const ONLY_ARG = process.argv.find((a) => a.startsWith('--only='));
const ONLY_TOKENS = ONLY_ARG
  ? ONLY_ARG.slice('--only='.length)
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
  : null;
const CONCURRENCY = Number(
  process.argv.find((a) => a.startsWith('--concurrency='))?.slice('--concurrency='.length) || 5
);

const MODELS = ['gemini-3.1-flash-image-preview', 'gemini-2.5-flash-image'];
const MAX_FILE_BYTES = 90 * 1024; // 单张硬上限 90 KB

const NO_TEXT_RULE =
  'STRICTLY NO text, NO letters, NO Latin inscriptions, NO words, NO numbers, NO signatures, NO artist signature in any corner, NO calligraphy, NO watermarks, NO frames, NO borders.';

const MASTER_OIL_STYLE =
  'Museum-grade Baroque Old Master oil painting on dark primed canvas in the authentic chiaroscuro and tenebrism tradition of Caravaggio and Rembrandt van Rijn, dramatic single-source candlelight and cold directional window light emerging from deep umber and obsidian shadows, rich tactile impasto brushwork, visible subtle canvas weave and aged museum varnish patina, painterly anatomical realism, solemn historical tragedy atmosphere.';

const PORTRAIT_FRAMING =
  'Chest-up oil portrait centered in frame, three-quarter turned torso looking toward the viewer, expressive painterly chiaroscuro modeling across brow, cheekbones, and hands, deep dark atmospheric background with subtle vignette, museum portrait composition.';

const STILL_LIFE_FRAMING =
  'Dutch Golden Age and Caravaggio dark chiaroscuro oil still-life close-up on a heavily shadowed ancient tabletop, dramatic raking warm taper candlelight highlighting worn textures of metal, wax, fabric, and aged parchment against deep obsidian shadow, museum-grade forensic still life.';

const MOOD_PROMPTS = {
  nervous:
    'Keep the EXACT same person, facial bone structure, age, hair, beard if any, headwear, historical period attire, lighting direction, oil painting brushwork, background, and framing unchanged. ONLY modify the facial expression and subtle posture: tense anxious eyes darting slightly aside, damp sheen of cold nervous sweat across forehead and temples, eyebrows drawn up in unease, lips tight and uneasy, visibly cornered and apprehensive.',
  defensive:
    'Keep the EXACT same person, facial bone structure, age, hair, beard if any, headwear, historical period attire, lighting direction, oil painting brushwork, background, and framing unchanged. ONLY modify the facial expression and subtle posture: hardened suspicious glare directly at the viewer, brow deeply furrowed in stern defiance, jaw set firmly, chin pulled slightly back, lips compressed in cold guarded hostility.',
  broken:
    'Keep the EXACT same person, facial bone structure, age, hair, beard if any, headwear, historical period attire, lighting direction, oil painting brushwork, background, and framing unchanged. ONLY modify the facial expression and subtle posture: pale hollowed face overcome by collapse and despair, reddened glistening tearful eyes, brows raised in anguish, mouth slightly parted in shaken defeat, glistening sweat on brow, emotionally shattered.',
};

/** 5 卷 Nights 6–10 完整美术配置（ID 严格对齐 src/shared/cases/*.ts） */
const CASES = [
  {
    id: 'kirk-o-field',
    eraStyle:
      '1567 Edinburgh Scotland, freezing winter snowstorm at midnight, dark soot-stained Scottish granite masonry, flickering tallow candlelight contrasting with icy steel-blue snow glare, authentic 16th-century Scottish Tudor and Elizabethan winter attire (heavy dark wool doublets, linen neck collars, fur-trimmed wool cloaks; STRICTLY NO 18th-century powdered wigs, NO Victorian clothes, NO modern objects).',
    cover:
      'Sweeping dramatic 16th-century oil painting of the shattered granite ruins of the Old Provost’s Lodging at Kirk o’ Field in Edinburgh on a freezing snowy February night in 1567; snowdrifts blanketing fallen stone walls and bare orchard trees on the right, dark smoke drifting into an indigo winter sky, warm flickering amber lantern and torch glow illuminating snow-dusted flagstones and a solitary dark cloak lying in the orchard shadows in the foreground, deep shadowed left side for composition balance.',
    openings: [
      'Wide atmospheric oil painting of snow drifting silently against the dark stone gable and narrow mullioned windows of Kirk o’ Field lodging on the edge of 1567 Edinburgh at dusk, a procession of warm amber royal torches receding down a snowy lane toward distant Holyroodhouse, brooding winter stillness.',
      'Dramatic nocturnal oil painting of the explosive aftermath at Kirk o’ Field at two after midnight in February 1567: billowing ember-lit smoke rising from pulverized timber and granite rubble into falling snow, while across the shadowed stone orchard wall a lone unburned furred cloak and a coiled silk cord lie pale in cold moonlight.',
      'Candlelit interior oil painting of a solemn 1567 Scottish Privy Council inquiry chamber in Edinburgh on a snowy night: dark oak paneled walls, frost on leaded glass windows, ten slender glowing beeswax tapers illuminating an antique oak magistrate desk holding crimson sealing wax, rolled blank parchments, and iron keys.',
    ],
    verdict:
      'Grand solemn oil painting of the Scottish Privy Council tribunal chamber at dawn after snowstorm in 1567 Edinburgh: pale icy blue winter dawn slanting through tall leaded windows across a dark carved oak council table draped in deep crimson wool, flickering wax tapers, brass candlestick, red sealing wax, and heavy leather-bound council ledgers emerging from deep Rembrandt shadow.',
    witnesses: {
      paris:
        'A 34-year-old French valet man in 1567 Scotland (Nicholas Hubert called French Paris), lean quick-witted sharp face, shrewd dark eyes, neatly trimmed pointed French goatee and mustache, wearing an authentic 16th-century dark charcoal quilted wool Tudor valet doublet with modest white linen collar and a worn dark cloak dusted with Edinburgh snow, holding a discreet iron chamber key near his cuff, calm sly composed expression.',
      steward:
        'A 50-year-old immaculate Scottish estate steward man in 1567 Edinburgh (Lady Jean Gordon’s Steward), austere angular clean-shaven or close-trimmed graying bearded face, cool disciplined watchful eyes, wearing an authentic 16th-century deep black wool Tudor steward’s gown trimmed with dark brown fur over a starched modest white linen ruff, a heavy silver steward’s chain across his shoulders, calm rigid formal expression.',
      nelson:
        'A 38-year-old Scottish royal bedchamber servant man in 1567 Edinburgh (Thomas Nelson, survivor of the blast), weathered honest face with faint soot smudge and small plaster dust on his brow, wide shaken hazel eyes, unkempt brown hair and short stubble, wearing a coarse heavy undyed-brown Scottish wool winter coat wrapped tightly around his shoulders over rough linen shirt, calm yet solemn sober expression.',
    },
    evidences: {
      'ev-cord':
        'Close-up oil still life on dark weathered oak beside frosted stone: a braided dark crimson-and-ivory silk garrote cord completely clean of ash or soot, smeared faintly with glossy dark brown saddle resin and tangled with delicate tufts of pale fur from a nightgown lining, illuminated by a single warm tallow candle flame against obsidian shadow.',
      'ev-ledger':
        'Close-up oil still life on a dark cellar oak barrel lid: a torn, soot-edged 16th-century laid-paper cellar inventory sheet displaying ONLY faint blurred abstract dark ink column strokes and a stamped red wax audit seal (STRICTLY NO legible letters or words), resting beside a tarnished iron barrel hoop fragment and spilled grains of coarse black gunpowder.',
      'ev-letter':
        'Close-up oil still life on dark Tudor velvet and oak: an ornate half-open engraved silver-gilt 16th-century French casket revealing a folded cream rag-paper letter fragment with broken crimson wax seal and ONLY faint indecipherable blurred brown ink lines (STRICTLY NO legible words or Latin), beside a heavy forged iron postern gate key.',
    },
  },
  {
    id: 'joan-of-arc',
    eraStyle:
      '1431 Rouen France during the Hundred Years’ War, dreary cold autumn rain and damp mist, weathered Gothic limestone cathedral arches and stark Bouvreuil fortress prison stone, warm flickering beeswax tapers against slate-gray rainy gloom, authentic early 15th-century late medieval French ecclesiastical vestments, clerical robes, and soldiers’ steel armor (STRICTLY NO 16th-century Tudor ruffs, NO modern glasses, NO electric lights).',
    cover:
      'Monumental dark Baroque oil painting of the rain-slicked Gothic stone courtyard of Saint-Ouen and the looming cylindrical keep of Château de Bouvreuil in 1431 Rouen under heavy slate-gray autumn clouds; cold rain streaking across dark cobblestones, a stark wooden preacher’s scaffold dimly lit by warm flickering pitch torches on the right, iron prison bars glowing faintly high in the wet limestone tower, deep brooding shadows on the left.',
    openings: [
      'Wide atmospheric oil painting of Saint-Ouen cemetery in 1431 Rouen beneath cold slanting rain: dark wet wooden judgment scaffold facing sombre crowds in medieval hoods, crimson-robed prelates standing above while a wooden executioner’s tumbrel cart waits ominously in the muddy shadow below.',
      'Oppressive chiaroscuro oil painting inside the cold damp limestone tower cell of Château de Bouvreuil at pre-dawn in 1431: heavy forged iron leg-chains bolted to an oak timber beam, a coarse gray woman’s wool gown vanished into shadow while a rumpled burlap sack of dark soldier’s hose lies tossed on a straw pallet beneath a narrow barred rain-streaked slit window.',
      'Candlelit oil painting inside the vaulted Gothic chapter room of the Rouen ecclesiastical tribunal in 1431: towering damp stone arches, heavy oak notary tables laden with rolled calfskin vellum scrolls, horn inkwells, goose quills, and glowing wax tapers casting long ominous shadows.',
    ],
    verdict:
      'Solemn vaulted Gothic ecclesiastical tribunal chamber in 1431 Rouen painted in deep Rembrandt chiaroscuro: pale rainy cathedral light piercing narrow lancet windows onto a heavy oak auditor’s table draped in dark muted burgundy cloth, ancient leather-bound trial codices, broken crimson episcopal wax seals, iron keys, and steady flickering beeswax tapers.',
    witnesses: {
      cauchon:
        'A 60-year-old commanding French medieval bishop man in 1431 Rouen (Bishop Pierre Cauchon), sharp aristocratic weathered face, calculating cold dark eyes, clean-shaven lined jaw, wearing an authentic 15th-century deep violet-crimson silk episcopal cappa magna and dark hooded mozetta over white pleated rochet, dark clerical skullcap, and heavy gold bishop’s ring visible near his chest, calm imperious expression.',
      manchon:
        'A 36-year-old meticulous 15th-century French ecclesiastical notary scribe man in 1431 Rouen (Guillaume Manchon), narrow tired scholarly face, thoughtful cautious eyes, subtle dark stubble, wearing an authentic early 15th-century dark charcoal-brown wool clerical robe with black medieval chaperon hood folded neatly over his shoulders, holding a dark leather folio tucked near his arm, calm restrained dutiful expression.',
      massieu:
        'A 30-year-old anxious young 15th-century French escort priest and bailiff man in 1431 Rouen (Brother Jean Massieu), earnest pale clean-shaven face, compassionate worried eyes, medieval monastic tonsure haircut, wearing a simple worn dark brown-black coarse wool clerical cassock and hood damp from autumn rain, calm subdued solemn expression.',
    },
    evidences: {
      'ev-abjuration':
        'Close-up oil still life on dark cathedral oak: a narrow rough strip of coarse yellow-ivory calfskin parchment bearing ONLY a few faint blurred abstract dark ink lines and a small hand-drawn simple inked cross mark (STRICTLY NO legible words, letters, or Latin), lying beside a massive closed leather-bound Latin trial codex and a black horn inkwell.',
      'ev-gownlog':
        'Close-up oil still life on a damp medieval stone prison bench: a folded length of humble coarse gray homespun medieval wool woman’s dress fabric resting beside an open brown leather castle wardrobe tally book showing ONLY blurred abstract ink strokes (STRICTLY NO legible words) and a heavy iron turnkey ring.',
      'ev-boltnote':
        'Close-up oil still life on scarred dark castle timber: heavy hand-forged rusted medieval iron prison ankle shackles with thick iron bolt and chain links resting atop a crumpled rain-spotted vellum garrison chit stamped with wax and ONLY faint indecipherable abstract strokes (STRICTLY NO legible text), illuminated by cold rainy light and warm candle glow.',
    },
  },
  {
    id: 'iron-mask',
    eraStyle:
      '1703 Paris France during the late reign of Louis XIV, freezing November sleet and icy rain, towering dark ashlar limestone walls of the Bastille fortress and somber candlelit Baroque stone chambers, authentic 1700s French Baroque attire (long curled powdered or natural Baroque wigs, tailored dark velvet and wool justaucorps coats with lace cravats, French Catholic priest’s black cassock with white rabat collar bands; STRICTLY NO Victorian top hats, NO modern items).',
    cover:
      'Atmospheric Baroque oil painting of the formidable stone towers and drawbridge of the Bastille fortress in Paris during freezing November sleet in 1703: icy sleet slashing diagonally through mist against massive soot-darkened stone battlements on the right, a solitary shuttered black Baroque sedan chair glowing dimly beneath warm amber iron wall lanterns by the wet cobbles, dark brooding sky on the left.',
    openings: [
      'Wide nocturnal oil painting of freezing sleet battering the Bastille stone towers in November 1703: inside a dim vaulted third-floor Bertaudière stone chamber glimpsed through heavy iron bars, a frail tall silhouette in a black velvet hood-mask collapses beside an oak kneeler and guttering tallow candle.',
      'Dramatic chiaroscuro oil painting of a hasty dusk funeral at Saint-Paul cemetery in Paris under sleet on November 20, 1703: two dark-cloaked officers holding smoking torches beside a plain pine coffin lowered into wet earth, while in the distant orange glow of a fortress courtyard hearth, scraps of fine linen burn and plaster dust rises.',
      'Candlelit oil painting inside the dark wood-paneled Royal Archive inquiry room of the Bastille in 1703: heavy Baroque oak table draped in deep slate wool, ten glowing wax tapers casting amber light over a folded black velvet mask, thick leather fortress registers, and crimson royal wax seals.',
    ],
    verdict:
      'Grand solemn Baroque oil painting of the King’s Archive tribunal chamber in 1703 Paris: pale sleet-chilled twilight filtering past tall iron-barred arched windows onto a polished dark walnut desk bearing a heavy black velvet prisoner’s mask, thick leather-bound Bastille registers, brass candlestick, and crimson royal sealing wax emerging from deep Rembrandt shadow.',
    witnesses: {
      saintmars:
        'A 75-year-old flint-eyed aging French fortress governor man in 1703 Paris (Bénigne Dauvergne de Saint-Mars), deeply lined stern hawkish face, cold guarded steel-gray eyes, clean-shaven weathered jaw, wearing an authentic Louis XIV long shoulder-length iron-gray curled Baroque wig, dark charcoal-and-burgundy velvet justaucorps coat with subdued antique gold braid and crisp white lace cravat, gripping the brass pommel of a walking cane, calm authoritative expression.',
      dujunca:
        'A 52-year-old methodical French military deputy governor man in 1703 Paris (Étienne du Junca, King’s Lieutenant), composed disciplined square face, observant sharp brown eyes, clean-shaven, wearing an authentic 1703 Louis XIV dark navy-slate wool military officer’s justaucorps coat with pewter buttons, neat white linen neck cravat, and shoulder-length chestnut Baroque wig, calm precise composed expression.',
      giraut:
        'A 58-year-old quiet French Catholic fortress chaplain priest man in 1703 Paris (Father Giraut), gentle gaunt lined face, sorrowful steady eyes, thinning silver-gray natural hair, wearing an authentic 1703 French priest’s plain black wool cassock with traditional twin white clerical rabat collar bands at the throat, dark wooden rosary beads held discreetly near his chest, calm humble serene expression.',
    },
    evidences: {
      'ev-journal':
        'Close-up oil still life on dark polished oak: a thick worn brown calfskin-bound 1700s fortress diary lying open to cream rag-paper pages filled ONLY with faint blurred abstract brown ink strokes (STRICTLY NO legible text or words), resting beside a folded heavy black velvet hood-mask with dark silk ties and brass clasps in dramatic candlelight.',
      'ev-dispatch':
        'Close-up oil still life on a shadowed Baroque walnut desk: a folded aged cream rag-paper royal Versailles war-ministry dispatch cracked open to reveal a large ornate crimson wax seal impressed with three abstract fleurs-de-lis (STRICTLY NO legible writing or letters), beside a tarnished brass candle snuffer and black velvet fabric edge.',
      'ev-register':
        'Close-up oil still life on dark wood by flickering candlelight: an open massive black-bound Paris parish burial register displaying ONLY blurred indecipherable dark ink smudges and an overwritten ink blotch (STRICTLY NO legible names, numbers, or words), beside a wilted sprig of funeral rosemary and a dripping white tallow candle.',
    },
  },
  {
    id: 'alexander-cup',
    eraStyle:
      '323 BC Babylon in stifling dusty Mesopotamian summer night heat, monumental mudbrick and glazed cobalt-ochre brick colonnades of Nebuchadnezzar’s palace beside the dark Euphrates, glowing bronze fire braziers and terracotta oil lamps casting rich golden chiaroscuro through swirling desert dust haze, authentic 4th-century BC Macedonian and Classical Greek attire (draped wool chlamys cloaks with bronze fibulae, linen chitons, Greek himation, hammered Hellenistic bronze cuirass; STRICTLY NO medieval clothes, NO Roman imperial armor, NO paper books).',
    cover:
      'Epic dark Baroque oil painting of Nebuchadnezzar’s Babylonian summer palace terrace overlooking the dark Euphrates river on a sultry dust-hazed night in 323 BC: soaring shadowed palace columns lit by glowing bronze tripod braziers on the right, warm amber oil-lamp firelight gleaming on a massive overturned golden-bronze two-handled wine chalice (Cup of Heracles) resting on an ivory-inlaid banquet couch in the foreground, sultry dusty obsidian sky filling the left.',
    openings: [
      'Wide atmospheric oil painting of Medius’s lamp-lit Babylonian banquet hall in June 323 BC: heavy golden haze of desert dust and incense rising from bronze braziers, Macedonian noblemen reclining in draped purple and ivory cloaks as a shadowed figure raises the massive gleaming two-handled Cup of Heracles.',
      'Dramatic chiaroscuro oil painting inside the stifling Euphrates fever pavilion at midnight in 323 BC: billowing translucent linen curtains stirred by hot river air, warm oil-lamp glow illuminating a dark bronze bedstead shrouded in crimson royal drapery while armed Companion silhouettes whisper behind tall carved columns.',
      'Candlelit oil painting inside the Macedonian royal chancery tent in Babylon in 323 BC: glowing bronze oil lamps and ten beeswax tapers casting golden tenebrism across a dark cedar archivist’s table bearing hinged wooden wax writing tablets, a bronze stylus, and a gleaming gold Macedonian royal signet ring.',
    ],
    verdict:
      'Monumental somber oil painting of the Babylonian royal council chamber at dusty amber dawn in 323 BC: shafts of hazy ochre sunrise piercing mudbrick arches onto a dark cedar table lit by glowing bronze oil lamps, holding the empty hammered bronze Cup of Heracles, hinged beeswax Ephemerides tablets, and a lone royal gold signet ring in deep Caravaggio shadow.',
    witnesses: {
      iollas:
        'A 26-year-old aristocratic young Macedonian royal cupbearer man in 323 BC Babylon (Iollas of Macedon), refined handsome clean-shaven face, dark curly Greek hair, poised yet secretive dark eyes, wearing an authentic 4th-century BC ivory linen chiton with deep Tyrian purple woven border and a dark wool Macedonian chlamys cloak pinned at the right shoulder with a hammered bronze fibula brooch, warm brazier light, calm courtly composed expression.',
      perdiccas:
        'A 42-year-old imposing Macedonian senior cavalry commander man in 323 BC Babylon (Perdiccas, Chiliarch), weathered iron-jawed military face with faint battle scar on cheek, short dark trimmed beard, piercing commanding eyes, wearing an authentic 4th-century BC hammered antique bronze Hellenistic muscle cuirass over a deep crimson-purple Macedonian wool chlamys cloak pinned at the shoulder, calm formidable stern expression.',
      philip:
        'A 55-year-old veteran Classical Greek royal physician man in 323 BC Babylon (Philip of Acarnania), wise deeply lined scholarly face, curly salt-and-pepper Greek beard, watchful compassionate dark eyes, wearing an authentic 4th-century BC draped dark ochre and deep indigo wool Greek himation mantle over an undyed linen chiton, warm oil-lamp chiaroscuro, calm dignified expression.',
    },
    evidences: {
      'ev-cup':
        'Close-up oil still life on a dark cedar Babylonian banquet table: a massive antique Greek hammered bronze and worn-gold two-handled ceremonial wine chalice (Cup of Heracles) tilted slightly in dramatic oil-lamp light to reveal a pale-amber resin ring and eerie frosty pale mineral crystals clinging inside its dark inner rim, deep chiaroscuro shadow.',
      'ev-diary':
        'Close-up oil still life on shadowed dark cedar wood: an open hinged ancient Greek wooden diptych wax tablet filled with dark brown beeswax showing a cleanly scraped blank patch and ONLY abstract unreadable stylus scratches (STRICTLY NO legible Greek letters or text), beside a slender bronze stylus and a gleaming gold royal signet ring pressed into crimson wax.',
      'ev-phial':
        'Close-up oil still life on damp dark cistern limestone: a hollowed dark mule-hoof stopper vessel fitted with a tarnished hammered silver collar bearing an embossed crescent emblem (NO text), half-unwrapped from damp oiled coarse Thessalian linen beside dark water droplets glistening in warm oil-lamp light.',
    },
  },
  {
    id: 'knights-templar',
    eraStyle:
      '1307 Paris France on Friday October 13 during a fierce dark midnight blizzard, towering Gothic limestone fortress towers of the Paris Temple Keep and vaulted candlelit stone interrogation cellars, swirling cold blue snow contrasting with crackling hearth and wax taper glow, authentic early 14th-century medieval French attire (off-white wool Templar mantle with bold red pattée cross over dark chainmail hauberk, crimson fur-lined royal chancery robes, dark medieval wool surcoats and chaperons; STRICTLY NO Renaissance ruffs, NO firearms).',
    cover:
      'Monumental dramatic Baroque oil painting of the formidable Gothic stone towers of the Paris Temple Keep engulfed in a howling midnight blizzard in October 1307: thick wind-driven snow whipping past black battlements on the right, warm amber torchlight glinting off royal bailiffs’ spears and red-sealed writs below the iron portcullis while a white wool Templar mantle bearing a crimson cross lies half-buried in drifting snow in the foreground, deep dark blizzard night on the left.',
    openings: [
      'Wide nocturnal oil painting of early winter blizzard lashing the looming Gothic keep of the Paris Temple before sunrise on Friday October 13, 1307: snow-draped crenellations against an obsidian sky, warm torch flames flickering as armored royal horsemen mass silently along the snowy Seine bank.',
      'Dramatic chiaroscuro oil painting inside a dark vaulted French royal chancery chamber at dawn in 1307: gloved hands cracking identical crimson fleur-de-lis wax seals on rolled vellum arrest writs by tallow candlelight, while through an arched snowy window heavily shrouded wooden bullion carts vanish down a dark snow-choked alley.',
      'Candlelit oil painting inside the cold vaulted stone Papal Commission inquiry chamber in 1307 Paris: swirling snow visible outside narrow iron-barred Gothic lancets, ten glowing beeswax tapers illuminating a scarred oak notary table holding a white-and-crimson Templar banner edge, iron shackles, and rolled vellum dossiers.',
    ],
    verdict:
      'Grand solemn Gothic oil painting of the Papal Commission tribunal hall in 1307 Paris: cold snowy twilight filtering through towering lancet windows onto a dark oak notary table draped in black wool, glowing beeswax tapers illuminating an unrolled parchment charter with three crimson pendant cardinal wax seals, an iron Templar cross, and heavy steel chains in deep Rembrandt tenebrism.',
    witnesses: {
      molay:
        'A 64-year-old majestic aging Knights Templar Grand Master man in 1307 Paris (Jacques de Molay), noble deeply weathered crusader face, thick long silver-gray medieval beard and graying hair, steadfast sorrowful eyes, wearing an authentic early 14th-century heavy off-white wool Templar mantle bearing a bold weathered crimson red pattée cross on the left shoulder over dark riveted chainmail hauberk and dark wool tunic, calm dignified unyielding expression.',
      nogaret:
        'A 47-year-old ruthless French Keeper of the Royal Seal man in 1307 Paris (Guillaume de Nogaret), razor-sharp pale angular clean-shaven face, icy calculating narrowed eyes, wearing an authentic early 14th-century deep scarlet-crimson heavy wool royal chancery robe lined with dark marten fur and a dark black medieval chaperon cap/hood framing his brow, calm chilling composed expression.',
      floyran:
        'A 41-year-old shifty defector former Templar bursar man in 1307 Paris (Esquieu de Floyran), gaunt restless narrow face, darting guarded hazel eyes, short trimmed dark brown beard, wearing a dark charcoal-brown fur-trimmed secular early 14th-century French clerk’s wool surcoat over muted linen (having discarded his white Templar mantle), clutching a dark leather satchel strap near his chest, calm cautious composed expression.',
    },
    evidences: {
      'ev-chinon':
        'Close-up oil still life on dark ancient oak in warm candlelight: a large weathered medieval calfskin parchment charter unrolled to show ONLY blurred abstract faded ink rows (STRICTLY NO legible Latin words or letters) with three heavy round crimson cardinal wax seals hanging from braided red silk cords along its lower fold.',
      'ev-manifest':
        'Close-up oil still life on snow-dusted dark riverfront timber: a singed, fire-blackened medieval parchment toll roll showing ONLY blurred indecipherable ink smudges (STRICTLY NO legible text or numerals) beside a massive rusted iron treasure-chest padlock, scattered hammered medieval silver coins, and a red-cross wax stamp.',
      'ev-orders':
        'Close-up oil still life on dark royal chancery oak: a rolled cream medieval vellum royal mandate sealed with a bold intact crimson fleur-de-lis wax seal pinned by a thin iron bodkin to a folded antique parchment floor-plan sketch with ONLY abstract geometric lines (STRICTLY NO legible text or letters), beside a ring of forged medieval iron vault keys.',
    },
  },
];

function detectConverter() {
  try {
    execFileSync('which', ['cwebp'], { stdio: 'ignore' });
    return 'cwebp';
  } catch {}
  try {
    const enc = execFileSync('ffmpeg', ['-encoders'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    if (enc.includes('libwebp')) return 'ffmpeg';
  } catch {}
  try {
    const out = execFileSync(
      'python3',
      ['-c', "from PIL import features; assert features.check('webp'); print('ok')"],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }
    );
    if (out.trim() === 'ok') return 'pillow';
  } catch {}
  throw new Error('未找到可用的 WebP 转换工具（需 cwebp、支持 libwebp 的 ffmpeg 或 python3 Pillow）');
}

const CONVERTER = detectConverter();

function isValidWebp(filePath) {
  if (!fs.existsSync(filePath)) return false;
  const stat = fs.statSync(filePath);
  if (stat.size < 2048 || stat.size > MAX_FILE_BYTES) return false;
  const fd = fs.openSync(filePath, 'r');
  const buf = Buffer.alloc(12);
  fs.readSync(fd, buf, 0, 12, 0);
  fs.closeSync(fd);
  return buf.slice(0, 4).toString('ascii') === 'RIFF' && buf.slice(8, 12).toString('ascii') === 'WEBP';
}

function convertToWebp(rawPath, outPath, maxWidth) {
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const qualities = [80, 74, 68, 62, 56, 50, 44];

  if (CONVERTER === 'pillow') {
    const pyScript = `
import sys, os
from PIL import Image
raw_path, out_path, max_w, max_bytes = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
img = Image.open(raw_path).convert('RGB')
w, h = img.size
if w > max_w:
    new_h = max(1, round(h * max_w / w))
    img = img.resize((max_w, new_h), Image.Resampling.LANCZOS)
for q in [80, 74, 68, 62, 56, 50, 44, 38]:
    img.save(out_path, 'WEBP', quality=q, method=6)
    if os.path.getsize(out_path) <= max_bytes:
        print(f"{img.size[0]}x{img.size[1]} q={q} {os.path.getsize(out_path)}")
        sys.exit(0)
# 极端复杂画面轻微缩宽以严守 <=90KB
scale = 0.85
while os.path.getsize(out_path) > max_bytes and scale >= 0.6:
    nw, nh = max(1, round(img.size[0] * scale)), max(1, round(img.size[1] * scale))
    img.resize((nw, nh), Image.Resampling.LANCZOS).save(out_path, 'WEBP', quality=65, method=6)
    scale -= 0.1
print(f"{img.size[0]}x{img.size[1]} fallback {os.path.getsize(out_path)}")
`;
    const info = execFileSync(
      'python3',
      ['-c', pyScript, rawPath, outPath, String(maxWidth), String(MAX_FILE_BYTES)],
      { encoding: 'utf8' }
    ).trim();
    return info;
  }

  for (const q of qualities) {
    if (CONVERTER === 'cwebp') {
      execFileSync('cwebp', ['-q', String(q), '-resize', String(maxWidth), '0', rawPath, '-o', outPath], {
        stdio: 'ignore',
      });
    } else {
      execFileSync(
        'ffmpeg',
        [
          '-y',
          '-i',
          rawPath,
          '-vf',
          `scale='min(${maxWidth},iw)':-2`,
          '-c:v',
          'libwebp',
          '-quality',
          String(q),
          outPath,
        ],
        { stdio: 'ignore' }
      );
    }
    const sz = fs.statSync(outPath).size;
    if (sz <= MAX_FILE_BYTES) {
      return `w<=${maxWidth} q=${q} ${sz}`;
    }
  }
  return `w<=${maxWidth} ${fs.statSync(outPath).size}`;
}

function shouldRun(caseId, key) {
  if (!ONLY_TOKENS) return true;
  return ONLY_TOKENS.includes(caseId) || ONLY_TOKENS.includes(`${caseId}/${key}`);
}

async function generateOne(caseId, key, prompt, aspectRatio, maxWidth, refImagePath = null) {
  const relId = `${caseId}/${key}`;
  const rawDir = path.join(RAW_CACHE_DIR, caseId);
  fs.mkdirSync(rawDir, { recursive: true });
  const rawPath = path.join(rawDir, `${key}.png`);
  const outPath = path.join(PUB_ART_DIR, caseId, `${key}.webp`);

  if (!shouldRun(caseId, key)) {
    return { relId, rawPath, outPath, skipped: true };
  }

  if (!FORCE && isValidWebp(outPath) && (!key.endsWith('_calm') || fs.existsSync(rawPath))) {
    const kb = (fs.statSync(outPath).size / 1024).toFixed(1);
    console.log(`[SKIP] ${relId}.webp (${kb}KB)`);
    return { relId, rawPath, outPath, skipped: true };
  }

  const parts = [];
  if (refImagePath && fs.existsSync(refImagePath)) {
    const b64 = fs.readFileSync(refImagePath).toString('base64');
    const mime = refImagePath.endsWith('.jpg') ? 'image/jpeg' : 'image/png';
    parts.push({ inlineData: { mimeType: mime, data: b64 } });
  }
  parts.push({ text: prompt });

  let lastErr = '';
  for (const model of MODELS) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${API_KEY}`;
    for (let attempt = 1; attempt <= 4; attempt++) {
      try {
        const body = {
          contents: [{ parts }],
          generationConfig: {
            responseModalities: ['IMAGE'],
            imageConfig: { aspectRatio },
          },
        };
        const resp = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
          signal: AbortSignal.timeout(90000),
        });

        let json;
        if (!resp.ok) {
          const txt = (await resp.text()).slice(0, 260);
          lastErr = `${model} HTTP ${resp.status}: ${txt}`;
          if (resp.status === 429) {
            await new Promise((r) => setTimeout(r, 8000 * attempt));
            continue;
          }
          if (resp.status === 400 && txt.includes('imageConfig')) {
            const fbResp = await fetch(url, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                contents: [{ parts }],
                generationConfig: { responseModalities: ['IMAGE'] },
              }),
              signal: AbortSignal.timeout(90000),
            });
            if (fbResp.ok) {
              json = await fbResp.json();
            } else {
              break;
            }
          } else if (resp.status >= 500) {
            await new Promise((r) => setTimeout(r, 4000 * attempt));
            continue;
          } else {
            await new Promise((r) => setTimeout(r, 2500 * attempt));
            continue;
          }
        } else {
          json = await resp.json();
        }

        const imgPart = json?.candidates?.[0]?.content?.parts?.find((p) => p?.inlineData?.data)?.inlineData;
        if (!imgPart?.data) {
          lastErr = `${model} no inlineData (${json?.candidates?.[0]?.finishReason || 'unknown'})`;
          await new Promise((r) => setTimeout(r, 3000 * attempt));
          continue;
        }

        fs.writeFileSync(rawPath, Buffer.from(imgPart.data, 'base64'));
        const info = convertToWebp(rawPath, outPath, maxWidth);
        const kb = (fs.statSync(outPath).size / 1024).toFixed(1);
        console.log(`[OK] ${relId}.webp (${kb}KB · ${model} · ${info})`);
        return { relId, rawPath, outPath, skipped: false };
      } catch (err) {
        lastErr = `${model} err: ${err?.message || err}`;
        await new Promise((r) => setTimeout(r, 3500 * attempt));
      }
    }
  }
  throw new Error(`FAILED ${relId}: ${lastErr}`);
}

async function runPool(tasks, concurrency = 5) {
  let idx = 0;
  const errors = [];
  async function worker() {
    while (idx < tasks.length) {
      const cur = idx++;
      try {
        await tasks[cur]();
      } catch (err) {
        console.error(`[ERR] ${err.message}`);
        errors.push(err);
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, tasks.length) }, () => worker()));
  return errors;
}

function buildTasks() {
  const tasks = [];
  for (const c of CASES) {
    // 1. cover (16:9, <=960px)
    tasks.push(() =>
      generateOne(
        c.id,
        'cover',
        `${c.cover} ${c.eraStyle} ${MASTER_OIL_STYLE} ${NO_TEXT_RULE}`,
        '16:9',
        960
      )
    );

    // 2. open_0, open_1, open_2 (16:9, <=960px)
    c.openings.forEach((sceneDesc, idx) => {
      tasks.push(() =>
        generateOne(
          c.id,
          `open_${idx}`,
          `${sceneDesc} ${c.eraStyle} ${MASTER_OIL_STYLE} ${NO_TEXT_RULE}`,
          '16:9',
          960
        )
      );
    });

    // 3. verdict_bg (16:9, <=960px)
    tasks.push(() =>
      generateOne(
        c.id,
        'verdict_bg',
        `${c.verdict} ${c.eraStyle} ${MASTER_OIL_STYLE} ${NO_TEXT_RULE}`,
        '16:9',
        960
      )
    );

    // 4. 3 witnesses × 4 moods (1:1, <=640px, calm 图生图衍生 nervous/defensive/broken)
    for (const [wid, wDesc] of Object.entries(c.witnesses)) {
      tasks.push(async () => {
        const calmRes = await generateOne(
          c.id,
          `${wid}_calm`,
          `${wDesc} ${PORTRAIT_FRAMING} ${c.eraStyle} ${MASTER_OIL_STYLE} ${NO_TEXT_RULE}`,
          '1:1',
          640
        );
        // 若 calm 已在磁盘但 rawCache 不存在，则直接用 calm webp 转为临时 png 或读取 webp 作参考图
        let refPath = calmRes.rawPath;
        if (!fs.existsSync(refPath) && fs.existsSync(calmRes.outPath)) {
          const tmpPng = path.join(RAW_CACHE_DIR, c.id, `${wid}_calm_ref.png`);
          if (CONVERTER === 'pillow') {
            execFileSync(
              'python3',
              ['-c', "import sys; from PIL import Image; Image.open(sys.argv[1]).save(sys.argv[2], 'PNG')", calmRes.outPath, tmpPng],
              { stdio: 'ignore' }
            );
            refPath = tmpPng;
          }
        }
        for (const [mood, moodPrompt] of Object.entries(MOOD_PROMPTS)) {
          await generateOne(
            c.id,
            `${wid}_${mood}`,
            `${moodPrompt} ${c.eraStyle} ${MASTER_OIL_STYLE} ${NO_TEXT_RULE}`,
            '1:1',
            640,
            refPath
          );
        }
      });
    }

    // 5. 3 evidences (1:1, <=640px)
    for (const [evId, evDesc] of Object.entries(c.evidences)) {
      tasks.push(() =>
        generateOne(
          c.id,
          evId,
          `${evDesc} ${STILL_LIFE_FRAMING} ${c.eraStyle} ${MASTER_OIL_STYLE} ${NO_TEXT_RULE}`,
          '1:1',
          640
        )
      );
    }
  }
  return tasks;
}

console.log(`=== Decameron Phase 3C 美术批量生产 (Nights 6–10 · 100 张 WebP) ===`);
console.log(`WebP 转换后端: ${CONVERTER} | 并发数: ${CONCURRENCY} | 单张上限: ${MAX_FILE_BYTES / 1024}KB`);

const tasks = buildTasks();
const errors = await runPool(tasks, CONCURRENCY);

// 汇总校验
let totalFiles = 0;
let totalBytes = 0;
const missing = [];
for (const c of CASES) {
  const keys = [
    'cover',
    'open_0',
    'open_1',
    'open_2',
    'verdict_bg',
    ...Object.keys(c.witnesses).flatMap((w) => [`${w}_calm`, `${w}_nervous`, `${w}_defensive`, `${w}_broken`]),
    ...Object.keys(c.evidences),
  ];
  let caseBytes = 0;
  let caseCount = 0;
  for (const k of keys) {
    const p = path.join(PUB_ART_DIR, c.id, `${k}.webp`);
    if (isValidWebp(p)) {
      const sz = fs.statSync(p).size;
      caseBytes += sz;
      caseCount += 1;
    } else {
      missing.push(`${c.id}/${k}.webp`);
    }
  }
  totalFiles += caseCount;
  totalBytes += caseBytes;
  console.log(`卷宗 ${c.id}: ${caseCount}/20 张 | 体积 ${(caseBytes / 1024 / 1024).toFixed(2)} MB`);
}

console.log(`总计: ${totalFiles}/100 张有效 WebP | 总体积 ${(totalBytes / 1024 / 1024).toFixed(2)} MB`);
if (errors.length > 0 || missing.length > 0) {
  console.error(`失败数: ${errors.length}, 缺失/不合格: ${missing.join(', ')}`);
  process.exit(1);
}
console.log('ALL 100 NIGHTS 6–10 ART ASSETS READY!');
