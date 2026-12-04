export class QuestSystem {
  constructor(game) {
    this.game = game;
    this.active = []; // {id, objectives: [{type,target,count,progress}], rewards}
    this.completed = new Set();
    this.claimed = new Set();
  }

  startMainQuest(id) {
    if (!id || this.completed.has(id) || this.active.find(a => a.id === id)) return;
    const def = this.game.questMap[id];
    if (!def) return;
    this._start(def);
  }

  _start(def) {
    const objectives = def.objectives.map(o => ({ ...o, progress: 0 }));
    this.active.push({ id: def.id, objectives, def });
    this.game.hud.toast(`📜 New quest: ${def.title}`);
  }

  hasAvailableFor(npcId) {
    return this.game.data.quests.some(q =>
      q.giver === npcId &&
      !this.active.find(a => a.id === q.id) &&
      !this.completed.has(q.id)
    );
  }

  acceptFrom(npcId) {
    const q = this.game.data.quests.find(q =>
      q.giver === npcId &&
      !this.active.find(a => a.id === q.id) &&
      !this.completed.has(q.id)
    );
    if (q) this._start(q);
  }

  notify(type, count = 1, target = null) {
    for (const a of this.active) {
      let updated = false;
      for (const o of a.objectives) {
        if (o.type !== type) continue;
        if (o.target && o.target !== target) continue;
        if (o.progress >= o.count) continue;
        o.progress = Math.min(o.count, o.progress + count);
        updated = true;
      }
      if (updated) this._checkComplete(a);
    }
  }

  _checkComplete(a) {
    const done = a.objectives.every(o => o.progress >= o.count);
    if (!done) return;
    this.completed.add(a.id);
    // Rewards
    const r = a.def.rewards || {};
    if (r.xp) this.game.player.addXP(r.xp);
    if (r.coins) this.game.economy.addCoins(r.coins);
    if (r.items) for (const it of r.items) this.game.inventory.add(it.id, it.count);
    this.active = this.active.filter(x => x.id !== a.id);
    this.game.hud.toast(`✅ Quest complete: ${a.def.title}`);
    this.game.audio.levelup();
    // Unlock next main quest
    if (a.def.next) this.startMainQuest(a.def.next);
  }

  update(dt) {}
  serialize() {
    return {
      active: this.active.map(a => ({
        id: a.id,
        objectives: a.objectives.map(o => ({ ...o }))
      })),
      completed: [...this.completed]
    };
  }
  deserialize(d) {
    this.completed = new Set(d.completed || []);
    this.active = (d.active || []).map(a => ({
      id: a.id,
      objectives: a.objectives,
      def: this.game.questMap[a.id]
    })).filter(a => a.def);
  }
  }
