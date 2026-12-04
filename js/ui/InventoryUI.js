export class InventoryUI {
  constructor(game) {
    this.game = game;
    this.root = document.getElementById('modal-root');
    this.current = null;
    this.selectedSlot = -1;
  }
  open(tab = 'inventory') {
    this.close();
    this.current = tab;
    const back = document.createElement('div');
    back.className = 'modal-backdrop';
    back.addEventListener('click', e => { if (e.target === back) this.close(); });
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
      <div class="modal-header">
        <span>${tab === 'inventory' ? '🎒 Inventory' : '🔨 Crafting'}</span>
        <div class="row">
          <button class="btn secondary" data-tab="inventory">🎒</button>
          <button class="btn secondary" data-tab="crafting">🔨</button>
          <button class="modal-close" data-close>×</button>
        </div>
      </div>
      <div class="modal-body" id="modal-body"></div>
    `;
    back.appendChild(modal);
    this.root.appendChild(back);
    modal.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => this.open(b.dataset.tab)));
    modal.querySelector('[data-close]').addEventListener('click', () => this.close());
    const body = modal.querySelector('#modal-body');
    if (tab === 'inventory') this._renderInventory(body);
    else this._renderCrafting(body);
    this.game.audio.open();
  }
  close() {
    this.root.innerHTML = '';
    this.current = null;
  }
  _renderInventory(body) {
    const inv = this.game.inventory;
    const grid = document.createElement('div');
    grid.className = 'inv-grid';
    inv.slots.forEach((s, i) => {
      const el = document.createElement('div');
      el.className = 'inv-slot';
      if (s) {
        const it = this.game.itemMap[s.id];
        el.innerHTML = `<div class="name">${it?.name || s.id}</div><div>${it?.icon || '❔'}</div><div class="count">${s.count > 1 ? s.count : ''}</div>`;
        el.addEventListener('click', () => this._selectItem(s, body));
      }
      grid.appendChild(el);
    });
    body.innerHTML = '';
    body.appendChild(grid);
    const detail = document.createElement('div');
    detail.className = 'item-detail';
    detail.innerHTML = '<p>Tap an item to view options.</p>';
    body.appendChild(detail);
  }
  _selectItem(slot, body) {
    const it = this.game.itemMap[slot.id];
    const detail = body.querySelector('.item-detail');
    if (!detail) return;
    detail.innerHTML = `
      <h4>${it.icon || ''} ${it.name}</h4>
      <p>${it.desc || ''}</p>
      <p style="color:#D4A017;margin-top:6px">Value: ${it.value || 0} coins</p>
      <div class="row" style="margin-top:10px">
        ${it.value ? `<button class="btn" data-sell>💱 Sell 1</button>` : ''}
        ${it.value ? `<button class="btn secondary" data-sell-all>💱 Sell All</button>` : ''}
      </div>
    `;
    detail.querySelector('[data-sell]')?.addEventListener('click', () => {
      this.game.economy.sellItem(slot.id, 1);
      this.open('inventory');
    });
    detail.querySelector('[data-sell-all]')?.addEventListener('click', () => {
      const c = this.game.inventory.count(slot.id);
      this.game.economy.sellItem(slot.id, c);
      this.open('inventory');
    });
  }
  _renderCrafting(body) {
    body.innerHTML = '';
    const list = document.createElement('div');
    for (const r of this.game.data.recipes) {
      const can = this.game.crafting.canCraft(r);
      const row = document.createElement('div');
      row.className = 'recipe-row' + (can ? ' can-craft' : '');
      const ing = Object.entries(r.ingredients).map(([id, cnt]) => {
        const have = this.game.inventory.count(id);
        const ok = have >= cnt;
        const name = this.game.itemMap[id]?.name || id;
        return `<span class="${ok ? '' : 'missing'}">${name} ${have}/${cnt}</span>`;
      }).join(' • ');
      row.innerHTML = `
        <div>
          <h5>${this.game.itemMap[r.output]?.icon || ''} ${this.game.itemMap[r.output]?.name || r.output} ×${r.count || 1}</h5>
          <div class="ing">${ing}</div>
        </div>
        <button class="btn ${can ? '' : 'secondary'}" ${can ? '' : 'disabled'}>Craft</button>
      `;
      row.querySelector('button').addEventListener('click', () => {
        if (this.game.crafting.craft(r.id)) this.open('crafting');
      });
      list.appendChild(row);
    }
    body.appendChild(list);
  }
                                                       }
