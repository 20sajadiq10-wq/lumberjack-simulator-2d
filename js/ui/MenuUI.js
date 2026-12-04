export class MenuUI {
  constructor(game) {
    this.game = game;
    this.root = document.getElementById('modal-root');
  }
  open() {
    this.root.innerHTML = '';
    const back = document.createElement('div');
    back.className = 'modal-backdrop';
    back.addEventListener('click', e => { if (e.target === back) this.root.innerHTML = ''; });
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
      <div class="modal-header">
        <span>☰ Menu</span>
        <button class="modal-close" data-close>×</button>
      </div>
      <div class="modal-body col">
        <button class="btn" data-action="save">💾 Save Game</button>
        <button class="btn secondary" data-action="load">📂 Load Slot</button>
        <button class="btn secondary" data-action="quests">📜 Quests</button>
        <button class="btn secondary" data-action="skills">⭐ Skills</button>
        <button class="btn secondary" data-action="bestiary">📖 Bestiary</button>
        <button class="btn danger" data-action="restart">🔄 Restart</button>
      </div>
    `;
    back.appendChild(modal);
    this.root.appendChild(back);
    modal.querySelector('[data-close]').addEventListener('click', () => this.root.innerHTML = '');
    modal.querySelector('[data-action="save"]').addEventListener('click', () => this._saveMenu());
    modal.querySelector('[data-action="load"]').addEventListener('click', () => this._loadMenu());
    modal.querySelector('[data-action="quests"]').addEventListener('click', () => this.showQuests());
    modal.querySelector('[data-action="skills"]').addEventListener('click', () => this.showSkills());
    modal.querySelector('[data-action="bestiary"]').addEventListener('click', () => this.showBestiary());
    modal.querySelector('[data-action="restart"]').addEventListener('click', () => {
      if (confirm('Restart? Unsaved progress lost.')) location.reload();
    });
  }
  _saveMenu() {
    this.root.innerHTML = '';
    const back = document.createElement('div');
    back.className = 'modal-backdrop';
    back.addEventListener('click', e => { if (e.target === back) this.root.innerHTML = ''; });
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
      <div class="modal-header"><span>💾 Save</span><button class="modal-close" data-close>×</button></div>
      <div class="modal-body col">
        ${[1, 2, 3].map(i => `<button class="btn" data-slot="${i}">Slot ${i}</button>`).join('')}
      </div>
    `;
    back.appendChild(modal);
    this.root.appendChild(back);
    modal.querySelector('[data-close]').addEventListener('click', () => this.root.innerHTML = '');
    modal.querySelectorAll('[data-slot]').forEach(b => b.addEventListener('click', () => {
      const ok = this.game.save.save(parseInt(b.dataset.slot));
      this.game.hud.toast(ok ? 'Saved!' : 'Save failed');
      this.root.innerHTML = '';
    }));
  }
  _loadMenu() {
    const slots = this.game.save.listSlots();
    this.root.innerHTML = '';
    const back = document.createElement('div');
    back.className = 'modal-backdrop';
    back.addEventListener('click', e => { if (e.target === back) this.root.innerHTML = ''; });
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
      <div class="modal-header"><span>📂 Load</span><button class="modal-close" data-close>×</button></div>
      <div class="modal-body col">
        ${slots.map(s => `<button class="btn ${s.exists ? '' : 'secondary'}" data-slot="${s.slot}" ${s.exists ? '' : 'disabled'}>
          Slot ${s.slot} ${s.exists ? `• Lv ${s.level}` : '• empty'}
        </button>`).join('')}
      </div>
    `;
    back.appendChild(modal);
    this.root.appendChild(back);
    modal.querySelector('[data-close]').addEventListener('click', () => this.root.innerHTML = '');
    modal.querySelectorAll('[data-slot]').forEach(b => b.addEventListener('click', () => {
      if (this.game.save.apply(parseInt(b.dataset.slot))) {
        this.game.hud.toast('Loaded!');
        this.root.innerHTML = '';
      } else this.game.hud.toast('Load failed');
    }));
  }
  showQuests() {
    this.root.innerHTML = '';
    const back = document.createElement('div');
    back.className = 'modal-backdrop';
    back.addEventListener('click', e => { if (e.target === back) this.root.innerHTML = ''; });
    const modal = document.createElement('div');
    modal.className = 'modal';
    const active = this.game.quests.active;
    const html = active.length ? active.map(a => `
      <div style="margin-bottom:12px;padding:10px;background:#2A2A2A;border:2px solid #4A7C3F;border-radius:4px">
        <h4 style="color:#D4A017;font-size:13px;margin-bottom:6px">${a.def.title}</h4>
        <p style="font-size:11px;color:#aaa;margin-bottom:6px">${a.def.desc}</p>
        ${a.objectives.map(o => `
          <div style="font-size:11px;color:${o.progress >= o.count ? '#7BC043' : '#ddd'}">
            ${o.progress >= o.count ? '✓' : '•'} ${o.label} (${o.progress}/${o.count})
          </div>
        `).join('')}
      </div>
    `).join('') : '<p style="color:#aaa">No active quests.</p>';
    modal.innerHTML = `
      <div class="modal-header"><span>📜 Quests</span><button class="modal-close" data-close>×</button></div>
      <div class="modal-body">${html}</div>
    `;
    back.appendChild(modal);
    this.root.appendChild(back);
    modal.querySelector('[data-close]').addEventListener('click', () => this.root.innerHTML = '');
  }
  showSkills() {
    this.root.innerHTML = '';
    const back = document.createElement('div');
    back.className = 'modal-backdrop';
    back.addEventListener('click', e => { if (e.target === back) this.root.innerHTML = ''; });
    const modal = document.createElement('div');
    modal.className = 'modal';
    const sk = this.game.skills.skills;
    modal.innerHTML = `
      <div class="modal-header"><span>⭐ Skills</span><button class="modal-close" data-close>×</button></div>
      <div class="modal-body col">
        <p style="font-size:12px;color:#aaa">Level up skills by using them. Each level gives +10% to that skill's effect.</p>
        ${Object.entries(sk).map(([k, v]) => `
          <div style="padding:8px;background:#2A2A2A;border:2px solid #4A7C3F;border-radius:4px">
            <div style="display:flex;justify-content:space-between;color:#D4A017;font-weight:bold;font-size:12px">
              <span>${k.toUpperCase()}</span><span>Lv ${v.level}</span>
            </div>
            <div style="height:6px;background:#111;margin-top:6px;border-radius:3px;overflow:hidden">
              <div style="height:100%;width:${v.xp / v.xpNext * 100}%;background:#3498db"></div>
            </div>
            <div style="font-size:10px;color:#888;margin-top:4px">${v.xp}/${v.xpNext} XP</div>
          </div>
        `).join('')}
        <p style="margin-top:12px;color:#D4A017;font-size:12px">Points available: ${this.game.player.skillPoints}</p>
      </div>
    `;
    back.appendChild(modal);
    this.root.appendChild(back);
    modal.querySelector('[data-close]').addEventListener('click', () => this.root.innerHTML = '');
  }
  showBestiary() {
    this.root.innerHTML = '';
    const back = document.createElement('div');
    back.className = 'modal-backdrop';
    back.addEventListener('click', e => { if (e.target === back) this.root.innerHTML = ''; });
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
      <div class="modal-header"><span>📖 Bestiary</span><button class="modal-close" data-close>×</button></div>
      <div class="modal-body">
        ${this.game.data.enemies.map(e => `
          <div style="margin-bottom:10px;padding:8px;background:#2A2A2A;border:2px solid #4A7C3F;border-radius:4px">
            <h4 style="color:#D4A017;font-size:13px">${e.name}</h4>
            <p style="font-size:11px;color:#aaa">${e.desc || ''}</p>
          </div>
        `).join('')}
      </div>
    `;
    back.appendChild(modal);
    this.root.appendChild(back);
    modal.querySelector('[data-close]').addEventListener('click', () => this.root.innerHTML = '');
  }
      }
