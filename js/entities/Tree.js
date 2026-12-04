export class Tree {
  constructor(game, x, y, def) {
    this.game = game;
    this.kind = 'tree';
    this.x = x; this.y = y;
    this.def = def;
    this.hp = def.hp;
    this.maxHp = def.hp;
    this.dead = false;
    this.remove = false;
    this.shake = 0;
    this.regrowTimer = 0;
    this.colors = {
      oak: { trunk: '#5C4033', canopy: '#4A7C3F', canopy2: '#3A6130' },
      pine: { trunk: '#4A3020', canopy: '#2E5A2E', canopy2: '#1F3F1F' },
      birch: { trunk: '#D4D4C8', canopy: '#6EA85F', canopy2: '#4E8A40' },
      enchanted: { trunk: '#5C4033', canopy: '#7F4FA0', canopy2: '#5A2F80' },
      rock: { trunk: '#6E6E6E', canopy: '#888', canopy2: '#555' }
    };
    this.col = this.colors[def.type] || this.colors.oak;
  }

  update(dt) {
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt);
    if (this.dead) {
      this.regrowTimer -= dt;
      if (this.regrowTimer <= 0) this.remove = true;
    }
  }

  chopDown() {
    this.dead = true;
    this.regrowTimer = 45;
    const cx = this.game.world.camera.x, cy = this.game.world.camera.y;
    // Drop items
    for (const dropId of this.def.drops || []) {
      if (Math.random() < 0.85) {
        this.game.inventory.add(dropId, 1 + Math.floor(Math.random() * 2));
        this.game.hud.toast(`+${this.game.itemMap[dropId]?.name || dropId}`);
      }
    }
    // XP
    this.game.player.addXP(5);
    this.game.skills.addXP('chopping', 3);
    this.game.audio.pickup();
  }

  draw(r) {
    const cx = this.game.world.camera.x, cy = this.game.world.camera.y;
    const x = this.x - cx, y = this.y - cy;
    const sx = this.shake > 0 ? Math.sin(this.shake * 60) * 2 : 0;

    if (this.dead) {
      // stump
      r.rect(x - 12, y + 4, 24, 10, '#3A2618');
      r.rect(x - 10, y + 2, 20, 4, '#5C4033');
      return;
    }

    r.rect(x - 16, y + 8, 32, 6, 'rgba(0,0,0,0.25)');

    if (this.def.type === 'rock') {
      r.rect(x - 14 + sx, y - 4, 28, 20, this.col.trunk);
      r.rect(x - 10 + sx, y - 8, 20, 8, this.col.canopy);
      r.rect(x - 6 + sx, y + 8, 8, 4, this.col.canopy2);
    } else {
      // trunk
      r.rect(x - 5 + sx, y - 8, 10, 20, this.col.trunk);
      // canopy (rounded)
      r.rect(x - 16 + sx, y - 34, 32, 22, this.col.canopy);
      r.rect(x - 12 + sx, y - 42, 24, 12, this.col.canopy);
      r.rect(x - 8 + sx, y - 46, 16, 8, this.col.canopy2);
    }

    // HP bar
    if (this.hp < this.maxHp) {
      const w = 40, pct = this.hp / this.maxHp;
      r.rect(x - w / 2, y - 50, w, 4, '#1A1A1A');
      r.rect(x - w / 2, y - 50, w * pct, 4, '#7BC043');
    }
  }
             }
