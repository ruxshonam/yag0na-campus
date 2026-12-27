export type CharacterPose =
  | 'idle'
  | 'talk'
  | 'argue'
  | 'guard'
  | 'punch'
  | 'kick_lunge'
  | 'hit'
  | 'victory';

export interface CharacterPalette {
  id: string;
  label: string;
  skin: string;
  skinShade: string;
  hair: string;
  outfit: string;
  outfitDark: string;
  accent: string;
  pants: string;
  shoe: string;
}

export const CHARACTER_PALETTES: CharacterPalette[] = [
  {
    id: 'cyan_hero',
    label: 'Moviy Qahramon',
    skin: '#f0c4a0',
    skinShade: '#d9a078',
    hair: '#1e293b',
    outfit: '#0ea5e9',
    outfitDark: '#0369a1',
    accent: '#22d3ee',
    pants: '#0f172a',
    shoe: '#e2e8f0',
  },
  {
    id: 'crimson_fighter',
    label: 'Qizil Jangchi',
    skin: '#e8b692',
    skinShade: '#c98e68',
    hair: '#2b1810',
    outfit: '#ef4444',
    outfitDark: '#991b1b',
    accent: '#fbbf24',
    pants: '#1c1917',
    shoe: '#fca5a5',
  },
  {
    id: 'emerald_pro',
    label: 'Yashil Ustoz',
    skin: '#f3cfb0',
    skinShade: '#d8ab86',
    hair: '#111827',
    outfit: '#10b981',
    outfitDark: '#047857',
    accent: '#6ee7b7',
    pants: '#111827',
    shoe: '#d1fae5',
  },
  {
    id: 'violet_cyber',
    label: 'Binafsha Cyber',
    skin: '#e5b28c',
    skinShade: '#c88c66',
    hair: '#312e81',
    outfit: '#8b5cf6',
    outfitDark: '#5b21b6',
    accent: '#f472b6',
    pants: '#0f172a',
    shoe: '#e9d5ff',
  },
];

export interface DrawCharacterOptions {
  x: number;
  y: number; // ground contact Y
  scale: number;
  facing: 1 | -1; // 1 = right, -1 = left
  tSec: number;
  pose: CharacterPose;
  mouthOpen: number; // 0..1
  energy: number; // 0..1 gesture intensity
  palette: CharacterPalette;
  nameLabel?: string;
}

function drawLimbSegment(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  width: number,
  color: string,
  outline = 'rgba(2,6,23,0.45)'
) {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = outline;
  ctx.lineWidth = width + 4;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

function drawHand(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  skin: string,
  skinShade: string,
  fist: boolean,
  pointing: boolean
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  if (fist) {
    ctx.fillStyle = skin;
    ctx.strokeStyle = skinShade;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Knuckle lines
    ctx.strokeStyle = skinShade;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-4, 2);
    ctx.lineTo(5, 2);
    ctx.stroke();
  } else if (pointing) {
    // Palm
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.ellipse(0, 0, 10, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    // Extended pointing finger
    ctx.strokeStyle = skin;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(6, -3);
    ctx.lineTo(22, -6);
    ctx.stroke();
    // Thumb
    ctx.beginPath();
    ctx.moveTo(2, -7);
    ctx.lineTo(9, -14);
    ctx.stroke();
  } else {
    // Natural open gesturing hand with thumb + fingers
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.ellipse(2, 0, 10, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = skin;
    ctx.lineWidth = 3.6;
    ctx.lineCap = 'round';
    for (let f = -1; f <= 1; f++) {
      ctx.beginPath();
      ctx.moveTo(7, f * 4);
      ctx.lineTo(17, f * 5.8 - 1);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(1, -6);
    ctx.lineTo(6, -15);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawArticulatedCharacter(
  ctx: CanvasRenderingContext2D,
  opts: DrawCharacterOptions
) {
  const { x, y, scale, facing, tSec, pose, mouthOpen, energy, palette } = opts;

  ctx.save();
  ctx.translate(x, y);

  // Ground shadow
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
  ctx.beginPath();
  ctx.ellipse(0, 6 * scale, 56 * scale, 14 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.scale(facing * scale, scale);

  const breath = Math.sin(tSec * 2.8) * 3.5;
  const sway =
    pose === 'talk'
      ? Math.sin(tSec * 2.2) * 0.045
      : pose === 'argue'
      ? Math.sin(tSec * 4.5) * 0.065 + 0.09
      : pose === 'punch'
      ? 0.19
      : pose === 'kick_lunge'
      ? 0.15
      : pose === 'hit'
      ? -0.22
      : pose === 'guard'
      ? 0.08
      : Math.sin(tSec * 1.4) * 0.018;

  const hipY = -108 + breath * 0.3;
  const torsoLen = 104;
  const shoulderOffset = 34;

  // Dynamic leg stance
  const legSpread = pose === 'punch' || pose === 'guard' || pose === 'kick_lunge' ? 38 : 22;
  const backFootX = -legSpread;
  const frontFootX = pose === 'punch' ? legSpread + 20 : legSpread;
  const backKneeX = backFootX - 6;
  const frontKneeX = frontFootX + (pose === 'punch' ? 14 : 6);
  const kneeY = -56;

  // Back leg
  drawLimbSegment(ctx, -12, hipY, backKneeX, kneeY, 22, palette.pants);
  drawLimbSegment(ctx, backKneeX, kneeY, backFootX, -6, 18, palette.pants);
  ctx.fillStyle = palette.shoe;
  ctx.beginPath();
  ctx.roundRect(backFootX - 12, -14, 34, 15, 7);
  ctx.fill();

  // Front leg (kicks up during kick_lunge)
  if (pose === 'kick_lunge') {
    drawLimbSegment(ctx, 12, hipY, 54, hipY - 12, 22, palette.pants);
    drawLimbSegment(ctx, 54, hipY - 12, 102, hipY - 36, 18, palette.pants);
    ctx.fillStyle = palette.shoe;
    ctx.beginPath();
    ctx.roundRect(96, hipY - 48, 34, 16, 7);
    ctx.fill();
  } else {
    drawLimbSegment(ctx, 12, hipY, frontKneeX, kneeY, 22, palette.pants);
    drawLimbSegment(ctx, frontKneeX, kneeY, frontFootX, -6, 18, palette.pants);
    ctx.fillStyle = palette.shoe;
    ctx.beginPath();
    ctx.roundRect(frontFootX - 12, -14, 36, 15, 7);
    ctx.fill();
  }

  // Torso pivot from hips
  ctx.save();
  ctx.translate(0, hipY);
  ctx.rotate(sway);

  const shoulderY = -torsoLen + breath;

  // Compute articulated arm targets (shoulder → elbow → hand)
  const gAmp = 0.55 + energy * 0.65;
  let backElbow: [number, number] = [-shoulderOffset - 22, shoulderY + 48];
  let backHand: [number, number] = [-shoulderOffset - 36, shoulderY + 92];
  let frontElbow: [number, number] = [shoulderOffset + 22, shoulderY + 48];
  let frontHand: [number, number] = [shoulderOffset + 32, shoulderY + 90];
  let backFist = false;
  let frontFist = false;
  let frontPoint = false;

  if (pose === 'talk') {
    // Natural human conversational gestures
    const waveA = Math.sin(tSec * 4.2) * 20 * gAmp;
    const waveB = Math.cos(tSec * 3.4) * 18 * gAmp;
    backElbow = [-shoulderOffset - 28, shoulderY + 44 + waveB * 0.3];
    backHand = [-shoulderOffset - 4 + waveA * 0.7, shoulderY + 18 + waveB];
    frontElbow = [shoulderOffset + 26, shoulderY + 40 + waveA * 0.3];
    frontHand = [shoulderOffset + 54 + waveB * 0.7, shoulderY + 12 + waveA];
  } else if (pose === 'argue') {
    // Leaning in, pointing and chopping gestures
    const chop = Math.sin(tSec * 9.0) * 24;
    backElbow = [-shoulderOffset - 26, shoulderY + 34];
    backHand = [-shoulderOffset - 6, shoulderY + 10 + chop * 0.45];
    backFist = true;
    frontElbow = [shoulderOffset + 32, shoulderY + 18];
    frontHand = [shoulderOffset + 88, shoulderY - 12 + chop * 0.85];
    frontPoint = true;
  } else if (pose === 'guard') {
    const bob = Math.sin(tSec * 7.5) * 6;
    backElbow = [-shoulderOffset + 4, shoulderY + 34 + bob];
    backHand = [shoulderOffset - 2, shoulderY - 10 + bob];
    frontElbow = [shoulderOffset + 18, shoulderY + 28 - bob];
    frontHand = [shoulderOffset + 42, shoulderY - 14 - bob];
    backFist = true;
    frontFist = true;
  } else if (pose === 'punch') {
    backElbow = [-shoulderOffset - 36, shoulderY + 24];
    backHand = [-shoulderOffset - 18, shoulderY + 10];
    frontElbow = [shoulderOffset + 56, shoulderY - 2];
    frontHand = [shoulderOffset + 118, shoulderY - 8];
    backFist = true;
    frontFist = true;
  } else if (pose === 'kick_lunge') {
    backElbow = [-shoulderOffset - 34, shoulderY + 28];
    backHand = [-shoulderOffset - 56, shoulderY - 4];
    frontElbow = [shoulderOffset + 32, shoulderY + 26];
    frontHand = [shoulderOffset + 62, shoulderY + 6];
    backFist = true;
    frontFist = true;
  } else if (pose === 'hit') {
    backElbow = [-shoulderOffset - 38, shoulderY + 16];
    backHand = [-shoulderOffset - 68, shoulderY - 20];
    frontElbow = [shoulderOffset + 14, shoulderY + 42];
    frontHand = [shoulderOffset + 46, shoulderY + 14];
  } else if (pose === 'victory') {
    const cheer = Math.sin(tSec * 6.0) * 10;
    backElbow = [-shoulderOffset - 36, shoulderY - 20];
    backHand = [-shoulderOffset - 28, shoulderY - 76 + cheer];
    frontElbow = [shoulderOffset + 36, shoulderY - 20];
    frontHand = [shoulderOffset + 28, shoulderY - 76 - cheer];
    backFist = true;
    frontFist = true;
  } else {
    // Gentle idle breathing swing
    const swing = Math.sin(tSec * 1.9) * 6;
    backElbow = [-shoulderOffset - 18, shoulderY + 48];
    backHand = [-shoulderOffset - 24 + swing, shoulderY + 90];
    frontElbow = [shoulderOffset + 18, shoulderY + 48];
    frontHand = [shoulderOffset + 24 - swing, shoulderY + 90];
  }

  // Back arm behind torso
  drawLimbSegment(ctx, -shoulderOffset + 4, shoulderY, backElbow[0], backElbow[1], 19, palette.outfitDark);
  drawLimbSegment(ctx, backElbow[0], backElbow[1], backHand[0], backHand[1], 15, palette.outfitDark);
  drawHand(ctx, backHand[0], backHand[1], -0.4, palette.skin, palette.skinShade, backFist, false);

  // Torso jacket gradient
  const torsoGrad = ctx.createLinearGradient(-40, shoulderY, 40, 0);
  torsoGrad.addColorStop(0, palette.outfit);
  torsoGrad.addColorStop(1, palette.outfitDark);
  ctx.fillStyle = torsoGrad;
  ctx.strokeStyle = 'rgba(2,6,23,0.45)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-40, shoulderY + 4);
  ctx.quadraticCurveTo(0, shoulderY - 10, 40, shoulderY + 4);
  ctx.lineTo(30, 6);
  ctx.quadraticCurveTo(0, 14, -30, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Accent chest stripe / collar V
  ctx.fillStyle = palette.accent;
  ctx.beginPath();
  ctx.moveTo(-12, shoulderY + 1);
  ctx.lineTo(12, shoulderY + 1);
  ctx.lineTo(4, shoulderY + 44);
  ctx.lineTo(-4, shoulderY + 44);
  ctx.closePath();
  ctx.fill();

  // Belt
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-30, -8, 60, 10);
  ctx.fillStyle = palette.accent;
  ctx.fillRect(-7, -8, 14, 10);

  // Neck
  ctx.fillStyle = palette.skinShade;
  ctx.fillRect(-10, shoulderY - 22, 20, 26);

  // Head pivot
  const headNod =
    pose === 'talk'
      ? Math.sin(tSec * 5.2) * (0.04 + mouthOpen * 0.05)
      : pose === 'argue'
      ? Math.sin(tSec * 8.5) * 0.07 + 0.06
      : pose === 'hit'
      ? -0.22
      : Math.sin(tSec * 1.8) * 0.025;

  ctx.save();
  ctx.translate(2, shoulderY - 52);
  ctx.rotate(headNod);

  // Hair back volume
  ctx.fillStyle = palette.hair;
  ctx.beginPath();
  ctx.ellipse(-4, -8, 36, 38, 0, 0, Math.PI * 2);
  ctx.fill();

  // Head shape
  const skinGrad = ctx.createRadialGradient(8, -8, 6, 0, 0, 38);
  skinGrad.addColorStop(0, palette.skin);
  skinGrad.addColorStop(1, palette.skinShade);
  ctx.fillStyle = skinGrad;
  ctx.strokeStyle = 'rgba(2,6,23,0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(2, 0, 31, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Stylized ear
  ctx.fillStyle = palette.skinShade;
  ctx.beginPath();
  ctx.ellipse(-26, 2, 6, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Hair top bangs
  ctx.fillStyle = palette.hair;
  ctx.beginPath();
  ctx.moveTo(-29, -8);
  ctx.quadraticCurveTo(-18, -42, 16, -36);
  ctx.quadraticCurveTo(36, -30, 30, -8);
  ctx.quadraticCurveTo(14, -22, -4, -18);
  ctx.quadraticCurveTo(-18, -16, -29, -8);
  ctx.closePath();
  ctx.fill();

  // Natural blinking eyes
  const blinkCycle = tSec % 3.8;
  const isBlinking = blinkCycle > 3.64 || pose === 'hit';

  const drawEye = (ex: number, ey: number) => {
    if (isBlinking) {
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ex - 5, ey);
      ctx.lineTo(ex + 5, ey);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(ex, ey, 6, 5.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(ex + 1.5, ey, 3.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex + 2.6, ey - 1.3, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  drawEye(-4, -3);
  drawEye(16, -3);

  // Expressive eyebrows
  ctx.strokeStyle = palette.hair;
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  const browTilt =
    pose === 'argue' || pose === 'punch' || pose === 'guard' || pose === 'kick_lunge'
      ? 5.5
      : pose === 'talk'
      ? -1.5 - mouthOpen * 2.5
      : pose === 'hit'
      ? -4
      : 0;
  ctx.beginPath();
  ctx.moveTo(-11, -13 - (browTilt > 0 ? browTilt * 0.4 : browTilt));
  ctx.lineTo(2, -12 + (browTilt > 0 ? browTilt * 0.7 : 0));
  ctx.moveTo(10, -12 + (browTilt > 0 ? browTilt * 0.7 : 0));
  ctx.lineTo(23, -13 - (browTilt > 0 ? browTilt * 0.4 : browTilt));
  ctx.stroke();

  // Nose
  ctx.strokeStyle = palette.skinShade;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(8, 0);
  ctx.lineTo(12, 8);
  ctx.lineTo(7, 10);
  ctx.stroke();

  // Lip-synced Mouth
  const mOpen = Math.max(0, Math.min(1, mouthOpen));
  const mouthY = 19;
  if (pose === 'argue' || pose === 'punch' || pose === 'kick_lunge' || mOpen > 0.14) {
    const mh = pose === 'punch' || pose === 'kick_lunge' ? 9 + mOpen * 5 : 4 + mOpen * 12;
    const mw = 9 + mOpen * 5;
    ctx.fillStyle = '#450a0a';
    ctx.beginPath();
    ctx.ellipse(9, mouthY, mw, mh, 0, 0, Math.PI * 2);
    ctx.fill();
    // Upper teeth
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(9 - mw * 0.6, mouthY - mh * 0.72, mw * 1.2, Math.min(4, mh * 0.45));
    // Tongue hint
    ctx.fillStyle = '#f87171';
    ctx.beginPath();
    ctx.ellipse(9, mouthY + mh * 0.42, mw * 0.55, mh * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (pose === 'hit') {
    ctx.strokeStyle = '#7f1d1d';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(9, mouthY + 4, 7, Math.PI, Math.PI * 2);
    ctx.stroke();
  } else {
    // Calm slight smile
    ctx.strokeStyle = '#7c2d12';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(9, mouthY - 3, 9, 0.25, Math.PI - 0.25);
    ctx.stroke();
  }

  ctx.restore(); // End head

  // Front arm in front of torso
  drawLimbSegment(ctx, shoulderOffset - 4, shoulderY, frontElbow[0], frontElbow[1], 19, palette.outfit);
  drawLimbSegment(ctx, frontElbow[0], frontElbow[1], frontHand[0], frontHand[1], 15, palette.outfit);
  // Subtle motion streak on punch
  if (pose === 'punch') {
    ctx.save();
    ctx.strokeStyle = `${palette.accent}aa`;
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(shoulderOffset + 12, shoulderY - 8);
    ctx.lineTo(frontHand[0] - 8, frontHand[1]);
    ctx.stroke();
    ctx.restore();
  }
  const frontHandAngle = pose === 'punch' ? 0 : pose === 'argue' ? -0.15 : -0.5;
  drawHand(ctx, frontHand[0], frontHand[1], frontHandAngle, palette.skin, palette.skinShade, frontFist, frontPoint);

  ctx.restore(); // End torso
  ctx.restore(); // End character transform
}

export function drawImpactBurst(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  intensity: number, // 0..1
  color = '#fde047'
) {
  if (intensity <= 0.02) return;
  ctx.save();
  ctx.translate(x, y);

  // Expanding shockwave ring
  const ringR = 20 + (1 - intensity) * 140;
  ctx.strokeStyle = color;
  ctx.globalAlpha = intensity * 0.85;
  ctx.lineWidth = 8 * intensity;
  ctx.beginPath();
  ctx.arc(0, 0, ringR, 0, Math.PI * 2);
  ctx.stroke();

  // Sharp radial impact spikes
  const spikes = 12;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? 78 * intensity + 22 : 24 * intensity;
    const angle = (i * Math.PI) / spikes;
    const px = Math.cos(angle) * r;
    const py = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

export function drawSpeedLines(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  tSec: number,
  intensity: number,
  color = 'rgba(255,255,255,0.22)'
) {
  if (intensity <= 0.05) return;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  ctx.globalAlpha = intensity;
  for (let i = 0; i < 16; i++) {
    const y = ((i * 73 + tSec * 120) % h);
    const len = 120 + (i % 4) * 90;
    const x = ((tSec * 1400 + i * 270) % (w + len)) - len;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawSpeechBubble(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  tailDirection: 'left' | 'right' | 'center',
  accentColor = '#22d3ee'
) {
  const trimmed = text.trim();
  if (!trimmed) return;

  ctx.save();
  ctx.font = '800 22px system-ui, -apple-system, sans-serif';
  const words = trimmed.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth - 36 && line) {
      lines.push(line);
      line = w;
    } else {
      line = w;
    }
  }
  if (line) lines.push(line);
  const clipped = lines.slice(0, 3);

  const boxW = Math.min(
    maxWidth,
    Math.max(120, Math.max(...clipped.map((l) => ctx.measureText(l).width)) + 42)
  );
  const lineH = 28;
  const boxH = clipped.length * lineH + 26;
  const bx = x - boxW / 2;
  const by = y - boxH;

  // Bubble body
  ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(bx, by, boxW, boxH, 18);
  ctx.fill();
  ctx.stroke();

  // Tail triangle
  const tx = tailDirection === 'left' ? x - 20 : tailDirection === 'right' ? x + 20 : x;
  ctx.beginPath();
  ctx.moveTo(tx - 10, by + boxH - 1);
  ctx.lineTo(tx, by + boxH + 14);
  ctx.lineTo(tx + 10, by + boxH - 1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Text
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  clipped.forEach((ln, i) => {
    ctx.fillText(ln, x, by + 13 + i * lineH + lineH / 2);
  });
  ctx.restore();
}
