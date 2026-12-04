export class HUD {
  constructor(game) {
    this.game = game;
    this.root = document.getElementById('hud');
    this.hpFill = document.getElementById('hp-fill');
    this.stamFill = document.getElementById('stam-fill');
    this.xpFill = document.getElementById('xp-fill');
    this.hpText = document.getElementById('hp-text');
    this.stamText = document.getElementById('stam-text');
    this.xpText = document.getElementById('xp-text');
    this.coinsEl = document.getElementById('coins');
    this.clockEl = document.getElementById('clock');
    this.weatherEl = document.getElementById('weather-icon');
    this.toastC = document.getElementById('toast-container');
    this._lastCoins = -1;
    this._bindButtons();
  }
  show() { this.root.classList.remove('hidden'); }
  hide() { this.root.classList.add('hidden'); }

  _bindButtons() {
    const bind = (id, fn) => {
      const el = document.getElementById(id);
      el?.addEventListener('click', e => { e.preventDefault(); this.game.audio.click(); fn(); });
      el?.addEventListener('touchstart', e => { e.preventDefault(); this.game.audio.click(); fn(); }, { passive: false });
    };
    bind('btn-inventory', () => this.game.invUI.open('inventory'));
    bind('btn-craft', () => this.game.invUI.open('crafting'));
    bind('btn-quests', () => this.game.menuUI.showQuests());
    bind('btn-skills', () => this.game.menuUI.showSkills());
    bind('btn-menu', () => this.game.menuUI.open());
    bind('btn-chop', () => this.game.player.tryChop());
    bind('btn-action', () => this.game.player.tryAttack());
  }

  update() {
    const p = this.game.player;
    this.hpFill.style.width = (p.hp / p.maxHp * 100) + '%';
    this.hpText.textContent = `${Math.ceil(p.hp)}/${p.maxHp}`;
    this.stamFill.style.width = (p.stamina / p.maxStamina * 100) + '%';
    this.stamText.textContent = `${Math.ceil(p.stamina)}/${p.maxStamina}`;
    this.xpFill.style.width = (p.xp / p.xpNext * 100) + '%';
    this.xpText.textContent = `Lv ${p.level}`;
    if (this._lastCoins !== this.game.economy.coins) {
      this._lastCoins = this.game.economy.coins;
      this.coinsEl.textContent = `🪙 ${this.game.economy.coins}`;
    }
    const t = this.game.gameTime;
    const h = String(Math.floor(t / 60)).padStart(2, '0');
    const m = String(Math.floor(t % 60)).padStart(2, '0');
    this.clockEl.textContent = `${h}:${m}`;
    this.weatherEl.textContent = this.game.world.weather.getIcon();

    // Interaction hint
    const hint = document.getElementById('interact-hint');
    const nearNpc = this.game.world.entities.find(e => e.kind === 'npc' && Math.hypot(e.x - p.x, e.y - p.y) < 60);
    hint.classList.toggle('hidden', !nearNpc);
  }

  toast(msg) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    this.toastC.appendChild(el);
    setTimeout(() => el.remove(), 2200);
  }

  spawnHitNumber(x, y, n, color = '#fff') {
    const el = document.createElement('div');
    el.textContent = n;
    el.style.cssText = `position:absolute;left:${x - this.game.world.camera.x}px;top:${y - this.game.world.camera.y - 30}px;color:${color};font-weight:bold;font-size:14px;text-shadow:1px 1px 0 #000;pointer-events:none;transition:transform 0.6s,opacity 0.6s;`;
    this.root.appendChild(el);
    requestAnimationFrame(() => {
      el.style.transform = 'translateY(-30px)';
      el.style.opacity = '0';
    });
    setTimeout(() => el.remove(), 700);
  }
                                      }
