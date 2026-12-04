export class DialogueUI {
  constructor(game) {
    this.game = game;
    this.root = document.getElementById('modal-root');
    this.currentNpc = null;
  }
  open(npcId) {
    this.close();
    const data = this.game.data.dialogues[npcId];
    if (!data) return;
    this.currentNpc = npcId;
    const back = document.createElement('div');
    back.className = 'modal-backdrop';
    back.addEventListener('click', e => { if (e.target === back) this.close(); });
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
      <div class="modal-header">
        <span>${data.name}</span>
        <button class="modal-close" data-close>×</button>
      </div>
      <div class="modal-body">
        <p style="margin-bottom:14px;line-height:1.6;color:#ddd">"${data.intro}"</p>
        <div id="dialogue-options" class="col"></div>
      </div>
    `;
    back.appendChild(modal);
    this.root.appendChild(back);
    modal.querySelector('[data-close]').addEventListener('click', () => this.close());
    const opts = modal.querySelector('#dialogue-options');
    const items = [];
    if (this.game.quests.hasAvailableFor(npcId)) {
      items.push({ label: '📜 Accept quest', action: () => { this.game.quests.acceptFrom(npcId); this.game.hud.toast('Quest accepted'); this.close(); } });
    }
    if (npcId === 'merchant') {
      items.push({ label: '💰 Trade (Sell items)', action: () => { this.close(); this.game.invUI.open('inventory'); } });
    }
    items.push({ label: '👋 Farewell', action: () => this.close() });
    for (const it of items) {
      const b = document.createElement('button');
      b.className = 'btn';
      b.textContent = it.label;
      b.addEventListener('click', it.action);
      opts.appendChild(b);
    }
    this.game.audio.open();
  }
  close() { this.root.innerHTML = ''; this.currentNpc = null; }
}
