export class Weather {
  constructor(game) {
    this.game = game;
    this.current = 'clear';
    this.timer = 60;
    this.types = ['clear', 'clear', 'clear', 'rain', 'fog', 'snow'];
    this.particles = [];
  }
  setWeather(type) { this.current = type; this.particles = []; }
  update(dt) {
    this.timer -= dt;
    if (this.timer <= 0) {
      this.timer = 120 + Math.random() * 180; // 2-5 min real
      this.current = this.types[Math.floor(Math.random() * this.types.length)];
      this.game.hud?.toast('Weather: ' + this.current);
    }
    // Particles
    if (this.current === 'rain' || this.current === 'snow') {
      const R = this.game.renderer;
      if (this.particles.length < 120) {
        this.particles.push({
          x: Math.random() * R.width,
          y: -10,
          vx: this.current === 'rain' ? -60 : (Math.random() - 0.5) * 20,
          vy: this.current === 'rain' ? 400 : 60,
          life: 3
        });
      }
      for (const p of this.particles) {
        p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
      }
      this.particles = this.particles.filter(p => p.life > 0 && p.y < R.height + 20);
    }
  }
  draw(r) {
    if (this.current === 'rain') {
      for (const p of this.particles) r.rect(p.x, p.y, 2, 6, 'rgba(150,180,220,0.6)');
    } else if (this.current === 'snow') {
      for (const p of this.particles) r.rect(p.x, p.y, 3, 3, 'rgba(255,255,255,0.8)');
    } else if (this.current === 'fog') {
      const g = r.ctx.createLinearGradient(0, 0, 0, r.height);
      g.addColorStop(0, 'rgba(200,220,230,0.35)');
      g.addColorStop(1, 'rgba(200,220,230,0.15)');
      r.ctx.fillStyle = g;
      r.ctx.fillRect(0, 0, r.width, r.height);
    }
  }
  getIcon() {
    return { clear: '☀️', rain: '🌧️', fog: '🌫️', snow: '❄️' }[this.current] || '☀️';
  }
  }
