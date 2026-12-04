export class DayNight {
  constructor(game) { this.game = game; }
  update(dt) {}
  getTint() {
    const t = this.game.gameTime; // 0..1440
    const hour = t / 60;
    // Dawn 5-7, Day 7-17, Dusk 17-19, Night 19-5
    if (hour >= 7 && hour < 17) return null;
    if (hour >= 5 && hour < 7) return { color: 'rgba(255,150,80,0.15)', alpha: (7 - hour) / 2 * 0.2 };
    if (hour >= 17 && hour < 19) return { color: 'rgba(200,100,50,0.2)' };
    return { color: 'rgba(10,20,50,0.55)' };
  }
  isNight() {
    const h = this.game.gameTime / 60;
    return h < 6 || h >= 19;
  }
}
