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

export interface VerdictCardRenderOptions {
  /** Same-origin local asset path (e.g. /art/ides-of-march/verdict_bg.webp) */
  artworkUrl?: string;
  /** Preloaded image element drawn inside the top gilded painting plate */
  artworkImage?: CanvasImageSource | null;
  streak?: number;
  flair?: string;
  nightNumber?: number;
  subredditName?: string;
}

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
  ultramarine: string;
  gilt: string;
  accentSoft: string;
  ruleColor: string;
}

const CARRIER_PALETTES: Record<ChronicleCarrierId, CarrierPalette> = {
  'roman-papyrus': {
    outerBgTop: '#241a15',
    outerBgBot: '#140e0a',
    sheetTop: '#f0ddb5',
    sheetMid: '#e6cb96',
    sheetBot: '#d9b87a',
    borderOuter: '#8d5d24',
    borderInner: 'rgba(184, 138, 56, 0.56)',
    inkPrimary: '#231a14',
    inkSecondary: '#473322',
    inkMuted: '#6a5036',
    accent: '#8e1f22',
    ultramarine: '#1f3a5f',
    gilt: '#b88a38',
    accentSoft: 'rgba(142, 31, 34, 0.12)',
    ruleColor: 'rgba(141, 93, 36, 0.28)',
  },
  'medieval-vellum': {
    outerBgTop: '#241a15',
    outerBgBot: '#130d0a',
    sheetTop: '#f7f0de',
    sheetMid: '#f0e4ca',
    sheetBot: '#e5d5b4',
    borderOuter: '#9b742c',
    borderInner: 'rgba(142, 31, 34, 0.44)',
    inkPrimary: '#231a14',
    inkSecondary: '#453528',
    inkMuted: '#6a5745',
    accent: '#8e1f22',
    ultramarine: '#1f3a5f',
    gilt: '#b88a38',
    accentSoft: 'rgba(142, 31, 34, 0.11)',
    ruleColor: 'rgba(155, 116, 44, 0.3)',
  },
  'renaissance-folio': {
    outerBgTop: '#241a15',
    outerBgBot: '#140e0b',
    sheetTop: '#f6f0e2',
    sheetMid: '#ede4d0',
    sheetBot: '#e2d6bc',
    borderOuter: '#3c3026',
    borderInner: 'rgba(184, 138, 56, 0.52)',
    inkPrimary: '#231a14',
    inkSecondary: '#43372e',
    inkMuted: '#67584b',
    accent: '#8e1f22',
    ultramarine: '#1f3a5f',
    gilt: '#b88a38',
    accentSoft: 'rgba(142, 31, 34, 0.11)',
    ruleColor: 'rgba(60, 48, 38, 0.24)',
  },
  'enlightenment-dossier': {
    outerBgTop: '#1f1814',
    outerBgBot: '#110d0a',
    sheetTop: '#f3ebd8',
    sheetMid: '#e8dec6',
    sheetBot: '#dbceb0',
    borderOuter: '#4c3e32',
    borderInner: 'rgba(142, 31, 34, 0.44)',
    inkPrimary: '#231a14',
    inkSecondary: '#443b33',
    inkMuted: '#695e52',
    accent: '#8e1f22',
    ultramarine: '#1f3a5f',
    gilt: '#b88a38',
    accentSoft: 'rgba(142, 31, 34, 0.12)',
    ruleColor: 'rgba(142, 31, 34, 0.24)',
  },
};

const KIND_STANCE_COLOR: Record<VerdictChoiceKind, { text: string; bg: string; border: string }> = {
  truth: {
    text: '#195443',
    bg: 'rgba(25, 84, 67, 0.12)',
    border: 'rgba(25, 84, 67, 0.42)',
  },
  official: {
    text: '#7a5216',
    bg: 'rgba(122, 82, 22, 0.12)',
    border: 'rgba(122, 82, 22, 0.42)',
  },
  scapegoat: {
    text: '#8e1f22',
    bg: 'rgba(142, 31, 34, 0.13)',
    border: 'rgba(142, 31, 34, 0.45)',
  },
  doubt: {
    text: '#52493f',
    bg: 'rgba(82, 73, 63, 0.11)',
    border: 'rgba(82, 73, 63, 0.36)',
  },
};

/** Strictly permits only same-origin relative local assets (blocks all external network URLs). */
export function isSameOriginLocalAsset(url?: string): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  return trimmed.startsWith('/') && !trimmed.startsWith('//') && !trimmed.includes('://');
}

/** Loads a same-origin local image for offline canvas composition; resolves null on any error. */
export function loadSameOriginArtwork(
  url?: string,
  timeoutMs = 2500
): Promise<HTMLImageElement | null> {
  if (!isSameOriginLocalAsset(url) || typeof Image === 'undefined') {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    const img = new Image();
    let settled = false;
    const finish = (result: HTMLImageElement | null) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(result);
    };
    const timer = setTimeout(() => finish(null), timeoutMs);
    img.onload = () => finish(img.naturalWidth > 0 ? img : null);
    img.onerror = () => finish(null);
    img.src = url!;
  });
}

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

  const glow = ctx.createRadialGradient(
    x + w * 0.48,
    y + h * 0.3,
    40,
    x + w * 0.5,
    y + h * 0.45,
    w * 0.85
  );
  glow.addColorStop(0, 'rgba(255, 250, 236, 0.38)');
  glow.addColorStop(1, 'rgba(72, 46, 20, 0.14)');
  ctx.fillStyle = glow;
  ctx.fillRect(x, y, w, h);

  ctx.save();
  if (carrierId === 'roman-papyrus') {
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
    const rodGrad = ctx.createLinearGradient(0, y, 0, y + 16);
    rodGrad.addColorStop(0, '#5a3316');
    rodGrad.addColorStop(0.5, '#8c5a2e');
    rodGrad.addColorStop(1, '#48270f');
    ctx.fillStyle = rodGrad;
    ctx.fillRect(x, y, w, 14);
    ctx.fillRect(x, y + h - 14, w, 14);
  } else if (carrierId === 'medieval-vellum') {
    ctx.strokeStyle = 'rgba(184, 138, 56, 0.28)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x + 22, y + 22, w - 44, h - 44);
    ctx.strokeStyle = 'rgba(142, 31, 34, 0.24)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 30, y + 30, w - 60, h - 60);
    const corners: Array<[number, number]> = [
      [x + 30, y + 30],
      [x + w - 30, y + 30],
      [x + 30, y + h - 30],
      [x + w - 30, y + h - 30],
    ];
    for (const [cx, cy] of corners) {
      ctx.fillStyle = '#b88a38';
      ctx.beginPath();
      ctx.arc(cx, cy, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8e1f22';
      ctx.beginPath();
      ctx.arc(cx, cy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (carrierId === 'renaissance-folio') {
    ctx.strokeStyle = 'rgba(82, 66, 48, 0.06)';
    ctx.lineWidth = 1;
    for (let gy = y + 24; gy < y + h; gy += 18) {
      ctx.beginPath();
      ctx.moveTo(x + 20, gy);
      ctx.lineTo(x + w - 20, gy);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(42, 34, 28, 0.58)';
    ctx.lineWidth = 2.2;
    ctx.strokeRect(x + 24, y + 24, w - 48, h - 48);
    ctx.strokeStyle = 'rgba(184, 138, 56, 0.42)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 32, y + 32, w - 64, h - 64);
  } else {
    ctx.strokeStyle = 'rgba(142, 31, 34, 0.34)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 56, y + 22);
    ctx.lineTo(x + 56, y + h - 22);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(142, 31, 34, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + 62, y + 22);
    ctx.lineTo(x + 62, y + h - 22);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(66, 56, 46, 0.07)';
    for (let gy = y + 96; gy < y + h - 40; gy += 44) {
      ctx.beginPath();
      ctx.moveTo(x + 22, gy);
      ctx.lineTo(x + w - 22, gy);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(74, 61, 49, 0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 22, y + 22, w - 44, h - 44);
  }
  ctx.restore();
}

function drawHeroArtPlate(
  ctx: CanvasRenderingContext2D,
  doc: WovenChronicle,
  palette: CarrierPalette,
  x: number,
  y: number,
  w: number,
  h: number,
  artworkImage?: CanvasImageSource | null
) {
  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, 10);
  ctx.clip();

  // Base illuminated ultramarine-walnut plate backdrop
  const plateBg = ctx.createLinearGradient(x, y, x + w, y + h);
  plateBg.addColorStop(0, '#162844');
  plateBg.addColorStop(0.52, '#221915');
  plateBg.addColorStop(1, '#140d0a');
  ctx.fillStyle = plateBg;
  ctx.fillRect(x, y, w, h);

  let drewArtwork = false;
  if (artworkImage && typeof HTMLImageElement !== 'undefined' && artworkImage instanceof HTMLImageElement) {
    const iw = artworkImage.naturalWidth || artworkImage.width;
    const ih = artworkImage.naturalHeight || artworkImage.height;
    if (iw > 0 && ih > 0) {
      const scale = Math.max(w / iw, h / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = x + (w - dw) / 2;
      const dy = y + (h - dh) * 0.35;
      ctx.drawImage(artworkImage, dx, dy, dw, dh);
      drewArtwork = true;
    }
  }

  if (!drewArtwork) {
    // Graceful geometric gilded illumination fallback when artwork is unavailable
    const cx = x + w / 2;
    const cy = y + h * 0.44;
    const radial = ctx.createRadialGradient(cx, cy, 12, cx, cy, w * 0.55);
    radial.addColorStop(0, 'rgba(217, 176, 96, 0.32)');
    radial.addColorStop(0.55, 'rgba(31, 58, 95, 0.25)');
    radial.addColorStop(1, 'rgba(20, 14, 10, 0.05)');
    ctx.fillStyle = radial;
    ctx.fillRect(x, y, w, h);

    ctx.strokeStyle = 'rgba(217, 176, 96, 0.42)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(cx, cy, 86, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(217, 176, 96, 0.24)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, 118, 0, Math.PI * 2);
    ctx.stroke();

    // Ten-pointed starburst ornament
    ctx.fillStyle = 'rgba(217, 176, 96, 0.22)';
    ctx.beginPath();
    for (let i = 0; i < 20; i++) {
      const ang = (i * Math.PI) / 10 - Math.PI / 2;
      const rad = i % 2 === 0 ? 74 : 30;
      const px = cx + Math.cos(ang) * rad;
      const py = cy + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }

  // Soft candlelit vignette so case title and folio rubric read crisply
  const shade = ctx.createLinearGradient(x, y, x, y + h);
  shade.addColorStop(0, 'rgba(18, 12, 9, 0.36)');
  shade.addColorStop(0.45, 'rgba(18, 12, 9, 0.22)');
  shade.addColorStop(0.74, 'rgba(18, 12, 9, 0.78)');
  shade.addColorStop(1, 'rgba(16, 11, 8, 0.94)');
  ctx.fillStyle = shade;
  ctx.fillRect(x, y, w, h);

  // Top-left folio rubric pill & top-right archival code
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.font = `700 16px ${SANS_STACK}`;
  ctx.fillStyle = '#f2d38b';
  ctx.fillText(doc.folioLabel.toUpperCase(), x + 22, y + 18);

  ctx.textAlign = 'right';
  ctx.font = `600 15px ${SANS_STACK}`;
  ctx.fillStyle = 'rgba(245, 236, 215, 0.8)';
  ctx.fillText(doc.archivalCode, x + w - 22, y + 19);

  // Bottom title overlay inside gilded oil plate
  ctx.textAlign = 'left';
  ctx.font = `900 38px ${SERIF_STACK}`;
  ctx.fillStyle = '#fcf5e6';
  const titleLines = wrapEnglishLines((t) => ctx.measureText(t).width, doc.caseTitle, w - 44, 2);
  let ty = titleLines.length > 1 ? y + h - 122 : y + h - 84;
  for (const line of titleLines) {
    ctx.fillText(line, x + 22, ty);
    ty += 42;
  }

  ctx.font = `italic 19px ${SERIF_STACK}`;
  ctx.fillStyle = '#ebd4a2';
  ctx.fillText(`${doc.dateline}  ·  ${doc.officeTitle}`, x + 22, y + h - 34);

  ctx.restore();

  // Burnished gilt double frame around illustration plate
  drawRoundedRect(ctx, x, y, w, h, 10);
  ctx.strokeStyle = palette.gilt;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  drawRoundedRect(ctx, x + 5, y + 5, w - 10, h - 10, 7);
  ctx.strokeStyle = 'rgba(245, 220, 155, 0.42)';
  ctx.lineWidth = 1;
  ctx.stroke();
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
  waxGrad.addColorStop(0, '#c63538');
  waxGrad.addColorStop(0.62, '#8e1f22');
  waxGrad.addColorStop(1, '#520e10');
  ctx.fillStyle = waxGrad;
  ctx.shadowColor = 'rgba(20, 8, 6, 0.45)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 6;
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(246, 212, 146, 0.52)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, radius - 11, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 226, 178, 0.3)';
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
  ctx.fillStyle = 'rgba(252, 232, 192, 0.94)';
  ctx.fillText(sealTitle.slice(0, 14), 0, 26);

  ctx.restore();
}

function drawArchivalJudgmentCartouche(
  ctx: CanvasRenderingContext2D,
  doc: WovenChronicle,
  palette: CarrierPalette,
  x: number,
  topY: number,
  bottomLimitY: number,
  w: number
) {
  const availH = bottomLimitY - topY;
  if (availH < 96) return;

  ctx.save();
  const padX = 34;
  const textMaxW = w - padX * 2;
  const compact = availH < 215;
  const fontSize = compact ? 18 : 22;
  const lineH = compact ? 25 : 32;

  ctx.font = `italic ${fontSize}px ${SERIF_STACK}`;
  const colophonLines = wrapEnglishLines(
    (t) => ctx.measureText(t).width,
    doc.colophon,
    textMaxW
  );

  const headerH = compact ? 32 : 42;
  const footerH = compact ? 26 : 36;
  const bodyH = colophonLines.length * lineH;
  const desiredH = headerH + bodyH + footerH + (compact ? 22 : 34);
  const boxH = Math.min(availH - 8, Math.max(compact ? 112 : 168, desiredH));
  const boxY = topY + Math.round((availH - boxH) / 2);

  // Subtle tinted parchment cartouche with double gilt-ultramarine border
  drawRoundedRect(ctx, x, boxY, w, boxH, 10);
  ctx.fillStyle = 'rgba(255, 250, 238, 0.56)';
  ctx.fill();
  ctx.strokeStyle = palette.borderInner;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  drawRoundedRect(ctx, x + 6, boxY + 6, w - 12, boxH - 12, 7);
  ctx.strokeStyle = palette.ruleColor;
  ctx.lineWidth = 1;
  ctx.stroke();

  const cx = x + w / 2;
  const ruleY = boxY + (compact ? 24 : 30);

  // Ornamental gilt fleuron header rule
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${compact ? 12 : 14}px ${SANS_STACK}`;
  const kicker = 'ARCHIVAL JUDGMENT NOTE';
  const kickerW = ctx.measureText(kicker).width;
  const lineGap = kickerW / 2 + 22;

  ctx.strokeStyle = palette.gilt;
  ctx.lineWidth = 1.2;
  if (cx - lineGap > x + padX) {
    ctx.beginPath();
    ctx.moveTo(x + padX, ruleY);
    ctx.lineTo(cx - lineGap, ruleY);
    ctx.moveTo(cx + lineGap, ruleY);
    ctx.lineTo(x + w - padX, ruleY);
    ctx.stroke();
  }

  // Gilt diamond fleurons flanking kicker
  const drawDiamond = (dx: number, dy: number, r: number) => {
    ctx.fillStyle = palette.gilt;
    ctx.beginPath();
    ctx.moveTo(dx, dy - r);
    ctx.lineTo(dx + r, dy);
    ctx.lineTo(dx, dy + r);
    ctx.lineTo(dx - r, dy);
    ctx.closePath();
    ctx.fill();
  };
  drawDiamond(cx - lineGap + 8, ruleY, 4);
  drawDiamond(cx + lineGap - 8, ruleY, 4);

  ctx.fillStyle = palette.ultramarine;
  ctx.fillText(kicker, cx, ruleY);

  // Full untruncated colophon prose centered neatly inside the cartouche
  const contentTop = boxY + headerH + (compact ? 6 : 12);
  const contentBottom = boxY + boxH - footerH - 6;
  const startY = contentTop + Math.max(0, Math.round((contentBottom - contentTop - bodyH) / 2));

  ctx.font = `italic ${fontSize}px ${SERIF_STACK}`;
  ctx.fillStyle = palette.inkPrimary;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  let ty = startY;
  for (const line of colophonLines) {
    ctx.fillText(line, cx, ty);
    ty += lineH;
  }

  // Bottom Latin seal legend ornament
  ctx.font = `700 ${compact ? 12 : 13.5}px ${SERIF_STACK}`;
  ctx.fillStyle = palette.accent;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.fillText(`◆  ${doc.sealLegend}  ◆`, cx, boxY + boxH - (compact ? 12 : 16));

  ctx.restore();
}

function drawExLibrisBookplate(
  ctx: CanvasRenderingContext2D,
  doc: WovenChronicle,
  palette: CarrierPalette,
  x: number,
  y: number,
  w: number,
  h: number,
  options?: VerdictCardRenderOptions
) {
  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, 10);
  ctx.fillStyle = 'rgba(255, 251, 241, 0.76)';
  ctx.fill();
  ctx.strokeStyle = palette.gilt;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Inner filigree border
  drawRoundedRect(ctx, x + 7, y + 7, w - 14, h - 14, 7);
  ctx.strokeStyle = 'rgba(31, 58, 95, 0.34)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Top Ultramarine Ex Libris ribbon header
  const subName = options?.subredditName ?? 'DecameronDaily';
  drawRoundedRect(ctx, x + 16, y + 16, w - 32, 34, 5);
  ctx.fillStyle = palette.ultramarine;
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 15px ${SERIF_STACK}`;
  ctx.fillStyle = '#f5ecd7';
  ctx.fillText(`EX LIBRIS  ·  THE COURT OF r/${subName.toUpperCase()}`, x + w / 2, y + 33);

  // Left ledger metrics inside Ex Libris bookplate
  const leftX = x + 26;
  const maxTextW = w - 210;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';

  ctx.font = `700 22px ${SERIF_STACK}`;
  ctx.fillStyle = palette.inkPrimary;
  ctx.fillText(
    `Truths Restored: ${doc.truthCount}/${doc.totalFacts}   ·   Exposed: ${doc.rulesCleared}/${doc.totalRules} (${doc.coveragePct}%)`,
    leftX,
    y + 68
  );

  const streak = options?.streak ?? 0;
  const flair = options?.flair ?? 'Novice Scribe';
  ctx.font = `600 19px ${SANS_STACK}`;
  ctx.fillStyle = palette.ultramarine;
  ctx.fillText(
    `Wax Tapers Left: ${doc.candlesLeft}/${doc.maxCandles}   ·   Streak: ${streak}d   ·   ${flair}`,
    leftX,
    y + 104
  );

  ctx.fillStyle = palette.ruleColor;
  ctx.fillRect(leftX, y + 138, maxTextW, 1.5);

  ctx.font = `italic 19px ${SERIF_STACK}`;
  ctx.fillStyle = palette.inkSecondary;
  const sigLines = wrapEnglishLines(
    (t) => ctx.measureText(t).width,
    doc.signatureLine,
    maxTextW,
    4
  );
  let cy = y + 150;
  for (const line of sigLines) {
    ctx.fillText(line, leftX, cy);
    cy += 26;
  }

  ctx.font = `600 15px ${SANS_STACK}`;
  ctx.fillStyle = palette.inkMuted;
  ctx.fillText(`${doc.carrier.name}  ·  Subscribed in ${doc.courtChamber}`, leftX, y + h - 38);

  // Right Crimson Wax Seal
  drawCrimsonWaxSeal(ctx, x + w - 96, y + h * 0.62, 68, doc.gradeCode, doc.sealTitle);

  ctx.restore();
}

/**
 * Renders a 100% offline 9:16 (1080x1920) Western Ex Libris parchment poster onto HTML5 Canvas.
 * Uses zero external network assets or fonts to guarantee CSP compliance and clean PNG export.
 */
export function renderVerdictCardCanvas(
  doc: WovenChronicle,
  options?: VerdictCardRenderOptions
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = VERDICT_CARD_WIDTH;
  canvas.height = VERDICT_CARD_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context is unavailable');
  }

  const palette = CARRIER_PALETTES[doc.carrier.id];

  // Outer deep walnut leather desk frame
  const bgGrad = ctx.createLinearGradient(0, 0, 0, VERDICT_CARD_HEIGHT);
  bgGrad.addColorStop(0, palette.outerBgTop);
  bgGrad.addColorStop(1, palette.outerBgBot);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, VERDICT_CARD_WIDTH, VERDICT_CARD_HEIGHT);

  // Subtle top gilded masthead on outer walnut border
  const nightLabel = options?.nightNumber ? `  ·  NIGHT ${options.nightNumber}` : '';
  ctx.fillStyle = '#e0b968';
  ctx.font = `700 21px ${SERIF_STACK}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`DECAMERON  ·  DAILY HISTORICAL TRIALS${nightLabel}`, VERDICT_CARD_WIDTH / 2, 44);

  // Inner parchment sheet
  const sx = 42;
  const sy = 78;
  const sw = VERDICT_CARD_WIDTH - 84;
  const sh = VERDICT_CARD_HEIGHT - 154;

  ctx.save();
  drawRoundedRect(ctx, sx, sy, sw, sh, 16);
  ctx.shadowColor = 'rgba(0, 0, 0, 0.58)';
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 12;
  ctx.fillStyle = palette.sheetMid;
  ctx.fill();
  ctx.clip();
  ctx.shadowColor = 'transparent';

  drawCarrierTexture(ctx, doc.carrier.id, palette, sx, sy, sw, sh);
  ctx.restore();

  drawRoundedRect(ctx, sx, sy, sw, sh, 16);
  ctx.strokeStyle = palette.gilt;
  ctx.lineWidth = 3;
  ctx.stroke();

  const contentLeft = doc.carrier.id === 'enlightenment-dossier' ? sx + 82 : sx + 54;
  const contentRight = sx + sw - 54;
  const contentWidth = contentRight - contentLeft;
  const centerX = contentLeft + contentWidth / 2;

  let y = sy + 40;

  // 1) Top Gilded Oil-Painting Hero Plate (same-origin local WebP or geometric gilded medallion)
  const plateH = 320;
  drawHeroArtPlate(ctx, doc, palette, contentLeft, y, contentWidth, plateH, options?.artworkImage);
  y += plateH + 22;

  // 2) Compact Verdict Seal Banner
  const bannerH = 82;
  drawRoundedRect(ctx, contentLeft, y, contentWidth, bannerH, 9);
  ctx.fillStyle = palette.accentSoft;
  ctx.fill();
  ctx.strokeStyle = palette.accent;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.font = `700 16px ${SANS_STACK}`;
  ctx.fillStyle = palette.accent;
  ctx.fillText(`${doc.grade.toUpperCase()}  ·  “${doc.rubricMotto}”`, centerX, y + 14);

  ctx.font = `800 29px ${SERIF_STACK}`;
  ctx.fillStyle = palette.inkPrimary;
  const endingTitleLine = wrapEnglishLines(
    (t) => ctx.measureText(t).width,
    doc.endingTitle,
    contentWidth - 36,
    1
  )[0];
  ctx.fillText(endingTitleLine ?? doc.endingTitle, centerX, y + 41);
  y += bannerH + 26;

  // 3) Four Woven Chronicle Articles (enhanced readability and vertical rhythm)
  doc.articles.forEach((article, idx) => {
    const stanceStyle = KIND_STANCE_COLOR[article.kind];

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = `700 20px ${SERIF_STACK}`;
    ctx.fillStyle = palette.ultramarine;
    ctx.fillText(`${article.articleHeader}`, contentLeft, y);

    ctx.font = `700 14px ${SANS_STACK}`;
    const pillText = article.stanceBadge.toUpperCase();
    const pillW = ctx.measureText(pillText).width + 22;
    const pillX = contentRight - pillW;
    drawRoundedRect(ctx, pillX, y - 2, pillW, 26, 13);
    ctx.fillStyle = stanceStyle.bg;
    ctx.fill();
    ctx.strokeStyle = stanceStyle.border;
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = stanceStyle.text;
    ctx.fillText(pillText, pillX + pillW / 2, y + 5);
    y += 33;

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
      y += 34;
    }

    if (idx < doc.articles.length - 1) {
      y += 12;
      ctx.fillStyle = palette.ruleColor;
      ctx.fillRect(contentLeft, y, contentWidth, 1);
      y += 18;
    } else {
      y += 10;
    }
  });

  // 4) Bottom Western Ex Libris Bookplate Record Cartouche
  const exLibrisH = 282;
  const exLibrisY = sy + sh - exLibrisH - 30;

  // 3b) Archival Judgment Note Cartouche filling the middle folio cleanly with full untruncated colophon
  drawArchivalJudgmentCartouche(ctx, doc, palette, contentLeft, y + 6, exLibrisY - 14, contentWidth);

  drawExLibrisBookplate(
    ctx,
    doc,
    palette,
    contentLeft,
    exLibrisY,
    contentWidth,
    exLibrisH,
    options
  );

  // Bottom outer dark walnut footer strip
  const subName = options?.subredditName ?? 'DecameronDaily';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `600 19px ${SERIF_STACK}`;
  ctx.fillStyle = 'rgba(245, 236, 215, 0.78)';
  ctx.fillText(
    `r/${subName}  ·  Sealed Before Dawn  ·  Ex Libris Archival Poster`,
    VERDICT_CARD_WIDTH / 2,
    VERDICT_CARD_HEIGHT - 38
  );

  return canvas;
}

export async function renderVerdictCardCanvasAsync(
  doc: WovenChronicle,
  options?: VerdictCardRenderOptions
): Promise<HTMLCanvasElement> {
  const artworkImage =
    options?.artworkImage !== undefined
      ? options.artworkImage
      : await loadSameOriginArtwork(options?.artworkUrl);
  return renderVerdictCardCanvas(doc, { ...options, artworkImage });
}

export function renderVerdictCardDataUrl(
  doc: WovenChronicle,
  options?: VerdictCardRenderOptions
): string {
  const canvas = renderVerdictCardCanvas(doc, options);
  return canvas.toDataURL('image/png');
}

export interface VerdictCardExportResult {
  ok: boolean;
  dataUrl: string;
  filename: string;
  downloaded: boolean;
}

export function buildVerdictCardFilename(doc: WovenChronicle): string {
  return `decameron-${doc.caseId}-${doc.endingId}-rank-${doc.gradeCode.toLowerCase()}.png`;
}

/**
 * Generates a high-resolution 9:16 Ex Libris poster (loading local same-origin artwork if present)
 * for direct inline preview and one-click PNG download.
 */
export async function buildArchivalPosterPreview(
  doc: WovenChronicle,
  options?: VerdictCardRenderOptions
): Promise<VerdictCardExportResult> {
  const filename = buildVerdictCardFilename(doc);
  const canvas = await renderVerdictCardCanvasAsync(doc, options);
  const dataUrl = canvas.toDataURL('image/png');
  return {
    ok: true,
    dataUrl,
    filename,
    downloaded: false,
  };
}

/**
 * Synchronous offline PNG verdict card generation and browser download trigger.
 * Preserved for direct download actions and unit tests.
 */
export function downloadVerdictCardPng(
  doc: WovenChronicle,
  options?: VerdictCardRenderOptions
): VerdictCardExportResult {
  const filename = buildVerdictCardFilename(doc);
  const dataUrl = renderVerdictCardDataUrl(doc, options);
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
