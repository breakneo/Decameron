#!/usr/bin/env node
/**
 * Decameron — P1 Extras Oil Painting WebP Art Generator (Nights 1–5, 45 assets)
 *
 * Generates for Nights 1–5 (ides-of-march, christopher-marlowe, martin-guerre,
 * pazzi-conspiracy, princes-in-the-tower):
 *   - 20 Key Historical Figure portraits: public/art/<caseId>/fig_<figId>.webp
 *       (1:1, width <= 512px, WebP q=80 adaptive <= 60 KB)
 *   - 25 Ending scene oil paintings:     public/art/<caseId>/ending_<endingId>.webp
 *       (16:9, width <= 960px, WebP q=80 adaptive <= 85 KB)
 *
 * Usage:
 *   node scripts/gen_art_extras_part1.mjs [--force] [--dry-run] [--case=ides-of-march] [--only=ides-of-march/fig_caesar] [--concurrency=5]
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PUB_ART_DIR = path.join(ROOT, 'public', 'art');
const RAW_CACHE_DIR = path.join(os.tmpdir(), 'decameron_art_extras_part1_raw');

fs.mkdirSync(PUB_ART_DIR, { recursive: true });
fs.mkdirSync(RAW_CACHE_DIR, { recursive: true });

const DRY_RUN = process.argv.includes('--dry-run');
const FORCE = process.argv.includes('--force');
const CASE_ARG = process.argv.find((a) => a.startsWith('--case='));
const CASE_FILTER = CASE_ARG
  ? new Set(CASE_ARG.slice('--case='.length).split(',').map((s) => s.trim()).filter(Boolean))
  : null;
const ONLY_ARG = process.argv.find((a) => a.startsWith('--only='));
const ONLY_FILTER = ONLY_ARG
  ? new Set(ONLY_ARG.slice('--only='.length).split(',').map((s) => s.trim()).filter(Boolean))
  : null;
const CONC_ARG = process.argv.find((a) => a.startsWith('--concurrency='));
const CONCURRENCY = Math.max(1, Math.min(6, Number(CONC_ARG?.slice('--concurrency='.length) || 5)));

const keyPath = path.join(os.homedir(), '.config', 'gemini', 'api_key');
const API_KEY =
  process.env.GEMINI_API_KEY ||
  (fs.existsSync(keyPath) ? fs.readFileSync(keyPath, 'utf8').trim() : '');

if (!DRY_RUN && !API_KEY) {
  console.error('Missing ~/.config/gemini/api_key or GEMINI_API_KEY');
  process.exit(1);
}

const MODELS = ['gemini-3.1-flash-image-preview', 'gemini-2.5-flash-image'];
const MIN_VALID_BYTES = 4 * 1024;
const FIGURE_MAX_WIDTH = 512;
const FIGURE_MAX_BYTES = 60 * 1024;
const ENDING_MAX_WIDTH = 960;
const ENDING_MAX_BYTES = 85 * 1024;

const HARD_NO_TEXT =
  'STRICTLY NO text, NO letters, NO Latin inscriptions, NO numbers, NO words, NO calligraphy, NO labels, NO signatures, NO watermarks, NO borders, NO picture frames.';

const OIL_BASE =
  'Museum-grade Baroque chiaroscuro oil painting on canvas in the style of Caravaggio and Rembrandt, tactile painterly impasto brushwork, rich dark umber and obsidian shadows, dramatic warm golden candlelight modeling the subject, deep atmospheric depth, authentic historical accuracy.';

const FIGURE_PORTRAIT_BASE =
  `${OIL_BASE} Chest-up three-quarter museum portrait centered in frame, dark shadowed period architectural background, dramatic side-lit Rembrandt triangle of warm candle glow across the face, natural skin texture, historically accurate period garments. ${HARD_NO_TEXT}`;

const ENDING_SCENE_BASE =
  `${OIL_BASE} Wide 16:9 dramatic historical oil painting composition, cinematic chiaroscuro contrast between cold weather atmosphere and warm flickering tallow candlelight, rich architectural authenticity, strong symbolic narrative storytelling. ${HARD_NO_TEXT}`;

export const PART1_EXTRAS_CASES = [
  {
    id: 'ides-of-march',
    eraStyle:
      '44 BC Late Roman Republic in rain-swept Rome, cold stormy night air and wet fluted travertine marble colonnades contrasting with warm flickering bronze oil lamps and beeswax tapers, authentic Roman wool togas, linen stolas, bronze fibula clasps, and classical portico architecture, STRICTLY NO medieval armor or modern objects.',
    figures: [
      {
        id: 'caesar',
        desc: 'A 55-year-old Roman statesman and Dictator Perpetuo (Gaius Julius Caesar), aristocratic aquiline nose, sharp weathered cheekbones, resolute piercing dark eyes, clean-shaven jaw, thinning short grey-flecked dark Roman hair crowned with a dark woven golden-green laurel wreath, wearing an imperial deep Tyrian purple and ivory wool Roman toga fastened with an antique bronze shoulder clasp',
      },
      {
        id: 'calpurnia',
        desc: 'A 32-year-old noble Roman patrician matron (Calpurnia Pisonis), dignified sorrowful oval face, dark worried tear-glistening eyes, dark chestnut hair neatly parted and braided in a classical Roman nodus knot with a translucent pale ivory wool palla shawl draped loosely over her head and shoulders, wearing a muted deep wine-ochre pleated Roman wool stola',
      },
      {
        id: 'artemidorus',
        desc: 'A 52-year-old Greek rhetorician and philosopher living in Rome (Artemidorus of Cnidus), thoughtful lined scholarly face, earnest urgent eyes, trimmed silver-streaked classical Greek beard and receding wavy grey hair, wearing an authentic undyed coarse ivory-grey Greek himation cloak draped over a dark wool tunic, holding a blank tightly rolled papyrus scroll bound with crimson thread near his chest',
      },
      {
        id: 'trebonius',
        desc: 'A 48-year-old Roman ex-consul and seasoned legionary officer (Gaius Trebonius), square battle-hardened weathered face, watchful calculating eyes, clean-shaven jaw, cropped salt-and-pepper Roman hair, wearing a dark iron-grey Roman senator’s wool toga over a deep crimson-brown tunic pinned with a plain weathered bronze military fibula',
      },
    ],
    endings: {
      truth:
        'Triumphant solemn illumination inside the Roman Tabularium archive at dawn after the storm: bright golden sunlight and ten glowing beeswax tapers flood a heavy dark cedar desk where an unrolled blank ivory papyrus chronicle rests open beside a fresh crimson wax seal, a snapped bronze owl toga clasp, and a bronze signet ring, symbolizing the complete unvarnished truth preserved for history beneath towering marble columns',
      curved:
        'Shadowed diplomatic cover-up inside a Roman patrician chamber: a powerful hand draped in a crimson-bordered consular wool toga gently closes a heavy blank papyrus volume and presses a gleaming crimson consular wax seal down upon it beside flickering bronze oil lamps, while an unread rolled warning scroll and broken bronze clasp are discreetly swept into a dark locked iron-bound cedar chest',
      scapegoat:
        'Tragic miscarriage of justice in rain-swept 44 BC Rome: a slender humiliated Roman secretary in a modest grey-ochre tunic stands with wrists bound in heavy iron shackles being led down wet fluted marble Senate steps into storm-dark colonnade shadows, glancing bitterly back toward two warm amber-lit distant patrician silhouettes standing untouched beneath Pompey’s portico',
      sealed:
        'Cold unresolved secrecy inside the darkened Roman Senate Tabularium vault: ten burned-down stubs of beeswax tapers smoking faintly beside a thick blank papyrus dossier bound tightly in crimson silk cord and sealed shut with three heavy wax stamps, locked away inside a dusty iron-barred stone archive niche as rain streaks the dark colonnade outside',
      partial:
        'Ambiguous half-lit vigil on the Roman archive desk at chilly blue dawn: half the beeswax tapers have guttered out into curling grey smoke embers while two low flames still flicker over a half-unrolled blank papyrus chronicle, scattered bronze cloak clasp, and half-open dispatch pouch surrounded by encroaching storm shadows and drifting rain mist',
    },
  },
  {
    id: 'christopher-marlowe',
    eraStyle:
      'May 1593 Elizabethan England in rain-drenched Deptford Strand along the Thames, dark oak half-timbered tavern parlor and Tudor Chancery chambers, leaded diamond-pane windows, flickering tallow candles in pewter holders, authentic 1593 Tudor doublets, linen ruffs, hoods, and wool cloaks, STRICTLY NO Victorian or modern items.',
    figures: [
      {
        id: 'marlowe',
        desc: 'A 29-year-old brilliant Elizabethan poet and dramatist (Christopher Marlowe), charismatic sharp-featured face, dark fiery intense eyes, tousled dark chestnut Tudor curls, thin neatly trimmed Elizabethan mustache and slight chin beard, wearing an authentic 1593 slashed black-and-gold velvet Elizabethan doublet with an open unstarched white linen collar and dark wool cloak',
      },
      {
        id: 'eleanor_bull',
        desc: 'A 44-year-old respectable Elizabethan Deptford widow and lodging hostess (Mistress Eleanor Bull), composed shrewd weathered English face, alert dark eyes, wearing an authentic 1593 crisp white starched Elizabethan linen French hood coif framing her hair, modest pleated white linen ruff collar, and dark slate-black wool Tudor gown with a pewter key ring at her bodice',
      },
      {
        id: 'walsingham',
        desc: 'A 32-year-old wealthy Elizabethan Kentish gentleman and intelligence patron (Sir Thomas Walsingham), refined pale aristocratic face, cool guarded eyes, neatly groomed reddish-brown pointed Tudor beard and mustache, wearing an opulent 1593 deep midnight-black brocade Elizabethan doublet, pleated white lace-edged ruff collar, and heavy fur-trimmed court mantle',
      },
      {
        id: 'danby',
        desc: 'A 50-year-old stern Tudor Crown Coroner of the Verge (William Danby), gaunt solemn legal face, heavy brows, trimmed iron-grey Elizabethan square beard, wearing an authentic 1593 black Tudor velvet skullcap, crisp white pleated clerical ruff, and heavy black wool magistrate robe lined with dark brown fur',
      },
    ],
    endings: {
      truth:
        'Radiant candlelit revelation inside a 1593 Elizabethan Chancery study at daybreak: golden dawn rays piercing wet leaded diamond-pane windows illuminate a carved oak desk holding an open blank vellum inquest chronicle, iron-gall inkwell, goose quill, a twelve-penny Elizabethan steel dagger, a tavern reckoning slate, and a scorched Tudor rose wax seal laid out in crystal clarity',
      curved:
        'Quiet Elizabethan Court cover-up inside a dark oak Deptford parlor at dusk: a velvet-sleeved courtier in a starched white ruff smoothly folds shut a blank vellum royal pardon scroll stamped with fresh red wax beside a gleaming goblet of wine, while a scorched crimson wax fragment and torn notebook pages are discreetly dropped into a heavy locked iron-bound oak strongbox',
      scapegoat:
        'Grim Elizabethan miscarriage of justice along rain-slick Deptford Strand quay: a desperate courier in a damp olive leather jerkin and iron wrist manacles is dragged by two halberd-bearing Tudor watchmen toward a dark moored river wherry in swirling Thames rain, looking back angrily toward two unharmed gentlemen in black velvet doublets watching coolly from a glowing tavern doorway',
      sealed:
        'Unopened Tudor mystery inside a cold shadowed Chancery vault: ten melted tallow candle stubs smoking on pewter saucers beside a tightly rolled blank vellum inquest docket bound with black ribbon and sealed with heavy crimson wax, resting inside a dust-coated iron-studded oak cabinet behind locked wrought-iron grates as autumn rain lashes leaded glass',
      partial:
        'Uncertain smoky dawn inside Eleanor Bull’s latched Deptford parlor: two last guttering tallow candles cast trembling amber light across an overturned oak bench, a half-unrolled blank parchment roll, wiped tally slate, and lingering hearth embers, while thick cold grey river mist presses against the wet leaded panes outside',
    },
  },
  {
    id: 'martin-guerre',
    eraStyle:
      '1560 Renaissance southern France (Parlement of Toulouse and rural Languedoc village of Artigat), cool pale morning mist over rose-brick court arches and rustic stone-and-timber courtyards contrasting with warm beeswax tapers and hearthfire, authentic 1560 French peasant, artisan, and magistrate wool garments, linen wimples, and carved wood, STRICTLY NO modern items.',
    figures: [
      {
        id: 'real_martin',
        desc: 'A 36-year-old battle-scarred Basque veteran soldier (the true Martin Guerre), rugged sun-darkened angular face with a distinct thin pale crescent scar above his left eyebrow, resolute weary dark eyes, rough thick dark beard and hair, wearing an authentic 1560 weathered dark leather soldier’s buff jerkin over faded homespun linen and a battered wool campaign cloak',
      },
      {
        id: 'jean_coras',
        desc: 'A 45-year-old distinguished French Renaissance humanist jurist and Parlement magistrate (Jean de Coras), noble intellectual face, piercing reflective eyes, neatly trimmed full brown-and-grey Renaissance beard, wearing an authentic 1560 deep crimson wool Parlement of Toulouse judicial robe with dark velvet trim, crisp white pleated collar, and black square magistrate’s mortier cap',
      },
      {
        id: 'cobbler',
        desc: 'A 58-year-old kindly Languedoc village shoemaker (Master Jean the Cobbler), deeply lined earnest artisan face, squinting observant eyes, thinning silver-grey hair and short bristled grey beard, wearing an authentic 1560 worn brown wool peasant tunic, heavy stitched leather cobbler’s apron, and holding a hand-carved walnut wooden shoe last in his weathered hand',
      },
      {
        id: 'barber',
        desc: 'A 50-year-old Artigat parish barber-surgeon (Master Antoine), lean alert scholarly-artisan face, sharp steady dark eyes, neatly clipped dark-grey Renaissance goatee and mustache, wearing an authentic 1560 dark olive-charcoal wool doublet beneath a soft black wool flat cap, with a hammered copper barber’s bowl faintly glinting in the shadowed foreground',
      },
    ],
    endings: {
      truth:
        'Luminous dawn breaking inside the 1560 Parlement of Toulouse courtroom: golden morning rays cut through misty arched rose-brick windows across a carved walnut magistrate’s desk displaying an open blank legal register, crimson wax pendant seal, two mismatched wooden shoe lasts side by side, and a copper surgeon’s basin, while a solitary wooden-legged silhouette stands framed clearly in the bright open oak doorway',
      curved:
        'Tactful aristocratic hush inside a shadowy Toulouse court anteroom: a stern Basque patriarch in a dark wool flat beret watches in quiet relief as a red-robed French magistrate closes a thick blank vellum court book and ties its crimson silk ribbons shut, while a hidden leather grain ledger and land deed are slipped quietly beneath heavy velvet drapes',
      scapegoat:
        'Heartbreaking injustice in 1560 Toulouse: a dignified Languedoc matron wearing a crisp ivory linen wimple and dark indigo wool bodice stands weeping with wrists bound in rope before the iron-grilled courtroom gate, led away by guards through pale dawn fog while an unpunished bearded uncle turns his back toward warm glowing gallery candles',
      sealed:
        'Unresolved Languedoc enigma inside a quiet misty Toulouse archive chamber: burned-down beeswax taper stubs resting beside a thick blank parchment trial dossier heavily sealed in crimson wax and bound with twine, locked behind dusty iron-hinged rose-brick archive doors as cold silver fog blankets the Garonne courtyard outside',
      partial:
        'Lingering mist over the Artigat stone farmhouse and Toulouse clerk’s desk at cool grey dawn: a few dying candle wicks send thin grey smoke curling over a half-open blank parchment roll, a single carved wooden shoe last, and a dry sheaf of wheat, half illuminated in warm gold and half swallowed by creeping pale Languedoc mist',
    },
  },
  {
    id: 'pazzi-conspiracy',
    eraStyle:
      'April 26, 1478 Renaissance Florence in storm rain, Santa Maria del Fiore cathedral striped polychrome white-green-pink Tuscan marble arches, bronze sacristy doors, Palazzo Vecchio pietra serena stonework, warm altar beeswax candles and incense smoke, authentic 1478 Florentine Renaissance wool lucco robes, clerical vestments, and burnished steel, STRICTLY NO modern items.',
    figures: [
      {
        id: 'lorenzo_medici',
        desc: 'A 29-year-old charismatic Florentine Renaissance statesman (Lorenzo de’ Medici, Il Magnifico), unmistakable sharp long slightly crooked nose, strong protruding chin, dark intelligent commanding eyes, dark straight shoulder-length 1478 Florentine hair, wearing an authentic 1478 rich crimson-burgundy velvet Renaissance Florentine lucco robe over dark silk with a discreet linen bandage peeking at his neck collar',
      },
      {
        id: 'giuliano_medici',
        desc: 'A 25-year-old handsome noble Florentine prince (Giuliano de’ Medici), refined aristocratic profile, dark expressive pensive eyes, wavy dark chestnut shoulder-length 1478 Renaissance hair, clean-shaven, wearing an authentic 1478 deep midnight-blue and antique-gold brocade Florentine velvet doublet with a crisp narrow white linen shirt edge',
      },
      {
        id: 'salviati',
        desc: 'A 35-year-old ambitious Italian Renaissance prelate (Archbishop Francesco Salviati of Pisa), sharp proud hawkish face, cold intense dark eyes, clean-shaven, dark hair with clerical tonsure beneath a crimson silk Renaissance zucchetto skullcap, wearing an authentic 1478 deep scarlet-violet wool archiepiscopal mozzetta cape over fine pleated white linen rochet',
      },
      {
        id: 'poliziano',
        desc: 'A 24-year-old Florentine Renaissance humanist poet and scholar (Angelo Poliziano), sensitive sharp-featured clean-shaven face, prominent nose, bright observant eyes, dark shoulder-length Florentine hair tucked beneath a soft crimson wool 1478 Renaissance cap, wearing a dark plum-black wool Florentine scholar’s robe with a goose quill tucked near his belt',
      },
    ],
    endings: {
      truth:
        'Dramatic golden light illuminating the Florentine Signoria tribunal inside Palazzo Vecchio after the April storm: radiant shafts of morning sun and tall altar beeswax candles bathe a carved walnut desk holding an open blank chancery roll, a gleaming bronze cathedral Sanctus bell, a red-sealed leather dispatch pouch, and a heavy bronze sacristy key, with Brunelleschi’s monumental terracotta dome rising clear through parting storm clouds beyond the arched stone window',
      curved:
        'Cautious Florentine statecraft in a shadowed pietra serena chancery room: a crimson-robed Renaissance diplomat slowly folds a blank parchment decree and presses a discreet wax seal beside flickering altar tapers, while an archbishop’s crimson-sealed letter and ten gold florin coins are quietly locked inside an ornate Florentine iron-banded strongbox to keep peace with Rome',
      scapegoat:
        'Bitter clerical scapegoating in storm-drenched 1478 Florence: a youthful pale cathedral deacon in an ivory linen alb and muted crimson dalmatic stands with bound wrists led down rain-slick stone steps toward the dark iron archway of the Bargello prison, glancing back in despair at shadowed noble silhouettes lingering calmly beneath the striped marble colonnade of the Duomo',
      sealed:
        'Heavy Florentine silence inside a darkened Palazzo Vecchio vault: guttered tallow candle stubs smoking beside a thick folded blank vellum tribunal roll sealed with three unbroken crimson Florentine wax seals and locked behind heavy iron-barred pietra serena archive shutters while dark rain sheets across Brunelleschi’s dome outside',
      partial:
        'Smoky half-truth inside the dim cathedral choir of Santa Maria del Fiore at blue twilight: dying altar candle flames and drifting incense smoke curl over an overturned bronze Sanctus bell, half-closed bronze sacristy doors, and a half-unrolled blank parchment sheet resting on dark veined Tuscan marble half-hidden in storm shadows',
    },
  },
  {
    id: 'princes-in-the-tower',
    eraStyle:
      '1483 Late Medieval / Yorkist London inside the Tower of London during freezing winter sleet, cold damp grey medieval ashlar stonework, arrow-slit lancet windows, iron portcullis gates contrasting starkly with warm orange-gold beeswax candles in wrought-iron holders, authentic 1483 English Plantagenet velvet gowns, chaperon caps, and medieval wool, STRICTLY NO modern items.',
    figures: [
      {
        id: 'edwardv',
        desc: 'Dignified classical museum portrait of a 12-year-old English Plantagenet royal boy (King Edward V in 1483), solemn gentle aristocratic youth face, melancholy dark-blue eyes, golden-brown straight 1483 pageboy hair framing his cheeks, wearing an authentic 1483 deep crimson velvet Plantagenet royal gown lined with dark ermine-flecked fur and a modest antique gold collar chain',
      },
      {
        id: 'richard-york',
        desc: 'Dignified classical museum portrait of a 9-year-old English Plantagenet noble boy (Richard, Duke of York in 1483), delicate pale youthful face, wide quiet trusting eyes, soft wavy light-brown shoulder-length medieval hair beneath a small dark velvet bonnet cap, wearing an authentic 1483 deep royal-blue wool and fur-trimmed Tudor-Plantagenet child’s doublet with crisp white linen collar',
      },
      {
        id: 'richardiii',
        desc: 'A 30-year-old austere Yorkist English monarch (King Richard III in 1483), lean tense angular aristocratic face, piercing watchful grey-blue eyes, clean-shaven jaw, dark chestnut shoulder-length pageboy hair beneath a black velvet jewelled 1483 royal hat with a small gold brooch, wearing an authentic opulent crimson-and-gold brocade Plantagenet surcoat over dark velvet with heavy gold collar of office and gold signet rings on his fingers',
      },
      {
        id: 'dighton',
        desc: 'Atmospheric Rembrandt chiaroscuro double portrait of two grim 1483 medieval English accomplices side by side in shadow (burly horse-keeper John Dighton and scarred Tower warder Miles Forrest), one heavy-jawed broad-shouldered groom in a damp dark leather jerkin and wool hood, the other gaunt hard-eyed turnkey in a battered iron-studded wool brigandine holding a dark iron lantern, cold sleet-wet Norman stone archway behind',
      },
    ],
    endings: {
      truth:
        'Solemn golden illumination inside a cold grey medieval Tower of London archive chamber at winter dawn: warm amber beeswax tapers and pale morning light through a lancet window reveal an open blank royal commission chronicle beside a heavy greased iron fortress key, a crimson wild-boar wax signet warrant, and an open small leather prayer book, while below in the shadowed archway a stone staircase stands starkly revealed',
      curved:
        'Hushed Yorkist cover-up inside a candlelit grey stone Tower chamber: a gloved courtier hand in a dark plum fur-trimmed velvet sleeve slowly closes a thick blank vellum roll and stamps it with a royal crimson wax boar seal, while a greased iron master key and small prayer book are quietly dropped into a heavy iron-bound oak chancery chest and locked shut',
      scapegoat:
        'Tragic wrongful arrest inside the freezing sleet-swept Tower of London courtyard: a frail scholarly royal physician in a black velvet medieval coif cap and dark burgundy fur-lined doctoral gown is led in iron chains through a heavy wrought-iron portcullis gate by armored halberdiers, glancing back bitterly at a sleek fur-cloaked Yorkist knight standing warm beneath a torchlit Norman arch',
      sealed:
        'Grim centuries-long secrecy inside a pitch-dark stone vault of the Tower of London: ten guttered beeswax taper stubs smoking on wrought-iron prickets beside a thick blank parchment commission dossier tied with black cord and sealed with heavy crimson wax, locked behind massive iron-barred oak archive doors as freezing sleet drifts past cold grey battlements outside',
      partial:
        'Haunting unfinished vigil on a damp medieval stone stair landing inside the Garden Tower at icy blue dawn: a single dying tallow wall sconce and fading hearth embers flicker weakly over a half-unrolled blank parchment roll, a dropped leather prayer book, and an iron key cast in long brooding shadows across cold wet Norman flagstones',
    },
  },
];

function buildManifest() {
  const jobs = [];
  for (const c of PART1_EXTRAS_CASES) {
    if (CASE_FILTER && !CASE_FILTER.has(c.id)) continue;

    for (const fig of c.figures) {
      jobs.push({
        caseId: c.id,
        key: `fig_${fig.id}`,
        kind: 'figure',
        aspectRatio: '1:1',
        maxWidth: FIGURE_MAX_WIDTH,
        maxBytes: FIGURE_MAX_BYTES,
        prompt: `${fig.desc}. ${c.eraStyle} ${FIGURE_PORTRAIT_BASE}`,
      });
    }

    for (const [endingId, desc] of Object.entries(c.endings)) {
      jobs.push({
        caseId: c.id,
        key: `ending_${endingId}`,
        kind: 'ending',
        aspectRatio: '16:9',
        maxWidth: ENDING_MAX_WIDTH,
        maxBytes: ENDING_MAX_BYTES,
        prompt: `${desc}. ${c.eraStyle} ${ENDING_SCENE_BASE}`,
      });
    }
  }
  return jobs;
}

const PY_ENCODE_WEBP = `
import sys, os
from PIL import Image

in_path, out_path, max_w, max_bytes = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
im = Image.open(in_path).convert('RGB')
if im.width > max_w:
    new_h = max(1, round(im.height * (max_w / im.width)))
    im = im.resize((max_w, new_h), Image.Resampling.LANCZOS)

quality = 80
while quality >= 35:
    im.save(out_path, 'WEBP', quality=quality, method=6)
    sz = os.path.getsize(out_path)
    if sz <= max_bytes:
        print(f"{im.width}x{im.height} q={quality} {sz}")
        sys.exit(0)
    quality -= 5

# Final fallback: slight downscale if still over budget
scale = 0.9
while os.path.getsize(out_path) > max_bytes and scale >= 0.6:
    w2 = max(1, round(im.width * scale))
    h2 = max(1, round(im.height * scale))
    im2 = im.resize((w2, h2), Image.Resampling.LANCZOS)
    im2.save(out_path, 'WEBP', quality=45, method=6)
    if os.path.getsize(out_path) <= max_bytes:
        print(f"{w2}x{h2} q=45 {os.path.getsize(out_path)}")
        sys.exit(0)
    scale -= 0.1

print(f"{im.width}x{im.height} q={quality} {os.path.getsize(out_path)}")
`;

const PY_TO_JPG = `
import sys
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGB')
im.save(sys.argv[2], 'JPEG', quality=92)
`;

function compressToWebp(rawPath, outPath, maxWidth, maxBytes) {
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const res = execFileSync(
    'python3',
    ['-c', PY_ENCODE_WEBP, rawPath, outPath, String(maxWidth), String(maxBytes)],
    { encoding: 'utf8' }
  ).trim();
  const sz = fs.statSync(outPath).size;
  if (sz < MIN_VALID_BYTES) {
    throw new Error(`Compressed WebP too small (${sz}B): ${outPath}`);
  }
  if (sz > maxBytes) {
    throw new Error(`Compressed WebP exceeds ${maxBytes}B (${sz}B): ${outPath}`);
  }
  return res;
}

async function generateOne(job) {
  const { caseId, key, prompt, aspectRatio, maxWidth, maxBytes } = job;
  const relId = `${caseId}/${key}`;
  const outPath = path.join(PUB_ART_DIR, caseId, `${key}.webp`);
  const rawPath = path.join(RAW_CACHE_DIR, `${caseId}__${key}.jpg`);

  if (ONLY_FILTER && !ONLY_FILTER.has(relId)) {
    return outPath;
  }

  if (
    !FORCE &&
    fs.existsSync(outPath) &&
    fs.statSync(outPath).size >= MIN_VALID_BYTES &&
    fs.statSync(outPath).size <= maxBytes
  ) {
    console.log(`[SKIP] ${relId}.webp (${(fs.statSync(outPath).size / 1024).toFixed(1)} KB)`);
    return outPath;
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
        });

        if (!resp.ok) {
          const txt = (await resp.text()).slice(0, 240);
          lastErr = `${model} HTTP ${resp.status}: ${txt}`;
          if (resp.status === 429 || resp.status >= 500) {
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
            });
            if (fbResp.ok) {
              const fj = await fbResp.json();
              const fp = fj?.candidates?.[0]?.content?.parts?.find((p) => p?.inlineData?.data)?.inlineData;
              if (fp?.data) {
                const tmpRaw = path.join(
                  RAW_CACHE_DIR,
                  `${caseId}__${key}_tmp.${(fp.mimeType || '').includes('png') ? 'png' : 'jpg'}`
                );
                fs.writeFileSync(tmpRaw, Buffer.from(fp.data, 'base64'));
                execFileSync('python3', ['-c', PY_TO_JPG, tmpRaw, rawPath], { stdio: 'ignore' });
                fs.unlinkSync(tmpRaw);
                const info = compressToWebp(rawPath, outPath, maxWidth, maxBytes);
                console.log(`[OK] ${relId}.webp (${model}, ${info})`);
                return outPath;
              }
            }
          }
          break;
        }

        const json = await resp.json();
        const imgPart = json?.candidates?.[0]?.content?.parts?.find((p) => p?.inlineData?.data)?.inlineData;
        if (!imgPart?.data) {
          lastErr = `${model} no inlineData (${json?.candidates?.[0]?.finishReason || 'unknown'})`;
          await new Promise((r) => setTimeout(r, 3000 * attempt));
          continue;
        }

        const tmpRaw = path.join(
          RAW_CACHE_DIR,
          `${caseId}__${key}_tmp.${(imgPart.mimeType || '').includes('png') ? 'png' : 'jpg'}`
        );
        fs.writeFileSync(tmpRaw, Buffer.from(imgPart.data, 'base64'));
        execFileSync('python3', ['-c', PY_TO_JPG, tmpRaw, rawPath], { stdio: 'ignore' });
        fs.unlinkSync(tmpRaw);
        const info = compressToWebp(rawPath, outPath, maxWidth, maxBytes);
        console.log(`[OK] ${relId}.webp (${model}, ${info})`);
        return outPath;
      } catch (err) {
        lastErr = `${model} err: ${err?.message || err}`;
        await new Promise((r) => setTimeout(r, 3500 * attempt));
      }
    }
  }
  throw new Error(`FAILED ${relId}: ${lastErr}`);
}

async function runPool(tasks, concurrency) {
  let idx = 0;
  const failures = [];
  async function worker() {
    while (idx < tasks.length) {
      const cur = idx++;
      try {
        await tasks[cur]();
      } catch (err) {
        console.error(err?.message || err);
        failures.push(err?.message || String(err));
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, tasks.length) }, () => worker()));
  return failures;
}

async function main() {
  const manifest = buildManifest();
  console.log(
    `=== Decameron P1 Extras Oil Art Pipeline (${PART1_EXTRAS_CASES.length} cases, ${manifest.length} target WebPs, concurrency=${CONCURRENCY}) ===`
  );

  if (DRY_RUN) {
    for (const j of manifest) {
      console.log(
        `- public/art/${j.caseId}/${j.key}.webp (${j.aspectRatio} <=${j.maxWidth}px, <=${Math.round(j.maxBytes / 1024)}KB)`
      );
    }
    return;
  }

  const tasks = manifest.map((job) => () => generateOne(job));
  const failures = await runPool(tasks, CONCURRENCY);
  if (failures.length > 0) {
    console.error(`\nCompleted with ${failures.length} failure(s):`);
    for (const f of failures) console.error('  -', f);
    process.exit(1);
  }
  console.log('\nALL PART 1 EXTRAS OIL ART ASSETS GENERATED & VERIFIED!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
