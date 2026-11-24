/**
 * TI Quest - Sistema de Gamificación
 * Gestión de perfiles, experiencia (XP), rangos, medallas, logros,
 * seguimiento de minijuegos / RA / RV y tabla de clasificación (Leaderboard).
 * Almacenamiento persistente en localStorage y eventos en tiempo real.
 */

(function () {
  'use strict';

  // Asegurar espacio de nombres global
  window.TIQuest = window.TIQuest || {};

  const STORAGE_KEY_PROFILES = 'tiquest_profiles';
  const STORAGE_KEY_ACTIVE = 'tiquest_active';

  // Definición de rangos según la escala de XP
  const RANKS = [
    { min: 0, max: 299, name: 'Explorador Novato', icon: '🌱', next: 300 },
    { min: 300, max: 699, name: 'Técnico Binario', icon: '⚙️', next: 700 },
    { min: 700, max: 1299, name: 'Especialista de Sistemas', icon: '💻', next: 1300 },
    { min: 1300, max: 1999, name: 'Guardián de la Red', icon: '🛡️', next: 2000 },
    { min: 2000, max: Infinity, name: 'Maestro Supremo TI Quest', icon: '👑', next: 2000 }
  ];

  // Definición de medallas y logros oficiales
  const BADGES = {
    'quest1-master': {
      id: 'quest1-master',
      name: 'Maestro del Hardware y los SO',
      icon: '🏅',
      description: 'Aprobaste la Quest del Módulo 1'
    },
    'quest2-guardian': {
      id: 'quest2-guardian',
      name: 'Guardián de las Redes y la Ciberseguridad',
      icon: '🛡️',
      description: 'Aprobaste la Quest del Módulo 2'
    },
    'vr-explorer': {
      id: 'vr-explorer',
      name: 'Explorador Inmersivo del Data Center',
      icon: '🌐',
      description: 'Completaste los 5 hotspots en RV 360°'
    },
    'ar-architect': {
      id: 'ar-architect',
      name: 'Arquitecto 3D en Realidad Aumentada',
      icon: '🔎',
      description: 'Inspeccionaste los 3 modelos 3D y sus etiquetas en RA'
    },
    'arcade-champion': {
      id: 'arcade-champion',
      name: 'Campeón de los 10 Minijuegos',
      icon: '🕹️',
      description: 'Completaste los 10 minijuegos al menos una vez'
    }
  };

  class Gamification {
    constructor() {
      this.profiles = {};
      this.activeProfileName = null;

      this._loadAllData();
      this._seedDataIfEmpty();

      // Actualizar interfaz cuando el DOM esté listo
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => this.updateHeaderUI());
      } else {
        this.updateHeaderUI();
      }
    }

    /**
     * Helper para disparar eventos CustomEvent en document
     */
    _dispatch(eventName, detail) {
      try {
        const evt = new CustomEvent(eventName, { detail, bubbles: true });
        document.dispatchEvent(evt);
      } catch (e) {
        console.warn(`Error al disparar evento ${eventName}:`, e);
      }
    }

    /**
     * Carga de perfiles y perfil activo desde localStorage
     */
    _loadAllData() {
      try {
        const rawProfiles = localStorage.getItem(STORAGE_KEY_PROFILES);
        this.profiles = rawProfiles ? JSON.parse(rawProfiles) : {};
      } catch (e) {
        console.error('Error al leer perfiles de localStorage:', e);
        this.profiles = {};
      }

      try {
        this.activeProfileName = localStorage.getItem(STORAGE_KEY_ACTIVE) || null;
      } catch (e) {
        this.activeProfileName = null;
      }
    }

    /**
     * Guarda el estado completo en localStorage
     */
    _saveAllData() {
      try {
        localStorage.setItem(STORAGE_KEY_PROFILES, JSON.stringify(this.profiles));
        if (this.activeProfileName) {
          localStorage.setItem(STORAGE_KEY_ACTIVE, this.activeProfileName);
        } else {
          localStorage.removeItem(STORAGE_KEY_ACTIVE);
        }
      } catch (e) {
        console.error('Error guardando datos de gamificación:', e);
      }
    }

    /**
     * Inicializa datos de ejemplo si no existe ningún perfil
     */
    _seedDataIfEmpty() {
      if (Object.keys(this.profiles).length === 0) {
        const now = new Date().toISOString();

        const seeds = {
          'Carlos M.': {
            name: 'Carlos M.',
            xp: 350,
            badges: [],
            completedMinigames: ['minigame-1', 'minigame-2'],
            completedQuests: [],
            exploredAR: ['cpu'],
            exploredVR: ['rack-1'],
            createdAt: now,
            lastPlayed: now
          },
          'Ana R.': {
            name: 'Ana R.',
            xp: 620,
            badges: ['quest1-master'],
            completedMinigames: ['minigame-1', 'minigame-3', 'minigame-4'],
            completedQuests: ['quest-1'],
            exploredAR: ['cpu', 'ram'],
            exploredVR: ['rack-1', 'rack-2'],
            createdAt: now,
            lastPlayed: now
          },
          'Diego L.': {
            name: 'Diego L.',
            xp: 890,
            badges: ['ar-architect'],
            completedMinigames: ['minigame-1', 'minigame-2', 'minigame-5', 'minigame-6'],
            completedQuests: [],
            exploredAR: ['cpu', 'ram', 'motherboard'],
            exploredVR: ['rack-1', 'cooling'],
            createdAt: now,
            lastPlayed: now
          },
          'María V.': {
            name: 'María V.',
            xp: 1150,
            badges: ['quest1-master', 'vr-explorer'],
            completedMinigames: ['minigame-1', 'minigame-2', 'minigame-3', 'minigame-7', 'minigame-8'],
            completedQuests: ['quest-1'],
            exploredAR: ['cpu', 'ram'],
            exploredVR: ['rack-1', 'rack-2', 'cooling', 'ups', 'router'],
            createdAt: now,
            lastPlayed: now
          }
        };

        this.profiles = seeds;
        this.activeProfileName = 'Carlos M.';
        this._saveAllData();
      }

      // Si no hay perfil activo o el guardado no existe, seleccionar el primero disponible
      if (!this.activeProfileName || !this.profiles[this.activeProfileName]) {
        const names = Object.keys(this.profiles);
        if (names.length > 0) {
          this.activeProfileName = names[0];
          this._saveAllData();
        }
      }
    }

    /* =========================================================================
       GESTIÓN DE PERFILES
       ========================================================================= */

    /**
     * Crea un nuevo perfil de usuario y lo establece como activo
     */
    createProfile(name) {
      const cleanName = (name || '').trim();
      if (!cleanName) {
        throw new Error('El nombre de perfil no puede estar vacío');
      }

      if (this.profiles[cleanName]) {
        this.setActiveProfile(cleanName);
        return this.profiles[cleanName];
      }

      const now = new Date().toISOString();
      const newProfile = {
        name: cleanName,
        xp: 0,
        badges: [],
        completedMinigames: [],
        completedQuests: [],
        exploredAR: [],
        exploredVR: [],
        createdAt: now,
        lastPlayed: now
      };

      this.profiles[cleanName] = newProfile;
      this.activeProfileName = cleanName;
      this._saveAllData();

      this._dispatch('tiquest:profile-changed', { profile: newProfile });
      this.updateHeaderUI();
      return newProfile;
    }

    /**
     * Carga un perfil existente
     */
    loadProfile(name) {
      if (this.profiles[name]) {
        this.setActiveProfile(name);
        return this.profiles[name];
      }
      return null;
    }

    /**
     * Obtiene el perfil actualmente activo
     */
    getProfile() {
      if (!this.activeProfileName || !this.profiles[this.activeProfileName]) {
        const names = Object.keys(this.profiles);
        if (names.length > 0) {
          this.activeProfileName = names[0];
        } else {
          return this.createProfile('Estudiante');
        }
      }
      return this.profiles[this.activeProfileName];
    }

    /**
     * Lista de nombres de todos los perfiles registrados
     */
    getProfileNames() {
      return Object.keys(this.profiles);
    }

    /**
     * Cambia el perfil activo
     */
    setActiveProfile(name) {
      if (this.profiles[name]) {
        this.activeProfileName = name;
        this.profiles[name].lastPlayed = new Date().toISOString();
        this._saveAllData();
        this._dispatch('tiquest:profile-changed', { profile: this.profiles[name] });
        this.updateHeaderUI();
        return true;
      }
      return false;
    }

    /**
     * Elimina un perfil existente
     */
    deleteProfile(name) {
      if (this.profiles[name]) {
        delete this.profiles[name];
        if (this.activeProfileName === name) {
          const names = Object.keys(this.profiles);
          this.activeProfileName = names.length > 0 ? names[0] : null;
        }
        this._saveAllData();
        this._seedDataIfEmpty();
        this._dispatch('tiquest:profile-changed', { profile: this.getProfile() });
        this.updateHeaderUI();
        return true;
      }
      return false;
    }

    /* =========================================================================
       XP Y RANGOS
       ========================================================================= */

    /**
     * Añade experiencia al perfil activo, evalúa subida de rango y logros
     */
    addXP(amount, reason = '') {
      const profile = this.getProfile();
      const numAmount = Math.max(0, parseInt(amount, 10) || 0);
      if (numAmount === 0) return profile.xp;

      const oldXp = profile.xp || 0;
      const oldRankObj = this._getRankObject(oldXp);

      profile.xp = oldXp + numAmount;
      profile.lastPlayed = new Date().toISOString();
      this._saveAllData();

      const newRankObj = this._getRankObject(profile.xp);

      // Evento de XP añadida
      this._dispatch('tiquest:xp-added', {
        amount: numAmount,
        total: profile.xp,
        reason: reason || 'Actividad completada'
      });

      // Evaluar subida de rango
      if (newRankObj.name !== oldRankObj.name) {
        if (window.TIQuest && window.TIQuest.audio && typeof window.TIQuest.audio.playEffect === 'function') {
          window.TIQuest.audio.playEffect('rank-up');
        }
        this._dispatch('tiquest:rank-up', {
          newRank: newRankObj.name,
          oldRank: oldRankObj.name,
          newRankIcon: newRankObj.icon
        });
      }

      this.checkAchievements();
      this.updateHeaderUI();
      return profile.xp;
    }

    /**
     * Busca la definición de rango correspondiente a una cantidad de XP
     */
    _getRankObject(xp) {
      const val = Math.max(0, xp || 0);
      for (const r of RANKS) {
        if (val >= r.min && val <= r.max) {
          return r;
        }
      }
      return RANKS[RANKS.length - 1];
    }

    /**
     * Obtiene el nombre del rango actual
     */
    getRank(xp = null) {
      const val = xp !== null ? xp : this.getProfile().xp;
      return this._getRankObject(val).name;
    }

    /**
     * Obtiene el ícono y datos del rango actual
     */
    getRankInfo(xp = null) {
      const val = xp !== null ? xp : this.getProfile().xp;
      return this._getRankObject(val);
    }

    /**
     * Obtiene la cantidad de XP necesaria para alcanzar el siguiente rango
     */
    getNextRankXP(xp = null) {
      const val = xp !== null ? xp : this.getProfile().xp;
      const rank = this._getRankObject(val);
      return rank.next;
    }

    /**
     * Calcula el progreso (0.0 a 1.0) hacia el siguiente rango
     */
    getRankProgress(xp = null) {
      const val = xp !== null ? xp : this.getProfile().xp;
      const rank = this._getRankObject(val);

      if (rank.max === Infinity || rank.next === rank.min) {
        return 1.0;
      }

      const bracketSpan = rank.next - rank.min;
      const progressInBracket = val - rank.min;
      return Math.max(0, Math.min(1, progressInBracket / bracketSpan));
    }

    /* =========================================================================
       MEDALLAS Y LOGROS
       ========================================================================= */

    /**
     * Otorga una medalla al usuario si no la posee aún
     */
    awardBadge(badgeId) {
      const badge = BADGES[badgeId];
      if (!badge) {
        console.warn(`Medalla no reconocida: ${badgeId}`);
        return false;
      }

      const profile = this.getProfile();
      profile.badges = profile.badges || [];

      if (!profile.badges.includes(badgeId)) {
        profile.badges.push(badgeId);
        profile.lastPlayed = new Date().toISOString();
        this._saveAllData();

        // Efecto de audio de fanfarria
        if (window.TIQuest && window.TIQuest.audio && typeof window.TIQuest.audio.playEffect === 'function') {
          window.TIQuest.audio.playEffect('fanfare');
        }

        // Despachar eventos
        this._dispatch('tiquest:badge-earned', { badgeId, badge });
        this._dispatch('tiquest:achievement', {
          title: badge.name,
          description: badge.description,
          icon: badge.icon
        });

        this.updateHeaderUI();
        return true;
      }

      return false;
    }

    /**
     * Verifica si el perfil activo tiene una medalla específica
     */
    hasBadge(badgeId) {
      const profile = this.getProfile();
      return Array.isArray(profile.badges) && profile.badges.includes(badgeId);
    }

    /**
     * Obtiene la lista completa de objetos de medallas obtenidas
     */
    getBadges() {
      const profile = this.getProfile();
      const earned = profile.badges || [];
      return earned.map((id) => BADGES[id] || { id, name: id, icon: '🏅', description: '' });
    }

    /**
     * Obtiene todas las definiciones posibles de medallas
     */
    getAllBadgeDefinitions() {
      return { ...BADGES };
    }

    /* =========================================================================
       SEGUIMIENTO DE PROGRESO (TRACKING)
       ========================================================================= */

    /**
     * Registra un minijuego como completado
     */
    markMinigameCompleted(gameId) {
      if (!gameId) return;
      const profile = this.getProfile();
      profile.completedMinigames = profile.completedMinigames || [];

      if (!profile.completedMinigames.includes(gameId)) {
        profile.completedMinigames.push(gameId);
        profile.lastPlayed = new Date().toISOString();
        this._saveAllData();
        this.checkAchievements();
      }
    }

    isMinigameCompleted(gameId) {
      const profile = this.getProfile();
      return Array.isArray(profile.completedMinigames) && profile.completedMinigames.includes(gameId);
    }

    getCompletedMinigames() {
      return [...(this.getProfile().completedMinigames || [])];
    }

    /**
     * Registra una Quest completada
     */
    markQuestCompleted(questId) {
      if (!questId) return;
      const profile = this.getProfile();
      profile.completedQuests = profile.completedQuests || [];

      if (!profile.completedQuests.includes(questId)) {
        profile.completedQuests.push(questId);
        profile.lastPlayed = new Date().toISOString();
        this._saveAllData();
      }

      if (questId === 'quest-1' || questId === 'quest1') {
        this.awardBadge('quest1-master');
      } else if (questId === 'quest-2' || questId === 'quest2') {
        this.awardBadge('quest2-guardian');
      }

      this.checkAchievements();
    }

    isQuestCompleted(questId) {
      const profile = this.getProfile();
      return Array.isArray(profile.completedQuests) && profile.completedQuests.includes(questId);
    }

    /**
     * Registra un elemento de Realidad Aumentada o Virtual explorado
     * @param {'ar'|'vr'} type
     * @param {string} itemId
     */
    markExplored(type, itemId) {
      if (!type || !itemId) return;
      const profile = this.getProfile();

      if (type === 'ar') {
        profile.exploredAR = profile.exploredAR || [];
        if (!profile.exploredAR.includes(itemId)) {
          profile.exploredAR.push(itemId);
          profile.lastPlayed = new Date().toISOString();
          this._saveAllData();
        }
      } else if (type === 'vr') {
        profile.exploredVR = profile.exploredVR || [];
        if (!profile.exploredVR.includes(itemId)) {
          profile.exploredVR.push(itemId);
          profile.lastPlayed = new Date().toISOString();
          this._saveAllData();
        }
      }

      this.checkAchievements();
    }

    isExplored(type, itemId) {
      const profile = this.getProfile();
      if (type === 'ar') {
        return Array.isArray(profile.exploredAR) && profile.exploredAR.includes(itemId);
      } else if (type === 'vr') {
        return Array.isArray(profile.exploredVR) && profile.exploredVR.includes(itemId);
      }
      return false;
    }

    getExploredCount(type) {
      const profile = this.getProfile();
      if (type === 'ar') return (profile.exploredAR || []).length;
      if (type === 'vr') return (profile.exploredVR || []).length;
      return 0;
    }

    /* =========================================================================
       TABLA DE CLASIFICACIÓN (LEADERBOARD)
       ========================================================================= */

    /**
     * Retorna todos los perfiles ordenados descendentemente por XP
     */
    getLeaderboard() {
      const list = Object.values(this.profiles);
      return list.sort((a, b) => (b.xp || 0) - (a.xp || 0));
    }

    /**
     * Obtiene la posición (1-based) del usuario activo en la tabla
     */
    getUserRankPosition() {
      const currentName = this.getProfile().name;
      const sorted = this.getLeaderboard();
      const index = sorted.findIndex((p) => p.name === currentName);
      return index !== -1 ? index + 1 : 1;
    }

    /* =========================================================================
       ACTUALIZACIÓN DE INTERFAZ Y COMPROBACIÓN DE LOGROS
       ========================================================================= */

    /**
     * Comprueba y otorga logros pendientes automáticamente
     */
    checkAchievements() {
      const profile = this.getProfile();

      // 1. Minijuegos (10 completados)
      if (Array.isArray(profile.completedMinigames) && profile.completedMinigames.length >= 10) {
        this.awardBadge('arcade-champion');
      }

      // 2. Realidad Aumentada (3 modelos 3D inspeccionados)
      if (Array.isArray(profile.exploredAR) && profile.exploredAR.length >= 3) {
        this.awardBadge('ar-architect');
      }

      // 3. Realidad Virtual (5 hotspots visitados)
      if (Array.isArray(profile.exploredVR) && profile.exploredVR.length >= 5) {
        this.awardBadge('vr-explorer');
      }

      // 4. Quests
      if (Array.isArray(profile.completedQuests)) {
        if (profile.completedQuests.includes('quest-1') || profile.completedQuests.includes('quest1')) {
          this.awardBadge('quest1-master');
        }
        if (profile.completedQuests.includes('quest-2') || profile.completedQuests.includes('quest2')) {
          this.awardBadge('quest2-guardian');
        }
      }
    }

    /**
     * Actualiza los elementos del encabezado en el DOM
     */
    updateHeaderUI() {
      const profile = this.getProfile();
      if (!profile) return;

      const rankInfo = this._getRankObject(profile.xp);

      // 1. Nombre de perfil (#profile-name)
      const elName = document.getElementById('profile-name');
      if (elName) {
        elName.textContent = profile.name;
      }

      // 2. XP formateado (#profile-xp)
      const elXP = document.getElementById('profile-xp');
      if (elXP) {
        const formattedXP = (profile.xp || 0).toLocaleString('es-ES');
        elXP.textContent = `${formattedXP} XP`;
      }

      // 3. Rango e ícono (#profile-rank)
      const elRank = document.getElementById('profile-rank');
      if (elRank) {
        elRank.innerHTML = `<span class="rank-icon">${rankInfo.icon}</span> <span class="rank-title">${rankInfo.name}</span>`;
        elRank.setAttribute('title', `Rango actual: ${rankInfo.name} (${profile.xp} XP)`);
      }

      // 4. Medallas del perfil (#profile-badges)
      const elBadges = document.getElementById('profile-badges');
      if (elBadges) {
        elBadges.innerHTML = '';
        const badgesEarned = this.getBadges();

        if (badgesEarned.length === 0) {
          elBadges.innerHTML = '<span class="badges-empty" title="Aún no tienes medallas">🌱</span>';
        } else {
          badgesEarned.forEach((b) => {
            const badgeSpan = document.createElement('span');
            badgeSpan.className = 'badge-item';
            badgeSpan.textContent = b.icon;
            badgeSpan.title = `${b.name}: ${b.description}`;
            badgeSpan.setAttribute('aria-label', b.name);
            elBadges.appendChild(badgeSpan);
          });
        }
      }
    }
  }

  // Instanciar y asignar a window.TIQuest
  window.TIQuest.Gamification = Gamification;
  window.TIQuest.gamification = new Gamification();
})();
