/**
 * TI QUEST - Motor Interactivo HD del Campus FIE (Babylon.js Stylized HD · Estilo Fortnite/GTA Ligero)
 * - Avatar estilizado articulado (extremidades redondeadas, mochila tech, zapatillas, torso perfilado y accesorios 3D)
 * - Domo de cielo degradado atmosférico (Día / Atardecer / Noche) + iluminación calibrada + ACES Filmic + GlowLayer ligero
 * - Optimización de rendimiento: encapsulado eficiente de DPR, congelado de matrices estáticas y reuso de texturas
 * - Cámara 1ª/3ª persona suavizada con anticolisión, raycast hover/clic en modelos 3D e Inspector en Vivo
 */

(function () {
  'use strict';

  window.TIQuest = window.TIQuest || {};

  const QUALITY_SETTINGS = {
    low: { label: 'Fluido (Equipos básicos)', maxDpr: 0.95, shadows: false, shadowSize: 512, glow: false, fogEnd: 88 },
    medium: { label: 'HD Ligero (Recomendado)', maxDpr: 1.2, shadows: true, shadowSize: 1024, glow: true, fogEnd: 118 },
    high: { label: 'Alta HD (Fortnite/GTA Look)', maxDpr: 1.45, shadows: true, shadowSize: 1536, glow: true, fogEnd: 140 },
    ultra: { label: 'Ultra HD (Máximo detalle)', maxDpr: 1.75, shadows: true, shadowSize: 2048, glow: true, fogEnd: 165 }
  };

  const LIGHTING_PRESETS = {
    day: {
      label: '☀️ Día FIE',
      skyTop: '#2563EB',
      skyMid: '#60A5FA',
      skyHorizon: '#DBEAFE',
      fog: '#CFE8FC',
      hemiSky: '#FFFFFF',
      hemiGround: '#4A6B3E',
      hemiInt: 0.98,
      sunColor: '#FFF5DB',
      sunInt: 1.55,
      sunDir: [-0.42, -0.76, -0.48],
      rimColor: '#93C5FD',
      rimInt: 0.45,
      nightFactor: 0.0
    },
    sunset: {
      label: '🌅 Atardecer GTA',
      skyTop: '#4C1D95',
      skyMid: '#EA580C',
      skyHorizon: '#FDE047',
      fog: '#FDBA74',
      hemiSky: '#FFE0B5',
      hemiGround: '#43304A',
      hemiInt: 0.85,
      sunColor: '#FF9E44',
      sunInt: 1.45,
      sunDir: [0.58, -0.42, -0.48],
      rimColor: '#F472B6',
      rimInt: 0.55,
      nightFactor: 0.65
    },
    night: {
      label: '🌙 Noche Neón FIE',
      skyTop: '#020617',
      skyMid: '#0F172A',
      skyHorizon: '#1E3A8A',
      fog: '#0F1E36',
      hemiSky: '#60A5FA',
      hemiGround: '#131C2E',
      hemiInt: 0.72,
      sunColor: '#93C5FD',
      sunInt: 0.75,
      sunDir: [-0.35, -0.75, 0.38],
      rimColor: '#22D3EE',
      rimInt: 0.5,
      nightFactor: 1.0
    }
  };

  const AVATAR_STYLES_3D = {
    cipher: { skin: '#F1F5F9', torso: '#111827', accent: '#22C55E', legs: '#0F172A', arms: '#1F2937', shoes: '#16A34A', hair: '#0F172A', hat: 'hood', mask: 'anon', emblem: '>_', emblemCol: '#22C55E' },
    ada:    { skin: '#FFE0CC', torso: '#6D28D9', accent: '#38BDF8', legs: '#1E1B4B', arms: '#7C3AED', shoes: '#0284C7', hair: '#151B2E', hat: 'bob', glasses: '#F59E0B', emblem: '{ }', emblemCol: '#38BDF8' },
    nodo:   { skin: '#D89B72', torso: '#0284C7', accent: '#FACC15', legs: '#1E293B', arms: '#0EA5E9', shoes: '#EAB308', hair: '#1E293B', hat: 'hardhat', emblem: 'RJ45', emblemCol: '#FDE047' },
    pixel:  { skin: '#FBD2BC', torso: '#312E81', accent: '#EC4899', legs: '#170936', arms: '#4338CA', shoes: '#EC4899', hair: '#EC4899', hat: 'catears', mask: 'ninja', emblem: '★', emblemCol: '#22D3EE' },
    byte:   { skin: '#F0B68A', torso: '#334155', accent: '#F97316', legs: '#1E293B', arms: '#EA580C', shoes: '#F59E0B', hair: '#9A3412', hat: 'backcap', glasses: '#0F172A', emblem: 'CPU', emblemCol: '#FACC15' },
    nova:   { skin: '#DEA079', torso: '#F8FAFC', accent: '#EA4335', legs: '#1D4ED8', arms: '#E2E8F0', shoes: '#2563EB', hair: '#4A2C22', hat: 'googlecap', emblem: '☁', emblemCol: '#EA4335' },
    kernel: { skin: '#F3C39E', torso: '#1E293B', accent: '#38BDF8', legs: '#0F172A', arms: '#111827', shoes: '#0EA5E9', hair: '#1E293B', hat: 'messy', glasses: '#0F172A', emblem: 'ARCH', emblemCol: '#38BDF8' },
    iris:   { skin: '#CB8B69', torso: '#312E81', accent: '#06B6D4', legs: '#1E1B4B', arms: '#EC4899', shoes: '#06B6D4', hair: '#A855F7', hat: 'beret', glasses: '#FACC15', emblem: 'UI', emblemCol: '#06B6D4' },
    atlas:  { skin: '#BF825F', torso: '#064E3B', accent: '#FBBF24', legs: '#0F172A', arms: '#1E293B', shoes: '#D97706', hair: '#334155', hat: 'visor', emblem: '🛡', emblemCol: '#FBBF24' },
    neura:  { skin: '#E0E7FF', torso: '#E0E7FF', accent: '#22D3EE', legs: '#4338CA', arms: '#C7D2FE', shoes: '#06B6D4', hair: '#6366F1', hat: 'android', mask: 'oled', emblem: 'AI', emblemCol: '#22D3EE' }
  };

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function segmentBoxHitT(p0, p1, box, pad = 0.18) {
    const dx = p1.x - p0.x;
    const dy = p1.y - p0.y;
    const dz = p1.z - p0.z;
    let tmin = 0;
    let tmax = 1;
    const checks = [
      [p0.x, dx, box.minX - pad, box.maxX + pad],
      [p0.y, dy, box.minY - pad, box.maxY + pad],
      [p0.z, dz, box.minZ - pad, box.maxZ + pad]
    ];
    for (let i = 0; i < 3; i++) {
      const [orig, dir, bmin, bmax] = checks[i];
      if (Math.abs(dir) < 1e-6) {
        if (orig < bmin || orig > bmax) return null;
      } else {
        let t1 = (bmin - orig) / dir;
        let t2 = (bmax - orig) / dir;
        if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
        tmin = Math.max(tmin, t1);
        tmax = Math.min(tmax, t2);
        if (tmin > tmax) return null;
      }
    }
    return tmin >= 0 && tmin <= 1 ? tmin : null;
  }

  function makeAvatarFaceTexture(BABYLON, scene, style) {
    const tex = new BABYLON.DynamicTexture(`avFace_${Math.random().toString(36).slice(2, 7)}`, { width: 256, height: 256 }, scene, true);
    const ctx = tex.getContext();
    ctx.fillStyle = style.skin;
    ctx.fillRect(0, 0, 256, 256);

    if (style.mask === 'anon') {
      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath();
      ctx.ellipse(128, 128, 98, 108, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(58, 86, 50, 24);
      ctx.fillRect(148, 86, 50, 24);
      ctx.beginPath();
      ctx.moveTo(78, 174);
      ctx.quadraticCurveTo(128, 204, 178, 174);
      ctx.lineWidth = 7;
      ctx.strokeStyle = '#0F172A';
      ctx.stroke();
      ctx.fillRect(116, 178, 24, 30);
    } else if (style.mask === 'ninja') {
      ctx.fillStyle = '#1E1B4B';
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = style.skin;
      ctx.beginPath();
      ctx.roundRect(34, 86, 188, 52, 16);
      ctx.fill();
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(88, 112, 14, 0, Math.PI * 2);
      ctx.arc(168, 112, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#22D3EE';
      ctx.fillRect(92, 106, 6, 6);
      ctx.fillRect(172, 106, 6, 6);
    } else if (style.mask === 'oled') {
      ctx.fillStyle = '#0B1120';
      ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = '#22D3EE';
      ctx.lineWidth = 8;
      ctx.strokeRect(20, 48, 216, 148);
      ctx.fillStyle = '#22D3EE';
      ctx.beginPath();
      ctx.roundRect(56, 98, 46, 32, 8);
      ctx.roundRect(154, 98, 46, 32, 8);
      ctx.fill();
      ctx.fillRect(94, 156, 68, 10);
    } else {
      // Rostro clásico estilo Roblox cuadrado (ojos nítidos, cejas rectas y sonrisa)
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(58, 70, 44, 10);
      ctx.fillRect(154, 70, 44, 10);

      ctx.fillStyle = '#0F172A';
      ctx.fillRect(68, 92, 26, 36);
      ctx.fillRect(162, 92, 26, 36);

      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(73, 97, 10, 10);
      ctx.fillRect(167, 97, 10, 10);

      if (style.glasses) {
        ctx.strokeStyle = style.glasses;
        ctx.lineWidth = 9;
        ctx.strokeRect(50, 86, 62, 48);
        ctx.strokeRect(144, 86, 62, 48);
        ctx.fillStyle = style.glasses;
        ctx.fillRect(112, 105, 32, 9);
      }

      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 10;
      ctx.lineCap = 'square';
      ctx.beginPath();
      ctx.arc(128, 148, 30, 0.22, Math.PI - 0.22);
      ctx.stroke();
    }
    tex.update();
    return tex;
  }

  function makeTorsoTexture(BABYLON, scene, style) {
    const tex = new BABYLON.DynamicTexture(`avTorso_${Math.random().toString(36).slice(2, 7)}`, { width: 256, height: 256 }, scene, true);
    const ctx = tex.getContext();
    ctx.fillStyle = style.torso;
    ctx.fillRect(0, 0, 256, 256);

    // Torso cuadrado estilo Roblox con cuello/chaqueta voxel y emblema cuadrado
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    ctx.fillRect(0, 0, 256, 30);
    ctx.fillStyle = style.accent;
    ctx.fillRect(121, 0, 14, 256);
    ctx.fillRect(0, 232, 256, 24);

    ctx.fillStyle = '#0F172A';
    ctx.fillRect(74, 74, 108, 108);
    ctx.lineWidth = 7;
    ctx.strokeStyle = style.emblemCol;
    ctx.strokeRect(74, 74, 108, 108);
    ctx.fillStyle = style.emblemCol;
    ctx.font = '900 38px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(style.emblem, 128, 128);
    tex.update();
    return tex;
  }

  function makePlayerLabelBillboard(BABYLON, scene, playerName, rankText) {
    const tex = new BABYLON.DynamicTexture(`avLbl_${Math.random().toString(36).slice(2, 7)}`, { width: 460, height: 118 }, scene, true);
    const ctx = tex.getContext();
    ctx.fillStyle = 'rgba(9, 17, 32, 0.88)';
    ctx.beginPath();
    ctx.roundRect(10, 10, 440, 98, 26);
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#38BDF8';
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 32px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText((playerName || 'Explorador').slice(0, 18), 230, 52);

    ctx.fillStyle = '#FACC15';
    ctx.font = '800 22px "Segoe UI", sans-serif';
    ctx.fillText(rankText, 230, 86);
    tex.update();

    const mat = new BABYLON.StandardMaterial(`avLblMat_${Math.random().toString(36).slice(2, 6)}`, scene);
    mat.diffuseTexture = tex;
    mat.emissiveTexture = tex;
    mat.opacityTexture = tex;
    mat.useAlphaFromDiffuseTexture = true;
    mat.disableLighting = true;
    mat.backFaceCulling = false;

    const plane = BABYLON.MeshBuilder.CreatePlane(`avLblPlane_${Math.random().toString(36).slice(2, 6)}`, { width: 1.75, height: 0.46 }, scene);
    plane.material = mat;
    plane.position.y = 2.45;
    plane.billboardMode = BABYLON.Mesh.BILLBOARDMODE_ALL;
    return plane;
  }

  class CampusFIE3D {
    constructor(hostEl, options = {}) {
      this.hostEl = hostEl;
      this.options = options;

      const isMobileLike = (window.innerWidth <= 900) || ('ontouchstart' in window);
      this.quality = localStorage.getItem('tiquest_fie_quality') || (isMobileLike ? 'medium' : 'high');
      if (!QUALITY_SETTINGS[this.quality]) this.quality = 'high';

      this.lightingMode = localStorage.getItem('tiquest_fie_lighting') || 'day';
      if (!LIGHTING_PRESETS[this.lightingMode]) this.lightingMode = 'day';

      this.cameraMode = '3p';
      this.autoDoors = true;
      this.touchEnabled = isMobileLike;

      this.player = {
        x: 6.5,
        y: 0.0,
        z: 29.5,
        vy: 0,
        yaw: 0.14,
        onGround: true,
        walkPhase: 0,
        stepTimer: 0
      };

      this.camYaw = 0.14;
      this.camPitch = 0.25;
      this.camDist = 5.2;
      this.smoothCamPos = null;
      this.smoothCamTarget = null;

      this.keys = {};
      this.joyVec = { x: 0, y: 0 };
      this.nearestTarget = null;
      this.activeStation = null;
      this.selectedInspectId = null;
      this.hoveredInspect = null;
      this.currentZoneId = '';
      this.disposed = false;

      this._boundListeners = [];
      this.fpsFrames = 0;
      this.fpsAccum = 0;
      this.lastTime = performance.now();
    }

    mount() {
      if (!window.BABYLON) {
        this.hostEl.innerHTML = `<div class="p-3 text-center">No se encontró Babylon.js para renderizar el Campus FIE HD. Comprueba tu conexión a internet o recarga la página.</div>`;
        return;
      }

      this._renderShellHTML();
      this._initBabylonScene();
      this._rebuildWorld();
      this._rebuildAvatar();
      this._applyLightingPreset(this.lightingMode);
      this._bindControls();
      this._updateProgressUI();
      this._checkWebXRSupport();

      if (this.options.initialClassroom) {
        this.teleportTo(this.options.initialClassroom);
      }

      this.lastTime = performance.now();
      this.engine.runRenderLoop(() => this._loop());
    }

    _renderShellHTML() {
      this.hostEl.innerHTML = `
        <div class="fie-shell-card">
          <div class="fie-toolbar-top">
            <div class="fie-toolbar-group">
              <span class="fie-engine-badge" title="Campus FIE Estilo Roblox Blocky 3D">🧱 Modo Roblox 3D</span>
              <button type="button" id="fie-btn-cam" class="fie-hud-btn active" title="Cambiar entre 3ª y 1ª persona (Tecla V)">
                🎥 Vista: 3ª Persona (V)
              </button>
              <button type="button" id="fie-btn-mouselock" class="fie-hud-btn" title="Activar o soltar cámara libre con el ratón sin mantener clic (Tecla C)">
                🖱️ Ratón Libre (C)
              </button>
              <button type="button" id="fie-btn-touch" class="fie-hud-btn ${this.touchEnabled ? 'active' : ''}" title="Mostrar u ocultar joystick táctil">
                📱 Táctil
              </button>
              <button type="button" id="fie-btn-autodoors" class="fie-hud-btn active" title="Abrir puertas automáticamente al acercarse o manualmente con E">
                🚪 Puertas: Auto + [E]
              </button>
            </div>

            <div class="fie-toolbar-group">
              <label for="fie-select-light" style="font-size:11.5px; font-weight:800;">Ambiente:</label>
              <select id="fie-select-light" class="fie-hud-select" aria-label="Ambiente e iluminación del campus">
                ${Object.entries(LIGHTING_PRESETS).map(([k, v]) => `<option value="${k}" ${this.lightingMode === k ? 'selected' : ''}>${v.label}</option>`).join('')}
              </select>

              <label for="fie-select-quality" style="font-size:11.5px; font-weight:800;">Gráficos:</label>
              <select id="fie-select-quality" class="fie-hud-select" aria-label="Calidad gráfica 3D">
                ${Object.entries(QUALITY_SETTINGS).map(([k, v]) => `<option value="${k}" ${this.quality === k ? 'selected' : ''}>${v.label}</option>`).join('')}
              </select>

              <button type="button" id="fie-btn-xr" class="fie-hud-btn" title="Iniciar sesión WebXR en visor compatible">
                🥽 WebXR
              </button>
              <button type="button" id="fie-btn-fs" class="fie-hud-btn" title="Pantalla completa">
                ⛶ Ampliar
              </button>
            </div>
          </div>

          <div id="fie-viewport-wrap" class="fie-viewport-wrap">
            <div id="fie-canvas-mount" class="fie-canvas-mount" tabindex="0" aria-label="Campus FIE HD con motor Babylon.js">
              <canvas id="fie-babylon-canvas"></canvas>
            </div>

            <div class="fie-hud-ZoneBadge" aria-live="polite">
              <span id="fie-zone-eyebrow" class="fie-zone-eyebrow">EXTERIOR · BABYLON.JS HD</span>
              <span id="fie-zone-name" class="fie-zone-name">Fachada Facultad de Informática y Electrónica</span>
              <span id="fie-zone-sub" class="fie-zone-sub">Camina al Atrio "FIE" o haz clic en cualquier modelo</span>
            </div>

            <div class="fie-hud-progress">
              <span>🏛️ Aulas FIE: <strong id="fie-classrooms-done">0 / 6</strong></span>
              <span id="fie-fps-chip" class="fie-fps-chip">60 FPS</span>
            </div>

            <div id="fie-pick-badge" class="fie-pick-badge hidden">
              <span id="fie-pick-label">🖱️ Clic para inspeccionar pieza HD</span>
            </div>

            <div id="fie-crosshair" class="fie-crosshair"></div>

            <button type="button" id="fie-interact-prompt" class="fie-interact-prompt hidden">
              <span class="fie-key-cap">E</span>
              <span id="fie-interact-label">Interactuar</span>
            </button>

            <div class="fie-controls-hint">
              <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> Mover · <strong>Arrastrar Clic Der/Izq</strong>, <kbd>←</kbd><kbd>↑</kbd><kbd>↓</kbd><kbd>→</kbd> o <kbd>C</kbd> <strong>Mover Cámara</strong> · <kbd>Espacio</kbd> Saltar · <kbd>E</kbd> Estación · <kbd>V</kbd> 1ª/3ª Persona
            </div>

            <div class="fie-cam-pad" aria-label="Controles rápidos de cámara">
              <button type="button" class="fie-cam-pad-btn" data-cam-dir="left" title="Girar cámara a la izquierda (← / Q)">◀</button>
              <div style="display:flex; flex-direction:column; gap:3px;">
                <button type="button" class="fie-cam-pad-btn" data-cam-dir="up" title="Inclinar cámara arriba (↑)">▲</button>
                <button type="button" class="fie-cam-pad-btn" data-cam-dir="down" title="Inclinar cámara abajo (↓)">▼</button>
              </div>
              <button type="button" class="fie-cam-pad-btn" data-cam-dir="right" title="Girar cámara a la derecha (→ / R)">▶</button>
            </div>

            <div id="fie-touch-layer" class="fie-touch-layer ${this.touchEnabled ? 'active' : ''}">
              <div id="fie-joystick-zone" class="fie-joystick-zone">
                <div id="fie-joystick-knob" class="fie-joystick-knob"></div>
              </div>
              <div class="fie-touch-actions">
                <div class="fie-touch-row">
                  <button type="button" id="fie-touch-cam" class="fie-touch-btn" aria-label="Cambiar cámara 1P o 3P">1P/3P</button>
                  <button type="button" id="fie-touch-e" class="fie-touch-btn action-e" aria-label="Interactuar">🖐️ E</button>
                </div>
                <div class="fie-touch-row">
                  <button type="button" id="fie-touch-jump" class="fie-touch-btn action-jump" aria-label="Saltar">⬆️ Salto</button>
                </div>
              </div>
            </div>

            <div id="fie-station-drawer" class="fie-station-drawer hidden" role="dialog" aria-label="Inspector HD de aula"></div>
          </div>

          <div class="fie-teleport-bar">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
              <div>
                <strong style="font-size:13px;">🗺️ Mapa Rápido del Campus FIE · 6 Aulas Interactivas HD</strong>
                <span style="font-size:12px; color:var(--text-secondary); margin-left:6px;">Explora a pie o salta directo a cualquier laboratorio:</span>
              </div>
              <span id="fie-xr-status" style="font-size:11.5px; font-weight:700; color:var(--text-muted);">Motor Babylon.js HD activo</span>
            </div>
            <div id="fie-teleport-grid" class="fie-teleport-grid"></div>
          </div>
        </div>
      `;
    }

    _buildSkyDome(preset) {
      const BABYLON = window.BABYLON;
      if (this.skyDome) {
        try { this.skyDome.dispose(false, true); } catch (e) {}
      }
      const tex = new BABYLON.DynamicTexture('fieSkyDomeTex', { width: 512, height: 512 }, this.scene, false);
      const ctx = tex.getContext();
      const grad = ctx.createLinearGradient(0, 0, 0, 512);
      grad.addColorStop(0.0, preset.skyTop);
      grad.addColorStop(0.42, preset.skyMid);
      grad.addColorStop(0.56, preset.skyHorizon);
      grad.addColorStop(1.0, preset.hemiGround);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);

      // Sol suave / estrellas según preset
      if (preset.nightFactor > 0.8) {
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        for (let i = 0; i < 90; i++) {
          const sx = (i * 73) % 512;
          const sy = (i * 37) % 240;
          ctx.fillRect(sx, sy, 2, 2);
        }
      } else {
        const sunG = ctx.createRadialGradient(380, 155, 6, 380, 155, 72);
        sunG.addColorStop(0, 'rgba(255, 252, 230, 0.95)');
        sunG.addColorStop(0.35, 'rgba(255, 230, 160, 0.45)');
        sunG.addColorStop(1, 'rgba(255, 230, 160, 0)');
        ctx.fillStyle = sunG;
        ctx.fillRect(290, 70, 180, 180);
      }
      tex.update();

      const skyMat = new BABYLON.StandardMaterial('fieSkyMat', this.scene);
      skyMat.diffuseTexture = tex;
      skyMat.emissiveTexture = tex;
      skyMat.disableLighting = true;
      skyMat.backFaceCulling = false;

      const dome = BABYLON.MeshBuilder.CreateSphere('fieSkyDome', { diameter: 240, segments: 18 }, this.scene);
      dome.material = skyMat;
      dome.isPickable = false;
      dome.infiniteDistance = true;
      this.skyDome = dome;
    }

    _initBabylonScene() {
      const BABYLON = window.BABYLON;
      const canvas = this.hostEl.querySelector('#fie-babylon-canvas');
      const wrapEl = this.hostEl.querySelector('#fie-viewport-wrap');
      const qCfg = QUALITY_SETTINGS[this.quality];

      this.engine = new BABYLON.Engine(canvas, this.quality !== 'low', {
        preserveDrawingBuffer: true,
        stencil: true,
        antialias: this.quality !== 'low',
        powerPreference: 'high-performance'
      }, true);
      this.engine.setHardwareScalingLevel(1 / Math.min(window.devicePixelRatio || 1, qCfg.maxDpr));

      this.scene = new BABYLON.Scene(this.engine);
      this.scene.detachControl();
      this.scene.preventDefaultOnPointerDown = false;
      this.scene.preventDefaultOnPointerUp = false;
      this.scene.useRightHandedSystem = true;
      this.scene.fogMode = BABYLON.Scene.FOGMODE_LINEAR;
      this.scene.fogStart = 36;
      this.scene.fogEnd = qCfg.fogEnd;

      // Color grading vibrante estilo Fortnite / GTA
      this.scene.imageProcessingConfiguration.toneMappingEnabled = true;
      this.scene.imageProcessingConfiguration.toneMappingType = BABYLON.ImageProcessingConfiguration.TONEMAPPING_ACES;
      this.scene.imageProcessingConfiguration.exposure = 1.18;
      this.scene.imageProcessingConfiguration.contrast = 1.12;

      this.camera = new BABYLON.FreeCamera('fieMainCam', new BABYLON.Vector3(6.5, 2.5, 35.0), this.scene);
      this.camera.fov = 0.96;
      this.camera.minZ = 0.12;
      this.camera.maxZ = 250;
      this.camera.inputs.clear();

      // Tri-Light Cinematic Rig (Sol cálido + Hemisférica + Rim Light fría)
      this.hemiLight = new BABYLON.HemisphericLight('fieHemi', new BABYLON.Vector3(0, 1, 0), this.scene);
      this.sunLight = new BABYLON.DirectionalLight('fieSun', new BABYLON.Vector3(-0.42, -0.76, -0.48).normalize(), this.scene);
      this.sunLight.position = new BABYLON.Vector3(28, 42, 32);

      this.rimLight = new BABYLON.DirectionalLight('fieRim', new BABYLON.Vector3(0.55, -0.4, 0.55).normalize(), this.scene);
      this.rimLight.intensity = 0.45;

      this.shadowGenerator = null;
      this._setupShadows(qCfg);

      this.glowLayer = null;
      if (qCfg.glow && BABYLON.GlowLayer) {
        this.glowLayer = new BABYLON.GlowLayer('fieGlow', this.scene, { blurKernelSize: 24 });
        this.glowLayer.intensity = 0.58;
      }

      this.highlightLayer = null;
      if (BABYLON.HighlightLayer) {
        this.highlightLayer = new BABYLON.HighlightLayer('fieHighlight', this.scene);
        this.highlightLayer.blurHorizontalSize = 1.1;
        this.highlightLayer.blurVerticalSize = 1.1;
      }

      // Nubes cuadradas estilo Roblox / Voxel
      this.cloudsGroup = new BABYLON.TransformNode('fieClouds', this.scene);
      const cloudMat = new BABYLON.StandardMaterial('cloudMat', this.scene);
      cloudMat.diffuseColor = new BABYLON.Color3(1, 1, 1);
      cloudMat.emissiveColor = new BABYLON.Color3(0.45, 0.49, 0.55);
      cloudMat.alpha = 0.90;
      [[-24, 28, -18, 7.5], [14, 30, -24, 9], [-10, 29, 22, 6.5], [28, 27, 14, 7.5]].forEach(([cx, cy, cz, s], idx) => {
        const mainBlk = BABYLON.MeshBuilder.CreateBox(`cloud_${idx}_a`, { width: s * 1.4, height: s * 0.28, depth: s * 0.85 }, this.scene);
        mainBlk.material = cloudMat;
        mainBlk.position.set(cx, cy, cz);
        mainBlk.isPickable = false;
        mainBlk.parent = this.cloudsGroup;
        const topBlk = BABYLON.MeshBuilder.CreateBox(`cloud_${idx}_b`, { width: s * 0.82, height: s * 0.24, depth: s * 0.58 }, this.scene);
        topBlk.material = cloudMat;
        topBlk.position.set(cx + s * 0.12, cy + s * 0.22, cz);
        topBlk.isPickable = false;
        topBlk.parent = this.cloudsGroup;
      });

      const w = wrapEl.clientWidth || 960;
      const h = wrapEl.clientHeight || 540;
      canvas.width = w;
      canvas.height = h;
      this.engine.resize();
    }

    _setupShadows(qCfg) {
      const BABYLON = window.BABYLON;
      if (this.shadowGenerator) {
        this.shadowGenerator.dispose();
        this.shadowGenerator = null;
      }
      if (qCfg.shadows && BABYLON.ShadowGenerator) {
        this.shadowGenerator = new BABYLON.ShadowGenerator(qCfg.shadowSize, this.sunLight);
        this.shadowGenerator.useBlurExponentialShadowMap = true;
        this.shadowGenerator.blurKernel = 12;
        this.shadowGenerator.darkness = 0.32;
      }
    }

    _rebuildWorld() {
      if (this.world) {
        this.world.disposeWorld();
        this.world = null;
      }
      this.world = window.TIQuest.CampusFIEWorld.buildCampusFIEWorld(
        window.BABYLON,
        this.scene,
        {
          shadowGenerator: this.shadowGenerator,
          glowLayer: this.glowLayer,
          highlightLayer: this.highlightLayer
        },
        this.quality
      );
      this._renderTeleportButtons();
    }

    _rebuildAvatar() {
      const BABYLON = window.BABYLON;
      if (this.avatarGroup) {
        try { this.avatarGroup.dispose(false, true); } catch (e) {}
        this.avatarGroup = null;
      }

      const gam = window.TIQuest.gamification;
      const profile = gam ? gam.getProfile() : { name: 'Explorador', avatarId: 'ada', xp: 0 };
      const rankInfo = gam ? gam.getRankInfo(profile.xp || 0) : { icon: '🌱', name: 'Explorador' };
      const style = AVATAR_STYLES_3D[profile.avatarId] || AVATAR_STYLES_3D.ada;

      const root = new BABYLON.TransformNode('fieAvatarRoot', this.scene);
      const makeMat = (name, hex, rough = 0.58, met = 0.08, emissiveHex = null) => {
        const m = new BABYLON.PBRMaterial(name, this.scene);
        m.albedoColor = BABYLON.Color3.FromHexString(hex);
        m.metallic = met;
        m.roughness = rough;
        if (emissiveHex) {
          m.emissiveColor = BABYLON.Color3.FromHexString(emissiveHex);
          m.emissiveIntensity = 0.8;
        }
        return m;
      };
      const makeTexMat = (name, tex) => {
        const m = new BABYLON.StandardMaterial(name, this.scene);
        m.diffuseTexture = tex;
        m.emissiveTexture = tex;
        m.emissiveColor = new BABYLON.Color3(0.22, 0.22, 0.22);
        return m;
      };

      const skinMat = makeMat('avSkin', style.skin, 0.62, 0.02);
      const torsoMat = makeMat('avTorso', style.torso, 0.55, 0.12);
      const accentMat = makeMat('avAccent', style.accent, 0.35, 0.25, style.accent);
      const armMat = makeMat('avArm', style.arms, 0.58, 0.08);
      const legMat = makeMat('avLeg', style.legs, 0.72, 0.04);
      const shoeMat = makeMat('avShoe', style.shoes, 0.45, 0.15);
      const hairMat = makeMat('avHair', style.hair, 0.68, 0.05);
      const faceTex = makeAvatarFaceTexture(BABYLON, this.scene, style);
      const faceMat = makeTexMat('avFaceMat', faceTex);
      const torsoTex = makeTorsoTexture(BABYLON, this.scene, style);
      const torsoFrontMat = makeTexMat('avTorsoFront', torsoTex);

      const box = (name, w, h, d, mat, parent, pos = [0, 0, 0], rot = null) => {
        const mesh = BABYLON.MeshBuilder.CreateBox(name, { width: w, height: h, depth: d }, this.scene);
        mesh.material = mat;
        mesh.position.set(pos[0], pos[1], pos[2]);
        if (rot) mesh.rotation.set(rot[0], rot[1], rot[2]);
        mesh.isPickable = false;
        mesh.parent = parent;
        if (this.shadowGenerator) this.shadowGenerator.addShadowCaster(mesh);
        return mesh;
      };

      // Sombra de contacto cuadrada estilo Roblox
      const shadowMat = new BABYLON.StandardMaterial('avShadow', this.scene);
      shadowMat.diffuseColor = new BABYLON.Color3(0, 0, 0);
      shadowMat.alpha = 0.26;
      shadowMat.disableLighting = true;
      const shadowPlate = BABYLON.MeshBuilder.CreatePlane('avShadowPlate', { width: 0.86, height: 0.62 }, this.scene);
      shadowPlate.material = shadowMat;
      shadowPlate.rotation.x = Math.PI * 0.5;
      shadowPlate.position.y = 0.02;
      shadowPlate.isPickable = false;
      shadowPlate.parent = root;

      const bodyRoot = new BABYLON.TransformNode('avBodyRoot', this.scene);
      bodyRoot.parent = root;

      // Piernas cuadradas estilo Roblox R6 (bloques rectangulares + zapatos cuadrados)
      const leftLegPivot = new BABYLON.TransformNode('avLLeg', this.scene);
      leftLegPivot.position.set(-0.165, 0.72, 0);
      leftLegPivot.parent = bodyRoot;
      box('lLegBlock', 0.30, 0.56, 0.31, legMat, leftLegPivot, [0, -0.28, 0]);
      box('lShoeBlock', 0.31, 0.16, 0.35, shoeMat, leftLegPivot, [0, -0.64, -0.02]);

      const rightLegPivot = new BABYLON.TransformNode('avRLeg', this.scene);
      rightLegPivot.position.set(0.165, 0.72, 0);
      rightLegPivot.parent = bodyRoot;
      box('rLegBlock', 0.30, 0.56, 0.31, legMat, rightLegPivot, [0, -0.28, 0]);
      box('rShoeBlock', 0.31, 0.16, 0.35, shoeMat, rightLegPivot, [0, -0.64, -0.02]);

      // Torso cuadrado clásico estilo Roblox (proporción 2x2x1 studs) + cinturón y mochila cuadrada
      box('avTorsoBox', 0.64, 0.66, 0.32, torsoMat, bodyRoot, [0, 1.05, 0]);
      box('avBeltBox', 0.65, 0.08, 0.33, accentMat, bodyRoot, [0, 0.75, 0]);

      const chestBadge = BABYLON.MeshBuilder.CreatePlane('avChestFront', { width: 0.60, height: 0.62, sideOrientation: BABYLON.Mesh.DOUBLESIDE }, this.scene);
      chestBadge.material = torsoFrontMat;
      chestBadge.position.set(0, 1.06, -0.163);
      chestBadge.rotation.y = Math.PI;
      chestBadge.isPickable = false;
      chestBadge.parent = bodyRoot;

      // Mochila Tech cuadrada en la espalda (+Z)
      box('avPackBox', 0.44, 0.44, 0.16, armMat, bodyRoot, [0, 1.08, 0.24]);
      box('avPackAccent', 0.34, 0.10, 0.17, accentMat, bodyRoot, [0, 1.18, 0.24]);
      box('avPackAntenna', 0.05, 0.22, 0.05, accentMat, bodyRoot, [0.15, 1.38, 0.24]);

      // Brazos cuadrados estilo Roblox R6 (bloques rectangulares + manos cuadradas)
      const leftArmPivot = new BABYLON.TransformNode('avLArm', this.scene);
      leftArmPivot.position.set(-0.475, 1.35, 0);
      leftArmPivot.parent = bodyRoot;
      box('lArmBlock', 0.28, 0.48, 0.30, armMat, leftArmPivot, [0, -0.21, 0]);
      box('lHandBlock', 0.27, 0.17, 0.29, skinMat, leftArmPivot, [0, -0.535, 0]);

      const rightArmPivot = new BABYLON.TransformNode('avRArm', this.scene);
      rightArmPivot.position.set(0.475, 1.35, 0);
      rightArmPivot.parent = bodyRoot;
      box('rArmBlock', 0.28, 0.48, 0.30, armMat, rightArmPivot, [0, -0.21, 0]);
      box('rHandBlock', 0.27, 0.17, 0.29, skinMat, rightArmPivot, [0, -0.535, 0]);

      // Cabeza cúbica estilo Roblox + stud clásico superior + accesorios voxel cuadrados
      box('avNeckBox', 0.22, 0.08, 0.22, skinMat, bodyRoot, [0, 1.41, 0]);
      const headGroup = new BABYLON.TransformNode('avHead', this.scene);
      headGroup.position.set(0, 1.66, 0);
      headGroup.parent = bodyRoot;
      box('avHeadCube', 0.46, 0.46, 0.46, skinMat, headGroup, [0, 0, 0]);
      box('avHeadStud', 0.20, 0.04, 0.20, skinMat, headGroup, [0, 0.245, 0]);

      const facePlane = BABYLON.MeshBuilder.CreatePlane('avFaceSquare', { width: 0.43, height: 0.43, sideOrientation: BABYLON.Mesh.DOUBLESIDE }, this.scene);
      facePlane.material = faceMat;
      facePlane.position.set(0, 0, -0.233);
      facePlane.rotation.y = Math.PI;
      facePlane.isPickable = false;
      facePlane.parent = headGroup;

      if (style.hat === 'hardhat') {
        const hatMat = makeMat('avHardhat', '#FACC15', 0.28, 0.25);
        box('avHatBox', 0.52, 0.22, 0.52, hatMat, headGroup, [0, 0.20, 0]);
        box('avHatCrest', 0.14, 0.07, 0.54, hatMat, headGroup, [0, 0.33, 0]);
        box('avHatBrim', 0.54, 0.05, 0.16, hatMat, headGroup, [0, 0.12, -0.29]);
      } else if (style.hat === 'hood') {
        box('avHoodTop', 0.54, 0.12, 0.54, torsoMat, headGroup, [0, 0.23, 0.01]);
        box('avHoodBack', 0.54, 0.50, 0.12, torsoMat, headGroup, [0, 0.02, 0.23]);
        box('avHoodL', 0.09, 0.50, 0.52, torsoMat, headGroup, [-0.24, 0.02, 0.02]);
        box('avHoodR', 0.09, 0.50, 0.52, torsoMat, headGroup, [0.24, 0.02, 0.02]);
      } else if (style.hat === 'catears') {
        box('avHairTop', 0.50, 0.14, 0.50, hairMat, headGroup, [0, 0.22, 0.01]);
        box('avHairBack', 0.50, 0.44, 0.10, hairMat, headGroup, [0, 0.02, 0.22]);
        box('avEarL', 0.12, 0.16, 0.09, makeMat('earL', '#22D3EE', 0.2, 0.2, '#06B6D4'), headGroup, [-0.16, 0.34, 0]);
        box('avEarR', 0.12, 0.16, 0.09, makeMat('earR', '#EC4899', 0.2, 0.2, '#DB2777'), headGroup, [0.16, 0.34, 0]);
      } else if (style.hat === 'googlecap' || style.hat === 'backcap') {
        const isBack = style.hat === 'backcap';
        box('avCapBox', 0.51, 0.19, 0.51, makeMat('gB', isBack ? style.torso : '#2563EB', 0.4, 0.1), headGroup, [0, 0.19, 0]);
        box('gVisBox', 0.46, 0.05, 0.20, makeMat('gR', isBack ? style.accent : '#EF4444', 0.4, 0.1), headGroup, [0, 0.12, isBack ? 0.30 : -0.30]);
      } else if (style.hat === 'beret') {
        box('avBeretBox', 0.54, 0.13, 0.52, makeMat('berMat', '#06B6D4', 0.45, 0.15), headGroup, [0.03, 0.24, 0.01], [0, 0, -0.12]);
      } else if (style.hat === 'android' || style.hat === 'visor') {
        const vMat = makeMat('haloMat', '#38BDF8', 0.15, 0.3, '#0284C7');
        box('avVisorBar', 0.50, 0.11, 0.08, vMat, headGroup, [0, 0.04, -0.24]);
        box('avHaloTop', 0.46, 0.05, 0.46, vMat, headGroup, [0, 0.33, 0]);
      } else {
        box('avHairTopBox', 0.50, 0.15, 0.50, hairMat, headGroup, [0, 0.22, 0.01]);
        box('avHairBackBox', 0.50, 0.42, 0.11, hairMat, headGroup, [0, 0.03, 0.22]);
        if (style.hat === 'bob') {
          box('avHairSideL', 0.08, 0.44, 0.42, hairMat, headGroup, [-0.24, 0.01, 0.03]);
          box('avHairSideR', 0.08, 0.44, 0.42, hairMat, headGroup, [0.24, 0.01, 0.03]);
        }
      }

      const labelPlane = makePlayerLabelBillboard(BABYLON, this.scene, profile.name, `${rankInfo.icon} ${rankInfo.name}`);
      labelPlane.parent = root;

      root.position.set(this.player.x, this.player.y, this.player.z);
      root.setEnabled(this.cameraMode === '3p');

      this.avatarGroup = root;
      this.avatarParts = { bodyRoot, headGroup, leftArmPivot, rightArmPivot, leftLegPivot, rightLegPivot, labelPlane };
    }

    _applyLightingPreset(modeKey) {
      const BABYLON = window.BABYLON;
      const preset = LIGHTING_PRESETS[modeKey] || LIGHTING_PRESETS.day;
      this.lightingMode = modeKey;
      localStorage.setItem('tiquest_fie_lighting', modeKey);

      this._buildSkyDome(preset);
      const skyCol = BABYLON.Color3.FromHexString(preset.skyMid);
      const fogCol = BABYLON.Color3.FromHexString(preset.fog);
      this.scene.clearColor = new BABYLON.Color4(skyCol.r, skyCol.g, skyCol.b, 1.0);
      this.scene.fogColor = fogCol;

      this.hemiLight.diffuse = BABYLON.Color3.FromHexString(preset.hemiSky);
      this.hemiLight.groundColor = BABYLON.Color3.FromHexString(preset.hemiGround);
      this.hemiLight.intensity = preset.hemiInt;

      this.sunLight.diffuse = BABYLON.Color3.FromHexString(preset.sunColor);
      this.sunLight.intensity = preset.sunInt;
      this.sunLight.direction = new BABYLON.Vector3(...preset.sunDir).normalize();

      if (this.rimLight) {
        this.rimLight.diffuse = BABYLON.Color3.FromHexString(preset.rimColor);
        this.rimLight.intensity = preset.rimInt;
      }

      if (this.world?.nightLights) {
        this.world.nightLights.forEach((nl) => {
          nl.mat.emissiveIntensity = nl.dayEmissive + (nl.nightEmissive - nl.dayEmissive) * preset.nightFactor;
        });
      }
    }

    _applyQualityPreset(qualityKey) {
      if (!QUALITY_SETTINGS[qualityKey]) return;
      this.quality = qualityKey;
      localStorage.setItem('tiquest_fie_quality', qualityKey);
      const qCfg = QUALITY_SETTINGS[qualityKey];

      this.engine.setHardwareScalingLevel(1 / Math.min(window.devicePixelRatio || 1, qCfg.maxDpr));
      this.scene.fogEnd = qCfg.fogEnd;
      this._setupShadows(qCfg);

      if (qCfg.glow && !this.glowLayer && window.BABYLON.GlowLayer) {
        this.glowLayer = new window.BABYLON.GlowLayer('fieGlow', this.scene, { blurKernelSize: 24 });
        this.glowLayer.intensity = 0.58;
      } else if (!qCfg.glow && this.glowLayer) {
        this.glowLayer.dispose();
        this.glowLayer = null;
      }

      this._rebuildWorld();
      this._applyLightingPreset(this.lightingMode);
    }

    toggleCameraMode() {
      this.cameraMode = this.cameraMode === '3p' ? '1p' : '3p';
      if (this.avatarGroup) this.avatarGroup.setEnabled(this.cameraMode === '3p');
      if (this.cameraMode === '1p') this.camYaw = this.player.yaw;

      const camBtn = this.hostEl.querySelector('#fie-btn-cam');
      if (camBtn) {
        camBtn.textContent = this.cameraMode === '3p' ? '🎥 Vista: 3ª Persona (V)' : '👁️ Vista: 1ª Persona (V)';
        camBtn.classList.toggle('active', this.cameraMode === '1p');
      }
      const ch = this.hostEl.querySelector('#fie-crosshair');
      if (ch) ch.classList.toggle('visible', this.cameraMode === '1p');
      window.TIQuest.audio?.playEffect('select');
    }

    teleportTo(targetId) {
      if (!this.world) return;
      const tp = this.world.teleports.find((t) => t.id === targetId);
      if (!tp) return;

      const roomDoor = this.world.doors.find((d) => d.id === `door-${targetId}`);
      if (roomDoor && !roomDoor.isOpen) {
        roomDoor.isOpen = true;
        roomDoor.targetAngle = 1.45;
        roomDoor.collider.active = false;
      }

      this.player.x = tp.pos[0];
      this.player.y = tp.pos[1];
      this.player.z = tp.pos[2];
      this.player.vy = 0;
      this.player.yaw = tp.yaw || 0;
      this.camYaw = tp.yaw || 0;
      this.smoothCamPos = null;
      this.smoothCamTarget = null;
      this.closeStationDrawer();
      window.TIQuest.audio?.playEffect('tab');
      this._updateZoneHUD(true);
    }

    _focusInspectItem(item) {
      if (!item || !this.highlightLayer) return;
      const BABYLON = window.BABYLON;
      this.highlightLayer.removeAllMeshes();
      item.meshes.forEach((m) => {
        try { this.highlightLayer.addMesh(m, BABYLON.Color3.FromHexString('#22D3EE')); } catch (e) {}
      });
      this.selectedInspectId = item.id;

      if (item.focusPos) {
        const dx = item.focusPos[0] - this.player.x;
        const dz = item.focusPos[2] - this.player.z;
        const dy = item.focusPos[1] - (this.player.y + 1.45);
        const horiz = Math.hypot(dx, dz) || 1;
        this.camYaw = Math.atan2(-dx, -dz);
        this.camPitch = Math.max(-0.35, Math.min(0.65, -Math.atan2(dy, horiz) + 0.12));
        if (this.cameraMode === '1p') this.player.yaw = this.camYaw;
      }
    }

    _renderTeleportButtons() {
      const grid = this.hostEl.querySelector('#fie-teleport-grid');
      if (!grid || !this.world) return;
      const gam = window.TIQuest.gamification;

      grid.innerHTML = this.world.teleports.map((tp) => {
        const done = tp.topicId && gam?.getActivityRecord(`fie-aula-${tp.topicId}`)?.passed;
        const isCur = this.currentZoneId === tp.id;
        return `
          <button type="button" class="fie-tp-btn ${done ? 'visited' : ''} ${isCur ? 'current' : ''}" data-fie-tp="${tp.id}">
            <span>${tp.label}</span>
            <span>${done ? '✅' : '→'}</span>
          </button>
        `;
      }).join('');

      grid.querySelectorAll('[data-fie-tp]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.teleportTo(btn.getAttribute('data-fie-tp'));
        });
      });
    }

    _bindControls() {
      const addEvt = (el, type, fn, opts) => {
        if (!el) return;
        el.addEventListener(type, fn, opts);
        this._boundListeners.push(() => el.removeEventListener(type, fn, opts));
      };

      const wrapEl = this.hostEl.querySelector('#fie-viewport-wrap');
      const mountEl = this.hostEl.querySelector('#fie-canvas-mount');
      const canvasEl = this.hostEl.querySelector('#fie-babylon-canvas');
      const mouseLockBtn = this.hostEl.querySelector('#fie-btn-mouselock');
      if (canvasEl) canvasEl.style.cursor = 'grab';

      const applyCamDelta = (dx, dy) => {
        this.camYaw -= dx * 0.0062;
        this.camPitch = Math.max(-0.62, Math.min(1.08, this.camPitch + dy * 0.0052));
        if (this.cameraMode === '1p') this.player.yaw = this.camYaw;
      };

      const togglePointerLock = () => {
        if (!canvasEl || !canvasEl.requestPointerLock) return;
        if (document.pointerLockElement === canvasEl) {
          document.exitPointerLock?.();
        } else {
          canvasEl.requestPointerLock?.();
        }
      };

      addEvt(document, 'pointerlockchange', () => {
        const locked = document.pointerLockElement === canvasEl;
        if (mouseLockBtn) {
          mouseLockBtn.classList.toggle('active', locked);
          mouseLockBtn.textContent = locked ? '🔓 Soltar Ratón (Esc/C)' : '🖱️ Ratón Libre (C)';
        }
        const ch = this.hostEl.querySelector('#fie-crosshair');
        if (ch) ch.classList.toggle('visible', locked || this.cameraMode === '1p');
      });

      addEvt(wrapEl, 'contextmenu', (e) => {
        e.preventDefault();
      });

      addEvt(window, 'keydown', (e) => {
        const tag = document.activeElement?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

        const code = e.code;
        this.keys[code] = true;

        const inViewport = wrapEl.contains(document.activeElement) || document.activeElement === document.body || document.pointerLockElement === canvasEl;
        if (inViewport && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) {
          e.preventDefault();
        }

        if (code === 'Space') {
          if (inViewport) {
            e.preventDefault();
            this._triggerJump();
          }
        } else if (code === 'KeyV') {
          this.toggleCameraMode();
        } else if (code === 'KeyC') {
          togglePointerLock();
        } else if (code === 'KeyE') {
          this._triggerInteract();
        } else if (code === 'Escape' && this.activeStation) {
          this.closeStationDrawer();
        }
      });

      addEvt(window, 'keyup', (e) => {
        this.keys[e.code] = false;
      });

      addEvt(window, 'blur', () => {
        this.keys = {};
        this._camPadDir = null;
      });

      // Botones flotantes en pantalla para girar cámara (◀ ▲ ▼ ▶)
      this._camPadDir = null;
      this.hostEl.querySelectorAll('[data-cam-dir]').forEach((btn) => {
        const dir = btn.getAttribute('data-cam-dir');
        const startHold = (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          this._camPadDir = dir;
        };
        const stopHold = () => {
          if (this._camPadDir === dir) this._camPadDir = null;
        };
        addEvt(btn, 'pointerdown', startHold);
        addEvt(btn, 'pointerup', stopHold);
        addEvt(btn, 'pointerleave', stopHold);
        addEvt(btn, 'pointercancel', stopHold);
      });

      // Control unificado de cámara estilo Roblox: Clic Derecho + Arrastrar, Clic Izquierdo + Arrastrar, Táctil o Ratón Libre (PointerLock)
      let activeCamPointerId = null;
      let dragMoved = 0;
      let dragButton = 0;
      let lastX = 0;
      let lastY = 0;

      addEvt(canvasEl, 'pointerdown', (e) => {
        if (this.activeStation) return;
        mountEl?.focus?.();
        if (activeCamPointerId !== null) return;
        activeCamPointerId = e.pointerId;
        dragButton = e.button;
        dragMoved = 0;
        lastX = e.clientX;
        lastY = e.clientY;
        canvasEl.style.cursor = 'grabbing';
        try { canvasEl.setPointerCapture(e.pointerId); } catch (_) {}
      });

      addEvt(window, 'pointermove', (e) => {
        // 1. Modo Ratón Libre (PointerLock activo): girar cámara con solo mover el ratón/touchpad
        if (document.pointerLockElement === canvasEl) {
          const mx = e.movementX || 0;
          const my = e.movementY || 0;
          if (mx !== 0 || my !== 0) applyCamDelta(mx, my);
          return;
        }

        // 2. Modo Arrastrar (Clic Derecho Roblox, Clic Izquierdo o Dedo en pantalla)
        if (activeCamPointerId !== null && e.pointerId === activeCamPointerId) {
          const dx = e.clientX - lastX;
          const dy = e.clientY - lastY;
          dragMoved += Math.abs(dx) + Math.abs(dy);
          lastX = e.clientX;
          lastY = e.clientY;
          applyCamDelta(dx, dy);
          return;
        }

        // 3. Hover raycast para resaltar modelos 3D clicables en las aulas
        if (this.scene && !this.activeStation && e.target === canvasEl) {
          const rect = canvasEl.getBoundingClientRect();
          const pick = this.scene.pick(e.clientX - rect.left, e.clientY - rect.top, (m) => m.isPickable && m.metadata?.inspectId);
          const pickBadge = this.hostEl.querySelector('#fie-pick-badge');
          const pickLbl = this.hostEl.querySelector('#fie-pick-label');

          if (pick?.hit && pick.pickedMesh?.metadata?.inspectId) {
            const item = this.world?.inspectables?.find((it) => it.id === pick.pickedMesh.metadata.inspectId);
            if (item && this.hoveredInspect?.id !== item.id) {
              this.hoveredInspect = item;
              if (this.highlightLayer) {
                this.highlightLayer.removeAllMeshes();
                item.meshes.forEach((m) => {
                  try { this.highlightLayer.addMesh(m, window.BABYLON.Color3.FromHexString('#38BDF8')); } catch (err) {}
                });
              }
              canvasEl.style.cursor = 'pointer';
            }
            if (item && pickBadge && pickLbl) {
              pickLbl.textContent = `🖱️ Clic para inspeccionar: ${item.label}`;
              pickBadge.classList.remove('hidden');
            }
          } else if (this.hoveredInspect) {
            this.hoveredInspect = null;
            if (!this.activeStation && this.highlightLayer) {
              this.highlightLayer.removeAllMeshes();
            }
            canvasEl.style.cursor = 'grab';
            pickBadge?.classList.add('hidden');
          }
        }
      });

      const finishCamPointer = (e) => {
        if (activeCamPointerId === null || e.pointerId !== activeCamPointerId) return;
        const wasCleanLeftClick = dragMoved < 7 && dragButton === 0;
        try { canvasEl.releasePointerCapture(e.pointerId); } catch (_) {}
        activeCamPointerId = null;
        canvasEl.style.cursor = this.hoveredInspect ? 'pointer' : 'grab';

        if (!wasCleanLeftClick || !this.scene || this.activeStation) return;
        const rect = canvasEl.getBoundingClientRect();
        const pick = this.scene.pick(e.clientX - rect.left, e.clientY - rect.top, (m) => m.isPickable && m.metadata?.inspectId);
        if (pick?.hit && pick.pickedMesh?.metadata?.inspectId) {
          if (document.pointerLockElement === canvasEl) document.exitPointerLock?.();
          const meta = pick.pickedMesh.metadata;
          const st = this.world?.stations?.find((s) => s.id === meta.stationId);
          const item = this.world?.inspectables?.find((it) => it.id === meta.inspectId);
          if (st) {
            this._openStationDrawer(st, item?.id || null);
            if (item) this._focusInspectItem(item);
          }
        }
      };

      addEvt(window, 'pointerup', finishCamPointer);
      addEvt(window, 'pointercancel', finishCamPointer);

      addEvt(mountEl, 'wheel', (e) => {
        e.preventDefault();
        if (this.cameraMode === '1p') {
          if (e.deltaY > 0) {
            this.camDist = 2.8;
            this.toggleCameraMode();
          }
          return;
        }
        this.camDist = Math.max(1.8, Math.min(10.5, this.camDist + e.deltaY * 0.004));
        if (this.camDist <= 1.95) {
          this.camDist = 3.2;
          this.toggleCameraMode();
        }
      }, { passive: false });

      addEvt(mouseLockBtn, 'click', () => togglePointerLock());

      const joyZone = this.hostEl.querySelector('#fie-joystick-zone');
      const joyKnob = this.hostEl.querySelector('#fie-joystick-knob');
      let joyActive = false;
      const updateJoy = (clientX, clientY) => {
        const r = joyZone.getBoundingClientRect();
        const cx = r.left + r.width * 0.5;
        const cy = r.top + r.height * 0.5;
        const maxR = r.width * 0.38;
        let dx = clientX - cx;
        let dy = clientY - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > maxR) {
          dx = (dx / dist) * maxR;
          dy = (dy / dist) * maxR;
        }
        joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
        this.joyVec.x = dx / maxR;
        this.joyVec.y = dy / maxR;
      };
      const resetJoy = () => {
        joyActive = false;
        this.joyVec.x = 0;
        this.joyVec.y = 0;
        if (joyKnob) joyKnob.style.transform = 'translate(0px, 0px)';
      };

      addEvt(joyZone, 'pointerdown', (e) => {
        joyActive = true;
        try { joyZone.setPointerCapture(e.pointerId); } catch (err) {}
        updateJoy(e.clientX, e.clientY);
      });
      addEvt(joyZone, 'pointermove', (e) => {
        if (joyActive) updateJoy(e.clientX, e.clientY);
      });
      addEvt(joyZone, 'pointerup', resetJoy);
      addEvt(joyZone, 'pointercancel', resetJoy);

      addEvt(this.hostEl.querySelector('#fie-btn-cam'), 'click', () => this.toggleCameraMode());
      addEvt(this.hostEl.querySelector('#fie-touch-cam'), 'click', () => this.toggleCameraMode());
      addEvt(this.hostEl.querySelector('#fie-touch-jump'), 'click', () => this._triggerJump());
      addEvt(this.hostEl.querySelector('#fie-touch-e'), 'click', () => this._triggerInteract());
      addEvt(this.hostEl.querySelector('#fie-interact-prompt'), 'click', () => this._triggerInteract());

      addEvt(this.hostEl.querySelector('#fie-btn-touch'), 'click', (e) => {
        this.touchEnabled = !this.touchEnabled;
        e.currentTarget.classList.toggle('active', this.touchEnabled);
        this.hostEl.querySelector('#fie-touch-layer')?.classList.toggle('active', this.touchEnabled);
      });

      addEvt(this.hostEl.querySelector('#fie-btn-autodoors'), 'click', (e) => {
        this.autoDoors = !this.autoDoors;
        e.currentTarget.classList.toggle('active', this.autoDoors);
        e.currentTarget.textContent = this.autoDoors ? '🚪 Puertas: Auto + [E]' : '🚪 Puertas: Manual [E]';
      });

      addEvt(this.hostEl.querySelector('#fie-select-light'), 'change', (e) => {
        this._applyLightingPreset(e.target.value);
      });

      addEvt(this.hostEl.querySelector('#fie-select-quality'), 'change', (e) => {
        this._applyQualityPreset(e.target.value);
      });

      addEvt(this.hostEl.querySelector('#fie-btn-fs'), 'click', () => {
        if (!document.fullscreenElement) {
          wrapEl.requestFullscreen?.();
        } else {
          document.exitFullscreen?.();
        }
      });

      addEvt(this.hostEl.querySelector('#fie-btn-xr'), 'click', () => this._toggleWebXR());

      const onResize = () => {
        if (this.disposed || !this.engine) return;
        const w = wrapEl.clientWidth || 800;
        const h = wrapEl.clientHeight || 500;
        canvasEl.width = w;
        canvasEl.height = h;
        this.engine.resize();
      };
      addEvt(window, 'resize', onResize);
      addEvt(document, 'fullscreenchange', onResize);

      const onProfileChange = () => {
        if (!this.disposed) {
          this._rebuildAvatar();
          this._updateProgressUI();
          this._renderTeleportButtons();
        }
      };
      addEvt(window, 'tiquest:profile-changed', onProfileChange);
    }

    async _checkWebXRSupport() {
      const btn = this.hostEl.querySelector('#fie-btn-xr');
      const statusEl = this.hostEl.querySelector('#fie-xr-status');
      this.xrSupported = false;
      try {
        if (navigator.xr && typeof navigator.xr.isSessionSupported === 'function') {
          this.xrSupported = await navigator.xr.isSessionSupported('immersive-vr');
        }
      } catch (e) {
        this.xrSupported = false;
      }
      if (statusEl) {
        statusEl.textContent = this.xrSupported
          ? '🥽 Motor Babylon.js HD + Visor WebXR listo'
          : '⚡ Motor Babylon.js PBR HD activo (WebXR opcional en visor compatible)';
      }
      if (btn && this.xrSupported) btn.classList.add('active');
    }

    async _toggleWebXR() {
      const statusEl = this.hostEl.querySelector('#fie-xr-status');
      if (this.xrSupported && this.scene?.createDefaultXRExperienceAsync) {
        try {
          if (!this._xrHelper) {
            this._xrHelper = await this.scene.createDefaultXRExperienceAsync({ disableTeleportation: true });
          }
          await this._xrHelper.baseExperience?.enterXRAsync('immersive-vr', 'local-floor');
          return;
        } catch (err) {
          if (statusEl) statusEl.textContent = '⚠️ No se pudo abrir sesión WebXR; activando vista inmersiva 1ª persona.';
        }
      } else if (statusEl) {
        statusEl.textContent = 'ℹ️ Este navegador no tiene visor VR conectado; activando vista inmersiva 1ª persona.';
      }
      if (this.cameraMode !== '1p') this.toggleCameraMode();
      const wrapEl = this.hostEl.querySelector('#fie-viewport-wrap');
      if (wrapEl && !document.fullscreenElement) {
        wrapEl.requestFullscreen?.().catch(() => {});
      }
    }

    _triggerJump() {
      if (this.player.onGround) {
        this.player.vy = 7.6;
        this.player.onGround = false;
        window.TIQuest.audio?.playEffect('jump');
      }
    }

    _triggerInteract() {
      if (!this.nearestTarget) return;
      if (this.nearestTarget.type === 'door') {
        const d = this.nearestTarget.door;
        d.isOpen = !d.isOpen;
        d.targetAngle = d.isOpen ? 1.42 : 0.0;
        d.collider.active = !d.isOpen;
        window.TIQuest.audio?.playEffect('door');
      } else if (this.nearestTarget.type === 'station') {
        this._openStationDrawer(this.nearestTarget.station);
      }
    }

    _openStationDrawer(st, focusInspectId = null) {
      this.activeStation = st;
      const drawer = this.hostEl.querySelector('#fie-station-drawer');
      if (!drawer) return;

      window.TIQuest.audio?.playEffect('terminal');
      const gam = window.TIQuest.gamification;
      if (gam) gam.markExplored('vr', st.id);

      if (st.kind === 'directory') {
        const prof = gam ? gam.getProfile() : { name: 'Explorador', xp: 0 };
        const summary = window.TIQuest.curriculum?.getTopicCompletionSummary?.(prof) || {};
        drawer.innerHTML = `
          <div class="fie-station-head">
            <div>
              <span class="fie-station-tag">${escapeHtml(st.tag)}</span>
              <h3 style="margin:5px 0 3px; font-size:16.5px;">${escapeHtml(st.title)}</h3>
            </div>
            <button type="button" id="fie-drawer-close" class="btn btn-secondary btn-sm">✕ Cerrar</button>
          </div>
          <p style="font-size:13px; margin:0 0 10px; line-height:1.45;">${escapeHtml(st.summary)}</p>
          <div style="display:grid; grid-template-columns:repeat(2, minmax(0,1fr)); gap:6px; margin-bottom:10px; font-size:12px;">
            ${this.world.classrooms.map((rm) => {
              const prog = summary[rm.topicId] || { approvedCount: 0, total: 4 };
              const quizDone = gam?.getActivityRecord(`fie-aula-${rm.topicId}`)?.passed;
              return `
                <button type="button" class="fie-tp-btn ${quizDone ? 'visited' : ''}" data-drawer-tp="${rm.id}">
                  <span>${rm.icon} <strong>${rm.code}</strong> · ${rm.shortName.replace(/^..\-..\s*/, '')}</span>
                  <span>${prog.approvedCount}/${prog.total} · ${quizDone ? '✅' : 'Ir →'}</span>
                </button>
              `;
            }).join('')}
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" id="fie-drawer-tts" class="btn btn-secondary btn-sm">🔊 Escuchar bienvenida</button>
            <button type="button" id="fie-drawer-ok" class="btn btn-encarta-green btn-sm">Seguir explorando</button>
          </div>
        `;
      } else {
        const rm = st.room;
        const prof = gam ? gam.getProfile() : {};
        const summary = window.TIQuest.curriculum?.getTopicCompletionSummary?.(prof) || {};
        const topicProg = summary[rm.topicId] || { approvedCount: 0, total: 4 };
        const actId = `fie-aula-${rm.topicId}`;
        const alreadyPassed = Boolean(gam?.getActivityRecord(actId)?.passed);
        const comps = rm.components || [];
        const activeComp = comps.find((c) => c.id === focusInspectId) || comps[0] || null;
        const sims = rm.simActions || [];

        drawer.innerHTML = `
          <div class="fie-station-head">
            <div>
              <span class="fie-station-tag">${escapeHtml(st.tag)} · CURRÍCULO: ${topicProg.approvedCount}/${topicProg.total}</span>
              <h3 style="margin:5px 0 2px; font-size:16.5px;">${rm.icon} ${escapeHtml(st.title)}</h3>
            </div>
            <button type="button" id="fie-drawer-close" class="btn btn-secondary btn-sm">✕</button>
          </div>
          <p style="font-size:12.5px; margin:0 0 8px; line-height:1.4;">${escapeHtml(st.summary)}</p>

          ${sims.length ? `
            <div class="fie-sim-panel">
              <strong style="font-size:12px; display:block; margin-bottom:6px;">⚡ Verificar y probar cómo funciona en 3D:</strong>
              <div style="display:flex; gap:6px; flex-wrap:wrap;">
                ${sims.map((s) => `
                  <button type="button" class="btn ${s.primary ? 'btn-primary' : 'btn-secondary'} btn-sm fie-sim-btn" data-fie-sim="${escapeHtml(s.id)}">
                    ${escapeHtml(s.label)}
                  </button>
                `).join('')}
              </div>
              <div id="fie-sim-status" style="margin-top:6px; font-size:12px; font-weight:700; color:#0369A1;"></div>
            </div>
          ` : ''}

          ${comps.length ? `
            <div class="fie-comp-panel">
              <strong style="font-size:12px; display:block; margin-bottom:5px;">🔍 Modelos HD del Aula (toca uno para resaltarlo en 3D):</strong>
              <div style="display:flex; gap:5px; flex-wrap:wrap; margin-bottom:7px;">
                ${comps.map((c) => `
                  <button type="button" class="fie-comp-chip ${activeComp && activeComp.id === c.id ? 'active' : ''}" data-fie-comp="${escapeHtml(c.id)}">
                    ${c.icon} ${escapeHtml(c.label)}
                  </button>
                `).join('')}
              </div>
              <div id="fie-comp-detail" class="fie-comp-detail">
                ${activeComp ? `<strong>${activeComp.icon} ${escapeHtml(activeComp.label)}:</strong> ${escapeHtml(activeComp.role)} <span class="fie-comp-spec">(${escapeHtml(activeComp.spec)})</span>` : ''}
              </div>
            </div>
          ` : ''}

          <div class="fie-station-quiz">
            <strong style="font-size:12.5px; display:block;">
              ${alreadyPassed ? '✅ Reto de Aula FIE superado (+35 XP registrados)' : '🎯 Reto práctico del Aula FIE (+35 XP):'}
            </strong>
            <p style="font-size:12px; margin:4px 0 6px;">${escapeHtml(rm.quiz.q)}</p>
            ${rm.quiz.options.map((opt, idx) => `
              <button type="button" class="fie-quiz-opt" data-fie-ans="${opt.ok ? '1' : '0'}" data-idx="${idx}">
                ${escapeHtml(opt.text)}
              </button>
            `).join('')}
            <div id="fie-quiz-feedback" style="margin-top:6px; font-size:12px; font-weight:800;"></div>
          </div>

          <div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:9px;">
            <button type="button" class="btn btn-encarta-green btn-sm" id="fie-go-course">
              📚 Abrir Módulo: ${escapeHtml(rm.shortName.replace(/^..\-..\s*/, ''))}
            </button>
            ${rm.labId ? `<button type="button" class="btn btn-gold btn-sm" id="fie-go-lab1">${escapeHtml(rm.labLabel)}</button>` : ''}
            ${rm.secondLabId ? `<button type="button" class="btn btn-primary btn-sm" id="fie-go-lab2">${escapeHtml(rm.secondLabLabel)}</button>` : ''}
            ${rm.extraSection ? `<button type="button" class="btn btn-cream btn-sm" id="fie-go-extra">${escapeHtml(rm.extraLabel)}</button>` : ''}
            <button type="button" class="btn btn-secondary btn-sm" id="fie-drawer-tts">🔊 Escuchar</button>
          </div>
        `;
      }

      drawer.classList.remove('hidden');

      drawer.querySelector('#fie-drawer-close')?.addEventListener('click', () => this.closeStationDrawer());
      drawer.querySelector('#fie-drawer-ok')?.addEventListener('click', () => this.closeStationDrawer());
      drawer.querySelector('#fie-drawer-tts')?.addEventListener('click', () => {
        const text = `${st.title}. ${st.summary}`;
        if (window.TIQuest.tts?.speak) {
          window.TIQuest.tts.speak(text);
        } else if ('speechSynthesis' in window) {
          window.speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance(text);
          u.lang = 'es-ES';
          window.speechSynthesis.speak(u);
        }
      });

      drawer.querySelectorAll('[data-drawer-tp]').forEach((b) => {
        b.addEventListener('click', () => this.teleportTo(b.getAttribute('data-drawer-tp')));
      });

      if (st.room) {
        const rm = st.room;

        drawer.querySelectorAll('[data-fie-sim]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const act = btn.getAttribute('data-fie-sim');
            const ctrl = this.world?.simControllers?.[rm.id];
            const msg = ctrl ? ctrl(act) : '';
            const statusEl = drawer.querySelector('#fie-sim-status');
            if (statusEl && msg) statusEl.textContent = msg;
            window.TIQuest.audio?.playEffect('select');
          });
        });

        drawer.querySelectorAll('[data-fie-comp]').forEach((chip) => {
          chip.addEventListener('click', () => {
            const compId = chip.getAttribute('data-fie-comp');
            drawer.querySelectorAll('[data-fie-comp]').forEach((c) => c.classList.remove('active'));
            chip.classList.add('active');
            const compMeta = (rm.components || []).find((c) => c.id === compId);
            const detailEl = drawer.querySelector('#fie-comp-detail');
            if (compMeta && detailEl) {
              detailEl.innerHTML = `<strong>${compMeta.icon} ${escapeHtml(compMeta.label)}:</strong> ${escapeHtml(compMeta.role)} <span class="fie-comp-spec">(${escapeHtml(compMeta.spec)})</span>`;
            }
            const item3d = this.world?.inspectables?.find((it) => it.classroomId === rm.id && it.id === compId);
            if (item3d) this._focusInspectItem(item3d);
            window.TIQuest.audio?.playEffect('tab');
          });
        });

        drawer.querySelector('#fie-go-course')?.addEventListener('click', () => {
          window.TIQuest.nav?.navigateTo('section-course', { topic: rm.topicId });
        });
        drawer.querySelector('#fie-go-lab1')?.addEventListener('click', () => {
          window.TIQuest.nav?.navigateTo('section-labs', { lab: rm.labId });
        });
        drawer.querySelector('#fie-go-lab2')?.addEventListener('click', () => {
          window.TIQuest.nav?.navigateTo('section-labs', { lab: rm.secondLabId });
        });
        drawer.querySelector('#fie-go-extra')?.addEventListener('click', () => {
          window.TIQuest.nav?.navigateTo(rm.extraSection);
        });

        drawer.querySelectorAll('.fie-quiz-opt').forEach((btn) => {
          btn.addEventListener('click', () => {
            const ok = btn.getAttribute('data-fie-ans') === '1';
            const fb = drawer.querySelector('#fie-quiz-feedback');
            if (ok) {
              btn.classList.add('correct');
              const res = gam?.recordActivityResult({
                id: `fie-aula-${rm.topicId}`,
                type: 'vr-campus',
                score: 100,
                maxScore: 100,
                xpCap: 35,
                passed: true,
                title: `Aula FIE ${rm.code}: ${rm.shortName}`
              });
              window.TIQuest.audio?.playEffect('correct');
              const delta = res?.xpAwarded || 0;
              if (fb) {
                fb.style.color = '#15803D';
                fb.textContent = delta > 0
                  ? `✅ ¡Respuesta correcta! Ganaste +${delta} XP en tu perfil.`
                  : '✅ ¡Correcto! Esta aula de la FIE ya está validada en tu expediente.';
              }
              this._updateProgressUI();
              this._renderTeleportButtons();
            } else {
              btn.classList.add('wrong');
              window.TIQuest.audio?.playEffect('wrong');
              if (fb) {
                fb.style.color = '#B91C1C';
                fb.textContent = '❌ Revisa la explicación de la estación e inténtalo de nuevo.';
              }
            }
          });
        });
      }

      this._updateProgressUI();
    }

    closeStationDrawer() {
      this.activeStation = null;
      this.selectedInspectId = null;
      this.highlightLayer?.removeAllMeshes();
      const drawer = this.hostEl.querySelector('#fie-station-drawer');
      if (drawer) drawer.classList.add('hidden');
      if (window.TIQuest.tts?.stop) window.TIQuest.tts.stop();
    }

    _updateProgressUI() {
      const gam = window.TIQuest.gamification;
      if (!gam || !this.world) return;
      let count = 0;
      this.world.classrooms.forEach((rm) => {
        if (gam.getActivityRecord(`fie-aula-${rm.topicId}`)?.passed) count++;
      });
      const el = this.hostEl.querySelector('#fie-classrooms-done');
      if (el) el.textContent = `${count} / 6`;
      if (count >= 6) gam.awardBadge('fie-campus');
    }

    _resolveHorizontalCollisions(nx, nz, py) {
      const r = 0.40;
      const pBottom = py + 0.22;
      const pTop = py + 1.68;

      for (let i = 0; i < this.world.colliders.length; i++) {
        const c = this.world.colliders[i];
        if (!c.active) continue;
        if (pTop <= c.minY || pBottom >= c.maxY) continue;

        const closestX = Math.max(c.minX, Math.min(nx, c.maxX));
        const closestZ = Math.max(c.minZ, Math.min(nz, c.maxZ));
        const dx = nx - closestX;
        const dz = nz - closestZ;
        const distSq = dx * dx + dz * dz;

        if (distSq < r * r) {
          const dist = Math.sqrt(distSq);
          if (dist > 1e-5) {
            const overlap = r - dist;
            nx += (dx / dist) * overlap;
            nz += (dz / dist) * overlap;
          } else {
            const penLeft = Math.abs(nx - c.minX);
            const penRight = Math.abs(c.maxX - nx);
            const penTop = Math.abs(nz - c.minZ);
            const penBot = Math.abs(c.maxZ - nz);
            const minPen = Math.min(penLeft, penRight, penTop, penBot);
            if (minPen === penLeft) nx = c.minX - r;
            else if (minPen === penRight) nx = c.maxX + r;
            else if (minPen === penTop) nz = c.minZ - r;
            else nz = c.maxZ + r;
          }
        }
      }
      return [nx, nz];
    }

    _stepPhysicsAndAvatar(dt, elapsedSec) {
      let inForward = 0;
      let inRight = 0;
      if (this.keys.KeyW) inForward += 1;
      if (this.keys.KeyS) inForward -= 1;
      if (this.keys.KeyD) inRight += 1;
      if (this.keys.KeyA) inRight -= 1;

      if (Math.abs(this.joyVec.x) > 0.06 || Math.abs(this.joyVec.y) > 0.06) {
        inRight += this.joyVec.x;
        inForward -= this.joyVec.y;
      }

      // Rotación fluida de cámara con Flechas (← → ↑ ↓ estilo Roblox), teclas Q / R o cruceta en pantalla
      const yawSpeed = 2.35;
      const pitchSpeed = 1.55;
      if (this.keys.ArrowLeft || this.keys.KeyQ || this._camPadDir === 'left') {
        this.camYaw += yawSpeed * dt;
      }
      if (this.keys.ArrowRight || this.keys.KeyR || this._camPadDir === 'right') {
        this.camYaw -= yawSpeed * dt;
      }
      if (this.keys.ArrowUp || this._camPadDir === 'up') {
        this.camPitch = Math.max(-0.62, Math.min(1.08, this.camPitch - pitchSpeed * dt));
      }
      if (this.keys.ArrowDown || this._camPadDir === 'down') {
        this.camPitch = Math.max(-0.62, Math.min(1.08, this.camPitch + pitchSpeed * dt));
      }
      if (this.cameraMode === '1p') this.player.yaw = this.camYaw;

      const mag = Math.hypot(inForward, inRight);
      const isMoving = mag > 0.05;
      if (mag > 1) {
        inForward /= mag;
        inRight /= mag;
      }

      const sprinting = Boolean(this.keys.ShiftLeft || this.keys.ShiftRight);
      const speed = sprinting ? 8.2 : 5.3;

      const fwdX = -Math.sin(this.camYaw);
      const fwdZ = -Math.cos(this.camYaw);
      const rightX = Math.cos(this.camYaw);
      const rightZ = -Math.sin(this.camYaw);

      const moveX = (fwdX * inForward + rightX * inRight) * speed * dt;
      const moveZ = (fwdZ * inForward + rightZ * inRight) * speed * dt;

      let [nx, nz] = this._resolveHorizontalCollisions(this.player.x + moveX, this.player.z, this.player.y);
      [nx, nz] = this._resolveHorizontalCollisions(nx, nz + moveZ, this.player.y);
      this.player.x = nx;
      this.player.z = nz;

      const floorY = this.world.getFloorHeightAt(this.player.x, this.player.z, this.player.y);
      if (this.player.onGround) {
        if (this.player.y - floorY > 0.55) {
          this.player.onGround = false;
        } else {
          this.player.y += (floorY - this.player.y) * Math.min(1, dt * 18);
          this.player.vy = 0;
        }
      }

      if (!this.player.onGround) {
        this.player.vy -= 20.5 * dt;
        this.player.y += this.player.vy * dt;
        const nextFloorY = this.world.getFloorHeightAt(this.player.x, this.player.z, this.player.y);
        if (this.player.y <= nextFloorY && this.player.vy <= 0) {
          this.player.y = nextFloorY;
          this.player.vy = 0;
          this.player.onGround = true;
          window.TIQuest.audio?.playEffect('footstep');
        }
      }

      if (this.cameraMode === '1p') {
        this.player.yaw = this.camYaw;
      } else if (isMoving) {
        const targetYaw = Math.atan2(-moveX, -moveZ);
        let diff = targetYaw - this.player.yaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        this.player.yaw += diff * Math.min(1, dt * 14);
      }

      if (this.avatarGroup && this.avatarParts) {
        this.avatarGroup.position.set(this.player.x, this.player.y, this.player.z);
        this.avatarParts.bodyRoot.rotation.y = this.player.yaw;
        // Inclinación dinámica hacia adelante al correr estilo Fortnite
        const leanTarget = isMoving ? (sprinting ? -0.14 : -0.07) : 0;
        this.avatarParts.bodyRoot.rotation.x += (leanTarget - this.avatarParts.bodyRoot.rotation.x) * Math.min(1, dt * 10);

        if (!this.player.onGround) {
          this.avatarParts.leftArmPivot.rotation.x = 2.25;
          this.avatarParts.rightArmPivot.rotation.x = 2.25;
          this.avatarParts.leftLegPivot.rotation.x = -0.38;
          this.avatarParts.rightLegPivot.rotation.x = 0.28;
        } else if (isMoving) {
          const cadence = sprinting ? 14.5 : 10.2;
          this.player.walkPhase += dt * cadence;
          const swing = Math.sin(this.player.walkPhase) * (sprinting ? 0.85 : 0.62);
          this.avatarParts.leftArmPivot.rotation.x = swing;
          this.avatarParts.rightArmPivot.rotation.x = -swing;
          this.avatarParts.leftLegPivot.rotation.x = -swing;
          this.avatarParts.rightLegPivot.rotation.x = swing;
          this.avatarParts.bodyRoot.position.y = Math.abs(Math.cos(this.player.walkPhase)) * 0.05;

          this.player.stepTimer += dt * (sprinting ? 1.45 : 1.0);
          if (this.player.stepTimer >= 0.36) {
            this.player.stepTimer = 0;
            window.TIQuest.audio?.playEffect('footstep');
          }
        } else {
          const idle = Math.sin(elapsedSec * 2.2) * 0.05;
          this.avatarParts.leftArmPivot.rotation.x *= 0.82;
          this.avatarParts.rightArmPivot.rotation.x *= 0.82;
          this.avatarParts.leftLegPivot.rotation.x *= 0.82;
          this.avatarParts.rightLegPivot.rotation.x *= 0.82;
          this.avatarParts.bodyRoot.position.y = idle * 0.25;
        }
      }
    }

    _updateDoorsAndProximity(dt) {
      let best = null;
      let bestDist = Infinity;

      for (const d of this.world.doors) {
        const sameFloor = Math.abs(this.player.y - d.y) < 1.8;
        const dist = Math.hypot(this.player.x - d.x, this.player.z - d.z);

        if (this.autoDoors && sameFloor && dist < 2.25 && !d.isOpen) {
          d.isOpen = true;
          d.targetAngle = 1.42;
          d.collider.active = false;
          window.TIQuest.audio?.playEffect('door');
        }

        d.angle += (d.targetAngle - d.angle) * Math.min(1, dt * 8.5);
        d.leftPivot.rotation.y = -d.angle;
        if (d.rightPivot) d.rightPivot.rotation.y = d.angle;

        if (sameFloor && dist < 2.85 && dist < bestDist) {
          bestDist = dist;
          best = { type: 'door', door: d, label: `${d.isOpen ? 'Cerrar' : 'Abrir'} ${d.label}` };
        }
      }

      for (const st of this.world.stations) {
        const sameFloor = Math.abs(this.player.y - st.y) < 1.8;
        if (!sameFloor) continue;
        const dist = Math.hypot(this.player.x - st.x, this.player.z - st.z);
        if (dist <= st.radius && dist - 0.35 < bestDist) {
          bestDist = dist - 0.35;
          best = { type: 'station', station: st, label: st.prompt };
        }
      }

      this.nearestTarget = best;
      const promptEl = this.hostEl.querySelector('#fie-interact-prompt');
      const labelEl = this.hostEl.querySelector('#fie-interact-label');
      if (promptEl && labelEl) {
        if (best && !this.activeStation) {
          labelEl.textContent = best.label;
          promptEl.classList.remove('hidden');
        } else {
          promptEl.classList.add('hidden');
        }
      }
    }

    _updateCamera(dt) {
      const BABYLON = window.BABYLON;
      if (this._xrHelper?.baseExperience?.state === BABYLON.WebXRState?.IN_XR) return;

      if (this.cameraMode === '1p') {
        const bob = this.player.onGround ? Math.sin(this.player.walkPhase * 2) * 0.025 : 0;
        const eyeX = this.player.x;
        const eyeY = this.player.y + 1.62 + bob;
        const eyeZ = this.player.z;

        this.camera.position.set(eyeX, eyeY, eyeZ);
        this.camera.setTarget(new BABYLON.Vector3(
          eyeX - Math.sin(this.camYaw) * Math.cos(this.camPitch) * 6,
          eyeY - Math.sin(this.camPitch) * 6,
          eyeZ - Math.cos(this.camYaw) * Math.cos(this.camPitch) * 6
        ));
      } else {
        const pivot = { x: this.player.x, y: this.player.y + 1.54, z: this.player.z };
        const horiz = Math.cos(this.camPitch) * this.camDist;
        const desired = {
          x: pivot.x + Math.sin(this.camYaw) * horiz,
          y: Math.max(this.player.y + 0.45, pivot.y + Math.sin(this.camPitch) * this.camDist),
          z: pivot.z + Math.cos(this.camYaw) * horiz
        };

        let minT = 1.0;
        for (let i = 0; i < this.world.colliders.length; i++) {
          const c = this.world.colliders[i];
          if (!c.active || c.tag === 'boundary') continue;
          const hitT = segmentBoxHitT(pivot, desired, c, 0.16);
          if (hitT !== null && hitT < minT) minT = hitT;
        }
        const safeT = Math.max(0.18, minT * 0.92);
        const goalPos = new BABYLON.Vector3(
          pivot.x + (desired.x - pivot.x) * safeT,
          pivot.y + (desired.y - pivot.y) * safeT,
          pivot.z + (desired.z - pivot.z) * safeT
        );
        const goalTarget = new BABYLON.Vector3(pivot.x, pivot.y - 0.1, pivot.z);

        const k = Math.min(1, dt * 18);
        if (!this.smoothCamPos) {
          this.smoothCamPos = goalPos.clone();
          this.smoothCamTarget = goalTarget.clone();
        } else {
          BABYLON.Vector3.LerpToRef(this.smoothCamPos, goalPos, k, this.smoothCamPos);
          BABYLON.Vector3.LerpToRef(this.smoothCamTarget, goalTarget, k, this.smoothCamTarget);
        }
        this.camera.position.copyFrom(this.smoothCamPos);
        this.camera.setTarget(this.smoothCamTarget);
      }
    }

    _updateZoneHUD(force = false) {
      if (!this.world) return;
      const z = this.world.detectZone(this.player.x, this.player.y, this.player.z);
      if (force || z.id !== this.currentZoneId) {
        this.currentZoneId = z.id;
        const e1 = this.hostEl.querySelector('#fie-zone-eyebrow');
        const e2 = this.hostEl.querySelector('#fie-zone-name');
        const e3 = this.hostEl.querySelector('#fie-zone-sub');
        if (e1) e1.textContent = z.eyebrow;
        if (e2) e2.textContent = z.name;
        if (e3) e3.textContent = z.sub;
        this._renderTeleportButtons();
      }
    }

    _loop() {
      if (this.disposed || !this.scene || !this.engine) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
      this.lastTime = now;
      const elapsedSec = now * 0.001;

      this._stepPhysicsAndAvatar(dt, elapsedSec);
      this._updateDoorsAndProximity(dt);
      this._updateCamera(dt);
      this._updateZoneHUD(false);

      if (this.world?.animatables) {
        for (let i = 0; i < this.world.animatables.length; i++) {
          this.world.animatables[i](elapsedSec, dt);
        }
      }
      if (this.cloudsGroup) {
        this.cloudsGroup.position.x = Math.sin(elapsedSec * 0.05) * 4.0;
      }

      this.scene.render();

      this.fpsFrames++;
      this.fpsAccum += dt;
      if (this.fpsAccum >= 0.6) {
        const fps = Math.min(120, Math.round(this.fpsFrames / this.fpsAccum));
        const chip = this.hostEl.querySelector('#fie-fps-chip');
        if (chip) chip.textContent = `${fps} FPS`;
        this.fpsFrames = 0;
        this.fpsAccum = 0;
      }
    }

    destroy() {
      if (this.disposed) return;
      this.disposed = true;

      this._boundListeners.forEach((off) => {
        try { off(); } catch (e) {}
      });
      this._boundListeners = [];

      if (this.world) {
        this.world.disposeWorld();
        this.world = null;
      }
      if (this.skyDome) {
        try { this.skyDome.dispose(false, true); } catch (e) {}
        this.skyDome = null;
      }
      if (this.glowLayer) {
        try { this.glowLayer.dispose(); } catch (e) {}
        this.glowLayer = null;
      }
      if (this.highlightLayer) {
        try { this.highlightLayer.dispose(); } catch (e) {}
        this.highlightLayer = null;
      }
      if (this.shadowGenerator) {
        try { this.shadowGenerator.dispose(); } catch (e) {}
        this.shadowGenerator = null;
      }
      if (this.engine) {
        try { this.engine.stopRenderLoop(); } catch (e) {}
      }
      if (this.scene) {
        try { this.scene.dispose(); } catch (e) {}
        this.scene = null;
      }
      if (this.engine) {
        try { this.engine.dispose(); } catch (e) {}
        this.engine = null;
      }
      this.camera = null;
    }
  }

  window.TIQuest.CampusFIE3D = CampusFIE3D;
})();
