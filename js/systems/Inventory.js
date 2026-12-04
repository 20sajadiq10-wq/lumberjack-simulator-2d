const SLOTS = 30;

export class Inventory {
  constructor(game) {
    this.game = game;
    this.slots = new Array(SLOTS).fill(null); // {id, count}
  }
  add(id, count = 1) {
    const stack = this.game.itemMap[id]?.stack || 99;
    // Try to stack
    for (const s of this.slots) {
      if (s && s.id === id && s.count < stack) {
        const add = Math.min(count, stack - s.count);
        s.count += add;
        count -= add;
        if (count <= 0) return true;
      }
    }
    // Empty slot
    for (let i = 0; i < this.slots.length; i++) {
      if (!this.slots[i]) {
        this.slots[i] = { id, count: Math.min(count, stack) };
        count -= this.slots[i].count;
        if (count <= 0) return true;
      }
    }
    return count === 0;
  }
  remove(id, count = 1) {
    let need = count;
    for (const s of this.slots) {
      if (s && s.id === id) {
        const take = Math.min(need, s.count);
        s.count -= take;
        need -= take;
        if (s.count <= 0) {
          const i = this.slots.indexOf(s);
          this.slots[i] = null;
        }
        if (need <= 0) return true;
      }
    }
    return false;
  }
  count(id) {
    let n = 0;
    for (const s of this.slots) if (s && s.id === id) n += s.count;
    return n;
  }
  has(id, count = 1) { return this.count(id) >= count; }
  serialize() { return this.slots.map(s => s ? { ...s } : null); }
  deserialize(arr) {
    this.slots = new Array(SLOTS).fill(null);
    for (let i = 0; i < Math.min(arr.length, SLOTS); i++) this.slots[i] = arr[i];
  }
}
