export class Economy {
  constructor(game) {
    this.game = game;
    this.coins = 50;
  }
  addCoins(n) { this.coins += n; this.game.hud.update(); }
  spend(n) {
    if (this.coins < n) return false;
    this.coins -= n;
    this.game.hud.update();
    return true;
  }
  sellItem(id, count = 1) {
    const it = this.game.itemMap[id];
    if (!it) return false;
    if (!this.game.inventory.has(id, count)) return false;
    this.game.inventory.remove(id, count);
    const total = (it.value || 1) * count;
    this.addCoins(total);
    this.game.hud.toast(`+${total} coins`);
    return true;
  }
  buyItem(id, count = 1) {
    const it = this.game.itemMap[id];
    if (!it) return false;
    const cost = Math.ceil((it.value || 1) * 1.8) * count;
    if (!this.spend(cost)) { this.game.hud.toast('Not enough coins'); return false; }
    this.game.inventory.add(id, count);
    this.game.hud.toast(`-${cost} coins`);
    return true;
  }
}
