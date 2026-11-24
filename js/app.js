/**
 * TI QUEST - Controlador Principal de la Aplicación (app.js)
 * Inicializa los módulos de la enciclopedia, gestiona la navegación entre secciones (SPA),
 * controla la búsqueda global indexada, administra perfiles y modales, maneja eventos de gamificación,
 * atajos de teclado y renderiza la tabla de clasificación (Leaderboard).
 */

(function () {
  'use strict';

  window.TIQuest = window.TIQuest || {};

  // Índice de Búsqueda Global (34 registros con títulos, secciones y palabras clave)
  const searchIndex = [
    { title: 'ENIAC - Primera Computadora', section: 'section-module1', keywords: 'eniac computadora historia 1945 valvulas tubos' },
    { title: 'Procesador (CPU)', section: 'section-module1', keywords: 'cpu procesador hardware silicio reloj ghz microprocesador' },
    { title: 'Memoria RAM', section: 'section-module1', keywords: 'ram memoria hardware ddr ddr4 ddr5 temporal volatil' },
    { title: 'Placa Base (Motherboard)', section: 'section-module1', keywords: 'placa base motherboard hardware pcb socket pcie chipset' },
    { title: 'Windows 95', section: 'section-gallery', keywords: 'windows 95 sistema operativo microsoft menu inicio retro' },
    { title: 'Windows XP', section: 'section-gallery', keywords: 'windows xp sistema operativo bliss luna estabilidad' },
    { title: 'Linux Ubuntu', section: 'section-gallery', keywords: 'linux ubuntu sistema operativo opensource software libre kernel' },
    { title: 'macOS', section: 'section-gallery', keywords: 'macos apple sistema operativo macintosh unix darwin aqua' },
    { title: 'Router y Redes', section: 'section-module2', keywords: 'router redes internet wifi lan wan routing enrutador' },
    { title: 'Ciberseguridad y Phishing', section: 'section-module2', keywords: 'phishing ciberseguridad seguridad suplantacion estafa correo' },
    { title: 'Completa el SO por su Imagen', section: 'section-arcade', keywords: 'minijuego juego sistema operativo imagen arcade trivia' },
    { title: 'Melodía Binaria', section: 'section-arcade', keywords: 'minijuego melodia sonido audio binario sintetizador simon' },
    { title: 'Une Hardware y Función', section: 'section-arcade', keywords: 'minijuego une hardware componentes ensamblaje memoria' },
    { title: 'Une Redes e Internet', section: 'section-arcade', keywords: 'minijuego une redes internet ip router switch dns tcp' },
    { title: 'Autocompletado Rápido', section: 'section-arcade', keywords: 'minijuego autocompletado comandos terminal consola mecanografia' },
    { title: 'Viajero del Tiempo', section: 'section-arcade', keywords: 'minijuego historia tiempo generaciones valvulas microchips' },
    { title: 'Cazador de Phishing', section: 'section-arcade', keywords: 'minijuego phishing cazador correo seguridad trampa' },
    { title: 'Forjador de Contraseñas', section: 'section-arcade', keywords: 'minijuego contraseñas seguridad fuerza bruta hash entropy' },
    { title: 'Ensambla el PC', section: 'section-arcade', keywords: 'minijuego ensambla pc hardware armado piezas gabinete' },
    { title: 'Sonidos del Pasado', section: 'section-arcade', keywords: 'minijuego sonidos audio hardware modem dialup disquete hdd' },
    { title: 'Quest: Hardware y SO', section: 'section-quests-hub', keywords: 'quest hardware sistemas operativos mision desafio aventura' },
    { title: 'Quest: Redes y Ciberseguridad', section: 'section-quests-hub', keywords: 'quest redes ciberseguridad desafio defensa hacking firewall' },
    { title: 'Realidad Aumentada 3D', section: 'section-ar', keywords: 'realidad aumentada 3d modelos webxr placa router servidor' },
    { title: 'Data Center VR 360°', section: 'section-vr', keywords: 'realidad virtual 360 data center sala servidores racks aframe' },
    { title: 'Tabla de Clasificación', section: 'section-ranked', keywords: 'ranking tabla clasificacion puntos podio xp nivel maestros' },
    { title: 'Cápsulas de Video', section: 'section-capsules', keywords: 'video capsulas educativo microlearning multimedia lecciones' },
    { title: 'SSD NVMe M.2', section: 'section-module1', keywords: 'ssd nvme almacenamiento disco solido pcie nand flash' },
    { title: 'Firewall', section: 'section-module2', keywords: 'firewall seguridad red perimetral paquetes puertos filtrado' },
    { title: 'Switch de Red', section: 'section-module2', keywords: 'switch red lan conmutador capa2 tramas mac vlan' },
    { title: 'Fibra Óptica', section: 'section-module2', keywords: 'fibra optica red fotones velocidad backbone monomodo' },
    { title: 'Contraseñas Seguras', section: 'section-module2', keywords: 'contraseñas seguridad longitud mayusculas caracteres 2fa mfa' },
    { title: 'Malware y Ransomware', section: 'section-module2', keywords: 'malware ransomware virus seguridad rescate cifrado troyano' },
    { title: 'Android', section: 'section-gallery', keywords: 'android movil sistema operativo google linux smartphone touch' },
    { title: 'iOS', section: 'section-gallery', keywords: 'ios apple movil sistema operativo iphone ipad mobile' }
  ];

  /**
   * Controlador de Navegación SPA
   */
  class NavigationController {
    constructor() {
      this.history = ['section-home'];
      this.historyIndex = 0;
      this.onEnterCallbacks = {};
      this.initialized = {};
    }

    /**
     * Navega a una sección por su ID
     */
    navigateTo(sectionId) {
      if (!sectionId) return;

      // Ocultar todas las secciones
      document.querySelectorAll('.section-view').forEach((s) => {
        s.classList.remove('active');
        s.style.display = 'none';
      });

      // Mostrar la sección objetivo
      const target = document.getElementById(sectionId);
      if (target) {
        target.classList.add('active');
        target.style.display = 'block';
        window.scrollTo({ top: 0, behavior: 'smooth' });

        // Inicialización perezosa (Lazy initialization)
        if (!this.initialized[sectionId]) {
          this.initializeSection(sectionId);
          this.initialized[sectionId] = true;
        }

        // Ejecutar callbacks registrados para esta sección
        if (this.onEnterCallbacks[sectionId]) {
          this.onEnterCallbacks[sectionId].forEach((cb) => {
            try {
              cb();
            } catch (e) {
              console.error(`Error en callback onEnter para ${sectionId}:`, e);
            }
          });
        }

        // Gestionar historial de navegación
        if (this.history[this.historyIndex] !== sectionId) {
          this.history = this.history.slice(0, this.historyIndex + 1);
          this.history.push(sectionId);
          this.historyIndex = this.history.length - 1;
        }
      } else {
        console.warn(`Sección objetivo no encontrada en el DOM: ${sectionId}`);
      }

      // Reproducir sonido de interfaz
      if (window.TIQuest.audio && typeof window.TIQuest.audio.playEffect === 'function') {
        window.TIQuest.audio.playEffect('click');
      }

      // Actualizar estado visual de menús y barras de navegación
      this.updateNavActiveStates(sectionId);
    }

    /**
     * Renderiza o inicializa el contenido de la sección en su primera visita
     */
    initializeSection(sectionId) {
      const TQ = window.TIQuest;
      switch (sectionId) {
        case 'section-module1':
          if (TQ.modules && typeof TQ.modules.renderModule1 === 'function') {
            TQ.modules.renderModule1();
          }
          break;
        case 'section-module2':
          if (TQ.modules && typeof TQ.modules.renderModule2 === 'function') {
            TQ.modules.renderModule2();
          }
          break;
        case 'section-gallery':
          if (TQ.modules && typeof TQ.modules.renderGallery === 'function') {
            TQ.modules.renderGallery();
          }
          break;
        case 'section-arcade':
          if (TQ.minigames && typeof TQ.minigames.renderArcadeHub === 'function') {
            TQ.minigames.renderArcadeHub();
          }
          break;
        case 'section-quests-hub':
          if (TQ.quests && typeof TQ.quests.renderQuestsHub === 'function') {
            TQ.quests.renderQuestsHub();
          }
          break;
        case 'section-ar':
          if (TQ.ar && typeof TQ.ar.render === 'function') {
            TQ.ar.render();
          }
          break;
        case 'section-vr':
          if (TQ.vr && typeof TQ.vr.render === 'function') {
            TQ.vr.render();
          }
          break;
        case 'section-ranked':
          this.renderLeaderboard();
          break;
        case 'section-capsules':
          if (TQ.capsules && typeof TQ.capsules.render === 'function') {
            TQ.capsules.render();
          }
          break;
        default:
          break;
      }
    }

    /**
     * Retrocede a la página anterior en el historial
     */
    goBack() {
      if (this.historyIndex > 0) {
        this.historyIndex--;
        const prevSection = this.history[this.historyIndex];
        this.navigateToSectionDirect(prevSection);
      }
    }

    /**
     * Avanza a la página siguiente en el historial
     */
    goForward() {
      if (this.historyIndex < this.history.length - 1) {
        this.historyIndex++;
        const nextSection = this.history[this.historyIndex];
        this.navigateToSectionDirect(nextSection);
      }
    }

    /**
     * Transición interna sin duplicar historial
     */
    navigateToSectionDirect(sectionId) {
      document.querySelectorAll('.section-view').forEach((s) => {
        s.classList.remove('active');
        s.style.display = 'none';
      });

      const target = document.getElementById(sectionId);
      if (target) {
        target.classList.add('active');
        target.style.display = 'block';
        window.scrollTo({ top: 0, behavior: 'smooth' });

        if (!this.initialized[sectionId]) {
          this.initializeSection(sectionId);
          this.initialized[sectionId] = true;
        }

        if (this.onEnterCallbacks[sectionId]) {
          this.onEnterCallbacks[sectionId].forEach((cb) => cb());
        }
      }

      if (window.TIQuest.audio && typeof window.TIQuest.audio.playEffect === 'function') {
        window.TIQuest.audio.playEffect('click');
      }

      this.updateNavActiveStates(sectionId);
    }

    /**
     * Registra un callback a ejecutar cada vez que se ingrese a una sección
     */
    onEnter(sectionId, callback) {
      if (!this.onEnterCallbacks[sectionId]) {
        this.onEnterCallbacks[sectionId] = [];
      }
      this.onEnterCallbacks[sectionId].push(callback);
    }

    /**
     * Sincroniza clases 'active' en enlaces de navegación
     */
    updateNavActiveStates(sectionId) {
      document.querySelectorAll('#nav-menu a, #nav-menu button, .nav-btn, .nav-link, [data-section]').forEach((el) => {
        if (el.getAttribute('data-section') === sectionId) {
          el.classList.add('active');
        } else {
          el.classList.remove('active');
        }
      });
    }

    /**
     * Renderiza la Tabla de Clasificación (Leaderboard) con Podio de 3 niveles y tabla detallada
     */
    renderLeaderboard() {
      const container = document.getElementById('section-ranked');
      if (!container) return;

      const TQ = window.TIQuest;
      let rawData = [];
      if (TQ.gamification && typeof TQ.gamification.getLeaderboard === 'function') {
        rawData = TQ.gamification.getLeaderboard() || [];
      }

      // Si el leaderboard está vacío, proveer competidores icónicos de la informática
      if (!rawData || rawData.length === 0) {
        rawData = [
          { name: 'Ada Lovelace', xp: 2450, rank: 'Archimaga Binaria', level: 12, badges: 8, quests: 4, avatar: '👩‍💻' },
          { name: 'Alan Turing', xp: 2180, rank: 'Cripto Pionero', level: 11, badges: 7, quests: 4, avatar: '🧠' },
          { name: 'Grace Hopper', xp: 1950, rank: 'Arquitecta de Compiladores', level: 10, badges: 6, quests: 3, avatar: '🎖️' },
          { name: 'Linus Torvalds', xp: 1720, rank: 'Señor del Kernel', level: 9, badges: 6, quests: 3, avatar: '🐧' },
          { name: 'Margaret Hamilton', xp: 1540, rank: 'Directora de Misión', level: 8, badges: 5, quests: 2, avatar: '🚀' },
          { name: 'Claude Shannon', xp: 1350, rank: 'Teórico de la Información', level: 7, badges: 4, quests: 2, avatar: '⚡' },
          { name: 'Dennis Ritchie', xp: 1180, rank: 'Forjador de C & UNIX', level: 6, badges: 4, quests: 2, avatar: '⌨️' }
        ];
      }

      // Integrar al usuario activo si existe
      let activeProfile = null;
      if (TQ.gamification && typeof TQ.gamification.getProfile === 'function') {
        activeProfile = TQ.gamification.getProfile();
      }

      if (activeProfile) {
        const existingIdx = rawData.findIndex((u) => u.name.toLowerCase() === activeProfile.name.toLowerCase());
        const userEntry = {
          name: activeProfile.name,
          xp: activeProfile.xp || 0,
          rank: activeProfile.rankTitle || 'Novato Digital',
          level: activeProfile.level || 1,
          badges: (activeProfile.badges && activeProfile.badges.length) || 0,
          quests: (activeProfile.completedQuests && activeProfile.completedQuests.length) || 0,
          avatar: activeProfile.avatar || '💻',
          isUser: true
        };

        if (existingIdx >= 0) {
          rawData[existingIdx] = userEntry;
        } else {
          rawData.push(userEntry);
        }
      }

      // Ordenar descendentemente por XP
      rawData.sort((a, b) => b.xp - a.xp);

      const top1 = rawData[0] || { name: 'Por definir', xp: 0, avatar: '👑', rank: 'N/A' };
      const top2 = rawData[1] || { name: 'Por definir', xp: 0, avatar: '🥈', rank: 'N/A' };
      const top3 = rawData[2] || { name: 'Por definir', xp: 0, avatar: '🥉', rank: 'N/A' };

      container.innerHTML = `
        <div class="ranked-wrapper p-3 fade-in">
          <div class="encarta-card mb-3">
            <div class="encarta-card-header flex flex-center" style="justify-content: space-between; flex-wrap: wrap; gap: 10px;">
              <div>
                <h2 style="margin: 0; font-size: 1.5rem; color: #fff;">
                  <span style="color: #ffd700;">🏆</span> Salón de la Fama y Clasificación Global
                </h2>
                <small style="color: rgba(255,255,255,0.7);">
                  Compite con leyendas de la informática y sube de rango completando módulos, quests y minijuegos
                </small>
              </div>
              <div>
                <button id="btn-refresh-ranked" class="btn btn-gold flex flex-center" style="gap: 8px;">
                  <span>🔄</span> Actualizar Tabla
                </button>
              </div>
            </div>

            <div class="encarta-card-body">
              <!-- Podio de los 3 Mejores -->
              <div class="leaderboard-podium flex flex-center mb-4" style="align-items: flex-end; gap: 15px; margin-top: 30px; min-height: 280px;">
                <!-- #2 Plata -->
                <div class="podium-col flex" style="flex-direction: column; align-items: center; width: 140px;">
                  <div style="font-size: 2.2rem; margin-bottom: 5px;">${top2.avatar || '🥈'}</div>
                  <div style="font-weight: bold; color: #fff; font-size: 0.95rem; text-align: center;">${top2.name}</div>
                  <div style="color: #c0c0c0; font-size: 0.85rem; font-weight: bold;">${top2.xp} XP</div>
                  <div style="background: linear-gradient(180deg, #b0b4c0 0%, #686d7c 100%); width: 100%; height: 130px; border-radius: 8px 8px 0 0; display: flex; flex-direction: column; align-items: center; justify-content: center; box-shadow: 0 4px 15px rgba(0,0,0,0.5);">
                    <span style="font-size: 2rem; font-weight: 900; color: #fff;">2</span>
                    <span style="font-size: 0.8rem; color: rgba(255,255,255,0.9); font-weight: bold;">PLATA</span>
                  </div>
                </div>

                <!-- #1 Oro (Centro, más alto) -->
                <div class="podium-col flex" style="flex-direction: column; align-items: center; width: 160px;">
                  <div class="pulse" style="font-size: 1.8rem; margin-bottom: -5px;">👑</div>
                  <div style="font-size: 2.6rem; margin-bottom: 5px;">${top1.avatar || '🥇'}</div>
                  <div style="font-weight: bold; color: #ffd700; font-size: 1.05rem; text-align: center;">${top1.name}</div>
                  <div style="color: #ffe680; font-size: 0.9rem; font-weight: 900;">${top1.xp} XP</div>
                  <div style="background: linear-gradient(180deg, #ffd700 0%, #b8860b 100%); width: 100%; height: 180px; border-radius: 10px 10px 0 0; display: flex; flex-direction: column; align-items: center; justify-content: center; box-shadow: 0 6px 25px rgba(255,215,0,0.4); border: 2px solid #fff;">
                    <span style="font-size: 2.8rem; font-weight: 900; color: #111;">1</span>
                    <span style="font-size: 0.9rem; color: #222; font-weight: 900;">CAMPEÓN</span>
                  </div>
                </div>

                <!-- #3 Bronce -->
                <div class="podium-col flex" style="flex-direction: column; align-items: center; width: 140px;">
                  <div style="font-size: 2.2rem; margin-bottom: 5px;">${top3.avatar || '🥉'}</div>
                  <div style="font-weight: bold; color: #fff; font-size: 0.95rem; text-align: center;">${top3.name}</div>
                  <div style="color: #cd7f32; font-size: 0.85rem; font-weight: bold;">${top3.xp} XP</div>
                  <div style="background: linear-gradient(180deg, #cd7f32 0%, #8b4513 100%); width: 100%; height: 95px; border-radius: 8px 8px 0 0; display: flex; flex-direction: column; align-items: center; justify-content: center; box-shadow: 0 4px 15px rgba(0,0,0,0.5);">
                    <span style="font-size: 1.8rem; font-weight: 900; color: #fff;">3</span>
                    <span style="font-size: 0.8rem; color: rgba(255,255,255,0.9); font-weight: bold;">BRONCE</span>
                  </div>
                </div>
              </div>

              <!-- Tabla Completa de Posiciones -->
              <div style="overflow-x: auto; background: rgba(15, 18, 33, 0.7); border-radius: 10px; border: 1px solid rgba(255,255,255,0.1);">
                <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 0.9rem;">
                  <thead>
                    <tr style="background: rgba(255,255,255,0.06); border-bottom: 2px solid rgba(255,255,255,0.1); color: #ffd700;">
                      <th style="padding: 12px 15px; width: 80px;">Puesto</th>
                      <th style="padding: 12px 15px;">Nombre de Usuario</th>
                      <th style="padding: 12px 15px;">Rango / Título</th>
                      <th style="padding: 12px 15px; text-align: right;">Experiencia (XP)</th>
                      <th style="padding: 12px 15px; text-align: center;">Insignias</th>
                      <th style="padding: 12px 15px; text-align: center;">Quests</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${rawData
                      .map((row, idx) => {
                        const isCurrent = row.isUser || (activeProfile && row.name.toLowerCase() === activeProfile.name.toLowerCase());
                        const rowStyle = isCurrent
                          ? 'background: rgba(255, 215, 0, 0.15); border-left: 4px solid #ffd700; font-weight: bold;'
                          : 'border-bottom: 1px solid rgba(255,255,255,0.05);';
                        const medal =
                          idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;

                        return `
                        <tr style="${rowStyle}">
                          <td style="padding: 12px 15px; font-weight: 900; font-size: 1.05rem;">
                            ${medal}
                          </td>
                          <td style="padding: 12px 15px;">
                            <div class="flex" style="align-items: center; gap: 10px;">
                              <span style="font-size: 1.3rem;">${row.avatar || '💻'}</span>
                              <span style="color: ${isCurrent ? '#ffd700' : '#fff'};">${row.name}</span>
                              ${isCurrent ? '<span style="background: #ffd700; color: #111; font-size: 0.7rem; padding: 2px 6px; border-radius: 4px; font-weight: 900;">TÚ</span>' : ''}
                            </div>
                          </td>
                          <td style="padding: 12px 15px; color: #a4b2d6;">
                            ${row.rank || 'Explorador TI'} (Nvl. ${row.level || 1})
                          </td>
                          <td style="padding: 12px 15px; text-align: right; color: #55ff99; font-weight: bold; font-family: monospace; font-size: 1rem;">
                            ${row.xp.toLocaleString()} XP
                          </td>
                          <td style="padding: 12px 15px; text-align: center; color: #ffd700;">
                            ${row.badges || 0} 🎖️
                          </td>
                          <td style="padding: 12px 15px; text-align: center; color: #00e5ff;">
                            ${row.quests || 0} 📜
                          </td>
                        </tr>
                      `;
                      })
                      .join('')}
                  </tbody>
                </table>
              </div>

            </div>
          </div>
        </div>
      `;

      const refreshBtn = document.getElementById('btn-refresh-ranked');
      if (refreshBtn) {
        refreshBtn.addEventListener('click', () => {
          this.renderLeaderboard();
          if (TQ.audio) TQ.audio.playEffect('click');
        });
      }
    }
  }

  // Instanciar NavigationController
  window.TIQuest.nav = new NavigationController();

  // =========================================================================
  // BÚSQUEDA GLOBAL INDEXADA
  // =========================================================================

  function setupSearch() {
    const input = document.getElementById('search-input');
    if (!input) return;

    let resultsDropdown = document.getElementById('search-results');
    if (!resultsDropdown) {
      resultsDropdown = document.createElement('div');
      resultsDropdown.id = 'search-results';
      resultsDropdown.className = 'search-results-dropdown hidden';
      input.parentNode.style.position = 'relative';
      input.parentNode.appendChild(resultsDropdown);
    }

    const normalize = (str) =>
      str
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');

    const executeSearch = () => {
      const query = input.value.trim();
      const normQuery = normalize(query);

      if (normQuery.length < 2) {
        resultsDropdown.innerHTML = '';
        resultsDropdown.classList.add('hidden');
        return;
      }

      const matches = searchIndex
        .filter((item) => {
          const normTitle = normalize(item.title);
          const normKeys = normalize(item.keywords);
          return normTitle.includes(normQuery) || normKeys.includes(normQuery);
        })
        .slice(0, 8);

      if (matches.length === 0) {
        resultsDropdown.innerHTML = `
          <div style="padding: 12px 15px; color: #8892b0; font-size: 0.85rem; text-align: center;">
            No se encontraron coincidencias para "${escapeHtml(query)}"
          </div>
        `;
        resultsDropdown.classList.remove('hidden');
        return;
      }

      resultsDropdown.innerHTML = matches
        .map((m) => {
          const highlightedTitle = highlightMatch(m.title, query);
          return `
          <div class="search-result-item" data-section="${m.section}" style="padding: 10px 15px; border-bottom: 1px solid rgba(255,255,255,0.08); cursor: pointer; display: flex; justify-content: space-between; align-items: center; transition: background 0.2s;">
            <div>
              <div style="color: #fff; font-size: 0.9rem; font-weight: 500;">${highlightedTitle}</div>
              <small style="color: #8892b0; font-size: 0.75rem;">${m.keywords.split(' ').slice(0, 4).join(', ')}</small>
            </div>
            <span style="color: #ffd700; font-size: 0.75rem; background: rgba(255,215,0,0.1); padding: 2px 6px; border-radius: 4px;">
              Ir ➔
            </span>
          </div>
        `;
        })
        .join('');

      resultsDropdown.classList.remove('hidden');

      resultsDropdown.querySelectorAll('.search-result-item').forEach((item) => {
        item.addEventListener('mouseenter', () => (item.style.background = 'rgba(255, 215, 0, 0.15)'));
        item.addEventListener('mouseleave', () => (item.style.background = 'transparent'));
        item.addEventListener('click', () => {
          const sectionId = item.getAttribute('data-section');
          window.TIQuest.nav.navigateTo(sectionId);
          resultsDropdown.classList.add('hidden');
          input.value = '';
        });
      });
    };

    input.addEventListener('input', executeSearch);
    input.addEventListener('focus', executeSearch);

    // Cerrar al hacer clic fuera
    document.addEventListener('click', (e) => {
      if (!input.contains(e.target) && !resultsDropdown.contains(e.target)) {
        resultsDropdown.classList.add('hidden');
      }
    });
  }

  function highlightMatch(text, query) {
    if (!query) return escapeHtml(text);
    const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    return escapeHtml(text).replace(regex, '<mark style="background: #ffd700; color: #111; padding: 0 2px; border-radius: 2px;">$1</mark>');
  }

  function escapeHtml(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // =========================================================================
  // GESTIÓN DEL MODAL DE PERFIL DE USUARIO
  // =========================================================================

  function showProfileModal() {
    let modal = document.getElementById('modal-profile');
    if (!modal) {
      modal = createProfileModalDOM();
    }
    modal.classList.remove('hidden');
    renderProfileModalContent();
  }

  function hideProfileModal() {
    const modal = document.getElementById('modal-profile');
    if (modal) modal.classList.add('hidden');
  }

  function createProfileModalDOM() {
    const overlay = document.createElement('div');
    overlay.id = 'modal-profile';
    overlay.className = 'modal-overlay hidden flex flex-center';
    overlay.style.cssText =
      'position: fixed; inset: 0; background: rgba(8, 10, 20, 0.88); z-index: 9999; backdrop-filter: blur(8px);';

    overlay.innerHTML = `
      <div class="modal-content encarta-card" style="width: 90%; max-width: 480px; border: 2px solid #ffd700; box-shadow: 0 10px 40px rgba(0,0,0,0.9);">
        <div class="encarta-card-header flex flex-center" style="justify-content: space-between;">
          <h3 style="margin: 0; color: #ffd700; font-size: 1.25rem;">👤 Perfil de Estudiante TI</h3>
          <button id="btn-close-profile-modal" style="background: none; border: none; color: #fff; font-size: 1.5rem; cursor: pointer;">✕</button>
        </div>
        <div class="encarta-card-body" id="profile-modal-body">
          <!-- Renderizado dinámicamente -->
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    const closeBtn = overlay.querySelector('#btn-close-profile-modal');
    if (closeBtn) closeBtn.addEventListener('click', hideProfileModal);

    return overlay;
  }

  function renderProfileModalContent() {
    const body = document.getElementById('profile-modal-body');
    if (!body) return;

    const TQ = window.TIQuest;
    let profiles = [];
    if (TQ.gamification && typeof TQ.gamification.getProfileNames === 'function') {
      profiles = TQ.gamification.getProfileNames() || [];
    }

    const currentProfile = TQ.gamification && typeof TQ.gamification.getProfile === 'function' ? TQ.gamification.getProfile() : null;

    body.innerHTML = `
      <div style="margin-bottom: 20px;">
        <label style="display: block; color: #a4b2d6; font-size: 0.85rem; margin-bottom: 6px;">Crear Nuevo Perfil:</label>
        <div class="flex" style="gap: 10px;">
          <input type="text" id="input-new-profile-name" placeholder="Tu nombre o alias..." style="flex: 1; padding: 10px 12px; border-radius: 6px; border: 1px solid #444a66; background: #141728; color: #fff; outline: none; font-size: 0.9rem;" maxlength="20" />
          <button id="btn-create-profile" class="btn btn-gold" style="white-space: nowrap;">Crear</button>
        </div>
        <div style="margin-top: 10px;">
          <span style="font-size: 0.8rem; color: #a4b2d6;">Elige tu avatar:</span>
          <div class="flex" id="avatar-selector" style="gap: 8px; margin-top: 5px; flex-wrap: wrap;">
            ${['💻', '🤖', '🚀', '⚡', '🛡️', '🌐', '🧠', '🎮']
              .map(
                (av, i) =>
                  `<button type="button" class="avatar-option-btn ${i === 0 ? 'selected' : ''}" data-avatar="${av}" style="font-size: 1.3rem; background: ${i === 0 ? '#ffd700' : 'rgba(255,255,255,0.1)'}; border: 1px solid rgba(255,255,255,0.2); border-radius: 6px; padding: 4px 8px; cursor: pointer;">${av}</button>`
              )
              .join('')}
          </div>
        </div>
      </div>

      <hr style="border: 0; border-top: 1px solid rgba(255,255,255,0.1); margin: 15px 0;" />

      <div>
        <label style="display: block; color: #a4b2d6; font-size: 0.85rem; margin-bottom: 8px;">Perfiles Existentes en este Dispositivo:</label>
        ${
          profiles.length === 0
            ? '<p style="color: #6c7693; font-size: 0.85rem; font-style: italic;">No hay perfiles guardados. ¡Crea el primero arriba!</p>'
            : `<div class="flex" style="flex-direction: column; gap: 8px; max-height: 180px; overflow-y: auto;">
              ${profiles
                .map((name) => {
                  const isActive = currentProfile && currentProfile.name === name;
                  return `
                  <div class="flex flex-center" style="justify-content: space-between; padding: 8px 12px; border-radius: 6px; background: ${isActive ? 'rgba(255,215,0,0.15)' : 'rgba(255,255,255,0.05)'}; border: 1px solid ${isActive ? '#ffd700' : 'transparent'};">
                    <span style="color: #fff; font-weight: ${isActive ? 'bold' : 'normal'};">
                      ${isActive ? '⭐ ' : ''}${escapeHtml(name)}
                    </span>
                    <button class="btn btn-secondary btn-select-profile" data-name="${escapeHtml(name)}" style="font-size: 0.8rem; padding: 4px 10px;">
                      ${isActive ? 'Activo' : 'Cargar'}
                    </button>
                  </div>
                `;
                })
                .join('')}
            </div>`
        }
      </div>
    `;

    // Selección de avatar
    let selectedAvatar = '💻';
    body.querySelectorAll('.avatar-option-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        body.querySelectorAll('.avatar-option-btn').forEach((b) => (b.style.background = 'rgba(255,255,255,0.1)'));
        btn.style.background = '#ffd700';
        selectedAvatar = btn.getAttribute('data-avatar');
      });
    });

    // Crear perfil
    const createBtn = body.querySelector('#btn-create-profile');
    const nameInput = body.querySelector('#input-new-profile-name');
    if (createBtn && nameInput) {
      const handleCreate = () => {
        const name = nameInput.value.trim();
        if (!name) return;

        if (TQ.gamification && typeof TQ.gamification.createProfile === 'function') {
          TQ.gamification.createProfile(name, selectedAvatar);
        } else if (TQ.gamification && typeof TQ.gamification.loadProfile === 'function') {
          TQ.gamification.loadProfile(name);
        }

        if (TQ.gamification && typeof TQ.gamification.updateHeaderUI === 'function') {
          TQ.gamification.updateHeaderUI();
        }

        hideProfileModal();
        showToastNotification(`¡Bienvenido a bordo, ${name}!`);
      };

      createBtn.addEventListener('click', handleCreate);
      nameInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') handleCreate();
      });
    }

    // Cargar perfil existente
    body.querySelectorAll('.btn-select-profile').forEach((btn) => {
      btn.addEventListener('click', () => {
        const name = btn.getAttribute('data-name');
        if (TQ.gamification && typeof TQ.gamification.loadProfile === 'function') {
          TQ.gamification.loadProfile(name);
        }
        if (TQ.gamification && typeof TQ.gamification.updateHeaderUI === 'function') {
          TQ.gamification.updateHeaderUI();
        }
        hideProfileModal();
        showToastNotification(`Perfil cargado: ${name}`);
      });
    });
  }

  // =========================================================================
  // SISTEMA DE NOTIFICACIONES VISUALES (+XP, SUBIDA DE RANGO, INSIGNIAS)
  // =========================================================================

  /**
   * Muestra una burbuja flotante verde con el XP ganado
   */
  function showFloatingXP(amount, reason) {
    const bubble = document.createElement('div');
    bubble.className = 'floating-xp-bubble fade-in';
    bubble.style.cssText =
      'position: fixed; top: 80px; right: 25px; z-index: 10000; background: linear-gradient(135deg, #00e676 0%, #00b0ff 100%); color: #002e12; font-weight: 900; font-size: 1.25rem; padding: 10px 20px; border-radius: 30px; box-shadow: 0 4px 20px rgba(0, 230, 118, 0.6); pointer-events: none; transition: transform 1.2s ease-out, opacity 1.2s ease-out; display: flex; flex-direction: column; align-items: center; border: 2px solid #ffffff;';

    bubble.innerHTML = `
      <div>+${amount} XP</div>
      ${reason ? `<span style="font-size: 0.75rem; color: #003816; font-weight: bold; margin-top: 2px;">${escapeHtml(reason)}</span>` : ''}
    `;

    document.body.appendChild(bubble);

    requestAnimationFrame(() => {
      bubble.style.transform = 'translateY(-40px)';
      bubble.style.opacity = '0';
    });

    setTimeout(() => {
      if (bubble.parentNode) bubble.parentNode.removeChild(bubble);
    }, 1250);
  }

  /**
   * Muestra un modal de felicitación por subida de rango
   */
  function showRankUpModal(rankData) {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay modal-gold flex flex-center fade-in';
    overlay.style.cssText =
      'position: fixed; inset: 0; background: rgba(5, 7, 16, 0.92); z-index: 10001; backdrop-filter: blur(10px);';

    overlay.innerHTML = `
      <div class="modal-content encarta-card pulse" style="max-width: 440px; text-align: center; border: 3px solid #ffd700; box-shadow: 0 0 50px rgba(255,215,0,0.6); padding: 30px 20px;">
        <div style="font-size: 4rem; margin-bottom: 10px;">🌟</div>
        <h2 style="color: #ffd700; margin: 0 0 10px 0; font-size: 1.8rem; text-transform: uppercase;">¡SUBIDA DE RANGO!</h2>
        <h3 style="color: #fff; margin: 0 0 15px 0;">${escapeHtml(rankData.rank || rankData.title || 'Maestro Tecnológico')}</h3>
        <p style="color: #cbd5e1; font-size: 0.95rem; margin-bottom: 25px;">
          Tu dedicación y dominio sobre la arquitectura de computadores y redes te han otorgado un nuevo estatus en la academia.
        </p>
        <button id="btn-rankup-continue" class="btn btn-gold" style="font-size: 1rem; padding: 10px 30px; font-weight: bold;">
          ¡Continuar Misión!
        </button>
      </div>
    `;

    document.body.appendChild(overlay);

    const btn = overlay.querySelector('#btn-rankup-continue');
    if (btn) {
      btn.addEventListener('click', () => {
        if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      });
    }

    if (window.TIQuest.audio && typeof window.TIQuest.audio.playEffect === 'function') {
      window.TIQuest.audio.playEffect('fanfare');
    }
  }

  /**
   * Muestra modal cuando se desbloquea una insignia
   */
  function showBadgeEarnedModal(badgeData) {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay flex flex-center fade-in';
    overlay.style.cssText =
      'position: fixed; inset: 0; background: rgba(5, 7, 16, 0.9); z-index: 10001; backdrop-filter: blur(8px);';

    const icon = badgeData.icon || '🏅';
    const name = badgeData.name || badgeData.title || 'Insignia Desbloqueada';
    const desc = badgeData.description || 'Has completado un hito notable en TI Quest.';

    overlay.innerHTML = `
      <div class="modal-content encarta-card" style="max-width: 420px; text-align: center; border: 2px solid #00e5ff; box-shadow: 0 0 40px rgba(0,229,255,0.4); padding: 25px 20px;">
        <div style="font-size: 3.5rem; margin-bottom: 8px;">${icon}</div>
        <h2 style="color: #00e5ff; margin: 0 0 8px 0; font-size: 1.5rem;">¡Nueva Insignia Obtenida!</h2>
        <h3 style="color: #fff; margin: 0 0 12px 0;">${escapeHtml(name)}</h3>
        <p style="color: #d1d5db; font-size: 0.9rem; margin-bottom: 20px; line-height: 1.4;">
          ${escapeHtml(desc)}
        </p>
        <button id="btn-badge-continue" class="btn btn-primary" style="padding: 8px 24px;">
          Reclamar Insignia
        </button>
      </div>
    `;

    document.body.appendChild(overlay);

    const btn = overlay.querySelector('#btn-badge-continue');
    if (btn) {
      btn.addEventListener('click', () => {
        if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      });
    }

    if (window.TIQuest.audio && typeof window.TIQuest.audio.playEffect === 'function') {
      window.TIQuest.audio.playEffect('badge');
    }
  }

  /**
   * Notificación tostada (Toast) inferior
   */
  function showToastNotification(message) {
    const toast = document.createElement('div');
    toast.className = 'toast-notification fade-in';
    toast.style.cssText =
      'position: fixed; bottom: 25px; right: 25px; z-index: 9999; background: #1a1e36; border: 1px solid #ffd700; color: #fff; padding: 12px 20px; border-radius: 8px; box-shadow: 0 6px 20px rgba(0,0,0,0.6); font-size: 0.9rem; display: flex; align-items: center; gap: 10px; transition: opacity 0.5s;';

    toast.innerHTML = `<span>✨</span> <span>${escapeHtml(message)}</span>`;
    document.body.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      setTimeout(() => {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 500);
    }, 3200);
  }

  // =========================================================================
  // CONFIGURACIÓN DE EVENTOS GLOBALES Y CONTROLES DEL HEADER
  // =========================================================================

  function setupEventListeners() {
    // Escucha de eventos de Gamificación
    window.addEventListener('tiquest:xp-added', (e) => {
      const data = e.detail || {};
      showFloatingXP(data.amount || 15, data.reason || '');
      if (window.TIQuest.gamification && typeof window.TIQuest.gamification.updateHeaderUI === 'function') {
        window.TIQuest.gamification.updateHeaderUI();
      }
    });

    window.addEventListener('tiquest:rank-up', (e) => {
      showRankUpModal(e.detail || {});
    });

    window.addEventListener('tiquest:badge-earned', (e) => {
      showBadgeEarnedModal(e.detail || {});
    });

    window.addEventListener('tiquest:achievement', (e) => {
      const detail = e.detail || {};
      showToastNotification(detail.message || detail.title || 'Logro alcanzado');
    });

    // Botones del encabezado (Header)
    const btnHome = document.getElementById('btn-home');
    if (btnHome) {
      btnHome.addEventListener('click', () => window.TIQuest.nav.navigateTo('section-home'));
    }

    const btnBack = document.getElementById('btn-back');
    if (btnBack) {
      btnBack.addEventListener('click', () => window.TIQuest.nav.goBack());
    }

    const btnForward = document.getElementById('btn-forward');
    if (btnForward) {
      btnForward.addEventListener('click', () => window.TIQuest.nav.goForward());
    }

    const btnTop = document.getElementById('btn-top');
    if (btnTop) {
      btnTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    }

    const btnChangeUser = document.getElementById('btn-change-user');
    if (btnChangeUser) {
      btnChangeUser.addEventListener('click', showProfileModal);
    }

    // Botón de alternancia de audio general
    const btnAudio = document.getElementById('btn-audio');
    if (btnAudio) {
      let isAudioActive = true;
      btnAudio.addEventListener('click', () => {
        isAudioActive = !isAudioActive;
        btnAudio.classList.toggle('muted', !isAudioActive);
        btnAudio.title = isAudioActive ? 'Silenciar Audio' : 'Activar Audio';
        btnAudio.innerHTML = isAudioActive ? '🔊' : '🔇';

        if (window.TIQuest.audio && typeof window.TIQuest.audio.setMuted === 'function') {
          window.TIQuest.audio.setMuted(!isAudioActive);
        }
        showToastNotification(isAudioActive ? 'Audio del sistema activado' : 'Audio silenciado');
      });
    }

    // Carga de sonidos personalizados por usuario
    const audioUpload = document.getElementById('audio-upload');
    if (audioUpload) {
      audioUpload.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
          const arrayBuffer = event.target.result;
          const soundId = audioUpload.getAttribute('data-sound-id') || 'custom_sound';
          if (window.TIQuest.audio && typeof window.TIQuest.audio.loadCustomSound === 'function') {
            window.TIQuest.audio.loadCustomSound(soundId, arrayBuffer);
            showToastNotification(`Efecto de sonido "${file.name}" cargado exitosamente.`);
          }
        };
        reader.readAsArrayBuffer(file);
      });
    }

    // Delegación de clics para tarjetas del Dashboard (.dash-card)
    document.addEventListener('click', (e) => {
      const dashCard = e.target.closest('.dash-card[data-section]');
      if (dashCard) {
        const targetSection = dashCard.getAttribute('data-section');
        if (targetSection) {
          window.TIQuest.nav.navigateTo(targetSection);
        }
        return;
      }

      // Tarjetas de inicio de minijuegos con data-game
      const gameCard = e.target.closest('[data-game]');
      if (gameCard) {
        const gameId = gameCard.getAttribute('data-game');
        if (gameId && window.TIQuest.minigames && typeof window.TIQuest.minigames.startMinigame === 'function') {
          window.TIQuest.minigames.startMinigame(gameId);
          window.TIQuest.nav.navigateTo('section-minigame');
        }
      }
    });

    // Atajos de teclado globales
    window.addEventListener('keydown', (e) => {
      // Escape cierra modales abiertos y búsqueda
      if (e.key === 'Escape') {
        hideProfileModal();
        const searchResults = document.getElementById('search-results');
        if (searchResults) searchResults.classList.add('hidden');

        document.querySelectorAll('.modal-overlay:not(#modal-profile)').forEach((m) => {
          if (m.parentNode) m.parentNode.removeChild(m);
        });
      }

      // Alt + Flecha Izquierda: Retroceder
      if (e.altKey && e.key === 'ArrowLeft') {
        e.preventDefault();
        window.TIQuest.nav.goBack();
      }

      // Alt + Flecha Derecha: Avanzar
      if (e.altKey && e.key === 'ArrowRight') {
        e.preventDefault();
        window.TIQuest.nav.goForward();
      }
    });
  }

  // =========================================================================
  // INICIALIZACIÓN PRINCIPAL EN DOMContentLoaded
  // =========================================================================

  document.addEventListener('DOMContentLoaded', () => {
    const TQ = window.TIQuest;

    // Verificar perfil activo o solicitar registro
    let profile = null;
    if (TQ.gamification && typeof TQ.gamification.getProfile === 'function') {
      profile = TQ.gamification.getProfile();
    }

    if (!profile) {
      // Mostrar modal de perfil para nuevo usuario
      showProfileModal();
    } else {
      if (TQ.gamification && typeof TQ.gamification.updateHeaderUI === 'function') {
        TQ.gamification.updateHeaderUI();
      }
    }

    // Configurar componentes
    setupSearch();
    setupEventListeners();

    // Iniciar en la pantalla de bienvenida / home
    TQ.nav.navigateTo('section-home');
  });

})();
