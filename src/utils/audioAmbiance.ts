/**
 * Procedural Web Audio Ambient Soundscape
 * Creates realistic fountain water splashes, ambient acoustic lounge atmosphere,
 * and mall resonance without any external media files.
 */

class MallAudioAmbiance {
  private ctx: AudioContext | null = null;
  private isPlaying = false;
  private masterGain: GainNode | null = null;
  private fountainGain: GainNode | null = null;
  private padGain: GainNode | null = null;
  private noiseNode: AudioBufferSourceNode | null = null;
  private chordInterval: number | null = null;

  private initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public start() {
    try {
      this.initContext();
      if (!this.ctx || this.isPlaying) return;

      this.isPlaying = true;

      // Master Gain
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.3, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      // 1. Water Fountain Sound (Filtered pink/brown noise with modulated cutoff)
      const bufferSize = this.ctx.sampleRate * 2;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.06;
        b6 = white * 0.115926;
      }

      this.noiseNode = this.ctx.createBufferSource();
      this.noiseNode.buffer = noiseBuffer;
      this.noiseNode.loop = true;

      const waterFilter = this.ctx.createBiquadFilter();
      waterFilter.type = 'lowpass';
      waterFilter.frequency.setValueAtTime(650, this.ctx.currentTime);

      this.fountainGain = this.ctx.createGain();
      this.fountainGain.gain.setValueAtTime(0.18, this.ctx.currentTime);

      this.noiseNode.connect(waterFilter);
      waterFilter.connect(this.fountainGain);
      this.fountainGain.connect(this.masterGain);
      this.noiseNode.start();

      // 2. Soft Ambient Lounge Chords (F major 7 / D minor 9 gentle electric piano / pad chords)
      this.padGain = this.ctx.createGain();
      this.padGain.gain.setValueAtTime(0.08, this.ctx.currentTime);
      this.padGain.connect(this.masterGain);

      const chords = [
        [261.63, 329.63, 392.00, 493.88], // Cmaj7
        [220.00, 261.63, 329.63, 392.00], // Am7
        [174.61, 220.00, 261.63, 329.63], // Fmaj7
        [196.00, 246.94, 293.66, 369.99], // G6/9
      ];
      let chordIndex = 0;

      const playChord = () => {
        if (!this.ctx || !this.isPlaying || !this.padGain) return;
        const currentChord = chords[chordIndex % chords.length];
        chordIndex++;

        currentChord.forEach((freq) => {
          if (!this.ctx || !this.padGain) return;
          const osc = this.ctx.createOscillator();
          const filter = this.ctx.createBiquadFilter();
          const noteGain = this.ctx.createGain();

          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(450, this.ctx.currentTime);

          const now = this.ctx.currentTime;
          noteGain.gain.setValueAtTime(0, now);
          noteGain.gain.linearRampToValueAtTime(0.06, now + 1.8);
          noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 6.5);

          osc.connect(filter);
          filter.connect(noteGain);
          noteGain.connect(this.padGain);

          osc.start(now);
          osc.stop(now + 7);
        });
      };

      playChord();
      this.chordInterval = window.setInterval(playChord, 6000);
    } catch {
      // Audio context might be restricted before interaction
    }
  }

  public stop() {
    this.isPlaying = false;
    if (this.chordInterval) {
      clearInterval(this.chordInterval);
      this.chordInterval = null;
    }
    if (this.noiseNode) {
      try {
        this.noiseNode.stop();
      } catch {}
      this.noiseNode = null;
    }
    if (this.ctx && this.ctx.state !== 'closed') {
      this.ctx.suspend();
    }
  }

  public toggle(): boolean {
    if (this.isPlaying) {
      this.stop();
      return false;
    } else {
      this.start();
      return true;
    }
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }
}

export const mallAudio = new MallAudioAmbiance();
