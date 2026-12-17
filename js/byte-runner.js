/**
 * TI Quest - Arcade de Acción 2.5D Mejorado
 * Contiene dos juegos independientes con gráficos 2.5D, amplia variedad aleatoria de enemigos
 * y autopista escalable en Cortafuegos Galáctico (3 carriles en Novato/Intermedio, 4 en Avanzado, 5 en Experto):
 *   1) 'dino'  -> Byte Runner: Dino Sin Conexión
 *   2) 'space' -> Cortafuegos Galáctico
 */
(function () {
  'use strict';

  window.TIQuest = window.TIQuest || {};

  const LEVEL_CFG = {
    dino: {
      Novato:     { targetPts: 2500,  lives: 3, baseSpeed: 315, scoreRate: 210, xpCap: 160, spawnMul: 1.0,  lanes: 1, label: 'Meta 2,500 pts · 3 escudos' },
      Intermedio: { targetPts: 5000,  lives: 2, baseSpeed: 370, scoreRate: 235, xpCap: 185, spawnMul: 1.15, lanes: 1, label: 'Meta 5,000 pts · 2 escudos' },
      Avanzado:   { targetPts: 8000,  lives: 2, baseSpeed: 425, scoreRate: 260, xpCap: 215, spawnMul: 1.28, lanes: 1, label: 'Meta 8,000 pts · 2 escudos' },
      Experto:    { targetPts: 12000, lives: 1, baseSpeed: 475, scoreRate: 290, xpCap: 250, spawnMul: 1.42, lanes: 1, label: 'Meta 12,000 pts · 1 escudo · Turbo' }
    },
    space: {
      Novato:     { targetPts: 2500,  lives: 3, baseSpeed: 320, scoreRate: 185, xpCap: 165, spawnMul: 1.0,  lanes: 3, label: '3 carriles · Meta 2,500 pts · 3 escudos' },
      Intermedio: { targetPts: 5000,  lives: 2, baseSpeed: 375, scoreRate: 215, xpCap: 190, spawnMul: 1.16, lanes: 3, label: '3 carriles · Meta 5,000 pts · 2 escudos' },
      Avanzado:   { targetPts: 8000,  lives: 2, baseSpeed: 425, scoreRate: 245, xpCap: 220, spawnMul: 1.3,  lanes: 4, label: '4 carriles · Meta 8,000 pts · 2 escudos' },
      Experto:    { targetPts: 12000, lives: 1, baseSpeed: 475, scoreRate: 275, xpCap: 255, spawnMul: 1.45, lanes: 5, label: '5 carriles · Meta 12,000 pts · 1 escudo' }
    }
  };

  const LANE_SETS = {
    3: {
      roadLeft: 0.16,
      roadRight: 0.84,
      centers: [0.28, 0.50, 0.72],
      labels: ['LAN-1', 'BUS-2', 'WAN-3']
    },
    4: {
      roadLeft: 0.105,
      roadRight: 0.895,
      centers: [0.21, 0.40, 0.60, 0.79],
      labels: ['LAN-1', 'BUS-2', 'CORE-3', 'WAN-4']
    },
    5: {
      roadLeft: 0.065,
      roadRight: 0.935,
      centers: [0.155, 0.327, 0.50, 0.673, 0.845],
      labels: ['DMZ-1', 'LAN-2', 'CORE-3', 'NAT-4', 'WAN-5']
    }
  };

  const DINO_BOSSES = [
    { id: 'bug-boss',    name: 'BUG REBELDE · SyntaxError',  hp: 14, color: '#22C55E', glow: '#4ADE80', icon: '🐛', taunt: '¡Un punto y coma perdido bloquea el servidor!' },
    { id: 'psu-boss',    name: 'SOBRECARGA TÉRMICA PSU',     hp: 18, color: '#F59E0B', glow: '#FDE047', icon: '🔥', taunt: '¡Picos de voltaje en la línea de +12V!' },
    { id: 'ransom-boss', name: 'RANSOMWARE PHANTOM',         hp: 22, color: '#EF4444', glow: '#FB7185', icon: '👾', taunt: '¡Cifrando sectores de arranque!' }
  ];

  const SPACE_BOSSES = [
    { id: 'rootkit-mother', name: 'NODRIZA ROOTKIT DDOS',   hp: 22, color: '#A855F7', glow: '#E879F9', icon: '🛸', taunt: '¡Oleada masiva en todos los carriles!' },
    { id: 'ransom-boss',    name: 'ESPECTRO BOTNET ZERO',    hp: 27, color: '#EF4444', glow: '#FB7185', icon: '👾', taunt: '¡Bloqueo coordinado de puertos!' },
    { id: 'psu-boss',       name: 'NÚCLEO OVERVOLT CORRUPTO', hp: 32, color: '#F59E0B', glow: '#FDE047', icon: '🔥', taunt: '¡Fuego cruzado sobre los carriles de red!' }
  ];

  function playCue(name) {
    try {
      window.TIQuest?.audio?.playEffect?.(name);
    } catch (_) {}
  }

  class ArcadeActionSession {
    constructor(container, level = 'Novato', opts = {}) {
      this.container = container;
      this.mode = opts.mode === 'space' ? 'space' : 'dino';
      const modeMap = LEVEL_CFG[this.mode];
      this.level = modeMap[level] ? level : 'Novato';
      this.cfg = modeMap[this.level];
      this.gameId = this.mode === 'space' ? 'game-space' : 'game-runner';
      this.onFinish = opts.onFinish || null;
      this.onBack = opts.onBack || null;

      this.rafId = null;
      this.lastTs = 0;
      this.destroyed = false;
      this.paused = false;
      this.state = 'ready'; // ready | running | goal_prompt | gameover

      this.W = 860;
      this.H = 420;
      this.groundY = 336;

      this._boundKeyDown = this._onKeyDown.bind(this);
      this._boundKeyUp = this._onKeyUp.bind(this);
      this._keys = new Set();

      this._resetWorld(false);
      this._renderShell();
      this._bindEvents();
      this._drawFrame(0);
    }

    _resetWorld(startRunning = true) {
      this.score = 0;
      this.lives = this.cfg.lives;
      this.maxLives = 4;
      this.speed = this.cfg.baseSpeed;
      this.invulnTimer = 0;
      this.overclockTimer = 0;
      this.shieldActive = false;
      this.bossesDefeated = 0;
      this.enemiesDestroyed = 0;
      this.hitFlash = 0;
      this.phaseNoticeTimer = 0;
      this.noticeMessage = '';

      this.goalPromptShown = false;
      this.endlessMode = false;
      this.endlessXpEarned = 0;
      this.bossStepPts = this.mode === 'space' ? 3000 : 2500;
      this.nextBossScore = this.bossStepPts;
      this.bossCycleIndex = 0;
      this.nextEndlessMilestone = Math.floor(this.cfg.targetPts / 1000) * 1000 + 1000;

      // Dino
      this.dino = {
        x: 96,
        y: this.groundY - 52,
        vy: 0,
        w: 44,
        h: 52,
        ducking: false,
        grounded: true,
        jumpsLeft: 2,
        runClock: 0
      };

      // Space lanes (3, 4 o 5 carriles según dificultad)
      this.laneCount = this.cfg.lanes || 3;
      this.laneLayout = LANE_SETS[this.laneCount] || LANE_SETS[3];
      this.laneCenters = this.laneLayout.centers.map((f) => f * this.W);
      this.targetLane = Math.floor(this.laneCount / 2);
      this.playerLaneX = this.laneCenters[this.targetLane];
      this.scrollRoad = 0;

      this.obstacles = [];
      this.powerups = [];
      this.bullets = [];
      this.enemyBullets = [];
      this.particles = [];
      this.laneWaves = [];
      this.stars = Array.from({ length: 58 }, (_, idx) => ({
        x: (idx * 97) % this.W,
        y: (idx * 53) % (this.mode === 'dino' ? this.groundY - 24 : this.H - 16),
        r: (idx % 3) + 0.9,
        sp: 18 + (idx % 5) * 14
      }));
      this.clouds = Array.from({ length: 5 }, (_, idx) => ({
        x: idx * 200 + 50,
        y: 44 + (idx % 3) * 34,
        w: 58 + (idx % 2) * 24,
        sp: 24 + (idx % 3) * 9
      }));

      this.spawnTimer = 0.85;
      this.waveTimer = 0.72;
      this.fireCooldown = 0;
      this.activeBoss = null;

      this.state = startRunning ? 'running' : 'ready';
      this.lastTs = performance.now();
    }

    _renderShell() {
      const profile = window.TIQuest?.gamification?.getProfile?.();
      const best = window.TIQuest?.gamification?.getBestScore?.(this.gameId) || 0;
      const playerName = profile ? profile.name : 'Explorador';

      const isSpace = this.mode === 'space';
      const kicker = isSpace
        ? `FIREWALL DEFENDER · ${this.laneCount} CARRILES (${this.level.toUpperCase()})`
        : 'ERR_INTERNET_DISCONNECTED · TI QUEST';
      const title = isSpace ? `🛸 Cortafuegos Galáctico: ${this.laneCount} Carriles` : '🦖 Byte Runner: Dino Sin Conexión';
      const subtitle = isSpace
        ? `Pilota la nave TI por ${this.laneCount} carriles en perspectiva 3D, destruye oleadas aleatorias de bloques Tetris, bichos, asteroides y satélites.`
        : 'Corre con el Cyber-Raptor 2.5D, esquiva servidores, gusanos troyanos, rayos láser y vence Jefes TI cada 2,500 pts hasta el Modo Infinito.';

      this.container.innerHTML = `
        <div class="br-shell">
          <div class="br-topbar">
            <div class="br-title-group">
              <span class="br-badge-offline">${kicker}</span>
              <h2>${title}</h2>
              <p>${subtitle}</p>
            </div>
            <div class="br-top-actions">
              <button type="button" class="btn btn-cream btn-sm" id="br-btn-pause">⏸️ Pausar</button>
              <button type="button" class="btn btn-secondary btn-sm" id="br-btn-back">← Volver al Arcade</button>
            </div>
          </div>

          <div class="br-hud-strip">
            <div class="br-hud-pill"><span>Puntos</span><strong id="br-hud-score">0</strong></div>
            <div class="br-hud-pill"><span>Escudos</span><strong id="br-hud-lives">💚 ×${this.lives}</strong></div>
            <div class="br-hud-pill"><span>${isSpace ? `${this.laneCount} Carriles · Ritmo` : 'Dificultad Dinámica'}</span><strong id="br-hud-tier">Nivel 1 · Base</strong></div>
            <div class="br-hud-pill"><span>Meta ${this.level}</span><strong id="br-hud-goal">${this.cfg.targetPts.toLocaleString('es-ES')} pts</strong></div>
            <div class="br-hud-pill"><span>Récord (${playerName})</span><strong id="br-hud-best">${best ? `${best} pts` : 'Sin marca'}</strong></div>
          </div>

          <div class="br-canvas-stage" id="br-canvas-stage">
            <canvas id="br-canvas" width="${this.W}" height="${this.H}" tabindex="0" aria-label="${title}"></canvas>
            <div class="br-overlay" id="br-overlay">
              <div class="br-overlay-card">
                <div class="br-overlay-icon" id="br-overlay-icon">${isSpace ? '🛸⚡👾' : '🦖⚡🔥'}</div>
                <h3 id="br-overlay-title">${isSpace ? `¡Defiende los ${this.laneCount} carriles de la red!` : '¡Sin conexión en el Campus! Esquiva y vence jefes'}</h3>
                <p id="br-overlay-desc">
                  ${isSpace
                    ? `Muévete entre <strong>${this.laneCount} carriles</strong> (<code>←</code> / <code>→</code> / clic directo en cualquier carril) y dispara (<code>Espacio</code>). Al llegar a <strong>${this.cfg.targetPts.toLocaleString('es-ES')} pts</strong> eliges si <strong>Terminar</strong> o seguir en <strong>Modo Infinito</strong> (+15 XP cada 1,000 pts).`
                    : `Salta (<code>Espacio</code> / <code>↑</code> / clic) y agáchate (<code>↓</code>). Enfréntate a drones, gusanos, láseres y Jefes TI cada <strong>2,500 pts</strong>. Al llegar a <strong>${this.cfg.targetPts.toLocaleString('es-ES')} pts</strong> eliges si <strong>Terminar</strong> o seguir en <strong>Modo Infinito</strong> (+15 XP cada 1,000 pts).`}
                </p>
                <div class="br-overlay-btns" id="br-overlay-btns">
                  <button type="button" class="btn btn-encarta-green" id="br-btn-start">▶ ¡Iniciar Partida!</button>
                </div>
              </div>
            </div>
          </div>

          <div class="br-controls-bar">
            ${isSpace ? `
              <div class="br-touch-group" id="br-controls-p2">
                <button type="button" class="br-touch-btn" id="br-act-left">⬅️ Carril Izq (A / ←)</button>
                <button type="button" class="br-touch-btn fire" id="br-act-fire">🔥 Ráfaga Parche (Espacio)</button>
                <button type="button" class="br-touch-btn" id="br-act-right">➡️ Carril Der (D / →)</button>
              </div>
              <span class="br-hint-line" id="br-hint-line">Cambia entre ${this.laneCount} carriles (o haz clic sobre el carril deseado). Recoge 🛡️, ⚡ x2 y 💚 +1 vida.</span>
            ` : `
              <div class="br-touch-group" id="br-controls-p1">
                <button type="button" class="br-touch-btn" id="br-act-jump">⬆️ Saltar / Doble salto (Espacio)</button>
                <button type="button" class="br-touch-btn" id="br-act-duck">⬇️ Agacharse (Flecha abajo)</button>
              </div>
              <span class="br-hint-line" id="br-hint-line">Recoge 🛡️ Firewall, ⚡ Overclock (x2) y 💚 Parche Vida. En Infinito ganas +15 XP cada 1,000 pts.</span>
            `}
          </div>
        </div>
      `;

      this.canvas = this.container.querySelector('#br-canvas');
      this.ctx = this.canvas?.getContext('2d');
      this.overlay = this.container.querySelector('#br-overlay');
    }

    _bindEvents() {
      window.addEventListener('keydown', this._boundKeyDown);
      window.addEventListener('keyup', this._boundKeyUp);

      this.container.querySelector('#br-btn-start')?.addEventListener('click', () => this._startFreshRun());

      this.container.querySelector('#br-btn-pause')?.addEventListener('click', () => {
        if (this.state !== 'running') return;
        this.paused = !this.paused;
        const btn = this.container.querySelector('#br-btn-pause');
        if (btn) btn.textContent = this.paused ? '▶️ Reanudar' : '⏸️ Pausar';
        if (!this.paused) this.lastTs = performance.now();
      });

      this.container.querySelector('#br-btn-back')?.addEventListener('click', () => {
        this.destroy();
        this.onBack?.();
      });

      this.container.querySelector('#br-act-jump')?.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        this._triggerJumpOrStart();
      });

      const duckBtn = this.container.querySelector('#br-act-duck');
      duckBtn?.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (this.mode === 'dino') this.dino.ducking = true;
      });
      duckBtn?.addEventListener('pointerup', () => { this.dino.ducking = false; });
      duckBtn?.addEventListener('pointerleave', () => { this.dino.ducking = false; });

      this.container.querySelector('#br-act-left')?.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        this._moveLane(-1);
      });
      this.container.querySelector('#br-act-right')?.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        this._moveLane(1);
      });
      this.container.querySelector('#br-act-fire')?.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        this._manualBurst();
      });

      this.canvas?.addEventListener('pointerdown', (e) => {
        if (this.state === 'ready') {
          this._startFreshRun();
          return;
        }
        if (this.state !== 'running') return;
        if (this.mode === 'dino') {
          this._triggerJumpOrStart();
        } else {
          const rect = this.canvas.getBoundingClientRect();
          const relX = ((e.clientX - rect.left) / Math.max(1, rect.width)) * this.W;
          let bestIdx = 0;
          let bestDist = Infinity;
          this.laneCenters.forEach((cx, idx) => {
            const d = Math.abs(relX - cx);
            if (d < bestDist) {
              bestDist = d;
              bestIdx = idx;
            }
          });
          if (bestIdx !== this.targetLane) {
            this.targetLane = bestIdx;
            this._spawnParticles(this.playerLaneX, this.H - 46, '#38BDF8', 5);
            playCue('click');
          }
        }
      });
    }

    _startFreshRun() {
      this._resetWorld(true);
      this.paused = false;
      const pauseBtn = this.container.querySelector('#br-btn-pause');
      if (pauseBtn) pauseBtn.textContent = '⏸️ Pausar';
      if (this.overlay) this.overlay.style.display = 'none';
      this._updateHud();
      playCue('select');
      this.canvas?.focus?.();
      this._startLoop();
    }

    _showGoalReachedChoice() {
      this.goalPromptShown = true;
      this.state = 'goal_prompt';
      this.paused = true;
      playCue('fanfare');

      if (!this.overlay) {
        this.endlessMode = true;
        this.state = 'running';
        this.paused = false;
        return;
      }

      const iconEl = this.overlay.querySelector('#br-overlay-icon');
      const titleEl = this.overlay.querySelector('#br-overlay-title');
      const descEl = this.overlay.querySelector('#br-overlay-desc');
      const btnsEl = this.overlay.querySelector('#br-overlay-btns');

      if (iconEl) iconEl.textContent = '🏆✨🚀';
      if (titleEl) titleEl.textContent = `¡Meta de ${this.cfg.targetPts.toLocaleString('es-ES')} pts completada!`;
      if (descEl) {
        descEl.innerHTML = `Ya aseguraste la aprobación del nivel <strong>${this.level}</strong>. ¿Deseas <strong>terminar ahora</strong> o continuar en <strong>Modo Infinito</strong> donde ganas <strong>+15 XP cada 1,000 pts extra</strong> con dificultad y jefes crecientes?`;
      }
      if (btnsEl) {
        btnsEl.innerHTML = `
          <button type="button" class="btn btn-gold" id="br-btn-end-now">🏁 Terminar y reclamar victoria</button>
          <button type="button" class="btn btn-encarta-green" id="br-btn-go-endless">🚀 Seguir jugando (Modo Infinito)</button>
        `;
        btnsEl.querySelector('#br-btn-end-now')?.addEventListener('click', () => {
          this.overlay.style.display = 'none';
          this._finishRun(true);
        });
        btnsEl.querySelector('#br-btn-go-endless')?.addEventListener('click', () => {
          this.endlessMode = true;
          this.invulnTimer = 1.8;
          this.paused = false;
          this.state = 'running';
          this.lastTs = performance.now();
          this.overlay.style.display = 'none';
          this._showBanner('🚀 MODO INFINITO ACTIVADO · +15 XP cada 1,000 pts', 2.8);
          playCue('rank-up');
          this.canvas?.focus?.();
        });
      }

      this.overlay.style.display = 'flex';
    }

    _showBanner(text, sec = 2.6) {
      this.noticeMessage = text;
      this.phaseNoticeTimer = sec;
    }

    _onKeyDown(e) {
      if (this.destroyed) return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      const code = e.code;
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) {
        if (this.state === 'running' || this.state === 'ready') e.preventDefault();
      }
      if (this._keys.has(code)) return;
      this._keys.add(code);

      if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
        if (this.state === 'ready') {
          this._startFreshRun();
        } else if (this.state === 'running') {
          if (this.mode === 'dino') this._triggerJumpOrStart();
          else this._manualBurst();
        }
      } else if (code === 'ArrowDown' || code === 'KeyS') {
        if (this.state === 'running' && this.mode === 'dino') {
          this.dino.ducking = true;
          if (!this.dino.grounded) this.dino.vy = Math.max(this.dino.vy, 520);
        }
      } else if (code === 'ArrowLeft' || code === 'KeyA') {
        if (this.state === 'running' && this.mode === 'space') this._moveLane(-1);
      } else if (code === 'ArrowRight' || code === 'KeyD') {
        if (this.state === 'running' && this.mode === 'space') this._moveLane(1);
      }
    }

    _onKeyUp(e) {
      this._keys.delete(e.code);
      if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        this.dino.ducking = false;
      }
    }

    _triggerJumpOrStart() {
      if (this.state !== 'running' || this.mode !== 'dino') return;
      if (this.dino.jumpsLeft > 0) {
        this.dino.vy = this.dino.grounded ? -645 : -575;
        this.dino.grounded = false;
        this.dino.ducking = false;
        this.dino.jumpsLeft--;
        this._spawnParticles(this.dino.x + 18, this.dino.y + this.dino.h, '#4ADE80', 6);
        playCue('click');
      }
    }

    _moveLane(delta) {
      if (this.state !== 'running' || this.mode !== 'space') return;
      const next = Math.max(0, Math.min(this.laneCount - 1, this.targetLane + delta));
      if (next !== this.targetLane) {
        this.targetLane = next;
        this._spawnParticles(this.playerLaneX, this.H - 46, '#38BDF8', 5);
        playCue('click');
      }
    }

    _manualBurst() {
      if (this.state !== 'running' || this.mode !== 'space') return;
      if (this.overclockTimer > 0) {
        // Ráfaga triple cuando Overclock está activo
        this.bullets.push(
          { x: this.playerLaneX - 16, y: this.H - 86, vx: 0, vy: -630, color: '#FACC15' },
          { x: this.playerLaneX,      y: this.H - 92, vx: 0, vy: -640, color: '#38BDF8' },
          { x: this.playerLaneX + 16, y: this.H - 86, vx: 0, vy: -630, color: '#A3E635' }
        );
      } else {
        this.bullets.push(
          { x: this.playerLaneX - 10, y: this.H - 86, vx: 0, vy: -610, color: '#38BDF8' },
          { x: this.playerLaneX + 10, y: this.H - 86, vx: 0, vy: -610, color: '#A3E635' }
        );
      }
      playCue('select');
    }

    _startLoop() {
      if (this.rafId) cancelAnimationFrame(this.rafId);
      const tick = (now) => {
        if (this.destroyed) return;
        const rawDt = (now - this.lastTs) / 1000;
        this.lastTs = now;
        const dt = Math.min(0.05, Math.max(0, rawDt));

        if (this.state === 'running' && !this.paused) {
          this._update(dt);
        }
        this._drawFrame(now / 1000);
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    _getDifficultyTier() {
      return 1 + Math.floor(this.score / 1500);
    }

    _getDynamicSpawnFactor() {
      const tier = this._getDifficultyTier();
      return this.cfg.spawnMul * Math.min(2.25, 1 + (tier - 1) * 0.09);
    }

    _update(dt) {
      if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
      if (this.overclockTimer > 0) this.overclockTimer = Math.max(0, this.overclockTimer - dt);
      if (this.phaseNoticeTimer > 0) this.phaseNoticeTimer = Math.max(0, this.phaseNoticeTimer - dt);
      if (this.hitFlash > 0) this.hitFlash = Math.max(0, this.hitFlash - dt);

      const scoreMult = this.overclockTimer > 0 ? 2 : 1;
      const tier = this._getDifficultyTier();
      this.score += this.cfg.scoreRate * scoreMult * dt;

      const endlessBoost = Math.min(460, tier * 24);
      this.speed = this.cfg.baseSpeed + endlessBoost;

      if (!this.goalPromptShown && this.score >= this.cfg.targetPts) {
        this._updateHud();
        this._showGoalReachedChoice();
        return;
      }

      if (this.endlessMode && this.score >= this.nextEndlessMilestone) {
        const milestone = this.nextEndlessMilestone;
        this.nextEndlessMilestone += 1000;
        this.endlessXpEarned += 15;
        try {
          window.TIQuest?.gamification?.addXP?.(15, `Modo Infinito ${this.gameId} (${milestone.toLocaleString('es-ES')} pts)`);
        } catch (_) {}
        this._showBanner(`⚡ ¡HITO ${milestone.toLocaleString('es-ES')} PTS! +15 XP BONUS · DIFICULTAD NIVEL ${tier}`, 2.4);
        playCue('correct');
      }

      if (!this.activeBoss && this.score >= this.nextBossScore) {
        const roster = this.mode === 'space' ? SPACE_BOSSES : DINO_BOSSES;
        const baseDef = roster[this.bossCycleIndex % roster.length];
        const cycleRound = Math.floor(this.bossCycleIndex / roster.length);
        const scaledHp = baseDef.hp + cycleRound * 8 + Math.min(20, Math.floor(tier * 1.2));
        this._spawnBoss({
          ...baseDef,
          hp: scaledHp,
          name: cycleRound > 0 ? `${baseDef.name} Mk.${cycleRound + 1}` : baseDef.name
        });
        this.bossCycleIndex++;
        this.nextBossScore += this.bossStepPts;
      }

      if (this.mode === 'dino') {
        this._updateDinoMode(dt);
      } else {
        this._updateSpaceMode(dt);
      }

      this._updateParticles(dt);
      this._updateHud();
    }

    _spawnBoss(def) {
      this.activeBoss = {
        ...def,
        hpMax: def.hp,
        x: this.mode === 'dino' ? this.W - 110 : this.W / 2,
        y: this.mode === 'dino' ? 150 : 74,
        w: 68,
        h: 68,
        dir: 1,
        attackTimer: 1.0
      };
      this._showBanner(`${def.icon} ${def.name}: ${def.taunt}`, 2.6);
      playCue('wrong');
    }

    _rollPowerupKind() {
      const r = Math.random();
      if (r < 0.42) return 'shield';
      if (r < 0.82) return 'overclock';
      return 'heal';
    }

    _updateDinoMode(dt) {
      this.dino.runClock += dt * (this.speed / 160);
      this.dino.h = (this.dino.ducking && this.dino.grounded) ? 30 : 52;

      this.dino.vy += 1780 * dt;
      this.dino.y += this.dino.vy * dt;
      if (this.dino.y >= this.groundY - this.dino.h) {
        this.dino.y = this.groundY - this.dino.h;
        this.dino.vy = 0;
        this.dino.grounded = true;
        this.dino.jumpsLeft = 2;
      }

      if (this.activeBoss) {
        this.fireCooldown -= dt;
        if (this.fireCooldown <= 0) {
          this.fireCooldown = 0.34;
          this.bullets.push({
            x: this.dino.x + this.dino.w + 4,
            y: this.dino.y + 18,
            vx: 610,
            vy: 0,
            color: '#4ADE80'
          });
        }
      }

      const spawnFac = this._getDynamicSpawnFactor();
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        if (this.activeBoss) {
          this.spawnTimer = Math.max(0.56, 1.24 / spawnFac);
          const airAttack = Math.random() < 0.48;
          this.obstacles.push({
            kind: airAttack ? 'boss-missile' : 'boss-orb',
            x: this.activeBoss.x - 24,
            y: airAttack ? this.groundY - 70 : this.groundY - 36,
            w: 40,
            h: 28,
            vx: -(this.speed * 1.14),
            color: this.activeBoss.color,
            glow: this.activeBoss.glow
          });
        } else {
          this.spawnTimer = Math.max(0.54, (1.46 / spawnFac)) + Math.random() * 0.35;
          // 6 tipos aleatorios de enemigos variados en Dino!
          const roll = Math.random();
          if (roll < 0.19) {
            // 1. Dron Phishing volador (agacharse o doble salto)
            this.obstacles.push({ kind: 'drone', x: this.W + 30, y: this.groundY - 72, w: 46, h: 28, vx: -(this.speed * 1.14) });
          } else if (roll < 0.36) {
            // 2. OVNI Spam ondulante (oscila en altura)
            this.obstacles.push({ kind: 'spam-ufo', baseY: this.groundY - 78, phase: Math.random() * 6, x: this.W + 30, y: this.groundY - 78, w: 44, h: 26, vx: -(this.speed * 1.08) });
          } else if (roll < 0.54) {
            // 3. Rack Servidor 3D corrupto
            this.obstacles.push({ kind: 'rack', x: this.W + 30, y: this.groundY - 50, w: 34, h: 50, vx: -this.speed });
          } else if (roll < 0.72) {
            // 4. Cristales Malware triples
            this.obstacles.push({ kind: 'cactus', x: this.W + 30, y: this.groundY - 38, w: 48, h: 38, vx: -this.speed });
          } else if (roll < 0.87) {
            // 5. Gusano Troyano rápido por el suelo
            this.obstacles.push({ kind: 'worm', phase: Math.random() * 6, x: this.W + 30, y: this.groundY - 30, w: 54, h: 30, vx: -(this.speed * 1.18) });
          } else {
            // 6. Barrera Láser Cortafuegos
            this.obstacles.push({ kind: 'laser-gate', x: this.W + 30, y: this.groundY - 46, w: 38, h: 46, vx: -this.speed });
          }

          if (Math.random() < 0.24) {
            this.powerups.push({
              kind: this._rollPowerupKind(),
              x: this.W + 140,
              y: this.groundY - (Math.random() < 0.55 ? 94 : 46),
              r: 15,
              vx: -this.speed
            });
          }
        }
      }

      if (this.activeBoss) {
        const bSpd = 90 + Math.min(75, this._getDifficultyTier() * 8);
        this.activeBoss.y += this.activeBoss.dir * bSpd * dt;
        if (this.activeBoss.y < 110) { this.activeBoss.y = 110; this.activeBoss.dir = 1; }
        if (this.activeBoss.y > this.groundY - 96) { this.activeBoss.y = this.groundY - 96; this.activeBoss.dir = -1; }
      }

      for (let i = this.bullets.length - 1; i >= 0; i--) {
        const b = this.bullets[i];
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        if (b.x > this.W + 20) {
          this.bullets.splice(i, 1);
          continue;
        }
        if (this.activeBoss && Math.abs(b.x - this.activeBoss.x) < 42 && Math.abs(b.y - this.activeBoss.y) < 44) {
          this.bullets.splice(i, 1);
          this.activeBoss.hp--;
          this._spawnParticles(b.x, b.y, this.activeBoss.glow, 5);
          if (this.activeBoss.hp <= 0) this._defeatBoss();
        }
      }

      const px = this.dino.x + 6;
      const py = this.dino.y + 4;
      const pw = this.dino.w - 12;
      const ph = this.dino.h - 8;

      for (let i = this.obstacles.length - 1; i >= 0; i--) {
        const ob = this.obstacles[i];
        ob.x += ob.vx * dt;
        if (ob.kind === 'spam-ufo') {
          ob.phase += dt * 5.2;
          ob.y = ob.baseY + Math.sin(ob.phase) * 14;
        } else if (ob.kind === 'worm') {
          ob.phase += dt * 11;
        }
        if (ob.x + ob.w < -50) {
          this.obstacles.splice(i, 1);
          continue;
        }
        if (px < ob.x + ob.w && px + pw > ob.x && py < ob.y + ob.h && py + ph > ob.y) {
          this.obstacles.splice(i, 1);
          this._takeDamage();
        }
      }

      for (let i = this.powerups.length - 1; i >= 0; i--) {
        const pu = this.powerups[i];
        pu.x += pu.vx * dt;
        if (pu.x < -30) {
          this.powerups.splice(i, 1);
          continue;
        }
        if (px < pu.x + pu.r && px + pw > pu.x - pu.r && py < pu.y + pu.r && py + ph > pu.y - pu.r) {
          this._collectPowerup(pu.kind);
          this.powerups.splice(i, 1);
        }
      }
    }

    _updateSpaceMode(dt) {
      const targetX = this.laneCenters[this.targetLane];
      this.playerLaneX += (targetX - this.playerLaneX) * Math.min(1, dt * 17);
      this.scrollRoad = (this.scrollRoad + this.speed * 0.9 * dt) % 48;

      this.fireCooldown -= dt;
      if (this.fireCooldown <= 0) {
        this.fireCooldown = this.overclockTimer > 0 ? 0.14 : 0.22;
        if (this.overclockTimer > 0) {
          this.bullets.push(
            { x: this.playerLaneX - 14, y: this.H - 86, vx: 0, vy: -620, color: '#FACC15' },
            { x: this.playerLaneX,      y: this.H - 92, vx: 0, vy: -630, color: '#38BDF8' },
            { x: this.playerLaneX + 14, y: this.H - 86, vx: 0, vy: -620, color: '#A3E635' }
          );
        } else {
          this.bullets.push({ x: this.playerLaneX, y: this.H - 86, vx: 0, vy: -610, color: '#38BDF8' });
        }
      }

      const spawnFac = this._getDynamicSpawnFactor();
      this.waveTimer -= dt;
      if (this.waveTimer <= 0) {
        this.waveTimer = Math.max(0.42, 1.12 / spawnFac);
        const allLanes = Array.from({ length: this.laneCount }, (_, idx) => idx);
        const safeLane = Math.floor(Math.random() * this.laneCount);
        const waveKindRoll = Math.random();

        if (waveKindRoll < 0.34) {
          // 1. Muro de Bloques Tetris 3D (siempre deja al menos 1-2 carriles libres!)
          allLanes.forEach((laneIdx) => {
            if (laneIdx === safeLane) return;
            const fillChance = this.laneCount >= 5 ? 0.72 : 0.76;
            if (Math.random() < fillChance) {
              const cols = ['#EF4444', '#F59E0B', '#EC4899', '#3B82F6', '#10B981'];
              this.laneWaves.push({
                kind: 'tetris',
                lane: laneIdx,
                x: this.laneCenters[laneIdx],
                y: -46,
                w: this.laneCount >= 5 ? 74 : 88,
                h: 34,
                vy: this.speed * 0.62,
                hp: 4 + Math.floor(this._getDifficultyTier() / 4),
                color: cols[laneIdx % cols.length]
              });
            }
          });
        } else if (waveKindRoll < 0.56) {
          // 2. Enjambre de Bichos Galaga aleatorios en 2-3 carriles
          const count = Math.min(this.laneCount - 1, Math.random() < 0.55 ? 3 : 2);
          for (let c = 0; c < count; c++) {
            const laneIdx = (safeLane + c + 1) % this.laneCount;
            this.laneWaves.push({
              kind: 'bug',
              lane: laneIdx,
              x: this.laneCenters[laneIdx],
              y: -36 - c * 42,
              w: 44,
              h: 38,
              vy: this.speed * 0.48,
              hp: 2 + Math.floor(this._getDifficultyTier() / 5),
              wobble: Math.random() * Math.PI * 2,
              shotTimer: 1.0 + Math.random() * 1.4,
              color: '#A855F7'
            });
          }
        } else if (waveKindRoll < 0.73) {
          // 3. Interceptor Kamikaze Rápido con aviso rojo en carril!
          const kLane = (safeLane + 1 + Math.floor(Math.random() * (this.laneCount - 1))) % this.laneCount;
          this.laneWaves.push({
            kind: 'kamikaze',
            lane: kLane,
            x: this.laneCenters[kLane],
            y: -52,
            w: 36,
            h: 48,
            vy: this.speed * 0.96,
            hp: 2,
            color: '#F43F5E'
          });
        } else if (waveKindRoll < 0.88) {
          // 4. Asteroides de Datos Corruptos (poliedros giratorios) + Vírus Zigzag
          const count = this.laneCount >= 4 ? 2 : 1;
          for (let c = 0; c < count; c++) {
            const mLane = (safeLane + 1 + c * 2) % this.laneCount;
            const isMeteor = Math.random() < 0.55;
            this.laneWaves.push({
              kind: isMeteor ? 'meteor' : 'zigzag',
              lane: mLane,
              x: this.laneCenters[mLane],
              y: -40 - c * 50,
              w: 46,
              h: 42,
              vy: this.speed * (isMeteor ? 0.58 : 0.44),
              hp: isMeteor ? 3 : 2,
              wobble: Math.random() * Math.PI * 2,
              color: isMeteor ? '#FB923C' : '#10B981'
            });
          }
        } else {
          // 5. Satélite Cortafuegos Blindado (+180 pts al destruirlo!)
          const tLane = (safeLane + 1 + Math.floor(Math.random() * (this.laneCount - 1))) % this.laneCount;
          this.laneWaves.push({
            kind: 'turret',
            lane: tLane,
            x: this.laneCenters[tLane],
            y: -44,
            w: 50,
            h: 44,
            vy: this.speed * 0.36,
            hp: 5 + Math.floor(this._getDifficultyTier() / 3),
            wobble: 0,
            shotTimer: 0.9,
            color: '#0EA5E9'
          });
        }

        if (Math.random() < 0.24) {
          const puLane = Math.floor(Math.random() * this.laneCount);
          this.powerups.push({
            kind: this._rollPowerupKind(),
            x: this.laneCenters[puLane],
            y: -25,
            r: 15,
            vy: this.speed * 0.52
          });
        }
      }

      if (this.activeBoss) {
        const bSpd = 165 + Math.min(130, this._getDifficultyTier() * 14);
        this.activeBoss.x += this.activeBoss.dir * bSpd * dt;
        const leftBound = this.laneCenters[0] - 10;
        const rightBound = this.laneCenters[this.laneCount - 1] + 10;
        if (this.activeBoss.x < leftBound) { this.activeBoss.x = leftBound; this.activeBoss.dir = 1; }
        if (this.activeBoss.x > rightBound) { this.activeBoss.x = rightBound; this.activeBoss.dir = -1; }
        this.activeBoss.attackTimer -= dt;
        if (this.activeBoss.attackTimer <= 0) {
          this.activeBoss.attackTimer = Math.max(0.5, 1.05 / spawnFac);
          const shotSpd = 290 + Math.min(160, this._getDifficultyTier() * 15);
          this.enemyBullets.push({ x: this.activeBoss.x, y: this.activeBoss.y + 30, vx: 0, vy: shotSpd, r: 8 });
          if (this.laneCount >= 4) {
            // En 4 y 5 carriles el jefe dispara ráfagas anguladas adicionales
            this.enemyBullets.push(
              { x: this.activeBoss.x - 24, y: this.activeBoss.y + 24, vx: -58, vy: shotSpd * 0.92, r: 7 },
              { x: this.activeBoss.x + 24, y: this.activeBoss.y + 24, vx: 58,  vy: shotSpd * 0.92, r: 7 }
            );
          }
        }
      }

      for (let i = this.bullets.length - 1; i >= 0; i--) {
        const b = this.bullets[i];
        b.y += b.vy * dt;
        if (b.y < -20) {
          this.bullets.splice(i, 1);
          continue;
        }
        let hit = false;
        if (this.activeBoss && Math.abs(b.x - this.activeBoss.x) < 46 && Math.abs(b.y - this.activeBoss.y) < 38) {
          this.bullets.splice(i, 1);
          this.activeBoss.hp--;
          this._spawnParticles(b.x, b.y, '#E879F9', 5);
          if (this.activeBoss.hp <= 0) this._defeatBoss();
          hit = true;
        }
        if (hit) continue;

        for (let j = this.laneWaves.length - 1; j >= 0; j--) {
          const en = this.laneWaves[j];
          if (Math.abs(b.x - en.x) < en.w * 0.54 && Math.abs(b.y - en.y) < en.h * 0.62) {
            this.bullets.splice(i, 1);
            en.hp--;
            this._spawnParticles(b.x, b.y, en.color, 4);
            if (en.hp <= 0) {
              this.laneWaves.splice(j, 1);
              this.enemiesDestroyed++;
              const ptsMap = { bug: 95, kamikaze: 120, meteor: 140, zigzag: 115, tetris: 130, turret: 190 };
              this.score += ptsMap[en.kind] || 100;
              this._spawnParticles(en.x, en.y, '#FDE047', 12);
              playCue('correct');
            }
            break;
          }
        }
      }

      const shipY = this.H - 58;
      for (let i = this.laneWaves.length - 1; i >= 0; i--) {
        const en = this.laneWaves[i];
        en.y += en.vy * dt;
        if (en.kind === 'bug' || en.kind === 'zigzag' || en.kind === 'meteor') {
          en.wobble += dt * (en.kind === 'zigzag' ? 7.5 : 5.5);
        }
        if ((en.kind === 'bug' || en.kind === 'turret') && en.shotTimer !== undefined) {
          en.shotTimer -= dt;
          if (en.shotTimer <= 0 && en.y > 40 && en.y < 235 && (en.kind === 'turret' || this._getDifficultyTier() >= 2)) {
            en.shotTimer = en.kind === 'turret' ? 1.8 : 2.5;
            this.enemyBullets.push({
              x: en.x,
              y: en.y + 18,
              vx: 0,
              vy: 265 + Math.min(135, this._getDifficultyTier() * 14),
              r: 7
            });
          }
        }
        if (en.y > this.H + 55) {
          this.laneWaves.splice(i, 1);
          continue;
        }
        if (Math.abs(en.x - this.playerLaneX) < en.w * 0.42 + 16 && Math.abs(en.y - shipY) < en.h * 0.42 + 18) {
          this.laneWaves.splice(i, 1);
          this._takeDamage();
        }
      }

      for (let i = this.enemyBullets.length - 1; i >= 0; i--) {
        const eb = this.enemyBullets[i];
        eb.x += (eb.vx || 0) * dt;
        eb.y += eb.vy * dt;
        if (eb.y > this.H + 20) {
          this.enemyBullets.splice(i, 1);
          continue;
        }
        if (Math.abs(eb.x - this.playerLaneX) < 22 && Math.abs(eb.y - shipY) < 24) {
          this.enemyBullets.splice(i, 1);
          this._takeDamage();
        }
      }

      for (let i = this.powerups.length - 1; i >= 0; i--) {
        const pu = this.powerups[i];
        pu.y += (pu.vy || this.speed * 0.5) * dt;
        if (pu.y > this.H + 30) {
          this.powerups.splice(i, 1);
          continue;
        }
        if (Math.abs(pu.x - this.playerLaneX) < 28 && Math.abs(pu.y - shipY) < 28) {
          this._collectPowerup(pu.kind);
          this.powerups.splice(i, 1);
        }
      }
    }

    _defeatBoss() {
      const b = this.activeBoss;
      this.activeBoss = null;
      this.bossesDefeated++;
      this.score += 750;
      this.shieldActive = true;
      this._spawnParticles(b.x, b.y, '#FDE047', 28);
      this._showBanner(`🎉 ¡${b.name} DERROTADO! +750 pts + 🛡️ Escudo`, 2.2);
      playCue('fanfare');
    }

    _collectPowerup(kind) {
      if (kind === 'shield') {
        this.shieldActive = true;
        this.score += 120;
      } else if (kind === 'heal') {
        this.lives = Math.min(this.maxLives, this.lives + 1);
        this.score += 140;
      } else {
        this.overclockTimer = 5.5;
        this.score += 150;
      }
      playCue('correct');
    }

    _takeDamage() {
      if (this.invulnTimer > 0) return;
      if (this.shieldActive) {
        this.shieldActive = false;
        this.invulnTimer = 1.4;
        this._spawnParticles(this.mode === 'dino' ? this.dino.x + 20 : this.playerLaneX, this.mode === 'dino' ? this.dino.y + 20 : this.H - 58, '#38BDF8', 14);
        playCue('select');
        return;
      }
      this.lives--;
      this.invulnTimer = 1.6;
      this.hitFlash = 0.35;
      playCue('wrong');
      if (this.lives <= 0) {
        this._finishRun(false);
      }
    }

    _finishRun(chosenVictory = false) {
      this.state = 'gameover';
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      const finalScore = Math.round(this.score);
      const passed = chosenVictory || finalScore >= this.cfg.targetPts;

      if (window.TIQuest?.gamification && passed) {
        const gam = window.TIQuest.gamification;
        if (this.mode === 'space') {
          gam.awardBadge?.('space-defender');
        } else if (finalScore >= 5000 || this.endlessMode) {
          gam.awardBadge?.('runner-ace');
        }
      }

      if (this.onFinish) {
        this.onFinish({
          score: finalScore,
          target: this.cfg.targetPts,
          passed,
          xpCap: this.cfg.xpCap,
          bossesDefeated: this.bossesDefeated,
          enemiesDestroyed: this.enemiesDestroyed,
          endlessMode: this.endlessMode,
          endlessXpEarned: this.endlessXpEarned
        });
      }
    }

    _spawnParticles(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + Math.random() * 0.5;
        const sp = 70 + Math.random() * 170;
        this.particles.push({
          x, y,
          vx: Math.cos(ang) * sp,
          vy: Math.sin(ang) * sp,
          life: 0.55,
          color
        });
      }
    }

    _updateParticles(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) this.particles.splice(i, 1);
      }
    }

    _updateHud() {
      const sEl = this.container.querySelector('#br-hud-score');
      const lEl = this.container.querySelector('#br-hud-lives');
      const tEl = this.container.querySelector('#br-hud-tier');
      const gEl = this.container.querySelector('#br-hud-goal');
      if (sEl) sEl.textContent = Math.round(this.score).toLocaleString('es-ES');
      if (lEl) {
        const sh = this.shieldActive ? ' + 🛡️' : '';
        const oc = this.overclockTimer > 0 ? ' · ⚡x2' : '';
        lEl.textContent = `💚 ×${Math.max(0, this.lives)}${sh}${oc}`;
      }
      const tier = this._getDifficultyTier();
      if (tEl) {
        tEl.textContent = this.endlessMode
          ? `🚀 Infinito · Nv.${tier} (+${this.endlessXpEarned} XP)`
          : `Nivel ${tier} · ${Math.round(this.speed)} px/s`;
      }
      if (gEl && this.endlessMode) {
        gEl.textContent = `Sig. +15 XP: ${this.nextEndlessMilestone.toLocaleString('es-ES')}`;
      }
    }

    _projectLaneX(laneOrX, y) {
      const H = this.H;
      const shipY = H - 58;
      const depth = Math.max(0, Math.min(1.18, y / shipY));
      const spread = 0.44 + 0.56 * depth;
      const baseCenter = this.W * 0.5;
      const rawX = (typeof laneOrX === 'number' && laneOrX >= 0 && laneOrX < this.laneCount)
        ? this.laneCenters[laneOrX]
        : laneOrX;
      return baseCenter + (rawX - baseCenter) * spread;
    }

    _projectScale(y) {
      const shipY = this.H - 58;
      const baseScale = this.laneCount >= 5 ? 0.86 : this.laneCount === 4 ? 0.93 : 1.0;
      return baseScale * (0.56 + 0.48 * Math.max(0, Math.min(1.15, y / shipY)));
    }

    _drawFrame(t) {
      const ctx = this.ctx;
      if (!ctx) return;
      const W = this.W;
      const H = this.H;

      const isSpace = this.mode === 'space';
      const isNight = isSpace || (Math.floor(this.score / 1800) % 2 === 1);
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      if (isSpace) {
        grad.addColorStop(0, '#040817');
        grad.addColorStop(0.52, '#0B1938');
        grad.addColorStop(1, '#122E56');
      } else if (isNight) {
        grad.addColorStop(0, '#061420');
        grad.addColorStop(0.65, '#0F2A33');
        grad.addColorStop(1, '#163B40');
      } else {
        grad.addColorStop(0, '#BCE6FA');
        grad.addColorStop(0.62, '#E9F8FD');
        grad.addColorStop(1, '#FAF7E4');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Nebulosa cósmica suave en Space / Sol o Luna holográfica en Dino
      if (isSpace) {
        const neb = ctx.createRadialGradient(W * 0.25, H * 0.25, 10, W * 0.25, H * 0.25, 220);
        neb.addColorStop(0, 'rgba(168, 85, 247, 0.22)');
        neb.addColorStop(1, 'transparent');
        ctx.fillStyle = neb;
        ctx.fillRect(0, 0, W, H);
      }

      this.stars.forEach((st, idx) => {
        if (this.state === 'running' && !this.paused) {
          if (isSpace) {
            st.y += st.sp * 0.04;
            if (st.y > H) st.y = 0;
          } else {
            st.x -= st.sp * 0.018;
            if (st.x < 0) st.x = W;
          }
        }
        ctx.fillStyle = (isSpace || isNight)
          ? (idx % 3 === 0 ? 'rgba(56,189,248,0.58)' : 'rgba(196,181,253,0.4)')
          : 'rgba(14,116,144,0.18)';
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r * 0.9, 0, Math.PI * 2);
        ctx.fill();
      });

      if (!isSpace) {
        this._drawDinoScene(ctx, isNight, t);
      } else {
        this._drawSpaceScene(ctx, t);
      }

      if (this.activeBoss) {
        const bw = 300;
        const bx = (W - bw) / 2;
        ctx.save();
        ctx.fillStyle = 'rgba(10, 18, 34, 0.88)';
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(bx - 10, 10, bw + 20, 38, 12) : ctx.fillRect(bx - 10, 10, bw + 20, 38);
        ctx.fill();
        ctx.strokeStyle = this.activeBoss.color;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 11.5px Segoe UI, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`JEFE · ${this.activeBoss.name} (${this.activeBoss.hp}/${this.activeBoss.hpMax})`, W / 2, 26);
        ctx.fillStyle = 'rgba(255,255,255,0.16)';
        ctx.fillRect(bx, 33, bw, 8);
        const hpGrad = ctx.createLinearGradient(bx, 0, bx + bw, 0);
        hpGrad.addColorStop(0, this.activeBoss.color);
        hpGrad.addColorStop(1, this.activeBoss.glow || '#FFFFFF');
        ctx.fillStyle = hpGrad;
        ctx.fillRect(bx, 33, bw * Math.max(0, this.activeBoss.hp / this.activeBoss.hpMax), 8);
        ctx.restore();
      }

      this.particles.forEach((p) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life * 1.8);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      if (this.hitFlash > 0) {
        ctx.fillStyle = `rgba(239, 68, 68, ${this.hitFlash * 0.65})`;
        ctx.fillRect(0, 0, W, H);
      }

      if (this.phaseNoticeTimer > 0 && this.noticeMessage) {
        ctx.save();
        ctx.fillStyle = 'rgba(10, 19, 36, 0.9)';
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(W * 0.12, H * 0.41, W * 0.76, 54, 16) : ctx.fillRect(W * 0.12, H * 0.41, W * 0.76, 54);
        ctx.fill();
        ctx.strokeStyle = this.endlessMode ? '#FACC15' : '#38BDF8';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 15px Segoe UI, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(this.noticeMessage, W / 2, H * 0.41 + 33);
        ctx.restore();
      }
    }

    _drawDinoScene(ctx, isNight, t) {
      const W = this.W;

      // Sol / Luna holográfica con anillo orbital rotatorio
      ctx.save();
      ctx.translate(W - 96, 72);
      const orbG = ctx.createRadialGradient(-6, -6, 4, 0, 0, 32);
      orbG.addColorStop(0, isNight ? '#E0F2FE' : '#FEF9C3');
      orbG.addColorStop(1, isNight ? '#0284C7' : '#F59E0B');
      ctx.fillStyle = orbG;
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.rotate(t * 0.5);
      ctx.strokeStyle = isNight ? 'rgba(56,189,248,0.45)' : 'rgba(245,158,11,0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 38, 12, -0.3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Nubes digitales en paralaje suave
      this.clouds.forEach((cl) => {
        if (this.state === 'running' && !this.paused) {
          cl.x -= cl.sp * 0.016;
          if (cl.x + cl.w < -40) cl.x = W + 40;
        }
        ctx.save();
        ctx.fillStyle = isNight ? 'rgba(148, 163, 184, 0.14)' : 'rgba(255, 255, 255, 0.78)';
        ctx.beginPath();
        ctx.arc(cl.x, cl.y, 14, 0, Math.PI * 2);
        ctx.arc(cl.x + 16, cl.y - 6, 18, 0, Math.PI * 2);
        ctx.arc(cl.x + 34, cl.y, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Montañas wireframe + Data Center skyline con ventanas LED
      const cityOff = Math.floor((this.score * 0.25) % 160);
      for (let cx = -cityOff; cx < W + 160; cx += 160) {
        ctx.fillStyle = isNight ? 'rgba(15, 34, 58, 0.75)' : 'rgba(148, 197, 212, 0.36)';
        ctx.beginPath();
        ctx.moveTo(cx, this.groundY);
        ctx.lineTo(cx + 42, this.groundY - 78);
        ctx.lineTo(cx + 88, this.groundY);
        ctx.closePath();
        ctx.fill();

        // Torre servidor al fondo
        const bx = cx + 96, bw = 38, bh = 86;
        ctx.fillStyle = isNight ? 'rgba(30, 58, 95, 0.58)' : 'rgba(125, 179, 198, 0.38)';
        ctx.fillRect(bx, this.groundY - bh, bw, bh);
        ctx.fillStyle = isNight ? 'rgba(56, 189, 248, 0.48)' : 'rgba(255, 255, 255, 0.55)';
        for (let wy = 12; wy < bh - 12; wy += 16) {
          ctx.fillRect(bx + 8, this.groundY - bh + wy, 8, 5);
          ctx.fillRect(bx + 22, this.groundY - bh + wy, 8, 5);
        }
      }

      // Suelo PCB 2.5D con nodos dorados
      const floorGrad = ctx.createLinearGradient(0, this.groundY, 0, this.H);
      floorGrad.addColorStop(0, isNight ? '#1E3A5F' : '#84CC16');
      floorGrad.addColorStop(0.18, isNight ? '#11223A' : '#DFD9BC');
      floorGrad.addColorStop(1, isNight ? '#091322' : '#C8C09B');
      ctx.fillStyle = floorGrad;
      ctx.fillRect(0, this.groundY, W, this.H - this.groundY);

      ctx.strokeStyle = isNight ? '#38BDF8' : '#4D9412';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, this.groundY); ctx.lineTo(W, this.groundY);
      ctx.stroke();

      const offset = Math.floor((this.score * 1.45) % 72);
      ctx.strokeStyle = isNight ? 'rgba(56,189,248,0.28)' : 'rgba(72,94,96,0.24)';
      ctx.lineWidth = 2;
      for (let gx = -offset; gx < W + 72; gx += 72) {
        ctx.beginPath();
        ctx.moveTo(gx, this.groundY + 2);
        ctx.lineTo(gx - 28, this.H);
        ctx.stroke();
        ctx.fillStyle = isNight ? '#FACC15' : '#65A30D';
        ctx.beginPath();
        ctx.arc(gx - 12, this.groundY + 26, 3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Barra de meta / hito infinito
      const target = this.endlessMode ? this.nextEndlessMilestone : this.cfg.targetPts;
      const baseOrigin = this.endlessMode ? Math.max(0, this.nextEndlessMilestone - 1000) : 0;
      const pct = Math.max(0, Math.min(1, (this.score - baseOrigin) / Math.max(1, target - baseOrigin)));
      ctx.save();
      ctx.fillStyle = isNight ? 'rgba(15,23,42,0.72)' : 'rgba(255,255,255,0.84)';
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(14, 12, 240, 30, 10) : ctx.fillRect(14, 12, 240, 30);
      ctx.fill();
      ctx.strokeStyle = this.endlessMode ? '#FACC15' : (isNight ? '#38BDF8' : '#64B816');
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = isNight ? 'rgba(255,255,255,0.14)' : 'rgba(30,53,56,0.12)';
      ctx.fillRect(22, 29, 224, 7);
      ctx.fillStyle = this.endlessMode ? '#FACC15' : '#64B816';
      ctx.fillRect(22, 29, 224 * pct, 7);
      ctx.fillStyle = isNight ? '#E0F2FE' : '#1E3538';
      ctx.font = 'bold 10.5px Segoe UI, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(
        this.endlessMode
          ? `Infinito · Siguiente +15 XP: ${target.toLocaleString('es-ES')}`
          : `Meta ${this.level}: ${Math.round(pct * 100)}% (${target.toLocaleString('es-ES')} pts)`,
        22, 24
      );
      ctx.restore();

      this.obstacles.forEach((ob) => this._drawObstacle25D(ctx, ob, t));
      this.powerups.forEach((pu) => this._drawPowerupOrb(ctx, pu.x, pu.y, pu.r, pu.kind, t));

      this.bullets.forEach((b) => {
        ctx.save();
        const bGrad = ctx.createLinearGradient(b.x - 10, b.y, b.x + 14, b.y);
        bGrad.addColorStop(0, 'rgba(74, 222, 128, 0)');
        bGrad.addColorStop(0.5, b.color || '#4ADE80');
        bGrad.addColorStop(1, '#FFFFFF');
        ctx.fillStyle = bGrad;
        ctx.beginPath(); ctx.ellipse(b.x + 4, b.y, 14, 4.2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(b.x + 12, b.y, 2.8, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });

      if (this.activeBoss) this._drawBoss25D(ctx, this.activeBoss, t);

      const blinkSkip = this.invulnTimer > 0 && Math.floor(t * 16) % 2 === 0;
      if (!blinkSkip) this._drawTechDino(ctx, t);
    }

    _drawObstacle25D(ctx, ob, t) {
      const cx = ob.x + ob.w / 2;
      const cy = ob.y + ob.h / 2;
      ctx.save();

      if (ob.kind === 'boss-missile') {
        ctx.translate(cx, cy);
        const pulse = 1 + Math.sin(t * 18) * 0.14;
        ctx.fillStyle = 'rgba(244, 63, 94, 0.35)';
        ctx.beginPath(); ctx.ellipse(12, 0, 22 * pulse, 9, 0, 0, Math.PI * 2); ctx.fill();
        const mGrad = ctx.createLinearGradient(-20, -10, 18, 10);
        mGrad.addColorStop(0, '#FFFFFF'); mGrad.addColorStop(0.35, ob.color || '#EF4444'); mGrad.addColorStop(1, '#7F1D1D');
        ctx.fillStyle = mGrad;
        ctx.beginPath();
        ctx.moveTo(-22, 0); ctx.quadraticCurveTo(-8, -12, 16, -8); ctx.lineTo(12, 0); ctx.lineTo(16, 8); ctx.quadraticCurveTo(-8, 12, -22, 0);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#FECDD3'; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.fillStyle = '#FEF08A'; ctx.beginPath(); ctx.arc(-10, 0, 3.2, 0, Math.PI * 2); ctx.fill();
      } else if (ob.kind === 'boss-orb') {
        ctx.translate(cx, cy);
        ctx.rotate(-t * 5);
        ctx.fillStyle = 'rgba(245, 158, 11, 0.25)';
        ctx.beginPath(); ctx.arc(0, 0, 21, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = ob.color || '#F59E0B';
        ctx.strokeStyle = '#FEF3C7'; ctx.lineWidth = 2;
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const ang = (Math.PI * 2 * k) / 8;
          const rad = k % 2 === 0 ? 17 : 9;
          if (k === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
          else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, Math.PI * 2); ctx.fill();
      } else if (ob.kind === 'worm') {
        // Gusano Troyano mecánico segmentado reptando por el suelo
        const baseY = ob.y + ob.h;
        for (let seg = 3; seg >= 0; seg--) {
          const sx = ob.x + 10 + seg * 12;
          const sy = baseY - 12 + Math.sin(ob.phase + seg * 1.1) * 4;
          const r = seg === 0 ? 13 : 10 - seg * 0.8;
          const wg = ctx.createRadialGradient(sx - 3, sy - 3, 2, sx, sy, r);
          wg.addColorStop(0, seg === 0 ? '#FCA5A5' : '#FB923C');
          wg.addColorStop(1, '#991B1B');
          ctx.fillStyle = wg;
          ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#FEF2F2'; ctx.lineWidth = 1.5; ctx.stroke();
        }
        ctx.fillStyle = '#FEF08A';
        ctx.beginPath(); ctx.arc(ob.x + 6, baseY - 14, 2.8, 0, Math.PI * 2); ctx.fill();
      } else if (ob.kind === 'laser-gate') {
        // Torre Cortafuegos con haz láser pulsante
        const x = ob.x, y = ob.y, w = ob.w, h = ob.h;
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(x, y, 10, h);
        ctx.fillRect(x + w - 10, y, 10, h);
        ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 1.6;
        ctx.strokeRect(x, y, 10, h); ctx.strokeRect(x + w - 10, y, 10, h);
        const pulseA = 0.55 + Math.abs(Math.sin(t * 14)) * 0.45;
        ctx.fillStyle = `rgba(239, 68, 68, ${pulseA})`;
        ctx.fillRect(x + 9, y + 8, w - 18, 7);
        ctx.fillRect(x + 9, y + 24, w - 18, 7);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(x + 9, y + 10.5, w - 18, 2);
        ctx.fillRect(x + 9, y + 26.5, w - 18, 2);
      } else if (ob.kind === 'spam-ufo') {
        // Mini OVNI Spam ondulante con cúpula cristal
        ctx.translate(cx, cy);
        ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
        ctx.beginPath(); ctx.ellipse(0, -6, 12, 10, 0, Math.PI, 0); ctx.fill();
        const ug = ctx.createLinearGradient(-22, 0, 22, 10);
        ug.addColorStop(0, '#C084FC'); ug.addColorStop(1, '#581C87');
        ctx.fillStyle = ug;
        ctx.beginPath(); ctx.ellipse(0, 2, 22, 8.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#F3E8FF'; ctx.lineWidth = 1.8; ctx.stroke();
        [-10, 0, 10].forEach((lx) => {
          ctx.fillStyle = '#FEF08A'; ctx.beginPath(); ctx.arc(lx, 2, 2, 0, Math.PI * 2); ctx.fill();
        });
      } else if (ob.kind === 'drone') {
        ctx.translate(cx, cy + Math.sin(t * 9 + ob.x * 0.04) * 3);
        // Haz escáner hacia el suelo
        ctx.fillStyle = 'rgba(244, 63, 94, 0.14)';
        ctx.beginPath(); ctx.moveTo(-8, 8); ctx.lineTo(-22, 46); ctx.lineTo(10, 46); ctx.closePath(); ctx.fill();
        const rotW = 10 + Math.abs(Math.sin(t * 28)) * 8;
        ctx.strokeStyle = '#E2E8F0'; ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-14 - rotW * 0.5, -13); ctx.lineTo(-14 + rotW * 0.5, -13);
        ctx.moveTo(14 - rotW * 0.5, -13);  ctx.lineTo(14 + rotW * 0.5, -13);
        ctx.stroke();
        const dGrad = ctx.createLinearGradient(0, -12, 0, 12);
        dGrad.addColorStop(0, '#FB7185'); dGrad.addColorStop(1, '#9F1239');
        ctx.fillStyle = dGrad;
        ctx.beginPath(); ctx.ellipse(0, 0, 22, 10, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#FFF1F2'; ctx.lineWidth = 1.8; ctx.stroke();
        ctx.fillStyle = '#0F172A'; ctx.beginPath(); ctx.arc(-8, 0, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FEF08A'; ctx.beginPath(); ctx.arc(-9, -1, 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#FDE047'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(2, 10); ctx.lineTo(2, 18); ctx.arc(-1, 18, 3, 0, Math.PI); ctx.stroke();
      } else if (ob.kind === 'rack') {
        const x = ob.x, y = ob.y, w = ob.w, h = ob.h;
        ctx.fillStyle = '#0F172A';
        ctx.beginPath(); ctx.moveTo(x + w, y); ctx.lineTo(x + w + 9, y - 5); ctx.lineTo(x + w + 9, y + h - 5); ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#334155';
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 9, y - 5); ctx.lineTo(x + w + 9, y - 5); ctx.lineTo(x + w, y); ctx.closePath(); ctx.fill();
        const rGrad = ctx.createLinearGradient(x, y, x + w, y + h);
        rGrad.addColorStop(0, '#1E293B'); rGrad.addColorStop(1, '#0B1320');
        ctx.fillStyle = rGrad; ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = '#4ADE80'; ctx.lineWidth = 1.8; ctx.strokeRect(x, y, w, h);
        for (let slot = 0; slot < 3; slot++) {
          const sy = y + 6 + slot * 13;
          ctx.fillStyle = '#334155'; ctx.fillRect(x + 4, sy, w - 8, 8);
          ctx.fillStyle = (Math.floor(t * 6 + slot) % 2 === 0) ? '#EF4444' : '#22C55E';
          ctx.beginPath(); ctx.arc(x + 8, sy + 4, 2, 0, Math.PI * 2); ctx.fill();
        }
      } else {
        const baseY = ob.y + ob.h;
        [
          { dx: -13, sw: 12, sh: 26, c1: '#FB923C', c2: '#9A3412' },
          { dx: 0,   sw: 15, sh: 38, c1: '#FACC15', c2: '#C2410C' },
          { dx: 14,  sw: 11, sh: 24, c1: '#F87171', c2: '#991B1B' }
        ].forEach((sp) => {
          const sx = cx + sp.dx;
          const sg = ctx.createLinearGradient(sx - sp.sw / 2, baseY - sp.sh, sx + sp.sw / 2, baseY);
          sg.addColorStop(0, sp.c1); sg.addColorStop(1, sp.c2);
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.moveTo(sx - sp.sw / 2, baseY); ctx.lineTo(sx - sp.sw * 0.3, baseY - sp.sh + 6);
          ctx.lineTo(sx, baseY - sp.sh); ctx.lineTo(sx + sp.sw * 0.3, baseY - sp.sh + 6); ctx.lineTo(sx + sp.sw / 2, baseY);
          ctx.closePath(); ctx.fill();
          ctx.strokeStyle = '#FEF3C7'; ctx.lineWidth = 1.4; ctx.stroke();
        });
      }
      ctx.restore();
    }

    _drawPowerupOrb(ctx, x, y, r, kind, t) {
      if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(r) || r <= 0) return;
      const rad = Math.max(4, r);
      ctx.save();
      ctx.translate(x, y);
      ctx.save();
      ctx.rotate(t * 3.2);
      ctx.strokeStyle = kind === 'shield' ? '#7DD3FC' : kind === 'heal' ? '#86EFAC' : '#FEF08A';
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.ellipse(0, 0, rad + 5, rad * 0.55, 0.4, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();

      const og = ctx.createRadialGradient(-4, -5, 2, 0, 0, rad);
      if (kind === 'shield') {
        og.addColorStop(0, '#E0F2FE'); og.addColorStop(0.55, '#0EA5E9'); og.addColorStop(1, '#0369A1');
      } else if (kind === 'heal') {
        og.addColorStop(0, '#DCFCE7'); og.addColorStop(0.55, '#22C55E'); og.addColorStop(1, '#15803D');
      } else {
        og.addColorStop(0, '#FEF9C3'); og.addColorStop(0.55, '#FACC15'); og.addColorStop(1, '#CA8A04');
      }
      ctx.fillStyle = og;
      ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#0F172A';
      ctx.font = 'bold 12.5px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(kind === 'shield' ? '🛡' : kind === 'heal' ? '💚' : '⚡', 0, 4.5);
      ctx.restore();
    }

    _drawBoss25D(ctx, bs, t) {
      ctx.save();
      ctx.translate(bs.x, bs.y + Math.sin(t * 4) * 4);
      ctx.fillStyle = `${bs.color}33`;
      ctx.beginPath(); ctx.arc(0, 0, 46 + Math.sin(t * 8) * 3, 0, Math.PI * 2); ctx.fill();

      if (bs.id === 'bug-boss') {
        const wingAng = Math.sin(t * 24) * 0.35;
        ctx.fillStyle = 'rgba(134, 239, 172, 0.55)';
        ctx.beginPath();
        ctx.ellipse(-18, -22, 16, 8, -0.5 + wingAng, 0, Math.PI * 2);
        ctx.ellipse(18, -22, 16, 8, 0.5 - wingAng, 0, Math.PI * 2);
        ctx.fill();
        const bg = ctx.createRadialGradient(-8, -10, 4, 0, 0, 34);
        bg.addColorStop(0, '#86EFAC'); bg.addColorStop(0.6, '#16A34A'); bg.addColorStop(1, '#052E16');
        ctx.fillStyle = bg; ctx.beginPath(); ctx.ellipse(0, 2, 32, 26, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#DCFCE7'; ctx.lineWidth = 2.4; ctx.stroke();
        ctx.fillStyle = '#0F172A';
        ctx.beginPath();
        ctx.ellipse(-11, -2, 8, 5, -0.25, 0, Math.PI * 2);
        ctx.ellipse(11, -2, 8, 5, 0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FACC15';
        ctx.beginPath(); ctx.arc(-12, -2, 2.5, 0, Math.PI * 2); ctx.arc(10, -2, 2.5, 0, Math.PI * 2); ctx.fill();
      } else if (bs.id === 'psu-boss') {
        const fg = ctx.createRadialGradient(-6, -8, 4, 0, 0, 34);
        fg.addColorStop(0, '#FEF08A'); fg.addColorStop(0.55, '#EA580C'); fg.addColorStop(1, '#7C2D12');
        ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(0, 0, 32, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#FED7AA'; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.save(); ctx.rotate(t * 7); ctx.fillStyle = '#1E293B';
        for (let b = 0; b < 4; b++) {
          ctx.rotate(Math.PI / 2);
          ctx.beginPath(); ctx.ellipse(14, 0, 12, 4.5, 0.2, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
        ctx.fillStyle = '#FEF08A'; ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill();
      } else if (bs.id === 'ransom-boss') {
        const rg = ctx.createLinearGradient(0, -34, 0, 34);
        rg.addColorStop(0, '#FB7185'); rg.addColorStop(0.6, '#E11D48'); rg.addColorStop(1, '#4C0519');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.moveTo(-28, 28); ctx.lineTo(-28, -4); ctx.arc(0, -4, 28, Math.PI, 0);
        ctx.lineTo(28, 28); ctx.lineTo(14, 18); ctx.lineTo(0, 28); ctx.lineTo(-14, 18);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#FECDD3'; ctx.lineWidth = 2.2; ctx.stroke();
        ctx.fillStyle = '#0F172A'; ctx.fillRect(-10, -2, 20, 16);
        ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.arc(0, -2, 6, Math.PI, 0); ctx.stroke();
      } else {
        ctx.fillStyle = 'rgba(192, 132, 252, 0.35)';
        ctx.beginPath(); ctx.ellipse(0, -14, 22, 16, 0, Math.PI, 0); ctx.fill();
        const sg = ctx.createLinearGradient(-48, -10, 48, 20);
        sg.addColorStop(0, '#E879F9'); sg.addColorStop(0.5, '#7E22CE'); sg.addColorStop(1, '#3B0764');
        ctx.fillStyle = sg;
        ctx.beginPath(); ctx.ellipse(0, 2, 48, 18, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#F5D0FE'; ctx.lineWidth = 2.4; ctx.stroke();
        for (let l = -2; l <= 2; l++) {
          ctx.fillStyle = (Math.floor(t * 8 + l) % 2 === 0) ? '#38BDF8' : '#FACC15';
          ctx.beginPath(); ctx.arc(l * 15, 2, 3.2, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.restore();
    }

    _drawTechDino(ctx, t) {
      const d = this.dino;
      const heightRatio = Math.max(0.35, 1 - (this.groundY - (d.y + d.h)) / 180);
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
      ctx.beginPath();
      ctx.ellipse(d.x + 22, this.groundY + 3, 22 * heightRatio, 5.5 * heightRatio, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const cx = d.x + d.w / 2;
      const cy = d.y + d.h / 2;
      ctx.save();
      ctx.translate(cx, cy);
      if (d.ducking) {
        ctx.translate(4, 6);
        ctx.rotate(0.24);
      } else if (!d.grounded) {
        ctx.rotate(Math.max(-0.18, Math.min(0.16, d.vy * 0.0003)));
      }

      if (this.shieldActive) {
        const shGrad = ctx.createRadialGradient(0, 0, 14, 0, 0, 38);
        shGrad.addColorStop(0, 'rgba(56, 189, 248, 0.05)');
        shGrad.addColorStop(1, 'rgba(56, 189, 248, 0.42)');
        ctx.fillStyle = shGrad;
        ctx.beginPath(); ctx.arc(0, 0, 36, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#7DD3FC'; ctx.lineWidth = 2.4; ctx.stroke();
      }

      const main1 = this.overclockTimer > 0 ? '#FEF08A' : '#84CC16';
      const main2 = this.overclockTimer > 0 ? '#CA8A04' : '#3F6212';
      const bodyGrad = ctx.createLinearGradient(-20, -24, 22, 22);
      bodyGrad.addColorStop(0, main1);
      bodyGrad.addColorStop(1, main2);

      const stride = d.grounded ? Math.sin(d.runClock * 11) : 0.4;
      const drawLeg = (hipX, phase, dark) => {
        ctx.save();
        ctx.translate(hipX, 11);
        ctx.rotate(phase * 0.55);
        ctx.fillStyle = dark ? '#1E3538' : '#365314';
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(-4, 0, 8, 12, 3) : ctx.fillRect(-4, 0, 8, 12);
        ctx.fill();
        ctx.fillStyle = '#0F172A';
        ctx.beginPath(); ctx.ellipse(2, 13, 6.5, 3, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      };
      drawLeg(-4, -stride, true);

      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.moveTo(-8, 4);
      ctx.quadraticCurveTo(-24, 2, -32, -7 + Math.sin(t * 14) * 2);
      ctx.quadraticCurveTo(-20, 12, -4, 15);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#1E3538'; ctx.lineWidth = 1.8; ctx.stroke();

      [[-18, -1], [-12, -8], [-6, -15]].forEach(([fx, fy]) => {
        ctx.fillStyle = '#38BDF8';
        ctx.beginPath(); ctx.moveTo(fx - 3, fy + 4); ctx.lineTo(fx - 7, fy - 4); ctx.lineTo(fx + 2, fy); ctx.closePath(); ctx.fill();
      });

      ctx.fillStyle = bodyGrad;
      ctx.beginPath(); ctx.ellipse(-2, 4, 15, 16, -0.25, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#1E3538'; ctx.lineWidth = 2; ctx.stroke();

      ctx.fillStyle = '#0F172A';
      ctx.beginPath(); ctx.ellipse(4, 5, 7, 10, -0.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath(); ctx.arc(5, 5, 3 + Math.sin(t * 10) * 0.6, 0, Math.PI * 2); ctx.fill();

      ctx.strokeStyle = '#3F6212'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(9, 2); ctx.lineTo(17, 5); ctx.lineTo(19, 9); ctx.stroke();

      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.moveTo(-2, -11);
      ctx.quadraticCurveTo(-4, -27, 11, -27);
      ctx.quadraticCurveTo(28, -27, 29, -15);
      ctx.quadraticCurveTo(27, -10, 14, -10);
      ctx.lineTo(22, -7);
      ctx.quadraticCurveTo(10, -4, 0, -8);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#1E3538'; ctx.lineWidth = 2; ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.moveTo(20, -10); ctx.lineTo(22, -6.5); ctx.lineTo(24, -10); ctx.closePath(); ctx.fill();

      const vGrad = ctx.createLinearGradient(6, -24, 24, -15);
      vGrad.addColorStop(0, '#0F172A'); vGrad.addColorStop(1, '#1E293B');
      ctx.fillStyle = vGrad;
      ctx.beginPath();
      ctx.moveTo(7, -22); ctx.lineTo(24, -21); ctx.lineTo(22, -14); ctx.lineTo(8, -15);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.fillStyle = '#4ADE80'; ctx.beginPath(); ctx.arc(17, -18, 2.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(18, -19, 1, 0, Math.PI * 2); ctx.fill();

      drawLeg(4, stride, false);
      ctx.restore();
    }

    _drawSpaceScene(ctx, t) {
      const W = this.W;
      const H = this.H;
      const layout = this.laneLayout;

      const topLeft = this._projectLaneX(W * layout.roadLeft, 0);
      const topRight = this._projectLaneX(W * layout.roadRight, 0);
      const botLeft = this._projectLaneX(W * layout.roadLeft, H);
      const botRight = this._projectLaneX(W * layout.roadRight, H);

      const roadGrad = ctx.createLinearGradient(0, 0, 0, H);
      roadGrad.addColorStop(0, 'rgba(11, 20, 44, 0.92)');
      roadGrad.addColorStop(1, 'rgba(15, 34, 70, 0.97)');
      ctx.fillStyle = roadGrad;
      ctx.beginPath();
      ctx.moveTo(topLeft, 0); ctx.lineTo(topRight, 0);
      ctx.lineTo(botRight, H); ctx.lineTo(botLeft, H);
      ctx.closePath();
      ctx.fill();

      // Iluminar suavemente el carril donde está el jugador
      const halfSpan = (layout.roadRight - layout.roadLeft) * W / (2 * this.laneCount);
      const curCenter = this.laneCenters[this.targetLane];
      ctx.fillStyle = 'rgba(56, 189, 248, 0.08)';
      ctx.beginPath();
      ctx.moveTo(this._projectLaneX(curCenter - halfSpan, 0), 0);
      ctx.lineTo(this._projectLaneX(curCenter + halfSpan, 0), 0);
      ctx.lineTo(this._projectLaneX(curCenter + halfSpan, H), H);
      ctx.lineTo(this._projectLaneX(curCenter - halfSpan, H), H);
      ctx.closePath();
      ctx.fill();

      // Líneas horizontales de velocidad en perspectiva
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
      ctx.lineWidth = 1.4;
      for (let g = 0; g < 9; g++) {
        const rawY = ((g * 52 + this.scrollRoad * 1.1) % H);
        const yP = Math.pow(rawY / H, 1.35) * H;
        ctx.beginPath();
        ctx.moveTo(this._projectLaneX(W * layout.roadLeft, yP), yP);
        ctx.lineTo(this._projectLaneX(W * layout.roadRight, yP), yP);
        ctx.stroke();
      }

      // Rieles exteriores neón
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(topLeft, 0); ctx.lineTo(botLeft, H);
      ctx.moveTo(topRight, 0); ctx.lineTo(botRight, H);
      ctx.stroke();

      // Divisores convergentes dinámicos para 3, 4 o 5 carriles
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.5)';
      ctx.lineWidth = 2;
      ctx.setLineDash([22, 20]);
      ctx.lineDashOffset = -this.scrollRoad;
      for (let idx = 0; idx < this.laneCount - 1; idx++) {
        const divX = (this.laneCenters[idx] + this.laneCenters[idx + 1]) / 2;
        ctx.beginPath();
        ctx.moveTo(this._projectLaneX(divX, 0), 0);
        ctx.lineTo(this._projectLaneX(divX, H), H);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // Etiquetas de carriles abajo
      ctx.fillStyle = 'rgba(186, 230, 253, 0.78)';
      ctx.font = 'bold 10.5px monospace';
      ctx.textAlign = 'center';
      layout.labels.forEach((lbl, idx) => {
        ctx.fillText(lbl, this._projectLaneX(idx, H - 10), H - 10);
      });

      // Barra de meta / hito infinito
      const target = this.endlessMode ? this.nextEndlessMilestone : this.cfg.targetPts;
      const baseOrigin = this.endlessMode ? Math.max(0, this.nextEndlessMilestone - 1000) : 0;
      const pct = Math.max(0, Math.min(1, (this.score - baseOrigin) / Math.max(1, target - baseOrigin)));
      ctx.save();
      ctx.fillStyle = 'rgba(10, 18, 34, 0.78)';
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(12, 12, 194, 28, 9) : ctx.fillRect(12, 12, 194, 28);
      ctx.fill();
      ctx.strokeStyle = this.endlessMode ? '#FACC15' : '#38BDF8';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.fillRect(18, 28, 182, 6);
      ctx.fillStyle = this.endlessMode ? '#FACC15' : '#38BDF8';
      ctx.fillRect(18, 28, 182 * pct, 6);
      ctx.fillStyle = '#E0F2FE';
      ctx.font = 'bold 10px Segoe UI, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(this.endlessMode ? `Infinito +15 XP: ${target}` : `Meta: ${target.toLocaleString('es-ES')} (${Math.round(pct * 100)}%)`, 18, 23);
      ctx.restore();

      // Oleadas variadas en perspectiva 3D
      this.laneWaves.forEach((en) => {
        const sc = this._projectScale(en.y);
        const px = this._projectLaneX(en.x, en.y);
        ctx.save();
        ctx.translate(px, en.y);
        ctx.scale(sc, sc);

        if (en.kind === 'tetris') {
          const hw = en.w / 2, hh = en.h / 2;
          ctx.fillStyle = 'rgba(255,255,255,0.28)';
          ctx.beginPath();
          ctx.moveTo(-hw, -hh); ctx.lineTo(-hw + 8, -hh - 8); ctx.lineTo(hw + 8, -hh - 8); ctx.lineTo(hw, -hh);
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
          ctx.beginPath();
          ctx.moveTo(hw, -hh); ctx.lineTo(hw + 8, -hh - 8); ctx.lineTo(hw + 8, hh - 8); ctx.lineTo(hw, hh);
          ctx.closePath(); ctx.fill();
          const tg = ctx.createLinearGradient(-hw, -hh, hw, hh);
          tg.addColorStop(0, en.color); tg.addColorStop(1, '#1E1B4B');
          ctx.fillStyle = tg; ctx.fillRect(-hw, -hh, en.w, en.h);
          ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2; ctx.strokeRect(-hw, -hh, en.w, en.h);
          ctx.strokeStyle = 'rgba(255,255,255,0.35)';
          ctx.beginPath(); ctx.moveTo(0, -hh); ctx.lineTo(0, hh); ctx.stroke();
          ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 10px monospace'; ctx.textAlign = 'center';
          ctx.fillText('TETRIS BUG', 0, 4);
        } else if (en.kind === 'kamikaze') {
          // Cohete Interceptor carmesí veloz
          ctx.fillStyle = 'rgba(244, 63, 94, 0.36)';
          ctx.beginPath(); ctx.ellipse(0, -18, 9, 14, 0, 0, Math.PI * 2); ctx.fill();
          const kg = ctx.createLinearGradient(-14, -18, 14, 22);
          kg.addColorStop(0, '#FB7185'); kg.addColorStop(1, '#881337');
          ctx.fillStyle = kg;
          ctx.beginPath();
          ctx.moveTo(0, 24); ctx.lineTo(16, -14); ctx.lineTo(6, -10); ctx.lineTo(0, -22); ctx.lineTo(-6, -10); ctx.lineTo(-16, -14);
          ctx.closePath(); ctx.fill();
          ctx.strokeStyle = '#FFE4E6'; ctx.lineWidth = 1.8; ctx.stroke();
          ctx.fillStyle = '#FEF08A'; ctx.beginPath(); ctx.arc(0, 3, 4, 0, Math.PI * 2); ctx.fill();
        } else if (en.kind === 'meteor') {
          // Asteroide de datos corruptos rotando
          ctx.rotate(en.wobble * 0.45);
          const mg = ctx.createRadialGradient(-5, -5, 4, 0, 0, 22);
          mg.addColorStop(0, '#FDBA74'); mg.addColorStop(0.55, '#C2410C'); mg.addColorStop(1, '#431407');
          ctx.fillStyle = mg;
          ctx.beginPath();
          for (let k = 0; k < 7; k++) {
            const ang = (Math.PI * 2 * k) / 7;
            const r = k % 2 === 0 ? 22 : 16;
            if (k === 0) ctx.moveTo(Math.cos(ang) * r, Math.sin(ang) * r);
            else ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
          }
          ctx.closePath(); ctx.fill();
          ctx.strokeStyle = '#FED7AA'; ctx.lineWidth = 1.8; ctx.stroke();
          ctx.fillStyle = '#FEF08A'; ctx.font = 'bold 9px monospace'; ctx.textAlign = 'center';
          ctx.fillText('010', 0, 3);
        } else if (en.kind === 'turret') {
          // Satélite Hexagonal Blindado
          ctx.rotate(t * 2.2);
          const sg = ctx.createRadialGradient(0, 0, 4, 0, 0, 24);
          sg.addColorStop(0, '#7DD3FC'); sg.addColorStop(0.6, '#0284C7'); sg.addColorStop(1, '#082F49');
          ctx.fillStyle = sg;
          ctx.beginPath();
          for (let k = 0; k < 6; k++) {
            const ang = (Math.PI * 2 * k) / 6;
            if (k === 0) ctx.moveTo(Math.cos(ang) * 23, Math.sin(ang) * 23);
            else ctx.lineTo(Math.cos(ang) * 23, Math.sin(ang) * 23);
          }
          ctx.closePath(); ctx.fill();
          ctx.strokeStyle = '#E0F2FE'; ctx.lineWidth = 2; ctx.stroke();
          ctx.fillStyle = '#FACC15'; ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill();
        } else {
          // Bicho Galaga (púrpura) o Virus Zigzag (verde/cian)
          const sx = Math.sin(en.wobble) * (en.kind === 'zigzag' ? 11 : 6);
          ctx.translate(sx, 0);
          const wingSpread = 22 + Math.sin(t * 18 + en.wobble) * 5;
          ctx.fillStyle = en.kind === 'zigzag' ? '#34D399' : '#E879F9';
          ctx.beginPath();
          ctx.moveTo(0, 0); ctx.lineTo(-wingSpread, -10); ctx.lineTo(-wingSpread + 4, 8); ctx.closePath();
          ctx.moveTo(0, 0); ctx.lineTo(wingSpread, -10); ctx.lineTo(wingSpread - 4, 8); ctx.closePath();
          ctx.fill();
          const bugGrad = ctx.createRadialGradient(-4, -5, 3, 0, 0, 20);
          if (en.kind === 'zigzag') {
            bugGrad.addColorStop(0, '#A7F3D0'); bugGrad.addColorStop(0.55, '#059669'); bugGrad.addColorStop(1, '#064E3B');
          } else {
            bugGrad.addColorStop(0, '#F0ABFC'); bugGrad.addColorStop(0.55, '#9333EA'); bugGrad.addColorStop(1, '#3B0764');
          }
          ctx.fillStyle = bugGrad;
          ctx.beginPath(); ctx.ellipse(0, 0, 17, 14, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#FAE8FF'; ctx.lineWidth = 1.8; ctx.stroke();
          ctx.fillStyle = '#FEF08A';
          ctx.beginPath(); ctx.arc(-6, -2, 3, 0, Math.PI * 2); ctx.arc(6, -2, 3, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      });

      this.powerups.forEach((pu) => {
        const sc = this._projectScale(pu.y);
        const px = this._projectLaneX(pu.x, pu.y);
        this._drawPowerupOrb(ctx, px, pu.y, pu.r * sc, pu.kind, t);
      });

      this.enemyBullets.forEach((eb) => {
        const px = this._projectLaneX(eb.x, eb.y);
        ctx.save();
        ctx.translate(px, eb.y);
        ctx.rotate(t * 8);
        ctx.fillStyle = 'rgba(244, 63, 94, 0.35)';
        ctx.beginPath(); ctx.arc(0, 0, eb.r * 1.8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FB7185'; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const ang = (Math.PI * 2 * k) / 6;
          const rad = k % 2 === 0 ? eb.r * 1.4 : eb.r * 0.65;
          if (k === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
          else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      });

      this.bullets.forEach((b) => {
        const px = this._projectLaneX(b.x, b.y);
        const sc = this._projectScale(b.y);
        ctx.save();
        const bGrad = ctx.createLinearGradient(px, b.y - 16, px, b.y + 8);
        bGrad.addColorStop(0, '#FFFFFF');
        bGrad.addColorStop(0.5, b.color || '#38BDF8');
        bGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = bGrad;
        ctx.beginPath(); ctx.ellipse(px, b.y, 4 * sc, 13 * sc, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });

      if (this.activeBoss) this._drawBoss25D(ctx, this.activeBoss, t);

      const blinkSkip = this.invulnTimer > 0 && Math.floor(t * 16) % 2 === 0;
      if (!blinkSkip) {
        const px = this.playerLaneX;
        const py = H - 58;
        const tilt = Math.max(-0.24, Math.min(0.24, (this.laneCenters[this.targetLane] - this.playerLaneX) * 0.005));
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(tilt);

        if (this.shieldActive) {
          ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(56, 189, 248, 0.14)'; ctx.fill();
          ctx.strokeStyle = '#7DD3FC'; ctx.lineWidth = 2.6; ctx.stroke();
        }

        const flameH = 12 + Math.sin(t * 34) * 5;
        [-10, 10].forEach((fx) => {
          ctx.fillStyle = this.overclockTimer > 0 ? '#FACC15' : '#38BDF8';
          ctx.beginPath(); ctx.moveTo(fx - 4, 15); ctx.lineTo(fx, 15 + flameH); ctx.lineTo(fx + 4, 15); ctx.closePath(); ctx.fill();
        });

        const shipGrad = ctx.createLinearGradient(-26, -26, 26, 20);
        shipGrad.addColorStop(0, this.overclockTimer > 0 ? '#FEF08A' : '#A3E635');
        shipGrad.addColorStop(0.55, this.overclockTimer > 0 ? '#EAB308' : '#4D9412');
        shipGrad.addColorStop(1, '#1E3538');
        ctx.fillStyle = shipGrad;
        ctx.beginPath();
        ctx.moveTo(0, -28); ctx.lineTo(28, 16); ctx.lineTo(10, 12); ctx.lineTo(0, 20); ctx.lineTo(-10, 12); ctx.lineTo(-28, 16);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2; ctx.stroke();

        const cabGrad = ctx.createLinearGradient(0, -14, 0, 6);
        cabGrad.addColorStop(0, '#E0F2FE'); cabGrad.addColorStop(1, '#0284C7');
        ctx.fillStyle = cabGrad;
        ctx.beginPath(); ctx.ellipse(0, -4, 6.5, 11, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.2; ctx.stroke();
        ctx.restore();
      }
    }

    destroy() {
      this.destroyed = true;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      window.removeEventListener('keydown', this._boundKeyDown);
      window.removeEventListener('keyup', this._boundKeyUp);
    }
  }

  window.TIQuest.byteRunner = {
    mount(container, level = 'Novato', opts = {}) {
      return new ArcadeActionSession(container, level, opts);
    },
    mountDino(container, level = 'Novato', opts = {}) {
      return new ArcadeActionSession(container, level, { ...opts, mode: 'dino' });
    },
    mountSpace(container, level = 'Novato', opts = {}) {
      return new ArcadeActionSession(container, level, { ...opts, mode: 'space' });
    }
  };
})();
