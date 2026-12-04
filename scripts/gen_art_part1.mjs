#!/usr/bin/env node
/**
 * Decameron — Phase 3B Oil Painting WebP Art Generator (Nights 1–5, 100 assets)
 *
 * Generates 5 cases × 20 Caravaggio/Rembrandt chiaroscuro oil-painting WebP assets:
 *   - cover.webp (16:9, width <= 960px)
 *   - open_0.webp, open_1.webp, open_2.webp (16:9, width <= 960px)
 *   - 3 witnesses × 4 moods: <id>_calm / _nervous / _defensive / _broken (1:1, width <= 640px)
 *     (nervous/defensive/broken are image-to-image edited from <id>_calm for strict identity continuity)
 *   - 3 evidence still-lifes: <evidenceId>.webp (1:1, width <= 640px)
 *   - verdict_bg.webp (16:9, width <= 960px)
 *
 * Usage:
 *   node scripts/gen_art_part1.mjs [--force] [--dry-run] [--case=ides-of-march] [--only=ides-of-march/cover] [--concurrency=5]
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PUB_ART_DIR = path.join(ROOT, 'public', 'art');
const RAW_CACHE_DIR = path.join(os.tmpdir(), 'decameron_art_part1_raw');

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
const CONCURRENCY = Math.max(1, Math.min(8, Number(CONC_ARG?.slice('--concurrency='.length) || 5)));

const keyPath = path.join(os.homedir(), '.config', 'gemini', 'api_key');
const API_KEY =
  process.env.GEMINI_API_KEY ||
  (fs.existsSync(keyPath) ? fs.readFileSync(keyPath, 'utf8').trim() : '');

if (!DRY_RUN && !API_KEY) {
  console.error('Missing ~/.config/gemini/api_key or GEMINI_API_KEY');
  process.exit(1);
}

const MODELS = ['gemini-3.1-flash-image-preview', 'gemini-2.5-flash-image'];
const MAX_FILE_BYTES = 90 * 1024;
const MIN_VALID_BYTES = 4 * 1024;

const HARD_NO_TEXT =
  'STRICTLY NO text, NO letters, NO Latin inscriptions, NO numbers, NO words, NO calligraphy, NO labels, NO signatures, NO watermarks, NO borders, NO picture frames.';

const OIL_BASE =
  'Museum-grade Baroque chiaroscuro oil painting on canvas in the style of Caravaggio and Rembrandt, tactile painterly impasto brushwork, rich dark umber and obsidian shadows, dramatic warm golden candlelight modeling the subject, deep atmospheric depth, authentic historical accuracy.';

const PORTRAIT_BASE =
  `${OIL_BASE} Chest-up three-quarter portrait centered in frame, dark shadowed period architectural background, dramatic side-lit Rembrandt triangle of warm candle glow across the face, natural skin texture, historically accurate period garments. ${HARD_NO_TEXT}`;

const SCENE_BASE =
  `${OIL_BASE} Wide dramatic historical composition, cinematic chiaroscuro contrast between cold weather night atmosphere and warm flickering tallow candlelight, rich architectural authenticity. ${HARD_NO_TEXT}`;

const STILL_LIFE_BASE =
  `${OIL_BASE} Intimate Dutch Golden Age dark still-life close-up on a weathered dark wooden or stone table, dramatic raking candlelight out of pitch-black shadow, tactile metal, wax, parchment, and linen textures. ${HARD_NO_TEXT}`;

const MOOD_EDITS = {
  defensive:
    'Keep the EXACT same person, face structure, age, hair, headwear, beard if any, period clothing, warm candlelight chiaroscuro oil painting style, background, and framing completely unchanged. ONLY alter the facial expression: brows furrowed tightly in stern suspicion, lips pressed firm and cold, chin subtly drawn back, guarded defensive eyes glaring cautiously at the viewer.',
  nervous:
    'Keep the EXACT same person, face structure, age, hair, headwear, beard if any, period clothing, warm candlelight chiaroscuro oil painting style, background, and framing completely unchanged. ONLY alter the facial expression: glistening beads of nervous cold sweat along forehead and temples, uneasy wide eyes darting slightly aside, tense stiff mouth, visibly rattled and cornered.',
  broken:
    'Keep the EXACT same person, face structure, age, hair, headwear, beard if any, period clothing, warm candlelight chiaroscuro oil painting style, background, and framing completely unchanged. ONLY alter the facial expression: pale drained face, eyebrows raised inward in grief and collapse, reddened glistening tear-filled eyes, mouth slightly parted, shoulders subtly sagged, emotionally shattered in defeat.',
};

export const PART1_CASES = [
  {
    id: 'ides-of-march',
    eraStyle:
      '44 BC Late Roman Republic in rain-swept Rome, cold stormy night air and wet fluted travertine marble colonnades contrasting with warm flickering oil lamps and beeswax tapers, authentic Roman wool togas, bronze fibula clasps, and classical portico architecture, STRICTLY NO medieval armor or modern objects.',
    cover:
      'Rain-swept portico of Pompey’s Curia in 44 BC Rome at midnight, towering wet fluted marble columns emerging from storm darkness on the right, warm flickering bronze oil braziers and crimson-waxed papyrus scroll resting on a rain-slick marble step in the foreground, moody storm-dark negative space on the left.',
    openings: [
      'Wide nocturnal view of a rain-lashed Roman patrician villa courtyard in 44 BC Rome, dark storm clouds and lightning above terracotta roof tiles, warm amber oil-lamp glow spilling from an arched bedchamber colonnade where a solitary toga-clad silhouette stands gazing into the rain.',
      'Dramatic chiaroscuro interior of the Curia of Pompey in 44 BC Rome during the third hour, shafts of stormy grey daylight and warm oil lamps illuminating a towering marble statue above scattered rolled papyrus scrolls and a dropped crimson-bordered wool toga on dark veined marble flagstones.',
      'Candlelit Roman Senate archive table at midnight, three tied papyrus depositions, bronze signet rings, reed styluses, and ten flickering beeswax tapers casting golden pools across dark cedar wood beneath shadowed classical marble arches.',
    ],
    verdictBg:
      'Solemn midnight interior of the Roman Tabularium archive hall during a storm, heavy dark cedar magistrate desk lit by burning beeswax tapers in bronze holders, unrolled blank cream papyrus scroll, crimson sealing wax lump, iron signet stamp, and wet rain-streaked travertine colonnade shadows behind.',
    witnesses: [
      {
        id: 'brutus',
        desc: 'A 41-year-old Late Roman Republic patrician magistrate (Marcus Brutus), lean angular austere face, deep-set resolute dark eyes, clean-shaven jaw, short close-cropped dark brown Roman hair, wearing an authentic ivory wool Roman toga praetexta with a narrow crimson-purple border draped over a linen tunic and fastened with a dark bronze fibula clasp',
      },
      {
        id: 'antony',
        desc: 'A 39-year-old Roman Consul and seasoned cavalry commander (Mark Antony), broad-shouldered powerful neck, strong aquiline nose and square jaw, clean-shaven, thick wavy dark auburn-brown Roman curls, wearing an authentic heavy cream-and-crimson wool Roman consular toga over a deep wine-red wool tunic pinned with an ornate bronze shoulder clasp',
      },
      {
        id: 'faberius',
        desc: 'A 34-year-old Roman imperial secretary and archivist (Gaius Faberius), slender refined nervous face, dark watchful eyes, clean-shaven, neat short dark hair, wearing an authentic modest undyed grey-ochre wool Roman tunic beneath a dark brown draped wool pallium cloak with a bronze writing stylus tucked at his waist',
      },
    ],
    evidences: [
      {
        id: 'ev-scroll',
        desc: 'Close-up chiaroscuro still life of a tightly folded antique Roman papyrus warning scroll on a dark cedar desk, sealed shut with a glossy thick crimson wax seal bearing the distinct thumbprint impression of an iron ring beside a single flickering tallow candle, blank aged papyrus with zero visible letters',
      },
      {
        id: 'ev-will',
        desc: 'Close-up chiaroscuro still life of an antique Roman folded parchment testament tied with hemp twine resting atop a hinged wooden wax-tablet receipt ledger on dark marble, stamped with two separate crimson wax seals—one old imperial eagle relief and one fresh darker consular counter-seal—zero legible writing',
      },
      {
        id: 'ev-clasp',
        desc: 'Close-up chiaroscuro still life of a snapped antique Roman bronze toga fibula brooch engraved with a small raised owl motif, stained with dried dark crimson flecks, lying on rain-wet dark marble threshold stones beside a heavy bronze temple door edge',
      },
    ],
  },
  {
    id: 'christopher-marlowe',
    eraStyle:
      'May 1593 Elizabethan England in rain-drenched Deptford Strand along the Thames, dark oak half-timbered tavern parlor, leaded diamond-pane windows, flickering tallow candles in pewter holders, authentic 1593 Tudor doublets, linen ruffs, and wool cloaks, STRICTLY NO Victorian or modern items.',
    cover:
      'Rain-lashed Elizabethan timber tavern house by Deptford Strand wharf on the dark Thames at dusk in 1593, warm golden tallow candlelight glowing through wet leaded diamond-pane parlor windows on the right, dark wet cobblestones, a moored wooden river wherry in mist, and dramatic stormy evening sky on the left.',
    openings: [
      'Wide atmospheric 1593 painting of Deptford Strand riverfront under cold autumn-like rain, dark timber dockyard gables, wet wooden river stairs along the misty Thames, and a solitary lantern glowing beside the oak door of Eleanor Bull’s tavern house.',
      'Shadowy candlelit interior of a latched 1593 Elizabethan oak-paneled private parlor, overturned dark oak bench, spilled pewter wine flagon, a plain twelve-penny steel Elizabethan dagger glinting beside a flickering tallow candle on a scarred oak table.',
      'Close interior view of a Tudor Crown inquest clerk’s dark oak desk illuminated by burning beeswax tapers, folded blank vellum depositions, goose-quill pen in a pewter inkwell, brass balance scales, and rain streaming down leaded glass behind.',
    ],
    verdictBg:
      'Candlelit 1593 Elizabethan Chancery inquest chamber on a rainy night, heavy carved oak writing desk holding a blank unrolled vellum inquest roll, goose-quill pen, pewter inkstand, crimson sealing wax sticks, and a heavy brass seal press beside rain-streaked leaded windows.',
    witnesses: [
      {
        id: 'frizer',
        desc: 'A 33-year-old Elizabethan gentleman broker (Ingram Frizer), lean sharp calculating face, shrewd narrow eyes, neatly pointed reddish-brown Tudor beard and mustache, wearing an authentic 1593 dark charcoal quilted wool Elizabethan doublet with a crisp narrow white linen falling collar and dark rain-spotted cloak',
      },
      {
        id: 'poley',
        desc: 'A 42-year-old veteran Elizabethan royal spy (Robert Poley), refined weathered courtier face, cool watchful dark eyes, trimmed graying Tudor goatee and mustache, wearing an authentic 1593 deep burgundy-black velvet Elizabethan doublet, starched pleated white linen ruff collar, and heavy black wool court mantle',
      },
      {
        id: 'skeres',
        desc: 'A 30-year-old Elizabethan intelligence courier (Nicholas Skeres), narrow wiry sly face, restless eyes, sparse dark mustache and stubble, wearing an authentic 1593 worn dark olive-brown leather jerkin over a muted coarse linen shirt and damp hooded wool traveling cloak',
      },
    ],
    evidences: [
      {
        id: 'ev-inquest',
        desc: 'Close-up chiaroscuro still life on a dark Elizabethan oak desk: an unrolled antique parchment roll showing only faint indistinct blurred brown ink lines (strictly zero legible letters) weighted down by a sharp plain 1593 twelve-penny iron-hilted dagger and tarnished brass surgeon calipers',
      },
      {
        id: 'ev-reckoning',
        desc: 'Close-up chiaroscuro still life on a dark tavern oak table: a worn wooden-framed black tavern tally slate smudged with faint wiped chalk dust (strictly zero legible numbers or letters) beside a small heap of hammered Elizabethan silver shillings and a dented pewter wine cup',
      },
      {
        id: 'ev-summons',
        desc: 'Close-up chiaroscuro still life on a dark oak surface: a broken fire-scorched crimson wax seal bearing a raised Tudor rose relief resting among grey wood ashes, charred ribbon fragments, and a singed corner of blank vellum',
      },
    ],
  },
  {
    id: 'martin-guerre',
    eraStyle:
      '1560 Renaissance southern France (Toulouse and rural Languedoc village of Artigat), cool pale morning mist over rose-brick court arches and rustic stone-and-timber courtyards contrasting with warm beeswax tapers and hearthfire, authentic 1560 French peasant and magistrate wool garments, linen wimples, and wooden lasts.',
    cover:
      'Dawn mist curling around the Renaissance rose-brick gables and arched stone courtyard of the Parlement of Toulouse and a rural Languedoc stone lane in 1560, warm amber lantern light spilling from an open carved oak courtroom doorway on the right, misty blue-grey morning sky on the left.',
    openings: [
      'Wide 1560 chiaroscuro landscape of a misty rural Languedoc stone farmhouse courtyard in Artigat at early morning, pale silver dawn fog drifting over tiled roofs and stone walls while a solitary cloaked traveler approaches the wooden threshold.',
      'Warm candlelit interior of a rustic 1560 French peasant hearth room in Artigat, dark timber beams, glowing embers in a stone fireplace lighting a worn walnut table with earthenware pitcher, wooden bowls, and two shadowed figures talking quietly.',
      'Solemn interior of the 1560 Parlement of Toulouse courtroom bench in cool dawn light and warm taper glow, carved dark oak magistrates’ gallery, three tied vellum court dossiers, and a brass hourglass resting on the reporting counsellor’s desk.',
    ],
    verdictBg:
      'Quiet 1560 Parlement of Toulouse magistrate’s study at dawn, misty morning light through arched leaded windows meeting warm beeswax candlelight on a carved walnut desk with blank cream legal parchment, crimson wax seal cord, and goose-quill pen.',
    witnesses: [
      {
        id: 'arnaud',
        desc: 'A 32-year-old charming Gascon man (Arnaud du Tilh), handsome expressive olive-toned face with a completely smooth unscarred forehead, bright persuasive eyes, wavy chestnut hair, neat short 1560 French Renaissance beard and mustache, wearing an authentic 1560 russet-brown wool yeoman doublet over a crisp white linen shirt collar and dark brown cloak',
      },
      {
        id: 'pierre',
        desc: 'A 55-year-old stern Basque rural patriarch (Pierre Guerre), deeply weathered lined face, heavy dark eyebrows, stubborn eyes, thick grizzled salt-and-pepper beard, wearing an authentic 1560 dark charcoal Basque wool flat beret cap and heavy dark umber woolen doublet over coarse linen',
      },
      {
        id: 'bertrande',
        desc: 'A 34-year-old Languedoc rural matron (Bertrande de Rols), dignified oval face, warm sorrowful dark eyes, gentle resolute features, wearing an authentic 1560 crisp ivory-white folded linen French Renaissance wimple headscarf neatly framing her face and chin, dressed in a modest dark indigo-charcoal wool bodice with white linen fichu',
      },
    ],
    evidences: [
      {
        id: 'ev-last',
        desc: 'Close-up chiaroscuro still life on a dark cobbler’s oak workbench: two hand-carved aged walnut wooden shoe lasts placed side by side—one visibly much longer and wider than the smaller narrow one—beside a brass cobbler’s measuring divider and wooden-handled awl',
      },
      {
        id: 'ev-deed',
        desc: 'Close-up chiaroscuro still life on a dark notary desk: a folded 1560 French legal parchment land deed tied with crimson silk cord and a heavy red wax pendant seal, resting beside a small bundle of dry golden wheat stalks and antique silver coins, strictly blank with no readable text',
      },
      {
        id: 'ev-scar',
        desc: 'Close-up chiaroscuro still life on a dark wooden table: an open antique leather-bound parish surgeon’s notebook showing only a faint abstract sepia ink outline sketch of a human brow and thumb (strictly zero text or words), resting beside a hammered copper barber-surgeon basin and antique steel lancet',
      },
    ],
  },
  {
    id: 'pazzi-conspiracy',
    eraStyle:
      'April 26, 1478 Renaissance Florence in storm rain, Santa Maria del Fiore cathedral striped polychrome white-green-pink Tuscan marble arches, bronze sacristy doors, Palazzo Vecchio stonework, warm altar beeswax candles and incense smoke, authentic 1478 Florentine Renaissance clerical cassocks, steel armor, and liturgical vestments.',
    cover:
      'Storm-darkened 1478 Renaissance Florence showing the rain-slick polychrome marble arches and towering terracotta dome of Santa Maria del Fiore rising on the right, warm golden altar candlelight spilling through heavy half-open bronze sacristy doors onto wet stone steps, moody stormy Florentine sky on the left.',
    openings: [
      'Wide dramatic chiaroscuro view of 1478 Florence under heavy April rain, Brunelleschi’s monumental terracotta cathedral dome and bell tower looming above wet cobbled piazzas lit by faint amber torches along Palazzo Vecchio.',
      'Dramatic candlelit interior of Santa Maria del Fiore’s high altar during High Mass in 1478, soaring green-and-white Tuscan marble piers, drifting incense smoke, warm golden altar candles illuminating an overturned bronze sanctus bell and gleaming steel dagger beside the carved marble choir rail.',
      'Solemn candlelit Florentine Signoria tribunal desk inside Palazzo Vecchio during rain, dark carved walnut table holding blank parchment folios, crimson wax seals, heavy bronze sacristy keys, and flickering beeswax tapers.',
    ],
    verdictBg:
      'Candlelit 1478 Florentine Signoria chancery chamber inside Palazzo Vecchio on a stormy night, heavy Renaissance carved walnut desk with blank vellum scroll, crimson sealing wax, bronze inkwell, goose quill, and rain-streaked pietra serena stone arched window.',
    witnesses: [
      {
        id: 'bagnone',
        desc: 'A 38-year-old Florentine Renaissance chancery priest (Stefano da Bagnone), pale thin austere angular face, intense dark shadowed eyes, clean-shaven, dark hair cut with a subtle clerical tonsure, wearing an authentic 1478 black wool Renaissance priest cassock with narrow white linen collar and dark hooded shoulder cape',
      },
      {
        id: 'montesecco',
        desc: 'A 44-year-old Italian Renaissance papal condottiero mercenary captain (Giovan Battista da Montesecco), rugged sun-weathered face with a faint cheek scar, firm soldierly jaw, short dark graying hair, wearing an authentic 1478 burnished steel Renaissance gorget and partial breastplate over a dark crimson-umber quilted doublet and heavy dark wool cloak',
      },
      {
        id: 'deacon',
        desc: 'A 24-year-old Florentine cathedral sacristy deacon (Deacon Lorenzo), youthful sensitive clean-shaven face, earnest dark brown eyes, tousled dark chestnut hair, wearing an authentic 1478 ivory linen liturgical alb beneath a muted deep-crimson and antique-gold woven Renaissance deacon dalmatic vestment',
      },
    ],
    evidences: [
      {
        id: 'ev-confession',
        desc: 'Close-up chiaroscuro still life on a dark Renaissance walnut table: a heavy folded cream vellum sheet stamped with a glossy crimson Florentine wax seal bearing an abstract floral crest, resting beside a slender dark steel Renaissance stiletto dagger and iron prison key, strictly zero legible letters',
      },
      {
        id: 'ev-bell',
        desc: 'Close-up chiaroscuro still life on a candlelit dark oak choir desk: an ornate cast-bronze Renaissance cathedral Sanctus handbell resting atop an antique parchment liturgy sheet marked only with a single abstract red-ink margin slash (strictly zero readable text or music words)',
      },
      {
        id: 'ev-letter',
        desc: 'Close-up chiaroscuro still life on dark Florentine marble: a rain-spotted folded vellum courier dispatch sealed with an intact crimson archiepiscopal wax seal and red silk cord, beside an open worn leather coin pouch spilling ten gleaming gold Renaissance florin coins, zero text',
      },
    ],
  },
  {
    id: 'princes-in-the-tower',
    eraStyle:
      '1483 Late Medieval / Yorkist London inside the Tower of London during freezing winter sleet, cold damp grey medieval ashlar stonework, arrow-slit windows, iron portcullis gates contrasting starkly with warm orange-gold beeswax candles in wrought-iron holders, authentic 1483 English Plantagenet velvet gowns, chaperon caps, steel brigandine, and physician robes.',
    cover:
      'Freezing sleet-swept 1483 Tower of London medieval grey stone fortress battlements and the arched Garden Tower rising into winter gloom on the right, one warm amber candlelit lancet window glowing high in the dark masonry, wet cobblestones and iron-studded oak door below, brooding winter night negative space on the left.',
    openings: [
      'Wide atmospheric 1483 painting of the Tower of London inner bailey under driving cold winter sleet at dusk, wet grey Norman stone walls, iron portcullis shadows, and warm flickering torchlight reflected on icy flagstones near the Garden Tower archway.',
      'Chilling chiaroscuro view of a narrow winding medieval stone staircase inside the Garden Tower at midnight, cold grey damp masonry lit by a single smoking tallow wall sconce leading up to a heavy iron-studded oak bedchamber door slightly ajar.',
      'Solemn candlelit 1483 English royal commission desk inside a cold grey stone Tower chamber, massive dark oak table holding blank vellum rolls, a ring of heavy wrought-iron fortress keys, red wax seal, and ten flickering beeswax tapers.',
    ],
    verdictBg:
      'Cold grey medieval stone chamber inside the Tower of London during sleet-filled dawn, massive dark oak table warmed by flickering beeswax candles in wrought-iron pricket candlesticks, blank vellum commission scroll, crimson sealing wax, and frost-rimmed leaded lancet window.',
    witnesses: [
      {
        id: 'tyrrell',
        desc: 'A 38-year-old Yorkist English courtier knight (Sir James Tyrrell), sleek sharp aristocratic face, cold composed dark eyes, clean-shaven, dark shoulder-length 1483 pageboy hair beneath an authentic dark velvet late-medieval chaperon cap, dressed in an opulent dark plum-and-black fur-trimmed wool court gown with a heavy antique gold collar chain',
      },
      {
        id: 'brackenbury',
        desc: 'A 47-year-old English fortress commander (Sir Robert Brackenbury, Constable of the Tower), stern weathered soldier face, heavy furrowed brow, iron-gray trimmed beard and short hair, wearing an authentic 1483 dark riveted steel-plate brigandine vest and chainmail gorget over a sombre charcoal-slate wool surcoat and thick leather sword belt',
      },
      {
        id: 'argentine',
        desc: 'A 40-year-old English royal physician and scholar (Dr. John Argentine), slender thoughtful intellectual face, tired compassionate eyes, clean-shaven, wearing an authentic 1483 black velvet medieval academic physician’s coif cap and a dark burgundy-charcoal wool doctoral gown lined with brown fur',
      },
    ],
    evidences: [
      {
        id: 'ev-key',
        desc: 'Close-up chiaroscuro still life on cold grey medieval stone flagstones: a large heavy hand-forged wrought-iron fortress master key coated with pale glistening tallow grease and flecks of reddish stable clay wedged in its iron teeth, dramatic warm candlelight from the side',
      },
      {
        id: 'ev-warrant',
        desc: 'Close-up chiaroscuro still life on a dark oak desk: a rolled cream vellum royal warrant emerging from a dark leather dispatch tube, fastened with a heavy deep-crimson wax signet seal bearing a raised wild boar emblem relief, blank aged vellum with zero legible letters',
      },
      {
        id: 'ev-psalter',
        desc: 'Close-up chiaroscuro still life on dark medieval stone: a small leather-bound 15th-century prayer book lying open with delicate abstract gold-leaf floral corner borders only (strictly zero legible Latin text or words), a fresh dark ink smudge across the blank page beside a fallen goose quill and tiny folded dried-herb paper packet',
      },
    ],
  },
];

function buildManifest() {
  const jobs = [];
  for (const c of PART1_CASES) {
    if (CASE_FILTER && !CASE_FILTER.has(c.id)) continue;

    jobs.push({
      caseId: c.id,
      key: 'cover',
      kind: 'scene',
      aspectRatio: '16:9',
      maxWidth: 960,
      prompt: `${c.cover} ${c.eraStyle} ${SCENE_BASE}`,
    });

    c.openings.forEach((op, idx) => {
      jobs.push({
        caseId: c.id,
        key: `open_${idx}`,
        kind: 'scene',
        aspectRatio: '16:9',
        maxWidth: 960,
        prompt: `${op} ${c.eraStyle} ${SCENE_BASE}`,
      });
    });

    jobs.push({
      caseId: c.id,
      key: 'verdict_bg',
      kind: 'scene',
      aspectRatio: '16:9',
      maxWidth: 960,
      prompt: `${c.verdictBg} ${c.eraStyle} ${SCENE_BASE}`,
    });

    for (const ev of c.evidences) {
      jobs.push({
        caseId: c.id,
        key: ev.id,
        kind: 'evidence',
        aspectRatio: '1:1',
        maxWidth: 640,
        prompt: `${ev.desc} ${c.eraStyle} ${STILL_LIFE_BASE}`,
      });
    }

    for (const w of c.witnesses) {
      jobs.push({
        caseId: c.id,
        key: `${w.id}_calm`,
        kind: 'witness_group',
        witnessId: w.id,
        aspectRatio: '1:1',
        maxWidth: 640,
        calmPrompt: `${w.desc}, calm composed poised expression looking toward the viewer. ${c.eraStyle} ${PORTRAIT_BASE}`,
        eraStyle: c.eraStyle,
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
while quality >= 40:
    im.save(out_path, 'WEBP', quality=quality, method=6)
    sz = os.path.getsize(out_path)
    if sz <= max_bytes:
        print(f"{im.width}x{im.height} q={quality} {sz}")
        sys.exit(0)
    quality -= 6

print(f"{im.width}x{im.height} q={quality} {os.path.getsize(out_path)}")
`;

const PY_WEBP_TO_JPG = `
import sys
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGB')
im.save(sys.argv[2], 'JPEG', quality=92)
`;

function compressToWebp(rawPath, outPath, maxWidth) {
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const res = execFileSync(
    'python3',
    ['-c', PY_ENCODE_WEBP, rawPath, outPath, String(maxWidth), String(MAX_FILE_BYTES)],
    { encoding: 'utf8' }
  ).trim();
  const sz = fs.statSync(outPath).size;
  if (sz < MIN_VALID_BYTES) {
    throw new Error(`Compressed WebP too small (${sz}B): ${outPath}`);
  }
  return res;
}

function ensureRefJpeg(caseId, witnessId, calmWebpPath) {
  const cachedRaw = path.join(RAW_CACHE_DIR, `${caseId}__${witnessId}_calm.jpg`);
  if (fs.existsSync(cachedRaw) && fs.statSync(cachedRaw).size > MIN_VALID_BYTES) {
    return cachedRaw;
  }
  execFileSync('python3', ['-c', PY_WEBP_TO_JPG, calmWebpPath, cachedRaw], { stdio: 'ignore' });
  return cachedRaw;
}

async function generateOne(caseId, key, prompt, aspectRatio, maxWidth, refImagePath = null) {
  const relId = `${caseId}/${key}`;
  const outPath = path.join(PUB_ART_DIR, caseId, `${key}.webp`);
  const rawPath = path.join(RAW_CACHE_DIR, `${caseId}__${key}.jpg`);

  if (ONLY_FILTER && !ONLY_FILTER.has(relId)) {
    return outPath;
  }

  if (!FORCE && fs.existsSync(outPath) && fs.statSync(outPath).size >= MIN_VALID_BYTES && fs.statSync(outPath).size <= MAX_FILE_BYTES) {
    console.log(`[SKIP] ${relId}.webp (${(fs.statSync(outPath).size / 1024).toFixed(1)} KB)`);
    return outPath;
  }

  const parts = [];
  if (refImagePath) {
    const b64 = fs.readFileSync(refImagePath).toString('base64');
    parts.push({ inlineData: { mimeType: 'image/jpeg', data: b64 } });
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
                execFileSync('python3', ['-c', PY_WEBP_TO_JPG, tmpRaw, rawPath], { stdio: 'ignore' });
                fs.unlinkSync(tmpRaw);
                const info = compressToWebp(rawPath, outPath, maxWidth);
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
        execFileSync('python3', ['-c', PY_WEBP_TO_JPG, tmpRaw, rawPath], { stdio: 'ignore' });
        fs.unlinkSync(tmpRaw);
        const info = compressToWebp(rawPath, outPath, maxWidth);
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
  const totalImages = manifest.reduce((sum, j) => sum + (j.kind === 'witness_group' ? 4 : 1), 0);
  console.log(
    `=== Decameron Part 1 Oil Art Pipeline (${PART1_CASES.length} cases, ${totalImages} target WebPs, concurrency=${CONCURRENCY}) ===`
  );

  if (DRY_RUN) {
    for (const j of manifest) {
      if (j.kind === 'witness_group') {
        for (const mood of ['calm', 'defensive', 'nervous', 'broken']) {
          console.log(`- public/art/${j.caseId}/${j.witnessId}_${mood}.webp (1:1 <=${j.maxWidth}px)`);
        }
      } else {
        console.log(`- public/art/${j.caseId}/${j.key}.webp (${j.aspectRatio} <=${j.maxWidth}px)`);
      }
    }
    return;
  }

  const tasks = manifest.map((job) => async () => {
    if (job.kind === 'witness_group') {
      const calmKey = `${job.witnessId}_calm`;
      const calmId = `${job.caseId}/${calmKey}`;
      const derivedMoods = Object.entries(MOOD_EDITS).filter(
        ([mood]) => !ONLY_FILTER || ONLY_FILTER.has(`${job.caseId}/${job.witnessId}_${mood}`)
      );
      if (ONLY_FILTER && !ONLY_FILTER.has(calmId) && derivedMoods.length === 0) {
        return;
      }
      const calmWebp = await generateOne(
        job.caseId,
        calmKey,
        job.calmPrompt,
        job.aspectRatio,
        job.maxWidth,
        null
      );
      if (derivedMoods.length === 0) return;
      const refJpg = ensureRefJpeg(job.caseId, job.witnessId, calmWebp);
      for (const [mood, editPrompt] of derivedMoods) {
        await generateOne(
          job.caseId,
          `${job.witnessId}_${mood}`,
          `${editPrompt} ${job.eraStyle} ${PORTRAIT_BASE}`,
          job.aspectRatio,
          job.maxWidth,
          refJpg
        );
      }
    } else {
      await generateOne(job.caseId, job.key, job.prompt, job.aspectRatio, job.maxWidth, null);
    }
  });

  const failures = await runPool(tasks, CONCURRENCY);
  if (failures.length > 0) {
    console.error(`\nCompleted with ${failures.length} failure(s):`);
    for (const f of failures) console.error('  -', f);
    process.exit(1);
  }
  console.log('\nALL PART 1 OIL ART ASSETS GENERATED & VERIFIED!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
