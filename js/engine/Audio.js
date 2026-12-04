export class Audio {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }
  _ensure() {
    if (!this.ctx) {
      try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { this.enabled = false; }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }
  beep(freq = 440, dur = 0.08, type = 'square', vol = 0.08) {
    if (!this.enabled) return;
    this._ensure();
    if (!this.ctx) return;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.value = vol;
    o.connect(g); g.connect(this.ctx.destination);
    o.start();
    g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
    o.stop(this.ctx.currentTime + dur);
  }
  chop() { this.beep(220, 0.06, 'square'); setTimeout(() => this.beep(180, 0.06, 'square'), 40); }
  hit() { this.beep(500, 0.05, 'sawtooth'); }
  hurt() { this.beep(120, 0.15, 'sawtooth'); }
  pickup() { this.beep(660, 0.05); setTimeout(() => this.beep(880, 0.05), 40); }
  levelup() { this.beep(523, 0.1); setTimeout(() => this.beep(659, 0.1), 100); setTimeout(() => this.beep(784, 0.15), 200); }
  click() { this.beep(400, 0.03, 'triangle', 0.05); }
  open() { this.beep(350, 0.05, 'triangle'); }
}
