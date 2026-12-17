'use strict';

const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const W = 800;
const H = 600;

// â”€â”€ Input â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const keys = {};
const justPressed = {};

window.addEventListener('keydown', e => {
  justPressed[e.code] = !keys[e.code];
  keys[e.code] = true;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code))
    e.preventDefault();
});
window.addEventListener('keyup', e => { keys[e.code] = false; });

function pressed(code) {
  const val = justPressed[code];
  justPressed[code] = false;
  return val;
}

// â”€â”€ Utils â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const wrap  = (v, max) => ((v % max) + max) % max;
const dist  = (a, b)   => Math.hypot(a.x - b.x, a.y - b.y);
const rand  = (min, max) => min + Math.random() * (max - min);
const randInt = (min, max) => Math.floor(rand(min, max + 1));

// â”€â”€ Bullet â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
class Bullet {
  constructor(x, y, angle) {
    this.x = x;
    this.y = y;
    const SPEED = 520;
    this.vx = Math.cos(angle) * SPEED;
    this.vy = Math.sin(angle) * SPEED;
    this.ttl  = 1.1;
    this.radius = 2;
    this.dead = false;
  }

  update(dt) {
    this.x = wrap(this.x + this.vx * dt, W);
    this.y = wrap(this.y + this.vy * dt, H);
    this.ttl -= dt;
    if (this.ttl <= 0) this.dead = true;
  }

  draw() {
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

// â”€â”€ Asteroid â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const RADII  = [0, 16, 30, 50];   // por tamaÃ±o 1, 2, 3
const SPEEDS = [0, 85, 55, 32];   // velocidad base por tamaÃ±o
const POINTS = [0, 100, 50, 20];  // puntos por tamaÃ±o

// â”€â”€ Estrella fugaz â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const SHOOTING_STAR_SPAWN_MIN = 6;
const SHOOTING_STAR_SPAWN_MAX = 12;
const SHOOTING_STAR_POINTS = { 1: 100, 2: 150 };
const SHOOTING_STAR_SPEED  = { 1: 330, 2: 280 };
const SHOOTING_STAR_RADIUS = { 1: 8, 2: 14 };
const SHOOTING_STAR_TTL    = { 1: [1.8, 2.8], 2: [3.0, 4.2] };

// â”€â”€ Power-ups â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const POWERUP_SPEED_MULT = 2;
const POWERUP_SPEED_DURATION = 5;
const POWERUP_TRIPLE_DURATION = 5;
const POWERUP_TTL = 10;
const POWERUP_RADIUS = 12;
const POWERUP_DROP_CHANCE = 0.18;

// ── Power-up: Escudo ──────────────────────────────────────────────────────────
const POWERUP_SHIELD_DURATION = 8;

class Asteroid {
  constructor(x, y, size = 3, type = 'normal', velocity = null) {
    this.x    = x;
    this.y    = y;
    this.size = size;
    this.type = type;
    this.dead = false;
    this.ttl  = null;
    this.maxTtl = null;

    if (type === 'shootingStar') {
      this.radius = SHOOTING_STAR_RADIUS[size];
      this.scoreValue = SHOOTING_STAR_POINTS[size] || 100;
      const angle = velocity ? Math.atan2(velocity.vy, velocity.vx) : rand(0, Math.PI * 2);
      const speed = SHOOTING_STAR_SPEED[size] + rand(-20, 20);
      this.vx = velocity ? velocity.vx : Math.cos(angle) * speed;
      this.vy = velocity ? velocity.vy : Math.sin(angle) * speed;
      // Si nos pasan velocidad (hijas), normalizar a la velocidad propia del tamaÃ±o
      if (velocity) {
        const mag = Math.hypot(this.vx, this.vy) || 1;
        this.vx = (this.vx / mag) * speed;
        this.vy = (this.vy / mag) * speed;
      }
      this.rotSpeed = rand(-0.4, 0.4);
      this.rot = Math.atan2(this.vy, this.vx);
      const ttlRange = SHOOTING_STAR_TTL[size] || [2, 3];
      this.ttl = rand(ttlRange[0], ttlRange[1]);
      this.maxTtl = this.ttl;
      this.verts = [];
    } else {
      this.radius = RADII[size];
      this.scoreValue = POINTS[size];

      const angle = rand(0, Math.PI * 2);
      const speed = SPEEDS[size] + rand(-15, 15);
      this.vx = Math.cos(angle) * speed;
      this.vy = Math.sin(angle) * speed;
      this.rotSpeed = rand(-1.2, 1.2);
      this.rot = rand(0, Math.PI * 2);

      // PolÃ­gono irregular
      const n = randInt(8, 13);
      this.verts = [];
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const r = this.radius * rand(0.6, 1.0);
        this.verts.push([Math.cos(a) * r, Math.sin(a) * r]);
      }
    }
  }

  update(dt) {
    this.x   = wrap(this.x + this.vx * dt, W);
    this.y   = wrap(this.y + this.vy * dt, H);
    this.rot += this.rotSpeed * dt;
    if (this.ttl !== null) {
      this.ttl -= dt;
      if (this.ttl <= 0) this.dead = true;
    }
  }

  split() {
    if (this.size <= 1) return [];
    if (this.type === 'shootingStar') {
      const base = Math.atan2(this.vy, this.vx);
      const spread = 0.45;
      const speed = SHOOTING_STAR_SPEED[this.size - 1] + rand(-20, 20);
      return [ -spread, spread ].map(offset => {
        const a = base + offset;
        return new Asteroid(this.x, this.y, this.size - 1, 'shootingStar', {
          vx: Math.cos(a) * speed,
          vy: Math.sin(a) * speed,
        });
      });
    }
    return [
      new Asteroid(this.x, this.y, this.size - 1),
      new Asteroid(this.x, this.y, this.size - 1),
    ];
  }

  draw() {
    if (this.type === 'shootingStar') {
      const fade = this.ttl !== null && this.maxTtl ? Math.min(1, this.ttl / 0.5) : 1;
      const alpha = Math.max(0.25, fade);
      const ang = Math.atan2(this.vy, this.vx);
      const tail = this.radius * 3.2;

      ctx.save();
      ctx.translate(this.x, this.y);

      // Estela
      ctx.strokeStyle = `rgba(255, 220, 120, ${0.75 * alpha})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-Math.cos(ang) * this.radius * 0.5, -Math.sin(ang) * this.radius * 0.5);
      ctx.lineTo(-Math.cos(ang) * tail, -Math.sin(ang) * tail);
      ctx.stroke();

      // Halo
      ctx.strokeStyle = `rgba(255, 245, 180, ${0.35 * alpha})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, this.radius + 2, 0, Math.PI * 2);
      ctx.stroke();

      // NÃºcleo
      ctx.fillStyle = `rgba(255, 255, 230, ${alpha})`;
      ctx.beginPath();
      ctx.arc(0, 0, this.radius * 0.55, 0, Math.PI * 2);
      ctx.fill();

      // Contorno tipo diamante
      ctx.strokeStyle = `rgba(255, 235, 140, ${alpha})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * this.radius, Math.sin(ang) * this.radius);
      ctx.lineTo(Math.cos(ang + Math.PI * 0.75) * this.radius * 0.8, Math.sin(ang + Math.PI * 0.75) * this.radius * 0.8);
      ctx.lineTo(-Math.cos(ang) * this.radius * 0.6, -Math.sin(ang) * this.radius * 0.6);
      ctx.lineTo(Math.cos(ang - Math.PI * 0.75) * this.radius * 0.8, Math.sin(ang - Math.PI * 0.75) * this.radius * 0.8);
      ctx.closePath();
      ctx.stroke();

      ctx.restore();
      return;
    }

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rot);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth   = 1.5;
    ctx.lineJoin    = 'round';
    ctx.beginPath();
    ctx.moveTo(this.verts[0][0], this.verts[0][1]);
    for (let i = 1; i < this.verts.length; i++)
      ctx.lineTo(this.verts[i][0], this.verts[i][1]);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }
}

// â”€â”€ Skins de nave â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const SHIP_SKINS = [
  { id: 'classic',  name: 'CLASICA',  stroke: '#ffffff', thrust: 'rgba(255, 130, 0, 0.85)',   thrustBoost: 'rgba(120, 220, 255, 0.9)',  boost: 'rgba(120, 220, 255, 0.55)', shape: 'classic', scale: 1, scoreMult: 1 },
  { id: 'neon',     name: 'NEON',     stroke: '#00f5ff', thrust: 'rgba(255, 0, 255, 0.9)',    thrustBoost: 'rgba(120, 255, 255, 0.95)', boost: 'rgba(0, 245, 255, 0.6)',    shape: 'delta',   scale: 1, scoreMult: 1 },
  { id: 'military', name: 'MILITAR',  stroke: '#9acd32', thrust: 'rgba(255, 180, 60, 0.9)',   thrustBoost: 'rgba(180, 255, 120, 0.95)', boost: 'rgba(154, 205, 50, 0.55)',  shape: 'classic', scale: 1, scoreMult: 1 },
  { id: 'retro',    name: 'RETRO',    stroke: '#ffcc66', thrust: 'rgba(255, 120, 50, 0.9)',   thrustBoost: 'rgba(255, 245, 150, 0.95)', boost: 'rgba(255, 204, 102, 0.55)', shape: 'twin',    scale: 1, scoreMult: 1 },
  { id: 'purple',   name: 'MORADA',   stroke: '#c06bff', thrust: 'rgba(255, 120, 220, 0.9)',  thrustBoost: 'rgba(220, 170, 255, 0.95)', boost: 'rgba(192, 107, 255, 0.6)',  shape: 'classic', scale: 2, scoreMult: 2 },
];
let selectedSkinIndex = 0;
const currentSkin = () => SHIP_SKINS[selectedSkinIndex];

// â”€â”€ Ship â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
class Ship {
  constructor() { this.reset(); }

  get scale() { return currentSkin().scale || 1; }

  reset() {
    this.x      = W / 2;
    this.y      = H / 2;
    this.angle  = -Math.PI / 2;
    this.vx     = 0;
    this.vy     = 0;
    this.radius = 12 * this.scale;
    this.thrusting     = false;
    this.invincible    = 3;
    this.shootCooldown = 0;
    this.speedBoost    = 0;
    this.tripleShot    = 0;
    this.shield        = 0;
    this.dead          = false;
  }

  update(dt) {
    if (this.dead) return;
    if (this.invincible    > 0) this.invincible    -= dt;
    if (this.shootCooldown > 0) this.shootCooldown -= dt;
    if (this.speedBoost    > 0) this.speedBoost    -= dt;
    if (this.tripleShot    > 0) this.tripleShot    -= dt;
    if (this.shield        > 0) this.shield        -= dt;

    const ROT   = 3.5;   // rad/s
    const THRUST = 260 * (this.speedBoost > 0 ? POWERUP_SPEED_MULT : 1);  // px/sÂ²
    const DRAG   = 0.987;

    if (keys['ArrowLeft'])  this.angle -= ROT * dt;
    if (keys['ArrowRight']) this.angle += ROT * dt;

    this.thrusting = !!keys['ArrowUp'];
    if (this.thrusting) {
      this.vx += Math.cos(this.angle) * THRUST * dt;
      this.vy += Math.sin(this.angle) * THRUST * dt;
    }

    this.vx *= DRAG;
    this.vy *= DRAG;
    this.x = wrap(this.x + this.vx * dt, W);
    this.y = wrap(this.y + this.vy * dt, H);
  }

  tryShoot() {
    if (this.shootCooldown > 0 || this.dead) return [];
    this.shootCooldown = 0.2;
    const NOSE = 21 * this.scale;
    const ox = this.x + Math.cos(this.angle) * NOSE;
    const oy = this.y + Math.sin(this.angle) * NOSE;
    if (this.tripleShot > 0) {
      const spread = 0.26; // ~15Â° por lado
      return [-spread, 0, spread].map(offset => new Bullet(ox, oy, this.angle + offset));
    }
    return [new Bullet(ox, oy, this.angle)];
  }

  draw() {
    if (this.dead) return;
    // Parpadeo durante invencibilidad de reapariciÃ³n
    if (this.invincible > 0 && Math.floor(this.invincible * 8) % 2 === 0) return;

    const skin = currentSkin();
    const s = this.scale;

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    // Escudo activo
    if (this.shield > 0) {
      ctx.strokeStyle = 'rgba(125, 255, 178, 0.85)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, this.radius + 10, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Indicador visual de boost de velocidad
    if (this.speedBoost > 0) {
      ctx.strokeStyle = skin.boost;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, this.radius + 6, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Indicador visual de triple disparo
    if (this.tripleShot > 0) {
      ctx.strokeStyle = 'rgba(255, 180, 80, 0.55)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, this.radius + 9, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.strokeStyle = skin.stroke;
    ctx.lineWidth   = 1.5;
    ctx.lineJoin    = 'round';

    // Silueta segÃºn skin
    ctx.beginPath();
    if (skin.shape === 'delta') {
      ctx.moveTo( 20 * s,  0);       // nariz
      ctx.lineTo(-12 * s, -11 * s);  // ala izquierda
      ctx.lineTo( -4 * s,  0);       // muesca trasera
      ctx.lineTo(-12 * s,  11 * s);  // ala derecha
    } else if (skin.shape === 'twin') {
      ctx.moveTo( 20 * s,  0);       // nariz
      ctx.lineTo(-10 * s, -10 * s);  // ala izquierda
      ctx.lineTo( -6 * s, -3 * s);   // muesca izq
      ctx.lineTo(-12 * s,  0);       // cola
      ctx.lineTo( -6 * s,  3 * s);   // muesca der
      ctx.lineTo(-10 * s,  10 * s);  // ala derecha
    } else {
      ctx.moveTo( 20 * s,  0);       // nariz
      ctx.lineTo(-12 * s, -9 * s);   // ala izquierda
      ctx.lineTo( -7 * s,  0);       // muesca trasera
      ctx.lineTo(-12 * s,  9 * s);   // ala derecha
    }
    ctx.closePath();
    ctx.stroke();

    // Llama del propulsor
    if (this.thrusting && Math.random() > 0.35) {
      const flameLen = (6 + rand(6, 14)) * s;
      ctx.strokeStyle = this.speedBoost > 0 ? skin.thrustBoost : skin.thrust;
      if (skin.shape === 'twin') {
        ctx.beginPath();
        ctx.moveTo(-9 * s, -5 * s);
        ctx.lineTo(-9 * s - flameLen * 0.8, -4 * s);
        ctx.lineTo(-9 * s, -3 * s);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-9 * s, 3 * s);
        ctx.lineTo(-9 * s - flameLen * 0.8, 4 * s);
        ctx.lineTo(-9 * s, 5 * s);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(-8 * s, -4 * s);
        ctx.lineTo(-8 * s - flameLen, 0);
        ctx.lineTo(-8 * s,  4 * s);
        ctx.stroke();
      }
    }

    ctx.restore();
  }
}

// â”€â”€ PartÃ­culas (explosiÃ³n) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
class Particle {
  constructor(x, y) {
    this.x  = x;
    this.y  = y;
    const angle = rand(0, Math.PI * 2);
    const speed = rand(30, 130);
    this.vx   = Math.cos(angle) * speed;
    this.vy   = Math.sin(angle) * speed;
    this.life = rand(0.4, 1.1);
    this.ttl  = this.life;
    this.dead = false;
  }

  update(dt) {
    this.x  += this.vx * dt;
    this.y  += this.vy * dt;
    this.ttl -= dt;
    if (this.ttl <= 0) this.dead = true;
  }

  draw() {
    const alpha = this.ttl / this.life;
    ctx.strokeStyle = `rgba(255,255,255,${alpha.toFixed(2)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    ctx.lineTo(this.x - this.vx * 0.05, this.y - this.vy * 0.05);
    ctx.stroke();
  }
}

// â”€â”€ Power-up (recogible) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
class PowerUp {
  constructor(x, y, type = 'speed') {
    this.x = x;
    this.y = y;
    this.type = type;
    this.radius = POWERUP_RADIUS;
    this.ttl = POWERUP_TTL;
    this.age = 0;
    this.dead = false;
  }

  update(dt) {
    this.age += dt;
    this.ttl -= dt;
    if (this.ttl <= 0) this.dead = true;
  }

  draw() {
    // Parpadeo suave cuando está por expirar
    if (this.ttl < 2 && Math.floor(this.ttl * 10) % 2 === 0) return;

    const pulse = 1 + Math.sin(this.age * 5) * 0.08;
    const color = this.type === 'shield' ? '#7dffb2' : (this.type === 'triple' ? '#ffb450' : '#7fdcff');
    const label = this.type === 'shield' ? 'E' : (this.type === 'triple' ? 'T' : 'V');
    ctx.save();
    ctx.translate(this.x, this.y);

    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius * pulse, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, 1);
    ctx.restore();
  }
}

// â”€â”€ Estado del juego â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
let ship, bullets, asteroids, particles, powerUps;
let score, lives, level;
let state;      // 'playing' | 'dead' | 'gameover'
let deadTimer;
let shootingStarTimer;

function spawnAsteroids(count) {
  const SAFE_DIST = 130;
  for (let i = 0; i < count; i++) {
    let x, y;
    do {
      x = rand(0, W);
      y = rand(0, H);
    } while (Math.hypot(x - W / 2, y - H / 2) < SAFE_DIST);
    asteroids.push(new Asteroid(x, y, 3));
  }
}

function spawnShootingStar() {
  // Aparece desde un borde y cruza hacia el interior
  const edge = randInt(0, 3);
  let x, y;
  const margin = 20;
  if (edge === 0) { x = -margin; y = rand(0, H); }
  else if (edge === 1) { x = W + margin; y = rand(0, H); }
  else if (edge === 2) { x = rand(0, W); y = -margin; }
  else { x = rand(0, W); y = H + margin; }

  const targetX = rand(W * 0.2, W * 0.8);
  const targetY = rand(H * 0.2, H * 0.8);
  const angle = Math.atan2(targetY - y, targetX - x);
  const speed = SHOOTING_STAR_SPEED[2] + rand(-20, 20);
  asteroids.push(new Asteroid(x, y, 2, 'shootingStar', {
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
  }));
}

function initGame() {
  ship      = new Ship();
  bullets   = [];
  asteroids = [];
  particles = [];
  powerUps  = [];
  score  = 0;
  lives  = 3;
  level  = 1;
  state  = 'playing';
  shootingStarTimer = rand(SHOOTING_STAR_SPAWN_MIN, SHOOTING_STAR_SPAWN_MAX);
  spawnAsteroids(4);
}

function nextLevel() {
  level++;
  bullets   = [];
  particles = [];
  powerUps  = [];
  ship.reset();
  shootingStarTimer = rand(SHOOTING_STAR_SPAWN_MIN, SHOOTING_STAR_SPAWN_MAX);
  spawnAsteroids(3 + level);
}

function explode(x, y, count = 8) {
  for (let i = 0; i < count; i++) particles.push(new Particle(x, y));
}

function spawnPowerUp(x, y) {
  const roll = Math.random();
  const type = roll < 1 / 3 ? 'speed' : (roll < 2 / 3 ? 'triple' : 'shield');
  powerUps.push(new PowerUp(x, y, type));
}

function destroyAsteroid(a, outSplits) {
  a.dead = true;
  const base = a.scoreValue != null ? a.scoreValue : POINTS[a.size];
  score += base * (currentSkin().scoreMult || 1);
  explode(a.x, a.y, a.size * 5);
  // La estrella fugaz no suelta power-up (es un bonus temporal)
  if (a.type !== 'shootingStar' && Math.random() < POWERUP_DROP_CHANCE) {
    spawnPowerUp(a.x, a.y);
  }
  outSplits.push(...a.split());
}

function killShip() {
  explode(ship.x, ship.y, 14);
  ship.dead = true;
  lives--;
  if (lives <= 0) {
    state = 'gameover';
  } else {
    state     = 'dead';
    deadTimer = 2;
  }
}

// â”€â”€ Update â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function update(dt) {
  // Cambio de skin (disponible en cualquier estado)
  if (pressed('KeyC')) {
    selectedSkinIndex = (selectedSkinIndex + 1) % SHIP_SKINS.length;
    if (ship) ship.radius = 12 * ship.scale;
  }

  if (state === 'gameover') {
    if (pressed('Space')) initGame();
    particles.forEach(p => p.update(dt));
    particles = particles.filter(p => !p.dead);
    return;
  }

  if (state === 'dead') {
    deadTimer -= dt;
    particles.forEach(p => p.update(dt));
    particles = particles.filter(p => !p.dead);
    asteroids.forEach(a => a.update(dt));
    powerUps.forEach(p => p.update(dt));
    powerUps = powerUps.filter(p => !p.dead);
    if (deadTimer <= 0) { state = 'playing'; ship.reset(); }
    return;
  }

  // Disparar
  if (pressed('Space')) {
    bullets.push(...ship.tryShoot());
  }

  // ApariciÃ³n de estrella fugaz (rÃ¡pida, temporal)
  shootingStarTimer -= dt;
  if (shootingStarTimer <= 0) {
    spawnShootingStar();
    shootingStarTimer = rand(SHOOTING_STAR_SPAWN_MIN, SHOOTING_STAR_SPAWN_MAX);
  }

  ship.update(dt);
  bullets.forEach(b => b.update(dt));
  asteroids.forEach(a => a.update(dt));
  particles.forEach(p => p.update(dt));
  powerUps.forEach(p => p.update(dt));

  bullets   = bullets.filter(b => !b.dead);
  particles = particles.filter(p => !p.dead);
  powerUps  = powerUps.filter(p => !p.dead);

  // Bala vs asteroide
  const newAsteroids = [];
  for (const b of bullets) {
    for (const a of asteroids) {
      if (!a.dead && !b.dead && dist(b, a) < a.radius) {
        b.dead = true;
        destroyAsteroid(a, newAsteroids);
      }
    }
  }
  asteroids = asteroids.filter(a => !a.dead).concat(newAsteroids);
  bullets   = bullets.filter(b => !b.dead);

  // Nave vs power-up
  for (const p of powerUps) {
    if (!p.dead && !ship.dead && dist(ship, p) < ship.radius + p.radius) {
      p.dead = true;
      if (p.type === 'speed') ship.speedBoost = POWERUP_SPEED_DURATION;
      if (p.type === 'triple') ship.tripleShot = POWERUP_TRIPLE_DURATION;
      if (p.type === 'shield') ship.shield = POWERUP_SHIELD_DURATION;
    }
  }
  powerUps = powerUps.filter(p => !p.dead);

  // Nave vs asteroide
  if (ship.invincible <= 0) {
    const shieldAsteroidSplits = [];
    for (const a of asteroids) {
      if (!a.dead && !ship.dead && dist(ship, a) < ship.radius + a.radius * 0.82) {
        if (ship.shield > 0) {
          ship.shield = 0;
          destroyAsteroid(a, shieldAsteroidSplits);
        } else {
          killShip();
          break;
        }
      }
    }
    if (shieldAsteroidSplits.length > 0) {
      asteroids = asteroids.filter(a => !a.dead).concat(shieldAsteroidSplits);
    }
  }

  // Nivel completado
  if (asteroids.length === 0) nextLevel();
}

// â”€â”€ Draw â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function drawLifeIcon(x, y) {
  const skin = currentSkin();
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-Math.PI / 2);
  ctx.strokeStyle = skin.stroke;
  ctx.lineWidth   = 1.2;
  ctx.lineJoin    = 'round';
  ctx.beginPath();
  if (skin.shape === 'delta') {
    ctx.moveTo( 9,  0);
    ctx.lineTo(-6, -6);
    ctx.lineTo(-2,  0);
    ctx.lineTo(-6,  6);
  } else if (skin.shape === 'twin') {
    ctx.moveTo( 9,  0);
    ctx.lineTo(-5, -5.5);
    ctx.lineTo(-3, -2);
    ctx.lineTo(-6,  0);
    ctx.lineTo(-3,  2);
    ctx.lineTo(-5,  5.5);
  } else {
    ctx.moveTo( 9,  0);
    ctx.lineTo(-6, -5);
    ctx.lineTo(-3,  0);
    ctx.lineTo(-6,  5);
  }
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

function drawHUD() {
  const skin = currentSkin();
  ctx.fillStyle = '#fff';
  ctx.font = '15px monospace';

  ctx.textAlign = 'left';
  ctx.fillText(`SCORE  ${score}`, 14, 26);

  ctx.textAlign = 'center';
  ctx.fillText(`NIVEL ${level}`, W / 2, 26);

  for (let i = 0; i < lives; i++)
    drawLifeIcon(W - 16 - i * 22, 18);

  ctx.textAlign = 'left';
  ctx.fillStyle = skin.stroke;
  ctx.fillText(`NAVE ${skin.name}  (C)`, 14, H - 14);

  let hudY = 46;
  if (ship.speedBoost > 0) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#7fdcff';
    ctx.fillText(`VELOCIDAD ${Math.ceil(ship.speedBoost)}s`, 14, hudY);
    hudY += 18;
  }
  if (ship.shield > 0) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#7dffb2';
    ctx.fillText(`ESCUDO ${Math.ceil(ship.shield)}s`, 14, hudY);
    hudY += 18;
  }
  if (ship.tripleShot > 0) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffb450';
    ctx.fillText(`TRIPLE ${Math.ceil(ship.tripleShot)}s`, 14, hudY);
  }
}

function drawOverlay(title, sub) {
  ctx.textAlign   = 'center';
  ctx.fillStyle   = '#fff';
  ctx.font        = 'bold 46px monospace';
  ctx.fillText(title, W / 2, H / 2 - 18);
  ctx.font        = '18px monospace';
  ctx.fillStyle   = 'rgba(255,255,255,0.65)';
  ctx.fillText(sub, W / 2, H / 2 + 22);
  ctx.font        = '14px monospace';
  ctx.fillStyle   = 'rgba(255,255,255,0.45)';
  ctx.fillText('C: CAMBIAR SKIN', W / 2, H / 2 + 50);
}

function draw() {
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W, H);

  particles.forEach(p => p.draw());
  asteroids.forEach(a => a.draw());
  powerUps.forEach(p => p.draw());
  bullets.forEach(b => b.draw());
  ship.draw();

  drawHUD();

  if (state === 'gameover')
    drawOverlay('GAME OVER', `PUNTAJE: ${score}   â€”   ESPACIO PARA REINICIAR`);
}

// â”€â”€ Loop principal â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
let lastTime = null;

function loop(ts) {
  const dt = lastTime === null ? 0 : Math.min((ts - lastTime) / 1000, 0.05);
  lastTime = ts;
  update(dt);
  draw();
  requestAnimationFrame(loop);
}

initGame();
requestAnimationFrame(loop);
