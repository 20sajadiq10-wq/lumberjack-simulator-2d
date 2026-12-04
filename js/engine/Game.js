import { Renderer } from './Renderer.js';
import { Input } from './Input.js';
import { Audio } from './Audio.js';
import { SaveManager } from './SaveManager.js';
import { World } from '../world/World.js';
import { Player } from '../entities/Player.js';
import { Inventory } from '../systems/Inventory.js';
import { QuestSystem } from '../systems/QuestSystem.js';
import { SkillTree } from '../systems/SkillTree.js';
import { Crafting } from '../systems/Crafting.js';
import { Economy } from '../systems/Economy.js';
import { Combat } from '../systems/Combat.js';
import { HUD } from '../ui/HUD.js';
import { InventoryUI } from '../ui/InventoryUI.js';
import { DialogueUI } from '../ui/DialogueUI.js';
import { MenuUI } from '../ui/MenuUI.js';

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new Renderer(canvas);
    this.input = new Input(this);
    this.audio = new Audio();
    this.save = new SaveManager(this);
    this.state = 'loading';
    this.day = 1;
    this.gameTime = 6 * 60; // 06:00
    this.lastFrame = 0;
    this.fps = 0;
    this._frames = 0;
    this._fpsTime = 0;
    this._boundLoop = this.loop.bind(this);
  }

  async start() {
    await this.loadData();
    this.world = new World(this);
    this.player = new Player(this);
    this.inventory = new Inventory(this);
    this.quests = new QuestSystem(this);
    this.skills = new SkillTree(this);
    this.crafting = new Crafting(this);
    this.economy = new Economy(this);
    this.combat = new Combat(this);
    this.hud = new HUD(this);
    this.invUI = new InventoryUI(this);
    this.dialogueUI = new DialogueUI(this);
    this.menuUI = new MenuUI(this);

    this.player.placeAtSpawn();
    this.quests.startMainQuest('mq_01');

    document.getElementById('loading-screen').style.opacity = '0';
    setTimeout(() => document.getElementById('loading-screen').classList.add('hidden'), 500);
    this.hud.show();
    this.state = 'playing';
    this.lastFrame = performance.now();
    requestAnimationFrame(this._boundLoop);
  }

  async loadData() {
    const load = async (p) => {
      const r = await fetch(p);
      if (!r.ok) throw new Error('Failed to load ' + p);
      return r.json();
    };
    this.data = {
      items: await load('js/data/items.json'),
      quests: await load('js/data/quests.json'),
      enemies: await load('js/data/enemies.json'),
      recipes: await load('js/data/recipes.json'),
      dialogues: await load('js/data/dialogues.json')
    };
    // Build lookup maps
    this.itemMap = {};
    for (const it of this.data.items) this.itemMap[it.id] = it;
    this.enemyMap = {};
    for (const e of this.data.enemies) this.enemyMap[e.id] = e;
    this.questMap = {};
    for (const q of this.data.quests) this.questMap[q.id] = q;
  }

  resize() { this.renderer.resize(); }

  loop(t) {
    const dt = Math.min(0.05, (t - this.lastFrame) / 1000 || 0);
    this.lastFrame = t;
    this._frames++;
    this._fpsTime += dt;
    if (this._fpsTime >= 1) { this.fps = this._frames; this._frames = 0; this._fpsTime = 0; }
    if (this.state === 'playing') this.update(dt);
    this.draw();
    requestAnimationFrame(this._boundLoop);
  }

  update(dt) {
    this.player.update(dt);
    this.world.update(dt);
    this.combat.update(dt);
    this.quests.update(dt);

    this.gameTime += dt * 2; // game minutes per real second
    if (this.gameTime >= 24 * 60) { this.gameTime -= 24 * 60; this.day++; this.hud.toast(`Day ${this.day}`); }

    this.hud.update();
  }

  draw() {
    this.world.draw(this.renderer);
  }
    }
