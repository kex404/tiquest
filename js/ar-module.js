/**
 * TI QUEST - Módulo de Realidad Aumentada (AR)
 * Genera modelos 3D interactivos procedimentalmente con Three.js,
 * los exporta como GLB binario a Blob URLs y los renderiza en <model-viewer>
 * con soporte para anotaciones (hotspots), WebXR y gamificación.
 */

(function () {
  'use strict';

  window.TIQuest = window.TIQuest || {};

  class ARModule {
    constructor() {
      this.initialized = false;
      this.isGenerating = false;
      this.activeModel = 'model1';
      this.modelUrls = {}; // Almacena URLs Blob generadas para no repetir exportación
      this.modelsData = {
        model1: {
          id: 'model-1',
          name: 'Placa Base Equipada (Motherboard ATX)',
          subtitle: 'Arquitectura interna de un computador, sockets, ranuras de expansión y buses',
          cameraOrbit: '35deg 60deg 0.45m',
          fieldOfView: '30deg',
          hotspots: [
            {
              id: 'model-1-hotspot-1',
              slot: 'hotspot-1',
              num: 1,
              title: 'CPU y Disipador Térmico',
              position: '-0.05 0.045 -0.04',
              normal: '0 1 0',
              info: 'El procesador es el cerebro del computador. El disipador evacúa el calor generado mediante aletas de aluminio y ventilador. Precaución: Nunca enciendas un PC sin disipador o el CPU puede dañarse en segundos.',
              precaution: '¡Peligro térmico! Nunca retires el disipador con el equipo energizado.'
            },
            {
              id: 'model-1-hotspot-2',
              slot: 'hotspot-2',
              num: 2,
              title: 'Módulos de Memoria RAM DDR',
              position: '0.04 0.035 -0.04',
              normal: '0 1 0',
              info: 'La memoria RAM almacena datos e instrucciones temporales de alta velocidad para el procesador. Precaución: Toca una superficie metálica antes de manipular RAM para descargar estática (ESD).',
              precaution: 'Descarga estática previa requerida. Manipula los módulos únicamente por los bordes.'
            },
            {
              id: 'model-1-hotspot-3',
              slot: 'hotspot-3',
              num: 3,
              title: 'Ranura PCIe x16 (GPU)',
              position: '-0.01 0.015 0.03',
              normal: '0 1 0',
              info: 'Aquí se instala la tarjeta gráfica de alto rendimiento (GPU) o tarjetas de expansión de máxima velocidad. Precaución: Desbloquea siempre la pestaña de retención plástica antes de extraer la tarjeta.',
              precaution: 'Desbloquea la pestaña de retención plástica trasera antes de halar la tarjeta.'
            },
            {
              id: 'model-1-hotspot-4',
              slot: 'hotspot-4',
              num: 4,
              title: 'Batería CMOS (CR2032)',
              position: '0.10 0.012 0.06',
              normal: '0 1 0',
              info: 'Mantiene la hora del sistema y la configuración volátil del chip BIOS/UEFI cuando el PC está desenchufado. Si el PC pierde la hora al apagarse, esta pila necesita reemplazo. Tipo: CR2032 de 3V.',
              precaution: 'Usa una herramienta de plástico no conductora para extraer la pila sin rayar la placa.'
            },
            {
              id: 'model-1-hotspot-5',
              slot: 'hotspot-5',
              num: 5,
              title: 'Panel de Puertos Traseros I/O',
              position: '-0.08 0.025 -0.10',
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
          cameraOrbit: '40deg 65deg 0.40m',
          fieldOfView: '30deg',
          hotspots: [
            {
              id: 'model-2-hotspot-1',
              slot: 'hotspot-1',
              num: 1,
              title: 'Antenas MIMO Omnidireccionales',
              position: '-0.085 0.10 -0.07',
              normal: '0 1 0',
              info: 'Las antenas emiten señal WiFi en bandas de 2.4 GHz (mayor alcance y penetración de muros) y 5 GHz (mayor velocidad y menor latencia). Orientar verticalmente para mejor cobertura toroidal.',
              precaution: 'Evita colocar el router cerca de hornos microondas o teléfonos inalámbricos de 2.4 GHz.'
            },
            {
              id: 'model-2-hotspot-2',
              slot: 'hotspot-2',
              num: 2,
              title: 'Puerto WAN (Enlace a Internet)',
              position: '-0.05 0.00 -0.08',
              normal: '0 0 -1',
              info: 'Conecta al módem del proveedor de internet (ISP) o terminación de fibra óptica (ONT). Es la puerta de entrada a la red WAN. Se distingue por su color amarillo para evitar confusiones.',
              precaution: 'Nunca conectes un cable de la red interna (LAN) al puerto WAN salvo configuraciones especiales.'
            },
            {
              id: 'model-2-hotspot-3',
              slot: 'hotspot-3',
              num: 3,
              title: 'Puertos LAN Gigabit Ethernet',
              position: '0.02 0.00 -0.08',
              normal: '0 0 -1',
              info: '4 puertos Gigabit Ethernet (1000 Mbps) para conexión cableada de alta estabilidad. Mucho más fiable y seguro que WiFi para computadores de escritorio, consolas y servidores de red local.',
              precaution: 'Usa cable UTP Cat5e o Cat6 con conectores RJ45 sin patillas de traba rotas.'
            },
            {
              id: 'model-2-hotspot-4',
              slot: 'hotspot-4',
              num: 4,
              title: 'Panel Frontal de LEDs de Estado',
              position: '0.00 0.00 0.08',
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
          cameraOrbit: '45deg 70deg 0.50m',
          fieldOfView: '30deg',
          hotspots: [
            {
              id: 'model-3-hotspot-1',
              slot: 'hotspot-1',
              num: 1,
              title: 'Bahías de Discos Hot-Swap',
              position: '0.00 0.01 0.135',
              normal: '0 0 1',
              info: 'Bahías de intercambio en caliente (Hot-Swap) que permiten extraer y sustituir discos rígidos o SSDs dañados sin apagar el servidor. Operan con arreglos RAID para tolerancia total a fallos de almacenamiento.',
              precaution: 'Espera a que el LED de actividad se detenga antes de liberar la palanca de extracción.'
            },
            {
              id: 'model-3-hotspot-2',
              slot: 'hotspot-2',
              num: 2,
              title: 'LEDs de Diagnóstico y Telemetría',
              position: '0.075 0.03 0.135',
              normal: '0 0 1',
              info: 'Verde: operación nominal normal. Ámbar: advertencia térmica o disco degradado. Azul: botón identificador UID para localizar el equipo en racks repletos de servidores.',
              precaution: 'El LED de salud en ámbar requiere inspección inmediata en la consola iDRAC/iLO.'
            },
            {
              id: 'model-3-hotspot-3',
              slot: 'hotspot-3',
              num: 3,
              title: 'Fuentes de Alimentación Redundantes (PSU)',
              position: '-0.01 -0.03 -0.135',
              normal: '0 0 -1',
              info: 'Dos fuentes de alimentación idénticas conectadas a circuitos eléctricos independientes (UPS A y UPS B). Si una falla o se desconecta, la otra absorbe la carga instantáneamente sin interrupción (disponibilidad 24/7).',
              precaution: 'Verifica que la palanca verde de seguridad esté trabada antes de conectar la energía.'
            },
            {
              id: 'model-3-hotspot-4',
              slot: 'hotspot-4',
              num: 4,
              title: 'Sistema de Ventilación de Alto Flujo',
              position: '0.00 0.065 0.00',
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

      container.innerHTML = `
        <div class="ar-module-wrapper p-3 fade-in">
          <div class="encarta-card mb-3">
            <div class="encarta-card-header flex flex-center" style="justify-content: space-between; flex-wrap: wrap; gap: 10px;">
              <div>
                <h2 style="margin: 0; font-size: 1.5rem; color: #fff;">
                  <span style="color: #ffd700;">🕶️</span> Laboratorio 3D y Realidad Aumentada (RA)
                </h2>
                <small style="color: rgba(255,255,255,0.7);">
                  Modelos generados en tiempo real mediante Three.js y WebXR
                </small>
              </div>
              <div class="flex flex-center" style="gap: 15px;">
                <div style="background: rgba(0,0,0,0.3); padding: 6px 14px; border-radius: 20px; border: 1px solid rgba(255,215,0,0.3);">
                  <span style="color: #ffd700; font-weight: bold;">Explorados:</span>
                  <span id="ar-explored-counter" style="color: #fff; font-weight: bold; margin-left: 5px;">0 / 13</span>
                </div>
                <div style="background: rgba(0,255,100,0.15); padding: 6px 14px; border-radius: 20px; border: 1px solid rgba(0,255,100,0.3);">
                  <span style="color: #55ff99; font-weight: bold;">XP Total RA:</span>
                  <span style="color: #fff; font-weight: bold; margin-left: 5px;">+195 XP</span>
                </div>
              </div>
            </div>
            <div class="encarta-card-body">
              <p style="margin-top: 0; color: #d0d4e4;">
                Interactúa con los modelos tridimensionales: gira con el botón primario del ratón, haz zoom con la rueda y pulsa sobre los números flotantes para inspeccionar sus especificaciones técnicas y medidas de precaución. Si tu dispositivo dispone de cámara o visor WebXR, pulsa el botón <strong>"Ver en tu espacio (AR)"</strong> para proyectar la pieza sobre tu escritorio.
              </p>

              <!-- Selector de Modelos (Pestañas) -->
              <div class="ar-tabs flex" style="gap: 10px; margin-bottom: 20px; flex-wrap: wrap;">
                <button id="ar-tab-model1" class="btn btn-primary ar-tab-btn active" style="flex: 1; min-width: 200px;">
                  1. Placa Base Equipada
                </button>
                <button id="ar-tab-model2" class="btn btn-secondary ar-tab-btn" style="flex: 1; min-width: 200px;">
                  2. Router Inalámbrico
                </button>
                <button id="ar-tab-model3" class="btn btn-secondary ar-tab-btn" style="flex: 1; min-width: 200px;">
                  3. Gabinete Servidor Rack
                </button>
              </div>

              <!-- Contenedor del Visor 3D Activo -->
              <div id="ar-viewer-area" style="position: relative; min-height: 520px; border-radius: 12px; overflow: hidden; background: radial-gradient(circle at center, #232742 0%, #111322 100%); border: 1px solid rgba(255,255,255,0.15); box-shadow: inset 0 0 40px rgba(0,0,0,0.6);">
                <div id="ar-loading-spinner" class="flex flex-center" style="position: absolute; inset: 0; z-index: 10; background: rgba(17, 19, 34, 0.95); flex-direction: column; gap: 15px;">
                  <div class="pulse" style="font-size: 3rem;">⚡</div>
                  <h3 style="color: #ffd700; margin: 0;">Generando modelo 3D procedimental...</h3>
                  <p style="color: #a0a6c2; max-width: 400px; text-align: center; margin: 0; font-size: 0.9rem;">
                    Sintetizando geometrías, materiales PBR y exportando búfer GLB binario con Three.js.
                  </p>
                </div>

                <div id="ar-model-mount" style="width: 100%; height: 100%; min-height: 520px;"></div>
              </div>

              <!-- Tarjeta de Información del Hotspot Activo -->
              <div id="ar-hotspot-info-card" class="encarta-card mt-3 hidden" style="border-left: 4px solid #ffd700; background: rgba(20, 24, 45, 0.95);">
                <div class="encarta-card-body flex" style="justify-content: space-between; align-items: flex-start; gap: 20px; flex-wrap: wrap;">
                  <div style="flex: 1; min-width: 280px;">
                    <div class="flex" style="align-items: center; gap: 10px; margin-bottom: 8px;">
                      <span id="ar-card-badge" style="background: #ffd700; color: #111; font-weight: bold; border-radius: 50%; width: 28px; height: 28px; display: inline-flex; align-items: center; justify-content: center;">1</span>
                      <h4 id="ar-card-title" style="margin: 0; color: #fff; font-size: 1.25rem;">Título del Componente</h4>
                      <span style="background: rgba(0,255,100,0.2); color: #55ff99; font-size: 0.75rem; padding: 2px 8px; border-radius: 12px; border: 1px solid #55ff99;">
                        +15 XP
                      </span>
                    </div>
                    <p id="ar-card-desc" style="color: #d8ddf0; line-height: 1.5; margin-bottom: 10px;">
                      Descripción técnica del componente.
                    </p>
                    <div id="ar-card-precaution-box" style="background: rgba(255, 60, 60, 0.15); border: 1px solid rgba(255, 60, 60, 0.4); border-radius: 6px; padding: 8px 12px; color: #ff9999; font-size: 0.85rem;">
                      <strong>⚠️ Precaución Técnica:</strong> <span id="ar-card-precaution">Aviso de seguridad</span>
                    </div>
                  </div>
                  <div class="flex" style="flex-direction: column; gap: 8px; min-width: 150px;">
                    <button id="ar-btn-tts" class="btn btn-secondary flex flex-center" style="gap: 8px; font-size: 0.85rem; width: 100%;">
                      <span>🔊</span> Escuchar Explicación
                    </button>
                    <button id="ar-btn-close-card" class="btn btn-primary" style="font-size: 0.85rem; width: 100%;">
                      Cerrar Ficha
                    </button>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      `;

      this.injectStyles();
      this.bindTabEvents();
      this.updateExploredCounter();
      this.loadModel('model1');
      this.initialized = true;
    }

    /**
     * Inyecta estilos CSS específicos para los botones de hotspot dentro de model-viewer
     */
    injectStyles() {
      if (document.getElementById('ar-custom-styles')) return;
      const style = document.createElement('style');
      style.id = 'ar-custom-styles';
      style.textContent = `
        .ar-hotspot-annotation {
          background: rgba(255, 215, 0, 0.95);
          color: #111;
          border-radius: 50%;
          width: 32px;
          height: 32px;
          border: 2px solid #ffffff;
          box-shadow: 0 0 14px rgba(255, 215, 0, 0.9), 0 4px 8px rgba(0,0,0,0.6);
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 900;
          font-family: inherit;
          font-size: 14px;
          cursor: pointer;
          transition: transform 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275), background 0.2s;
          padding: 0;
          outline: none;
        }
        .ar-hotspot-annotation:hover {
          transform: scale(1.3);
          background: #ffffff;
          box-shadow: 0 0 20px #ffd700, 0 4px 12px rgba(0,0,0,0.8);
        }
        .ar-hotspot-annotation.explored {
          background: #00ffaa;
          color: #0b2218;
          border-color: #ffffff;
          box-shadow: 0 0 10px rgba(0, 255, 170, 0.7);
        }
        model-viewer::part(default-ar-button) {
          background-color: #ffd700;
          color: #111;
          border-radius: 8px;
          font-weight: bold;
          border: 2px solid #fff;
          bottom: 16px;
          right: 16px;
        }
      `;
      document.head.appendChild(style);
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
            this.loadModel(key);
            if (window.TIQuest && window.TIQuest.audio) {
              window.TIQuest.audio.playEffect('click');
            }
          });
        }
      });

      const closeBtn = document.getElementById('ar-btn-close-card');
      if (closeBtn) {
        closeBtn.addEventListener('click', () => {
          const card = document.getElementById('ar-hotspot-info-card');
          if (card) card.classList.add('hidden');
        });
      }
    }

    /**
     * Espera a que Three.js y GLTFExporter estén disponibles en el entorno
     */
    async waitForThreeLibraries(maxWaitMs = 12000) {
      const start = Date.now();
      while (Date.now() - start < maxWaitMs) {
        const hasThree = !!(window.THREE || (window.AFRAME && window.AFRAME.THREE));
        const T = window.THREE || (window.AFRAME && window.AFRAME.THREE);
        const hasExporter = !!(
          (T && T.GLTFExporter) ||
          window.GLTFExporter ||
          (window.AFRAME && window.AFRAME.THREE && window.AFRAME.THREE.GLTFExporter)
        );
        if (hasThree && hasExporter) {
          return true;
        }
        await new Promise((r) => setTimeout(r, 150));
      }
      return false;
    }

    /**
     * Carga y renderiza el modelo solicitado en el <model-viewer>
     */
    async loadModel(modelKey) {
      const mount = document.getElementById('ar-model-mount');
      const spinner = document.getElementById('ar-loading-spinner');
      const card = document.getElementById('ar-hotspot-info-card');
      if (card) card.classList.add('hidden');

      if (spinner) spinner.style.display = 'flex';

      const data = this.modelsData[modelKey];
      if (!data) return;

      try {
        let blobUrl = this.modelUrls[modelKey];

        if (!blobUrl) {
          const ready = await this.waitForThreeLibraries();
          if (!ready) {
            throw new Error('Three.js o GLTFExporter no están disponibles en la ventana global.');
          }

          const T = window.THREE || (window.AFRAME && window.AFRAME.THREE);
          let scene;
          if (modelKey === 'model1') {
            scene = this.buildMotherboardScene(T);
          } else if (modelKey === 'model2') {
            scene = this.buildRouterScene(T);
          } else {
            scene = this.buildServerRackScene(T);
          }

          blobUrl = await this.exportSceneToGlb(scene, T);
          this.modelUrls[modelKey] = blobUrl;
        }

        // Construir el elemento <model-viewer>
        if (mount) {
          mount.innerHTML = '';
          const mv = document.createElement('model-viewer');
          mv.id = data.id;
          mv.setAttribute('src', blobUrl);
          mv.setAttribute('alt', data.name);
          mv.setAttribute('camera-controls', '');
          mv.setAttribute('auto-rotate', '');
          mv.setAttribute('auto-rotate-delay', '1500');
          mv.setAttribute('rotation-per-second', '15deg');
          mv.setAttribute('shadow-intensity', '1.2');
          mv.setAttribute('shadow-softness', '0.8');
          mv.setAttribute('camera-orbit', data.cameraOrbit);
          mv.setAttribute('field-of-view', data.fieldOfView);
          mv.setAttribute('ar', '');
          mv.setAttribute('ar-modes', 'webxr scene-viewer quick-look');
          mv.style.width = '100%';
          mv.style.height = '520px';
          mv.style.display = 'block';

          // Anexar hotspots
          data.hotspots.forEach((hs) => {
            const btn = document.createElement('button');
            btn.setAttribute('slot', hs.slot);
            btn.setAttribute('data-position', hs.position);
            btn.setAttribute('data-normal', hs.normal);
            btn.className = 'ar-hotspot-annotation';

            // Verificar si ya fue explorado para estilizarlo
            const isExplored =
              window.TIQuest.gamification &&
              typeof window.TIQuest.gamification.isExplored === 'function' &&
              window.TIQuest.gamification.isExplored('ar', hs.id);

            if (isExplored) {
              btn.classList.add('explored');
            }

            btn.textContent = hs.num;
            btn.title = hs.title;

            btn.addEventListener('click', (e) => {
              e.stopPropagation();
              this.onHotspotClick(hs, modelKey, btn);
            });

            mv.appendChild(btn);
          });

          // Botón AR personalizado opcional o controles adicionales
          mount.appendChild(mv);
        }

        if (spinner) spinner.style.display = 'none';
      } catch (err) {
        console.error('Error al generar modelo 3D en Realidad Aumentada:', err);
        if (spinner) {
          spinner.innerHTML = `
            <div style="color: #ff6666; font-size: 2.5rem;">⚠️</div>
            <h3 style="color: #ff9999; margin: 0;">No se pudo procesar el modelo 3D</h3>
            <p style="color: #d0d0d0; max-width: 420px; text-align: center; font-size: 0.85rem;">
              Ocurrió un inconveniente al cargar el motor gráfico Three.js: ${err.message}
            </p>
            <button id="ar-btn-retry" class="btn btn-gold mt-2">Reintentar Carga</button>
          `;
          const retryBtn = document.getElementById('ar-btn-retry');
          if (retryBtn) {
            retryBtn.addEventListener('click', () => this.loadModel(modelKey));
          }
        }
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
        card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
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

      if (btnEl) {
        btnEl.classList.add('explored');
      }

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

    /**
     * Exporta una escena Three.js a ArrayBuffer en formato GLB binario
     */
    exportSceneToGlb(scene, THREE) {
      return new Promise((resolve, reject) => {
        const ExporterClass =
          (THREE && THREE.GLTFExporter) ||
          window.GLTFExporter ||
          (window.AFRAME && window.AFRAME.THREE && window.AFRAME.THREE.GLTFExporter);

        if (!ExporterClass) {
          reject(new Error('GLTFExporter no está disponible en el entorno'));
          return;
        }

        const exporter = new ExporterClass();
        exporter.parse(
          scene,
          (gltf) => {
            if (gltf instanceof ArrayBuffer) {
              const blob = new Blob([gltf], { type: 'model/gltf-binary' });
              const url = URL.createObjectURL(blob);
              resolve(url);
            } else {
              const output = JSON.stringify(gltf, null, 2);
              const blob = new Blob([output], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              resolve(url);
            }
          },
          (error) => {
            console.error('Error al exportar con GLTFExporter:', error);
            reject(error);
          },
          { binary: true }
        );
      });
    }

    // =========================================================================
    // CONSTRUCCIÓN PROCEDIMENTAL DE MODELOS 3D
    // =========================================================================

    /**
     * MODELO 1: Placa Base Equipada (Motherboard ATX)
     * Dimensiones aproximadas en metros: 0.30 x 0.01 x 0.20
     */
    buildMotherboardScene(THREE) {
      const scene = new THREE.Scene();

      // Iluminación integrada para el GLTF
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
      scene.add(ambientLight);

      const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
      dirLight.position.set(2, 4, 3);
      scene.add(dirLight);

      const backLight = new THREE.DirectionalLight(0x88aaff, 0.6);
      backLight.position.set(-2, 2, -3);
      scene.add(backLight);

      const group = new THREE.Group();

      // 1. PCB Principal (Verde oscuro texturado con rugosidad)
      const pcbGeo = new THREE.BoxGeometry(0.3, 0.008, 0.2);
      const pcbMat = new THREE.MeshStandardMaterial({
        color: 0x005511,
        roughness: 0.65,
        metalness: 0.15
      });
      const pcb = new THREE.Mesh(pcbGeo, pcbMat);
      pcb.position.set(0, 0, 0);
      group.add(pcb);

      // Pistas de cobre decorativas en el PCB
      const traceMat = new THREE.MeshStandardMaterial({
        color: 0xb58900,
        metalness: 0.7,
        roughness: 0.3
      });
      for (let i = 0; i < 6; i++) {
        const traceGeo = new THREE.BoxGeometry(0.002, 0.0005, 0.08 + (i % 3) * 0.02);
        const trace = new THREE.Mesh(traceGeo, traceMat);
        trace.position.set(-0.02 + i * 0.008, 0.0042, 0.02);
        group.add(trace);
      }

      // 2. CPU Socket (LGA)
      const socketGeo = new THREE.BoxGeometry(0.042, 0.003, 0.042);
      const socketMat = new THREE.MeshStandardMaterial({
        color: 0x888888,
        metalness: 0.8,
        roughness: 0.35
      });
      const socket = new THREE.Mesh(socketGeo, socketMat);
      socket.position.set(-0.05, 0.0055, -0.04);
      group.add(socket);

      // Palanca del Socket
      const leverGeo = new THREE.CylinderGeometry(0.001, 0.001, 0.046, 8);
      const leverMat = new THREE.MeshStandardMaterial({ color: 0xdddddd, metalness: 0.95 });
      const lever = new THREE.Mesh(leverGeo, leverMat);
      lever.rotation.z = Math.PI / 2;
      lever.position.set(-0.05, 0.006, -0.017);
      group.add(lever);

      // 3. Disipador Térmico del CPU con Aletas y Ventilador
      const heatsinkBaseGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.025, 24);
      const heatsinkMat = new THREE.MeshStandardMaterial({
        color: 0xcccccc,
        metalness: 0.9,
        roughness: 0.2
      });
      const heatsinkCore = new THREE.Mesh(heatsinkBaseGeo, heatsinkMat);
      heatsinkCore.position.set(-0.05, 0.02, -0.04);
      group.add(heatsinkCore);

      // Aletas circulares apiladas
      for (let f = 0; f < 6; f++) {
        const finGeo = new THREE.BoxGeometry(0.046, 0.0012, 0.046);
        const fin = new THREE.Mesh(finGeo, heatsinkMat);
        fin.position.set(-0.05, 0.01 + f * 0.004, -0.04);
        group.add(fin);
      }

      // Marco del ventilador superior
      const fanFrameGeo = new THREE.BoxGeometry(0.048, 0.005, 0.048);
      const fanFrameMat = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.5 });
      const fanFrame = new THREE.Mesh(fanFrameGeo, fanFrameMat);
      fanFrame.position.set(-0.05, 0.035, -0.04);
      group.add(fanFrame);

      const fanHubGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.004, 16);
      const fanHubMat = new THREE.MeshStandardMaterial({ color: 0x0077ff, metalness: 0.5 });
      const fanHub = new THREE.Mesh(fanHubGeo, fanHubMat);
      fanHub.position.set(-0.05, 0.037, -0.04);
      group.add(fanHub);

      // 4. Módulos de Memoria RAM (4 slots y memorias)
      const ramGreenMat = new THREE.MeshStandardMaterial({ color: 0x00aa22, roughness: 0.5 });
      const ramGoldMat = new THREE.MeshStandardMaterial({
        color: 0xffd700,
        metalness: 0.95,
        roughness: 0.1
      });
      const ramChipMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.4 });
      const ramSlotMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.8 });

      for (let r = 0; r < 4; r++) {
        const xPos = 0.025 + r * 0.011;

        // Base del zócalo DIMM
        const slotGeo = new THREE.BoxGeometry(0.006, 0.004, 0.082);
        const slot = new THREE.Mesh(slotGeo, ramSlotMat);
        slot.position.set(xPos, 0.0055, -0.04);
        group.add(slot);

        // Módulo PCB de RAM
        const stickGeo = new THREE.BoxGeometry(0.0022, 0.024, 0.078);
        const stick = new THREE.Mesh(stickGeo, ramGreenMat);
        stick.position.set(xPos, 0.019, -0.04);
        group.add(stick);

        // Contactos dorados inferiores
        const contactGeo = new THREE.BoxGeometry(0.0024, 0.003, 0.076);
        const contact = new THREE.Mesh(contactGeo, ramGoldMat);
        contact.position.set(xPos, 0.008, -0.04);
        group.add(contact);

        // Chips BGA sobre el módulo
        for (let c = 0; c < 4; c++) {
          const chipGeo = new THREE.BoxGeometry(0.003, 0.006, 0.01);
          const chip = new THREE.Mesh(chipGeo, ramChipMat);
          chip.position.set(xPos + 0.0003, 0.02, -0.065 + c * 0.017);
          group.add(chip);
        }
      }

      // 5. Ranuras PCIe (1 azul x16, 1 negra x1, 1 negra x16)
      // PCIe x16 Principal (Azul)
      const pcie16Geo = new THREE.BoxGeometry(0.12, 0.008, 0.008);
      const pcieBlueMat = new THREE.MeshStandardMaterial({ color: 0x0044ff, roughness: 0.4 });
      const pcie1 = new THREE.Mesh(pcie16Geo, pcieBlueMat);
      pcie1.position.set(-0.01, 0.008, 0.03);
      group.add(pcie1);

      // Pestaña de retención trasera PCIe
      const latchGeo = new THREE.BoxGeometry(0.008, 0.01, 0.01);
      const latch = new THREE.Mesh(latchGeo, pcieBlueMat);
      latch.position.set(0.054, 0.009, 0.03);
      group.add(latch);

      // PCIe x1 (Negro)
      const pcie1Geo = new THREE.BoxGeometry(0.03, 0.008, 0.008);
      const pcieBlackMat = new THREE.MeshStandardMaterial({ color: 0x181818, roughness: 0.6 });
      const pcieX1 = new THREE.Mesh(pcie1Geo, pcieBlackMat);
      pcieX1.position.set(-0.055, 0.008, 0.052);
      group.add(pcieX1);

      // PCIe x16 Secundario (Negro)
      const pcie2 = new THREE.Mesh(pcie16Geo, pcieBlackMat);
      pcie2.position.set(-0.01, 0.008, 0.075);
      group.add(pcie2);

      // 6. Disipador del Chipset (PCH)
      const chipsetGeo = new THREE.BoxGeometry(0.032, 0.012, 0.032);
      const chipsetMat = new THREE.MeshStandardMaterial({
        color: 0x333339,
        metalness: 0.8,
        roughness: 0.25
      });
      const chipset = new THREE.Mesh(chipsetGeo, chipsetMat);
      chipset.position.set(0.055, 0.01, 0.035);
      group.add(chipset);

      // 7. Batería CMOS (CR2032)
      const socketCmosGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.003, 20);
      const socketCmos = new THREE.Mesh(socketCmosGeo, pcieBlackMat);
      socketCmos.position.set(0.1, 0.0055, 0.06);
      group.add(socketCmos);

      const cmosGeo = new THREE.CylinderGeometry(0.01, 0.01, 0.003, 24);
      const cmosMat = new THREE.MeshStandardMaterial({
        color: 0xdddddd,
        metalness: 0.95,
        roughness: 0.1
      });
      const cmos = new THREE.Mesh(cmosGeo, cmosMat);
      cmos.position.set(0.1, 0.008, 0.06);
      group.add(cmos);

      // 8. Panel de Puertos Traseros I/O (Borde Superior/Trasero)
      const ioShieldGeo = new THREE.BoxGeometry(0.13, 0.024, 0.018);
      const ioShieldMat = new THREE.MeshStandardMaterial({
        color: 0xaaaaaa,
        metalness: 0.9,
        roughness: 0.2
      });
      const ioShield = new THREE.Mesh(ioShieldGeo, ioShieldMat);
      ioShield.position.set(-0.075, 0.016, -0.091);
      group.add(ioShield);

      // Puertos USB (Azules)
      const usbMat = new THREE.MeshStandardMaterial({ color: 0x0066ff });
      for (let u = 0; u < 2; u++) {
        const usbGeo = new THREE.BoxGeometry(0.014, 0.012, 0.004);
        const usb = new THREE.Mesh(usbGeo, usbMat);
        usb.position.set(-0.115 + u * 0.018, 0.016, -0.101);
        group.add(usb);
      }

      // Puerto Ethernet RJ45 (Amarillo)
      const ethGeo = new THREE.BoxGeometry(0.016, 0.014, 0.004);
      const ethMat = new THREE.MeshStandardMaterial({ color: 0xffcc00 });
      const eth = new THREE.Mesh(ethGeo, ethMat);
      eth.position.set(-0.075, 0.016, -0.101);
      group.add(eth);

      // Conectores de Audio (Verde, Rosa, Azul)
      const audioColors = [0x00cc44, 0xff3388, 0x3388ff];
      audioColors.forEach((col, idx) => {
        const jackGeo = new THREE.CylinderGeometry(0.003, 0.003, 0.004, 12);
        const jackMat = new THREE.MeshStandardMaterial({ color: col });
        const jack = new THREE.Mesh(jackGeo, jackMat);
        jack.rotation.x = Math.PI / 2;
        jack.position.set(-0.045 + idx * 0.009, 0.016, -0.101);
        group.add(jack);
      });

      // 9. Disipadores VRM cerca del CPU
      const vrm1Geo = new THREE.BoxGeometry(0.065, 0.018, 0.014);
      const vrmMat = new THREE.MeshStandardMaterial({
        color: 0x44444c,
        metalness: 0.85,
        roughness: 0.25
      });
      const vrm1 = new THREE.Mesh(vrm1Geo, vrmMat);
      vrm1.position.set(-0.05, 0.013, -0.073);
      group.add(vrm1);

      const vrm2Geo = new THREE.BoxGeometry(0.014, 0.018, 0.045);
      const vrm2 = new THREE.Mesh(vrm2Geo, vrmMat);
      vrm2.position.set(-0.09, 0.013, -0.04);
      group.add(vrm2);

      // 10. Conectores SATA y ATX 24-Pin en el borde derecho
      const sataMat = new THREE.MeshStandardMaterial({ color: 0x111111 });
      for (let s = 0; s < 3; s++) {
        const sataGeo = new THREE.BoxGeometry(0.01, 0.008, 0.012);
        const sata = new THREE.Mesh(sataGeo, sataMat);
        sata.position.set(0.14, 0.008, 0.01 + s * 0.016);
        group.add(sata);
      }

      const atxGeo = new THREE.BoxGeometry(0.008, 0.012, 0.038);
      const atxMat = new THREE.MeshStandardMaterial({ color: 0xf0f0e0, roughness: 0.5 });
      const atx = new THREE.Mesh(atxGeo, atxMat);
      atx.position.set(0.14, 0.01, -0.04);
      group.add(atx);

      scene.add(group);
      return scene;
    }

    /**
     * MODELO 2: Router Inalámbrico Empresarial
     * Dimensiones aproximadas en metros: 0.20 x 0.03 x 0.15
     */
    buildRouterScene(THREE) {
      const scene = new THREE.Scene();

      // Luces
      const ambLight = new THREE.AmbientLight(0xffffff, 0.9);
      scene.add(ambLight);

      const sun = new THREE.DirectionalLight(0xffffff, 1.2);
      sun.position.set(3, 5, 4);
      scene.add(sun);

      const rimLight = new THREE.DirectionalLight(0x4488ff, 0.5);
      rimLight.position.set(-3, 2, -4);
      scene.add(rimLight);

      const group = new THREE.Group();

      // 1. Chasis Principal (Blanco mate ergonómico)
      const bodyGeo = new THREE.BoxGeometry(0.2, 0.026, 0.14);
      const bodyMat = new THREE.MeshStandardMaterial({
        color: 0xf5f5f7,
        roughness: 0.35,
        metalness: 0.05
      });
      const body = new THREE.Mesh(bodyGeo, bodyMat);
      body.position.set(0, 0, 0);
      group.add(body);

      // Moldura biselada superior
      const topPlateGeo = new THREE.BoxGeometry(0.185, 0.004, 0.125);
      const topPlateMat = new THREE.MeshStandardMaterial({
        color: 0xe8e8ec,
        roughness: 0.4
      });
      const topPlate = new THREE.Mesh(topPlateGeo, topPlateMat);
      topPlate.position.set(0, 0.014, 0);
      group.add(topPlate);

      // Emblema / Insignia de Marca
      const badgeGeo = new THREE.BoxGeometry(0.045, 0.0015, 0.016);
      const badgeMat = new THREE.MeshStandardMaterial({
        color: 0x0066cc,
        metalness: 0.7,
        roughness: 0.3
      });
      const badge = new THREE.Mesh(badgeGeo, badgeMat);
      badge.position.set(0, 0.0165, 0.015);
      group.add(badge);

      // 2. 4 Antenas Orientables (En esquinas y borde posterior)
      const antennaMat = new THREE.MeshStandardMaterial({
        color: 0x28282c,
        roughness: 0.5,
        metalness: 0.2
      });
      const antennaJointMat = new THREE.MeshStandardMaterial({
        color: 0x111111,
        metalness: 0.6
      });

      const antennaConfigs = [
        { x: -0.085, z: -0.065, rotZ: 0.15, rotX: -0.1 },
        { x: -0.03, z: -0.07, rotZ: 0.05, rotX: -0.15 },
        { x: 0.03, z: -0.07, rotZ: -0.05, rotX: -0.15 },
        { x: 0.085, z: -0.065, rotZ: -0.15, rotX: -0.1 }
      ];

      antennaConfigs.forEach((cfg) => {
        // Articulación esférica de la antena
        const jointGeo = new THREE.SphereGeometry(0.005, 12, 12);
        const joint = new THREE.Mesh(jointGeo, antennaJointMat);
        joint.position.set(cfg.x, 0.012, cfg.z);
        group.add(joint);

        // Vástago de la antena
        const mastGeo = new THREE.CylinderGeometry(0.0025, 0.0018, 0.1, 16);
        const mast = new THREE.Mesh(mastGeo, antennaMat);
        mast.position.set(cfg.x, 0.06, cfg.z);
        mast.rotation.z = cfg.rotZ;
        mast.rotation.x = cfg.rotX;
        group.add(mast);
      });

      // 3. Panel Frontal con LEDs
      const frontPanelGeo = new THREE.BoxGeometry(0.19, 0.018, 0.002);
      const frontPanelMat = new THREE.MeshStandardMaterial({ color: 0x222226, roughness: 0.3 });
      const frontPanel = new THREE.Mesh(frontPanelGeo, frontPanelMat);
      frontPanel.position.set(0, 0, 0.071);
      group.add(frontPanel);

      // LEDs indicadores
      const ledConfigs = [
        { x: -0.06, color: 0x00ff44, emissive: 0x00ff44 }, // Power
        { x: -0.03, color: 0x00ff44, emissive: 0x00ff44 }, // Internet
        { x: 0.0, color: 0x00aaff, emissive: 0x00aaff }, // WiFi 2.4G
        { x: 0.03, color: 0x00aaff, emissive: 0x00aaff }, // WiFi 5G
        { x: 0.06, color: 0xff8800, emissive: 0xff8800 } // LAN
      ];

      ledConfigs.forEach((led) => {
        const ledGeo = new THREE.SphereGeometry(0.002, 10, 10);
        const ledMat = new THREE.MeshStandardMaterial({
          color: led.color,
          emissive: led.emissive,
          emissiveIntensity: 0.8
        });
        const ledMesh = new THREE.Mesh(ledGeo, ledMat);
        ledMesh.position.set(led.x, 0, 0.0725);
        group.add(ledMesh);
      });

      // 4. Puertos Traseros (WAN Amarillo + 4 LAN Azules)
      // Puerto WAN
      const wanGeo = new THREE.BoxGeometry(0.015, 0.01, 0.004);
      const wanMat = new THREE.MeshStandardMaterial({ color: 0xffcc00, roughness: 0.5 });
      const wanPort = new THREE.Mesh(wanGeo, wanMat);
      wanPort.position.set(-0.05, 0, -0.072);
      group.add(wanPort);

      // 4 Puertos LAN
      const lanMat = new THREE.MeshStandardMaterial({ color: 0x3366ff, roughness: 0.5 });
      for (let l = 0; l < 4; l++) {
        const lanGeo = new THREE.BoxGeometry(0.014, 0.01, 0.004);
        const lanPort = new THREE.Mesh(lanGeo, lanMat);
        lanPort.position.set(-0.015 + l * 0.022, 0, -0.072);
        group.add(lanPort);
      }

      // Conector de Alimentación DC y Botón de encendido
      const dcGeo = new THREE.CylinderGeometry(0.0035, 0.0035, 0.004, 12);
      const dcMat = new THREE.MeshStandardMaterial({ color: 0x111111 });
      const dc = new THREE.Mesh(dcGeo, dcMat);
      dc.rotation.x = Math.PI / 2;
      dc.position.set(-0.08, 0, -0.072);
      group.add(dc);

      // 5. Rejillas de Ventilación Laterales
      const ventMat = new THREE.MeshStandardMaterial({ color: 0x222222 });
      for (let v = 0; v < 8; v++) {
        const ventGeo = new THREE.BoxGeometry(0.001, 0.0015, 0.01);

        const leftVent = new THREE.Mesh(ventGeo, ventMat);
        leftVent.position.set(-0.1008, -0.005 + (v % 2) * 0.006, -0.035 + v * 0.01);
        group.add(leftVent);

        const rightVent = new THREE.Mesh(ventGeo, ventMat);
        rightVent.position.set(0.1008, -0.005 + (v % 2) * 0.006, -0.035 + v * 0.01);
        group.add(rightVent);
      }

      scene.add(group);
      return scene;
    }

    /**
     * MODELO 3: Gabinete de Servidor Rack 2U
     * Dimensiones aproximadas en metros: 0.22 x 0.12 x 0.26
     */
    buildServerRackScene(THREE) {
      const scene = new THREE.Scene();

      // Iluminación
      const ambLight = new THREE.AmbientLight(0xffffff, 0.85);
      scene.add(ambLight);

      const keyLight = new THREE.DirectionalLight(0xffffff, 1.2);
      keyLight.position.set(3, 4, 3);
      scene.add(keyLight);

      const fillLight = new THREE.DirectionalLight(0x7799ff, 0.6);
      fillLight.position.set(-3, 2, -3);
      scene.add(fillLight);

      const group = new THREE.Group();

      // 1. Chasis Metálico Principal (Acero industrial oscuro)
      const chassisGeo = new THREE.BoxGeometry(0.2, 0.11, 0.25);
      const chassisMat = new THREE.MeshStandardMaterial({
        color: 0x3d3e42,
        roughness: 0.45,
        metalness: 0.65
      });
      const chassis = new THREE.Mesh(chassisGeo, chassisMat);
      chassis.position.set(0, 0, 0);
      group.add(chassis);

      // Orejas de Montaje en Rack (Rack Ears) en ambos lados frontales
      const earMat = new THREE.MeshStandardMaterial({
        color: 0x2a2a2d,
        metalness: 0.8,
        roughness: 0.3
      });
      const earGeo = new THREE.BoxGeometry(0.015, 0.11, 0.006);

      const leftEar = new THREE.Mesh(earGeo, earMat);
      leftEar.position.set(-0.107, 0, 0.125);
      group.add(leftEar);

      const rightEar = new THREE.Mesh(earGeo, earMat);
      rightEar.position.set(0.107, 0, 0.125);
      group.add(rightEar);

      // Orificios para tornillos en las orejas
      const screwMat = new THREE.MeshStandardMaterial({ color: 0x111111, metalness: 0.9 });
      for (let s = 0; s < 3; s++) {
        const sGeo = new THREE.CylinderGeometry(0.0018, 0.0018, 0.007, 8);
        sGeo.rotateX(Math.PI / 2);

        const sLeft = new THREE.Mesh(sGeo, screwMat);
        sLeft.position.set(-0.108, -0.035 + s * 0.035, 0.126);
        group.add(sLeft);

        const sRight = new THREE.Mesh(sGeo, screwMat);
        sRight.position.set(0.108, -0.035 + s * 0.035, 0.126);
        group.add(sRight);
      }

      // 2. Panel Frontal con 4 Bahías Hot-Swap para Discos
      const frontMat = new THREE.MeshStandardMaterial({ color: 0x25262a, roughness: 0.6 });
      const caddyMat = new THREE.MeshStandardMaterial({
        color: 0x5a5c63,
        metalness: 0.5,
        roughness: 0.3
      });
      const handleMat = new THREE.MeshStandardMaterial({
        color: 0xd0d2d8,
        metalness: 0.85,
        roughness: 0.2
      });
      const latchRedMat = new THREE.MeshStandardMaterial({ color: 0xee4422 });

      for (let b = 0; b < 4; b++) {
        const yPos = 0.033 - b * 0.022;

        // Cuerpo de la bahía
        const caddyGeo = new THREE.BoxGeometry(0.13, 0.018, 0.006);
        const caddy = new THREE.Mesh(caddyGeo, caddyMat);
        caddy.position.set(-0.015, yPos, 0.127);
        group.add(caddy);

        // Manilla de extracción
        const handleGeo = new THREE.BoxGeometry(0.08, 0.004, 0.006);
        const handle = new THREE.Mesh(handleGeo, handleMat);
        handle.position.set(-0.015, yPos, 0.131);
        group.add(handle);

        // Botón rojo de desbloqueo
        const latchGeo = new THREE.BoxGeometry(0.006, 0.006, 0.003);
        const latch = new THREE.Mesh(latchGeo, latchRedMat);
        latch.position.set(0.038, yPos, 0.131);
        group.add(latch);

        // LED de actividad de disco (Verde)
        const ledGeo = new THREE.SphereGeometry(0.0012, 8, 8);
        const diskLedMat = new THREE.MeshStandardMaterial({
          color: 0x00ff66,
          emissive: 0x00ff66,
          emissiveIntensity: 0.8
        });
        const diskLed = new THREE.Mesh(ledGeo, diskLedMat);
        diskLed.position.set(-0.068, yPos, 0.131);
        group.add(diskLed);
      }

      // Panel lateral de diagnóstico (a la derecha de los discos)
      const panelSideGeo = new THREE.BoxGeometry(0.035, 0.09, 0.006);
      const panelSide = new THREE.Mesh(panelSideGeo, frontMat);
      panelSide.position.set(0.075, 0, 0.127);
      group.add(panelSide);

      // Botón de encendido principal
      const pwrGeo = new THREE.CylinderGeometry(0.004, 0.004, 0.004, 16);
      pwrGeo.rotateX(Math.PI / 2);
      const pwrMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        metalness: 0.9,
        roughness: 0.1
      });
      const pwr = new THREE.Mesh(pwrGeo, pwrMat);
      pwr.position.set(0.075, 0.03, 0.131);
      group.add(pwr);

      // LEDs frontales de diagnóstico (Verde y Ámbar)
      const ledFront1Geo = new THREE.SphereGeometry(0.0018, 8, 8);
      const ledFront1Mat = new THREE.MeshStandardMaterial({
        color: 0x00ff00,
        emissive: 0x00ff00,
        emissiveIntensity: 0.8
      });
      const ledHealth = new THREE.Mesh(ledFront1Geo, ledFront1Mat);
      ledHealth.position.set(0.07, 0.015, 0.131);
      group.add(ledHealth);

      const ledFront2Mat = new THREE.MeshStandardMaterial({
        color: 0xffaa00,
        emissive: 0xffaa00,
        emissiveIntensity: 0.8
      });
      const ledAlert = new THREE.Mesh(ledFront1Geo, ledFront2Mat);
      ledAlert.position.set(0.08, 0.015, 0.131);
      group.add(ledAlert);

      // Puerto USB frontal para consola de diagnóstico
      const fUsbGeo = new THREE.BoxGeometry(0.01, 0.006, 0.003);
      const fUsbMat = new THREE.MeshStandardMaterial({ color: 0x0066ff });
      const fUsb = new THREE.Mesh(fUsbGeo, fUsbMat);
      fUsb.position.set(0.075, -0.015, 0.131);
      group.add(fUsb);

      // 3. Panel Trasero: Fuentes Redundantes Duales (PSU) y Ventiladores
      const psuMat = new THREE.MeshStandardMaterial({
        color: 0x1f1f22,
        roughness: 0.5,
        metalness: 0.4
      });
      const psuHandleMat = new THREE.MeshStandardMaterial({ color: 0x00cc44 }); // Palanca de liberación verde

      [-0.05, 0.03].forEach((xPsu) => {
        // Bloque de la PSU
        const psuGeo = new THREE.BoxGeometry(0.065, 0.038, 0.03);
        const psu = new THREE.Mesh(psuGeo, psuMat);
        psu.position.set(xPsu, -0.03, -0.126);
        group.add(psu);

        // Asa / palanca de extracción verde
        const psuHandleGeo = new THREE.BoxGeometry(0.024, 0.008, 0.005);
        const psuHandle = new THREE.Mesh(psuHandleGeo, psuHandleMat);
        psuHandle.position.set(xPsu, -0.03, -0.142);
        group.add(psuHandle);

        // Toma de corriente AC hembra
        const inletGeo = new THREE.BoxGeometry(0.016, 0.012, 0.004);
        const inletMat = new THREE.MeshStandardMaterial({ color: 0x111111 });
        const inlet = new THREE.Mesh(inletGeo, inletMat);
        inlet.position.set(xPsu - 0.015, -0.03, -0.142);
        group.add(inlet);
      });

      // Ventiladores traseros de escape
      const fanGrillMat = new THREE.MeshStandardMaterial({ color: 0x222222, metalness: 0.7 });
      [-0.04, 0.03].forEach((xFan) => {
        const fanGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.006, 16);
        fanGeo.rotateX(Math.PI / 2);
        const fan = new THREE.Mesh(fanGeo, fanGrillMat);
        fan.position.set(xFan, 0.025, -0.126);
        group.add(fan);
      });

      // 4. Rejillas de Ventilación Superior y Lateral
      const ventLineMat = new THREE.MeshStandardMaterial({ color: 0x28282b });
      for (let v = 0; v < 12; v++) {
        const vGeo = new THREE.BoxGeometry(0.12, 0.001, 0.004);
        const vent = new THREE.Mesh(vGeo, ventLineMat);
        vent.position.set(0, 0.0555, -0.06 + v * 0.012);
        group.add(vent);
      }

      scene.add(group);
      return scene;
    }
  }

  // Instanciar en el espacio global de TIQuest
  window.TIQuest.ar = new ARModule();
})();
