export class Input {
  constructor(game) {
    this.game = game;
    this.keys = {};
    this.joy = { x: 0, y: 0, active: false };
    this._setupKeys();
    this._setupJoystick();
  }
  _setupKeys() {
    window.addEventListener('keydown', e => {
      this.keys[e.key.toLowerCase()] = true;
      if (['arrowup','arrowdown','arrowleft','arrowright',' '].includes(e.key.toLowerCase())) e.preventDefault();
      if (e.key.toLowerCase() === 'e') this.game.player?.tryChop();
      if (e.key.toLowerCase() === 'f') this.game.player?.tryAttack();
    });
    window.addEventListener('keyup', e => { this.keys[e.key.toLowerCase()] = false; });
  }
  _setupJoystick() {
    const zone = document.getElementById('joystick-zone');
    const base = document.getElementById('joystick-base');
    const stick = document.getElementById('joystick-stick');
    let startX = 0, startY = 0, pointerId = null;
    const MAX = 45;

    zone.addEventListener('touchstart', e => {
      if (pointerId !== null) return;
      const t = e.changedTouches[0];
      pointerId = t.identifier;
      startX = t.clientX; startY = t.clientY;
      base.style.left = startX + 'px';
      base.style.top = startY + 'px';
      base.classList.remove('hidden');
      this.joy.active = true;
      e.preventDefault();
    }, { passive: false });

    zone.addEventListener('touchmove', e => {
      for (const t of e.changedTouches) {
        if (t.identifier !== pointerId) continue;
        let dx = t.clientX - startX;
        let dy = t.clientY - startY;
        const len = Math.hypot(dx, dy);
        if (len > MAX) { dx = dx / len * MAX; dy = dy / len * MAX; }
        stick.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
        this.joy.x = dx / MAX;
        this.joy.y = dy / MAX;
      }
      e.preventDefault();
    }, { passive: false });

    const end = e => {
      for (const t of e.changedTouches) {
        if (t.identifier !== pointerId) continue;
        pointerId = null;
        this.joy.x = 0; this.joy.y = 0; this.joy.active = false;
        base.classList.add('hidden');
        stick.style.transform = 'translate(-50%, -50%)';
      }
    };
    zone.addEventListener('touchend', end);
    zone.addEventListener('touchcancel', end);

    // Mouse fallback
    zone.addEventListener('mousedown', e => {
      pointerId = 'mouse';
      startX = e.clientX; startY = e.clientY;
      base.style.left = startX + 'px'; base.style.top = startY + 'px';
      base.classList.remove('hidden');
      this.joy.active = true;
    });
    window.addEventListener('mousemove', e => {
      if (pointerId !== 'mouse') return;
      let dx = e.clientX - startX, dy = e.clientY - startY;
      const len = Math.hypot(dx, dy);
      if (len > MAX) { dx = dx / len * MAX; dy = dy / len * MAX; }
      stick.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
      this.joy.x = dx / MAX; this.joy.y = dy / MAX;
    });
    window.addEventListener('mouseup', () => {
      if (pointerId !== 'mouse') return;
      pointerId = null;
      this.joy.x = 0; this.joy.y = 0; this.joy.active = false;
      base.classList.add('hidden');
      stick.style.transform = 'translate(-50%, -50%)';
    });
  }
  getMovement() {
    let x = this.joy.x, y = this.joy.y;
    if (this.keys['w'] || this.keys['arrowup']) y -= 1;
    if (this.keys['s'] || this.keys['arrowdown']) y += 1;
    if (this.keys['a'] || this.keys['arrowleft']) x -= 1;
    if (this.keys['d'] || this.keys['arrowright']) x += 1;
    const len = Math.hypot(x, y);
    if (len > 1) { x /= len; y /= len; }
    return { x, y };
  }
    }
