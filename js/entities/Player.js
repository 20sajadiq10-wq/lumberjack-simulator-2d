import { TILE } from '../world/MapGenerator.js';

export class Player {
  constructor(game) {
    this.game = game;
    this.x = 800; this.y = 800;
    this.w = 20; this.h = 26;
    this.vx = 0; this.vy = 0;
    this.baseSpeed = 130;
    this.hp = 100; this.maxHp = 100;
    this.stamina = 100; this.maxStamina = 100;
    this.xp = 0; this.level = 1; this.xpNext = 50;
    this.skillPoints = 0;
    this.facing = 'down';
    this.tool = 'axe_basic';
    this.attackCd = 0;
    this.chopCd = 0;
    this.animTimer = 0;
    this.actionAnim = 0;
    this.invuln = 0;
    this.damageFlash = 0;
  }

  placeAtSpawn() {
    // Find a walkable tile near (25,25)
    for (let r = 0; r < 20; r++) {
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          const tx = 25 + dx, ty = 25 + dy;
          if (this.game.world.getTile(tx, ty) === 0) {
            this.x = tx * TILE + TILE / 2;
            this.y = ty * TILE + TILE / 2;
            return;
          }
        }
      }
    }
  }

  get speed() {
    const s = this.game.skills;
    const mult = s ? s.getMultiplier('stamina') : 1;
    return this.baseSpeed * mult;
  }

  update(dt) {
    this.animTimer += dt;
    this.actionAnim = Math.max(0, this.actionAnim - dt);
    this.attackCd = Math.max(0, this.attackCd - dt);
    this.chopCd = Math.max(0, this.chopCd - dt);
    this.invuln = Math.max(0, this.invuln - dt);
    this.damageFlash = Math.max(0, this.damageFlash - dt);

    const inp = this.game.input.getMovement();
    this.vx = inp.x * this.speed;
    this.vy = inp.y * this.speed;
    if (Math.abs(this.vx) > Math.abs(this.vy)) this.facing = this.vx > 0 ? 'right' : 'left';
    else if (Math.abs(this.vy) > 0.1) this.facing = this.vy > 0 ? 'down' : 'up';

    const newX = this.x + this.vx * dt;
    const newY = this.y + this.vy * dt;
    if (this.game.world.isWalkable(newX, this.y)) this.x = newX;
    if (this.game.world.isWalkable(this.x, newY)) this.y = newY;

    // stamina regen
    this.stamina = Math.min(this.maxStamina, this.stamina + 12 * dt);
    if (this.hp < this.maxHp) this.hp = Math.min(this.maxHp, this.hp + 0.6 * dt);
  }

  addXP(n) {
    this.xp += n;
    while (this.xp >= this.xpNext) {
      this.xp -= this.xpNext;
      this.level++;
      this.xpNext = Math.floor(this.xpNext * 1.25);
      this.skillPoints++;
      this.maxHp += 10;
      this.hp = this.maxHp;
      this.game.audio.levelup();
      this.game.hud.toast(`⭐ Level ${this.level}!`);
    }
  }

  takeDamage(n) {
    if (this.invuln > 0) return;
    this.hp = Math.max(0, this.hp - n);
    this.invuln = 0.7;
    this.damageFlash = 0.3;
    this.game.audio.hurt();
    if (this.hp <= 0) this.die();
  }

  die() {
    this.hp = this.maxHp;
    this.x = 800; this.y = 800;
    this.game.hud.toast('💀 You fainted... respawned at camp.');
    // Penalty: lose some xp
    this.xp = Math.max(0, this.xp - 10);
  }

  findNearestTarget(range, filter) {
    let best = null, bd = range;
    for (const e of this.game.world.entities) {
      if (!filter(e)) continue;
      const d = Math.hypot(e.x - this.x, e.y - this.y);
      if (d < bd) { bd = d; best = e; }
    }
    return best;
  }

  tryChop() {
    if (this.chopCd > 0) return;
    if (this.stamina < 5) { this.game.hud.toast('Too tired...'); return; }
    const tree = this.findNearestTarget(50, e => e.kind === 'tree' && !e.dead);
    const npc = this.findNearestTarget(55, e => e.kind === 'npc');
    if (npc) { npc.interact(); this.chopCd = 0.3; return; }
    if (!tree) {
      this.game.hud.toast('Nothing to chop nearby');
      this.chopCd = 0.4;
      return;
    }
    this.chopCd = 0.45;
    this.stamina -= 5;
    this.actionAnim = 0.25;
    this.game.audio.chop();
    const dmg = this.game.skills.getMultiplier('chopping') * 8;
    tree.hp -= dmg;
    this.game.hud.spawnHitNumber(tree.x, tree.y, Math.round(dmg), '#D4A017');
    if (tree.hp <= 0) tree.chopDown();
    this.game.quests.notify('chop_tree', 1);
  }

  tryAttack() {
    if (this.attackCd > 0) return;
    if (this.stamina < 8) { this.game.hud.toast('Too tired...'); return; }
    this.attackCd = 0.55;
    this.stamina -= 8;
    this.actionAnim = 0.3;
    this.game.audio.hit();
    const range = 55;
    let hit = false;
    for (const e of this.game.world.entities) {
      if (e.kind === 'enemy' && !e.dead) {
        if (Math.hypot(e.x - this.x, e.y - this.y) < range) {
          const dmg = this.game.skills.getMultiplier('combat') * 12;
          e.takeDamage(dmg);
          this.game.hud.spawnHitNumber(e.x, e.y, Math.round(dmg), '#fff');
          hit = true;
        }
      }
    }
    if (!hit) this.game.hud.toast('Swing missed');
  }

  draw(r) {
    const cx = this.game.world.camera.x, cy = this.game.world.camera.y;
    const x = this.x - cx, y = this.y - cy;
    const bob = Math.sin(this.animTimer * 10) * (Math.hypot(this.vx, this.vy) > 10 ? 1 : 0);
    const flash = this.damageFlash > 0 && Math.floor(this.damageFlash * 20) % 2 === 0;

    // Shadow
    r.rect(x - 10, y + 10, 20, 6, 'rgba(0,0,0,0.35)');

    // Body
    const shirt = flash ? '#fff' : '#3B6B3B';
    const pants = flash ? '#fff' : '#5C4033';
    const skin = flash ? '#fff' : '#E0B089';
    r.rect(x - 8, y - 8 + bob, 16, 16, shirt);
    r.rect(x - 8, y + 6 + bob, 16, 8, pants);
    r.rect(x - 6, y - 18 + bob, 12, 10, skin);
    r.rect(x - 6, y - 20 + bob, 12, 3, '#5C4033');
    // Eyes
    if (this.facing !== 'up') {
      r.rect(x - 3, y - 14 + bob, 2, 2, '#1A1A1A');
      r.rect(x + 1, y - 14 + bob, 2, 2, '#1A1A1A');
    }
    // Tool in hand during action
    if (this.actionAnim > 0) {
      r.rect(x + 10, y - 8 + bob, 4, 16, '#6E6E6E');
      r.rect(x + 8, y - 12 + bob, 8, 4, '#D4A017');
    }
    // Name/level
    r.text(`Lv${this.level}`, x, y - 30, '#D4A017', 9);
  }
        }
