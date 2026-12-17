/**
 * TI QUEST - Módulo de Realidad Virtual (VR) 360° Data Center
 * Construye procedimentalmente un entorno inmersivo de Centro de Datos utilizando A-Frame.
 * Incluye pasillos frío/caliente, racks de servidores, switches core, bandejas de cableado,
 * estación SOC, sistemas UPS/climatización y 5 hotspots interactivos para gamificación.
 */

(function () {
  'use strict';

  window.TIQuest = window.TIQuest || {};

  class VRModule {
    constructor() {
      this.initialized = false;
      this.sceneCreated = false;
      this.sceneEl = null;
      this.campusInstance = null;
      this.activeMode = 'campus'; // 'campus' | 'datacenter'
      this.activeHotspotId = null;
      this.exploredHotspots = new Set();

      this.hotspotsData = [
        {
          id: 1,
          key: 'hotspot-1',
          title: 'Racks de Servidores Empresariales',
          position: { x: -2.0, y: 1.5, z: -1.5 },
          equipment: 'Racks 42U con Servidores Blade',
          info: 'Los servidores en rack procesan millones de solicitudes por segundo. Cada rack puede contener hasta 42 unidades (42U). Los servidores blade permiten máxima densidad de cómputo. Temperatura óptima de operación: 18-27°C.',
          spec: 'Formato estándar EIA-310 19 pulgadas, alta redundancia N+1, ventilación forzada.'
        },
        {
          id: 2,
          key: 'hotspot-2',
          title: 'Switches de Red Core',
          position: { x: 0, y: 1.7, z: -3.8 },
          equipment: 'Conmutador de Núcleo (Core Switch Fabric)',
          info: 'Los switches de core interconectan todos los racks y proporcionan backplane de 100+ Gbps. Usan enlaces agregados (LACP) para redundancia. El switch core es el corazón de la red del data center.',
          spec: 'Backplane Terabit sin bloqueo, protocolos BGP/OSPF, redundancia de plano de control dual.'
        },
        {
          id: 3,
          key: 'hotspot-3',
          title: 'Cableado Estructurado',
          position: { x: 0, y: 2.7, z: 0 },
          equipment: 'Bandejas Aéreas de Fibra y Cobre',
          info: 'Fibra óptica (amarilla) para backbone de alta velocidad entre racks. UTP Cat6A (azul) para conexiones de servidores a switches. El cableado estructurado sigue normas TIA/EIA para orden y mantenibilidad.',
          spec: 'Fibra Monomodo OS2 / Multimodo OM4, conectores MPO/LC y latiguillos libres de halógenos (LSZH).'
        },
        {
          id: 4,
          key: 'hotspot-4',
          title: 'Firewall y Centro de Monitoreo (SOC)',
          position: { x: -5.0, y: 1.5, z: 4.5 },
          equipment: 'Puesto de Mando y Firewall Perimetral UTM',
          info: 'El firewall perimetral inspecciona todo el tráfico entrante y saliente. El SOC (Security Operations Center) monitorea amenazas 24/7 con herramientas SIEM. Los analistas detectan y responden a incidentes en tiempo real.',
          spec: 'Inspección profunda de paquetes (DPI), mitigación anti-DDoS, telemetría y alertas automáticas.'
        },
        {
          id: 5,
          key: 'hotspot-5',
          title: 'UPS y Climatización de Precisión',
          position: { x: 4.5, y: 1.5, z: 2.5 },
          equipment: 'Bancos de Baterías Online y Unidades CRAC',
          info: 'Los UPS (Sistemas de Alimentación Ininterrumpida) protegen contra cortes eléctricos con bancos de baterías. La climatización de precisión mantiene temperatura (18-27°C) y humedad (40-60%) constantes. El piso técnico falso permite circulación de aire frío.',
          spec: 'Doble conversión online, generador diésel de respaldo y supresión de incendios por gas inerte (FM-200).'
        }
      ];
    }

    /**
     * Renderiza la estructura inicial en #section-vr (Campus FIE 3D + Data Center 360°)
     */
    render(options = {}) {
      const section = document.getElementById('section-vr');
      if (!section) return;

      if (options && options.mode && (options.mode === 'campus' || options.mode === 'datacenter')) {
        this.activeMode = options.mode;
      }

      const bc = document.getElementById('header-breadcrumb');
      if (bc) {
        bc.textContent = this.activeMode === 'campus'
          ? '· Campus FIE 3D · Motor Babylon.js HD (6 Aulas · 1ª y 3ª Persona)'
          : '· Centro de Datos RV 360°';
      }

      this.destroyScene();

      const switcherHTML = `
        <div class="fie-mode-switcher">
          <div class="fie-mode-tabs" role="tablist" aria-label="Entornos de Realidad Virtual y Aumentada">
            <button type="button" class="fie-mode-tab ${this.activeMode === 'campus' ? 'active' : ''}" data-vr-switch="campus">
              🏛️ Campus FIE 3D · Babylon.js HD (6 Aulas)
            </button>
            <button type="button" class="fie-mode-tab ${this.activeMode === 'datacenter' ? 'active' : ''}" data-vr-switch="datacenter">
              🖧 Centro de Datos 360° (Tour Clásico)
            </button>
            <button type="button" class="fie-mode-tab" data-vr-goto-ar="1">
              📱 Inspección RA (3 Modelos 3D)
            </button>
          </div>
          <span class="level-status-pill status-approved">+35 XP por Aula · Medalla FIE 3D</span>
        </div>
      `;

      if (this.activeMode === 'campus') {
        section.innerHTML = `
          <div class="vr-module-wrapper fade-in" style="max-width:1160px; margin:0 auto;">
            ${switcherHTML}
            <div id="fie-campus-host"></div>
          </div>
        `;
        this._bindSwitcherEvents(section);
        const host = document.getElementById('fie-campus-host');
        if (host && window.TIQuest.CampusFIE3D) {
          this.campusInstance = new window.TIQuest.CampusFIE3D(host, options);
          this.campusInstance.mount();
        }
        this.initialized = true;
        return;
      }

      section.innerHTML = `
        <div class="vr-module-wrapper fade-in" style="max-width:1160px; margin:0 auto;">
          ${switcherHTML}
          <div class="encarta-card mb-3">
            <div class="encarta-card-header gold">
              <div>
                <h1 style="margin: 0; font-size: 1.5rem;">
                  🥽 Recorrido Virtual 360° por el Centro de Datos (RV)
                </h1>
                <small style="color: #2B3E3F; font-weight:700;">
                  Exploración en pantalla no inmersiva (PC/móvil) con visor VR opcional y lista accesible de 5 puntos (RF-07 / RF18)
                </small>
              </div>
              <div class="flex flex-center" style="gap: 10px; flex-wrap:wrap;">
                <div style="background: #FFFFFF; padding: 5px 12px; border-radius: 999px; border: 1.5px solid #D5CCA7;">
                  <strong>Puntos explorados:</strong>
                  <span id="vr-discovered-counter" style="font-weight: 900; margin-left: 4px;">0 / 5</span>
                </div>
                <span class="level-status-pill status-available">20 pts/punto + Insignia</span>
              </div>
            </div>

            <div class="encarta-card-body">
              <div class="flex flex-center" style="justify-content: space-between; margin-bottom: 12px; flex-wrap: wrap; gap: 10px;">
                <p style="margin: 0; font-size: 13.5px; max-width: 640px;">
                  <strong>Navegación en pantalla:</strong> Arrastra para mirar 360°, usa <code>W-A-S-D</code> para moverte o utiliza la <strong>Lista Accesible de 5 Puntos</strong> debajo del visor para consultar cualquier ficha y su pregunta sin depender de control espacial.
                </p>
                <div class="flex" style="gap: 8px; flex-wrap:wrap;">
                  <button type="button" id="vr-btn-reset-cam" class="btn btn-secondary btn-sm">🔄 Centrar Vista</button>
                  <button type="button" id="vr-btn-toggle-fullscreen" class="btn btn-primary btn-sm">⛶ Pantalla Completa / Visor</button>
                  <button type="button" class="btn btn-cream btn-sm" data-section="section-course" data-topic="redes">↩ Volver al Curso</button>
                </div>
              </div>

              <!-- Contenedor del Escenario Virtual -->
              <div id="vr-viewport-container" class="vr-container" style="position: relative; width: 100%; height: 470px; background: #172B2E; border-radius: 14px; overflow: hidden; border: 2px solid var(--border-color);">
                <div id="vr-loading-overlay" class="flex flex-center" style="position: absolute; inset: 0; z-index: 20; background: #172B2E; flex-direction: column; gap: 10px;">
                  <div class="pulse" style="font-size: 3rem;">🏢</div>
                  <h3 style="color: #FFE247; margin: 0;">Iniciando Centro de Datos 360°...</h3>
                  <p style="color: #E2F8F5; font-size: 0.85rem; margin: 0;">
                    Cargando panorama espacial A-Frame. También puedes usar la lista accesible de puntos abajo.
                  </p>
                </div>

                <div id="vr-aframe-mount" style="width: 100%; height: 100%;"></div>

                <!-- Overlay del Panel de Información del Hotspot Activo -->
                <div id="vr-info-panel-overlay" class="vr-info-panel hidden" style="position: absolute; bottom: 14px; left: 14px; right: 14px; z-index: 15; background: rgba(250, 246, 230, 0.97); color: #1E3538; border: 2px solid #64B816; border-radius: 14px; padding: 14px 18px; box-shadow: 0 10px 28px rgba(0,0,0,0.45); width:auto; max-width:none; transform:none; text-align:left;">
                  <div class="flex" style="justify-content: space-between; align-items: flex-start; gap: 14px; flex-wrap: wrap;">
                    <div style="flex: 1; min-width: 240px;">
                      <div class="flex" style="align-items: center; gap: 8px; margin-bottom: 4px;">
                        <span id="vr-panel-num" style="background: #FFE247; color: #1E3538; font-weight: 900; border-radius: 50%; width: 26px; height: 26px; display: inline-flex; align-items: center; justify-content: center; border:1.5px solid #1E3538;">1</span>
                        <h3 id="vr-panel-title" style="margin: 0; font-size: 1.15rem;">Título del Componente</h3>
                      </div>
                      <div id="vr-panel-equipment" style="color: #438A09; font-size: 0.85rem; font-weight: 800; margin-bottom: 4px;">Equipo</div>
                      <p id="vr-panel-info" style="color: #1E3538; margin: 0 0 6px 0; font-size: 0.9rem; line-height: 1.45;"></p>
                      <div id="vr-panel-spec" style="font-size: 0.8rem; color: #485E60;"></div>
                    </div>
                    <div class="flex" style="flex-direction: column; gap: 6px; min-width: 145px;">
                      <button type="button" id="vr-panel-btn-tts" class="btn btn-secondary btn-sm">🔊 Escuchar Audio</button>
                      <button type="button" id="vr-panel-btn-close" class="btn btn-encarta-green btn-sm">Continuar Tour</button>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Lista Accesible de los 5 Puntos de Interés + Pregunta Contextual (Sec 12.1) -->
              <div style="margin-top:16px; background:var(--bg-card-alt); border:1.5px solid var(--border-color); border-radius:14px; padding:16px;">
                <h2 style="font-size:15.5px; margin-bottom:6px;">📋 Lista Accesible de los 5 Puntos de Interés y Comprobación</h2>
                <p style="font-size:12.5px; margin-bottom:10px;">Alternativa directa en pantalla: selecciona cualquier punto para abrir su ficha técnica y responder la pregunta de contexto.</p>
                <div id="vr-accessible-list" style="display:grid; grid-template-columns:repeat(auto-fill, minmax(200px, 1fr)); gap:8px; margin-bottom:12px;"></div>
                <div id="vr-context-quiz" style="background:#FFFBEB; border:1.5px solid #F1D97A; border-radius:12px; padding:12px;"></div>
              </div>
            </div>
          </div>
        </div>
      `;

      this._bindSwitcherEvents(section);
      this.bindUIEvents();
      this.renderAccessiblePoints();
      this.renderContextQuiz();
      this.updateDiscoveredCounter();
      this.initAFrameScene();
      this.initialized = true;
    }

    _bindSwitcherEvents(root) {
      root.querySelectorAll('[data-vr-switch]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const targetMode = btn.getAttribute('data-vr-switch');
          if (targetMode && targetMode !== this.activeMode) {
            this.activeMode = targetMode;
            window.TIQuest.audio?.playEffect('tab');
            this.render();
          }
        });
      });
      root.querySelector('[data-vr-goto-ar]')?.addEventListener('click', () => {
        window.TIQuest.nav?.navigateTo('section-ar');
      });
    }

    renderAccessiblePoints() {
      const listEl = document.getElementById('vr-accessible-list');
      if (!listEl) return;
      listEl.innerHTML = this.hotspotsData.map((hs) => {
        const done = window.TIQuest?.gamification?.isExplored('vr', hs.key) || this.exploredHotspots.has(hs.id);
        return `
          <button type="button" class="btn btn-sm ${done ? 'btn-encarta-green' : 'btn-secondary'}" style="justify-content:flex-start; text-align:left;" data-vr-acc-id="${hs.id}">
            <span>${done ? '✓ ' : ''}${hs.id}. ${hs.title}</span>
          </button>
        `;
      }).join('');

      listEl.querySelectorAll('[data-vr-acc-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = parseInt(btn.getAttribute('data-vr-acc-id'), 10);
          const hs = this.hotspotsData.find((h) => h.id === id);
          const sphere = document.getElementById(`vr-sphere-${id}`);
          if (hs) {
            this.onHotspotClick(hs, sphere);
            this.renderAccessiblePoints();
          }
        });
      });
    }

    renderContextQuiz() {
      const box = document.getElementById('vr-context-quiz');
      if (!box) return;
      box.innerHTML = `
        <strong style="font-size:13.5px; display:block; margin-bottom:6px;">🎯 Pregunta integradora del Centro de Datos:</strong>
        <p style="font-size:13px; margin-bottom:8px;">¿Por qué el cableado estructurado identificado y los bancos UPS de respaldo son críticos juntos en un Data Center?</p>
        <div class="game-options-grid">
          <button type="button" class="game-option" data-vr-q="ok">Porque el etiquetado acelera diagnosticar fallos físicos y el UPS garantiza continuidad eléctrica si falla la red externa.</button>
          <button type="button" class="game-option" data-vr-q="no">Porque los cables amarillos generan electricidad propia sin necesidad de baterías ni switches.</button>
        </div>
        <div id="vr-q-fb" style="margin-top:8px; font-weight:800; font-size:13px;"></div>
      `;
      box.querySelectorAll('[data-vr-q]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const fb = box.querySelector('#vr-q-fb');
          if (btn.getAttribute('data-vr-q') === 'ok') {
            btn.classList.add('correct');
            window.TIQuest?.gamification?.recordActivityResult({
              id: 'vr-context-quiz',
              type: 'vr-quiz',
              score: 40,
              maxScore: 40,
              xpCap: 40,
              passed: true,
              title: 'Reto Centro de Datos RV'
            });
            if (fb) fb.textContent = '✅ ¡Correcto! Relacionaste diagnóstico físico, disponibilidad energética e infraestructura.';
          } else {
            btn.classList.add('wrong');
            if (fb) fb.textContent = '❌ Revisa los puntos 3 (Cableado) y 5 (UPS) en la lista accesible.';
          }
        });
      });
    }

    /**
     * Libera la escena Campus FIE 3D o A-Frame al abandonar la sección (RNF03 / Sec 12.2)
     */
    destroyScene() {
      if (this.campusInstance) {
        try { this.campusInstance.destroy(); } catch (e) {}
        this.campusInstance = null;
      }
      const mount = document.getElementById('vr-aframe-mount');
      if (this.sceneEl && this.sceneEl.parentNode) {
        try {
          if (typeof this.sceneEl.destroy === 'function') this.sceneEl.destroy();
        } catch (e) {}
        this.sceneEl.parentNode.removeChild(this.sceneEl);
      }
      if (mount) mount.innerHTML = '';
      this.sceneEl = null;
      this.sceneCreated = false;
      this.initialized = false;
    }

    /**
     * Configura eventos de la interfaz exterior
     */
    bindUIEvents() {
      const resetBtn = document.getElementById('vr-btn-reset-cam');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          const cam = document.getElementById('vr-camera-rig');
          if (cam) {
            cam.setAttribute('position', '0 1.6 0');
            cam.setAttribute('rotation', '0 0 0');
          }
        });
      }

      const fsBtn = document.getElementById('vr-btn-toggle-fullscreen');
      if (fsBtn) {
        fsBtn.addEventListener('click', () => {
          const container = document.getElementById('vr-viewport-container');
          if (!container) return;

          if (!document.fullscreenElement) {
            if (container.requestFullscreen) {
              container.requestFullscreen();
            } else if (container.webkitRequestFullscreen) {
              container.webkitRequestFullscreen();
            }
          } else {
            if (document.exitFullscreen) {
              document.exitFullscreen();
            }
          }
        });
      }

      const closePanelBtn = document.getElementById('vr-panel-btn-close');
      if (closePanelBtn) {
        closePanelBtn.addEventListener('click', () => {
          const panel = document.getElementById('vr-info-panel-overlay');
          if (panel) panel.classList.add('hidden');
        });
      }
    }

    /**
     * Espera por A-Frame e inicializa la escena programáticamente
     */
    async initAFrameScene() {
      if (this.sceneCreated) return;

      const overlay = document.getElementById('vr-loading-overlay');
      const mount = document.getElementById('vr-aframe-mount');

      // Esperar a que window.AFRAME esté listo
      const ready = await this.waitForAframe();
      if (!ready) {
        if (overlay) {
          overlay.innerHTML = `
            <div style="color: #ff6666; font-size: 2.5rem;">⚠️</div>
            <h3 style="color: #ff9999; margin: 0;">No se pudo cargar A-Frame</h3>
            <p style="color: #a5b0d0; font-size: 0.85rem; max-width: 360px; text-align: center;">
              Verifica la conexión a internet para descargar la librería de Realidad Virtual.
            </p>
          `;
        }
        return;
      }

      // Construcción 100% programática del DOM de A-Frame
      try {
        const scene = document.createElement('a-scene');
        scene.setAttribute('embedded', '');
        scene.setAttribute('vr-mode-ui', 'enabled: true');
        scene.setAttribute('renderer', 'antialias: true; colorManagement: true;');
        scene.style.width = '100%';
        scene.style.height = '100%';

        // Cielo y fondo oscuro
        const sky = document.createElement('a-sky');
        sky.setAttribute('color', '#101426');
        scene.appendChild(sky);

        // Niebla atmosférica para profundidad
        scene.setAttribute('fog', 'type: exponential; color: #101426; density: 0.035');

        // Iluminación
        this.buildLighting(scene);

        // Arquitectura de la Sala (Suelo técnico, paredes, techo)
        this.buildArchitecture(scene);

        // Filas de Servidores y Racks
        this.buildRacks(scene);

        // Pasillos Frío y Caliente
        this.buildAisleIndicators(scene);

        // Bandejas de Cableado Aéreo
        this.buildCableTrays(scene);

        // Estación de Monitoreo SOC
        this.buildMonitoringStation(scene);

        // Unidades de UPS y Climatización
        this.buildUPSAndCooling(scene);

        // Hotspots Interactivos
        this.buildHotspots(scene);

        // Cámara, Rig y Cursor con Raycaster
        this.buildCameraRig(scene);

        if (mount) {
          mount.innerHTML = '';
          mount.appendChild(scene);
        }

        this.sceneEl = scene;
        this.sceneCreated = true;

        // Ocultar pantalla de carga una vez la escena esté cargada
        scene.addEventListener('loaded', () => {
          if (overlay) overlay.style.display = 'none';
        });

        // Fallback para timeout de carga
        setTimeout(() => {
          if (overlay) overlay.style.display = 'none';
        }, 1500);

      } catch (err) {
        console.error('Error al inicializar escena A-Frame:', err);
      }
    }

    /**
     * Espera a que AFRAME esté en el objeto window
     */
    async waitForAframe(maxWaitMs = 10000) {
      const start = Date.now();
      while (Date.now() - start < maxWaitMs) {
        if (window.AFRAME) return true;
        await new Promise((r) => setTimeout(r, 150));
      }
      return false;
    }

    /**
     * Construye la iluminación del Data Center
     */
    buildLighting(scene) {
      // Luz ambiente fría
      const ambLight = document.createElement('a-entity');
      ambLight.setAttribute('light', 'type: ambient; color: #9bbcdb; intensity: 0.65;');
      scene.appendChild(ambLight);

      // Luz puntual azul en el pasillo central
      const centerLight = document.createElement('a-entity');
      centerLight.setAttribute('position', '0 3.2 0');
      centerLight.setAttribute('light', 'type: point; color: #00d4ff; intensity: 0.85; distance: 16; decay: 1.5;');
      scene.appendChild(centerLight);

      // Luces puntuales secundarias cerca de los extremos
      const light1 = document.createElement('a-entity');
      light1.setAttribute('position', '0 3.0 -4.5');
      light1.setAttribute('light', 'type: point; color: #4da6ff; intensity: 0.7; distance: 10;');
      scene.appendChild(light1);

      const light2 = document.createElement('a-entity');
      light2.setAttribute('position', '-4.5 2.5 4.0');
      light2.setAttribute('light', 'type: point; color: #00ffaa; intensity: 0.75; distance: 8;');
      scene.appendChild(light2);
    }

    /**
     * Construye la arquitectura física de la sala
     */
    buildArchitecture(scene) {
      // Suelo técnico falso (Piso elevado 30x30m)
      const floor = document.createElement('a-plane');
      floor.setAttribute('position', '0 0 0');
      floor.setAttribute('rotation', '-90 0 0');
      floor.setAttribute('width', '30');
      floor.setAttribute('height', '30');
      floor.setAttribute('color', '#1e2029');
      floor.setAttribute('roughness', '0.7');
      floor.setAttribute('metalness', '0.2');
      scene.appendChild(floor);

      // Baldosas perforadas del pasillo frío central (rejillas metálicas elevadas)
      for (let z = -6; z <= 6; z += 1.5) {
        const tile = document.createElement('a-plane');
        tile.setAttribute('position', `0 0.01 ${z}`);
        tile.setAttribute('rotation', '-90 0 0');
        tile.setAttribute('width', '1.6');
        tile.setAttribute('height', '1.2');
        tile.setAttribute('color', '#2d3345');
        tile.setAttribute('roughness', '0.5');
        tile.setAttribute('metalness', '0.6');
        scene.appendChild(tile);
      }

      // Techo técnico (a 4 metros de altura)
      const ceiling = document.createElement('a-plane');
      ceiling.setAttribute('position', '0 4 0');
      ceiling.setAttribute('rotation', '90 0 0');
      ceiling.setAttribute('width', '30');
      ceiling.setAttribute('height', '30');
      ceiling.setAttribute('color', '#13151f');
      ceiling.setAttribute('roughness', '0.9');
      scene.appendChild(ceiling);

      // Paneles de luces fluorescentes en el techo
      for (let z = -5; z <= 5; z += 2.5) {
        const fixture = document.createElement('a-box');
        fixture.setAttribute('position', `0 3.96 ${z}`);
        fixture.setAttribute('width', '0.8');
        fixture.setAttribute('height', '0.04');
        fixture.setAttribute('depth', '1.8');
        fixture.setAttribute('color', '#ffffff');
        fixture.setAttribute('material', 'emissive: #ffffff; emissiveIntensity: 0.85;');
        scene.appendChild(fixture);
      }

      // 4 Paredes perimetrales del centro de cómputo
      const wallConfigs = [
        { pos: '0 2 -15', rot: '0 0 0', w: 30, h: 4 }, // Norte
        { pos: '0 2 15', rot: '0 180 0', w: 30, h: 4 }, // Sur
        { pos: '-15 2 0', rot: '0 90 0', w: 30, h: 4 }, // Oeste
        { pos: '15 2 0', rot: '0 -90 0', w: 30, h: 4 } // Este
      ];

      wallConfigs.forEach((w) => {
        const wall = document.createElement('a-plane');
        wall.setAttribute('position', w.pos);
        wall.setAttribute('rotation', w.rot);
        wall.setAttribute('width', w.w);
        wall.setAttribute('height', w.h);
        wall.setAttribute('color', '#161927');
        wall.setAttribute('roughness', '0.8');
        scene.appendChild(wall);
      });
    }

    /**
     * Construye 2 filas de 4 racks de servidores en lados opuestos
     */
    buildRacks(scene) {
      // Fila 1 (Oeste): x = -2.6
      // Fila 2 (Este): x = +2.6
      const zPositions = [-4.5, -1.5, 1.5, 4.5];

      // Construir Fila Izquierda (x = -2.6, mirando hacia +X)
      zPositions.forEach((zPos, rackIdx) => {
        this.createSingleRack(scene, -2.6, zPos, 90, `rack-w-${rackIdx}`);
      });

      // Construir Fila Derecha (x = +2.6, mirando hacia -X)
      zPositions.forEach((zPos, rackIdx) => {
        this.createSingleRack(scene, 2.6, zPos, -90, `rack-e-${rackIdx}`);
      });
    }

    /**
     * Construye un rack individual con chasis, servidores apilados y tiras de LEDs
     */
    createSingleRack(scene, x, z, rotY, rackId) {
      const rackGroup = document.createElement('a-entity');
      rackGroup.setAttribute('position', `${x} 0 ${z}`);
      rackGroup.setAttribute('rotation', `0 ${rotY} 0`);

      // Armazón del rack (0.8m ancho, 2.2m alto, 1.0m profundidad)
      const frame = document.createElement('a-box');
      frame.setAttribute('position', '0 1.1 0');
      frame.setAttribute('width', '0.8');
      frame.setAttribute('height', '2.2');
      frame.setAttribute('depth', '1.0');
      frame.setAttribute('color', '#1f2026');
      frame.setAttribute('material', 'roughness: 0.6; metalness: 0.4;');
      rackGroup.appendChild(frame);

      // Servidores apilados en el frontal del rack
      for (let u = 0; u < 8; u++) {
        const yPos = 0.25 + u * 0.24;
        const srvColor = u % 2 === 0 ? '#2e303b' : '#252730';

        const srv = document.createElement('a-box');
        srv.setAttribute('position', `0 ${yPos} 0.505`);
        srv.setAttribute('width', '0.72');
        srv.setAttribute('height', '0.21');
        srv.setAttribute('depth', '0.04');
        srv.setAttribute('color', srvColor);
        rackGroup.appendChild(srv);

        // Bahías / manillas
        const handle = document.createElement('a-box');
        handle.setAttribute('position', `0 ${yPos} 0.53`);
        handle.setAttribute('width', '0.45');
        handle.setAttribute('height', '0.04');
        handle.setAttribute('depth', '0.01');
        handle.setAttribute('color', '#505466');
        rackGroup.appendChild(handle);

        // LEDs indicadores del servidor (Verdes y Azules brillantes)
        const ledColor = u % 3 === 0 ? '#00e5ff' : '#00ff66';
        const led = document.createElement('a-box');
        led.setAttribute('position', `-0.28 ${yPos} 0.53`);
        led.setAttribute('width', '0.03');
        led.setAttribute('height', '0.03');
        led.setAttribute('depth', '0.01');
        led.setAttribute('color', ledColor);
        led.setAttribute('material', `emissive: ${ledColor}; emissiveIntensity: 0.9;`);
        rackGroup.appendChild(led);
      }

      // Organizadores de cableado vertical en los laterales
      const cableGuide = document.createElement('a-box');
      cableGuide.setAttribute('position', '0.36 1.1 0');
      cableGuide.setAttribute('width', '0.06');
      cableGuide.setAttribute('height', '2.1');
      cableGuide.setAttribute('depth', '0.8');
      cableGuide.setAttribute('color', '#111216');
      rackGroup.appendChild(cableGuide);

      scene.appendChild(rackGroup);
    }

    /**
     * Construye señalizaciones visuales de Pasillo Frío (Azul) y Caliente (Rojo)
     */
    buildAisleIndicators(scene) {
      // Líneas LED en el suelo del pasillo frío (central)
      const coldLine1 = document.createElement('a-plane');
      coldLine1.setAttribute('position', '-1.7 0.02 0');
      coldLine1.setAttribute('rotation', '-90 0 0');
      coldLine1.setAttribute('width', '0.08');
      coldLine1.setAttribute('height', '12');
      coldLine1.setAttribute('color', '#00bfff');
      coldLine1.setAttribute('material', 'emissive: #00bfff; emissiveIntensity: 0.85;');
      scene.appendChild(coldLine1);

      const coldLine2 = document.createElement('a-plane');
      coldLine2.setAttribute('position', '1.7 0.02 0');
      coldLine2.setAttribute('rotation', '-90 0 0');
      coldLine2.setAttribute('width', '0.08');
      coldLine2.setAttribute('height', '12');
      coldLine2.setAttribute('color', '#00bfff');
      coldLine2.setAttribute('material', 'emissive: #00bfff; emissiveIntensity: 0.85;');
      scene.appendChild(coldLine2);

      // Flechas o marcadores de pasillo caliente (detrás de los racks, x = -3.8 y x = +3.8)
      const hotLine1 = document.createElement('a-plane');
      hotLine1.setAttribute('position', '-3.6 0.02 0');
      hotLine1.setAttribute('rotation', '-90 0 0');
      hotLine1.setAttribute('width', '0.08');
      hotLine1.setAttribute('height', '12');
      hotLine1.setAttribute('color', '#ff4444');
      hotLine1.setAttribute('material', 'emissive: #ff4444; emissiveIntensity: 0.8;');
      scene.appendChild(hotLine1);

      const hotLine2 = document.createElement('a-plane');
      hotLine2.setAttribute('position', '3.6 0.02 0');
      hotLine2.setAttribute('rotation', '-90 0 0');
      hotLine2.setAttribute('width', '0.08');
      hotLine2.setAttribute('height', '12');
      hotLine2.setAttribute('color', '#ff4444');
      hotLine2.setAttribute('material', 'emissive: #ff4444; emissiveIntensity: 0.8;');
      scene.appendChild(hotLine2);

      // Rótulos de pasillo
      const signCold = document.createElement('a-text');
      signCold.setAttribute('value', 'PASILLO FRIO (COLD AISLE - 20C)');
      signCold.setAttribute('position', '0 3.2 5.5');
      signCold.setAttribute('rotation', '0 180 0');
      signCold.setAttribute('align', 'center');
      signCold.setAttribute('color', '#00e5ff');
      signCold.setAttribute('scale', '0.8 0.8 0.8');
      scene.appendChild(signCold);
    }

    /**
     * Construye las bandejas aéreas de cableado estructurado (amarillo fibra, azul UTP)
     */
    buildCableTrays(scene) {
      // Bandeja longitudinal sobre el pasillo izquierdo
      const tray1 = document.createElement('a-box');
      tray1.setAttribute('position', '-2.6 3.0 0');
      tray1.setAttribute('width', '0.6');
      tray1.setAttribute('height', '0.08');
      tray1.setAttribute('depth', '12');
      tray1.setAttribute('color', '#333644');
      scene.appendChild(tray1);

      // Bandeja longitudinal sobre el pasillo derecho
      const tray2 = document.createElement('a-box');
      tray2.setAttribute('position', '2.6 3.0 0');
      tray2.setAttribute('width', '0.6');
      tray2.setAttribute('height', '0.08');
      tray2.setAttribute('depth', '12');
      tray2.setAttribute('color', '#333644');
      scene.appendChild(tray2);

      // Puente de conexión transversal
      const crossTray = document.createElement('a-box');
      crossTray.setAttribute('position', '0 3.1 0');
      crossTray.setAttribute('width', '5.2');
      crossTray.setAttribute('height', '0.08');
      crossTray.setAttribute('depth', '0.8');
      crossTray.setAttribute('color', '#333644');
      scene.appendChild(crossTray);

      // Cables de Fibra Óptica (Amarillos)
      const fiberCable = document.createElement('a-cylinder');
      fiberCable.setAttribute('position', '-0.1 3.16 0');
      fiberCable.setAttribute('rotation', '0 0 90');
      fiberCable.setAttribute('radius', '0.025');
      fiberCable.setAttribute('height', '5.1');
      fiberCable.setAttribute('color', '#ffd700');
      scene.appendChild(fiberCable);

      // Cables UTP Cat6A (Azules)
      const utpCable = document.createElement('a-cylinder');
      utpCable.setAttribute('position', '0.1 3.16 0');
      utpCable.setAttribute('rotation', '0 0 90');
      utpCable.setAttribute('radius', '0.035');
      utpCable.setAttribute('height', '5.1');
      utpCable.setAttribute('color', '#0066ff');
      scene.appendChild(utpCable);
    }

    /**
     * Construye la estación de monitoreo y ciberseguridad (SOC)
     */
    buildMonitoringStation(scene) {
      const socGroup = document.createElement('a-entity');
      socGroup.setAttribute('position', '-5.5 0 4.5');
      socGroup.setAttribute('rotation', '0 45 0');

      // Mesa de control
      const desk = document.createElement('a-box');
      desk.setAttribute('position', '0 0.75 0');
      desk.setAttribute('width', '2.4');
      desk.setAttribute('height', '0.06');
      desk.setAttribute('depth', '1.0');
      desk.setAttribute('color', '#2a2c38');
      socGroup.appendChild(desk);

      // Patas de la mesa
      [-1.1, 1.1].forEach((px) => {
        const leg = document.createElement('a-box');
        leg.setAttribute('position', `${px} 0.37 0`);
        leg.setAttribute('width', '0.08');
        leg.setAttribute('height', '0.74');
        leg.setAttribute('depth', '0.8');
        leg.setAttribute('color', '#181920');
        socGroup.appendChild(leg);
      });

      // 3 Monitores de supervisión curvos en la mesa
      const screenConfigs = [
        { x: -0.7, rotY: 20, col: '#00ffaa' },
        { x: 0, rotY: 0, col: '#00ccff' },
        { x: 0.7, rotY: -20, col: '#ff5533' }
      ];

      screenConfigs.forEach((sc) => {
        const mon = document.createElement('a-box');
        mon.setAttribute('position', `${sc.x} 1.15 -0.1`);
        mon.setAttribute('rotation', `0 ${sc.rotY} 0`);
        mon.setAttribute('width', '0.6');
        mon.setAttribute('height', '0.38');
        mon.setAttribute('depth', '0.03');
        mon.setAttribute('color', '#111218');
        socGroup.appendChild(mon);

        // Pantalla emisiva con gráficos
        const screen = document.createElement('a-plane');
        screen.setAttribute('position', `${sc.x} 1.15 -0.08`);
        screen.setAttribute('rotation', `0 ${sc.rotY} 0`);
        screen.setAttribute('width', '0.56');
        screen.setAttribute('height', '0.34');
        screen.setAttribute('color', sc.col);
        screen.setAttribute('material', `emissive: ${sc.col}; emissiveIntensity: 0.65;`);
        socGroup.appendChild(screen);
      });

      // Silla de operador
      const chair = document.createElement('a-cylinder');
      chair.setAttribute('position', '0 0.45 0.7');
      chair.setAttribute('radius', '0.28');
      chair.setAttribute('height', '0.45');
      chair.setAttribute('color', '#1d1e26');
      socGroup.appendChild(chair);

      scene.appendChild(socGroup);
    }

    /**
     * Construye bancos de baterías UPS y unidades de climatización CRAC
     */
    buildUPSAndCooling(scene) {
      // Unidades CRAC (Climatización de Precisión) en la pared este
      const crac = document.createElement('a-box');
      crac.setAttribute('position', '5.5 1.5 1.5');
      crac.setAttribute('width', '1.6');
      crac.setAttribute('height', '3.0');
      crac.setAttribute('depth', '1.2');
      crac.setAttribute('color', '#d5d8e2');
      crac.setAttribute('material', 'roughness: 0.3; metalness: 0.5;');
      scene.appendChild(crac);

      // Rejilla de aspiración del CRAC
      const grill = document.createElement('a-plane');
      grill.setAttribute('position', '4.68 1.4 1.5');
      grill.setAttribute('rotation', '0 -90 0');
      grill.setAttribute('width', '1.0');
      grill.setAttribute('height', '1.8');
      grill.setAttribute('color', '#333742');
      scene.appendChild(grill);

      // Banco de Gabinetes UPS
      const ups = document.createElement('a-box');
      ups.setAttribute('position', '5.5 1.2 4.0');
      ups.setAttribute('width', '1.4');
      ups.setAttribute('height', '2.4');
      ups.setAttribute('depth', '1.0');
      ups.setAttribute('color', '#222530');
      scene.appendChild(ups);

      // Pantalla táctil del UPS
      const upsScreen = document.createElement('a-plane');
      upsScreen.setAttribute('position', '4.78 1.6 4.0');
      upsScreen.setAttribute('rotation', '0 -90 0');
      upsScreen.setAttribute('width', '0.4');
      upsScreen.setAttribute('height', '0.28');
      upsScreen.setAttribute('color', '#00ff88');
      upsScreen.setAttribute('material', 'emissive: #00ff88; emissiveIntensity: 0.8;');
      scene.appendChild(upsScreen);
    }

    /**
     * Construye los 5 hotspots interactivos en la escena
     */
    buildHotspots(scene) {
      this.hotspotsData.forEach((hs) => {
        const hsEntity = document.createElement('a-entity');
        hsEntity.setAttribute('id', `vr-hotspot-entity-${hs.id}`);
        hsEntity.setAttribute('position', `${hs.position.x} ${hs.position.y} ${hs.position.z}`);

        // Esfera brillante pulsante
        const isExplored =
          window.TIQuest &&
          window.TIQuest.gamification &&
          typeof window.TIQuest.gamification.isExplored === 'function' &&
          window.TIQuest.gamification.isExplored('vr', hs.key);

        const sphereColor = isExplored ? '#ffd700' : '#00ffff';

        const sphere = document.createElement('a-sphere');
        sphere.setAttribute('id', `vr-sphere-${hs.id}`);
        sphere.setAttribute('radius', '0.22');
        sphere.setAttribute('color', sphereColor);
        sphere.setAttribute(
          'material',
          `emissive: ${sphereColor}; emissiveIntensity: 0.8; roughness: 0.2; metalness: 0.3;`
        );
        sphere.setAttribute('class', 'clickable');
        sphere.setAttribute(
          'animation',
          'property: scale; dir: alternate; dur: 1200; to: 1.25 1.25 1.25; loop: true; easing: easeInOutSine;'
        );

        // Texto informativo flotante encima de la esfera
        const label = document.createElement('a-text');
        label.setAttribute('value', `${hs.id}. ${hs.title}`);
        label.setAttribute('align', 'center');
        label.setAttribute('position', '0 0.42 0');
        label.setAttribute('scale', '0.7 0.7 0.7');
        label.setAttribute('color', '#ffffff');
        label.setAttribute('side', 'double');
        label.setAttribute('font', 'kelsonsans');

        hsEntity.appendChild(sphere);
        hsEntity.appendChild(label);
        scene.appendChild(hsEntity);

        // Interacción: Clic con ratón o cursor/mirada
        sphere.addEventListener('click', (evt) => {
          evt.stopPropagation();
          this.onHotspotClick(hs, sphere);
        });

        // Efecto hover
        sphere.addEventListener('mouseenter', () => {
          sphere.setAttribute('scale', '1.4 1.4 1.4');
        });
        sphere.addEventListener('mouseleave', () => {
          sphere.setAttribute('scale', '1 1 1');
        });
      });
    }

    /**
     * Construye la cámara con cursor y controles WASD
     */
    buildCameraRig(scene) {
      const rig = document.createElement('a-entity');
      rig.id = 'vr-camera-rig';
      rig.setAttribute('position', '0 1.6 0');

      const camera = document.createElement('a-camera');
      camera.setAttribute('look-controls', 'pointerLockEnabled: false;');
      camera.setAttribute('wasd-controls', 'acceleration: 28; fly: false;');

      // Cursor para interacción con gaze/ratón
      const cursor = document.createElement('a-cursor');
      cursor.setAttribute('id', 'vr-cursor');
      cursor.setAttribute('color', '#00e5ff');
      cursor.setAttribute('raycaster', 'objects: .clickable; interval: 100;');
      cursor.setAttribute('fuse', 'false');
      cursor.setAttribute('scale', '0.8 0.8 0.8');

      camera.appendChild(cursor);
      rig.appendChild(camera);
      scene.appendChild(rig);
    }

    /**
     * Maneja el clic sobre uno de los 5 hotspots
     */
    onHotspotClick(hs, sphereEl) {
      this.activeHotspotId = hs.id;

      // Resaltar la esfera a color Dorado (#FFD700)
      if (sphereEl) {
        sphereEl.setAttribute('color', '#ffd700');
        sphereEl.setAttribute(
          'material',
          'emissive: #ffd700; emissiveIntensity: 0.95; roughness: 0.1; metalness: 0.5;'
        );
      }

      // Actualizar datos del panel flotante HTML
      const panel = document.getElementById('vr-info-panel-overlay');
      const numEl = document.getElementById('vr-panel-num');
      const titleEl = document.getElementById('vr-panel-title');
      const equipEl = document.getElementById('vr-panel-equipment');
      const infoEl = document.getElementById('vr-panel-info');
      const specEl = document.getElementById('vr-panel-spec');
      const ttsBtn = document.getElementById('vr-panel-btn-tts');

      if (numEl) numEl.textContent = hs.id;
      if (titleEl) titleEl.textContent = hs.title;
      if (equipEl) equipEl.textContent = `📍 Componente: ${hs.equipment}`;
      if (infoEl) infoEl.textContent = hs.info;
      if (specEl) specEl.textContent = `⚙️ Norma / Detalle: ${hs.spec}`;

      if (ttsBtn) {
        ttsBtn.onclick = () => {
          if (window.TIQuest && window.TIQuest.tts && typeof window.TIQuest.tts.speak === 'function') {
            window.TIQuest.tts.speak(`${hs.title}. ${hs.info} ${hs.spec}`);
          }
        };
      }

      if (panel) {
        panel.classList.remove('hidden');
      }

      // Gamificación: Marcar explorado y otorgar 20 XP
      const TQ = window.TIQuest;
      let wasExplored = false;
      if (TQ && TQ.gamification) {
        if (typeof TQ.gamification.isExplored === 'function') {
          wasExplored = TQ.gamification.isExplored('vr', hs.key);
        }
        if (typeof TQ.gamification.markExplored === 'function') {
          TQ.gamification.markExplored('vr', hs.key);
        }
        if (!wasExplored && typeof TQ.gamification.addXP === 'function') {
          TQ.gamification.addXP(20, `Exploración RV: ${hs.title}`);
        }
      }

      this.exploredHotspots.add(hs.id);

      if (TQ && TQ.audio) {
        TQ.audio.playEffect(!wasExplored ? 'xp' : 'click');
      }

      this.updateDiscoveredCounter();
      this.checkAllDiscovered();
    }

    /**
     * Actualiza el contador de hotspots descubiertos
     */
    updateDiscoveredCounter() {
      const counterEl = document.getElementById('vr-discovered-counter');
      if (!counterEl) return;

      let count = 0;
      const TQ = window.TIQuest;

      this.hotspotsData.forEach((hs) => {
        if (
          (TQ &&
            TQ.gamification &&
            typeof TQ.gamification.isExplored === 'function' &&
            TQ.gamification.isExplored('vr', hs.key)) ||
          this.exploredHotspots.has(hs.id)
        ) {
          count++;
        }
      });

      counterEl.textContent = `${count} / ${this.hotspotsData.length}`;
    }

    /**
     * Verifica si se descubrieron los 5 hotspots para otorgar la insignia
     */
    checkAllDiscovered() {
      const TQ = window.TIQuest;
      let count = 0;

      this.hotspotsData.forEach((hs) => {
        if (
          (TQ &&
            TQ.gamification &&
            typeof TQ.gamification.isExplored === 'function' &&
            TQ.gamification.isExplored('vr', hs.key)) ||
          this.exploredHotspots.has(hs.id)
        ) {
          count++;
        }
      });

      if (count === this.hotspotsData.length) {
        if (TQ && TQ.gamification && typeof TQ.gamification.awardBadge === 'function') {
          TQ.gamification.awardBadge('vr-explorer');
        }
        if (TQ && TQ.audio) {
          TQ.audio.playEffect('fanfare');
        }
      }
    }
  }

  // Instanciar en el espacio global de TIQuest
  window.TIQuest.vr = new VRModule();
})();
