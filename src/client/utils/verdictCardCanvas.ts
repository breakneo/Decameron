import type {
  ChronicleCarrierId,
  VerdictChoiceKind,
  WovenChronicle,
} from '../../shared/chronicleWeave';

export const VERDICT_CARD_WIDTH = 1080;
export const VERDICT_CARD_HEIGHT = 1920;

const SERIF_STACK =
  "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, 'Times New Roman', serif";
const SANS_STACK = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";

interface CarrierPalette {
  outerBgTop: string;
  outerBgBot: string;
  sheetTop: string;
  sheetMid: string;
  sheetBot: string;
  borderOuter: string;
  borderInner: string;
  inkPrimary: string;
  inkSecondary: string;
  inkMuted: string;
  accent: string;
  accentSoft: string;
  ruleColor: string;
}

const CARRIER_PALETTES: Record<ChronicleCarrierId, CarrierPalette> = {
  'roman-papyrus': {
    outerBgTop: '#1c140d',
    outerBgBot: '#0f0a06',
    sheetTop: '#ebd5a8',
    sheetMid: '#e1c48d',
    sheetBot: '#d3b072',
    borderOuter: '#7a4522',
    borderInner: 'rgba(122, 69, 34, 0.45)',
    inkPrimary: '#24150a',
    inkSecondary: '#462c17',
    inkMuted: '#6a4a2c',
    accent: '#8f241c',
    accentSoft: 'rgba(143, 36, 28, 0.14)',
    ruleColor: 'rgba(122, 69, 34, 0.24)',
  },
  'medieval-vellum': {
    outerBgTop: '#16110e',
    outerBgBot: '#0b0806',
    sheetTop: '#f5eedc',
    sheetMid: '#ece1c8',
    sheetBot: '#e1d2b1',
    borderOuter: '#8c6b2a',
    borderInner: 'rgba(143, 30, 26, 0.48)',
    inkPrimary: '#1f1711',
    inkSecondary: '#3f3023',
    inkMuted: '#665340',
    accent: '#981f1e',
    accentSoft: 'rgba(152, 31, 30, 0.12)',
    ruleColor: 'rgba(140, 107, 42, 0.28)',
  },
  'renaissance-folio': {
    outerBgTop: '#171310',
    outerBgBot: '#0c0907',
    sheetTop: '#f4efe3',
    sheetMid: '#eae2d0',
    sheetBot: '#ded3bc',
    borderOuter: '#352b23',
    borderInner: 'rgba(130, 96, 44, 0.42)',
    inkPrimary: '#1a1512',
    inkSecondary: '#3a3028',
    inkMuted: '#5f5144',
    accent: '#8c221d',
    accentSoft: 'rgba(140, 34, 29, 0.11)',
    ruleColor: 'rgba(53, 43, 35, 0.22)',
  },
  'enlightenment-dossier': {
    outerBgTop: '#121317',
    outerBgBot: '#08090c',
    sheetTop: '#eee7d6',
    sheetMid: '#e4dac4',
    sheetBot: '#d6c8ad',
    borderOuter: '#4a3d31',
    borderInner: 'rgba(150, 36, 30, 0.46)',
    inkPrimary: '#1b1815',
    inkSecondary: '#3d362f',
    inkMuted: '#62584c',
    accent: '#94211c',
    accentSoft: 'rgba(148, 33, 28, 0.13)',
    ruleColor: 'rgba(148, 33, 28, 0.22)',
  },
};

const KIND_STANCE_COLOR: Record<VerdictChoiceKind, { text: string; bg: string; border: string }> = {
  truth: {
    text: '#1f5a4a',
    bg: 'rgba(31, 90, 74, 0.12)',
    border: 'rgba(31, 90, 74, 0.42)',
  },
  official: {
    text: '#7a5418',
    bg: 'rgba(122, 84, 24, 0.12)',
    border: 'rgba(122, 84, 24, 0.42)',
  },
  scapegoat: {
    text: '#8f1f1b',
    bg: 'rgba(143, 31, 27, 0.13)',
    border: 'rgba(143, 31, 27, 0.45)',
  },
  doubt: {
    text: '#52493f',
    bg: 'rgba(82, 73, 63, 0.11)',
    border: 'rgba(82, 73, 63, 0.36)',
  },
};

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

/** Pure word-wrapping utility for English prose with max-line truncation ellipsis */
export function wrapEnglishLines(
  measureWidth: (text: string) => number,
  text: string,
  maxWidth: number,
  maxLines?: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (measureWidth(candidate) <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);

  if (maxLines && lines.length > maxLines) {
    const clipped = lines.slice(0, maxLines);
    let last = clipped[maxLines - 1];
    while (last.length > 6 && measureWidth(`${last}…`) > maxWidth) {
      const idx = last.lastIndexOf(' ');
      last = idx > 4 ? last.slice(0, idx) : last.slice(0, -1);
    }
    clipped[maxLines - 1] = `${last.replace(/[.,;:\s]+$/, '')}…`;
    return clipped;
  }
  return lines;
}

function drawCarrierTexture(
  ctx: CanvasRenderingContext2D,
  carrierId: ChronicleCarrierId,
  palette: CarrierPalette,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, palette.sheetTop);
  grad.addColorStop(0.55, palette.sheetMid);
  grad.addColorStop(1, palette.sheetBot);
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);

  // Warm parchment center luminosity & aged edges
  const glow = ctx.createRadialGradient(
    x + w * 0.48,
    y + h * 0.25,
    40,
    x + w * 0.5,
    y + h * 0.45,
    w * 0.85
  );
  glow.addColorStop(0, 'rgba(255, 250, 236, 0.36)');
  glow.addColorStop(1, 'rgba(72, 46, 20, 0.14)');
  ctx.fillStyle = glow;
  ctx.fillRect(x, y, w, h);

  ctx.save();
  if (carrierId === 'roman-papyrus') {
    // Cross-hatched reed fibers
    ctx.strokeStyle = 'rgba(116, 72, 30, 0.08)';
    ctx.lineWidth = 1;
    for (let gy = y + 18; gy < y + h; gy += 14) {
      ctx.beginPath();
      ctx.moveTo(x, gy);
      ctx.lineTo(x + w, gy);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(116, 72, 30, 0.055)';
    for (let gx = x + 22; gx < x + w; gx += 26) {
      ctx.beginPath();
      ctx.moveTo(gx, y);
      ctx.lineTo(gx, y + h);
      ctx.stroke();
    }
    // Roman top and bottom scroll rods
    const rodGradTop = ctx.createLinearGradient(0, y, 0, y + 18);
    rodGradTop.addColorStop(0, '#5a3316');
    rodGradTop.addColorStop(0.5, '#8c5a2e');
    rodGradTop.addColorStop(1, '#48270f');
    ctx.fillStyle = rodGradTop;
    ctx.fillRect(x, y, w, 16);
    ctx.fillRect(x, y + h - 16, w, 16);
  } else if (carrierId === 'medieval-vellum') {
    // Monastic double margin rule & corner gold medallions
    ctx.strokeStyle = 'rgba(140, 107, 42, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x + 26, y + 26, w - 52, h - 52);
    ctx.strokeStyle = 'rgba(152, 31, 30, 0.26)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 36, y + 36, w - 72, h - 72);

    const corners: Array<[number, number]> = [
      [x + 36, y + 36],
      [x + w - 36, y + 36],
      [x + 36, y + h - 36],
      [x + w - 36, y + h - 36],
    ];
    for (const [cx, cy] of corners) {
      ctx.fillStyle = '#9e7628';
      ctx.beginPath();
      ctx.arc(cx, cy, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#981f1e';
      ctx.beginPath();
      ctx.arc(cx, cy, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (carrierId === 'renaissance-folio') {
    // Laid rag paper chain lines + Venetian woodcut double rule
    ctx.strokeStyle = 'rgba(82, 66, 48, 0.06)';
    ctx.lineWidth = 1;
    for (let gy = y + 24; gy < y + h; gy += 18) {
      ctx.beginPath();
      ctx.moveTo(x + 20, gy);
      ctx.lineTo(x + w - 20, gy);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(42, 34, 28, 0.65)';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x + 28, y + 28, w - 56, h - 56);
    ctx.strokeStyle = 'rgba(42, 34, 28, 0.28)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 36, y + 36, w - 72, h - 72);
  } else {
    // Enlightenment Bastille Secret Dossier: vertical red ledger margin & docket lines
    ctx.strokeStyle = 'rgba(148, 33, 28, 0.34)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 64, y + 24);
    ctx.lineTo(x + 64, y + h - 24);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(148, 33, 28, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + 70, y + 24);
    ctx.lineTo(x + 70, y + h - 24);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(66, 56, 46, 0.08)';
    for (let gy = y + 96; gy < y + h - 40; gy += 46) {
      ctx.beginPath();
      ctx.moveTo(x + 24, gy);
      ctx.lineTo(x + w - 24, gy);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(74, 61, 49, 0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 24, y + 24, w - 48, h - 48);
  }
  ctx.restore();
}

function drawCrimsonWaxSeal(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  gradeCode: string,
  sealTitle: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((-7 * Math.PI) / 180);

  // Scalloped melted wax outer contour
  ctx.beginPath();
  const lobes = 24;
  for (let i = 0; i <= lobes; i++) {
    const angle = (i / lobes) * Math.PI * 2;
    const jitter = radius + Math.sin(i * 3.1) * 4.5 + Math.cos(i * 5.3) * 2.5;
    const px = Math.cos(angle) * jitter;
    const py = Math.sin(angle) * jitter;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();

  const waxGrad = ctx.createRadialGradient(-radius * 0.25, -radius * 0.25, 8, 0, 0, radius + 6);
  waxGrad.addColorStop(0, '#c63b31');
  waxGrad.addColorStop(0.65, '#8c1c18');
  waxGrad.addColorStop(1, '#580e0c');
  ctx.fillStyle = waxGrad;
  ctx.shadowColor = 'rgba(20, 8, 6, 0.45)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 6;
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(246, 212, 146, 0.42)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, radius - 11, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 226, 178, 0.28)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, 0, radius - 18, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#fae5b8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `900 44px ${SERIF_STACK}`;
  ctx.fillText(gradeCode, 0, -10);

  ctx.font = `700 12px ${SERIF_STACK}`;
  ctx.fillStyle = 'rgba(252, 232, 192, 0.92)';
  ctx.fillText(sealTitle.slice(0, 14), 0, 26);

  ctx.restore();
}

/**
 * Renders a 100% offline 9:16 (1080x1920) Western parchment verdict card onto HTML5 Canvas.
 * Uses zero external network assets or fonts to guarantee CSP compliance and clean PNG export.
 */
export function renderVerdictCardCanvas(doc: WovenChronicle): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = VERDICT_CARD_WIDTH;
  canvas.height = VERDICT_CARD_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context is unavailable');
  }

  const palette = CARRIER_PALETTES[doc.carrier.id];

  // Outer dark archival table frame
  const bgGrad = ctx.createLinearGradient(0, 0, 0, VERDICT_CARD_HEIGHT);
  bgGrad.addColorStop(0, palette.outerBgTop);
  bgGrad.addColorStop(1, palette.outerBgBot);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, VERDICT_CARD_WIDTH, VERDICT_CARD_HEIGHT);

  // Subtle top brand bar on outer table
  ctx.fillStyle = '#d8b062';
  ctx.font = `700 22px ${SERIF_STACK}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('DECAMERON  ·  DAILY HISTORICAL TRIALS', VERDICT_CARD_WIDTH / 2, 46);

  // Inner parchment sheet
  const sx = 46;
  const sy = 84;
  const sw = VERDICT_CARD_WIDTH - 92;
  const sh = VERDICT_CARD_HEIGHT - 168;

  ctx.save();
  drawRoundedRect(ctx, sx, sy, sw, sh, 16);
  ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 12;
  ctx.fillStyle = palette.sheetMid;
  ctx.fill();
  ctx.clip();
  ctx.shadowColor = 'transparent';

  drawCarrierTexture(ctx, doc.carrier.id, palette, sx, sy, sw, sh);
  ctx.restore();

  // Outer crisp border stroke around parchment
  drawRoundedRect(ctx, sx, sy, sw, sh, 16);
  ctx.strokeStyle = palette.borderOuter;
  ctx.lineWidth = 3;
  ctx.stroke();

  const contentLeft = doc.carrier.id === 'enlightenment-dossier' ? sx + 96 : sx + 68;
  const contentRight = sx + sw - 68;
  const contentWidth = contentRight - contentLeft;
  const centerX = contentLeft + contentWidth / 2;

  let y = sy + 64;

  // Rubric folio line & archival code
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.font = `700 18px ${SERIF_STACK}`;
  ctx.fillStyle = palette.accent;
  ctx.fillText(doc.folioLabel, contentLeft, y);

  ctx.textAlign = 'right';
  ctx.font = `600 16px ${SANS_STACK}`;
  ctx.fillStyle = palette.inkMuted;
  ctx.fillText(doc.archivalCode, contentRight, y + 2);
  y += 32;

  // Dateline & carrier badge
  ctx.textAlign = 'left';
  ctx.font = `italic 20px ${SERIF_STACK}`;
  ctx.fillStyle = palette.inkSecondary;
  ctx.fillText(doc.dateline, contentLeft, y);
  y += 38;

  // Ornamental divider rule
  ctx.fillStyle = palette.ruleColor;
  ctx.fillRect(contentLeft, y, contentWidth, 2);
  y += 26;

  // Case Title (wrapped up to 2 lines)
  ctx.textAlign = 'center';
  ctx.font = `900 44px ${SERIF_STACK}`;
  ctx.fillStyle = palette.inkPrimary;
  const titleLines = wrapEnglishLines(
    (t) => ctx.measureText(t).width,
    doc.caseTitle,
    contentWidth - 16,
    2
  );
  for (const line of titleLines) {
    ctx.fillText(line, centerX, y);
    y += 52;
  }

  // Office & Rubric Motto
  ctx.font = `italic 21px ${SERIF_STACK}`;
  ctx.fillStyle = palette.inkMuted;
  ctx.fillText(`${doc.officeTitle}  ·  “${doc.rubricMotto}”`, centerX, y + 4);
  y += 46;

  // Verdict Banner Pill
  const bannerH = 86;
  drawRoundedRect(ctx, contentLeft, y, contentWidth, bannerH, 10);
  ctx.fillStyle = palette.accentSoft;
  ctx.fill();
  ctx.strokeStyle = palette.accent;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.font = `700 18px ${SANS_STACK}`;
  ctx.fillStyle = palette.accent;
  ctx.fillText(doc.grade.toUpperCase(), centerX, y + 16);

  ctx.font = `800 30px ${SERIF_STACK}`;
  ctx.fillStyle = palette.inkPrimary;
  const endingTitleLine = wrapEnglishLines(
    (t) => ctx.measureText(t).width,
    doc.endingTitle,
    contentWidth - 36,
    1
  )[0];
  ctx.fillText(endingTitleLine ?? doc.endingTitle, centerX, y + 44);
  y += bannerH + 30;

  // Four Woven Chronicle Articles
  for (const article of doc.articles) {
    const stanceStyle = KIND_STANCE_COLOR[article.kind];

    // Article header row: Roman numeral + Articulus + stance pill
    ctx.textAlign = 'left';
    ctx.font = `700 21px ${SERIF_STACK}`;
    ctx.fillStyle = palette.accent;
    ctx.fillText(`${article.articleHeader}`, contentLeft, y);

    ctx.font = `700 15px ${SANS_STACK}`;
    const pillText = article.stanceBadge.toUpperCase();
    const pillW = ctx.measureText(pillText).width + 22;
    const pillX = contentRight - pillW;
    drawRoundedRect(ctx, pillX, y - 2, pillW, 28, 14);
    ctx.fillStyle = stanceStyle.bg;
    ctx.fill();
    ctx.strokeStyle = stanceStyle.border;
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = stanceStyle.text;
    ctx.fillText(pillText, pillX + pillW / 2, y + 5);
    y += 34;

    // Article woven prose snippet (up to 4 lines, crisp spacing)
    ctx.textAlign = 'left';
    ctx.font = `400 24px ${SERIF_STACK}`;
    ctx.fillStyle = palette.inkPrimary;
    const bodyLines = wrapEnglishLines(
      (t) => ctx.measureText(t).width,
      article.cardSnippet,
      contentWidth,
      4
    );
    for (const line of bodyLines) {
      ctx.fillText(line, contentLeft, y);
      y += 33;
    }

    y += 14;
    ctx.fillStyle = palette.ruleColor;
    ctx.fillRect(contentLeft, y, contentWidth, 1);
    y += 20;
  }

  // Colophon section near bottom above seal footer
  const footerTop = sy + sh - 240;
  const colophonY = Math.min(y + 8, footerTop - 160);

  ctx.textAlign = 'left';
  ctx.font = `700 16px ${SANS_STACK}`;
  ctx.fillStyle = palette.accent;
  ctx.fillText('COLOPHON OF THE VIGIL', contentLeft, colophonY);

  ctx.font = `italic 23px ${SERIF_STACK}`;
  ctx.fillStyle = palette.inkSecondary;
  const colophonLines = wrapEnglishLines(
    (t) => ctx.measureText(t).width,
    doc.colophon,
    contentWidth - 196,
    4
  );
  let cy = colophonY + 28;
  for (const line of colophonLines) {
    ctx.fillText(line, contentLeft, cy);
    cy += 31;
  }

  // Crimson Wax Seal on lower right
  drawCrimsonWaxSeal(
    ctx,
    contentRight - 84,
    footerTop + 42,
    74,
    doc.gradeCode,
    doc.sealTitle
  );

  // Metrics & Signature Footer on lower left
  ctx.fillStyle = palette.ruleColor;
  ctx.fillRect(contentLeft, footerTop + 26, contentWidth - 190, 2);

  ctx.textAlign = 'left';
  ctx.font = `700 21px ${SERIF_STACK}`;
  ctx.fillStyle = palette.inkPrimary;
  ctx.fillText(
    `Truths ${doc.truthCount}/${doc.totalFacts}  ·  Contradictions ${doc.rulesCleared}/${doc.totalRules} (${doc.coveragePct}%)`,
    contentLeft,
    footerTop + 46
  );

  ctx.font = `600 19px ${SANS_STACK}`;
  ctx.fillStyle = palette.inkSecondary;
  ctx.fillText(
    `Tapers Remaining: ${doc.candlesLeft}/${doc.maxCandles}  ·  ${doc.carrier.name}`,
    contentLeft,
    footerTop + 82
  );

  ctx.font = `italic 18px ${SERIF_STACK}`;
  ctx.fillStyle = palette.inkMuted;
  ctx.fillText(`Subscribed in ${doc.courtChamber}`, contentLeft, footerTop + 118);

  // Bottom outer dark strip brand footer
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `600 20px ${SERIF_STACK}`;
  ctx.fillStyle = 'rgba(244, 236, 216, 0.72)';
  ctx.fillText(
    'r/DecameronDaily  ·  Sealed Before Dawn  ·  100% Offline Archival Print',
    VERDICT_CARD_WIDTH / 2,
    VERDICT_CARD_HEIGHT - 42
  );

  return canvas;
}

export function renderVerdictCardDataUrl(doc: WovenChronicle): string {
  const canvas = renderVerdictCardCanvas(doc);
  return canvas.toDataURL('image/png');
}

export interface VerdictCardExportResult {
  ok: boolean;
  dataUrl: string;
  filename: string;
  downloaded: boolean;
}

/**
 * Generates an offline PNG verdict card and triggers browser download.
 * Always returns the dataUrl so embedded iframes can offer an inline preview fallback.
 */
export function downloadVerdictCardPng(doc: WovenChronicle): VerdictCardExportResult {
  const filename = `decameron-${doc.caseId}-${doc.endingId}-rank-${doc.gradeCode.toLowerCase()}.png`;
  const dataUrl = renderVerdictCardDataUrl(doc);
  let downloaded = false;

  try {
    if (typeof document !== 'undefined') {
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = filename;
      link.rel = 'noopener';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      downloaded = true;
    }
  } catch {
    downloaded = false;
  }

  return {
    ok: true,
    dataUrl,
    filename,
    downloaded,
  };
}
