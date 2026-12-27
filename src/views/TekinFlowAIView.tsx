import React, { useEffect, useRef, useState } from 'react';
import {
  Video,
  Upload,
  Download,
  Play,
  Square,
  Trash2,
  Clock,
  Image as ImageIcon,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  ArrowUp,
  ArrowDown,
  Film,
  Maximize2,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Swords,
  MessageSquare,
} from 'lucide-react';
import {
  CHARACTER_PALETTES,
  CharacterPose,
  drawArticulatedCharacter,
  drawImpactBurst,
  drawSpeedLines,
  drawSpeechBubble,
} from '../components/video/characterRenderer';
import { ActionSoundEngine } from '../components/video/soundEngine';

type SceneMode = 'talk' | 'battle' | 'media';
type AspectRatio = '16:9' | '9:16' | '1:1';
type ColorMood = 'ocean' | 'sunset' | 'emerald' | 'cosmos' | 'arena';

interface UploadedImageItem {
  id: string;
  name: string;
  url: string;
  img: HTMLImageElement;
}

interface GeneratedVideo {
  id: string;
  url: string;
  mimeType: string;
  ext: string;
  durationSec: number;
  aspectRatio: AspectRatio;
  mode: SceneMode;
  sizeMB: string;
  createdAt: string;
  label: string;
  hasAudio: boolean;
}

const ASPECT_DIMENSIONS: Record<AspectRatio, { w: number; h: number; label: string; sub: string }> = {
  '16:9': { w: 1280, h: 720, label: '16:9', sub: 'YouTube / Ekran' },
  '9:16': { w: 720, h: 1280, label: '9:16', sub: 'Reels / Shorts' },
  '1:1': { w: 720, h: 720, label: '1:1', sub: 'Kvadrat' },
};

const MOOD_THEMES: Record<ColorMood, { label: string; c1: string; c2: string; floor: string; accent: string }> = {
  ocean: { label: 'Moviy', c1: '#020617', c2: '#0c4a6e', floor: '#0f172a', accent: '#38bdf8' },
  arena: { label: 'Jang Arena', c1: '#1c0a0a', c2: '#450a0a', floor: '#1c1917', accent: '#fb923c' },
  sunset: { label: 'Oltin', c1: '#1e1b2e', c2: '#7c2d12', floor: '#1c1917', accent: '#fbbf24' },
  emerald: { label: 'Zumrad', c1: '#052e16', c2: '#064e3b', floor: '#022c22', accent: '#34d399' },
  cosmos: { label: 'Kosmos', c1: '#0f0728', c2: '#4c1d95', floor: '#09090b', accent: '#c084fc' },
};

const QUICK_DURATIONS = [4, 6, 8, 10, 15, 20, 30];

function pickBestMimeType(hasAudio: boolean): { mimeType: string; ext: string } {
  if (typeof MediaRecorder === 'undefined') {
    return { mimeType: 'video/webm', ext: 'webm' };
  }
  const candidates: Array<{ mimeType: string; ext: string }> = hasAudio
    ? [
        { mimeType: 'video/webm;codecs=vp9,opus', ext: 'webm' },
        { mimeType: 'video/webm;codecs=vp8,opus', ext: 'webm' },
        { mimeType: 'video/mp4', ext: 'mp4' },
        { mimeType: 'video/webm', ext: 'webm' },
      ]
    : [
        { mimeType: 'video/mp4;codecs=avc1.42E01E', ext: 'mp4' },
        { mimeType: 'video/mp4', ext: 'mp4' },
        { mimeType: 'video/webm;codecs=vp9', ext: 'webm' },
        { mimeType: 'video/webm;codecs=vp8', ext: 'webm' },
        { mimeType: 'video/webm', ext: 'webm' },
      ];
  for (const c of candidates) {
    if (MediaRecorder.isTypeSupported(c.mimeType)) return c;
  }
  return { mimeType: 'video/webm', ext: 'webm' };
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  w: number,
  h: number,
  scale = 1,
  ox = 0,
  oy = 0,
  alpha = 1
) {
  const imgRatio = img.width / Math.max(1, img.height);
  const canvasRatio = w / Math.max(1, h);
  let bw = w;
  let bh = h;
  if (imgRatio > canvasRatio) {
    bh = h;
    bw = h * imgRatio;
  } else {
    bw = w;
    bh = w / imgRatio;
  }
  const dw = bw * scale;
  const dh = bh * scale;
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.drawImage(img, (w - dw) / 2 + ox, (h - dh) / 2 + oy, dw, dh);
  ctx.restore();
}

function pseudoSyllableMouth(tSec: number, active: boolean): number {
  if (!active) return 0;
  const raw =
    0.45 +
    0.35 * Math.sin(tSec * 14.5) +
    0.25 * Math.sin(tSec * 23.1) +
    0.15 * Math.cos(tSec * 8.2);
  // Natural brief pauses between words
  const wordGate = Math.sin(tSec * 2.4) > -0.78 ? 1 : 0.12;
  return Math.max(0.05, Math.min(1, raw * wordGate));
}

export const TekinFlowAIView: React.FC = () => {
  const [sceneMode, setSceneMode] = useState<SceneMode>('talk');
  const [images, setImages] = useState<UploadedImageItem[]>([]);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');
  const [durationSec, setDurationSec] = useState<number>(8);
  const [colorMood, setColorMood] = useState<ColorMood>('ocean');

  // Optional speech/dialogue inputs (always blank by default — zero forced prompts!)
  const [talkText, setTalkText] = useState<string>('');
  const [fighter1Text, setFighter1Text] = useState<string>('');
  const [fighter2Text, setFighter2Text] = useState<string>('');

  // Characters
  const [char1Idx, setChar1Idx] = useState<number>(0);
  const [char2Idx, setChar2Idx] = useState<number>(1);
  const [useMic, setUseMic] = useState<boolean>(false);
  const [useBattleSfx, setUseBattleSfx] = useState<boolean>(true);

  // Recording / Preview state
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);
  const [isSpeakingPreview, setIsSpeakingPreview] = useState<boolean>(false);
  const [latestVideo, setLatestVideo] = useState<GeneratedVideo | null>(null);
  const [history, setHistory] = useState<GeneratedVideo[]>([]);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewRafRef = useRef<number | null>(null);
  const recordRafRef = useRef<number | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const cancelledRef = useRef<boolean>(false);
  const createdUrlsRef = useRef<string[]>([]);
  const micLevelRef = useRef<number>(0);
  const lastBattleBeatRef = useRef<number>(-1);
  const stateRef = useRef({
    sceneMode,
    images,
    aspectRatio,
    durationSec,
    colorMood,
    talkText,
    fighter1Text,
    fighter2Text,
    char1Idx,
    char2Idx,
    isSpeakingPreview,
  });

  stateRef.current = {
    sceneMode,
    images,
    aspectRatio,
    durationSec,
    colorMood,
    talkText,
    fighter1Text,
    fighter2Text,
    char1Idx,
    char2Idx,
    isSpeakingPreview,
  };

  const renderSceneFrame = (
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    tNorm: number,
    tSec: number,
    micAmp: number,
    soundEngine?: ActionSoundEngine | null
  ) => {
    const s = stateRef.current;
    const mood = MOOD_THEMES[s.colorMood];

    // Camera shake for battle impacts
    let shakeX = 0;
    let shakeY = 0;
    let impactFlash = 0;
    let impactX = w * 0.5;
    let impactY = h * 0.54;
    let speedIntensity = 0;

    // Determine battle beat (0..7 repeating every ~0.95s)
    const beatFloat = (tSec % 7.6) / 0.95;
    const beatIdx = Math.floor(beatFloat);
    const beatPhase = beatFloat - beatIdx;

    let pose1: CharacterPose = 'talk';
    let pose2: CharacterPose = 'argue';
    let x1 = w * 0.3;
    let x2 = w * 0.7;

    if (s.sceneMode === 'battle') {
      const sep = Math.min(w * 0.25, 220);
      const center = w * 0.5;
      if (beatIdx === 0) {
        // Standoff & fierce argument
        pose1 = 'argue';
        pose2 = 'guard';
        x1 = center - sep;
        x2 = center + sep;
      } else if (beatIdx === 1) {
        // Fighter 2 points back and argues
        pose1 = 'guard';
        pose2 = 'argue';
        x1 = center - sep;
        x2 = center + sep;
      } else if (beatIdx === 2) {
        // Fighter 1 dashes in with punch!
        const lunge = Math.sin(beatPhase * Math.PI);
        pose1 = beatPhase > 0.25 ? 'punch' : 'guard';
        pose2 = beatPhase > 0.35 ? 'hit' : 'guard';
        x1 = center - sep + lunge * (sep * 0.65);
        x2 = center + sep - lunge * (sep * 0.15) + (beatPhase > 0.35 ? 28 : 0);
        speedIntensity = 0.75 * lunge;
        if (beatPhase > 0.3 && beatPhase < 0.72) {
          impactFlash = 1 - (beatPhase - 0.3) / 0.42;
          impactX = center + 24;
          impactY = h * 0.54;
          shakeX = Math.sin(tSec * 85) * 14 * impactFlash;
          shakeY = Math.cos(tSec * 92) * 10 * impactFlash;
        }
        if (soundEngine && lastBattleBeatRef.current !== beatIdx) {
          lastBattleBeatRef.current = beatIdx;
          soundEngine.playWhoosh(true);
          setTimeout(() => soundEngine.playImpact(true), 170);
        }
      } else if (beatIdx === 3) {
        // Brief reset / guard glare
        pose1 = 'guard';
        pose2 = 'guard';
        x1 = center - sep * 0.92;
        x2 = center + sep * 0.92;
      } else if (beatIdx === 4) {
        // Fighter 2 counters with kick lunge!
        const lunge = Math.sin(beatPhase * Math.PI);
        pose2 = beatPhase > 0.22 ? 'kick_lunge' : 'guard';
        pose1 = beatPhase > 0.36 ? 'hit' : 'guard';
        x2 = center + sep - lunge * (sep * 0.68);
        x1 = center - sep + lunge * (sep * 0.12) - (beatPhase > 0.36 ? 30 : 0);
        speedIntensity = 0.85 * lunge;
        if (beatPhase > 0.32 && beatPhase < 0.74) {
          impactFlash = 1 - (beatPhase - 0.32) / 0.42;
          impactX = center - 24;
          impactY = h * 0.58;
          shakeX = Math.sin(tSec * 88) * 16 * impactFlash;
          shakeY = Math.cos(tSec * 96) * 12 * impactFlash;
        }
        if (soundEngine && lastBattleBeatRef.current !== beatIdx) {
          lastBattleBeatRef.current = beatIdx;
          soundEngine.playWhoosh(true);
          setTimeout(() => soundEngine.playImpact(true), 180);
        }
      } else if (beatIdx === 5) {
        // Heated exchange & double argue
        pose1 = 'argue';
        pose2 = 'argue';
        x1 = center - sep * 0.86;
        x2 = center + sep * 0.86;
      } else if (beatIdx === 6) {
        // Simultaneous clash!
        const lunge = Math.sin(beatPhase * Math.PI);
        pose1 = 'punch';
        pose2 = 'punch';
        x1 = center - sep + lunge * (sep * 0.62);
        x2 = center + sep - lunge * (sep * 0.62);
        speedIntensity = 0.95 * lunge;
        if (beatPhase > 0.28 && beatPhase < 0.78) {
          impactFlash = 1 - (beatPhase - 0.28) / 0.5;
          impactX = center;
          impactY = h * 0.53;
          shakeX = Math.sin(tSec * 100) * 18 * impactFlash;
          shakeY = Math.cos(tSec * 105) * 14 * impactFlash;
        }
        if (soundEngine && lastBattleBeatRef.current !== beatIdx) {
          lastBattleBeatRef.current = beatIdx;
          soundEngine.playWhoosh(true);
          setTimeout(() => soundEngine.playImpact(true), 160);
        }
      } else {
        // Victory / fierce bounce back
        pose1 = 'victory';
        pose2 = 'guard';
        x1 = center - sep;
        x2 = center + sep;
        lastBattleBeatRef.current = beatIdx;
      }
    }

    ctx.save();
    ctx.translate(shakeX, shakeY);

    // 1. Background (uploaded photo or cinematic animated gradient)
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, mood.c1);
    grad.addColorStop(1, mood.c2);
    ctx.fillStyle = grad;
    ctx.fillRect(-30, -30, w + 60, h + 60);

    if (s.images.length > 0) {
      const count = s.images.length;
      const segLen = 1 / count;
      const idx = Math.min(count - 1, Math.floor(tNorm / segLen));
      const localT = (tNorm - idx * segLen) / segLen;
      const scale = s.sceneMode === 'media' ? 1.03 + localT * 0.14 : 1.04 + Math.sin(tSec * 0.5) * 0.03;
      drawImageCover(ctx, s.images[idx].img, w, h, scale, 0, 0, 1);
      if (s.sceneMode === 'media' && idx < count - 1 && localT > 0.78) {
        drawImageCover(ctx, s.images[idx + 1].img, w, h, 1.04, 0, 0, (localT - 0.78) / 0.22);
      }
      if (s.sceneMode !== 'media') {
        ctx.fillStyle = 'rgba(2, 6, 23, 0.35)';
        ctx.fillRect(0, 0, w, h);
      }
    } else {
      // Dynamic ambient spotlight + arena energy glow
      const sx = w * (0.5 + 0.18 * Math.sin(tSec * 0.6));
      const rad = ctx.createRadialGradient(sx, h * 0.36, 20, sx, h * 0.45, Math.max(w, h) * 0.6);
      rad.addColorStop(0, `${mood.accent}42`);
      rad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, w, h);
    }

    // Floating particles
    ctx.save();
    for (let i = 0; i < 22; i++) {
      const px = (((i * 97 + tSec * (28 + (i % 5) * 8)) % w) + w) % w;
      const py = (((i * 63 - tSec * (18 + (i % 4) * 7)) % h) + h) % h;
      ctx.fillStyle = mood.accent;
      ctx.globalAlpha = 0.18 + (i % 4) * 0.06;
      ctx.beginPath();
      ctx.arc(px, py, 2.5 + (i % 3) * 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Stage floor perspective for character modes
    if (s.sceneMode === 'talk' || s.sceneMode === 'battle') {
      const groundY = h * 0.87;
      const floorGrad = ctx.createLinearGradient(0, groundY - 30, 0, h);
      floorGrad.addColorStop(0, 'rgba(15, 23, 42, 0.25)');
      floorGrad.addColorStop(1, `${mood.floor}f2`);
      ctx.fillStyle = floorGrad;
      ctx.fillRect(0, groundY - 26, w, h - groundY + 60);

      // Glowing floor horizon line
      ctx.strokeStyle = `${mood.accent}66`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, groundY - 20);
      ctx.lineTo(w, groundY - 20);
      ctx.stroke();

      const charScale = Math.min(w, h) / (s.sceneMode === 'battle' ? 760 : 620);

      if (s.sceneMode === 'talk') {
        const pal = CHARACTER_PALETTES[s.char1Idx % CHARACTER_PALETTES.length];
        const mouth = micAmp > 0.06 ? Math.min(1, micAmp * 2.4) : pseudoSyllableMouth(tSec, true);
        const energy = micAmp > 0.06 ? Math.min(1, micAmp * 2.1) : 0.72 + Math.sin(tSec * 2.6) * 0.22;

        drawArticulatedCharacter(ctx, {
          x: w * 0.5,
          y: groundY,
          scale: charScale * 1.15,
          facing: 1,
          tSec,
          pose: 'talk',
          mouthOpen: mouth,
          energy,
          palette: pal,
        });

        if (s.talkText.trim()) {
          drawSpeechBubble(
            ctx,
            s.talkText,
            w * 0.5,
            groundY - charScale * 340,
            Math.min(w * 0.78, 540),
            'center',
            pal.accent
          );
        }
      } else {
        // BATTLE / ARGUE MODE
        drawSpeedLines(ctx, w, h, tSec, speedIntensity, `${mood.accent}66`);

        const pal1 = CHARACTER_PALETTES[s.char1Idx % CHARACTER_PALETTES.length];
        const pal2 = CHARACTER_PALETTES[s.char2Idx % CHARACTER_PALETTES.length];

        const f1Talking = pose1 === 'argue' || pose1 === 'punch';
        const f2Talking = pose2 === 'argue' || pose2 === 'kick_lunge' || pose2 === 'punch';

        drawArticulatedCharacter(ctx, {
          x: x1,
          y: groundY,
          scale: charScale,
          facing: 1,
          tSec,
          pose: pose1,
          mouthOpen:
            f1Talking && micAmp > 0.06
              ? Math.min(1, micAmp * 2.4)
              : pseudoSyllableMouth(tSec, f1Talking),
          energy: 0.95,
          palette: pal1,
        });

        drawArticulatedCharacter(ctx, {
          x: x2,
          y: groundY,
          scale: charScale,
          facing: -1,
          tSec: tSec + 0.35,
          pose: pose2,
          mouthOpen:
            f2Talking && micAmp > 0.06
              ? Math.min(1, micAmp * 2.4)
              : pseudoSyllableMouth(tSec + 0.4, f2Talking),
          energy: 0.95,
          palette: pal2,
        });

        drawImpactBurst(ctx, impactX, impactY, impactFlash, mood.accent);

        if (s.fighter1Text.trim() && (beatIdx === 0 || beatIdx === 2 || beatIdx === 5)) {
          drawSpeechBubble(
            ctx,
            s.fighter1Text,
            x1,
            groundY - charScale * 305,
            Math.min(w * 0.42, 340),
            'left',
            pal1.accent
          );
        }
        if (s.fighter2Text.trim() && (beatIdx === 1 || beatIdx === 4 || beatIdx === 5)) {
          drawSpeechBubble(
            ctx,
            s.fighter2Text,
            x2,
            groundY - charScale * 305,
            Math.min(w * 0.42, 340),
            'right',
            pal2.accent
          );
        }

        // Flash white tint slightly on big impacts
        if (impactFlash > 0.65) {
          ctx.fillStyle = `rgba(255,255,255,${(impactFlash - 0.65) * 0.45})`;
          ctx.fillRect(0, 0, w, h);
        }
      }
    } else if (s.talkText.trim()) {
      // Optional caption overlay in photo/media mode
      const fontSize = Math.round(Math.min(w, h) * 0.056);
      ctx.save();
      ctx.font = `800 ${fontSize}px system-ui, -apple-system, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = 'rgba(0,0,0,0.9)';
      ctx.shadowBlur = 16;
      ctx.fillText(s.talkText.trim().slice(0, 64), w / 2, h * 0.84);
      ctx.restore();
    }

    ctx.restore();
  };

  // Continuous live animation loop while not recording
  useEffect(() => {
    if (isRecording) return;
    let active = true;
    const start = performance.now();

    const loop = (now: number) => {
      if (!active) return;
      const canvas = canvasRef.current;
      if (canvas) {
        const { w, h } = ASPECT_DIMENSIONS[stateRef.current.aspectRatio];
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const tSec = (now - start) / 1000;
          const dur = Math.max(2, stateRef.current.durationSec || 8);
          const tNorm = (tSec % dur) / dur;
          renderSceneFrame(ctx, w, h, tNorm, tSec, 0, null);
        }
      }
      previewRafRef.current = requestAnimationFrame(loop);
    };

    previewRafRef.current = requestAnimationFrame(loop);
    return () => {
      active = false;
      if (previewRafRef.current) cancelAnimationFrame(previewRafRef.current);
    };
  }, [isRecording]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cancelledRef.current = true;
      if (previewRafRef.current) cancelAnimationFrame(previewRafRef.current);
      if (recordRafRef.current) cancelAnimationFrame(recordRafRef.current);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        try {
          recorderRef.current.stop();
        } catch {}
      }
      createdUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const handleFilesAdded = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setError(null);
    const items: UploadedImageItem[] = [];
    for (const file of Array.from(fileList)) {
      if (!file.type.startsWith('image/')) continue;
      const url = URL.createObjectURL(file);
      createdUrlsRef.current.push(url);
      try {
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
          const el = new Image();
          el.onload = () => resolve(el);
          el.onerror = () => reject(new Error('load failed'));
          el.src = url;
        });
        items.push({
          id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: file.name,
          url,
          img,
        });
      } catch {
        URL.revokeObjectURL(url);
      }
    }
    if (items.length > 0) {
      setImages((prev) => [...prev, ...items]);
    }
  };

  const handleSpeakPreview = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setError('Brauzeringiz ovozli o‘qishni qo‘llab-quvvatlamaydi.');
      return;
    }
    if (isSpeakingPreview) {
      window.speechSynthesis.cancel();
      setIsSpeakingPreview(false);
      return;
    }
    const textToSpeak =
      sceneMode === 'battle'
        ? [fighter1Text.trim(), fighter2Text.trim()].filter(Boolean).join('. ')
        : talkText.trim();
    if (!textToSpeak) {
      setError("Ovozli eshitish uchun gap yozing (yoki mikrofondan yozib oling).");
      return;
    }
    setError(null);
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(textToSpeak);
    utter.lang = 'uz-UZ';
    utter.rate = 0.98;
    utter.onstart = () => setIsSpeakingPreview(true);
    utter.onend = () => setIsSpeakingPreview(false);
    utter.onerror = () => setIsSpeakingPreview(false);
    window.speechSynthesis.speak(utter);
  };

  const handleCancel = () => {
    cancelledRef.current = true;
    if (recordRafRef.current) {
      cancelAnimationFrame(recordRafRef.current);
      recordRafRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      try {
        recorderRef.current.stop();
      } catch {}
    }
    setIsRecording(false);
    setProgress(0);
    setElapsedSec(0);
  };

  const handleGenerateVideo = async () => {
    setError(null);
    const canvas = canvasRef.current;
    if (!canvas) {
      setError('Video yaratish oynasi tayyor emas.');
      return;
    }
    if (typeof canvas.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
      setError('Brauzeringiz video yozishni qo‘llab-quvvatlamaydi.');
      return;
    }

    const safeDuration = Math.max(2, Math.min(30, Math.round(durationSec) || 8));
    setDurationSec(safeDuration);

    const { w, h } = ASPECT_DIMENSIONS[aspectRatio];
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Optional real microphone stream + lip-sync analyser
    let micStream: MediaStream | null = null;
    let micAnalyser: AnalyserNode | null = null;
    let micData: Uint8Array<ArrayBuffer> | null = null;
    let audioCtx: AudioContext | null = null;
    let soundEngine: ActionSoundEngine | null = null;
    const audioTracks: MediaStreamTrack[] = [];

    const wantsSfx = sceneMode === 'battle' && useBattleSfx;

    try {
      if (useMic && navigator.mediaDevices?.getUserMedia) {
        micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        audioTracks.push(...micStream.getAudioTracks());
        const AC = window.AudioContext || (window as any).webkitAudioContext;
        if (AC) {
          audioCtx = new AC();
          const source = audioCtx.createMediaStreamSource(micStream);
          micAnalyser = audioCtx.createAnalyser();
          micAnalyser.fftSize = 256;
          source.connect(micAnalyser);
          micData = new Uint8Array(new ArrayBuffer(micAnalyser.frequencyBinCount));
        }
      }
    } catch {
      setError("Mikrofonga ruxsat berilmadi — video mikrofonsiz yoziladi.");
    }

    if (wantsSfx) {
      soundEngine = new ActionSoundEngine();
      const sfxStream = soundEngine.init(true);
      if (sfxStream) {
        audioTracks.push(...sfxStream.getAudioTracks());
      }
    }

    const videoStream = canvas.captureStream(30);
    const combinedTracks: MediaStreamTrack[] = [
      ...videoStream.getVideoTracks(),
      ...audioTracks,
    ];
    const combinedStream = new MediaStream(combinedTracks);

    const hasAudio = audioTracks.length > 0;
    const { mimeType, ext } = pickBestMimeType(hasAudio);

    let recorder: MediaRecorder;
    try {
      recorder = new MediaRecorder(combinedStream, {
        mimeType,
        videoBitsPerSecond: 4_500_000,
      });
    } catch {
      recorder = new MediaRecorder(combinedStream);
    }

    const chunks: BlobPart[] = [];
    cancelledRef.current = false;
    lastBattleBeatRef.current = -1;
    recorderRef.current = recorder;

    const cleanupAudio = () => {
      micStream?.getTracks().forEach((tr) => tr.stop());
      audioCtx?.close().catch(() => {});
      soundEngine?.close();
    };

    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };

    recorder.onerror = () => {
      cleanupAudio();
      setError('Video yozishda xatolik yuz berdi.');
      setIsRecording(false);
    };

    recorder.onstop = () => {
      videoStream.getTracks().forEach((tr) => tr.stop());
      cleanupAudio();
      if (cancelledRef.current) return;

      const actualMime = recorder.mimeType || mimeType;
      const finalExt = actualMime.includes('mp4') ? 'mp4' : ext;
      const blob = new Blob(chunks, { type: actualMime });
      const url = URL.createObjectURL(blob);
      createdUrlsRef.current.push(url);

      const label =
        sceneMode === 'battle'
          ? 'Jang / Urush sahnasi'
          : sceneMode === 'talk'
          ? talkText.trim() || 'Gapiruvchi odam'
          : talkText.trim() || `Video (${aspectRatio})`;

      const newVid: GeneratedVideo = {
        id: `vid-${Date.now()}`,
        url,
        mimeType: actualMime,
        ext: finalExt,
        durationSec: safeDuration,
        aspectRatio,
        mode: sceneMode,
        sizeMB: (blob.size / (1024 * 1024)).toFixed(2),
        createdAt: new Date().toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' }),
        label,
        hasAudio,
      };

      setLatestVideo(newVid);
      setHistory((prev) => [newVid, ...prev].slice(0, 8));
      setIsRecording(false);
      setProgress(100);
      setElapsedSec(safeDuration);
    };

    setIsRecording(true);
    setProgress(0);
    setElapsedSec(0);
    renderSceneFrame(ctx, w, h, 0, 0, 0, soundEngine);
    recorder.start(200);

    const startTime = performance.now();
    const durationMs = safeDuration * 1000;

    const tick = (now: number) => {
      if (cancelledRef.current) return;
      const elapsedMs = now - startTime;
      const tNorm = Math.min(1, elapsedMs / durationMs);
      const tSec = elapsedMs / 1000;

      let micAmp = 0;
      if (micAnalyser && micData) {
        micAnalyser.getByteFrequencyData(micData);
        let sum = 0;
        for (let i = 0; i < micData.length; i++) sum += micData[i];
        micAmp = sum / (micData.length * 255);
        micLevelRef.current = micAmp;
      }

      renderSceneFrame(ctx, w, h, tNorm, tSec, micAmp, soundEngine);
      setProgress(Math.round(tNorm * 100));
      setElapsedSec(Math.min(safeDuration, Number(tSec.toFixed(1))));

      if (elapsedMs < durationMs) {
        recordRafRef.current = requestAnimationFrame(tick);
      } else {
        recordRafRef.current = null;
        if (recorder.state !== 'inactive') {
          recorder.stop();
        }
      }
    };

    recordRafRef.current = requestAnimationFrame(tick);
  };

  const handleDownload = (vid: GeneratedVideo) => {
    const a = document.createElement('a');
    a.href = vid.url;
    a.download = `tekin-flow-ai-${vid.mode}-${vid.durationSec}s.${vid.ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-cyan-950/50 via-slate-900 to-rose-950/40 border border-cyan-500/30 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[11px] font-bold mb-2">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Tekin Flow AI — 100% Bepul • Gapiradi, Qo&apos;llari Qimirlaydi & Urishadi</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5">
            <Film className="w-7 h-7 text-cyan-400" />
            <span>Tekin Flow AI</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            Haqiqiy odamga o&apos;xshab qo&apos;llari va og&apos;zi qimirlab gapiradigan hamda 2 qahramon urishadigan/tortishadigan animatsion video yarating!
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="flex flex-wrap gap-1.5 bg-slate-950/80 border border-slate-800 rounded-2xl p-1.5 self-start md:self-center">
          <button
            type="button"
            onClick={() => setSceneMode('talk')}
            className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              sceneMode === 'talk'
                ? 'bg-cyan-500 text-slate-950 shadow-md'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Gapiruvchi odam</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSceneMode('battle');
              setColorMood('arena');
            }}
            className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              sceneMode === 'battle'
                ? 'bg-gradient-to-r from-orange-500 to-rose-600 text-white shadow-md'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Swords className="w-3.5 h-3.5" />
            <span>Urush sahnasi</span>
          </button>

          <button
            type="button"
            onClick={() => setSceneMode('media')}
            className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              sceneMode === 'media'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Rasm / Video</span>
          </button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Controls (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          {/* Character Selection (for Talk / Battle) */}
          {sceneMode !== 'media' && (
            <div className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-3">
              <label className="text-xs font-bold text-white block">
                {sceneMode === 'battle' ? '1-qahramon (Chapda)' : 'Qahramon ko‘rinishi'}
              </label>
              <div className="grid grid-cols-2 gap-2">
                {CHARACTER_PALETTES.map((pal, idx) => (
                  <button
                    key={pal.id}
                    type="button"
                    onClick={() => setChar1Idx(idx)}
                    className={`p-2 rounded-xl border text-xs font-semibold flex items-center gap-2 cursor-pointer transition-all ${
                      char1Idx === idx
                        ? 'bg-slate-800 border-cyan-400 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    <span
                      className="w-4 h-4 rounded-full shrink-0 border border-white/20"
                      style={{ backgroundColor: pal.outfit }}
                    />
                    <span className="truncate">{pal.label}</span>
                  </button>
                ))}
              </div>

              {sceneMode === 'battle' && (
                <>
                  <label className="text-xs font-bold text-white block pt-1">
                    2-qahramon (O&apos;ngda)
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {CHARACTER_PALETTES.map((pal, idx) => (
                      <button
                        key={pal.id}
                        type="button"
                        onClick={() => setChar2Idx(idx)}
                        className={`p-2 rounded-xl border text-xs font-semibold flex items-center gap-2 cursor-pointer transition-all ${
                          char2Idx === idx
                            ? 'bg-slate-800 border-rose-400 text-white'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-600'
                        }`}
                      >
                        <span
                          className="w-4 h-4 rounded-full shrink-0 border border-white/20"
                          style={{ backgroundColor: pal.outfit }}
                        />
                        <span className="truncate">{pal.label}</span>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {/* Optional Speech / Voice Controls */}
          <div className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-3">
            {sceneMode === 'battle' ? (
              <div className="space-y-2.5">
                <label className="text-xs font-bold text-white block">
                  Jangdagi gaplar (ixtiyoriy — bo&apos;sh qoldirsa ham urishadi!)
                </label>
                <input
                  type="text"
                  value={fighter1Text}
                  onChange={(e) => setFighter1Text(e.target.value)}
                  placeholder="1-qahramon gapi (ixtiyoriy)..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
                <input
                  type="text"
                  value={fighter2Text}
                  onChange={(e) => setFighter2Text(e.target.value)}
                  placeholder="2-qahramon gapi (ixtiyoriy)..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-400"
                />
              </div>
            ) : (
              <div className="space-y-2">
                <label className="text-xs font-bold text-white block">
                  Gap / Yozuv (ixtiyoriy — bo&apos;sh qoldirish mumkin)
                </label>
                <textarea
                  rows={2}
                  value={talkText}
                  onChange={(e) => setTalkText(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400 resize-none"
                />
              </div>
            )}

            {/* Voice & SFX toggles */}
            <div className="flex flex-wrap gap-2 pt-1">
              {sceneMode !== 'media' && (
                <button
                  type="button"
                  onClick={handleSpeakPreview}
                  className={`px-3 py-2 rounded-xl border text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                    isSpeakingPreview
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                      : 'bg-slate-950 border-slate-700 text-slate-200 hover:border-cyan-400'
                  }`}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{isSpeakingPreview ? "Gapirishni to'xtatish" : 'Ovozli eshitish'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setUseMic((p) => !p)}
                className={`px-3 py-2 rounded-xl border text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                  useMic
                    ? 'bg-rose-500/20 border-rose-400 text-rose-300'
                    : 'bg-slate-950 border-slate-700 text-slate-300 hover:border-rose-400'
                }`}
              >
                {useMic ? <Mic className="w-3.5 h-3.5" /> : <MicOff className="w-3.5 h-3.5" />}
                <span>{useMic ? 'Mikrofon: YOQILGAN' : 'Mikrofondan ovoz yozish'}</span>
              </button>

              {sceneMode === 'battle' && (
                <button
                  type="button"
                  onClick={() => setUseBattleSfx((p) => !p)}
                  className={`px-3 py-2 rounded-xl border text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                    useBattleSfx
                      ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                      : 'bg-slate-950 border-slate-700 text-slate-400'
                  }`}
                >
                  {useBattleSfx ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                  <span>Jang ovoz effektlari</span>
                </button>
              )}
            </div>
          </div>

          {/* Duration Selector */}
          <div className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-white flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-amber-400" />
                <span>Video necha sekund bo&apos;lsin?</span>
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  min={2}
                  max={30}
                  value={durationSec}
                  onChange={(e) =>
                    setDurationSec(Math.max(2, Math.min(30, parseInt(e.target.value, 10) || 2)))
                  }
                  className="w-14 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-xs font-mono font-bold text-amber-300 text-center focus:outline-none focus:border-amber-400"
                />
                <span className="text-[11px] text-slate-400">sek</span>
              </div>
            </div>

            <input
              type="range"
              min={2}
              max={30}
              value={durationSec}
              onChange={(e) => setDurationSec(Number(e.target.value))}
              className="w-full accent-cyan-400 cursor-pointer"
            />

            <div className="flex flex-wrap gap-1.5">
              {QUICK_DURATIONS.map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => setDurationSec(sec)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold border transition-colors cursor-pointer ${
                    durationSec === sec
                      ? 'bg-amber-400 text-slate-950 border-amber-300'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-amber-400/50'
                  }`}
                >
                  {sec}s
                </button>
              ))}
            </div>
          </div>

          {/* Aspect Ratio & Mood */}
          <div className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-3">
            <div className="space-y-2">
              <label className="text-xs font-bold text-white flex items-center gap-1.5">
                <Maximize2 className="w-4 h-4 text-purple-400" />
                <span>Format</span>
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['16:9', '9:16', '1:1'] as AspectRatio[]).map((ratio) => (
                  <button
                    key={ratio}
                    type="button"
                    onClick={() => setAspectRatio(ratio)}
                    className={`p-2 rounded-xl border text-center cursor-pointer ${
                      aspectRatio === ratio
                        ? 'bg-indigo-600/30 border-indigo-400 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    <div className="text-xs font-mono font-bold">{ASPECT_DIMENSIONS[ratio].label}</div>
                    <div className="text-[10px] opacity-80">{ASPECT_DIMENSIONS[ratio].sub}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-white flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <span>Sahna rangi</span>
              </label>
              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(MOOD_THEMES) as ColorMood[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setColorMood(key)}
                    className={`px-2.5 py-1.5 rounded-xl text-[11px] font-semibold border flex items-center gap-1.5 cursor-pointer ${
                      colorMood === key
                        ? 'bg-slate-800 border-white text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: MOOD_THEMES[key].accent }}
                    />
                    <span>{MOOD_THEMES[key].label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Optional Background Image Upload */}
          <div className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-2.5">
            <label className="text-xs font-bold text-white flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <ImageIcon className="w-4 h-4 text-cyan-400" />
                <span>{sceneMode === 'media' ? 'Rasmlar qo‘shish' : 'Fon rasmi qo‘yish (ixtiyoriy)'}</span>
              </span>
              <span className="text-[10px] font-mono text-slate-400">{images.length} ta</span>
            </label>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                handleFilesAdded(e.dataTransfer.files);
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-3.5 text-center cursor-pointer transition-all ${
                isDragging
                  ? 'border-cyan-400 bg-cyan-500/10'
                  : 'border-slate-700 hover:border-cyan-500/50 bg-slate-950/70'
              }`}
            >
              <Upload className="w-5 h-5 text-cyan-400 mx-auto mb-1" />
              <div className="text-[11px] font-semibold text-white">Rasm yuklash uchun bosing</div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => {
                  handleFilesAdded(e.target.files);
                  e.target.value = '';
                }}
              />
            </div>

            {images.length > 0 && (
              <div className="space-y-1.5 max-h-36 overflow-y-auto">
                {images.map((item, idx) => (
                  <div
                    key={item.id}
                    className="p-1.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <img src={item.url} alt={item.name} className="w-8 h-8 rounded-lg object-cover" />
                      <span className="text-[11px] text-white truncate">{item.name}</span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          if (idx === 0) return;
                          setImages((prev) => {
                            const copy = [...prev];
                            [copy[idx - 1], copy[idx]] = [copy[idx], copy[idx - 1]];
                            return copy;
                          });
                        }}
                        className="p-1 rounded bg-slate-900 text-slate-300 cursor-pointer"
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (idx === images.length - 1) return;
                          setImages((prev) => {
                            const copy = [...prev];
                            [copy[idx + 1], copy[idx]] = [copy[idx], copy[idx + 1]];
                            return copy;
                          });
                        }}
                        className="p-1 rounded bg-slate-900 text-slate-300 cursor-pointer"
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setImages((prev) => prev.filter((x) => x.id !== item.id))}
                        className="p-1 rounded bg-rose-500/15 text-rose-300 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {error && (
            <div className="p-3 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Record Button */}
          {!isRecording ? (
            <button
              type="button"
              onClick={handleGenerateVideo}
              className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-cyan-400 via-sky-500 to-indigo-600 hover:from-cyan-300 hover:to-indigo-500 text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-xl shadow-cyan-500/20 cursor-pointer active:scale-[0.99]"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>
                {sceneMode === 'battle'
                  ? `Urush videosini yozish (${durationSec}s)`
                  : `Haqiqiy video yozish (${durationSec}s)`}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleCancel}
              className="w-full py-3.5 px-5 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-black text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <Square className="w-4 h-4 fill-current" />
              <span>To&apos;xtatish ({progress}% • {elapsedSec}/{durationSec}s)</span>
            </button>
          )}
        </div>

        {/* Live Animated Preview & Output (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          <div className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white flex items-center gap-2">
                <Video className="w-4 h-4 text-cyan-400" />
                <span>
                  {isRecording
                    ? 'Video yozilmoqda...'
                    : sceneMode === 'battle'
                    ? 'Jonli jang / tortishuv animatsiyasi'
                    : sceneMode === 'talk'
                    ? 'Jonli gapiruvchi qahramon (qo‘llari va og‘zi qimirlaydi)'
                    : 'Jonli ko‘rinish'}
                </span>
              </span>
              <span className="text-[11px] font-mono text-slate-400">
                {ASPECT_DIMENSIONS[aspectRatio].w}×{ASPECT_DIMENSIONS[aspectRatio].h} • 30 FPS
              </span>
            </div>

            <div className="rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 flex items-center justify-center p-2">
              <canvas
                ref={canvasRef}
                className={`rounded-xl shadow-xl ${
                  aspectRatio === '9:16'
                    ? 'max-h-[480px] w-auto'
                    : aspectRatio === '1:1'
                    ? 'max-h-[440px] w-auto'
                    : 'w-full h-auto'
                }`}
              />
            </div>

            {isRecording && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-mono text-cyan-300">
                  <span>{useMic ? 'Mikrofon + animatsiya yozilmoqda...' : 'Yozilmoqda...'}</span>
                  <span>
                    {progress}% ({elapsedSec}s / {durationSec}s)
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-950 border border-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-400 to-rose-500 transition-all duration-100"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {latestVideo && (
            <div className="p-5 rounded-3xl bg-gradient-to-br from-emerald-950/30 to-slate-900 border border-emerald-500/40 space-y-4 shadow-2xl">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-emerald-300 font-bold text-sm">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Video tayyor!</span>
                </div>
                <div className="flex items-center gap-2 text-[11px] font-mono text-slate-300">
                  <span className="px-2 py-0.5 rounded-lg bg-slate-950 border border-slate-700">
                    {latestVideo.durationSec}s
                  </span>
                  <span className="px-2 py-0.5 rounded-lg bg-slate-950 border border-slate-700 uppercase">
                    .{latestVideo.ext}
                  </span>
                  <span className="px-2 py-0.5 rounded-lg bg-slate-950 border border-slate-700">
                    {latestVideo.sizeMB} MB
                  </span>
                  {latestVideo.hasAudio && (
                    <span className="px-2 py-0.5 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300">
                      Ovozli
                    </span>
                  )}
                </div>
              </div>

              <div className="rounded-2xl overflow-hidden bg-black border border-slate-800 flex items-center justify-center">
                <video
                  key={latestVideo.id}
                  src={latestVideo.url}
                  controls
                  playsInline
                  loop
                  className={
                    latestVideo.aspectRatio === '9:16'
                      ? 'max-h-[460px] w-auto'
                      : latestVideo.aspectRatio === '1:1'
                      ? 'max-h-[420px] w-auto'
                      : 'w-full h-auto'
                  }
                />
              </div>

              <button
                type="button"
                onClick={() => handleDownload(latestVideo)}
                className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Videoni yuklab olish (.{latestVideo.ext})</span>
              </button>
            </div>
          )}

          {history.length > 1 && (
            <div className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Film className="w-4 h-4 text-indigo-400" />
                <span>Yaratilgan videolar ({history.length})</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {history.map((vid) => (
                  <div
                    key={vid.id}
                    className="p-3 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => setLatestVideo(vid)}
                      className="text-left min-w-0 cursor-pointer"
                    >
                      <div className="text-xs font-bold text-white truncate">{vid.label}</div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        {vid.durationSec}s • {vid.sizeMB} MB • .{vid.ext} • {vid.createdAt}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownload(vid)}
                      className="p-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/30 text-emerald-300 shrink-0 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
