/**
 * Lightweight Web Audio synthesizer for battle/action SFX.
 * Routes audio into a MediaStreamDestination so downloaded videos carry real sound effects.
 */
export class ActionSoundEngine {
  private ctx: AudioContext | null = null;
  private dest: MediaStreamAudioDestinationNode | null = null;

  public init(listenLocally = true): MediaStream | null {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      this.dest = this.ctx.createMediaStreamDestination();
      if (listenLocally) {
        // Keep a silent anchor? No — play directly to destination + speakers individually per SFX.
      }
      return this.dest.stream;
    } catch {
      return null;
    }
  }

  public getDestination(): MediaStreamAudioDestinationNode | null {
    return this.dest;
  }

  public getContext(): AudioContext | null {
    return this.ctx;
  }

  public playWhoosh(listenLocally = true) {
    if (!this.ctx || !this.dest) return;
    try {
      const now = this.ctx.currentTime;
      const bufferSize = this.ctx.sampleRate * 0.18;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(320, now);
      filter.frequency.exponentialRampToValueAtTime(1400, now + 0.15);
      filter.Q.value = 1.6;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.28, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.dest);
      if (listenLocally) gain.connect(this.ctx.destination);
      noise.start(now);
      noise.stop(now + 0.19);
    } catch {}
  }

  public playImpact(listenLocally = true) {
    if (!this.ctx || !this.dest) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(185, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.19);

      gain.gain.setValueAtTime(0.42, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.21);

      osc.connect(gain);
      gain.connect(this.dest);
      if (listenLocally) gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.22);
    } catch {}
  }

  public close() {
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
      this.dest = null;
    }
  }
}
