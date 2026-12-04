export class DroppedItem {
  constructor(game, x, y, itemId, count = 1) {
    this.game = game;
    this.kind = 'item';
    this.x = x; this.y = y;
    this.itemId = itemId; this.count = count;
    this.vx = (Math.random() - 0.5) * 60;
    this.vy = (Math.random() - 0.5) * 60;
    this.life = 20;
    this.remove = false;
    this.bob = 0;
  }
  update(dt) {
    this.x += this.vx * dt; this.y += this.vy * dt;
    this.vx *= 0.9; this.vy *= 0.9;
    this.life -= dt;
    this.bob += dt * 4;
    if (this.life <= 0) this.remove = true;
    const p = this.game.player;
    if (Math.hypot(p.x - this.x, p.y - this.y) < 25) {
      this.game.inventory.add(this.itemId, this.count);
      this.game.audio.pickup();
      this.remove = true;
    }
  }
  draw(r) {
    const cx = this.game.world.camera.x, cy = this.game.world.camera.y;
    const x = this.x - cx, y = this.y - cy + Math.sin(this.bob) * 2;
    const it = this.game.itemMap[this.itemId];
    r.rect(x - 6, y - 6, 12, 12, it?.color || '#D4A017');
    r.rect(x - 6, y - 6, 12, 2, 'rgba(255,255,255,0.4)');
  }
}
