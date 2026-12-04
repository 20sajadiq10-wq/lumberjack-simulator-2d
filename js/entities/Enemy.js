export class Enemy {
  constructor(game, x, y, type) {
    this.game = game;
    this.kind = 'enemy';
    this.x = x; this.y = y;
    this.def = game.enemyMap[type] || game.enemyMap.wolf;
    this.type = type;
    this.hp = this.def.hp;
    this.maxHp = this.def.hp;
    this.dead = false;
    this.remove = false;
    this.attackCd = 0;
    this.deathTimer = 0;
    this.homeX = x; this.homeY = y;
    this.wanderTimer = 0;
    this.wanderDir = { x: 0, y: 0 };
    this.hitFlash = 0;
  }

  update(dt) {
    if (this.dead) {
      this.deathTimer -= dt;
      if (this.deathTimer <= 0) this.remove = true;
      return;
    }
    this.attackCd = Math.max(0, this.attackCd - dt);
    this.hitFlash = Math.max(0, this.hitFlash - dt);

    const p = this.game.player;
    const d = Math.hypot(p.x - this.x, p.y - this.y);
    const aggro = this.def.aggroRange || 200;

    if (d < aggro) {
      // Chase
      const dx = (p.x - this.x) / d, dy = (p.y - this.y) / d;
      const spd = this.def.speed || 60;
      const nx = this.x + dx * spd * dt;
      const ny = this.y + dy * spd * dt;
      if (this.game.world.isWalkable(nx, this.y)) this.x = nx;
      if (this.game.world.isWalkable(this.x, ny)) this.y = ny;
      // Attack
      if (d < 35 && this.attackCd <= 0) {
        p.takeDamage(this.def.damage || 8);
        this.attackCd = 1.1;
      }
    } else {
      // Wander
      this.wanderTimer -= dt;
      if (this.wanderTimer <= 0) {
        this.wanderTimer = 1.5 + Math.random() * 2;
        const a = Math.random() * Math.PI * 2;
        this.wanderDir = { x: Math.cos(a), y: Math.sin(a) };
      }
      const spd = (this.def.speed || 60) * 0.3;
      const nx = this.x + this.wanderDir.x * spd * dt;
      const ny = this.y + this.wanderDir.y * spd * dt;
      if (Math.hypot(nx - this.homeX, ny - this.homeY) < 200 && this.game.world.isWalkable(nx, ny)) {
        this.x = nx; this.y = ny;
      }
    }
  }

  takeDamage(n) {
    this.hp -= n;
    this.hitFlash = 0.15;
    if (this.hp <= 0 && !this.dead) this.die();
  }

  die() {
    this.dead = true;
    this.deathTimer = 0.6;
    this.game.player.addXP(this.def.xp || 10);
    this.game.skills.addXP('combat', 2);
    this.game.quests.notify('kill_enemy', 1, this.type);
    // Loot
    const loot = this.def.loot || [];
    for (const l of loot) {
      if (Math.random() < (l.chance || 0.5)) {
        this.game.inventory.add(l.id, l.count || 1);
        this.game.hud.toast(`+${this.game.itemMap[l.id]?.name || l.id}`);
      }
    }
    // Coins
    if (Math.random() < 0.6) {
      const c = this.def.coins || 3;
      this.game.economy.addCoins(c);
    }
  }

  draw(r) {
    const cx = this.game.world.camera.x, cy = this.game.world.camera.y;
    const x = this.x - cx, y = this.y - cy;
    if (this.dead) {
      const pct = this.deathTimer / 0.6;
      r.rect(x - 14, y - 10, 28, 20, `rgba(150,30,30,${pct})`);
      return;
    }
    const flash = this.hitFlash > 0;
    r.rect(x - 12, y + 6, 24, 4, 'rgba(0,0,0,0.3)');

    const color = flash ? '#fff' : (this.def.color || '#6E6E6E');
    const size = this.def.size || 24;
    if (this.type === 'wolf') {
      r.rect(x - size / 2, y - 6, size, 16, color);
      r.rect(x + size / 2 - 4, y - 10, 10, 10, color);
      r.rect(x + size / 2 + 2, y - 8, 2, 2, '#f00');
    } else if (this.type === 'bear') {
      r.rect(x - size / 2 - 4, y - 12, size + 8, 24, color);
      r.rect(x - 6, y - 18, 12, 8, color);
    } else if (this.type === 'wood_goblin') {
      r.rect(x - 10, y - 8, 20, 20, color);
      r.rect(x - 8, y - 12, 16, 6, '#2E5A2E');
      r.rect(x - 6, y - 4, 3, 3, '#f00');
      r.rect(x + 3, y - 4, 3, 3, '#f00');
    } else {
      r.rect(x - size / 2, y - size / 2, size, size, color);
    }

    // HP bar
    const w = 30, pct = this.hp / this.maxHp;
    r.rect(x - w / 2, y - size - 6, w, 4, '#1A1A1A');
    r.rect(x - w / 2, y - size - 6, w * pct, 4, '#e74c3c');
  }
    }
