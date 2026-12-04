import { MapGenerator, TILE } from './MapGenerator.js';
import { DayNight } from './DayNight.js';
import { Weather } from './Weather.js';
import { Tree } from '../entities/Tree.js';
import { Enemy } from '../entities/Enemy.js';
import { NPC } from '../entities/NPC.js';

export class World {
  constructor(game) {
    this.game = game;
    this.camera = { x: 0, y: 0 };
    const map = new MapGenerator(game).generate();
    this.width = map.width;
    this.height = map.height;
    this.tiles = map.data;
    this.dayNight = new DayNight(game);
    this.weather = new Weather(game);
    this.entities = [];
    this.spawnInitial();
  }

  getTile(tx, ty) {
    if (tx < 0 || ty < 0 || tx >= this.width || ty >= this.height) return 2;
    return this.tiles[ty * this.width + tx];
  }

  isWalkable(px, py) {
    const tx = Math.floor(px / TILE), ty = Math.floor(py / TILE);
    const t = this.getTile(tx, ty);
    return t !== 2; // not water
  }

  spawnInitial() {
    const T = [
      { id: 'oak_tree', type: 'oak', hp: 30, drops: ['wood_log'] },
      { id: 'pine_tree', type: 'pine', hp: 40, drops: ['wood_log', 'sap'] },
      { id: 'birch_tree', type: 'birch', hp: 25, drops: ['wood_log'] },
      { id: 'enchanted_tree', type: 'enchanted', hp: 60, drops: ['wood_log', 'resin'] }
    ];
    let count = 0;
    let attempts = 0;
    while (count < 200 && attempts < 2000) {
      attempts++;
      const tx = Math.floor(Math.random() * this.width);
      const ty = Math.floor(Math.random() * this.height);
      if (this.getTile(tx, ty) !== 0) continue;
      const cx = tx * TILE + TILE / 2, cy = ty * TILE + TILE / 2;
      if (Math.hypot(cx - 800, cy - 800) < 100) continue; // keep spawn clear
      const def = T[Math.floor(Math.random() * T.length)];
      this.entities.push(new Tree(this.game, cx, cy, def));
      count++;
    }

    // Enemies
    const enemyTypes = ['wolf', 'wood_goblin', 'bear'];
    for (let i = 0; i < 25; i++) {
      const tx = Math.floor(Math.random() * this.width);
      const ty = Math.floor(Math.random() * this.height);
      if (this.getTile(tx, ty) === 2) continue;
      const e = enemyTypes[Math.floor(Math.random() * enemyTypes.length)];
      this.entities.push(new Enemy(this.game, tx * TILE + 16, ty * TILE + 16, e));
    }

    // NPCs
    this.entities.push(new NPC(this.game, 900, 780, 'old_hermit'));
    this.entities.push(new NPC(this.game, 700, 900, 'merchant'));
    this.entities.push(new NPC(this.game, 1000, 700, 'blacksmith'));
    this.entities.push(new NPC(this.game, 850, 1000, 'tribal_elder'));

    // Rocks (minable)
    for (let i = 0; i < 30; i++) {
      const tx = Math.floor(Math.random() * this.width);
      const ty = Math.floor(Math.random() * this.height);
      if (this.getTile(tx, ty) === 0 || this.getTile(tx, ty) === 3) {
        const rock = new Tree(this.game, tx * TILE + 16, ty * TILE + 16, {
          id: 'rock', type: 'rock', hp: 50, drops: ['iron_ore']
        });
        this.entities.push(rock);
      }
    }
  }

  update(dt) {
    const p = this.game.player;
    this.camera.x = p.x - this.game.renderer.width / 2;
    this.camera.y = p.y - this.game.renderer.height / 2;
    const W = this.width * TILE, H = this.height * TILE;
    this.camera.x = Math.max(0, Math.min(W - this.game.renderer.width, this.camera.x));
    this.camera.y = Math.max(0, Math.min(H - this.game.renderer.height, this.camera.y));

    this.dayNight.update(dt);
    this.weather.update(dt);

    for (const e of this.entities) e.update(dt);
    this.entities = this.entities.filter(e => !e.remove);
  }

  draw(r) {
    r.clear('#2A3A2A');
    const cx = this.camera.x, cy = this.camera.y;
    const tx0 = Math.floor(cx / TILE), ty0 = Math.floor(cy / TILE);
    const tx1 = Math.ceil((cx + r.width) / TILE), ty1 = Math.ceil((cy + r.height) / TILE);

    const colors = ['#4A7C3F', '#5C4033', '#2E4A62', '#6E6E6E', '#DDE8F0', '#8B7355'];
    for (let ty = ty0; ty <= ty1; ty++) {
      for (let tx = tx0; tx <= tx1; tx++) {
        const t = this.getTile(tx, ty);
        const px = tx * TILE - cx, py = ty * TILE - cy;
        r.rect(px, py, TILE, TILE, colors[t] || colors[0]);
        // detail
        if (t === 0 && ((tx + ty) % 7 === 0)) r.rect(px + 8, py + 8, 2, 2, '#3A6130');
        if (t === 2 && ((tx * ty) % 11 === 0)) r.rect(px + 14, py + 10, 4, 2, '#4A6A82');
      }
    }

    // Draw entities sorted by y
    const visible = this.entities.filter(e => {
      const sx = e.x - cx, sy = e.y - cy;
      return sx > -100 && sx < r.width + 100 && sy > -100 && sy < r.height + 100;
    }).sort((a, b) => a.y - b.y);
    for (const e of visible) e.draw(r);
    // Player drawn among entities
    this.game.player.draw(r);

    // Weather particles on top
    this.weather.draw(r);

    // Day/night tint
    const tint = this.dayNight.getTint();
    if (tint) {
      r.ctx.fillStyle = tint.color;
      r.ctx.fillRect(0, 0, r.width, r.height);
    }
  }
        }
