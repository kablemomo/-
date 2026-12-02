export type LullabyId = 'twinkle' | 'brahms' | 'moonlight';

export interface LullabyTrack {
  id: LullabyId;
  nameTh: string;
  nameEn: string;
  bpm: number;
  notes: Array<{ freq: number; beats: number; harmony?: number }>;
}

// Gentle mid-register frequencies (C4 to E5) so music box chimes stay warm and never shrill
const N: Record<string, number> = {
  REST: 0,
  G3: 196.0,
  A3: 220.0,
  B3: 246.94,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  Bb4: 466.16,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
};

export const LULLABY_TRACKS: LullabyTrack[] = [
  {
    id: 'twinkle',
    nameTh: 'ดาวน้อยส่องแสง',
    nameEn: 'Twinkle Little Star',
    bpm: 64,
    notes: [
      { freq: N.C4, beats: 1, harmony: N.C4 / 2 },
      { freq: N.C4, beats: 1 },
      { freq: N.G4, beats: 1, harmony: N.E4 / 2 },
      { freq: N.G4, beats: 1 },
      { freq: N.A4, beats: 1, harmony: N.F4 / 2 },
      { freq: N.A4, beats: 1 },
      { freq: N.G4, beats: 2, harmony: N.C4 },
      { freq: N.F4, beats: 1, harmony: N.D4 },
      { freq: N.F4, beats: 1 },
      { freq: N.E4, beats: 1, harmony: N.C4 },
      { freq: N.E4, beats: 1 },
      { freq: N.D4, beats: 1, harmony: N.G3 },
      { freq: N.D4, beats: 1 },
      { freq: N.C4, beats: 2, harmony: N.G3 },
      { freq: N.G4, beats: 1, harmony: N.C4 },
      { freq: N.G4, beats: 1 },
      { freq: N.F4, beats: 1, harmony: N.A3 },
      { freq: N.F4, beats: 1 },
      { freq: N.E4, beats: 1, harmony: N.C4 },
      { freq: N.E4, beats: 1 },
      { freq: N.D4, beats: 2, harmony: N.G3 },
      { freq: N.G4, beats: 1, harmony: N.C4 },
      { freq: N.G4, beats: 1 },
      { freq: N.F4, beats: 1, harmony: N.A3 },
      { freq: N.F4, beats: 1 },
      { freq: N.E4, beats: 1, harmony: N.C4 },
      { freq: N.E4, beats: 1 },
      { freq: N.D4, beats: 2, harmony: N.G3 },
    ],
  },
  {
    id: 'brahms',
    nameTh: 'เพลงกล่อมแสนอบอุ่น',
    nameEn: 'Warm Cradle Lullaby',
    bpm: 62,
    notes: [
      { freq: N.E4, beats: 0.5 },
      { freq: N.E4, beats: 0.5 },
      { freq: N.G4, beats: 2, harmony: N.C4 },
      { freq: N.E4, beats: 0.5 },
      { freq: N.E4, beats: 0.5 },
      { freq: N.G4, beats: 2, harmony: N.C4 },
      { freq: N.E4, beats: 0.5 },
      { freq: N.G4, beats: 0.5 },
      { freq: N.C5, beats: 1, harmony: N.E4 },
      { freq: N.B4, beats: 1.5, harmony: N.G4 },
      { freq: N.A4, beats: 0.5 },
      { freq: N.A4, beats: 1, harmony: N.F4 },
      { freq: N.G4, beats: 1, harmony: N.E4 },
      { freq: N.D4, beats: 0.5 },
      { freq: N.E4, beats: 0.5 },
      { freq: N.F4, beats: 1, harmony: N.B3 },
      { freq: N.D4, beats: 1 },
      { freq: N.D4, beats: 0.5 },
      { freq: N.E4, beats: 0.5 },
      { freq: N.F4, beats: 2, harmony: N.G3 },
      { freq: N.D4, beats: 0.5 },
      { freq: N.F4, beats: 0.5 },
      { freq: N.B4, beats: 1, harmony: N.D4 },
      { freq: N.A4, beats: 0.5 },
      { freq: N.G4, beats: 0.5 },
      { freq: N.B4, beats: 1, harmony: N.F4 },
      { freq: N.C5, beats: 2, harmony: N.E4 },
    ],
  },
  {
    id: 'moonlight',
    nameTh: 'ระบำแสงจันทร์',
    nameEn: 'Moonlight Waltz',
    bpm: 66,
    notes: [
      { freq: N.G4, beats: 1, harmony: N.C4 },
      { freq: N.E4, beats: 1 },
      { freq: N.C4, beats: 1 },
      { freq: N.A4, beats: 1.5, harmony: N.F4 },
      { freq: N.G4, beats: 1.5 },
      { freq: N.E4, beats: 1, harmony: N.C4 },
      { freq: N.D4, beats: 1 },
      { freq: N.C4, beats: 1 },
      { freq: N.D4, beats: 2, harmony: N.G3 },
      { freq: N.REST, beats: 1 },
      { freq: N.G4, beats: 1, harmony: N.E4 },
      { freq: N.A4, beats: 1 },
      { freq: N.C5, beats: 1 },
      { freq: N.B4, beats: 1.5, harmony: N.G4 },
      { freq: N.A4, beats: 1.5 },
      { freq: N.G4, beats: 1, harmony: N.C4 },
      { freq: N.E4, beats: 1 },
      { freq: N.D4, beats: 1 },
      { freq: N.C4, beats: 3, harmony: N.G3 },
    ],
  },
];

class MusicBoxEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private filterNode: BiquadFilterNode | null = null;
  private delayNode: DelayNode | null = null;
  private isPlaying = false;
  private currentTrackId: LullabyId = 'twinkle';
  private volume = 0.35; // Soft bedtime default
  private stepIndex = 0;
  private timerId: number | null = null;
  private nextNoteTime = 0;
  private isFadingOut = false;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.volume * 0.45, this.ctx.currentTime);

      this.filterNode = this.ctx.createBiquadFilter();
      this.filterNode.type = 'lowpass';
      this.filterNode.frequency.setValueAtTime(1650, this.ctx.currentTime);
      this.filterNode.Q.setValueAtTime(0.6, this.ctx.currentTime);

      // Gentle ambient delay for warm music box resonance
      this.delayNode = this.ctx.createDelay(1.0);
      this.delayNode.delayTime.setValueAtTime(0.36, this.ctx.currentTime);

      const feedbackGain = this.ctx.createGain();
      feedbackGain.gain.setValueAtTime(0.22, this.ctx.currentTime);

      const wetGain = this.ctx.createGain();
      wetGain.gain.setValueAtTime(0.25, this.ctx.currentTime);

      this.filterNode.connect(this.masterGain);
      this.filterNode.connect(this.delayNode);
      this.delayNode.connect(feedbackGain);
      feedbackGain.connect(this.delayNode);
      this.delayNode.connect(wetGain);
      wetGain.connect(this.masterGain);

      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    return this.ctx;
  }

  private scheduleNote(freq: number, startTime: number, amplitude = 0.32) {
    if (!this.ctx || !this.filterNode || freq <= 0) return;

    const oscMain = this.ctx.createOscillator();
    const oscOver = this.ctx.createOscillator();
    const noteGain = this.ctx.createGain();
    const overGain = this.ctx.createGain();

    // Pure sine bell + subtle octave shimmer for authentic soft music box tone
    oscMain.type = 'sine';
    oscMain.frequency.setValueAtTime(freq, startTime);

    oscOver.type = 'triangle';
    oscOver.frequency.setValueAtTime(freq * 2, startTime);
    overGain.gain.setValueAtTime(0.11, startTime);

    noteGain.gain.setValueAtTime(0.0001, startTime);
    noteGain.gain.linearRampToValueAtTime(amplitude, startTime + 0.015);
    noteGain.gain.exponentialRampToValueAtTime(0.0008, startTime + 1.55);

    oscMain.connect(noteGain);
    oscOver.connect(overGain);
    overGain.connect(noteGain);
    noteGain.connect(this.filterNode);

    oscMain.start(startTime);
    oscOver.start(startTime);
    oscMain.stop(startTime + 1.6);
    oscOver.stop(startTime + 1.6);
  }

  private scheduler = () => {
    if (!this.isPlaying || !this.ctx) return;

    const track = LULLABY_TRACKS.find((t) => t.id === this.currentTrackId) ?? LULLABY_TRACKS[0];
    const secondsPerBeat = 60 / track.bpm;

    while (this.nextNoteTime < this.ctx.currentTime + 0.25) {
      const note = track.notes[this.stepIndex % track.notes.length];
      if (note.freq > 0) {
        this.scheduleNote(note.freq, this.nextNoteTime, 0.32);
      }
      if (note.harmony && note.harmony > 0) {
        this.scheduleNote(note.harmony, this.nextNoteTime + 0.02, 0.14);
      }
      this.nextNoteTime += note.beats * secondsPerBeat;
      this.stepIndex = (this.stepIndex + 1) % track.notes.length;
    }

    this.timerId = window.setTimeout(this.scheduler, 100);
  };

  public start(trackId?: LullabyId) {
    if (trackId) {
      this.currentTrackId = trackId;
    }
    const ctx = this.ensureContext();
    this.isFadingOut = false;
    if (this.masterGain) {
      this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
      this.masterGain.gain.setTargetAtTime(this.volume * 0.45, ctx.currentTime, 0.15);
    }

    if (this.isPlaying) return;
    this.isPlaying = true;
    this.nextNoteTime = ctx.currentTime + 0.06;
    this.scheduler();
  }

  public stop() {
    this.isPlaying = false;
    this.isFadingOut = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  public setTrack(trackId: LullabyId) {
    this.currentTrackId = trackId;
    this.stepIndex = 0;
    if (this.isPlaying && this.ctx) {
      this.nextNoteTime = this.ctx.currentTime + 0.08;
    }
  }

  public setVolume(value: number) {
    this.volume = Math.min(1, Math.max(0, value));
    if (this.ctx && this.masterGain && !this.isFadingOut) {
      this.masterGain.gain.setTargetAtTime(this.volume * 0.45, this.ctx.currentTime, 0.08);
    }
  }

  public fadeVolumeRatio(ratio: number) {
    if (this.ctx && this.masterGain) {
      this.isFadingOut = ratio < 1;
      const target = Math.max(0.0001, this.volume * 0.45 * ratio);
      this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.25);
    }
  }
}

export const musicBoxEngine = new MusicBoxEngine();
