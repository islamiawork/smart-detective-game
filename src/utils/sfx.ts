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

  public playEvidenceUnlock() {
    this.playTone(440, 0.1, 'sine', 0, 0.18);
    this.playTone(659.25, 0.14, 'triangle', 0.08, 0.2);
    this.playTone(880, 0.25, 'sine', 0.17, 0.24);
  }

  public playDramaReveal() {
    this.playTone(196, 0.25, 'triangle', 0, 0.22);
    this.playTone(293.66, 0.28, 'triangle', 0.18, 0.24);
    this.playTone(392, 0.35, 'triangle', 0.36, 0.26);
    this.playTone(587.33, 0.55, 'sine', 0.54, 0.28);
  }

  public playDraw() {
    this.playTone(440, 0.18, 'triangle', 0, 0.2);
    this.playTone(554.37, 0.18, 'triangle', 0.16, 0.2);
    this.playTone(659.25, 0.4, 'sine', 0.32, 0.22);
  }

  public playTapeClip() {
    // Analog voice recorder click + mysterious signal pulse
    this.playTone(180, 0.06, 'square', 0, 0.12, 120);
    this.playTone(392, 0.18, 'sine', 0.1, 0.14);
    this.playTone(349.23, 0.24, 'triangle', 0.28, 0.16);
    this.playTone(293.66, 0.35, 'sine', 0.5, 0.15);
    this.playTone(140, 0.05, 'square', 0.9, 0.1);
  }

  public playVaultUnlock() {
    // Heavy metallic vault latch disengage + deep resonant reveal chord
    this.playTone(110, 0.22, 'sawtooth', 0, 0.16, 82);
    this.playTone(165, 0.18, 'triangle', 0.18, 0.18, 220);
    this.playTone(293.66, 0.32, 'triangle', 0.36, 0.22);
    this.playTone(440, 0.42, 'triangle', 0.52, 0.24);
    this.playTone(587.33, 0.7, 'sine', 0.68, 0.26);
  }

  public playTimerTick(urgent = false) {
    this.playTone(urgent ? 980 : 720, urgent ? 0.08 : 0.05, 'triangle', 0, urgent ? 0.16 : 0.08);
  }

  public playAlertBroadcast() {
    this.playTone(587.33, 0.12, 'sawtooth', 0, 0.14);
    this.playTone(880, 0.16, 'triangle', 0.13, 0.18);
    this.playTone(587.33, 0.22, 'triangle', 0.29, 0.16);
  }

  public speakArabicOffline(text: string) {
    if (!this.enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ar-SA';
      utterance.rate = 0.92;
      utterance.pitch = 0.9;
      utterance.volume = this.volume;
      const voices = window.speechSynthesis.getVoices();
      const arabicVoice = voices.find((v) => v.lang.toLowerCase().startsWith('ar'));
      if (arabicVoice) {
        utterance.voice = arabicVoice;
      }
      window.speechSynthesis.speak(utterance);
    } catch {
      // Graceful silent fallback when offline TTS voices are absent
    }
  }

  public stopSpeech() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }
}

export const sfx = new SoundEffectsEngine();

