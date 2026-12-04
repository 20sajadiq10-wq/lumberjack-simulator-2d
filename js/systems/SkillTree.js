export class SkillTree {
  constructor(game) {
    this.game = game;
    this.skills = {
      chopping: { level: 0, xp: 0, xpNext: 20 },
      foraging: { level: 0, xp: 0, xpNext: 20 },
      combat:   { level: 0, xp: 0, xpNext: 20 },
      crafting: { level: 0, xp: 0, xpNext: 20 },
      stamina:  { level: 0, xp: 0, xpNext: 20 }
    };
  }
  addXP(tree, amount) {
    const s = this.skills[tree];
    if (!s) return;
    s.xp += amount;
    while (s.xp >= s.xpNext) {
      s.xp -= s.xpNext;
      s.level++;
      s.xpNext = Math.floor(s.xpNext * 1.4);
      this.game.hud.toast(`🌿 ${tree} Lv ${s.level}`);
    }
  }
  getMultiplier(tree) {
    const s = this.skills[tree];
    return 1 + (s?.level || 0) * 0.1;
  }
  serialize() { return this.skills; }
  deserialize(d) { if (d) this.skills = d; }
}
