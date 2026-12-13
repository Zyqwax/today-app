export type SharePaper = 'light' | 'dark' | 'terracotta';
export type ShareFormat = 'post' | 'story';

export interface ShareCardPayload {
  brand: string;
  dateLabel: string;
  dateCode: string;
  category: string;
  title: string;
  subtitle?: string;
  body: string;
  example?: string;
  footerMeta?: string;
  paper: SharePaper;
  format: ShareFormat;
}

interface SwissPalette {
  canvas: string;
  ink: string;
  secondary: string;
  muted: string;
  hairline: string;
  accent: string;
}

const PALETTES: Record<SharePaper, SwissPalette> = {
  // Mineral Chalk
  light: {
    canvas: '#F4F5F7',
    ink: '#0F1115',
    secondary: '#454B54',
    muted: '#68707D',
    hairline: 'rgba(15, 17, 21, 0.14)',
    accent: '#0047CC',
  },
  // Obsidian Carbon
  dark: {
    canvas: '#0D0F14',
    ink: '#EEF0F4',
    secondary: '#9EA6B5',
    muted: '#737C8C',
    hairline: 'rgba(238, 240, 244, 0.14)',
    accent: '#528BFF',
  },
  // International Signal Cobalt Poster
  terracotta: {
    canvas: '#0047CC',
    ink: '#FFFFFF',
    secondary: 'rgba(255, 255, 255, 0.86)',
    muted: 'rgba(255, 255, 255, 0.64)',
    hairline: 'rgba(255, 255, 255, 0.22)',
    accent: '#FFFFFF',
  },
};

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let line = '';

  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawRule(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  width = 1.5
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

export async function renderShareCard(
  canvas: HTMLCanvasElement,
  payload: ShareCardPayload
) {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    try {
      await document.fonts.ready;
    } catch {}
  }

  const isStory = payload.format === 'story';
  const W = 1080;
  const H = isStory ? 1920 : 1350;
  canvas.width = W;
  canvas.height = H;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const p = PALETTES[payload.paper];

  // Full-bleed Swiss poster substrate
  ctx.fillStyle = p.canvas;
  ctx.fillRect(0, 0, W, H);

  // Architectural grid coordinates
  const datumX = 220;
  const leftPad = 48;
  const stageX = datumX + 52;
  const rightPad = 56;
  const stageW = W - stageX - rightPad;
  const headerBottomY = isStory ? 268 : 232;
  const footerTopY = H - 108;

  // Exposed 1.5px edge-to-edge architectural datum lines
  drawRule(ctx, 0, headerBottomY, W, headerBottomY, p.hairline, 1.5);
  drawRule(ctx, datumX, 0, datumX, footerTopY, p.hairline, 1.5);
  drawRule(ctx, 0, footerTopY, W, footerTopY, p.hairline, 1.5);

  // 1. Upper-left datum cell: Monumental Newsreader day numeral (136px, 500)
  const dayNum = payload.dateCode.slice(0, 2);
  ctx.save();
  ctx.fillStyle = p.ink;
  ctx.font = '500 136px "Newsreader", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(dayNum, datumX / 2, headerBottomY - (isStory ? 66 : 48));
  ctx.restore();

  // 2. Upper-right cell: JetBrains Mono full date, dateCode, and brand wordmark
  const headerTopBaseline = isStory ? 124 : 104;
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  ctx.fillStyle = p.ink;
  ctx.font = '500 24px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillText(payload.dateLabel, stageX, headerTopBaseline);

  ctx.fillStyle = p.muted;
  ctx.font = '400 22px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillText(payload.dateCode, stageX, headerTopBaseline + 40);

  // Brand wordmark right-aligned with Cobalt square datum marker
  ctx.fillStyle = p.ink;
  ctx.font = '500 26px "JetBrains Mono", ui-monospace, monospace';
  const brandW = ctx.measureText(payload.brand).width;
  const brandX = W - rightPad - brandW;
  ctx.fillText(payload.brand, brandX, headerTopBaseline);

  ctx.fillStyle = p.accent;
  ctx.fillRect(brandX - 24, headerTopBaseline - 15, 12, 12);
  ctx.restore();

  // 3. Main stage: Category rubric in left column + Headline & subtitle in right stage
  let y = headerBottomY + (isStory ? 124 : 92);

  // Left datum column: Signal Cobalt square datum marker + JetBrains Mono category rubric
  ctx.save();
  const markerY = y - 54;
  ctx.fillStyle = p.accent;
  ctx.fillRect(leftPad, markerY, 14, 14);

  ctx.fillStyle = p.muted;
  ctx.font = '500 20px "JetBrains Mono", ui-monospace, monospace';
  const rubricMaxW = datumX - leftPad - 24;
  const rubricLines = wrapLines(ctx, payload.category, rubricMaxW);
  let ry = markerY + 46;
  for (const line of rubricLines.slice(0, 4)) {
    ctx.fillText(line, leftPad, ry);
    ry += 28;
  }
  ctx.restore();

  // Right stage: Massive Newsreader headline (64-88px weight 500)
  const titleLen = payload.title.trim().length;
  const titleSize = titleLen <= 18 ? 88 : titleLen <= 34 ? 76 : 64;
  const titleLineH = Math.round(titleSize * 1.1);

  ctx.save();
  ctx.fillStyle = p.ink;
  ctx.font = `500 ${titleSize}px "Newsreader", Georgia, serif`;
  const titleLines = wrapLines(ctx, payload.title, stageW);
  for (const line of titleLines.slice(0, 4)) {
    ctx.fillText(line, stageX, y);
    y += titleLineH;
  }
  ctx.restore();

  // Optional JetBrains Mono subtitle
  const subtitle = payload.subtitle?.trim() ?? '';
  if (subtitle) {
    y += 12;
    ctx.save();
    ctx.fillStyle = p.accent;
    ctx.font = '500 26px "JetBrains Mono", ui-monospace, monospace';
    const subLines = wrapLines(ctx, subtitle, stageW);
    for (const line of subLines.slice(0, 2)) {
      ctx.fillText(line, stageX, y);
      y += 38;
    }
    ctx.restore();
  }

  // Asymmetric horizontal hairline dividing headline block from body prose
  y += isStory ? 44 : 28;
  drawRule(ctx, datumX, y, W, y, p.hairline, 1.5);
  y += isStory ? 72 : 58;

  // 4. Crisp Newsreader body definition / narrative
  const exampleText = payload.example?.trim() ?? '';
  const bodySize = isStory ? 40 : 35;
  const bodyLineH = isStory ? 60 : 52;
  const exampleReserve = exampleText ? (isStory ? 340 : 260) : 72;
  const maxBodyY = footerTopY - exampleReserve;

  ctx.save();
  ctx.fillStyle = p.secondary;
  ctx.font = `400 ${bodySize}px "Newsreader", Georgia, serif`;
  const bodyLines = wrapLines(ctx, payload.body, stageW);
  for (const line of bodyLines) {
    if (y > maxBodyY) break;
    ctx.fillText(line, stageX, y);
    y += bodyLineH;
  }
  ctx.restore();

  // 5. Optional unboxed example quotation below 1.5px horizontal hairline
  if (exampleText && y < footerTopY - 160) {
    const ruleY = Math.max(y + 16, isStory ? footerTopY - 340 : y + 20);
    if (ruleY < footerTopY - 140) {
      drawRule(ctx, datumX, ruleY, W, ruleY, p.hairline, 1.5);

      const exLabel = payload.brand === 'Bugün' ? 'Örnek' : 'Example';
      let ey = ruleY + 46;

      ctx.save();
      ctx.fillStyle = p.muted;
      ctx.font = '500 22px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText(exLabel, stageX, ey);

      ey += 48;
      ctx.fillStyle = p.ink;
      ctx.font = 'italic 400 32px "Newsreader", Georgia, serif';
      const exLines = wrapLines(ctx, `“${exampleText}”`, stageW);
      for (const line of exLines.slice(0, 3)) {
        if (ey > footerTopY - 28) break;
        ctx.fillText(line, stageX, ey);
        ey += 46;
      }
      ctx.restore();
    }
  }

  // 6. Bottom Swiss colophon band
  const footerBaseline = footerTopY + 64;
  ctx.save();
  ctx.fillStyle = p.muted;
  ctx.font = '500 22px "JetBrains Mono", ui-monospace, monospace';
  ctx.textAlign = 'left';
  ctx.fillText(payload.footerMeta ?? payload.brand, leftPad, footerBaseline);

  const editionTag = isStory ? '9:16 EDITION' : '4:5 EDITION';
  ctx.textAlign = 'right';
  ctx.fillStyle = p.ink;
  ctx.fillText(editionTag, W - rightPad, footerBaseline);
  ctx.restore();
}
