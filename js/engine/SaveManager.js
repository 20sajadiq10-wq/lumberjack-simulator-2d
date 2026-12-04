const PREFIX = 'lj2d_slot_';

export class SaveManager {
  constructor(game) { this.game = game; }

  save(slot = 1) {
    const g = this.game;
    const p = g.player;
    const data = {
      version: 1,
      savedAt: Date.now(),
      player: {
        x: p.x, y: p.y, hp: p.hp, maxHp: p.maxHp,
        stamina: p.stamina, maxStamina: p.maxStamina,
        xp: p.xp, level: p.level, xpNext: p.xpNext,
        skillPoints: p.skillPoints, tool: p.tool
      },
      inventory: g.inventory.serialize(),
      skills: g.skills.serialize(),
      quests: g.quests.serialize(),
      coins: g.economy.coins,
      day: g.day,
      gameTime: g.gameTime,
      weather: g.world.weather.current
    };
    try { localStorage.setItem(PREFIX + slot, JSON.stringify(data)); return true; }
    catch (e) { console.error(e); return false; }
  }

  load(slot = 1) {
    const raw = localStorage.getItem(PREFIX + slot);
    if (!raw) return null;
    try { return JSON.parse(raw); } catch { return null; }
  }

  apply(slot = 1) {
    const d = this.load(slot);
    if (!d) return false;
    const g = this.game;
    const p = g.player;
    Object.assign(p, d.player);
    g.inventory.deserialize(d.inventory);
    g.skills.deserialize(d.skills);
    g.quests.deserialize(d.quests);
    g.economy.coins = d.coins;
    g.day = d.day;
    g.gameTime = d.gameTime;
    g.world.weather.setWeather(d.weather);
    return true;
  }

  listSlots() {
    return [1, 2, 3].map(i => {
      const d = this.load(i);
      return { slot: i, exists: !!d, savedAt: d?.savedAt, level: d?.player?.level };
    });
  }

  delete(slot) { localStorage.removeItem(PREFIX + slot); }
}
