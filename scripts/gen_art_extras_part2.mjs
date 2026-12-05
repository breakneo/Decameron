/**
 * Decameron — Daily Historical Trials · P1 美术补全脚本（Nights 6–10 扩展美术）
 * 生成 Nights 6–10（5 卷 × (4 关联历史人物头像 + 5 独立结局油画) = 45 张）
 * Caravaggio / Rembrandt Chiaroscuro 暗调写实油画 WebP 美术：
 * - kirk-o-field (Night 6 · 1567 Edinburgh)
 * - joan-of-arc (Night 7 · 1431 Rouen)
 * - iron-mask (Night 8 · 1703 Paris)
 * - alexander-cup (Night 9 · 323 BC Babylon)
 * - knights-templar (Night 10 · 1307 Paris)
 *
 * 输出至 public/art/<caseId>/：
 *   fig_<figId>.webp       (1:1, 宽 <= 512px, WebP q=80 起始自适应, <= 60 KB/张)
 *   ending_<endingId>.webp (16:9, 宽 <= 960px, WebP q=80 起始自适应, <= 85 KB/张)
 *
 * 用法：
 *   node scripts/gen_art_extras_part2.mjs
 *   node scripts/gen_art_extras_part2.mjs --force
 *   node scripts/gen_art_extras_part2.mjs --only=kirk-o-field
 *   node scripts/gen_art_extras_part2.mjs --only=kirk-o-field/fig_darnley,joan-of-arc/ending_truth
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PUB_ART_DIR = path.join(ROOT, 'public', 'art');
const RAW_CACHE_DIR = path.join(os.tmpdir(), 'decameron-art-extras-part2-raw');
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
const MAX_FIGURE_BYTES = 60 * 1024; // 关联人物头像上限 60 KB
const MAX_ENDING_BYTES = 85 * 1024; // 结局油画上限 85 KB

const NO_TEXT_RULE =
  'Full-bleed edge-to-edge oil painting filling 100% of the entire canvas with NO white margins, NO canvas edges, NO picture frames, NO borders, STRICTLY NO text, NO letters, NO Latin inscriptions, NO words, NO numbers, NO signatures, NO artist signature in any corner, NO calligraphy, NO watermarks.';

const MASTER_OIL_STYLE =
  'Museum-grade Baroque Old Master oil painting on dark primed canvas in the authentic chiaroscuro and tenebrism tradition of Caravaggio and Rembrandt van Rijn, dramatic single-source candlelight and cold directional atmospheric light emerging from deep umber and obsidian shadows, rich tactile impasto brushwork, visible subtle canvas weave and aged museum varnish patina, painterly anatomical realism, solemn historical tragedy atmosphere.';

const PORTRAIT_FRAMING =
  'Chest-up historical oil portrait centered in frame, three-quarter turned torso looking toward the viewer, expressive painterly chiaroscuro modeling across brow, cheekbones, and period drapery, deep dark atmospheric umber background with subtle natural vignette, museum gallery portrait composition.';

const ENDING_FRAMING =
  'Widescreen 16:9 narrative historical oil painting composition with strong visual storytelling, cinematic chiaroscuro lighting, rich architectural depth and tactile foreground props, museum gallery masterpiece.';

/** Nights 6–10 关联历史人物与 5 种结局独立油画完整配置（严格对齐 src/shared/cases/*.ts） */
const CASES = [
  {
    id: 'kirk-o-field',
    eraStyle:
      '1567 Edinburgh Scotland, freezing winter snowstorm at midnight, dark soot-stained Scottish granite masonry, flickering tallow candlelight contrasting with icy steel-blue winter glare, authentic 16th-century Scottish Tudor and Elizabethan winter attire (heavy velvet and wool doublets, linen neck ruffs, fur-trimmed cloaks; STRICTLY NO 18th-century powdered wigs, NO Victorian clothes, NO modern objects).',
    figures: {
      darnley:
        'A 21-year-old tall pale aristocratic Scottish royal consort man in 1567 (Henry Stuart, Lord Darnley), refined youthful slightly haggard noble face with faint convalescent pallor, soft reddish-blond curled short hair and sparse wispy mustache, wearing an authentic 16th-century deep burgundy velvet Tudor doublet embroidered with subtle dull gold thread, fine pleated white linen ruff collar, and dark sable-trimmed black wool cloak, proud yet haunted melancholic expression.',
      bothwell:
        'A 32-year-old formidable rugged Scottish border nobleman and Lord High Admiral in 1567 (James Hepburn, Earl of Bothwell), bold weathered angular face, thick trimmed reddish-brown beard and mustache, fierce calculating dark eyes, wearing an authentic 16th-century blackened steel breastplate gorget over a heavy dark forest-green wool Tudor riding doublet and thick dark wolf-fur cloak, hard commanding expression.',
      'mary-stuart':
        'A 24-year-old regal graceful Scottish Queen Regnant in 1567 (Mary, Queen of Scots), oval ivory noble face, delicate aquiline nose, warm auburn hair neatly dressed beneath an authentic 16th-century black velvet pearl-edged French hood, wearing a dark obsidian and deep crimson velvet Tudor court gown with high stiffened white linen collar and a single strand of pale pearls, poised sorrowful enigmatic expression.',
      taylor:
        'A 17-year-old earnest young Scottish noble page boy in 1567 (William Taylor, Lord Darnley’s Page), pale slender youthful clean-shaven face, tousled brown hair, loyal anxious hazel eyes, wearing an authentic 16th-century modest dark russet-brown coarse wool Tudor servant doublet with plain white linen collar and warm wool shoulder cape, sober apprehensive expression.',
    },
    endings: {
      truth:
        'Dramatic chiaroscuro oil painting of truth illuminated at dawn inside the 1567 Edinburgh Privy Council chamber: warm radiant golden candlelight and crisp winter morning rays pouring onto an antique oak clerk’s desk where the unsealed crimson-waxed Scottish deposition ledger lies open beside the unscorched braided crimson-and-ivory silk cord, a brass key, and a glowing quill, while through the leaded window the snow-covered ruins of Kirk o’ Field stand starkly exposed under clear morning light.',
      curved:
        'Moody dark oil painting of political cover-up in 1567 Edinburgh: inside a shadowy vaulted Holyrood stone hall lit by crackling hearth fire, a gloved noble hand wearing a heavy gold signet ring drops a folded torn cellar paper tally and a coiled silk cord into glowing hearth embers, while in the shadowed background an armored Scottish border lord strides away flanked by torchbearing retainers past a closed crimson-sealed court ledger.',
      scapegoat:
        'Poignant tragic oil painting of wrongful condemnation in 1567 Edinburgh winter: beneath falling snow outside a forbidding iron-barred stone tolbooth gate, a bruised humble Scottish servant in a coarse brown wool coat stands bound in heavy forged iron wrist shackles, turning his face back in bitter disbelief toward the warm distant amber lights of the council chamber while wealthy cloaked silhouettes vanish untouched into the snowy lane.',
      sealed:
        'Haunting still-life interior oil painting of an unresolved 1567 Scottish mystery: ten tallow wax tapers burnt completely down to cold stubs trailing thin pale wisps of smoke across a dark oak desk, a thick leather-bound Privy Council dossier bound shut with heavy cords and layered dark crimson wax seals locked inside an iron-banded archive chest, frost coating the tall leaded window overlooking dark silent shattered granite ruins.',
      partial:
        'Atmospheric ambiguous chiaroscuro oil painting of half-uncovered secrets in 1567 Edinburgh: a single guttering wax candle flickering weakly beside half-unrolled blank parchment dossiers, an iron barrel hoop fragment, and a partially opened silver casket draped in shadow on a dark oak desk, while drifting winter smoke and icy pre-dawn mist curl outside the frost-rimed window.',
    },
  },
  {
    id: 'joan-of-arc',
    eraStyle:
      '1431 Rouen France during the Hundred Years’ War, dreary cold autumn rain and damp mist, weathered Gothic limestone cathedral arches and stark Bouvreuil fortress stone, warm flickering beeswax tapers against slate-gray rainy gloom, authentic early 15th-century late medieval French ecclesiastical vestments, monastic robes, and hammered steel plate armor (STRICTLY NO 16th-century Tudor ruffs, NO modern glasses, NO electric lights).',
    figures: {
      joan:
        'A 19-year-old steadfast resolute French peasant-born military commander woman in 1431 (Joan of Arc, La Pucelle), lean sun-weathered determined youthful face, short-cropped dark brown medieval bowl-cut hair, luminous unwavering dark eyes lifted slightly toward cold high prison light, wearing authentic early 15th-century worn hammered steel breastplate armor over a coarse dark charcoal wool tunic and rough undyed linen cloak, solemn heroic tragic dignity.',
      warwick:
        'A 49-year-old imperious battle-hardened English nobleman and Captain of Rouen in 1431 (Richard Beauchamp, Earl of Warwick), stern weathered aristocratic clean-shaven face, sharp cold slate-gray eyes, wearing authentic early 15th-century dark polished Gothic steel plate armor beneath a deep crimson-and-gold embroidered surcoat and heavy gilded livery collar, impatient authoritarian expression.',
      loiseleur:
        'A 42-year-old shrewd secretive French cathedral canon and clerical informer in 1431 Rouen (Nicolas Loiseleur), narrow cunning pale face, watchful hooded dark eyes, subtle hollow cheeks, wearing an authentic early 15th-century dark brown-black heavy wool canon’s robe and shadowed medieval chaperon hood pulled close around his neck, calculating sly expression.',
      ladvenu:
        'A 34-year-old compassionate grief-stricken French Dominican friar confessor in 1431 Rouen (Brother Martin Ladvenu), earnest gaunt clean-shaven face, medieval monastic tonsure haircut, sorrowful empathetic eyes glistening gently in candlelight, wearing an authentic early 15th-century Dominican habit of coarse off-white wool tunic under a heavy black wool cappa cloak and hood, devout solemn expression.',
    },
    endings: {
      truth:
        'Monumental luminous Baroque oil painting of historic vindication inside the soaring Gothic nave of Notre-Dame de Rouen: warm golden sunbeams and blazing altar candles breaking through tall rainy lancet windows onto a heavy oak lectern where a tall parchment condemnation roll lies torn cleanly in two beside broken crimson episcopal seals, gleaming iron shackles cast open on the stone floor, and a fresh white apostolic parchment glowing in warm light.',
      curved:
        'Oppressive chiaroscuro oil painting of institutional cover-up in 1431 Rouen: inside a dark vaulted episcopal sacristy, a crimson-sleeved bishop’s hand wearing a heavy gold ring locks a small crumpled strip of calfskin parchment and an iron garrison bolt inside a deep iron-clasped oak chest, while a towering closed black-bound Latin codex sits triumphant under cold gray rainwater light.',
      scapegoat:
        'Sorrowful tragic oil painting of a minor cleric taking the blame in 1431 Rouen: outside heavy rain-soaked Gothic cathedral doors beneath slanting autumn rain, a humble young priest in a drenched dark brown cassock walks alone down wet stone steps carrying his stripped clerical hood, glancing back through the rain at tall shadowed robed prelates standing dry and untouchable beneath the warm candlelit stone archway.',
      sealed:
        'Bleak solemn oil painting of a silenced medieval dossier in 1431 Rouen: inside the empty cold Gothic chapter room, ten beeswax tapers extinguished to cold curling smoke beside a massive tightly bound Latin trial codex sealed with dark red wax and heavy iron clasps, locked inside a recessed stone archive niche while cold gray rain streams down the narrow window overlooking the misty Old Market square.',
      partial:
        'Brooding half-lit chiaroscuro oil painting of unfinished justice in 1431 Rouen: on a damp dark cathedral oak table, two low sputtering beeswax candles cast wavering amber light over torn blank vellum leaves, a folded gray homespun wool cloth, and a half-open iron prison key, while heavy cathedral shadows and drifting rain mist swallow the distant Gothic vaults.',
    },
  },
  {
    id: 'iron-mask',
    eraStyle:
      '1703 Paris France during the late reign of Louis XIV, freezing November sleet and icy rain, towering dark ashlar limestone walls of the Bastille fortress and somber candlelit Baroque stone chambers, authentic 1700s French Baroque attire (long curled Baroque wigs, tailored dark velvet and wool justaucorps coats with white lace cravats, French clerical cassocks with white rabat bands; STRICTLY NO Victorian top hats, NO modern objects).',
    figures: {
      louvois:
        'A 50-year-old formidable domineering French Secretary of State for War under Louis XIV (Marquis de Louvois), heavy-set imperious aristocratic clean-shaven face, piercing ruthless dark eyes, wearing an authentic late 17th-century voluminous curled dark chestnut Baroque wig, rich black-and-deep-crimson velvet court justaucorps coat trimmed with antique gold embroidery and crisp white French lace cravat, chilling cold authority.',
      rosarges:
        'A 62-year-old stoic disciplined veteran French fortress officer in 1703 Paris (Major de Rosarges of the Bastille), weathered craggy clean-shaven soldier’s face, steady tight-lipped resolve, wearing an authentic 1703 Louis XIV graying shoulder-length curled wig, dark navy-charcoal wool military officer’s justaucorps coat with brass buttons and neat white linen cravat, rigid dutiful expression.',
      reilh:
        'A 48-year-old methodical observant French fortress chief surgeon in 1703 Paris (Antoine Reilh), lean scholarly clean-shaven face, focused perceptive eyes, wearing an authentic 1703 dark brown medium curled wig, tailored somber charcoal-black wool physician’s justaucorps coat over dark waistcoat with plain white linen neckband and cuffs, quiet cautious clinical composure.',
      dauger:
        'A 60-year-old tall frail enigmatic prisoner in 1703 Paris Bastille (Eustache Dauger, the Man in the Black Velvet Mask), haunting museum portrait of a gaunt dignified nobleman whose face is completely concealed beneath an authentic fitted 17th-century heavy black silk-velvet hood-mask fastened with dark ribbons, ONLY deep-set weary silver-browed eyes peering dimly through shadowed eye-slits and a hint of silver-gray stubble below the dark cloth edge, wearing worn charcoal wool and pale linen beneath flickering candlelight, deeply tragic mysterious presence.',
    },
    endings: {
      truth:
        'Dramatic Baroque chiaroscuro oil painting of royal secrecy unveiled in 1703 Paris: warm golden candlelight from a tall brass candelabrum illuminating a polished walnut royal archive desk where the heavy black velvet prisoner’s mask lies unfolded and cast aside beside an open thick calfskin fortress journal, a broken crimson Versailles wax seal, and a freshly crimson-sealed audit volume gleaming in clear dawn light.',
      curved:
        'Cold oppressive Baroque oil painting of state suppression in 1703 Paris: inside a dim stone Bastille courtyard chamber, an iron poker shoves folded cream royal dispatches and thick fortress sheets into a glowing stone furnace hearth while sparks rise, and on a shadowed walnut side table a pristine folded black velvet mask rests untouched beside a closed black parish register under icy sleet light.',
      scapegoat:
        'Melancholic tragic oil painting of an innocent chaplain banished in 1703 Paris: in freezing November sleet outside the looming dark drawbridge and iron portcullis of the Bastille, a lone gaunt French priest in a plain black wool cassock and white rabat bands walks slowly into the icy mist carrying a small dark satchel, pausing to look back at two proud wigged fortress officers watching calmly from the torchlit stone arch.',
      sealed:
        'Eerie quiet Baroque oil painting of eternal state silence in 1703 Paris: inside the darkened Royal Archive room, ten melted wax candles trail pale gray smoke beside a heavy black-bound ledger bound with thick black ribbon and three unbroken dark crimson wax seals locked inside a massive iron-studded vault cabinet, while sleet lashes the tall iron-barred window overlooking distant rainy Saint-Paul graves.',
      partial:
        'Mysterious half-shadowed Baroque oil painting of lingering secrets in 1703 Paris: on a dark walnut Bastille desk lit by a single dying taper candle, one corner of a black velvet hood-mask lies lifted beside a half-open parish burial book, melted pewter scraps, and cold plaster dust, with ominous shadows pooling across the barred stone embrasure and sleet streaking the twilight sky.',
    },
  },
  {
    id: 'alexander-cup',
    eraStyle:
      '323 BC Babylon in stifling dusty Mesopotamian summer night heat, monumental mudbrick and glazed cobalt-ochre brick colonnades of Nebuchadnezzar’s palace beside the dark Euphrates, glowing bronze tripod braziers and terracotta oil lamps casting rich golden chiaroscuro through swirling desert dust haze, authentic 4th-century BC Macedonian and Classical Greek attire (draped wool chlamys cloaks with bronze fibulae, linen chitons, Greek himation, hammered bronze armor; STRICTLY NO medieval clothes, NO Roman imperial armor, NO paper books).',
    figures: {
      alexander:
        'A 32-year-old legendary Macedonian conqueror king in 323 BC Babylon (Alexander III of Macedon), idealized yet fever-touched classical noble clean-shaven face, iconic leonine windswept golden-brown Greek curls swept upward at the forehead, intense luminous fever-bright eyes, wearing a delicate hammered antique gold laurel wreath and a rich Tyrian purple wool Macedonian chlamys cloak pinned with a bronze lion-head fibula over an ivory linen chiton, warm golden brazier light, charismatic haunting regal grandeur.',
      cassander:
        'A 32-year-old intense brooding Macedonian aristocratic envoy in 323 BC Babylon (Cassander of Macedon), sharp lean clean-shaven classical face, dark tightly curled Greek hair, cold suspicious watchful dark eyes, wearing an authentic 4th-century BC deep indigo-and-charcoal wool Macedonian chlamys cloak fastened with a tarnished bronze clasp over a dark linen chiton, guarded bitter ambition.',
      medius:
        'A 38-year-old urbane shrewd Thessalian noble banquet host in 323 BC Babylon (Medius of Larissa), smooth aristocratic Greek face, neatly trimmed dark brown classical beard and curled hair, suave observant eyes, wearing an authentic 4th-century BC draped terracotta-crimson and ochre-bordered wool Greek himation mantle with a gold shoulder brooch over soft linen, subtle inscrutable courtier composure.',
      antipater:
        'A 74-year-old formidable weathered elder Macedonian regent general in 323 BC (Regent Antipater), deeply furrowed iron-willed statesman face, thick cropped silver-white classical Greek beard and thinning silver hair, piercing cold eyes of a seasoned survivor, wearing an authentic 4th-century BC heavy dark umber-and-muted-purple Macedonian cloak over worn hammered bronze shoulder armor, austere ruthless gravity.',
    },
    endings: {
      truth:
        'Grand golden chiaroscuro oil painting of truth preserved at dawn in 323 BC Babylon: warm amber sunrise and glowing bronze oil lamps illuminating a dark cedar chancery table where an open hinged Greek wooden wax-tablet diptych rests intact beside the overturned hammered bronze Cup of Heracles showing frosty pale crystals, the silver-collared mule-hoof phial, and a gleaming gold royal signet ring, while a lone rider departs westward through dusty Babylonian palace arches.',
      curved:
        'Tense dark Baroque oil painting of imperial cover-up in 323 BC Babylon: inside a shadowy mudbrick palace colonnade lit by smoking bronze braziers, an armored Macedonian general’s hand presses a gleaming gold royal signet ring firmly into warm crimson wax on a sealed wooden bulletin tablet, while near the dark Euphrates riverbank below, a hand drops a damp linen-wrapped mule-hoof phial into black swirling river mud.',
      scapegoat:
        'Tragic poignant oil painting of a faithful Greek physician condemned in 323 BC Babylon: beneath towering dust-hazed Babylonian mudbrick gates at twilight, an elderly bearded Classical Greek healer in a draped indigo-and-ochre himation walks out in heavy bronze-and-iron wrist chains escorted by Macedonian spearmen, glancing back with quiet sorrowful dignity toward the warm brazier-lit royal pavilion where armed officers stand untouched.',
      sealed:
        'Haunting solemn oil painting of an imperial mystery buried in dust in 323 BC Babylon: inside the stifling shadowed summer palace chamber, ten terracotta oil lamps and wax tapers extinguished with thin ribbons of gray smoke curling into dusty air, a closed hinged wooden Ephemerides tablet bound tight with crimson cord and heavy wax seals locked inside a dark bronze-strapped coffer, while ochre desert twilight settles over the quiet Euphrates.',
      partial:
        'Atmospheric moody chiaroscuro oil painting of unresolved palace intrigue in 323 BC Babylon: on a shadowed cedar banquet table lit by a single dying bronze oil lamp, the gleaming bronze Cup of Heracles lies half-in-shadow beside a partially scraped beeswax diptych tablet and spilled dark wine, while billowing translucent linen curtains stir in hot dusty night air before towering shadowed columns.',
    },
  },
  {
    id: 'knights-templar',
    eraStyle:
      '1307 Paris France on Friday October 13 during a fierce dark midnight blizzard, towering Gothic limestone fortress towers of the Paris Temple Keep and vaulted candlelit stone interrogation cellars, swirling cold blue snow contrasting with crackling hearth and wax taper glow, authentic early 14th-century medieval French attire (off-white wool Templar mantles with bold red pattée crosses over riveted chainmail hauberks, crimson and royal blue fur-lined Gothic robes; STRICTLY NO Renaissance ruffs, NO firearms).',
    figures: {
      'philip-iv':
        'A 39-year-old icily handsome marble-still medieval French King in 1307 Paris (King Philip IV, Philip the Fair), pale aristocratic clean-shaven sculptural face, medium straight light-brown early 14th-century pageboy hair, detached piercing cold pale-blue eyes, wearing an authentic early 14th-century hammered gold fleur-de-lis medieval crown and a heavy deep royal-blue velvet surcoat lined with white ermine fur, chilling unmoving sovereign austerity.',
      'clement-v':
        'A 43-year-old strained careworn medieval Roman Pontiff in 1307 (Pope Clement V), pale hollowed clean-shaven scholarly face with shadowed eyes reflecting exhaustion and political anguish, wearing an authentic early 14th-century tall conical white-and-gold medieval papal tiara with subtle jeweled bands and a heavy deep crimson silk papal mantle over white pleated linen alb, troubled burdened expression.',
      imbert:
        'A 52-year-old austere ruthless French Dominican Grand Inquisitor in 1307 Paris (William of Paris / Imbert), gaunt sunken ascetic clean-shaven face, medieval monastic tonsure haircut, icy unrelenting dark eyes beneath severe brows, wearing an authentic early 14th-century Dominican black heavy wool cappa cloak and hood over a stark off-white wool tunic, pitiless fanatical composure.',
      charnay:
        'A 56-year-old resolute battle-scarred Knights Templar Preceptor of Normandy in 1307 Paris (Geoffroi de Charney), rugged weathered crusader face with a faint healed scar near his brow, thick cropped iron-gray medieval beard, steadfast defiant eyes, wearing an authentic early 14th-century snow-dusted off-white wool Templar mantle displaying a weathered crimson pattée cross over dark riveted chainmail hauberk, noble unbreakable fortitude.',
    },
    endings: {
      truth:
        'Monumental dramatic Baroque oil painting of medieval truth preserved in 1307 Paris: radiant warm candlelight and pale snowy dawn piercing high Gothic lancet windows onto a dark oak notary table where the unrolled Chinon calfskin parchment charter with three gleaming crimson pendant cardinal wax seals lies fully revealed beside a weathered white-and-red Templar mantle edge and unbolted iron chains, symbolizing truth escaping the flames into history.',
      curved:
        'Chilling dark Gothic oil painting of royal suppression in 1307 Paris: inside a gloomy vaulted limestone crypt, a scarlet-sleeved royal chancery hand slides a tightly rolled parchment charter with three red pendant seals deep into a dark recessed stone vault slot as a heavy stone block closes over it, while in the shadowed foreground a grand royal decree stamped with a crimson fleur-de-lis wax seal dominates the candlelit table.',
      scapegoat:
        'Bleak tragic oil painting of a single informer condemned in 1307 Paris: on blizzard-swept Gothic stone steps outside the looming dark Paris Temple Keep, a shifty gaunt medieval clerk in a dark fur-trimmed surcoat is dragged down through swirling snow in heavy iron wrist chains by royal bailiffs, twisting back to shout in futile rage toward a calm scarlet-robed royal official standing dry beneath the torchlit stone portal.',
      sealed:
        'Haunting solemn oil painting of the silenced Friday the Thirteenth dossier in 1307 Paris: inside a freezing vaulted stone inquiry chamber, ten beeswax tapers guttered out with faint gray smoke drifting through icy shafts of light, a heavy black-bound Templar dossier sealed with thick dark crimson wax locked inside a rusted iron-bound archive chest, while snow and dark embers whirl outside the barred Gothic window before the silent Temple Keep.',
      partial:
        'Moody atmospheric chiaroscuro oil painting of jagged half-truths in 1307 Paris: on a scarred dark oak commission table lit by one failing beeswax taper, a singed parchment manifest, scattered hammered silver coins, and a half-unrolled sealed royal mandate lie divided between warm amber flicker and deep black shadow, while freezing blizzard snow drifts across the dark Seine outside the narrow lancet window.',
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

function isValidWebp(filePath, maxBytes) {
  if (!fs.existsSync(filePath)) return false;
  const stat = fs.statSync(filePath);
  if (stat.size < 2048 || stat.size > maxBytes) return false;
  const fd = fs.openSync(filePath, 'r');
  const buf = Buffer.alloc(12);
  fs.readSync(fd, buf, 0, 12, 0);
  fs.closeSync(fd);
  return buf.slice(0, 4).toString('ascii') === 'RIFF' && buf.slice(8, 12).toString('ascii') === 'WEBP';
}

function convertToWebp(rawPath, outPath, maxWidth, maxBytes) {
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const qualities = [80, 74, 68, 62, 56, 50, 44, 38];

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
scale = 0.85
while os.path.getsize(out_path) > max_bytes and scale >= 0.55:
    nw, nh = max(1, round(img.size[0] * scale)), max(1, round(img.size[1] * scale))
    img.resize((nw, nh), Image.Resampling.LANCZOS).save(out_path, 'WEBP', quality=65, method=6)
    scale -= 0.1
print(f"{img.size[0]}x{img.size[1]} fallback {os.path.getsize(out_path)}")
`;
    return execFileSync(
      'python3',
      ['-c', pyScript, rawPath, outPath, String(maxWidth), String(maxBytes)],
      { encoding: 'utf8' }
    ).trim();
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
    if (sz <= maxBytes) {
      return `w<=${maxWidth} q=${q} ${sz}`;
    }
  }
  return `w<=${maxWidth} ${fs.statSync(outPath).size}`;
}

function shouldRun(caseId, key) {
  if (!ONLY_TOKENS) return true;
  return ONLY_TOKENS.includes(caseId) || ONLY_TOKENS.includes(`${caseId}/${key}`);
}

async function generateOne(caseId, key, prompt, aspectRatio, maxWidth, maxBytes) {
  const relId = `${caseId}/${key}`;
  const rawDir = path.join(RAW_CACHE_DIR, caseId);
  fs.mkdirSync(rawDir, { recursive: true });
  const rawPath = path.join(rawDir, `${key}.png`);
  const outPath = path.join(PUB_ART_DIR, caseId, `${key}.webp`);

  if (!shouldRun(caseId, key)) {
    return { relId, outPath, skipped: true };
  }

  if (!FORCE && isValidWebp(outPath, maxBytes)) {
    const kb = (fs.statSync(outPath).size / 1024).toFixed(1);
    console.log(`[SKIP] ${relId}.webp (${kb}KB)`);
    return { relId, outPath, skipped: true };
  }

  const parts = [{ text: prompt }];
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
        const info = convertToWebp(rawPath, outPath, maxWidth, maxBytes);
        const kb = (fs.statSync(outPath).size / 1024).toFixed(1);
        console.log(`[OK] ${relId}.webp (${kb}KB · ${model} · ${info})`);
        return { relId, outPath, skipped: false };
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
    // 1. Key Historical Figures (1:1, 宽 <= 512px, <= 60 KB)
    for (const [figId, figDesc] of Object.entries(c.figures)) {
      tasks.push(() =>
        generateOne(
          c.id,
          `fig_${figId}`,
          `${figDesc} ${PORTRAIT_FRAMING} ${c.eraStyle} ${MASTER_OIL_STYLE} ${NO_TEXT_RULE}`,
          '1:1',
          512,
          MAX_FIGURE_BYTES
        )
      );
    }

    // 2. 5 Endings (16:9, 宽 <= 960px, <= 85 KB)
    for (const [endId, endDesc] of Object.entries(c.endings)) {
      tasks.push(() =>
        generateOne(
          c.id,
          `ending_${endId}`,
          `${endDesc} ${ENDING_FRAMING} ${c.eraStyle} ${MASTER_OIL_STYLE} ${NO_TEXT_RULE}`,
          '16:9',
          960,
          MAX_ENDING_BYTES
        )
      );
    }
  }
  return tasks;
}

console.log(`=== Decameron P1 美术补全 (Nights 6–10 · 20 人物头像 + 25 结局油画 = 45 张 WebP) ===`);
console.log(
  `WebP 转换后端: ${CONVERTER} | 并发数: ${CONCURRENCY} | 上限: 人物 <= ${MAX_FIGURE_BYTES / 1024}KB (<=512px), 结局 <= ${MAX_ENDING_BYTES / 1024}KB (<=960px)`
);

const tasks = buildTasks();
const errors = await runPool(tasks, CONCURRENCY);

// 汇总校验
let totalFiles = 0;
let totalBytes = 0;
const missing = [];
for (const c of CASES) {
  let caseBytes = 0;
  let caseCount = 0;
  const expectedCount = Object.keys(c.figures).length + Object.keys(c.endings).length;

  for (const figId of Object.keys(c.figures)) {
    const p = path.join(PUB_ART_DIR, c.id, `fig_${figId}.webp`);
    if (isValidWebp(p, MAX_FIGURE_BYTES)) {
      caseBytes += fs.statSync(p).size;
      caseCount += 1;
    } else {
      missing.push(`${c.id}/fig_${figId}.webp`);
    }
  }
  for (const endId of Object.keys(c.endings)) {
    const p = path.join(PUB_ART_DIR, c.id, `ending_${endId}.webp`);
    if (isValidWebp(p, MAX_ENDING_BYTES)) {
      caseBytes += fs.statSync(p).size;
      caseCount += 1;
    } else {
      missing.push(`${c.id}/ending_${endId}.webp`);
    }
  }
  totalFiles += caseCount;
  totalBytes += caseBytes;
  console.log(`卷宗 ${c.id}: ${caseCount}/${expectedCount} 张 | 体积 ${(caseBytes / 1024).toFixed(1)} KB`);
}

console.log(`总计: ${totalFiles}/45 张有效 WebP | 总体积 ${(totalBytes / 1024 / 1024).toFixed(2)} MB (${totalBytes} bytes)`);
if (errors.length > 0 || missing.length > 0) {
  console.error(`失败数: ${errors.length}, 缺失/不合格: ${missing.join(', ')}`);
  process.exit(1);
}
console.log('ALL 45 NIGHTS 6–10 EXTRA ART ASSETS READY!');
