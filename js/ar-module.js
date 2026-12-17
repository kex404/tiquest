/* Inspección de hardware, anotaciones y realidad aumentada de TIQuest. */
(function () {
  'use strict';

  window.TIQuest = window.TIQuest || {};

  class ARModule {
    constructor() {
      this.initialized = false;
      this.activeModel = 'model1';
      this.localModels = new Map();
      this.modelsData = {
        model1: {
          id: 'model-1',
          name: 'Placa Base Equipada (Motherboard ATX)',
          subtitle: 'Arquitectura interna de un computador, sockets, ranuras de expansión y buses',
          file: 'placa-atx',
          shortName: 'la placa base',
          cameraOrbit: '24deg 43deg 83%',
          hotspots: [
            {
              id: 'model-1-hotspot-1',
              slot: 'hotspot-1',
              num: 1,
              title: 'CPU y Disipador Térmico',
              position: '-0.040 0.031 -0.037',
              orbit: '22deg 39deg 0.19m',
              normal: '0 1 0',
              info: 'El procesador es el cerebro del computador. El disipador evacúa el calor generado mediante aletas de aluminio y ventilador. Precaución: Nunca enciendas un PC sin disipador o el CPU puede dañarse en segundos.',
              precaution: '¡Peligro térmico! Nunca retires el disipador con el equipo energizado.'
            },
            {
              id: 'model-1-hotspot-2',
              slot: 'hotspot-2',
              num: 2,
              title: 'Módulos de Memoria RAM DDR',
              position: '0.053 0.033 -0.047',
              orbit: '48deg 64deg 0.19m',
              normal: '0 1 0',
              info: 'La memoria RAM almacena datos e instrucciones temporales de alta velocidad para el procesador. Precaución: Toca una superficie metálica antes de manipular RAM para descargar estática (ESD).',
              precaution: 'Descarga estática previa requerida. Manipula los módulos únicamente por los bordes.'
            },
            {
              id: 'model-1-hotspot-3',
              slot: 'hotspot-3',
              num: 3,
              title: 'Ranura PCIe x16 (GPU)',
              position: '-0.049 0.009 0.027',
              orbit: '17deg 35deg 0.20m',
              normal: '0 1 0',
              info: 'Aquí se instala la tarjeta gráfica de alto rendimiento (GPU) o tarjetas de expansión de máxima velocidad. Precaución: Desbloquea siempre la pestaña de retención plástica antes de extraer la tarjeta.',
              precaution: 'Desbloquea la pestaña de retención plástica trasera antes de halar la tarjeta.'
            },
            {
              id: 'model-1-hotspot-4',
              slot: 'hotspot-4',
              num: 4,
              title: 'Batería CMOS (CR2032)',
              position: '0.111 0.011 0.073',
              orbit: '32deg 32deg 0.11m',
              normal: '0 1 0',
              info: 'Mantiene la hora del sistema y la configuración volátil del chip BIOS/UEFI cuando el PC está desenchufado. Si el PC pierde la hora al apagarse, esta pila necesita reemplazo. Tipo: CR2032 de 3V.',
              precaution: 'Usa una herramienta de plástico no conductora para extraer la pila sin rayar la placa.'
            },
            {
              id: 'model-1-hotspot-5',
              slot: 'hotspot-5',
              num: 5,
              title: 'Panel de Puertos Traseros I/O',
              position: '-0.059 0.016 -0.123',
              orbit: '165deg 77deg 0.21m',
              normal: '0 0 -1',
              info: 'Agrupa conectores para periféricos externos: puertos USB 3.0/Type-C, Audio multicanal Jack 3.5mm, Ethernet Gigabit RJ45 y salidas de video HDMI/DisplayPort. Precaución: No fuerces los conectores, cada uno tiene una orientación específica.',
              precaution: 'No fuerces conectores al revés; verifica guías y pestañas de alineación.'
            }
          ]
        },
        model2: {
          id: 'model-2',
          name: 'Router Inalámbrico Empresarial',
          subtitle: 'Dispositivo de borde de red, conmutación LAN, routing WAN y radiofrecuencia WiFi',
          file: 'router',
          shortName: 'el router',
          cameraOrbit: '32deg 67deg 87%',
          hotspots: [
            {
              id: 'model-2-hotspot-1',
              slot: 'hotspot-1',
              num: 1,
              title: 'Antenas MIMO Omnidireccionales',
              position: '-0.101 0.125 -0.068',
              orbit: '26deg 66deg 0.26m',
              normal: '0 1 0',
              info: 'Las antenas emiten señal WiFi en bandas de 2.4 GHz (mayor alcance y penetración de muros) y 5 GHz (mayor velocidad y menor latencia). Orientar verticalmente para mejor cobertura toroidal.',
              precaution: 'Evita colocar el router cerca de hornos microondas o teléfonos inalámbricos de 2.4 GHz.'
            },
            {
              id: 'model-2-hotspot-2',
              slot: 'hotspot-2',
              num: 2,
              title: 'Puerto WAN (Enlace a Internet)',
              position: '-0.049 0.016 -0.073',
              orbit: '170deg 81deg 0.13m',
              normal: '0 0 -1',
              info: 'Conecta al módem del proveedor de internet (ISP) o terminación de fibra óptica (ONT). Es la puerta de entrada a la red WAN. Se distingue por su color amarillo para evitar confusiones.',
              precaution: 'Nunca conectes un cable de la red interna (LAN) al puerto WAN salvo configuraciones especiales.'
            },
            {
              id: 'model-2-hotspot-3',
              slot: 'hotspot-3',
              num: 3,
              title: 'Puertos LAN Gigabit Ethernet',
              position: '0.017 0.016 -0.073',
              orbit: '196deg 80deg 0.19m',
              normal: '0 0 -1',
              info: '4 puertos Gigabit Ethernet (1000 Mbps) para conexión cableada de alta estabilidad. Mucho más fiable y seguro que WiFi para computadores de escritorio, consolas y servidores de red local.',
              precaution: 'Usa cable UTP Cat5e o Cat6 con conectores RJ45 sin patillas de traba rotas.'
            },
            {
              id: 'model-2-hotspot-4',
              slot: 'hotspot-4',
              num: 4,
              title: 'Panel Frontal de LEDs de Estado',
              position: '0 0.019 0.071',
              orbit: '3deg 77deg 0.20m',
              normal: '0 0 1',
              info: 'Indican visualmente el estado del equipo: Encendido (verde fijo), Actividad WAN/Internet (parpadeo verde), Radio WiFi activo (azul) y Tráfico LAN (ámbar). Son esenciales para diagnóstico rápido de conectividad.',
              precaution: 'Un LED de internet en rojo o apagado indica corte en el enlace del proveedor (ISP).'
            }
          ]
        },
        model3: {
          id: 'model-3',
          name: 'Gabinete de Servidor Rack 2U',
          subtitle: 'Unidad de cómputo para centro de datos con alta disponibilidad y mantenimiento en caliente',
          file: 'servidor-2u',
          shortName: 'el servidor',
          cameraOrbit: '29deg 53deg 85%',
          hotspots: [
            {
              id: 'model-3-hotspot-1',
              slot: 'hotspot-1',
              num: 1,
              title: 'Bahías de Discos Hot-Swap',
              position: '-0.069 0.042 0.260',
              orbit: '12deg 76deg 0.39m',
              normal: '0 0 1',
              info: 'Bahías de intercambio en caliente (Hot-Swap) que permiten extraer y sustituir discos rígidos o SSDs dañados sin apagar el servidor. Operan con arreglos RAID para tolerancia total a fallos de almacenamiento.',
              precaution: 'Espera a que el LED de actividad se detenga antes de liberar la palanca de extracción.'
            },
            {
              id: 'model-3-hotspot-2',
              slot: 'hotspot-2',
              num: 2,
              title: 'LEDs de Diagnóstico y Telemetría',
              position: '0.182 0.048 0.257',
              orbit: '13deg 78deg 0.22m',
              normal: '0 0 1',
              info: 'Verde: operación nominal normal. Ámbar: advertencia térmica o disco degradado. Azul: botón identificador UID para localizar el equipo en racks repletos de servidores.',
              precaution: 'El LED de salud en ámbar requiere inspección inmediata en la consola iDRAC/iLO.'
            },
            {
              id: 'model-3-hotspot-3',
              slot: 'hotspot-3',
              num: 3,
              title: 'Fuentes de Alimentación Redundantes (PSU)',
              position: '-0.111 0.030 -0.259',
              orbit: '169deg 78deg 0.36m',
              normal: '0 0 -1',
              info: 'Dos fuentes de alimentación idénticas conectadas a circuitos eléctricos independientes (UPS A y UPS B). Si una falla o se desconecta, la otra absorbe la carga instantáneamente sin interrupción (disponibilidad 24/7).',
              precaution: 'Verifica que la palanca verde de seguridad esté trabada antes de conectar la energía.'
            },
            {
              id: 'model-3-hotspot-4',
              slot: 'hotspot-4',
              num: 4,
              title: 'Sistema de Ventilación de Alto Flujo',
              position: '-0.008 0.040 0.073',
              orbit: '18deg 62deg 0.37m',
              normal: '0 1 0',
              info: 'Batería de ventiladores internos de alta presión estática que impulsan aire frío desde el pasillo frontal (cold aisle) y lo expulsan a alta temperatura por la parte posterior (hot aisle).',
              precaution: 'Mantén despejadas las rejillas delanteras y traseras para evitar sobrecalentamiento crítico.'
            }
          ]
        }
      };
    }

    /**
     * Renderiza la vista de Realidad Aumentada en #section-ar
     */
    render() {
      const container = document.getElementById('section-ar');
      if (!container) return;

      this.activeModel = 'model1';

      container.innerHTML = `
        <div class="ar-module-wrapper fade-in" style="max-width:1160px; margin:0 auto;">
          <div class="fie-mode-switcher">
            <div class="fie-mode-tabs">
              <button type="button" class="fie-mode-tab" id="ar-goto-fie-campus">
                🏛️ Campus FIE 3D (6 Aulas · 1ª/3ª Persona)
              </button>
              <button type="button" class="fie-mode-tab" id="ar-goto-vr-dc">
                🖧 Centro de Datos 360° (RV)
              </button>
              <button type="button" class="fie-mode-tab active">
                📱 Inspección RA (3 Modelos 3D)
              </button>
            </div>
            <span class="level-status-pill status-available">RA + RV Integrados</span>
          </div>
          <div class="encarta-card mb-3">
            <div class="encarta-card-header gold">
              <div>
                <h1 style="margin: 0; font-size: 1.5rem;">
                  📱 Inspección 3D y Realidad Aumentada (RA)
                </h1>
              </div>
              <div class="flex flex-center" style="gap: 10px; flex-wrap:wrap;">
                <div style="background: #FFFFFF; padding: 5px 12px; border-radius: 999px; border: 1.5px solid #D5CCA7;">
                  <strong>Explorados:</strong>
                  <span id="ar-explored-counter" style="font-weight: 900; margin-left: 4px;">0 / 13</span>
                </div>
              </div>
            </div>

            <div class="encarta-card-body">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
                <p style="margin: 0; font-size: 13.5px; max-width: 680px;">
                  Gira el equipo y selecciona una pieza para verla de cerca y abrir su ficha.
                </p>
                <div style="display:flex; gap:8px;">
                  <button type="button" id="ar-btn-mode-3d" class="btn btn-encarta-green btn-sm">🧊 Visor 3D / RA</button>
                  <button type="button" id="ar-btn-mode-2d" class="btn btn-secondary btn-sm">📋 Alternativa 2D Accesible</button>
                </div>
              </div>

              <!-- Selector de Modelos (Pestañas) -->
              <div class="ar-tabs flex" style="gap: 10px; margin-bottom: 16px; flex-wrap: wrap;">
                <button type="button" id="ar-tab-model1" class="btn btn-primary ar-tab-btn active" style="flex: 1; min-width: 190px;">
                  1. Placa Base Equipada
                </button>
                <button type="button" id="ar-tab-model2" class="btn btn-secondary ar-tab-btn" style="flex: 1; min-width: 190px;">
                  2. Router Inalámbrico
                </button>
                <button type="button" id="ar-tab-model3" class="btn btn-secondary ar-tab-btn" style="flex: 1; min-width: 190px;">
                  3. Gabinete Servidor Rack
                </button>
              </div>

              <!-- Contenedor del Visor 3D Activo -->
              <div id="ar-viewer-area">
                <div class="ar-stage">
                  <div id="ar-model-mount"></div>
                  <div id="ar-load-status" role="status">Cargando modelo…</div>
                </div>
                <fieldset id="ar-inspect-tools" disabled aria-label="Controles de inspección">
                  <label class="ar-piece">Inspeccionar pieza <select id="ar-part"></select></label>
                  <div class="ar-camera-tools">
                    <button type="button" data-ar-zoom="0.78" aria-label="Acercar modelo" title="Acercar">+</button>
                    <button type="button" data-ar-zoom="1.28" aria-label="Alejar modelo" title="Alejar">−</button>
                    <button type="button" id="ar-reset">Vista inicial</button>
                  </div>
                  <label class="ar-pins"><input type="checkbox" id="ar-markers" checked> Etiquetas</label>
                </fieldset>
                <div class="ar-instructions">
                  <p>Arrastra para girar. Usa la rueda o dos dedos para acercarte.</p>
                  <p id="ar-device-note" role="status"></p>
                </div>
              </div>

              <!-- Alternativa 2D / Lista de Etiquetas Accesible (siempre disponible) -->
              <div id="ar-2d-fallback-panel" class="hidden" style="background: var(--bg-card-alt); border: 2px solid var(--border-color); border-radius: 14px; padding: 18px;"></div>

              <!-- Tarjeta de Información del Hotspot Activo -->
              <div id="ar-hotspot-info-card" class="encarta-card mt-2 hidden" style="border: 2px solid var(--encarta-green); background: #F5FBEA;">
                <div class="encarta-card-body flex" style="justify-content: space-between; align-items: flex-start; gap: 16px; flex-wrap: wrap;">
                  <div style="flex: 1; min-width: 260px;">
                    <div class="flex" style="align-items: center; gap: 10px; margin-bottom: 8px;">
                      <span id="ar-card-badge" style="background: var(--sun-yellow); color: #1E3538; font-weight: 900; border-radius: 50%; width: 28px; height: 28px; display: inline-flex; align-items: center; justify-content: center; border:1.5px solid #1E3538;">1</span>
                      <h4 id="ar-card-title" style="margin: 0; font-size: 1.15rem;">Título del Componente</h4>
                    </div>
                    <p id="ar-card-desc" style="line-height: 1.5; margin-bottom: 10px; color:var(--text-primary);"></p>
                    <div id="ar-card-precaution-box" style="background: #FFF0F0; border: 1px solid #FCA5A5; border-radius: 8px; padding: 8px 12px; color: #991B1B; font-size: 0.85rem;">
                      <strong>⚠️ Precaución Técnica:</strong> <span id="ar-card-precaution"></span>
                    </div>
                  </div>
                  <div class="flex" style="flex-direction: column; gap: 8px; min-width: 150px;">
                    <button type="button" id="ar-btn-tts" class="btn btn-secondary btn-sm">🔊 Escuchar Ficha</button>
                    <button type="button" id="ar-btn-close-card" class="btn btn-encarta-green btn-sm">Cerrar Ficha</button>
                  </div>
                </div>
              </div>

              <!-- Pregunta Breve de Refuerzo Contextual (Sec 11) -->
              <div id="ar-model-quiz-box" style="margin-top: 16px; background: #FFFBEB; border: 2px solid #F1D97A; border-radius: 14px; padding: 16px;"></div>

            </div>
          </div>
        </div>
      `;

      container.querySelector('#ar-goto-fie-campus')?.addEventListener('click', () => {
        window.TIQuest.nav?.navigateTo('section-vr', { mode: 'campus' });
      });
      container.querySelector('#ar-goto-vr-dc')?.addEventListener('click', () => {
        window.TIQuest.nav?.navigateTo('section-vr', { mode: 'datacenter' });
      });

      this.bindTabEvents();
      this.updateExploredCounter();
      this.render2DFallback('model1');
      this.renderModelQuiz('model1');
      this.loadModel('model1');
      this.initialized = true;
    }

    render2DFallback(modelKey) {
      const panel = document.getElementById('ar-2d-fallback-panel');
      const data = this.modelsData[modelKey];
      if (!panel || !data) return;

      panel.innerHTML = `
        <h3 style="margin-bottom:6px;">📋 Vista Alternativa 2D — ${data.name}</h3>
        <p style="font-size:13px; margin-bottom:12px;">${data.subtitle} · Pulsa cada etiqueta para inspeccionar su ficha y registrar exploración sin depender de cámara ni WebGL.</p>
        <div class="grid-2">
          ${data.hotspots.map((hs) => {
            const done = window.TIQuest?.gamification?.isExplored('ar', hs.id);
            return `
              <button type="button" class="btn ${done ? 'btn-encarta-green' : 'btn-secondary'}" style="justify-content:flex-start; text-align:left;" data-ar-2d-hs="${hs.id}">
                <span><strong>${hs.num}.</strong> ${hs.title}</span>
              </button>
            `;
          }).join('')}
        </div>
      `;

      panel.querySelectorAll('[data-ar-2d-hs]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const hid = btn.getAttribute('data-ar-2d-hs');
          const hs = data.hotspots.find((h) => h.id === hid);
          if (hs) {
            this.onHotspotClick(hs, modelKey, null);
            this.render2DFallback(modelKey);
          }
        });
      });
    }

    renderModelQuiz(modelKey) {
      const box = document.getElementById('ar-model-quiz-box');
      if (!box) return;
      const questions = {
        model1: {
          q: 'Observando la Placa Base: ¿Qué conector o ranura admite directamente la tarjeta gráfica dedicada?',
          opts: ['Ranura PCIe x16', 'Zócalo del disipador', 'Conector RJ45'],
          ok: 0
        },
        model2: {
          q: 'Observando el Router: ¿Qué puerto conecta el router hacia tu módem/proveedor de Internet frente a los puertos de red local?',
          opts: ['Puerto WAN para salida externa y puertos LAN para equipos internos', 'Ranura M.2 NVMe', 'Pila CMOS'],
          ok: 0
        },
        model3: {
          q: 'Observando el Servidor en Rack: ¿Para qué incluye fuentes de poder redundantes (PSU A y B)?',
          opts: ['Para mantener continuidad eléctrica si una fuente o circuito falla', 'Para aumentar la resolución de pantalla', 'Para reemplazar el switch'],
          ok: 0
        }
      };
      const item = questions[modelKey] || questions.model1;
      box.innerHTML = `
        <h3 style="font-size:15px; margin-bottom:6px;">🎯 Comprobación breve de lo observado (${this.modelsData[modelKey]?.name || ''})</h3>
        <p style="font-size:13.5px; margin-bottom:10px;">${item.q}</p>
        <div class="game-options-grid">
          ${item.opts.map((o, i) => `<button type="button" class="game-option" data-ar-q-idx="${i}">${o}</button>`).join('')}
        </div>
        <div id="ar-q-fb" style="margin-top:8px; font-weight:800; font-size:13px;"></div>
      `;
      box.querySelectorAll('[data-ar-q-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = parseInt(btn.getAttribute('data-ar-q-idx'), 10);
          const fb = box.querySelector('#ar-q-fb');
          if (idx === item.ok) {
            btn.classList.add('correct');
            window.TIQuest?.gamification?.recordActivityResult({
              id: `ar-quiz-${modelKey}`,
              type: 'ar-quiz',
              score: 30,
              maxScore: 30,
              xpCap: 30,
              passed: true,
              title: `Observación RA (${modelKey})`
            });
            if (fb) fb.textContent = '✅ ¡Correcto! Has vinculado la pieza observada con su función técnica.';
          } else {
            btn.classList.add('wrong');
            if (fb) fb.textContent = '❌ Revisa los puntos numerados del modelo e inténtalo de nuevo.';
          }
        });
      });
    }

    /**
     * Configura eventos de pestañas para alternar entre los 3 modelos
     */
    bindTabEvents() {
      ['model1', 'model2', 'model3'].forEach((key) => {
        const btn = document.getElementById(`ar-tab-${key}`);
        if (btn) {
          btn.addEventListener('click', () => {
            if (this.activeModel === key) return;
            document.querySelectorAll('.ar-tab-btn').forEach((b) => {
              b.classList.remove('btn-primary', 'active');
              b.classList.add('btn-secondary');
            });
            btn.classList.remove('btn-secondary');
            btn.classList.add('btn-primary', 'active');
            this.activeModel = key;
            this.render2DFallback(key);
            this.renderModelQuiz(key);
            this.loadModel(key);
            if (window.TIQuest && window.TIQuest.audio) {
              window.TIQuest.audio.playEffect('click');
            }
          });
        }
      });

      const btn3d = document.getElementById('ar-btn-mode-3d');
      const btn2d = document.getElementById('ar-btn-mode-2d');
      const viewer = document.getElementById('ar-viewer-area');
      const panel2d = document.getElementById('ar-2d-fallback-panel');
      if (btn3d && btn2d && viewer && panel2d) {
        btn3d.addEventListener('click', () => {
          viewer.classList.remove('hidden');
          panel2d.classList.add('hidden');
          btn3d.className = 'btn btn-encarta-green btn-sm';
          btn2d.className = 'btn btn-secondary btn-sm';
        });
        btn2d.addEventListener('click', () => {
          viewer.classList.add('hidden');
          panel2d.classList.remove('hidden');
          btn2d.className = 'btn btn-encarta-green btn-sm';
          btn3d.className = 'btn btn-secondary btn-sm';
        });
      }

      const closeBtn = document.getElementById('ar-btn-close-card');
      if (closeBtn) {
        closeBtn.addEventListener('click', () => {
          const card = document.getElementById('ar-hotspot-info-card');
          if (card) card.classList.add('hidden');
        });
      }
    }

    isMobile() {
      return Boolean(navigator.userAgentData?.mobile || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
    }

    async loadModel(key) {
      const data = this.modelsData[key];
      const area = document.getElementById('ar-viewer-area');
      const mount = area.querySelector('#ar-model-mount');
      const notice = area.querySelector('#ar-load-status');
      const tools = area.querySelector('#ar-inspect-tools');
      const parts = area.querySelector('#ar-part');
      const markers = area.querySelector('#ar-markers');
      const arNote = area.querySelector('#ar-device-note');
      document.getElementById('ar-hotspot-info-card').classList.add('hidden');
      this.cancelLoad?.();
      let current = true;
      let watchdog;
      this.cancelLoad = () => { current = false; clearTimeout(watchdog); };
      mount.replaceChildren();
      tools.disabled = true;
      parts.replaceChildren(new Option('Equipo completo', ''));
      data.hotspots.forEach(h => parts.add(new Option(h.num + '. ' + h.title, h.id)));
      markers.checked = true;
      notice.textContent = 'Cargando ' + data.shortName + '…';
      notice.hidden = false;
      const mobile = this.isMobile();
      const mobileAR = mobile && location.protocol === 'https:' && window.isSecureContext;
      arNote.textContent = mobileAR ? 'Comprobando la realidad aumentada de este dispositivo…'
        : mobile ? 'Abre TIQuest mediante HTTPS para colocar el modelo con la cámara.'
        : 'Para colocarlo sobre tu mesa, abre TIQuest en tu dispositivo móvil.';
      const fail = () => {
        if (!current) return;
        this.cancelLoad();
        mount.replaceChildren();
        tools.disabled = true;
        arNote.textContent = mobile ? 'Puedes explorar las mismas piezas en la alternativa 2D.' : arNote.textContent;
        notice.hidden = false;
        notice.innerHTML = '<span>No se pudo cargar el visor 3D.</span> <button type="button" class="btn btn-secondary btn-sm">Reintentar</button> <button type="button" class="btn btn-encarta-green btn-sm">Abrir vista 2D</button>';
        const [retry, fallback] = notice.querySelectorAll('button');
        retry.onclick = () => this.loadModel(key);
        fallback.onclick = () => document.getElementById('ar-btn-mode-2d').click();
      };
      watchdog = setTimeout(fail, 25000);
      try {
        await customElements.whenDefined('model-viewer');
        if (!current) return;
        let src = 'assets/inspection/' + data.file + '.glb';
        if (location.protocol === 'file:') {
          // El navegador restringe fetch(file://). El GLB temporal conserva la apertura por doble clic.
          if (!this.localModels.has(key)) {
            this.localModels.set(key, window.TIQuest.buildInspectionGLB(key)
              .then(bytes => URL.createObjectURL(new Blob([bytes], { type: 'model/gltf-binary' })))
              .catch(error => { this.localModels.delete(key); throw error; }));
          }
          src = await this.localModels.get(key);
          if (!current) return;
        }
        const viewer = document.createElement('model-viewer');
        viewer.id = data.id;
        viewer.setAttribute('alt', data.name);
        viewer.setAttribute('camera-controls', '');
        viewer.setAttribute('touch-action', 'pan-y');
        viewer.setAttribute('shadow-intensity', '0.85');
        viewer.setAttribute('shadow-softness', '0.85');
        viewer.setAttribute('environment-image', 'neutral');
        viewer.setAttribute('min-camera-orbit', 'auto 0deg 8%');
        viewer.setAttribute('max-camera-orbit', 'auto 180deg 250%');
        viewer.setAttribute('camera-orbit', data.cameraOrbit);
        viewer.setAttribute('field-of-view', '30deg');
        viewer.setAttribute('loading', 'eager');
        if (mobileAR) {
          viewer.setAttribute('ar', '');
          viewer.setAttribute('ar-modes', 'webxr scene-viewer quick-look');
          viewer.setAttribute('ar-placement', 'floor');
          const launch = document.createElement('button');
          launch.type = 'button'; launch.slot = 'ar-button'; launch.className = 'ar-place';
          launch.textContent = 'Ver en mi espacio';
          viewer.append(launch);
          const guide = document.createElement('span');
          guide.className = 'ar-scan-guide';
          guide.textContent = 'Mueve el celular despacio y apunta a una superficie horizontal.';
          viewer.append(guide);
          viewer.addEventListener('ar-status', event => {
            if (event.detail.status === 'failed') {
              arNote.textContent = 'No se pudo iniciar la RA. Revisa el permiso de cámara y abre el enlace en Safari o Chrome del celular.';
            }
          });
        }
        const reset = () => {
          viewer.cameraTarget = 'auto auto auto';
          viewer.cameraOrbit = data.cameraOrbit;
          viewer.fieldOfView = '30deg';
          parts.value = '';
          document.getElementById('ar-hotspot-info-card').classList.add('hidden');
        };
        const inspect = hs => {
          parts.value = hs.id;
          viewer.cameraTarget = hs.position.split(' ').map(v => v + 'm').join(' ');
          viewer.cameraOrbit = hs.orbit;
          this.onHotspotClick(hs, key, viewer.querySelector('[slot="' + hs.slot + '"]'));
        };
        for (const hs of data.hotspots) {
          const marker = document.createElement('button');
          marker.type = 'button';
          marker.slot = hs.slot;
          marker.dataset.position = hs.position;
          marker.dataset.normal = hs.normal;
          marker.dataset.visibilityAttribute = 'visible';
          marker.className = 'ar-hotspot-annotation';
          marker.classList.toggle('explored', !!window.TIQuest.gamification?.isExplored('ar', hs.id));
          marker.textContent = hs.num;
          marker.title = hs.title;
          marker.setAttribute('aria-label', hs.num + '. ' + hs.title);
          marker.onclick = e => { e.stopPropagation(); inspect(hs); };
          viewer.append(marker);
        }
        parts.onchange = () => {
          const hs = data.hotspots.find(h => h.id === parts.value);
          if (hs) inspect(hs); else reset();
        };
        markers.onchange = () => viewer.classList.toggle('ar-hide-markers', !markers.checked);
        area.querySelector('#ar-reset').onclick = reset;
        for (const button of area.querySelectorAll('[data-ar-zoom]')) {
          button.onclick = () => {
            const orbit = viewer.getCameraOrbit();
            const factor = Number(button.dataset.arZoom);
            viewer.cameraOrbit = orbit.theta + 'rad ' + orbit.phi + 'rad ' + orbit.radius * factor + 'm';
          };
        }
        viewer.addEventListener('error', fail);
        viewer.addEventListener('load', () => {
          if (!current) return;
          clearTimeout(watchdog);
          tools.disabled = false;
          notice.hidden = true;
          if (mobileAR) {
            arNote.textContent = viewer.canActivateAR
              ? 'Pulsa «Ver en mi espacio», permite la cámara y mueve el celular despacio sobre una mesa iluminada.'
              : 'Este navegador no ofrece RA. Prueba Safari en iPhone o Chrome en un Android compatible con ARCore.';
          }
        }, { once: true });
        viewer.src = src;
        mount.append(viewer);
      } catch (error) {
        console.warn('Inspección 3D', error);
        fail();
      }
    }


    /**
     * Maneja el clic sobre un hotspot de anotación
     */
    onHotspotClick(hs, modelKey, btnEl) {
      const card = document.getElementById('ar-hotspot-info-card');
      const badge = document.getElementById('ar-card-badge');
      const title = document.getElementById('ar-card-title');
      const desc = document.getElementById('ar-card-desc');
      const precaution = document.getElementById('ar-card-precaution');
      const ttsBtn = document.getElementById('ar-btn-tts');

      if (badge) badge.textContent = hs.num;
      if (title) title.textContent = hs.title;
      if (desc) desc.textContent = hs.info;
      if (precaution) precaution.textContent = hs.precaution;

      if (ttsBtn) {
        ttsBtn.onclick = () => {
          if (window.TIQuest && window.TIQuest.tts && typeof window.TIQuest.tts.speak === 'function') {
            window.TIQuest.tts.speak(`${hs.title}. ${hs.info} ${hs.precaution}`);
          }
        };
      }

      if (card) {
        card.classList.remove('hidden');
        if (!btnEl) card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }

      // Marcar explorado y otorgar XP
      const TQ = window.TIQuest;
      let wasExplored = false;
      if (TQ && TQ.gamification) {
        if (typeof TQ.gamification.isExplored === 'function') {
          wasExplored = TQ.gamification.isExplored('ar', hs.id);
        }
        if (typeof TQ.gamification.markExplored === 'function') {
          TQ.gamification.markExplored('ar', hs.id);
        }
        if (!wasExplored && typeof TQ.gamification.addXP === 'function') {
          TQ.gamification.addXP(15, `Exploración RA: ${hs.title}`);
        }
      }

      const marker = btnEl || document.querySelector('#ar-model-mount [slot="' + hs.slot + '"]');
      marker?.classList.add('explored');
      if (btnEl) this.render2DFallback(modelKey);

      if (TQ && TQ.audio) {
        TQ.audio.playEffect(!wasExplored ? 'xp' : 'click');
      }

      this.updateExploredCounter();
      this.checkAllExplored();
    }

    /**
     * Actualiza el indicador numérico de hotspots explorados
     */
    updateExploredCounter() {
      const counterEl = document.getElementById('ar-explored-counter');
      if (!counterEl) return;

      let exploredCount = 0;
      let total = 0;

      const TQ = window.TIQuest;
      Object.keys(this.modelsData).forEach((key) => {
        this.modelsData[key].hotspots.forEach((hs) => {
          total++;
          if (
            TQ &&
            TQ.gamification &&
            typeof TQ.gamification.isExplored === 'function' &&
            TQ.gamification.isExplored('ar', hs.id)
          ) {
            exploredCount++;
          }
        });
      });

      counterEl.textContent = `${exploredCount} / ${total}`;
    }

    /**
     * Verifica si se exploraron todos los 13 hotspots para otorgar la insignia
     */
    checkAllExplored() {
      const TQ = window.TIQuest;
      if (!TQ || !TQ.gamification) return;

      let allExplored = true;
      Object.keys(this.modelsData).forEach((key) => {
        this.modelsData[key].hotspots.forEach((hs) => {
          if (
            typeof TQ.gamification.isExplored === 'function' &&
            !TQ.gamification.isExplored('ar', hs.id)
          ) {
            allExplored = false;
          }
        });
      });

      if (allExplored && typeof TQ.gamification.awardBadge === 'function') {
        TQ.gamification.awardBadge('ar-architect');
      }
    }

  }

  // Instanciar en el espacio global de TIQuest
  window.TIQuest.ar = new ARModule();
})();
