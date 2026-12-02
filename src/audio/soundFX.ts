/**
 * Procedural WebAudio synthesizer for crisp, cheerful CityVille / Clash of Clans UI & World feedback.
 * Zero external MP3 dependencies, works offline across Web, iOS, Android & Desktop!
 */
class SoundSynthesizer {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(
    freq: number,
    durationSec: number,
    type: OscillatorType = 'sine',
    gainPeak = 0.12,
    delaySec = 0,
    slideToFreq?: number
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const start = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideToFreq) {
      osc.frequency.exponentialRampToValueAtTime(slideToFreq, start + durationSec);
    }
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + durationSec + 0.02);
  }

  playCoin() {
    this.tone(987.77, 0.09, 'triangle', 0.13, 0); // B5
    this.tone(1318.51, 0.18, 'triangle', 0.13, 0.06); // E6
  }

  playHarvest() {
    this.tone(523.25, 0.08, 'sine', 0.12, 0, 659.25);
    this.tone(783.99, 0.14, 'triangle', 0.11, 0.06, 1046.5);
  }

  playPlaceBuilding() {
    this.tone(180, 0.09, 'triangle', 0.16, 0, 110);
    this.tone(440, 0.12, 'sine', 0.1, 0.05, 587.33);
  }

  playUpgrade() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => this.tone(n, 0.14, 'triangle', 0.11, i * 0.06));
  }

  playQuestComplete() {
    const notes = [587.33, 739.99, 880, 1174.66];
    notes.forEach((n, i) => this.tone(n, 0.2, 'triangle', 0.13, i * 0.075));
  }

  playError() {
    this.tone(240, 0.12, 'sawtooth', 0.08, 0, 170);
  }

  playClick() {
    this.tone(660, 0.04, 'sine', 0.07, 0);
  }
}

export const soundFX = new SoundSynthesizer();
