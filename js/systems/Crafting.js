export class Crafting {
  constructor(game) { this.game = game; this.recipes = game.data.recipes; }
  canCraft(recipe) {
    for (const [id, cnt] of Object.entries(recipe.ingredients)) {
      if (!this.game.inventory.has(id, cnt)) return false;
    }
    if (recipe.station) {
      // Simplification: assume unlocked if any structure built (future)
    }
    return true;
  }
  craft(recipeId) {
    const recipe = this.recipes.find(r => r.id === recipeId);
    if (!recipe) return false;
    if (!this.canCraft(recipe)) { this.game.hud.toast('Missing ingredients'); return false; }
    for (const [id, cnt] of Object.entries(recipe.ingredients)) {
      this.game.inventory.remove(id, cnt);
    }
    this.game.inventory.add(recipe.output, recipe.count || 1);
    this.game.player.addXP(recipe.xp || 5);
    this.game.skills.addXP('crafting', 3);
    this.game.quests.notify('craft_item', 1, recipe.output);
    this.game.audio.pickup();
    this.game.hud.toast(`Crafted: ${this.game.itemMap[recipe.output]?.name || recipe.output}`);
    return true;
  }
}
