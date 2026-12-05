// Pure offline Web Audio API Sound Effects engine (No external audio files, no background music)

class SoundEffectsEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private volume = 0.7;

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  public configure(enabled: boolean, volume: number) {
    this.enabled = enabled;
    this.volume = Math.max(0, Math.min(1, volume));
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    startTimeOffset = 0,
    gainPeak = 0.25,
    slideToFreq?: number
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + startTimeOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideToFreq) {
      osc.frequency.exponentialRampToValueAtTime(slideToFreq, now + duration);
    }

    const scaledGain = gainPeak * this.volume;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(scaledGain, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playClick() {
    this.playTone(620, 0.07, 'triangle', 0, 0.16, 420);
  }

  public playTransition() {
    this.playTone(330, 0.12, 'sine', 0, 0.14, 520);
    this.playTone(520, 0.14, 'triangle', 0.06, 0.12, 660);
  }

  public playCorrect() {
    // Crisp celebratory detective chime (C5 -> E5 -> G5 -> C6)
    this.playTone(523.25, 0.14, 'triangle', 0, 0.22);
    this.playTone(659.25, 0.14, 'triangle', 0.09, 0.22);
    this.playTone(783.99, 0.16, 'triangle', 0.18, 0.24);
    this.playTone(1046.5, 0.38, 'sine', 0.27, 0.28);
  }

  public playWrong() {
    // Clear, non-harsh mystery buzzer (low descending two-tone)
    this.playTone(240, 0.18, 'sawtooth', 0, 0.14, 195);
    this.playTone(185, 0.32, 'sawtooth', 0.16, 0.14, 130);
  }

  public playVictory() {
    // Case Closed fanfare
    const notes = [
      { f: 523.25, t: 0, d: 0.15 },
      { f: 659.25, t: 0.13, d: 0.15 },
      { f: 783.99, t: 0.26, d: 0.15 },
      { f: 1046.5, t: 0.4, d: 0.45 },
      { f: 783.99, t: 0.56, d: 0.16 },
      { f: 1046.5, t: 0.72, d: 0.65 },
    ];
    notes.forEach((n) => this.playTone(n.f, n.d, 'triangle', n.t, 0.24));
  }

  public playDraw() {
    this.playTone(440, 0.18, 'triangle', 0, 0.2);
    this.playTone(554.37, 0.18, 'triangle', 0.16, 0.2);
    this.playTone(659.25, 0.4, 'sine', 0.32, 0.22);
  }
}

export const sfx = new SoundEffectsEngine();
