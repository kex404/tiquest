/**
 * TI QUEST - Controlador Principal de la Aplicación (app.js)
 * Gestiona la navegación SPA, limpieza segura de temporizadores/escenas al salir,
 * búsqueda global indexada en los 6 temas, modal de 10 avatares (Figura A1) con Web Crypto,
 * guía WCAG 2.2 (reducir animaciones), Chispa del Día y Clasificación Local.
 */

(function () {
  'use strict';

  window.TIQuest = window.TIQuest || {};

  const CHISPAS = [
    'El primer ratón de computadora tenía una carcasa de madera. ¡La tecnología también empieza con ideas sencillas!',
    'La palabra "bug" en informática se popularizó en 1947 cuando Grace Hopper documentó una polilla atrapada en un relé del Mark II.',
    'La World Wide Web (1989) corre sobre Internet (TCP/IP), pero no son lo mismo: la Web es un servicio sobre la red de redes.',
    'En una clave aleatoria uniforme, aumentar 4 caracteres multiplica muchísimo más las combinaciones que cambiar solo una letra por un símbolo.',
    'Las interfaces de un router inician apagadas por seguridad hasta ejecutar el comando "no shutdown".',
    'En Python, range(1, 5) genera 1, 2, 3 y 4: el límite superior siempre es excluyente.'
  ];

  // Índice de búsqueda global (6 áreas, 6 talleres, juegos, museo, RA/RV, cápsulas)
  const searchIndex = [
    { title: 'Historia de la computación (Novato → Experto)', section: 'section-course', topic: 'historia', keywords: 'eniac transistores arpanet tcp ip web historia convergencia' },
    { title: 'El mundo del hardware (Novato → Experto)', section: 'section-course', topic: 'hardware', keywords: 'cpu procesador ram placa base ssd fuente psu post cuello botella' },
    { title: 'Sistemas operativos (Novato → Experto)', section: 'section-course', topic: 'sistemas-operativos', keywords: 'windows linux macos kernel permisos procesos cuentas administrador' },
    { title: 'Redes e Internet (Novato → Experto)', section: 'section-course', topic: 'redes', keywords: 'switch router ipv4 mascara subred gateway ping t568a t568b rj45' },
    { title: 'Programación PSeInt y Python (Novato → Experto)', section: 'section-course', topic: 'programacion', keywords: 'pseint python escribir leer print input si segun para mientras funciones' },
    { title: 'Precaución digital y Ciberseguridad', section: 'section-course', topic: 'ciberseguridad', keywords: 'phishing contraseñas entropia mfa gestor ciberseguridad' },
    { title: 'Taller 3D de Ensamblaje de PC (20 piezas)', section: 'section-labs', lab: 'lab-hardware', keywords: 'ensamblar pc 3d hardware socket dimm pcie m2 cables fuente psu diagnostico' },
    { title: 'Cómo Funciona una Red (PC, Switch y Router)', section: 'section-labs', lab: 'lab-cisco', keywords: 'red cisco simulador switch router ping cable mensaje paquete' },
    { title: 'Taller 3D de Ponchado RJ45 (T568A/B)', section: 'section-labs', lab: 'lab-rj45', keywords: 'rj45 3d cable utp t568a t568b ponchar ponchado tester 8 pines' },
    { title: 'Laboratorio PSeInt ↔ Python', section: 'section-labs', lab: 'lab-code', keywords: 'codigo pseint python bloques consola variables casos limite' },
    { title: 'Caza de Bugs (Depuración)', section: 'section-labs', lab: 'lab-bugs', keywords: 'bugs depurar errores sintaxis indentacion ipv4 validador' },
    { title: 'Fortaleza Digital (Claves ficticias)', section: 'section-labs', lab: 'lab-security', keywords: 'fortaleza digital contraseñas entropia nist owasp' },
    { title: '¿Qué distro es? (Reconocimiento Linux)', section: 'section-minigame', game: 'game-distro', keywords: 'distro linux mint ubuntu fedora arch cachyos kali' },
    { title: 'Byte Runner: Dino Sin Conexión (Jefes + Infinito)', section: 'section-minigame', game: 'game-runner', keywords: 'dino dinosaurio sin internet corredor jefes infinito' },
    { title: 'Cortafuegos Galáctico: 3 Carriles (Nave y Malware)', section: 'section-minigame', game: 'game-space', keywords: 'nave 3 carriles virus malware tetris galaga oleadas infinito' },
    { title: 'Viajero del Tiempo TI', section: 'section-minigame', game: 'game-6', keywords: 'linea tiempo hitos eniac transistor arpanet' },
    { title: 'Cazador de Phishing', section: 'section-minigame', game: 'game-7', keywords: 'phishing correo sms trampa dominio' },
    { title: 'Sonidos del Pasado y Presente', section: 'section-minigame', game: 'game-10', keywords: 'sonidos modem dialup disquete bios post' },
    { title: 'Zona de Juego / Arcade', section: 'section-arcade', keywords: 'arcade minijuegos retos niveles' },
    { title: 'Quizzes y Misiones', section: 'section-quests-hub', keywords: 'quests misiones quizzes certificacion' },
    { title: 'Exploración RA 3D (Placa base, CPU, RAM, GPU, SSD NVMe, PSU, Gabinete, Router, Servidor)', section: 'section-ar', keywords: 'realidad aumentada 3d model-viewer placa router servidor cpu procesador ram ddr5 gpu grafica ssd nvme fuente psu gabinete case' },
    { title: 'Campus FIE 3D y Centro de Datos (RV 1ª/3ª Persona)', section: 'section-vr', keywords: 'campus fie facultad informatica electronica roblox aulas 3d primera tercera persona realidad virtual centro datos' },
    { title: 'Museo HD, Hardware, Reliquias y Sala de Sonidos', section: 'section-gallery', keywords: 'windows 95 xp ubuntu macos android sonidos museo hardware hd enigma pascalina abaco fibra switch tarjetas perforadas' },
    { title: 'Cápsulas de Video Educativas', section: 'section-capsules', keywords: 'video capsulas microlearning subtitulos' },
    { title: 'Biblioteca general y técnica', section: 'section-wiki', keywords: 'biblioteca general tecnica enciclopedia wiki wikipedia wikiquest wikiti cultura ciencia' },
    { title: 'Tabla de Clasificación Local', section: 'section-ranked', keywords: 'ranking clasificacion podio puntos marcos' }
  ];

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  class NavigationController {
    constructor() {
      this.history = ['section-home'];
      this.historyIndex = 0;
      this.currentSection = 'section-home';
      this.onEnterCallbacks = {};
      this.initialized = {};
    }

    _cleanupOnLeave(prevSection) {
      const TQ = window.TIQuest;
      if (prevSection === 'section-minigame') {
        TQ.minigames?.clearTimers?.();
        TQ.engine3d?.disposeAll?.();
      }
      if (prevSection === 'section-arcade') {
        TQ.engine3d?.disposeAll?.();
      }
      if (prevSection === 'section-course') {
        TQ.curriculum?.clearQuizTimer?.();
        TQ.curriculumVisuals?.stopLessonAnimation?.();
      }
      if (prevSection === 'section-labs') {
        TQ.labs?.cleanup?.();
        TQ.engine3d?.disposeAll?.();
      }
      if (prevSection === 'section-vr' && TQ.vr?.destroyScene) {
        TQ.vr.destroyScene();
      }
      if (prevSection === 'section-wiki') {
        TQ.tts?.stop?.();
      }
    }

    navigateTo(sectionId, options = {}) {
      if (!sectionId) return;
      if (this.currentSection && this.currentSection !== sectionId) {
        this._cleanupOnLeave(this.currentSection);
      }

      document.querySelectorAll('.section-view').forEach((s) => {
        s.classList.remove('active');
        s.style.display = 'none';
      });

      const target = document.getElementById(sectionId);
      if (target) {
        target.classList.add('active');
        target.style.display = 'block';
        this.currentSection = sectionId;
        window.scrollTo({ top: 0, behavior: 'smooth' });

        this._activateSection(sectionId, options);

        if (this.history[this.historyIndex] !== sectionId) {
          this.history = this.history.slice(0, this.historyIndex + 1);
          this.history.push(sectionId);
          this.historyIndex = this.history.length - 1;
        }
      }

      if (window.TIQuest.audio?.playEffect) {
        window.TIQuest.audio.playEffect('click');
      }

      this.updateNavActiveStates(sectionId, options);
    }

    _activateSection(sectionId, options = {}) {
      const TQ = window.TIQuest;

      if (sectionId === 'section-home') {
        const bc = document.getElementById('header-breadcrumb');
        if (bc) bc.textContent = '';
        TQ.gamification?.updateHeaderUI();
        return;
      }

      if (sectionId === 'section-course') {
        if (options.topic) {
          TQ.curriculum?.openTopic(options.topic, options.level || null);
        } else {
          TQ.curriculum?.render();
        }
        return;
      }

      if (sectionId === 'section-labs') {
        if (options.lab) {
          TQ.labs?.openLab(options.lab, options.level || null, options.moduleId || null);
        } else {
          TQ.labs?.render();
        }
        return;
      }

      if (sectionId === 'section-arcade') {
        TQ.minigames?.renderArcadeHub();
        return;
      }

      if (sectionId === 'section-ranked') {
        this.renderLeaderboard();
        return;
      }

      if (sectionId === 'section-vr') {
        TQ.vr?.render(options);
        this.initialized[sectionId] = true;
        return;
      }

      if (sectionId === 'section-capsules') {
        TQ.capsules?.render(options);
        this.initialized[sectionId] = true;
        return;
      }

      if (sectionId === 'section-quests-hub') {
        TQ.quests?.renderQuestsHub(options);
        this.initialized[sectionId] = true;
        return;
      }

      if (sectionId === 'section-gallery') {
        TQ.modules?.renderGallery(options);
        this.initialized[sectionId] = true;
        return;
      }

      if (sectionId === 'section-wiki') {
        TQ.wiki?.render(options);
        this.initialized[sectionId] = true;
        return;
      }

      if (!this.initialized[sectionId]) {
        this.initializeSection(sectionId);
        this.initialized[sectionId] = true;
      }

      if (this.onEnterCallbacks[sectionId]) {
        this.onEnterCallbacks[sectionId].forEach((cb) => {
          try { cb(); } catch (e) {}
        });
      }
    }

    initializeSection(sectionId) {
      const TQ = window.TIQuest;
      switch (sectionId) {
        case 'section-module1': TQ.modules?.renderModule1(); break;
        case 'section-module2': TQ.modules?.renderModule2(); break;
        case 'section-gallery': TQ.modules?.renderGallery(); break;
        case 'section-quests-hub': TQ.quests?.renderQuestsHub(); break;
        case 'section-ar': TQ.ar?.render(); break;
        case 'section-vr': TQ.vr?.render(); break;
        case 'section-capsules': TQ.capsules?.render(); break;
        default: break;
      }
    }

    goBack() {
      if (this.historyIndex > 0) {
        this.historyIndex--;
        this.navigateToSectionDirect(this.history[this.historyIndex]);
      }
    }

    goForward() {
      if (this.historyIndex < this.history.length - 1) {
        this.historyIndex++;
        this.navigateToSectionDirect(this.history[this.historyIndex]);
      }
    }

    navigateToSectionDirect(sectionId) {
      if (this.currentSection && this.currentSection !== sectionId) {
        this._cleanupOnLeave(this.currentSection);
      }
      document.querySelectorAll('.section-view').forEach((s) => {
        s.classList.remove('active');
        s.style.display = 'none';
      });
      const target = document.getElementById(sectionId);
      if (target) {
        target.classList.add('active');
        target.style.display = 'block';
        this.currentSection = sectionId;
        window.scrollTo({ top: 0, behavior: 'smooth' });
        this._activateSection(sectionId);
      }
      this.updateNavActiveStates(sectionId);
    }

    onEnter(sectionId, callback) {
      if (!this.onEnterCallbacks[sectionId]) this.onEnterCallbacks[sectionId] = [];
      this.onEnterCallbacks[sectionId].push(callback);
    }

    updateNavActiveStates(sectionId, options = {}) {
      const returnBtn = document.getElementById('btn-return-tiquest');
      if (returnBtn) {
        returnBtn.classList.toggle('hidden', sectionId === 'section-home');
      }
      document.querySelectorAll('#nav-menu .nav-link').forEach((el) => {
        const elSec = el.getAttribute('data-section');
        const elTopic = el.getAttribute('data-topic');
        let active = elSec === sectionId;
        if (sectionId === 'section-course' && options.topic) {
          active = elSec === 'section-course' && elTopic === options.topic;
        } else if (sectionId === 'section-course' && window.TIQuest.curriculum) {
          active = elSec === 'section-course' && elTopic === window.TIQuest.curriculum.activeTopicId;
        }
        el.classList.toggle('active', active);
      });
    }

    renderLeaderboard(sortMetric = null, selectedExplorerName = null) {
      const container = document.getElementById('section-ranked');
      if (!container) return;

      const TQ = window.TIQuest;
      const gam = TQ.gamification;
      const rawList = gam ? gam.getLeaderboard() : [];
      const activeProfile = gam ? gam.getProfile() : null;
      if (sortMetric) this._rankedMetric = sortMetric;
      const metric = this._rankedMetric || 'xp';

      const bc = document.getElementById('header-breadcrumb');
      if (bc) bc.textContent = '· Clasificación Local (Top 5)';

      const enriched = rawList.map((p) => {
        const av = gam.getAvatarById(p.avatarId);
        const fr = gam.getFrameById(p.equippedFrame);
        const rankInfo = gam.getRankInfo(p.xp || 0);
        const approvedCount = Object.values(p.moduleProgress || {}).filter((m) => m.status === 'approved').length;
        return {
          name: p.name,
          xp: p.xp || 0,
          avatarSvg: gam.renderFramedAvatar(av, 36, fr.id, p.customAvatarDataUrl),
          podiumLarge: gam.renderFramedAvatar(av, 62, fr.id, p.customAvatarDataUrl),
          podiumMed: gam.renderFramedAvatar(av, 50, fr.id, p.customAvatarDataUrl),
          podiumSmall: gam.renderFramedAvatar(av, 42, fr.id, p.customAvatarDataUrl),
          frameClass: fr.cssClass,
          frameName: fr.name,
          rankName: `${rankInfo.icon} ${rankInfo.name}`,
          badges: (p.badges || []).length,
          modules: approvedCount,
          museumCount: Array.isArray(p.exploredMuseum) ? p.exploredMuseum.length : 0,
          isUser: Boolean(activeProfile && p.name === activeProfile.name)
        };
      });

      const sortedRows = [...enriched].sort((a, b) => {
        if (metric === 'modules') return (b.modules - a.modules) || (b.xp - a.xp);
        if (metric === 'badges') return (b.badges - a.badges) || (b.xp - a.xp);
        return b.xp - a.xp;
      });

      // Top 5 visible con puestos vacantes motivadores si hay menos de 5 perfiles creados
      const top5Slots = Array.from({ length: 5 }, (_, idx) => {
        if (sortedRows[idx]) return { ...sortedRows[idx], pos: idx + 1, isEmptySlot: false };
        return {
          pos: idx + 1,
          isEmptySlot: true,
          name: `Puesto #${idx + 1} libre`,
          xp: 0,
          modules: 0,
          badges: 0,
          rankName: '¡Crea otro perfil o invita!',
          frameName: 'Disponible',
          podiumMed: gam.renderFramedAvatar('nova', 46, 'frame-none'),
          podiumSmall: gam.renderFramedAvatar('nova', 40, 'frame-none'),
          isUser: false
        };
      });

      const myPosIdx = sortedRows.findIndex((r) => r.isUser);
      const myPos = myPosIdx !== -1 ? myPosIdx + 1 : 1;
      const nextRival = myPosIdx > 0 ? sortedRows[myPosIdx - 1] : null;
      const myRankInfo = gam ? gam.getRankInfo() : { icon: '🌱', name: 'Explorador Novato', min: 0, next: 300, max: 299 };
      const myProgress = gam ? Math.round(gam.getRankProgress() * 100) : 0;
      const myXP = activeProfile ? (activeProfile.xp || 0) : 0;
      const xpToNext = myRankInfo.max === Infinity ? 0 : Math.max(0, myRankInfo.next - myXP);
      const scoreSummary = gam && gam.getScoringRulesSummary ? gam.getScoringRulesSummary() : { breakdown: { teoria: 0, talleres: 0, arcade: 0, misiones: 0, exploracion: 0 }, maxReplayBonuses: 2, replayBonusXP: 10 };

      const inspectedName = selectedExplorerName || this._rankedInspectName || (nextRival ? nextRival.name : (sortedRows[0]?.name || ''));
      const inspected = sortedRows.find((r) => r.name === inspectedName) || sortedRows[0];
      if (inspected) this._rankedInspectName = inspected.name;

      const metricValue = (r) => {
        if (metric === 'modules') return `${r.modules}/24 mód.`;
        if (metric === 'badges') return `${r.badges} medallas`;
        return `${r.xp.toLocaleString('es-ES')} pts`;
      };

      const xpGapToRival = nextRival ? Math.max(1, nextRival.xp - myXP) : 0;

      container.innerHTML = `
        <div class="fade-in ranked-shell">
          <div class="encarta-card">
            <div class="encarta-card-header gold ranked-header-bar">
              <div style="display:flex; align-items:center; gap:12px;">
                <svg width="42" height="42" viewBox="0 0 100 90" aria-hidden="true"><use href="#quest"/></svg>
                <div>
                  <h1 style="font-size:24px; margin:0;">🏆 Clasificación Local · Top 5 Exploradores</h1>
                  <p style="margin:2px 0 0 0; font-size:13px; opacity:0.92;">
                    Compite sano en casa, aula o familia: compara avances, descubre piezas y supera el récord.
                  </p>
                </div>
              </div>
              <div style="display:flex; gap:8px; flex-wrap:wrap;">
                <button type="button" id="btn-ranked-new-rival" class="btn btn-cream btn-sm">✨ Nuevo perfil</button>
                <button type="button" id="btn-refresh-ranked" class="btn btn-encarta-green btn-sm">↻ Actualizar</button>
              </div>
            </div>

            <div class="encarta-card-body">
              <!-- Banner de Reto Personal (¿Quién sigue por superar?) -->
              <div class="ranked-chal-banner">
                <div>
                  <span class="ranked-chal-kicker">TU META ACTUAL · PUESTO #${myPos}</span>
                  <p style="margin:3px 0 0; font-size:14px;">
                    ${nextRival
                      ? `Estás a solo <strong>${xpGapToRival.toLocaleString('es-ES')} pts</strong> de alcanzar a <strong>${escapeHtml(nextRival.name)}</strong> (#${myPos - 1}). ¡Un quiz rápido o piezas del Museo HD te acercan!`
                      : `👑 <strong>¡Eres #1 del Top 5 local!</strong> Sigue completando módulos y cápsulas para ampliar tu ventaja.`}
                  </p>
                </div>
                <div style="display:flex; gap:8px; flex-wrap:wrap;">
                  <button type="button" class="btn btn-encarta-green btn-sm" data-section="section-quests-hub">⚔️ Ir a Misiones</button>
                  <button type="button" class="btn btn-gold btn-sm" data-section="section-arcade">🕹️ Ir al Arcade</button>
                </div>
              </div>

              <!-- Tarjeta de Progreso RPG + Barra de Filtros Interactivos -->
              <div class="ranked-rpg-card">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:6px;">
                  <strong style="font-size:15px;">${myRankInfo.icon} Tu rango: ${myRankInfo.name}</strong>
                  <span class="level-status-pill status-approved">${myXP.toLocaleString('es-ES')} XP</span>
                </div>
                <div class="ranked-progress-track">
                  <div class="ranked-progress-fill" style="width:${Math.max(4, myProgress)}%;"></div>
                </div>
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; font-size:12px; color:var(--text-secondary);">
                  <span>
                    ${myRankInfo.max === Infinity ? '👑 ¡Alcanzaste el rango máximo Leyenda del Campus FIE!' : `Faltan <strong>${xpToNext.toLocaleString('es-ES')} XP</strong> para el siguiente rango (${myProgress}%).`}
                  </span>
                  <div style="display:flex; flex-wrap:wrap; gap:6px; font-size:11px; font-weight:700;">
                    <span class="level-status-pill status-available">📖 ${scoreSummary.breakdown.teoria}</span>
                    <span class="level-status-pill status-available">🛠️ ${scoreSummary.breakdown.talleres}</span>
                    <span class="level-status-pill status-available">🎮 ${scoreSummary.breakdown.arcade}</span>
                    <span class="level-status-pill status-available">⚔️ ${scoreSummary.breakdown.misiones}</span>
                    <span class="level-status-pill status-available">🏛️ ${scoreSummary.breakdown.exploracion}</span>
                  </div>
                </div>
              </div>

              <!-- Filtros Interactivos del Top 5 -->
              <div class="ranked-filter-bar" role="tablist" aria-label="Ordenar Top 5 por">
                <span style="font-size:12px; font-weight:800; color:var(--text-secondary);">Ver Top 5 por:</span>
                <button type="button" class="settings-tab-btn ${metric === 'xp' ? 'active' : ''}" data-ranked-sort="xp">🏆 Puntos totales</button>
                <button type="button" class="settings-tab-btn ${metric === 'modules' ? 'active' : ''}" data-ranked-sort="modules">📚 Módulos aprobados</button>
                <button type="button" class="settings-tab-btn ${metric === 'badges' ? 'active' : ''}" data-ranked-sort="badges">🏅 Medallas ganadas</button>
              </div>

              <!-- TOP 5 INTERACTIVO: PODIO (#2, #1, #3) + CONTENDIENTES (#4 y #5) -->
              <div class="ranked-top5-stage">
                <div class="ranked-podium-row">
                  ${[top5Slots[1], top5Slots[0], top5Slots[2]].map((slot) => {
                    const isFirst = slot.pos === 1;
                    const isSel = !slot.isEmptySlot && inspected && slot.name === inspected.name;
                    return `
                      <button type="button" class="ranked-podium-card tier-${slot.pos} ${slot.isUser ? 'is-me' : ''} ${isSel ? 'is-selected' : ''} ${slot.isEmptySlot ? 'is-empty' : ''}" data-ranked-pick="${slot.isEmptySlot ? '' : escapeHtml(slot.name)}">
                        <div class="ranked-podium-crown">${isFirst ? '👑' : slot.pos === 2 ? '🥈' : '🥉'}</div>
                        <div class="ranked-podium-av">${isFirst ? (slot.podiumLarge || slot.podiumMed) : slot.podiumMed}</div>
                        <div class="ranked-podium-name">${escapeHtml(slot.name)}</div>
                        <div class="ranked-podium-score">${slot.isEmptySlot ? 'Sin jugador aún' : metricValue(slot)}</div>
                        <div class="ranked-pillar pillar-${slot.pos}">${slot.pos}</div>
                      </button>
                    `;
                  }).join('')}
                </div>

                <!-- Puestos #4 y #5 del Top 5 -->
                <div class="ranked-runners-row">
                  ${[top5Slots[3], top5Slots[4]].map((slot) => {
                    const isSel = !slot.isEmptySlot && inspected && slot.name === inspected.name;
                    return `
                      <button type="button" class="ranked-runner-card ${slot.isUser ? 'is-me' : ''} ${isSel ? 'is-selected' : ''} ${slot.isEmptySlot ? 'is-empty' : ''}" data-ranked-pick="${slot.isEmptySlot ? '' : escapeHtml(slot.name)}">
                        <span class="ranked-pos-badge">#${slot.pos}</span>
                        ${slot.podiumSmall || slot.podiumMed}
                        <div style="text-align:left; flex:1; min-width:0;">
                          <strong style="display:block; font-size:14px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHtml(slot.name)} ${slot.isUser ? '(Tú)' : ''}</strong>
                          <small style="display:block; font-size:11.5px; color:var(--text-secondary);">${escapeHtml(slot.rankName)}</small>
                        </div>
                        <span class="ranked-runner-score">${slot.isEmptySlot ? 'Disponible' : metricValue(slot)}</span>
                      </button>
                    `;
                  }).join('')}
                </div>
              </div>

              <!-- Tarjeta Interactiva de Comparación al tocar cualquier jugador del Top 5 -->
              ${inspected ? (() => {
                const diff = inspected.xp - myXP;
                return `
                  <div class="ranked-inspector-card" id="ranked-inspector-card">
                    <div style="display:flex; align-items:center; gap:12px; flex:1; min-width:220px;">
                      ${inspected.podiumMed}
                      <div>
                        <div style="font-size:11px; font-weight:900; text-transform:uppercase; color:var(--encarta-green-dark);">
                          FICHA DE EXPLORADOR · PULSA OTRO PUESTO PARA COMPARAR
                        </div>
                        <strong style="font-size:16px;">${escapeHtml(inspected.name)} · ${escapeHtml(inspected.rankName)}</strong>
                        <div style="font-size:12.5px; color:var(--text-secondary);">
                          📚 ${inspected.modules}/24 módulos · 🏅 ${inspected.badges} medallas · 🖼️ ${escapeHtml(inspected.frameName)}
                        </div>
                      </div>
                    </div>
                    <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
                      <span class="level-status-pill ${inspected.isUser ? 'status-approved' : 'status-available'}">
                        ${inspected.isUser
                          ? `Tu marca actual: ${myXP.toLocaleString('es-ES')} pts`
                          : diff > 0
                            ? `Te lleva ${diff.toLocaleString('es-ES')} pts`
                            : diff === 0
                              ? 'Empatados en puntos'
                              : `Lo superas por ${Math.abs(diff).toLocaleString('es-ES')} pts ✓`}
                      </span>
                      <button type="button" class="btn btn-encarta-green btn-sm" data-section="section-course">📖 Sumar XP ahora →</button>
                    </div>
                  </div>
                `;
              })() : ''}

              <!-- Tabla completa desplegable o visible -->
              <div class="ranked-table-wrap">
                <table class="ranked-table">
                  <thead>
                    <tr>
                      <th>Puesto</th>
                      <th>Explorador y Marco</th>
                      <th>Rango</th>
                      <th style="text-align:right;">Puntos</th>
                      <th style="text-align:center;">Módulos</th>
                      <th style="text-align:center;">Medallas</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${sortedRows.map((r, i) => `
                      <tr class="ranked-row ${r.isUser ? 'is-me' : ''} ${i < 5 ? 'is-top5-row' : ''}" data-ranked-pick="${escapeHtml(r.name)}">
                        <td>${i === 0 ? '🥇 #1' : i === 1 ? '🥈 #2' : i === 2 ? '🥉 #3' : `#${i + 1}`}</td>
                        <td>
                          <div style="display:flex; align-items:center; gap:10px;">
                            ${r.avatarSvg}
                            <div>
                              <div>${escapeHtml(r.name)} ${r.isUser ? '<span class="level-status-pill status-approved">TÚ</span>' : ''}</div>
                              <small style="color:var(--text-muted); font-weight:600;">Marco: ${escapeHtml(r.frameName)}</small>
                            </div>
                          </div>
                        </td>
                        <td>${r.rankName}</td>
                        <td style="text-align:right; color:var(--encarta-green-dark); font-weight:900;">${r.xp.toLocaleString('es-ES')} pts</td>
                        <td style="text-align:center;">${r.modules}/24</td>
                        <td style="text-align:center;">${r.badges} 🏅</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>

              <details class="settings-advanced-drawer" style="margin-top:14px;">
                <summary>🎮 ¿Cómo funcionan los puntos, rangos y repeticiones?</summary>
                <div class="settings-drawer-body" style="font-size:13px; line-height:1.5;">
                  <ul style="margin:0; padding-left:18px; color:var(--text-primary);">
                    <li><strong>Lecturas, Museo y Cápsulas:</strong> +15 XP por lección leída (1ª vez), +10 XP por pieza nueva ampliada en el Museo HD y +25 XP por cápsula vista completa.</li>
                    <li><strong>Evaluaciones y Retos:</strong> escalan según dificultad (Novato → Experto) al superarlos por primera vez.</li>
                    <li><strong>Superar tu récord:</strong> si mejoras tu puntaje previo, sumas la diferencia exacta hasta el 100%.</li>
                    <li><strong>Límite justo al repetir:</strong> si ya aprobaste un reto, un repaso aprobado (≥70%) da <strong>+${scoreSummary.replayBonusXP} XP</strong> hasta un máximo de <strong>${scoreSummary.maxReplayBonuses} veces por actividad</strong>.</li>
                  </ul>
                </div>
              </details>
            </div>
          </div>
        </div>
      `;

      container.querySelector('#btn-refresh-ranked')?.addEventListener('click', () => {
        window.TIQuest.audio?.playEffect?.('select');
        this.renderLeaderboard();
      });
      container.querySelector('#btn-ranked-new-rival')?.addEventListener('click', () => {
        showProfileModal('create');
      });
      container.querySelectorAll('[data-ranked-sort]').forEach((btn) => {
        btn.addEventListener('click', () => {
          window.TIQuest.audio?.playEffect?.('tab');
          this.renderLeaderboard(btn.getAttribute('data-ranked-sort'));
        });
      });
      container.querySelectorAll('[data-ranked-pick]').forEach((el) => {
        el.addEventListener('click', () => {
          const picked = el.getAttribute('data-ranked-pick');
          if (!picked) {
            showProfileModal('create');
            return;
          }
          window.TIQuest.audio?.playEffect?.('select');
          this.renderLeaderboard(null, picked);
        });
      });
    }
  }

  window.TIQuest.nav = new NavigationController();

  // =========================================================================
  // BÚSQUEDA GLOBAL INDEXADA (MÓDULOS + WIKITI OFFLINE + GOOGLE EN LA PÁGINA)
  // =========================================================================
  function setupSearch() {
    const input = document.getElementById('search-input');
    const resultsDropdown = document.getElementById('search-results');
    if (!input || !resultsDropdown) return;

    const normalize = (str) => str.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

    const collectLocalMatches = (query) => {
      const normQuery = normalize(query);
      if (normQuery.length < 2) return [];

      const wikiResults = (window.TIQuest.wiki?.searchLocal?.(query) || []).slice(0, 6).map((art) => ({
        title: `${art.icon} ${art.title}`,
        subtitle: `WikiTI Offline · ${art.category}`,
        section: 'section-wiki',
        wikiId: art.id
      }));

      const coreResults = searchIndex
        .filter((item) => normalize(item.title).includes(normQuery) || normalize(item.keywords).includes(normQuery))
        .slice(0, 5)
        .map((item) => ({
          ...item,
          subtitle: item.keywords.split(' ').slice(0, 4).join(' · ')
        }));

      const chispaHits = Array.isArray(window.TIQuest.chispas)
        ? window.TIQuest.chispas
          .filter((fact) => normalize(fact).includes(normQuery))
          .slice(0, 2)
          .map((fact) => ({
            title: `💡 ${fact.slice(0, 68)}${fact.length > 68 ? '...' : ''}`,
            subtitle: 'La Chispa del Día · Cultura general',
            section: 'section-wiki',
            webQuery: query
          }))
        : [];

      return [...wikiResults, ...coreResults, ...chispaHits].slice(0, 8);
    };

    const launchWebSearch = (query) => {
      const clean = String(query || '').trim();
      if (!clean) return;
      window.TIQuest.nav.navigateTo('section-wiki', { webQuery: clean });
      resultsDropdown.classList.add('hidden');
      input.value = '';
    };

    const executeSearch = () => {
      const query = input.value.trim();
      const normQuery = normalize(query);
      if (normQuery.length < 2) {
        resultsDropdown.innerHTML = '';
        resultsDropdown.classList.add('hidden');
        return;
      }

      const matches = collectLocalMatches(query);

      const itemsHtml = matches.length === 0
        ? `<div class="search-empty-notice">No se encontró "${escapeHtml(query)}" en la biblioteca local ni módulos.</div>`
        : matches.map((m, i) => `
          <div class="search-result-item" data-search-idx="${i}" tabindex="0" role="option">
            <div>
              <div style="font-weight:800; font-size:13.5px;">${escapeHtml(m.title)}</div>
              <small style="color:var(--text-muted); font-size:11.5px;">${escapeHtml(m.subtitle || '')}</small>
            </div>
            <span style="color:var(--encarta-green-dark); font-weight:800; font-size:12px;">${m.wikiId ? 'Leer →' : 'Ir →'}</span>
          </div>
        `).join('');

      const googleBtnHtml = `
        <button type="button" id="search-google-fallback-btn" class="search-google-fallback-btn ${matches.length === 0 ? 'is-primary' : ''}">
          <span class="sgf-left">
            <span class="sgf-g-dot" aria-hidden="true">G</span>
            <span>
              <strong>Buscar "${escapeHtml(query)}" en Google</strong>
              <small>Ver respuestas con estilo Google dentro de TI Quest</small>
            </span>
          </span>
          <span aria-hidden="true">→</span>
        </button>
      `;

      resultsDropdown.innerHTML = `${itemsHtml}${googleBtnHtml}`;
      resultsDropdown.classList.remove('hidden');

      resultsDropdown.querySelectorAll('.search-result-item').forEach((el) => {
        const openMatch = () => {
          const item = matches[parseInt(el.getAttribute('data-search-idx'), 10)];
          if (!item) return;
          if (item.game && window.TIQuest.minigames) {
            window.TIQuest.minigames.startGame(item.game);
          } else {
            window.TIQuest.nav.navigateTo(item.section, {
              topic: item.topic,
              lab: item.lab,
              articleId: item.wikiId,
              webQuery: item.webQuery
            });
          }
          resultsDropdown.classList.add('hidden');
          input.value = '';
        };
        el.addEventListener('click', openMatch);
        el.addEventListener('keydown', (e) => { if (e.key === 'Enter') openMatch(); });
      });

      resultsDropdown.querySelector('#search-google-fallback-btn')?.addEventListener('click', () => {
        window.TIQuest.audio?.playEffect?.('select');
        launchWebSearch(query);
      });
    };

    input.addEventListener('input', executeSearch);
    input.addEventListener('focus', executeSearch);
    input.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;
      const query = input.value.trim();
      if (normalize(query).length < 2) return;
      e.preventDefault();
      const matches = collectLocalMatches(query);
      if (matches.length === 0) {
        launchWebSearch(query);
      } else {
        const first = matches[0];
        if (first.game && window.TIQuest.minigames) {
          window.TIQuest.minigames.startGame(first.game);
        } else {
          window.TIQuest.nav.navigateTo(first.section, {
            topic: first.topic,
            lab: first.lab,
            articleId: first.wikiId,
            webQuery: first.webQuery
          });
        }
        resultsDropdown.classList.add('hidden');
        input.value = '';
      }
    });

    document.addEventListener('click', (e) => {
      if (!input.contains(e.target) && !resultsDropdown.contains(e.target)) {
        resultsDropdown.classList.add('hidden');
      }
    });
  }

  // =========================================================================
  // MODAL DE SESIÓN, SEGURIDAD, RECUPERACIÓN, AVATARES Y COMPARTIR PERFIL
  // =========================================================================
  let modalTab = 'login'; // 'login' | 'create' | 'team' | 'avatars' | 'share'
  let previewAvatarId = 'atlas';
  let previewFrameId = 'frame-none';
  let draftCustomPhoto = null;
  let loginRecoveryMode = false;
  let loginManageTab = 'recover'; // 'recover' | 'update'
  let createShowRecovery = false;
  let loginDraftName = '';

  const FRAME_CARD_PALETTES = {
    'frame-none': { primary: '#64B816', secondary: '#FFE247', label: 'Explorador Estándar' },
    'frame-linea': { primary: '#F59E0B', secondary: '#FEF3C7', label: 'Cronista Histórico' },
    'frame-circuitos': { primary: '#14B8A6', secondary: '#F59E0B', label: 'Ingeniero de Circuitos' },
    'frame-ventanas': { primary: '#8B5CF6', secondary: '#38BDF8', label: 'Maestro de Sistemas' },
    'frame-trama': { primary: '#3B82F6', secondary: '#38BDF8', label: 'Arquitecto de Redes' },
    'frame-terminal': { primary: '#22C55E', secondary: '#4ADE80', label: 'Programador Terminal' },
    'frame-escudo': { primary: '#10B981', secondary: '#FBBF24', label: 'Guardián Cibernético' },
    'frame-frutiger': { primary: '#0EA5E9', secondary: '#7DD3FC', label: 'Esfera Frutiger Aero' },
    'frame-xp5k': { primary: '#06B6D4', secondary: '#FACC15', label: 'Pulso Energía 5K' },
    'frame-arcade': { primary: '#EC4899', secondary: '#22D3EE', label: 'Campeón Arcade Neón' },
    'frame-campus': { primary: '#10B981', secondary: '#38BDF8', label: 'Horizonte Campus FIE 3D' },
    'frame-all-modules': { primary: '#64B816', secondary: '#FDE047', label: 'Maestría Curricular 24/24' },
    'frame-xp10k': { primary: '#F59E0B', secondary: '#C084FC', label: 'Corona Legendaria 10K' }
  };

  function buildProfileShareUrl(profileName) {
    const clean = (profileName || 'Explorador').trim();
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('invite', clean);
      url.hash = '';
      return url.toString();
    } catch (_) {
      return `https://tiquest.edu/index.html?invite=${encodeURIComponent(clean)}`;
    }
  }

  function drawRoundedRectPath(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function loadShareImage(src) {
    return new Promise((resolve) => {
      if (!src) return resolve(null);
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  async function renderShareableProfileCanvas(canvas, profile, gam, shareUrl) {
    if (!canvas || !profile || !gam) return '';
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';

    const W = 960;
    const H = 540;
    canvas.width = W;
    canvas.height = H;

    const avatar = gam.getAvatarById(profile.avatarId);
    const frame = gam.getFrameById(profile.equippedFrame);
    const pal = FRAME_CARD_PALETTES[frame.id] || FRAME_CARD_PALETTES['frame-none'];
    const rankInfo = gam.getRankInfo(profile.xp || 0);
    const rankPct = gam.getRankProgress(profile.xp || 0);
    const rankPos = gam.getUserRankPosition();
    const badges = gam.getBadges();
    const modulesApproved = Object.values(profile.moduleProgress || {}).filter((m) => m.status === 'approved').length;
    const framesUnlocked = Math.max(0, (profile.unlockedFrames || ['frame-none']).length - 1);

    // 1. Fondo coleccionable TI Quest
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, '#0D2528');
    bgGrad.addColorStop(0.55, '#133A3E');
    bgGrad.addColorStop(1, '#1A4E48');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Destellos de acento según el marco equipado
    const glow1 = ctx.createRadialGradient(165, 195, 10, 165, 195, 250);
    glow1.addColorStop(0, `${pal.primary}55`);
    glow1.addColorStop(1, 'transparent');
    ctx.fillStyle = glow1;
    ctx.fillRect(0, 0, 460, 460);

    const glow2 = ctx.createRadialGradient(780, 110, 10, 780, 110, 220);
    glow2.addColorStop(0, '#FFE24733');
    glow2.addColorStop(1, 'transparent');
    ctx.fillStyle = glow2;
    ctx.fillRect(520, 0, 440, 360);

    // Borde exterior doble estilo tarjeta RPG / Encarta
    ctx.strokeStyle = `${pal.secondary}AA`;
    ctx.lineWidth = 3;
    drawRoundedRectPath(ctx, 14, 14, W - 28, H - 28, 26);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 1.5;
    drawRoundedRectPath(ctx, 24, 24, W - 48, H - 48, 20);
    ctx.stroke();

    // 2. Cabecera de marca
    ctx.fillStyle = '#FFE247';
    ctx.font = '900 13px "Segoe UI", system-ui, sans-serif';
    ctx.fillText('TI QUEST · TARJETA DE EXPLORADOR Y LOGROS', 46, 58);

    // Etiqueta derecha edición
    const badgeLabel = `RANKING LOCAL #${rankPos}`;
    ctx.font = '800 12px "Segoe UI", system-ui, sans-serif';
    const blW = ctx.measureText(badgeLabel).width + 26;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
    drawRoundedRectPath(ctx, W - 46 - blW, 38, blW, 28, 14);
    ctx.fill();
    ctx.fillStyle = '#ECFDF5';
    ctx.fillText(badgeLabel, W - 46 - blW + 13, 56);

    // 3. Avatar con marco contorneado
    const avCx = 148;
    const avCy = 186;
    const avRadius = 68;

    // Aro exterior del marco equipado
    ctx.save();
    ctx.beginPath();
    ctx.arc(avCx, avCy, avRadius + 14, 0, Math.PI * 2);
    ctx.strokeStyle = pal.primary;
    ctx.lineWidth = 9;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(avCx, avCy, avRadius + 6, 0, Math.PI * 2);
    ctx.strokeStyle = pal.secondary;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Nodos decorativos del marco en los 4 puntos cardinales
    [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([dx, dy]) => {
      ctx.beginPath();
      ctx.arc(avCx + dx * (avRadius + 14), avCy + dy * (avRadius + 14), 6, 0, Math.PI * 2);
      ctx.fillStyle = pal.secondary;
      ctx.fill();
    });
    ctx.restore();

    const imgSrc = profile.customAvatarDataUrl || (avatar ? avatar.asset : '');
    const avImg = await loadShareImage(imgSrc);
    ctx.save();
    ctx.beginPath();
    ctx.arc(avCx, avCy, avRadius, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.fillStyle = (avatar && avatar.bg) || '#1E3A3E';
    ctx.fillRect(avCx - avRadius, avCy - avRadius, avRadius * 2, avRadius * 2);
    if (avImg) {
      ctx.drawImage(avImg, avCx - avRadius, avCy - avRadius, avRadius * 2, avRadius * 2);
    }
    ctx.restore();

    // Píldora del marco equipado bajo el avatar
    const frText = `🖼️ ${frame.name}`;
    ctx.font = '800 12px "Segoe UI", system-ui, sans-serif';
    const frW = Math.min(200, ctx.measureText(frText).width + 24);
    ctx.fillStyle = '#0F2427';
    drawRoundedRectPath(ctx, avCx - frW / 2, avCy + avRadius + 20, frW, 26, 13);
    ctx.fill();
    ctx.strokeStyle = pal.primary;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#FEF9C3';
    ctx.textAlign = 'center';
    ctx.fillText(frText, avCx, avCy + avRadius + 37, frW - 12);
    ctx.textAlign = 'left';

    // 4. Datos del explorador y barra RPG
    const infoX = 256;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 34px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(profile.name || 'Explorador', infoX, 132, 390);

    ctx.fillStyle = '#A7F3D0';
    ctx.font = '800 17px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(`${rankInfo.icon || '🌟'} ${rankInfo.name} · ${(profile.xp || 0).toLocaleString('es-ES')} XP`, infoX, 162, 390);

    // Barra de progreso de rango
    const barW = 370;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    drawRoundedRectPath(ctx, infoX, 178, barW, 11, 6);
    ctx.fill();
    const fillW = Math.max(16, Math.round(barW * Math.max(0.04, rankPct)));
    const barGrad = ctx.createLinearGradient(infoX, 0, infoX + barW, 0);
    barGrad.addColorStop(0, pal.primary);
    barGrad.addColorStop(1, '#FFE247');
    ctx.fillStyle = barGrad;
    drawRoundedRectPath(ctx, infoX, 178, fillW, 11, 6);
    ctx.fill();

    // 3 Tarjetas métricas de progreso
    const metrics = [
      { icon: '📚', val: `${modulesApproved}/24`, lbl: 'Módulos aprobados' },
      { icon: '🖼️', val: `${framesUnlocked}/6`, lbl: 'Marcos logrados' },
      { icon: '🏅', val: `${badges.length}`, lbl: 'Medallas ganadas' }
    ];
    metrics.forEach((m, i) => {
      const mx = infoX + i * 127;
      const my = 208;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      drawRoundedRectPath(ctx, mx, my, 118, 76, 14);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = '#FFE247';
      ctx.font = '900 22px "Segoe UI", system-ui, sans-serif';
      ctx.fillText(`${m.icon} ${m.val}`, mx + 12, my + 34, 96);

      ctx.fillStyle = '#D1FAE5';
      ctx.font = '700 11px "Segoe UI", system-ui, sans-serif';
      ctx.fillText(m.lbl, mx + 12, my + 58, 96);
    });

    // 5. Vitrina de logros / medallas desbloqueadas (parte inferior izquierda/centro)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    drawRoundedRectPath(ctx, 46, 326, 590, 166, 18);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.stroke();

    ctx.fillStyle = '#FDE68A';
    ctx.font = '900 12px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(`LOGROS Y DISTINCIONES DE ${String(profile.name || 'EXPLORADOR').toUpperCase()}`, 64, 353);

    if (badges.length === 0) {
      ctx.fillStyle = '#CBD5E1';
      ctx.font = '600 13.5px "Segoe UI", system-ui, sans-serif';
      ctx.fillText('Aún comenzando su ruta en TI Quest. ¡Completa tu primer módulo o misión para ganar medallas!', 64, 396, 550);
    } else {
      const shown = badges.slice(0, 6);
      shown.forEach((b, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const bx = 64 + col * 282;
        const by = 370 + row * 36;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.10)';
        drawRoundedRectPath(ctx, bx, by, 270, 29, 9);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '700 12.5px "Segoe UI", system-ui, sans-serif';
        ctx.fillText(`${b.icon} ${b.name}`, bx + 10, by + 19, 248);
      });
      if (badges.length > 6) {
        ctx.fillStyle = '#A7F3D0';
        ctx.font = '700 11.5px "Segoe UI", system-ui, sans-serif';
        ctx.fillText(`+${badges.length - 6} logros adicionales en su historial`, 64, 482);
      }
    }

    // 6. Panel derecho con Código QR y Link de la plataforma
    const qrPanelX = 666;
    const qrPanelY = 92;
    const qrPanelW = 248;
    const qrPanelH = 400;
    ctx.fillStyle = 'rgba(250, 246, 230, 0.97)';
    drawRoundedRectPath(ctx, qrPanelX, qrPanelY, qrPanelW, qrPanelH, 20);
    ctx.fill();

    ctx.fillStyle = '#1E3538';
    ctx.textAlign = 'center';
    ctx.font = '900 13px "Segoe UI", system-ui, sans-serif';
    ctx.fillText('ÚNETE A TI QUEST', qrPanelX + qrPanelW / 2, qrPanelY + 32);

    ctx.fillStyle = '#475569';
    ctx.font = '700 11.5px "Segoe UI", system-ui, sans-serif';
    ctx.fillText('Escanea el código QR para abrir la app', qrPanelX + qrPanelW / 2, qrPanelY + 51);

    if (window.TIQuest.qr?.drawToCanvas) {
      window.TIQuest.qr.drawToCanvas(ctx, shareUrl, qrPanelX + 34, qrPanelY + 68, 180, '#142B2E', '#FFFFFF');
    }

    ctx.fillStyle = '#0F766E';
    ctx.font = '900 12.5px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(`Invitación de ${profile.name}`, qrPanelX + qrPanelW / 2, qrPanelY + 276, 214);

    // Chip con código de invitación legible
    ctx.fillStyle = '#E2F3D2';
    drawRoundedRectPath(ctx, qrPanelX + 20, qrPanelY + 292, qrPanelW - 40, 36, 10);
    ctx.fill();
    ctx.fillStyle = '#163003';
    ctx.font = '800 11.5px monospace';
    ctx.fillText(`?invite=${profile.name}`, qrPanelX + qrPanelW / 2, qrPanelY + 314, qrPanelW - 56);

    ctx.fillStyle = '#64748B';
    ctx.font = '700 10.5px "Segoe UI", system-ui, sans-serif';
    ctx.fillText('6 áreas · 3D FIE · Talleres · Juegos', qrPanelX + qrPanelW / 2, qrPanelY + 356, 220);
    ctx.fillText('Enciclopedia Interactiva de TI', qrPanelX + qrPanelW / 2, qrPanelY + 375, 220);
    ctx.textAlign = 'left';

    try {
      return canvas.toDataURL('image/jpeg', 0.94);
    } catch (_) {
      return '';
    }
  }

  function exportProfileCardPDF(profile, gam, shareUrl, cardJpgDataUrl) {
    const sheet = document.getElementById('print-export-sheet');
    if (!sheet || !profile || !gam) return;

    const rankInfo = gam.getRankInfo(profile.xp || 0);
    const frame = gam.getFrameById(profile.equippedFrame);
    const badges = gam.getBadges();
    const modulesApproved = Object.values(profile.moduleProgress || {}).filter((m) => m.status === 'approved').length;
    const framesUnlocked = Math.max(0, (profile.unlockedFrames || ['frame-none']).length - 1);
    const qrImgUrl = window.TIQuest.qr?.toDataURL?.(shareUrl, 160) || '';

    sheet.innerHTML = `
      <div class="print-doc-wrap">
        <div class="print-doc-head">
          <div>
            <span class="print-doc-kicker">TI QUEST · PERFIL EXPORTABLE DE EXPLORADOR</span>
            <h1>Ficha de Progreso y Logros: ${escapeHtml(profile.name)}</h1>
            <p class="print-doc-sub">${escapeHtml(rankInfo.icon || '')} ${escapeHtml(rankInfo.name)} · ${(profile.xp || 0).toLocaleString('es-ES')} XP · Marco equipado: ${escapeHtml(frame.name)}</p>
          </div>
          ${qrImgUrl ? `<img src="${qrImgUrl}" alt="QR de invitación TI Quest" style="width:94px; height:94px; border:1px solid #cbd5e1; border-radius:10px; padding:4px; background:#fff;">` : ''}
        </div>

        ${cardJpgDataUrl ? `
          <div style="margin:14px 0 18px;">
            <img src="${cardJpgDataUrl}" alt="Tarjeta de perfil ${escapeHtml(profile.name)}" style="width:100%; border-radius:14px; border:1.5px solid #cbd5e1;">
          </div>
        ` : ''}

        <div class="print-doc-section">
          <h2>Resumen de avance</h2>
          <p><strong>Módulos completados:</strong> ${modulesApproved} de 24 · <strong>Marcos desbloqueados:</strong> ${framesUnlocked} de ${Math.max(1, gam.getFrameDefinitions().length - 1)} · <strong>Medallas obtenidas:</strong> ${badges.length}</p>
        </div>

        <div class="print-doc-section">
          <h2>Logros y medallas (${badges.length})</h2>
          ${badges.length > 0
            ? `<div style="display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px;">
                ${badges.map((b) => `<div style="padding:8px 10px; border:1px solid #cbd5e1; border-radius:8px;"><strong>${b.icon} ${escapeHtml(b.name)}</strong><br><small>${escapeHtml(b.description || '')}</small></div>`).join('')}
              </div>`
            : '<p>Perfil recién iniciado en TI Quest.</p>'}
        </div>

        <div class="print-doc-section">
          <h2>Enlace directo para compartir la plataforma</h2>
          <p style="font-family:monospace; word-break:break-all;">${escapeHtml(shareUrl)}</p>
        </div>
      </div>
    `;
    document.body.classList.add('is-printing-sheet');
    const cleanup = () => {
      document.body.classList.remove('is-printing-sheet');
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
    window.print();
    setTimeout(cleanup, 1200);
  }

  function renderPasswordMeterHTML(gam, passVal, confirmVal = '') {
    const ev = gam.evaluatePasswordStrength(passVal);
    if (!passVal) {
      return `
        <div class="pw-meter-box is-empty">
          <div class="pw-bars-5">${[1, 2, 3, 4, 5].map(() => '<span class="pw-bar-seg"></span>').join('')}</div>
          <div class="pw-meter-foot">
            <span class="pw-level-pill" style="background:#F1F5F9; color:#475569;">Opcional</span>
            <small>Al escribir una clave verás el nivel: Leve · Bajo · Alto · Elevado · Fuerte</small>
          </div>
        </div>
      `;
    }
    const segColors = ['#DC2626', '#EA580C', '#D97706', '#0D9488', '#16A34A'];
    const activeColor = ev.color || segColors[Math.max(0, ev.tier - 1)];
    const hasMismatch = confirmVal.length > 0 && confirmVal !== passVal;
    const hasMatch = confirmVal.length > 0 && confirmVal === passVal;
    return `
      <div class="pw-meter-box">
        <div class="pw-bars-5" aria-label="Nivel de seguridad: ${ev.level}">
          ${[1, 2, 3, 4, 5].map((idx) => `<span class="pw-bar-seg ${ev.tier >= idx ? 'on' : ''}" style="${ev.tier >= idx ? `background:${activeColor};` : ''}"></span>`).join('')}
        </div>
        <div class="pw-meter-foot">
          <span class="pw-level-pill" style="background:${activeColor}; color:#FFFFFF;">Nivel: ${ev.level}</span>
          <small>${escapeHtml(ev.feedback)}</small>
        </div>
        <div class="pw-checks-row">
          <span class="pw-chk ${ev.checks.min6 ? 'ok' : ''}">${ev.checks.min6 ? '✓' : '○'} 6+ car.</span>
          <span class="pw-chk ${ev.checks.min8 ? 'ok' : ''}">${ev.checks.min8 ? '✓' : '○'} 8+ rec.</span>
          <span class="pw-chk ${ev.checks.upperLower ? 'ok' : ''}">${ev.checks.upperLower ? '✓' : '○'} Mayús/Minús</span>
          <span class="pw-chk ${ev.checks.number ? 'ok' : ''}">${ev.checks.number ? '✓' : '○'} Número</span>
          <span class="pw-chk ${ev.checks.symbol ? 'ok' : ''}">${ev.checks.symbol ? '✓' : '○'} Símbolo</span>
          ${hasMatch ? '<span class="pw-chk ok">✓ Coinciden</span>' : ''}
          ${hasMismatch ? '<span class="pw-chk bad">✕ No coinciden</span>' : ''}
        </div>
      </div>
    `;
  }

  function buildQuestionSelectorHTML(prefixId, currentQuestion = '') {
    const gam = window.TIQuest.gamification;
    const questions = gam ? gam.getSecurityQuestions() : [];
    const isPreset = !currentQuestion || questions.includes(currentQuestion);
    return `
      <div class="form-group">
        <label class="form-label" for="${prefixId}-q-select">Pregunta de recuperación (opcional):</label>
        <select id="${prefixId}-q-select" class="form-input">
          ${questions.map((q) => `<option value="${escapeHtml(q)}" ${currentQuestion === q ? 'selected' : ''}>${escapeHtml(q)}</option>`).join('')}
          <option value="__custom__" ${!isPreset ? 'selected' : ''}>✏️ Escribir mi propia pregunta...</option>
        </select>
      </div>
      <div class="form-group ${isPreset ? 'hidden' : ''}" id="${prefixId}-custom-q-wrap">
        <label class="form-label" for="${prefixId}-q-custom">Tu pregunta personalizada:</label>
        <input type="text" id="${prefixId}-q-custom" class="form-input" maxlength="90" value="${!isPreset ? escapeHtml(currentQuestion) : ''}" placeholder="Ej: ¿Nombre de mi primer colegio?">
      </div>
      <div class="form-group" style="margin-bottom:0;">
        <label class="form-label" for="${prefixId}-a">Respuesta secreta (fácil de recordar para ti):</label>
        <input type="text" id="${prefixId}-a" class="form-input" maxlength="60" autocomplete="off" placeholder="Tu respuesta (no distingue mayúsculas)">
      </div>
    `;
  }

  function wirePasswordStrengthPair(root, passId, confirmId, meterId) {
    const passEl = root.querySelector(`#${passId}`);
    const confEl = confirmId ? root.querySelector(`#${confirmId}`) : null;
    const meterEl = root.querySelector(`#${meterId}`);
    const gam = window.TIQuest.gamification;
    if (!passEl || !meterEl || !gam) return;

    const refresh = () => {
      meterEl.innerHTML = renderPasswordMeterHTML(gam, passEl.value, confEl ? confEl.value : '');
    };
    passEl.addEventListener('input', refresh);
    confEl?.addEventListener('input', refresh);
    refresh();
  }

  function wireCustomQuestionToggle(root, prefixId) {
    const sel = root.querySelector(`#${prefixId}-q-select`);
    const wrap = root.querySelector(`#${prefixId}-custom-q-wrap`);
    if (!sel || !wrap) return;
    sel.addEventListener('change', () => {
      wrap.classList.toggle('hidden', sel.value !== '__custom__');
    });
  }

  function resolveSelectedQuestion(root, prefixId) {
    const sel = root.querySelector(`#${prefixId}-q-select`);
    const custom = root.querySelector(`#${prefixId}-q-custom`);
    if (!sel) return '';
    return sel.value === '__custom__' ? (custom ? custom.value.trim() : '') : sel.value.trim();
  }

  function wirePasswordVisibilityToggles(root) {
    root.querySelectorAll('[data-toggle-pw]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const inp = root.querySelector(`#${btn.getAttribute('data-toggle-pw')}`);
        if (!inp) return;
        const show = inp.type === 'password';
        inp.type = show ? 'text' : 'password';
        btn.textContent = show ? '🙈' : '👁️';
        btn.setAttribute('aria-label', show ? 'Ocultar contraseña' : 'Mostrar contraseña');
      });
    });
  }

  function processAvatarPhotoFile(file) {
    return new Promise((resolve, reject) => {
      if (!file) return reject(new Error('No se seleccionó archivo.'));
      if (!/^image\/(jpeg|jpg|png|webp)$/i.test(file.type)) {
        return reject(new Error('Formato no válido. Sube una imagen JPG, PNG o WebP.'));
      }
      if (file.size > 8 * 1024 * 1024) {
        return reject(new Error('La imagen es demasiado pesada (máx. 8 MB).'));
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('No se pudo leer la imagen seleccionada.'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Archivo de imagen inválido o dañado.'));
        img.onload = () => {
          const size = 256;
          const canvas = document.createElement('canvas');
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');
          const minSide = Math.min(img.width, img.height);
          const sx = Math.max(0, (img.width - minSide) / 2);
          const sy = Math.max(0, (img.height - minSide) / 2);
          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
          const mimeOut = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
          let dataUrl = canvas.toDataURL(mimeOut, 0.85);
          if (dataUrl.length > 180000) {
            dataUrl = canvas.toDataURL('image/jpeg', 0.78);
          }
          resolve(dataUrl);
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function openModalBox(boxId) {
    const overlay = document.getElementById('modal-overlay');
    if (!overlay) return;
    overlay.classList.remove('hidden');
    overlay.querySelectorAll('.modal-content').forEach((m) => m.classList.add('hidden'));
    const box = document.getElementById(boxId);
    if (box) box.classList.remove('hidden');
    window.TIQuest.audio?.playEffect?.('modal-open');
  }

  function closeAllModals() {
    const overlay = document.getElementById('modal-overlay');
    if (overlay) overlay.classList.add('hidden');
  }

  function showProfileModal(initialTab = null) {
    if (initialTab) modalTab = initialTab === 'security' ? 'login' : initialTab;
    loginRecoveryMode = initialTab === 'security';
    loginManageTab = initialTab === 'security' ? 'update' : 'recover';
    const gam = window.TIQuest.gamification;
    if (gam) {
      const prof = gam.getProfile();
      previewAvatarId = prof.avatarId || 'atlas';
      previewFrameId = prof.equippedFrame || 'frame-none';
      draftCustomPhoto = prof.customAvatarDataUrl || null;
      loginDraftName = prof.name || '';
    }
    openModalBox('modal-profile');
    renderProfileModalA1();
  }

  function renderProfileModalA1() {
    const box = document.getElementById('modal-profile');
    const gam = window.TIQuest.gamification;
    if (!box || !gam) return;

    const avatars = gam.getAvatars();
    const frames = gam.getFrameDefinitions();
    const current = gam.getProfile();
    const selectedAvatar = gam.getAvatarById(previewAvatarId || current.avatarId);
    const profilesList = gam.getProfileNames();
    const activePreviewFrame = gam.getFrameById(previewFrameId || current.equippedFrame || 'frame-none');
    const isPreviewFrameUnlocked = (current.unlockedFrames || ['frame-none']).includes(activePreviewFrame.id);
    const isPreviewFrameEquipped = current.equippedFrame === activePreviewFrame.id;
    const previewPhoto = modalTab === 'create'
      ? (draftCustomPhoto && draftCustomPhoto !== current.customAvatarDataUrl ? draftCustomPhoto : (draftCustomPhoto || null))
      : (draftCustomPhoto !== undefined ? draftCustomPhoto : current.customAvatarDataUrl);

    if (modalTab === 'security') modalTab = 'login';
    box.innerHTML = `
      <div class="modal-header-green">
        <div>
          <span class="modal-eyebrow">Cuenta local segura · Web Crypto + Recuperación opcional</span>
          <h2 id="modal-profile-title" class="modal-title-light">Tu cuenta y personalización</h2>
        </div>
        <button type="button" id="a1-close-btn" class="modal-close-light" aria-label="Cerrar ventana">&times;</button>
      </div>

      <div class="modal-body-cream">
        <div class="a1-tabs-row" role="tablist">
          <button type="button" class="a1-tab-btn ${modalTab === 'login' ? 'active' : ''}" data-a1-tab="login">🔑 Iniciar sesión</button>
          <button type="button" class="a1-tab-btn ${modalTab === 'create' ? 'active' : ''}" data-a1-tab="create">✨ Crear cuenta</button>
          <button type="button" class="a1-tab-btn ${modalTab === 'team' ? 'active' : ''}" data-a1-tab="team">👥 Perfiles (${profilesList.length})</button>
          <button type="button" class="a1-tab-btn ${modalTab === 'avatars' ? 'active' : ''}" data-a1-tab="avatars">🎨 Avatares y marcos</button>
          <button type="button" class="a1-tab-btn ${modalTab === 'share' ? 'active' : ''}" data-a1-tab="share">📤 Compartir perfil</button>
        </div>

        ${modalTab === 'login' ? `
          <div class="auth-center-card" style="${loginRecoveryMode && loginManageTab === 'update' ? 'max-width:780px;' : ''}">
            ${!loginRecoveryMode ? `
              <div style="margin-bottom:12px;">
                <div style="font-size:11px; font-weight:900; letter-spacing:0.6px; color:#5C7462; text-transform:uppercase; margin-bottom:7px;">Selección rápida de cuenta</div>
                <div class="auth-quick-users">
                  ${profilesList.map((n) => {
                    const p = gam.profiles[n];
                    const isSel = (loginDraftName || current.name) === n;
                    return `
                      <button type="button" class="auth-user-chip ${isSel ? 'active' : ''}" data-pick-login-user="${escapeHtml(n)}">
                        ${gam.renderFramedAvatar(p.avatarId, 24, p.equippedFrame, p.customAvatarDataUrl)}
                        <span>${escapeHtml(n)}</span>
                        ${p.auth ? '<span title="Protegida con clave">🔒</span>' : ''}
                      </button>
                    `;
                  }).join('')}
                </div>
              </div>

              <form id="a1-login-form">
                <div class="form-group">
                  <label class="form-label" for="a1-login-name">Nombre de usuario:</label>
                  <input id="a1-login-name" class="form-input" list="a1-users-datalist" value="${escapeHtml(loginDraftName || '')}" placeholder="Escribe o elige tu perfil arriba..." required>
                  <datalist id="a1-users-datalist">
                    ${profilesList.map((n) => `<option value="${escapeHtml(n)}">`).join('')}
                  </datalist>
                </div>

                <div class="form-group">
                  <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                    <label class="form-label" for="a1-login-pass">Contraseña:</label>
                    <span id="a1-login-lock-hint" style="font-size:11px; font-weight:700; color:var(--text-muted);"></span>
                  </div>
                  <div class="pw-input-wrap">
                    <input type="password" id="a1-login-pass" class="form-input" placeholder="Ingresa tu contraseña (o vacío si no tiene)">
                    <button type="button" class="pw-eye-btn" data-toggle-pw="a1-login-pass" aria-label="Mostrar contraseña">👁️</button>
                  </div>
                </div>

                <div id="a1-login-msg" class="auth-msg-line"></div>
                <button type="submit" class="btn btn-encarta-green btn-block">Entrar a mi cuenta →</button>

                <div class="auth-login-footer">
                  <button type="button" class="auth-text-link" id="a1-open-recovery">🔑 ¿Olvidaste tu clave o deseas actualizarla?</button>
                  <button type="button" class="auth-text-link" data-a1-tab="create">¿Nuevo? Crear cuenta →</button>
                </div>
              </form>
            ` : `
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:12px;">
                <div style="display:flex; gap:6px; flex-wrap:wrap;">
                  <button type="button" class="btn btn-sm ${loginManageTab === 'recover' ? 'btn-encarta-green' : 'btn-cream'}" data-rec-subtab="recover">🔑 Recuperar clave olvidada</button>
                  <button type="button" class="btn btn-sm ${loginManageTab === 'update' ? 'btn-encarta-green' : 'btn-cream'}" data-rec-subtab="update">🛡️ Cambiar clave / pregunta</button>
                </div>
                <button type="button" class="btn btn-secondary btn-sm" id="a1-cancel-recovery">← Volver a Iniciar sesión</button>
              </div>

              ${loginManageTab === 'recover' ? `
                <form id="a1-recovery-form">
                  <div class="form-group">
                    <label class="form-label" for="a1-rec-name">Usuario a recuperar:</label>
                    <input id="a1-rec-name" class="form-input" list="a1-users-datalist" value="${escapeHtml(loginDraftName || current.name)}" placeholder="Nombre de tu perfil..." required>
                    <datalist id="a1-users-datalist">
                      ${profilesList.map((n) => `<option value="${escapeHtml(n)}">`).join('')}
                    </datalist>
                  </div>
                  <div id="a1-rec-dynamic-area"></div>
                </form>
              ` : `
                <div class="auth-active-banner">
                  <div style="display:flex; align-items:center; gap:10px;">
                    ${gam.renderFramedAvatar(current, 38, current.equippedFrame, current.customAvatarDataUrl)}
                    <div>
                      <strong style="font-size:14px; display:block;">Cuenta activa: ${escapeHtml(current.name)}</strong>
                      <span style="font-size:11.5px; color:var(--text-secondary);">
                        ${current.auth ? '🔒 Con contraseña' : '○ Sin clave'} · ${current.recovery ? '🛡️ Con pregunta de recuperación' : '○ Sin pregunta'}
                      </span>
                    </div>
                  </div>
                </div>

                <div class="auth-security-grid">
                  <form id="a1-upd-pw-form" class="auth-form-card">
                    <h3 style="margin:0 0 8px; font-size:15px;">🔑 ${current.auth ? 'Actualizar contraseña' : 'Crear contraseña'}</h3>
                    ${current.auth ? `
                      <div class="form-group">
                        <label class="form-label" for="a1-upd-curr">Contraseña actual:</label>
                        <div class="pw-input-wrap">
                          <input type="password" id="a1-upd-curr" class="form-input" placeholder="Tu clave actual..." required>
                          <button type="button" class="pw-eye-btn" data-toggle-pw="a1-upd-curr" aria-label="Mostrar clave actual">👁️</button>
                        </div>
                      </div>
                    ` : ''}
                    <div class="form-group" style="margin-bottom:8px;">
                      <label class="form-label" for="a1-upd-new">Nueva contraseña (mín. 6 car.):</label>
                      <div class="pw-input-wrap">
                        <input type="password" id="a1-upd-new" class="form-input" autocomplete="new-password" placeholder="Nueva contraseña segura..." required>
                        <button type="button" class="pw-eye-btn" data-toggle-pw="a1-upd-new" aria-label="Mostrar nueva clave">👁️</button>
                      </div>
                    </div>
                    <div class="form-group" style="margin-bottom:8px;">
                      <label class="form-label" for="a1-upd-new2">Confirmar nueva contraseña:</label>
                      <div class="pw-input-wrap">
                        <input type="password" id="a1-upd-new2" class="form-input" autocomplete="new-password" placeholder="Repite la nueva contraseña..." required>
                        <button type="button" class="pw-eye-btn" data-toggle-pw="a1-upd-new2" aria-label="Mostrar confirmación">👁️</button>
                      </div>
                    </div>
                    <div id="a1-upd-strength"></div>
                    <div id="a1-upd-pw-msg" class="auth-msg-line"></div>
                    <button type="submit" class="btn btn-encarta-green btn-block">Actualizar contraseña ✓</button>
                  </form>

                  <form id="a1-upd-rec-form" class="auth-form-card">
                    <h3 style="margin:0 0 6px; font-size:15px;">🛡️ Pregunta de recuperación (opcional)</h3>
                    <p style="font-size:12px; color:var(--text-secondary); margin:0 0 10px;">
                      ${current.recovery
                        ? `Pregunta actual: <strong>${escapeHtml(current.recovery.question)}</strong>`
                        : 'Te permite restablecer tu clave si algún día la olvidas.'}
                    </p>
                    ${current.auth ? `
                      <div class="form-group">
                        <label class="form-label" for="a1-sec-curr-pass">Contraseña actual (confirmar):</label>
                        <div class="pw-input-wrap">
                          <input type="password" id="a1-sec-curr-pass" class="form-input" placeholder="Contraseña actual..." required>
                          <button type="button" class="pw-eye-btn" data-toggle-pw="a1-sec-curr-pass" aria-label="Mostrar contraseña">👁️</button>
                        </div>
                      </div>
                    ` : ''}
                    ${buildQuestionSelectorHTML('a1-sec', current.recovery ? current.recovery.question : '')}
                    <div id="a1-upd-rec-msg" class="auth-msg-line" style="margin-top:8px;"></div>
                    <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:8px;">
                      <button type="submit" class="btn btn-gold btn-sm" style="flex:1;">Guardar pregunta ✓</button>
                      ${current.recovery ? `<button type="button" id="a1-remove-rec-btn" class="btn btn-secondary btn-sm">Quitar</button>` : ''}
                    </div>
                  </form>
                </div>
              `}
            `}
          </div>
        ` : ''}

        ${modalTab === 'create' ? `
          <div class="auth-create-grid">
            <div class="auth-mini-identity">
              <div style="font-size:10px; font-weight:900; letter-spacing:0.9px; color:#5C7462; margin-bottom:8px;">TU IDENTIDAD</div>
              <div style="display:flex; justify-content:center; margin-bottom:8px;">
                ${gam.renderFramedAvatar(selectedAvatar, 76, 'frame-none', previewPhoto)}
              </div>
              <strong style="font-size:15px; display:block;">${previewPhoto ? 'Foto personalizada' : selectedAvatar.name}</strong>
              <small style="display:block; font-size:11.5px; color:var(--text-secondary); margin-bottom:10px;">${previewPhoto ? 'Lista para tu perfil' : selectedAvatar.role}</small>

              <div style="font-size:10.5px; font-weight:800; color:#5C7462; margin-bottom:6px; text-transform:uppercase;">Elige avatar rápido:</div>
              <div class="auth-mini-avatar-strip">
                ${avatars.map((av) => `
                  <button type="button" class="auth-mini-av-btn ${!previewPhoto && selectedAvatar.id === av.id ? 'selected' : ''}" data-pick-avatar="${av.id}" title="${av.name} · ${av.role}">
                    ${gam.getAvatarSVG(av, 34)}
                  </button>
                `).join('')}
              </div>

              <div class="a1-photo-upload-bar">
                <input type="file" id="a1-photo-input" accept="image/jpeg,image/png,image/webp" class="hidden" aria-label="Subir foto JPG o PNG">
                <button type="button" id="a1-photo-trigger" class="btn btn-cream btn-sm btn-block">📷 Subir foto JPG/PNG</button>
                ${previewPhoto ? `<button type="button" id="a1-photo-clear" class="btn btn-secondary btn-sm btn-block" style="margin-top:6px;">✕ Usar avatar</button>` : ''}
                <div id="a1-photo-msg" style="font-size:11px; font-weight:700; color:var(--danger); margin-top:4px;"></div>
              </div>
            </div>

            <form id="a1-create-form" class="auth-form-card">
              <h3 style="margin:0 0 10px; font-size:17px;">Crea tu cuenta nueva sin saturación</h3>

              <div class="form-group">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                  <label class="form-label" for="a1-new-name">Nombre de usuario:</label>
                  <span id="a1-new-name-status" style="font-size:11.5px; font-weight:800;"></span>
                </div>
                <input type="text" id="a1-new-name" class="form-input" placeholder="Ej: Sofía, Mateo, Alex..." maxlength="24" required>
              </div>

              <div class="grid-2" style="gap:10px;">
                <div class="form-group" style="margin-bottom:6px;">
                  <label class="form-label" for="a1-new-pass">Contraseña (mín. 6 car. u opcional):</label>
                  <div class="pw-input-wrap">
                    <input type="password" id="a1-new-pass" class="form-input" autocomplete="new-password" placeholder="Crea una clave segura...">
                    <button type="button" class="pw-eye-btn" data-toggle-pw="a1-new-pass" aria-label="Mostrar contraseña">👁️</button>
                  </div>
                </div>
                <div class="form-group" style="margin-bottom:6px;">
                  <label class="form-label" for="a1-new-pass2">Confirmar contraseña:</label>
                  <div class="pw-input-wrap">
                    <input type="password" id="a1-new-pass2" class="form-input" autocomplete="new-password" placeholder="Repite tu contraseña...">
                    <button type="button" class="pw-eye-btn" data-toggle-pw="a1-new-pass2" aria-label="Mostrar confirmación">👁️</button>
                  </div>
                </div>
              </div>

              <div id="a1-create-strength"></div>

              <div class="auth-opt-recovery-box">
                <label class="auth-recovery-toggle">
                  <input type="checkbox" id="a1-new-use-recovery" ${createShowRecovery ? 'checked' : ''}>
                  <span>🛡️ Agregar pregunta de recuperación por si olvido mi contraseña <em>(opcional)</em></span>
                </label>
                <div id="a1-new-recovery-fields" class="${createShowRecovery ? '' : 'hidden'}" style="margin-top:10px;">
                  ${buildQuestionSelectorHTML('a1-new')}
                </div>
              </div>

              <div id="a1-create-msg" class="auth-msg-line"></div>
              <button type="submit" class="btn btn-encarta-green btn-block">Crear cuenta y comenzar →</button>
            </form>
          </div>
        ` : ''}

        ${modalTab === 'avatars' ? `
          <div class="a1-split-grid">
            <div class="a1-preview-card">
              <div style="font-size:10px; font-weight:900; letter-spacing:1px; color:#5C7462; margin-bottom:10px;">VISTA PREVIA EN VIVO · PLAYER ID</div>
              <div style="display:flex; justify-content:center; margin-bottom:10px;">
                ${gam.renderFramedAvatar(selectedAvatar, 102, activePreviewFrame.id, previewPhoto, 'avatar-preview-stage')}
              </div>
              <div style="margin-bottom:6px; display:flex; justify-content:center; gap:6px; flex-wrap:wrap;">
                <span class="level-status-pill status-approved">${previewPhoto ? '📷 Foto propia' : selectedAvatar.role}</span>
                <span class="level-status-pill ${isPreviewFrameUnlocked ? 'status-available' : 'status-locked'}">
                  ${isPreviewFrameUnlocked ? '🖼️' : '🔒'} ${activePreviewFrame.name}
                </span>
              </div>
              <h3 style="font-size:19px; margin:2px 0;">${previewPhoto ? escapeHtml(current.name) : selectedAvatar.name}</h3>
              <p style="font-size:12px; font-style:italic; margin:6px 0 10px;">"${selectedAvatar.motto}"</p>

              <div class="a1-photo-upload-bar">
                <input type="file" id="a1-photo-input" accept="image/jpeg,image/png,image/webp" class="hidden" aria-label="Subir foto JPG o PNG desde tu PC">
                <button type="button" id="a1-photo-trigger" class="btn btn-cream btn-sm btn-block">📷 Subir foto (JPG / PNG)</button>
                ${previewPhoto ? `
                  <button type="button" id="a1-photo-clear" class="btn btn-secondary btn-sm btn-block" style="margin-top:6px;">✕ Volver a avatar ilustrado</button>
                ` : ''}
                <div id="a1-photo-msg" style="font-size:11px; font-weight:700; color:var(--danger); margin-top:4px;"></div>
              </div>

              <button type="button" id="a1-apply-avatar-current" class="btn btn-encarta-green btn-sm btn-block" style="margin-top:8px;">
                ${previewPhoto ? 'Guardar esta foto en ' + escapeHtml(current.name) : 'Usar avatar ' + selectedAvatar.name + ' en ' + escapeHtml(current.name)}
              </button>
              <button type="button" class="btn btn-gold btn-sm btn-block" data-jump-share="1" style="margin-top:6px;">
                📤 Compartir tarjeta / QR
              </button>
            </div>

            <div>
              <div style="font-size:11px; font-weight:900; letter-spacing:0.9px; color:#5C7462; text-transform:uppercase;">${avatars.length} AVATARES DE INFORMÁTICA O TU FOTO JPG/PNG</div>
              <h3 style="font-size:18px; margin:2px 0 10px;">Personaliza tu avatar y marcos animados estilo Discord</h3>

              <div class="a1-avatar-grid">
                ${avatars.map((av, idx) => `
                  <button type="button" class="a1-avatar-tile ${!previewPhoto && selectedAvatar.id === av.id ? 'selected' : ''}" data-pick-avatar="${av.id}">
                    <span style="position:absolute; top:5px; left:7px; font-size:9.5px; font-weight:800; color:#8A9276;">${String(idx + 1).padStart(2, '0')}</span>
                    <div style="display:flex; justify-content:center; margin:4px 0 6px;">${gam.getAvatarSVG(av, 56)}</div>
                    <strong style="display:block; font-size:12.5px;">${av.name}</strong>
                    <span style="display:block; font-size:10px; color:var(--text-secondary); line-height:1.2;">${av.role}</span>
                  </button>
                `).join('')}
              </div>

              <div style="margin-top:14px; background:#FFFFFF; border:1.5px solid var(--border-color); border-radius:14px; padding:14px;">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:8px;">
                  <strong style="font-size:13.5px;">✨ Marcos Animados de Avatar (${Math.max(0, (current.unlockedFrames || ['frame-none']).length - 1)}/${Math.max(1, frames.length - 1)})</strong>
                  <span style="font-size:11.5px; color:var(--text-muted);">Pulsa cualquier marco para ver su animación y requisito</span>
                </div>

                <div class="a1-frames-grid">
                  ${frames.map((fr) => {
                    const unlocked = (current.unlockedFrames || ['frame-none']).includes(fr.id);
                    const equipped = current.equippedFrame === fr.id;
                    const previewing = activePreviewFrame.id === fr.id;
                    const catPill = fr.id === 'frame-none' ? '' : (fr.category === 'hito' ? '⚡ Hito' : '📘 Área');
                    return `
                      <button type="button" class="frame-choice-card ${previewing ? 'previewing' : ''} ${equipped ? 'equipped' : ''} ${!unlocked ? 'is-locked' : ''}" data-preview-frame="${fr.id}">
                        ${catPill ? `<span class="frame-choice-cat">${catPill}</span>` : ''}
                        ${gam.renderFramedAvatar(selectedAvatar, 50, fr.id, previewPhoto)}
                        <span class="frame-choice-name">${fr.name}</span>
                        <span class="frame-choice-badge ${equipped ? 'status-approved' : unlocked ? 'status-available' : 'status-locked'}">
                          ${equipped ? 'Equipado ✓' : unlocked ? 'Desbloqueado' : '🔒 Ver reto'}
                        </span>
                      </button>
                    `;
                  }).join('')}
                </div>

                <div class="a1-frame-detail-box">
                  <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; flex-wrap:wrap;">
                    <div style="flex:1; min-width:220px;">
                      <div style="font-size:13px; font-weight:800; color:var(--text-primary); margin-bottom:3px;">
                        ${isPreviewFrameUnlocked ? '✨' : '🔒'} Marco seleccionado: ${activePreviewFrame.name}
                      </div>
                      <p style="margin:0; font-size:12.5px; color:var(--text-secondary);">
                        <strong>Cómo desbloquearlo:</strong> ${activePreviewFrame.ruleText}
                      </p>
                    </div>
                    <div>
                      ${isPreviewFrameUnlocked
                        ? (isPreviewFrameEquipped
                          ? `<span class="level-status-pill status-approved">Equipado actualmente ✓</span>`
                          : `<button type="button" class="btn btn-encarta-green btn-sm" id="a1-equip-preview-frame">Equipar este marco ✓</button>`)
                        : (activePreviewFrame.targetSection || activePreviewFrame.topicId
                          ? `<button type="button" class="btn btn-gold btn-sm" id="a1-goto-frame-topic" data-frame-section="${activePreviewFrame.targetSection || 'section-course'}" data-frame-topic="${activePreviewFrame.topicId || ''}">${activePreviewFrame.actionLabel || 'Ir al área para desbloquear →'}</button>`
                          : '')}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ` : ''}

        ${modalTab === 'team' ? `
          <div>
            <p style="font-size:13px; margin-bottom:10px;">Cada perfil mantiene su propio avance, contraseña cifrada, foto/avatar, mejores marcas, medallas y marcos aislados en este navegador.</p>
            <div style="display:flex; flex-direction:column; gap:8px; max-height:290px; overflow-y:auto;">
              ${profilesList.map((name) => {
                const p = gam.profiles[name];
                const av = gam.getAvatarById(p.avatarId);
                const fr = gam.getFrameById(p.equippedFrame);
                const isAct = current.name === name;
                return `
                  <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; padding:10px 12px; border-radius:12px; background:${isAct ? '#ECF8DF' : '#FFFFFF'}; border:1.5px solid ${isAct ? '#64B816' : 'var(--border-color)'};">
                    <div style="display:flex; align-items:center; gap:10px;">
                      ${gam.renderFramedAvatar(av, 34, fr.id, p.customAvatarDataUrl)}
                      <div>
                        <strong style="font-size:14px;">${escapeHtml(name)} ${p.auth ? '🔒' : ''} ${p.recovery ? '🛡️' : ''}</strong>
                        <span style="display:block; font-size:11.5px; color:var(--text-secondary);">${(p.xp || 0)} pts · ${(p.badges || []).length} medallas · ${p.auth ? 'Con contraseña' : 'Sin clave'}</span>
                      </div>
                    </div>
                    <div style="display:flex; gap:6px; flex-wrap:wrap;">
                      ${isAct ? `<button type="button" class="btn btn-sm btn-gold" data-jump-share="1" title="Exportar JPG, PDF o Link">📤 Compartir</button>` : ''}
                      <button type="button" class="btn btn-sm ${isAct ? 'btn-encarta-green' : 'btn-secondary'}" data-switch-prof="${escapeHtml(name)}">${isAct ? 'Activo ✓' : 'Usar'}</button>
                      ${profilesList.length > 1 ? `<button type="button" class="btn btn-sm btn-danger" data-del-prof="${escapeHtml(name)}" title="Eliminar perfil">✕</button>` : ''}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>

            ${(current.legacyHistory && current.legacyHistory.length > 0) ? `
              <div style="margin-top:14px; padding:10px 12px; border-radius:10px; background:#FFFBEB; border:1px solid #F1D97A; font-size:12px;">
                <strong>📜 Historial legado conservado (${current.legacyHistory.length}):</strong>
                ${current.legacyHistory.map((h) => escapeHtml(h.title)).join(', ')}
              </div>
            ` : ''}
          </div>
        ` : ''}

        ${modalTab === 'share' ? (() => {
          const shareUrl = buildProfileShareUrl(current.name);
          const badges = gam.getBadges();
          const curFrame = gam.getFrameById(current.equippedFrame);
          const modulesDone = Object.values(current.moduleProgress || {}).filter((m) => m.status === 'approved').length;
          const framesDone = Math.max(0, (current.unlockedFrames || ['frame-none']).length - 1);
          return `
            <div class="share-profile-panel">
              <div class="share-panel-head">
                <div>
                  <h3 style="margin:0 0 2px; font-size:17px;">🪪 Tarjeta coleccionable de ${escapeHtml(current.name)}</h3>
                  <p style="margin:0; font-size:12.5px; color:var(--text-secondary);">
                    Incluye tu avatar, marco <strong>${escapeHtml(curFrame.name)}</strong>, progreso (<strong>${modulesDone}/24</strong> módulos · <strong>${framesDone}/${Math.max(1, gam.getFrameDefinitions().length - 1)}</strong> marcos), <strong>${badges.length}</strong> medallas y código QR para invitar a más personas.
                  </p>
                </div>
                <span class="level-status-pill status-approved">${gam.getRankInfo(current.xp || 0).icon} ${(current.xp || 0).toLocaleString('es-ES')} pts</span>
              </div>

              <div class="share-card-stage">
                <canvas id="profile-share-canvas" width="960" height="540" aria-label="Vista previa de tarjeta compartible de perfil"></canvas>
              </div>

              <div class="share-actions-bar">
                <button type="button" id="a1-share-jpg" class="btn btn-encarta-green btn-sm">🖼️ Exportar tarjeta JPG</button>
                <button type="button" id="a1-share-pdf" class="btn btn-gold btn-sm">📄 Exportar perfil PDF</button>
                <button type="button" id="a1-share-copy" class="btn btn-cream btn-sm">🔗 Copiar link e invitación</button>
              </div>

              <div class="share-link-box">
                <label class="form-label" for="a1-share-link-input" style="margin:0; white-space:nowrap;">Enlace público / invitación:</label>
                <input type="text" id="a1-share-link-input" class="form-input" readonly value="${escapeHtml(shareUrl)}" style="font-family:monospace; font-size:12px; padding:6px 10px;">
                <span id="a1-share-status" class="share-status-pill"></span>
              </div>
            </div>
          `;
        })() : ''}

        <p style="margin-top:14px; padding-top:10px; border-top:1px solid var(--border-color); font-size:11.5px; color:var(--text-muted);">
          🔒 Contraseñas y respuestas de recuperación se cifran localmente con Web Crypto (PBKDF2-SHA256) y nunca se guardan en texto plano.
        </p>
      </div>
    `;

    box.querySelector('#a1-close-btn')?.addEventListener('click', closeAllModals);
    wirePasswordVisibilityToggles(box);

    box.querySelectorAll('[data-a1-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        modalTab = btn.getAttribute('data-a1-tab');
        loginRecoveryMode = false;
        window.TIQuest.audio?.playEffect?.('tab');
        renderProfileModalA1();
      });
    });

    // --- Selector rápido en Login ---
    const loginNameInput = box.querySelector('#a1-login-name');
    const loginLockHint = box.querySelector('#a1-login-lock-hint');
    const refreshLoginHint = () => {
      if (!loginNameInput || !loginLockHint) return;
      const info = gam.getRecoveryInfo(loginNameInput.value);
      if (!info.exists) loginLockHint.textContent = '';
      else if (info.hasAuth) loginLockHint.textContent = info.hasRecovery ? '🔒 Protegida · 🛡️ Recuperable' : '🔒 Protegida con clave';
      else loginLockHint.textContent = '○ Sin clave (acceso directo)';
    };
    refreshLoginHint();
    loginNameInput?.addEventListener('input', () => {
      loginDraftName = loginNameInput.value;
      refreshLoginHint();
    });

    box.querySelectorAll('[data-pick-login-user]').forEach((btn) => {
      btn.addEventListener('click', () => {
        loginDraftName = btn.getAttribute('data-pick-login-user');
        window.TIQuest.audio?.playEffect?.('select');
        renderProfileModalA1();
      });
    });

    box.querySelector('#a1-open-recovery')?.addEventListener('click', () => {
      if (loginNameInput && loginNameInput.value.trim()) loginDraftName = loginNameInput.value.trim();
      loginRecoveryMode = true;
      loginManageTab = 'recover';
      window.TIQuest.audio?.playEffect?.('tab');
      renderProfileModalA1();
    });

    box.querySelectorAll('[data-rec-subtab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        loginManageTab = btn.getAttribute('data-rec-subtab') || 'recover';
        window.TIQuest.audio?.playEffect?.('tab');
        renderProfileModalA1();
      });
    });

    box.querySelector('#a1-cancel-recovery')?.addEventListener('click', () => {
      loginRecoveryMode = false;
      window.TIQuest.audio?.playEffect?.('tab');
      renderProfileModalA1();
    });

    // --- Recuperación de contraseña olvidada ---
    const recNameEl = box.querySelector('#a1-rec-name');
    const recDynEl = box.querySelector('#a1-rec-dynamic-area');
    const renderRecoveryStep = () => {
      if (!recNameEl || !recDynEl) return;
      const uname = recNameEl.value.trim();
      loginDraftName = uname;
      const info = gam.getRecoveryInfo(uname);
      if (!uname || !info.exists) {
        recDynEl.innerHTML = `<div class="auth-info-note">Escribe o selecciona arriba un perfil existente para ver su pregunta de recuperación.</div>`;
        return;
      }
      if (!info.hasAuth) {
        recDynEl.innerHTML = `<div class="auth-info-note">El perfil <strong>${escapeHtml(uname)}</strong> no tiene contraseña; vuelve atrás y entra directamente sin clave.</div>`;
        return;
      }
      if (!info.hasRecovery) {
        recDynEl.innerHTML = `<div class="auth-info-note is-warn">El perfil <strong>${escapeHtml(uname)}</strong> no registró pregunta de recuperación opcional al crear la cuenta. Si recuerdas la clave, entra y configúrala en <strong>🛡️ Cambiar clave / pregunta</strong>.</div>`;
        return;
      }
      recDynEl.innerHTML = `
        <div class="auth-recovery-question-card">
          <span style="font-size:10.5px; font-weight:900; color:#92400E; text-transform:uppercase;">Pregunta de recuperación de ${escapeHtml(uname)}</span>
          <strong style="display:block; font-size:14px; margin-top:2px;">❓ ${escapeHtml(info.question)}</strong>
        </div>
        <div class="form-group">
          <label class="form-label" for="a1-rec-answer">Tu respuesta secreta:</label>
          <input type="text" id="a1-rec-answer" class="form-input" autocomplete="off" placeholder="Escribe la respuesta registrada..." required>
        </div>
        <div class="grid-2" style="gap:10px;">
          <div class="form-group" style="margin-bottom:6px;">
            <label class="form-label" for="a1-rec-newpw">Nueva contraseña:</label>
            <div class="pw-input-wrap">
              <input type="password" id="a1-rec-newpw" class="form-input" autocomplete="new-password" placeholder="Mínimo 6 caracteres..." required>
              <button type="button" class="pw-eye-btn" data-toggle-pw="a1-rec-newpw" aria-label="Mostrar nueva clave">👁️</button>
            </div>
          </div>
          <div class="form-group" style="margin-bottom:6px;">
            <label class="form-label" for="a1-rec-newpw2">Confirmar nueva clave:</label>
            <div class="pw-input-wrap">
              <input type="password" id="a1-rec-newpw2" class="form-input" autocomplete="new-password" placeholder="Repite la clave..." required>
              <button type="button" class="pw-eye-btn" data-toggle-pw="a1-rec-newpw2" aria-label="Mostrar confirmación">👁️</button>
            </div>
          </div>
        </div>
        <div id="a1-rec-strength"></div>
        <div id="a1-rec-msg" class="auth-msg-line"></div>
        <button type="submit" class="btn btn-encarta-green btn-block">Restablecer contraseña y entrar ✓</button>
      `;
      wirePasswordVisibilityToggles(recDynEl);
      wirePasswordStrengthPair(recDynEl, 'a1-rec-newpw', 'a1-rec-newpw2', 'a1-rec-strength');
    };
    if (recNameEl && recDynEl) {
      renderRecoveryStep();
      recNameEl.addEventListener('input', renderRecoveryStep);
    }

    box.querySelector('#a1-recovery-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const uname = recNameEl ? recNameEl.value.trim() : '';
      const ans = box.querySelector('#a1-rec-answer')?.value || '';
      const np1 = box.querySelector('#a1-rec-newpw')?.value || '';
      const np2 = box.querySelector('#a1-rec-newpw2')?.value || '';
      const msgEl = box.querySelector('#a1-rec-msg');
      try {
        if (np1 !== np2) throw new Error('Las contraseñas nuevas no coinciden.');
        await gam.recoverPasswordWithAnswer(uname, ans, np1);
        window.TIQuest.audio?.playEffect?.('correct');
        loginRecoveryMode = false;
        closeAllModals();
        showToastNotification(`Contraseña actualizada y sesión iniciada: ${uname}`);
        refreshActiveViewOnProfileChange();
      } catch (err) {
        window.TIQuest.audio?.playEffect?.('wrong');
        if (msgEl) msgEl.textContent = err.message;
      }
    });

    // --- Creación de cuenta: disponibilidad nombre, medidor clave y pregunta opcional ---
    const newNameEl = box.querySelector('#a1-new-name');
    const newNameStat = box.querySelector('#a1-new-name-status');
    newNameEl?.addEventListener('input', () => {
      const val = newNameEl.value.trim();
      if (!newNameStat) return;
      if (!val) {
        newNameStat.textContent = '';
      } else if (gam.profiles[val]) {
        newNameStat.style.color = '#DC2626';
        newNameStat.textContent = '✕ Usuario ya registrado';
      } else {
        newNameStat.style.color = '#16A34A';
        newNameStat.textContent = '✓ Disponible';
      }
    });

    wirePasswordStrengthPair(box, 'a1-new-pass', 'a1-new-pass2', 'a1-create-strength');
    wireCustomQuestionToggle(box, 'a1-new');

    box.querySelector('#a1-new-use-recovery')?.addEventListener('change', (e) => {
      createShowRecovery = Boolean(e.target.checked);
      box.querySelector('#a1-new-recovery-fields')?.classList.toggle('hidden', !createShowRecovery);
    });

    // --- Seguridad de cuenta activa: Actualizar contraseña y Pregunta de recuperación ---
    wirePasswordStrengthPair(box, 'a1-upd-new', 'a1-upd-new2', 'a1-upd-strength');
    wireCustomQuestionToggle(box, 'a1-sec');

    box.querySelector('#a1-upd-pw-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const curr = box.querySelector('#a1-upd-curr')?.value || '';
      const np1 = box.querySelector('#a1-upd-new')?.value || '';
      const np2 = box.querySelector('#a1-upd-new2')?.value || '';
      const msgEl = box.querySelector('#a1-upd-pw-msg');
      try {
        if (np1 !== np2) throw new Error('La nueva contraseña y su confirmación no coinciden.');
        await gam.updateAccountSecurity({ currentPassword: curr, newPassword: np1 });
        window.TIQuest.audio?.playEffect?.('correct');
        showToastNotification('Contraseña actualizada de forma segura');
        renderProfileModalA1();
      } catch (err) {
        window.TIQuest.audio?.playEffect?.('wrong');
        if (msgEl) { msgEl.style.color = 'var(--danger)'; msgEl.textContent = err.message; }
      }
    });

    box.querySelector('#a1-upd-rec-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const curr = box.querySelector('#a1-sec-curr-pass')?.value || '';
      const q = resolveSelectedQuestion(box, 'a1-sec');
      const a = box.querySelector('#a1-sec-a')?.value || '';
      const msgEl = box.querySelector('#a1-upd-rec-msg');
      try {
        await gam.updateAccountSecurity({ currentPassword: curr, securityQuestion: q, securityAnswer: a });
        window.TIQuest.audio?.playEffect?.('correct');
        showToastNotification('Pregunta de recuperación guardada');
        renderProfileModalA1();
      } catch (err) {
        window.TIQuest.audio?.playEffect?.('wrong');
        if (msgEl) { msgEl.style.color = 'var(--danger)'; msgEl.textContent = err.message; }
      }
    });

    box.querySelector('#a1-remove-rec-btn')?.addEventListener('click', async () => {
      const curr = box.querySelector('#a1-sec-curr-pass')?.value || '';
      const msgEl = box.querySelector('#a1-upd-rec-msg');
      try {
        await gam.updateAccountSecurity({ currentPassword: curr, removeRecovery: true });
        window.TIQuest.audio?.playEffect?.('select');
        showToastNotification('Pregunta de recuperación eliminada');
        renderProfileModalA1();
      } catch (err) {
        window.TIQuest.audio?.playEffect?.('wrong');
        if (msgEl) { msgEl.style.color = 'var(--danger)'; msgEl.textContent = err.message; }
      }
    });

    box.querySelectorAll('[data-pick-avatar]').forEach((btn) => {
      btn.addEventListener('click', () => {
        previewAvatarId = btn.getAttribute('data-pick-avatar');
        draftCustomPhoto = null;
        window.TIQuest.audio?.playEffect?.('select');
        renderProfileModalA1();
      });
    });

    const photoTrigger = box.querySelector('#a1-photo-trigger');
    const photoInput = box.querySelector('#a1-photo-input');
    const photoMsg = box.querySelector('#a1-photo-msg');
    if (photoTrigger && photoInput) {
      photoTrigger.addEventListener('click', () => photoInput.click());
      photoInput.addEventListener('change', async () => {
        const file = photoInput.files && photoInput.files[0];
        if (!file) return;
        try {
          if (photoMsg) photoMsg.textContent = '';
          const dataUrl = await processAvatarPhotoFile(file);
          draftCustomPhoto = dataUrl;
          if (modalTab === 'avatars') {
            gam.setCustomAvatarPhoto(dataUrl);
            showToastNotification('Foto personalizada aplicada a tu perfil');
          }
          window.TIQuest.audio?.playEffect?.('select');
          renderProfileModalA1();
        } catch (err) {
          if (photoMsg) photoMsg.textContent = err.message || 'Error al procesar imagen.';
        }
      });
    }

    box.querySelector('#a1-photo-clear')?.addEventListener('click', () => {
      draftCustomPhoto = null;
      if (modalTab === 'avatars') {
        gam.clearCustomAvatarPhoto();
        showToastNotification('Regresaste al avatar ilustrado');
      }
      window.TIQuest.audio?.playEffect?.('select');
      renderProfileModalA1();
    });

    box.querySelector('#a1-apply-avatar-current')?.addEventListener('click', () => {
      if (draftCustomPhoto) {
        gam.setCustomAvatarPhoto(draftCustomPhoto);
        showToastNotification('Foto guardada en tu perfil');
      } else {
        gam.setAvatar(selectedAvatar.id);
        showToastNotification(`Avatar cambiado a ${selectedAvatar.name}`);
      }
      window.TIQuest.audio?.playEffect?.('select');
      renderProfileModalA1();
    });

    box.querySelectorAll('[data-preview-frame]').forEach((btn) => {
      btn.addEventListener('click', () => {
        previewFrameId = btn.getAttribute('data-preview-frame');
        window.TIQuest.audio?.playEffect?.('select');
        renderProfileModalA1();
      });
    });

    box.querySelector('#a1-equip-preview-frame')?.addEventListener('click', () => {
      if (gam.equipFrame(activePreviewFrame.id)) {
        window.TIQuest.audio?.playEffect?.('correct');
        showToastNotification(`Marco equipado: ${activePreviewFrame.name}`);
        renderProfileModalA1();
      }
    });

    box.querySelector('#a1-goto-frame-topic')?.addEventListener('click', (e) => {
      const targetSec = e.currentTarget.getAttribute('data-frame-section') || 'section-course';
      const topicId = e.currentTarget.getAttribute('data-frame-topic');
      closeAllModals();
      if (targetSec === 'section-course' && topicId) {
        window.TIQuest.nav.navigateTo('section-course', { topic: topicId });
      } else {
        window.TIQuest.nav.navigateTo(targetSec);
      }
    });

    box.querySelector('#a1-create-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const nameVal = box.querySelector('#a1-new-name').value;
      const passVal = box.querySelector('#a1-new-pass').value;
      const passVal2 = box.querySelector('#a1-new-pass2')?.value || '';
      const useRec = Boolean(box.querySelector('#a1-new-use-recovery')?.checked);
      const secQ = useRec ? resolveSelectedQuestion(box, 'a1-new') : '';
      const secA = useRec ? (box.querySelector('#a1-new-a')?.value || '') : '';
      const msgEl = box.querySelector('#a1-create-msg');
      try {
        if (passVal.trim() && passVal !== passVal2) {
          throw new Error('La contraseña y su confirmación no coinciden.');
        }
        await gam.createAccount({
          name: nameVal,
          avatarId: selectedAvatar.id,
          password: passVal,
          customAvatarDataUrl: draftCustomPhoto || null,
          securityQuestion: secQ,
          securityAnswer: secA
        });
        createShowRecovery = false;
        window.TIQuest.audio?.playEffect?.('correct');
        closeAllModals();
        showToastNotification(`¡Bienvenido a TI Quest, ${nameVal.trim()}!`);
        refreshActiveViewOnProfileChange();
      } catch (err) {
        window.TIQuest.audio?.playEffect?.('wrong');
        if (msgEl) msgEl.textContent = err.message;
      }
    });

    box.querySelector('#a1-login-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const nameVal = box.querySelector('#a1-login-name').value;
      const passVal = box.querySelector('#a1-login-pass').value;
      const msgEl = box.querySelector('#a1-login-msg');
      const res = await gam.authenticate(nameVal, passVal);
      if (!res.ok) {
        window.TIQuest.audio?.playEffect?.('wrong');
        if (msgEl) msgEl.textContent = res.reason;
      } else {
        window.TIQuest.audio?.playEffect?.('correct');
        closeAllModals();
        showToastNotification(`Sesión iniciada: ${res.profile.name}`);
        refreshActiveViewOnProfileChange();
      }
    });

    box.querySelectorAll('[data-switch-prof]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const name = btn.getAttribute('data-switch-prof');
        const p = gam.profiles[name];
        if (p && p.auth) {
          loginDraftName = name;
          loginRecoveryMode = false;
          modalTab = 'login';
          renderProfileModalA1();
          return;
        }
        gam.setActiveProfile(name);
        closeAllModals();
        showToastNotification(`Perfil activo: ${name}`);
        refreshActiveViewOnProfileChange();
      });
    });

    box.querySelectorAll('[data-del-prof]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const name = btn.getAttribute('data-del-prof');
        gam.deleteProfile(name);
        renderProfileModalA1();
      });
    });

    box.querySelectorAll('[data-jump-share]').forEach((btn) => {
      btn.addEventListener('click', () => {
        modalTab = 'share';
        window.TIQuest.audio?.playEffect?.('tab');
        renderProfileModalA1();
      });
    });

    // --- Compartir Perfil: Tarjeta Canvas JPG, PDF y Link con QR ---
    const shareCanvas = box.querySelector('#profile-share-canvas');
    if (shareCanvas) {
      const shareUrl = buildProfileShareUrl(current.name);
      let cachedJpgUrl = '';
      renderShareableProfileCanvas(shareCanvas, current, gam, shareUrl).then((dataUrl) => {
        cachedJpgUrl = dataUrl;
      });

      const setShareStatus = (msg) => {
        const st = box.querySelector('#a1-share-status');
        if (st) st.textContent = msg;
      };

      box.querySelector('#a1-share-jpg')?.addEventListener('click', async () => {
        if (!cachedJpgUrl) {
          cachedJpgUrl = await renderShareableProfileCanvas(shareCanvas, current, gam, shareUrl);
        }
        if (!cachedJpgUrl) {
          setShareStatus('No se pudo generar el JPG.');
          return;
        }
        const safeName = (current.name || 'explorador').toLowerCase().replace(/[^a-z0-9_-]+/g, '-');
        const a = document.createElement('a');
        a.href = cachedJpgUrl;
        a.download = `tiquest-tarjeta-${safeName}.jpg`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.TIQuest.audio?.playEffect?.('correct');
        setShareStatus('✓ Tarjeta JPG descargada');
        showToastNotification(`Tarjeta JPG de ${current.name} descargada`);
      });

      box.querySelector('#a1-share-pdf')?.addEventListener('click', async () => {
        if (!cachedJpgUrl) {
          cachedJpgUrl = await renderShareableProfileCanvas(shareCanvas, current, gam, shareUrl);
        }
        window.TIQuest.audio?.playEffect?.('select');
        setShareStatus('✓ Abriendo vista PDF');
        exportProfileCardPDF(current, gam, shareUrl, cachedJpgUrl);
      });

      const copyInviteLink = async () => {
        const inp = box.querySelector('#a1-share-link-input');
        let copied = false;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(shareUrl);
            copied = true;
          }
        } catch (_) {
          copied = false;
        }
        if (!copied && inp) {
          inp.select();
          inp.setSelectionRange(0, shareUrl.length);
          try {
            copied = document.execCommand('copy');
          } catch (_) {
            copied = false;
          }
        }
        window.TIQuest.audio?.playEffect?.('correct');
        setShareStatus(copied ? '✓ Enlace copiado' : 'Enlace listo abajo');
        showToastNotification(copied ? 'Enlace e invitación copiados al portapapeles' : 'Enlace listo para compartir');
      };

      box.querySelector('#a1-share-copy')?.addEventListener('click', copyInviteLink);
      box.querySelector('#a1-share-link-input')?.addEventListener('click', (e) => {
        e.currentTarget.select();
      });
    }
  }

  function refreshActiveViewOnProfileChange() {
    const cur = window.TIQuest.nav?.currentSection;
    if (cur === 'section-course') window.TIQuest.curriculum?.render();
    else if (cur === 'section-arcade') window.TIQuest.minigames?.renderArcadeHub();
    else if (cur === 'section-labs') window.TIQuest.labs?.render();
    else if (cur === 'section-gallery') window.TIQuest.modules?.renderGallery();
    else if (cur === 'section-ranked') window.TIQuest.nav?.renderLeaderboard();
  }

  // =========================================================================
  // NOTIFICACIONES VISUALES
  // =========================================================================
  function showFloatingXP(amount, reason) {
    const bubble = document.createElement('div');
    bubble.style.cssText = 'position:fixed; top:84px; right:22px; z-index:10000; background:linear-gradient(180deg,#74C71F,#52A70F); color:#132C03; font-weight:900; font-size:14px; padding:8px 16px; border-radius:999px; border:2px solid #2A5B05; box-shadow:0 6px 18px rgba(42,91,5,0.3); pointer-events:none; transition:transform 1.1s ease-out, opacity 1.1s ease-out;';
    bubble.innerHTML = `+${amount} pts ${reason ? `<small style="font-weight:700;">· ${escapeHtml(reason)}</small>` : ''}`;
    document.body.appendChild(bubble);
    requestAnimationFrame(() => {
      bubble.style.transform = 'translateY(-36px)';
      bubble.style.opacity = '0';
    });
    setTimeout(() => bubble.remove(), 1150);
  }

  function showToastNotification(message) {
    const toast = document.createElement('div');
    toast.setAttribute('role', 'status');
    toast.style.cssText = 'position:fixed; bottom:24px; left:24px; z-index:9999; background:#1E3538; border:2px solid #FFE247; color:#FFFFFF; padding:10px 18px; border-radius:12px; box-shadow:0 8px 24px rgba(0,0,0,0.28); font-size:13.5px; font-weight:700; transition:opacity 0.4s;';
    toast.innerHTML = `✨ ${escapeHtml(message)}`;
    document.body.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      setTimeout(() => toast.remove(), 400);
    }, 3000);
  }

  // Cola de notificaciones estilo logro de Steam tematizada con TIQuest
  const ACHIEVEMENT_QUEUE = [];
  const MAX_VISIBLE_ACHIEVEMENTS = 3;

  function ensureAchievementStack() {
    let stack = document.getElementById('ti-steam-achievement-stack');
    if (!stack) {
      stack = document.createElement('div');
      stack.id = 'ti-steam-achievement-stack';
      stack.className = 'ti-ach-stack';
      stack.setAttribute('aria-live', 'polite');
      stack.setAttribute('aria-atomic', 'false');
      document.body.appendChild(stack);
    }
    return stack;
  }

  function _drainAchievementQueue() {
    const stack = ensureAchievementStack();
    while (stack.children.length < MAX_VISIBLE_ACHIEVEMENTS && ACHIEVEMENT_QUEUE.length > 0) {
      const item = ACHIEVEMENT_QUEUE.shift();
      _renderAchievementCard(stack, item);
    }
  }

  function _renderAchievementCard(stack, detail) {
    const gam = window.TIQuest.gamification;
    const profile = gam ? gam.getProfile() : null;
    const kind = detail.kind || (detail.frameId ? 'frame' : detail.badgeId ? 'badge' : 'reward');
    const kicker = detail.kicker || (
      kind === 'frame' ? '✨ MARCO DESBLOQUEADO' :
      kind === 'badge' ? '🏅 MEDALLA OBTENIDA' :
      kind === 'rank' ? '👑 NUEVO RANGO' :
      kind === 'module' ? '🎓 MÓDULO COMPLETADO' :
      '🏆 LOGRO DESBLOQUEADO'
    );
    const title = detail.title || detail.message || '¡Nueva recompensa!';
    const desc = detail.description || '';
    const duration = detail.durationMs || 5400;

    let iconStageHtml = `<div class="ti-ach-emblem">${escapeHtml(detail.icon || '🏆')}</div>`;
    if (kind === 'frame' && detail.frameId && gam && profile) {
      iconStageHtml = `<div class="ti-ach-avatar-stage">${gam.renderFramedAvatar(profile, 34, detail.frameId, profile.customAvatarDataUrl)}</div>`;
    }

    const canQuickEquip = kind === 'frame' && detail.frameId && gam && profile && profile.equippedFrame !== detail.frameId;

    const card = document.createElement('div');
    card.className = `ti-ach-toast kind-${kind}`;
    card.setAttribute('role', 'status');
    card.innerHTML = `
      <div class="ti-ach-shine" aria-hidden="true"></div>
      <div class="ti-ach-inner">
        <div class="ti-ach-icon-box">${iconStageHtml}</div>
        <div class="ti-ach-copy">
          <div class="ti-ach-kicker">${escapeHtml(kicker)}</div>
          <div class="ti-ach-title">${escapeHtml(title)}</div>
          ${desc ? `<div class="ti-ach-desc">${escapeHtml(desc)}</div>` : ''}
          ${canQuickEquip || kind === 'badge' || kind === 'frame' ? `
            <div class="ti-ach-actions">
              ${canQuickEquip ? `<button type="button" class="ti-ach-action-btn primary" data-ach-equip="${escapeHtml(detail.frameId)}">Equipar ahora</button>` : ''}
              <button type="button" class="ti-ach-action-btn" data-ach-open="${kind === 'frame' ? 'avatars' : 'share'}">${kind === 'frame' ? 'Ver marcos' : 'Ver logros'}</button>
            </div>
          ` : ''}
        </div>
        <button type="button" class="ti-ach-close" aria-label="Cerrar notificación">×</button>
      </div>
      <div class="ti-ach-timer-track"><div class="ti-ach-timer-fill" style="animation-duration:${duration}ms;"></div></div>
    `;

    let closed = false;
    let remaining = duration;
    let startedAt = Date.now();
    let timerId = null;

    const dismiss = () => {
      if (closed) return;
      closed = true;
      clearTimeout(timerId);
      card.classList.add('is-leaving');
      setTimeout(() => {
        card.remove();
        _drainAchievementQueue();
      }, 280);
    };

    const scheduleDismiss = (ms) => {
      clearTimeout(timerId);
      startedAt = Date.now();
      remaining = ms;
      timerId = setTimeout(dismiss, ms);
    };

    card.addEventListener('mouseenter', () => {
      if (closed) return;
      clearTimeout(timerId);
      remaining = Math.max(800, remaining - (Date.now() - startedAt));
      card.classList.add('is-paused');
    });

    card.addEventListener('mouseleave', () => {
      if (closed) return;
      card.classList.remove('is-paused');
      scheduleDismiss(remaining);
    });

    card.querySelector('.ti-ach-close')?.addEventListener('click', (ev) => {
      ev.stopPropagation();
      dismiss();
    });

    card.querySelector('[data-ach-equip]')?.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const fid = ev.currentTarget.getAttribute('data-ach-equip');
      if (gam && gam.equipFrame(fid)) {
        window.TIQuest.audio?.playEffect?.('correct');
        ev.currentTarget.textContent = 'Equipado ✓';
        ev.currentTarget.disabled = true;
        showToastNotification(`Marco equipado: ${title}`);
      }
    });

    card.querySelector('[data-ach-open]')?.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const targetTab = ev.currentTarget.getAttribute('data-ach-open') || 'share';
      if (kind === 'frame' && detail.frameId) {
        previewFrameId = detail.frameId;
      }
      dismiss();
      showProfileModal(targetTab);
    });

    stack.appendChild(card);
    requestAnimationFrame(() => card.classList.add('is-visible'));
    scheduleDismiss(duration);
  }

  function showAchievementPopup(detail = {}) {
    if (!detail || (!detail.title && !detail.message)) return;
    ACHIEVEMENT_QUEUE.push(detail);
    _drainAchievementQueue();
  }

  window.TIQuest.app = { showToastNotification, showAchievementPopup };

  // =========================================================================
  // EVENTOS GLOBALES
  // =========================================================================
  function setupEventListeners() {
    window.addEventListener('tiquest:xp-added', (e) => {
      const data = e.detail || {};
      showFloatingXP(data.amount || 15, data.reason || '');
      window.TIQuest.gamification?.updateHeaderUI();
    });

    window.addEventListener('tiquest:achievement', (e) => {
      const detail = e.detail || {};
      showAchievementPopup(detail);
    });

    window.addEventListener('tiquest:rank-up', (e) => {
      const detail = e.detail || {};
      showAchievementPopup({
        kind: 'rank',
        kicker: '👑 NUEVO RANGO ALCANZADO',
        title: detail.newRank || 'Nuevo rango TI',
        description: detail.oldRank ? `Ascendiste desde ${detail.oldRank}` : '¡Tu experiencia sigue creciendo!',
        icon: detail.newRankIcon || '🏆'
      });
    });

    document.getElementById('btn-home')?.addEventListener('click', () => window.TIQuest.nav.navigateTo('section-home'));
    document.getElementById('btn-back')?.addEventListener('click', () => window.TIQuest.nav.goBack());
    document.getElementById('btn-forward')?.addEventListener('click', () => window.TIQuest.nav.goForward());
    document.getElementById('btn-change-user')?.addEventListener('click', () => showProfileModal('login'));

    // Botón Ayuda / WCAG 2.2 y Botón Configuración (Engranaje)
    document.getElementById('btn-help')?.addEventListener('click', () => openModalBox('modal-help'));
    document.getElementById('modal-help-close')?.addEventListener('click', closeAllModals);
    document.getElementById('btn-settings')?.addEventListener('click', () => {
      window.TIQuest.settings?.openModal();
    });

    const rmToggle = document.getElementById('toggle-reduced-motion');
    if (rmToggle) {
      const saved = localStorage.getItem('tiquest_reduced_motion') === 'true';
      rmToggle.checked = saved;
      document.body.classList.toggle('reduced-motion', saved);
      rmToggle.addEventListener('change', () => {
        if (window.TIQuest.settings) {
          window.TIQuest.settings.update({ reducedMotion: rmToggle.checked });
        } else {
          document.body.classList.toggle('reduced-motion', rmToggle.checked);
          localStorage.setItem('tiquest_reduced_motion', String(rmToggle.checked));
        }
      });
    }

    // Audio toggle (sincronizado con Settings)
    const btnAudio = document.getElementById('btn-audio');
    if (btnAudio) {
      btnAudio.addEventListener('click', () => {
        const currentSounds = window.TIQuest.settings ? window.TIQuest.settings.getState().soundEffects : !btnAudio.classList.contains('muted');
        const nextActive = !currentSounds;
        if (window.TIQuest.settings) {
          window.TIQuest.settings.update({ soundEffects: nextActive });
        } else {
          btnAudio.classList.toggle('muted', !nextActive);
          btnAudio.title = nextActive ? 'Silenciar Audio' : 'Activar Audio';
          window.TIQuest.audio?.setMuted?.(!nextActive);
        }
        if (!nextActive) window.TIQuest.tts?.stop?.();
        showToastNotification(nextActive ? 'Audio activado' : 'Audio silenciado');
      });
    }

    // La Chispa del Día (366 curiosidades anuales + rotación diaria + atajo secreto Ctrl+K)
    const getChispasList = () => (
      Array.isArray(window.TIQuest.CHISPAS_DEL_DIA) && window.TIQuest.CHISPAS_DEL_DIA.length > 0
        ? window.TIQuest.CHISPAS_DEL_DIA
        : CHISPAS
    );
    let chispaIdx = typeof window.TIQuest.getDailyChispaIndex === 'function'
      ? window.TIQuest.getDailyChispaIndex()
      : 0;
    let manualChispaChanged = false;
    let lastDayToken = new Date().toDateString();

    const renderCurrentChispa = () => {
      const list = getChispasList();
      if (!list.length) return;
      chispaIdx = ((chispaIdx % list.length) + list.length) % list.length;
      const el = document.getElementById('chispa-text');
      if (el) el.textContent = list[chispaIdx];
    };

    const advanceChispa = () => {
      const list = getChispasList();
      if (!list.length) return;
      manualChispaChanged = true;
      chispaIdx = (chispaIdx + 1) % list.length;
      renderCurrentChispa();
      window.TIQuest.audio?.playEffect?.('select');
    };

    renderCurrentChispa();
    document.getElementById('btn-chispa-next')?.addEventListener('click', advanceChispa);

    // Cambio automático cuando inicia un nuevo día sin recargar la página
    setInterval(() => {
      const todayToken = new Date().toDateString();
      if (todayToken !== lastDayToken) {
        lastDayToken = todayToken;
        manualChispaChanged = false;
        chispaIdx = typeof window.TIQuest.getDailyChispaIndex === 'function'
          ? window.TIQuest.getDailyChispaIndex()
          : 0;
        renderCurrentChispa();
      } else if (!manualChispaChanged && typeof window.TIQuest.getDailyChispaIndex === 'function') {
        const expected = window.TIQuest.getDailyChispaIndex();
        if (expected !== chispaIdx) {
          chispaIdx = expected;
          renderCurrentChispa();
        }
      }
    }, 60000);

    // Delegación global de sonido suave al pasar el mouse (hover en módulos, tarjetas y botones)
    let lastHoverTarget = null;
    let lastHoverTs = 0;
    const HOVER_SELECTOR = [
      '.hero-tile-card',
      '.sidebar-topic-btn',
      '.level-tab-card:not(:disabled)',
      '.arcade-game-card',
      '.a1-avatar-tile',
      '.frame-choice-card',
      '.settings-tab-btn',
      '.settings-choice-card',
      '.btn-hero-cta',
      '.btn-circle-nav',
      '.footer-link-btn',
      '.btn:not(:disabled)'
    ].join(', ');

    document.addEventListener('mouseover', (e) => {
      const target = e.target && e.target.closest ? e.target.closest(HOVER_SELECTOR) : null;
      if (!target) {
        lastHoverTarget = null;
        return;
      }
      if (target === lastHoverTarget) return;
      lastHoverTarget = target;
      const now = Date.now();
      if (now - lastHoverTs < 70) return;
      lastHoverTs = now;
      window.TIQuest.audio?.playEffect?.('hover');
    }, { passive: true });

    // Delegación global de clics [data-section] y [data-game]
    document.addEventListener('click', (e) => {
      const gameTarget = e.target.closest('[data-game]');
      if (gameTarget) {
        window.TIQuest.minigames?.startGame(gameTarget.getAttribute('data-game'));
        return;
      }

      const secTarget = e.target.closest('[data-section]');
      if (secTarget) {
        const targetSection = secTarget.getAttribute('data-section');
        const topic = secTarget.getAttribute('data-topic');
        const lab = secTarget.getAttribute('data-lab');
        window.TIQuest.nav.navigateTo(targetSection, { topic, lab });
      }
    });

    // Cerrar modales con clic fuera o Escape
    document.getElementById('modal-overlay')?.addEventListener('click', (e) => {
      if (e.target.id === 'modal-overlay') closeAllModals();
    });

    window.addEventListener('keydown', (e) => {
      if (e.ctrlKey && !e.altKey && !e.metaKey && String(e.key).toLowerCase() === 'k') {
        e.preventDefault();
        advanceChispa();
        return;
      }
      if (e.key === 'Escape') {
        closeAllModals();
        document.getElementById('search-results')?.classList.add('hidden');
      }
      if (e.altKey && e.key === 'ArrowLeft') {
        e.preventDefault();
        window.TIQuest.nav.goBack();
      }
      if (e.altKey && e.key === 'ArrowRight') {
        e.preventDefault();
        window.TIQuest.nav.goForward();
      }
    });
  }

  function launchThemeLandingCurtains() {
    if (!document.body || document.getElementById('tiquest-landing-reveal')) return;

    const settings = window.TIQuest.settings;
    const state = settings ? settings.getState() : { theme: 'classic', reducedMotion: false };
    const theme = state.theme || 'classic';
    const isReduced = Boolean(
      state.reducedMotion ||
      document.body.classList.contains('reduced-motion') ||
      (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    );
    if (isReduced) return;

    const THEME_LABELS = {
      classic: { pill: '🌿 Encarta Clásico', sub: 'Enciclopedia Interactiva de Tecnología' },
      frutiger: { pill: '💧 Frutiger Aero · XP', sub: 'Cristal Aqua, Bliss y experiencia interactiva' },
      warm: { pill: '📜 Lectura Cálida', sub: 'Edición pergamino suave de estudio' },
      dark: { pill: '🌙 Modo Nocturno', sub: 'Entorno oscuro de alto confort visual' },
      contrast: { pill: '⚡ Alto Contraste', sub: 'Máxima nitidez accesible WCAG' }
    };
    const themeMeta = THEME_LABELS[theme] || THEME_LABELS.classic;
    const profile = window.TIQuest.gamification?.getProfile?.();
    const hasCustomName = profile && profile.name && !(profile.isGuest && profile.name === 'Explorador');
    const welcomeTitle = hasCustomName ? `¡Hola de nuevo, ${profile.name}!` : '¡Bienvenido a TI Quest!';

    const overlay = document.createElement('div');
    overlay.id = 'tiquest-landing-reveal';
    overlay.className = `landing-curtain-overlay theme-${theme}`;
    overlay.setAttribute('aria-hidden', 'true');
    overlay.innerHTML = `
      <div class="landing-curtain-half curtain-left"></div>
      <div class="landing-curtain-half curtain-right"></div>
      <div class="landing-center-crest">
        <div class="landing-crest-orb">
          <svg viewBox="0 0 64 64" width="44" height="44" aria-hidden="true">
            <path d="M32 10 L37.5 26.5 L54 32 L37.5 37.5 L32 54 L26.5 37.5 L10 32 L26.5 26.5 Z" fill="#FFF066"/>
          </svg>
        </div>
        <span class="landing-crest-theme">${escapeHtml(themeMeta.pill)}</span>
        <h2 class="landing-crest-title">${escapeHtml(welcomeTitle)}</h2>
        <p class="landing-crest-sub">${escapeHtml(themeMeta.sub)}</p>
        <div class="landing-progress-track"><div class="landing-progress-fill"></div></div>
        <div class="landing-skip-hint">Abriendo tu espacio... (clic para entrar ya)</div>
      </div>
    `;
    document.body.appendChild(overlay);

    let opened = false;
    let removed = false;
    const cleanup = () => {
      if (removed) return;
      removed = true;
      overlay.remove();
    };
    const openCurtains = () => {
      if (opened) return;
      opened = true;
      overlay.classList.add('is-opening');
      setTimeout(cleanup, 820);
    };

    overlay.addEventListener('click', openCurtains);
    const onKey = (e) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        openCurtains();
        window.removeEventListener('keydown', onKey);
      }
    };
    window.addEventListener('keydown', onKey);

    setTimeout(() => {
      window.removeEventListener('keydown', onKey);
      openCurtains();
    }, 820);
  }

  function parseHashNavigation() {
    try {
      const rawHash = String(window.location.hash || '').replace(/^#/, '').trim();
      if (!rawHash) return false;
      const parts = rawHash.split('&');
      const sectionCandidate = parts[0];
      const params = {};
      for (let i = 1; i < parts.length; i++) {
        const [k, v] = parts[i].split('=');
        if (k) params[decodeURIComponent(k)] = decodeURIComponent(v || '');
      }
      if (sectionCandidate && document.getElementById(sectionCandidate)) {
        if (sectionCandidate === 'section-ar' && params.model && window.TIQuest.ar) {
          if (window.TIQuest.nav.initialized['section-ar']) {
            window.TIQuest.nav.navigateTo('section-ar');
            window.TIQuest.ar.selectModel?.(params.model);
          } else {
            window.TIQuest.ar.pendingModelKey = params.model;
            window.TIQuest.nav.navigateTo('section-ar');
          }
          return true;
        }
        window.TIQuest.nav.navigateTo(sectionCandidate);
        return true;
      }
    } catch (_) {}
    return false;
  }

  document.addEventListener('DOMContentLoaded', () => {
    window.TIQuest.settings?.applyAll?.();
    launchThemeLandingCurtains();
    window.TIQuest.gamification?.updateHeaderUI();
    setupSearch();
    setupEventListeners();
    if (!parseHashNavigation()) {
      window.TIQuest.nav.navigateTo('section-home');
    }
    window.addEventListener('hashchange', () => {
      parseHashNavigation();
    });
    try {
      const params = new URLSearchParams(window.location.search);
      const inv = (params.get('invite') || '').trim();
      if (inv) {
        setTimeout(() => {
          showToastNotification(`✨ ${inv} te invitó a explorar TI Quest · ¡Elige un módulo para empezar!`);
        }, 450);
      }
    } catch (_) {
      // Ignorar URL inválida
    }
  });
})();
