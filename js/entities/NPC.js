export class NPC {
  constructor(game, x, y, id) {
    this.game = game;
    this.kind = 'npc';
    this.x = x; this.y = y;
    this.id = id;
    this.data = game.data.dialogues[id];
    this.remove = false;
    this.bobTimer = 0;
    this.metBefore = false;
  }
  update(dt) { this.bobTimer += dt; }
  interact() {
    if (!this.data) return;
    this.game.dialogueUI.open(this.id);
    if (!this.metBefore) {
      this.metBefore = true;
      this.game.quests.notify('talk_npc', 1, this.id);
    }
  }
  draw(r) {
    const cx = this.game.world.camera.x, cy = this.game.world.camera.y;
    const x = this.x - cx, y = this.y - cy;
    const bob = Math.sin(this.bobTimer * 2) * 1.5;
    r.rect(x - 12, y + 8, 24, 5, 'rgba(0,0,0,0.35)');
    // Body
    const col = this.data?.color || '#4A7C3F';
    r.rect(x - 8, y - 8 + bob, 16, 16, col);
    r.rect(x - 8, y + 6 + bob, 16, 8, '#5C4033');
    r.rect(x - 6, y - 18 + bob, 12, 10, '#E0B089');
    r.rect(x - 6, y - 20 + bob, 12, 3, '#333');
    // Name
    r.text(this.data?.name || this.id, x, y - 30, '#D4A017', 10);
    // Quest marker
    if (this.game.quests.hasAvailableFor(this.id)) {
      r.text('!', x + 12, y - 36 + Math.sin(this.bobTimer * 4) * 2, '#ffdd44', 16);
    }
  }
}
