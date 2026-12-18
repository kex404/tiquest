/**
 * TI Quest - Gestor Modular de Configuración (settings.js)
 * Centraliza preferencias persistentes de Voz/Narración, Fuente y Lectura,
 * Tema Visual y Accesibilidad desde el icono de engranaje en la barra superior.
 */

(function () {
  'use strict';

  window.TIQuest = window.TIQuest || {};

  const SETTINGS_KEY = 'tiquest_ui_settings_v1';

  const THEME_COMPANIONS = {
    frutiger: {
      emoji: '🐠',
      title: '¡Pez Nemo Frutiger Aero! Haz clic para +1 punto',
      ariaLabel: 'Atrapar pez Nemo Aero (+1 punto)',
      reason: 'Pez Nemo Aero atrapado',
      svg: `
        <svg viewBox="0 0 140 96" width="112" height="76" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="nemoBubble3d" cx="32%" cy="28%" r="70%">
              <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.82"/>
              <stop offset="35%" stop-color="#BAE6FD" stop-opacity="0.22"/>
              <stop offset="78%" stop-color="#38BDF8" stop-opacity="0.24"/>
              <stop offset="100%" stop-color="#0284C7" stop-opacity="0.58"/>
            </radialGradient>
            <radialGradient id="nemoBody3d" cx="42%" cy="28%" r="68%">
              <stop offset="0%" stop-color="#FFD494"/>
              <stop offset="38%" stop-color="#FF781F"/>
              <stop offset="82%" stop-color="#E64B00"/>
              <stop offset="100%" stop-color="#9A2800"/>
            </radialGradient>
            <linearGradient id="nemoGloss" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.88"/>
              <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
            </linearGradient>
          </defs>
          <circle cx="70" cy="48" r="44" fill="url(#nemoBubble3d)" stroke="rgba(255,255,255,0.88)" stroke-width="2"/>
          <circle cx="14" cy="40" r="5" fill="url(#nemoBubble3d)" stroke="#FFFFFF" stroke-width="1"/>
          <circle cx="7" cy="54" r="3.2" fill="url(#nemoBubble3d)" stroke="#FFFFFF" stroke-width="1"/>
          <path d="M40 48 L20 31 Q17 48 20 65 Z" fill="url(#nemoBody3d)" stroke="#1E1B18" stroke-width="2.2" stroke-linejoin="round"/>
          <path d="M58 26 Q72 13 84 28 Z" fill="url(#nemoBody3d)" stroke="#1E1B18" stroke-width="2"/>
          <path d="M62 67 Q70 79 78 68 Z" fill="url(#nemoBody3d)" stroke="#1E1B18" stroke-width="2"/>
          <ellipse cx="73" cy="48" rx="34" ry="22" fill="url(#nemoBody3d)" stroke="#9A2800" stroke-width="1.5"/>
          <path d="M58 28 Q53 48 58 68 Q64 69 66 67 Q61 48 66 29 Q62 27 58 28 Z" fill="#FFFFFF" stroke="#18181B" stroke-width="2"/>
          <path d="M84 28 Q79 48 84 68 Q90 67 92 64 Q87 48 92 32 Q88 28 84 28 Z" fill="#FFFFFF" stroke="#18181B" stroke-width="2"/>
          <ellipse cx="73" cy="54" rx="9" ry="6" transform="rotate(-18 73 54)" fill="#FF8A33" stroke="#18181B" stroke-width="1.8"/>
          <circle cx="95" cy="44" r="5.5" fill="#FFFFFF" stroke="#18181B" stroke-width="1.6"/>
          <circle cx="96" cy="44" r="3" fill="#0F172A"/>
          <circle cx="97.2" cy="42.4" r="1.3" fill="#FFFFFF"/>
          <path d="M97 54 Q102 56 105 52" fill="none" stroke="#5C1900" stroke-width="1.8" stroke-linecap="round"/>
          <ellipse cx="72" cy="34" rx="22" ry="7" fill="url(#nemoGloss)"/>
          <ellipse cx="56" cy="19" rx="16" ry="5" transform="rotate(-20 56 19)" fill="rgba(255,255,255,0.68)"/>
        </svg>
      `
    },
    classic: {
      emoji: '🦉',
      title: '¡Búho Sabio Encarta! Haz clic para +1 punto',
      ariaLabel: 'Atrapar Búho Sabio Encarta (+1 punto)',
      reason: 'Búho Sabio Encarta atrapado',
      svg: `
        <svg viewBox="0 0 140 96" width="112" height="76" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="owlBody" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#84CC16"/>
              <stop offset="100%" stop-color="#15803D"/>
            </linearGradient>
            <linearGradient id="owlBelly" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#FEF08A"/>
              <stop offset="100%" stop-color="#F59E0B"/>
            </linearGradient>
          </defs>
          <path d="M36 52 Q12 30 28 20 Q46 32 52 48 Z" fill="#166534" stroke="#1E3538" stroke-width="2"/>
          <path d="M96 48 Q112 32 126 22 Q132 36 104 54 Z" fill="#166534" stroke="#1E3538" stroke-width="2"/>
          <ellipse cx="72" cy="52" rx="28" ry="30" fill="url(#owlBody)" stroke="#1E3538" stroke-width="2.4"/>
          <ellipse cx="72" cy="60" rx="17" ry="18" fill="url(#owlBelly)"/>
          <polygon points="52,26 44,13 60,22" fill="#15803D" stroke="#1E3538" stroke-width="2"/>
          <polygon points="92,26 100,13 84,22" fill="#15803D" stroke="#1E3538" stroke-width="2"/>
          <circle cx="62" cy="40" r="10" fill="#FFFFFF" stroke="#1E3538" stroke-width="2.2"/>
          <circle cx="84" cy="40" r="10" fill="#FFFFFF" stroke="#1E3538" stroke-width="2.2"/>
          <line x1="72" y1="40" x2="74" y2="40" stroke="#F59E0B" stroke-width="3"/>
          <circle cx="64" cy="40" r="4.4" fill="#0F172A"/>
          <circle cx="86" cy="40" r="4.4" fill="#0F172A"/>
          <circle cx="65.5" cy="38.2" r="1.6" fill="#FFFFFF"/>
          <circle cx="87.5" cy="38.2" r="1.6" fill="#FFFFFF"/>
          <polygon points="69,46 77,46 73,54" fill="#F97316" stroke="#7C2D12" stroke-width="1.5"/>
          <ellipse cx="62" cy="24" rx="10" ry="3.5" fill="rgba(255,255,255,0.45)"/>
        </svg>
      `
    },
    warm: {
      emoji: '🦋',
      title: '¡Mariposa Monarca Cálida! Haz clic para +1 punto',
      ariaLabel: 'Atrapar Mariposa Monarca (+1 punto)',
      reason: 'Mariposa Monarca atrapada',
      svg: `
        <svg viewBox="0 0 140 96" width="112" height="76" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="warmWing" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#FDE047"/>
              <stop offset="55%" stop-color="#F59E0B"/>
              <stop offset="100%" stop-color="#C2410C"/>
            </linearGradient>
          </defs>
          <path d="M68 48 C44 12 14 14 20 44 C25 60 52 58 68 50 Z" fill="url(#warmWing)" stroke="#451A03" stroke-width="2.5"/>
          <path d="M68 52 C42 54 24 68 34 80 C44 88 64 72 68 54 Z" fill="url(#warmWing)" stroke="#451A03" stroke-width="2.5"/>
          <path d="M74 48 C98 12 128 14 122 44 C117 60 90 58 74 50 Z" fill="url(#warmWing)" stroke="#451A03" stroke-width="2.5"/>
          <path d="M74 52 C100 54 118 68 108 80 C98 88 78 72 74 54 Z" fill="url(#warmWing)" stroke="#451A03" stroke-width="2.5"/>
          <circle cx="32" cy="34" r="4" fill="#FFFBEB"/>
          <circle cx="110" cy="34" r="4" fill="#FFFBEB"/>
          <circle cx="42" cy="70" r="3" fill="#FFFBEB"/>
          <circle cx="100" cy="70" r="3" fill="#FFFBEB"/>
          <ellipse cx="71" cy="52" rx="6" ry="22" fill="#292524" stroke="#451A03" stroke-width="1.5"/>
          <path d="M68 31 Q58 17 50 19" fill="none" stroke="#292524" stroke-width="2" stroke-linecap="round"/>
          <path d="M74 31 Q84 17 92 19" fill="none" stroke="#292524" stroke-width="2" stroke-linecap="round"/>
        </svg>
      `
    },
    dark: {
      emoji: '✨',
      title: '¡Luciérnaga Neón Nocturna! Haz clic para +1 punto',
      ariaLabel: 'Atrapar Luciérnaga Nocturna (+1 punto)',
      reason: 'Luciérnaga Nocturna atrapada',
      svg: `
        <svg viewBox="0 0 140 96" width="112" height="76" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="fireflyGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#D9F99D" stop-opacity="1"/>
              <stop offset="45%" stop-color="#74C71F" stop-opacity="0.72"/>
              <stop offset="100%" stop-color="#74C71F" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <circle cx="46" cy="54" r="34" fill="url(#fireflyGlow)"/>
          <ellipse cx="68" cy="34" rx="22" ry="11" transform="rotate(-24 68 34)" fill="rgba(186,230,253,0.45)" stroke="#38BDF8" stroke-width="1.8"/>
          <ellipse cx="78" cy="36" rx="18" ry="9" transform="rotate(14 78 36)" fill="rgba(186,230,253,0.38)" stroke="#7DD3FC" stroke-width="1.6"/>
          <ellipse cx="52" cy="54" rx="19" ry="11" fill="#A3E635" stroke="#1E293B" stroke-width="2"/>
          <ellipse cx="76" cy="51" rx="15" ry="12" fill="#1E293B" stroke="#38BDF8" stroke-width="1.8"/>
          <circle cx="91" cy="48" r="10" fill="#0F172A" stroke="#74C71F" stroke-width="1.8"/>
          <circle cx="94" cy="46" r="3.2" fill="#4ADE80"/>
          <path d="M97 40 Q108 28 115 30" fill="none" stroke="#74C71F" stroke-width="2" stroke-linecap="round"/>
          <circle cx="20" cy="48" r="3.2" fill="#D9F99D"/>
          <circle cx="14" cy="58" r="2.2" fill="#74C71F"/>
        </svg>
      `
    },
    contrast: {
      emoji: '🐝',
      title: '¡Abeja Eléctrica Alto Contraste! Haz clic para +1 punto',
      ariaLabel: 'Atrapar Abeja Alto Contraste (+1 punto)',
      reason: 'Abeja Eléctrica atrapada',
      svg: `
        <svg viewBox="0 0 140 96" width="112" height="76" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="64" cy="32" rx="18" ry="12" transform="rotate(-20 64 32)" fill="#FFFFFF" stroke="#111827" stroke-width="3"/>
          <ellipse cx="82" cy="32" rx="16" ry="11" transform="rotate(18 82 32)" fill="#FFFFFF" stroke="#111827" stroke-width="3"/>
          <polygon points="34,54 46,48 46,60" fill="#111827"/>
          <ellipse cx="74" cy="54" rx="30" ry="21" fill="#FACC15" stroke="#111827" stroke-width="3.2"/>
          <path d="M58 36 Q55 54 58 72 L67 73 Q64 54 67 35 Z" fill="#111827"/>
          <path d="M74 34 Q71 54 74 74 L83 73 Q80 54 83 35 Z" fill="#111827"/>
          <circle cx="97" cy="48" r="5" fill="#FFFFFF" stroke="#111827" stroke-width="2"/>
          <circle cx="98.5" cy="48" r="2.5" fill="#111827"/>
          <path d="M98 58 Q103 60 105 56" fill="none" stroke="#111827" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M96 36 Q106 23 114 25" fill="none" stroke="#111827" stroke-width="2.5" stroke-linecap="round"/>
        </svg>
      `
    }
  };

  const DEFAULT_SETTINGS = {
    theme: 'classic',      // 'classic' | 'warm' | 'dark' | 'contrast'
    fontFamily: 'default', // 'default' | 'friendly' | 'editorial' | 'dyslexia'
    fontScale: 'md',       // 'md' | 'lg' | 'xl'
    lineHeight: 'normal',  // 'normal' | 'relaxed'
    reducedMotion: false,
    strongFocus: false,
    soundEffects: true,
    soundVolume: 0.75,
    soundHover: true,
    soundClick: true,
    soundRewards: true,
    soundRetro: true
  };

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  class SettingsManager {
    constructor() {
      this.activeTab = 'voice';
      this.state = { ...DEFAULT_SETTINGS };
      this._load();

      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => this.applyAll());
      } else {
        this.applyAll();
      }
    }

    _load() {
      try {
        const raw = localStorage.getItem(SETTINGS_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          this.state = { ...DEFAULT_SETTINGS, ...parsed };
        }
        // Sincronizar con preferencia legada de movimiento reducido
        const legacyRm = localStorage.getItem('tiquest_reduced_motion');
        if (legacyRm === 'true') this.state.reducedMotion = true;
      } catch (e) {
        this.state = { ...DEFAULT_SETTINGS };
      }
    }

    _save() {
      try {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.state));
        localStorage.setItem('tiquest_reduced_motion', String(Boolean(this.state.reducedMotion)));
      } catch (e) {
        // Ignorar errores de almacenamiento
      }
    }

    getState() {
      return { ...this.state };
    }

    update(partial) {
      this.state = { ...this.state, ...partial };
      this._save();
      this.applyAll();
    }

    resetAll() {
      this.state = { ...DEFAULT_SETTINGS };
      this._save();
      window.TIQuest.tts?.resetDefaults?.();
      this.applyAll();
    }

    applyAll() {
      const body = document.body;
      const root = document.documentElement;
      if (!body || !root) return;

      // Temas visuales
      const activeTheme = this.state.theme || 'classic';
      body.classList.remove('theme-classic', 'theme-warm', 'theme-dark', 'theme-contrast', 'theme-frutiger');
      body.classList.add(`theme-${activeTheme}`);

      // Capa ambiental decorativa para Frutiger Aero + acompañante temático ocasional en todos los temas
      this._syncFrutigerBackdrop(activeTheme === 'frutiger');
      this._syncThemeCompanion(activeTheme);

      // Familia de fuente
      body.classList.remove('font-default', 'font-friendly', 'font-editorial', 'font-dyslexia');
      body.classList.add(`font-${this.state.fontFamily || 'default'}`);

      // Tamaño de texto global (escala sobre html para afectar rem y clases)
      root.classList.remove('scale-md', 'scale-lg', 'scale-xl');
      root.classList.add(`scale-${this.state.fontScale || 'md'}`);

      // Interlineado cómodo
      body.classList.toggle('line-relaxed', this.state.lineHeight === 'relaxed');

      // Accesibilidad
      body.classList.toggle('reduced-motion', Boolean(this.state.reducedMotion));
      body.classList.toggle('focus-strong', Boolean(this.state.strongFocus));

      const rmToggle = document.getElementById('toggle-reduced-motion');
      if (rmToggle) rmToggle.checked = Boolean(this.state.reducedMotion);

      // Audio y canales granulares
      const audio = window.TIQuest.audio;
      const audioBtn = document.getElementById('btn-audio');
      const muted = !this.state.soundEffects;
      audio?.setVolume?.(typeof this.state.soundVolume === 'number' ? this.state.soundVolume : 0.75);
      audio?.setSoundChannels?.({
        hover: Boolean(this.state.soundHover),
        click: Boolean(this.state.soundClick),
        rewards: Boolean(this.state.soundRewards),
        retro: Boolean(this.state.soundRetro)
      });
      audio?.setThemeSoundMode?.(activeTheme);
      audio?.setMuted?.(muted);
      if (audioBtn) {
        audioBtn.classList.toggle('muted', muted);
        audioBtn.title = muted ? 'Activar Audio' : 'Silenciar Audio';
      }
    }

    _syncFrutigerBackdrop(enabled) {
      let layer = document.getElementById('frutiger-aero-sky');
      if (!enabled) {
        if (layer) layer.remove();
        return;
      }
      if (!layer) {
        layer = document.createElement('div');
        layer.id = 'frutiger-aero-sky';
        layer.className = 'frutiger-aero-sky';
        layer.setAttribute('aria-hidden', 'true');
        layer.innerHTML = `
          <div class="fa-sunflare"></div>
          <div class="fa-bubble fa-b1"></div>
          <div class="fa-bubble fa-b2"></div>
          <div class="fa-bubble fa-b3"></div>
          <div class="fa-bubble fa-b4"></div>
          <svg class="fa-bliss-hills" viewBox="0 0 1440 320" preserveAspectRatio="none">
            <defs>
              <linearGradient id="faHillBack" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#84E849" stop-opacity="0.72"/>
                <stop offset="100%" stop-color="#3FB621" stop-opacity="0.88"/>
              </linearGradient>
              <linearGradient id="faHillFront" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#69DF2C" stop-opacity="0.86"/>
                <stop offset="100%" stop-color="#2A9514" stop-opacity="0.96"/>
              </linearGradient>
            </defs>
            <path fill="url(#faHillBack)" d="M0,192 C320,105 640,240 1020,145 C1240,95 1360,120 1440,150 L1440,320 L0,320 Z"/>
            <path fill="url(#faHillFront)" d="M0,235 C280,290 610,130 1080,210 C1280,242 1380,200 1440,185 L1440,320 L0,320 Z"/>
          </svg>
        `;
        document.body.prepend(layer);
      }
    }

    _syncThemeCompanion(activeTheme) {
      const companion = THEME_COMPANIONS[activeTheme] || THEME_COMPANIONS.classic;
      const hero = document.querySelector('#section-home .encarta-sunburst-hero');
      if (!hero) return;

      let stage = document.getElementById('fa-nemo-stage');
      if (!stage) {
        stage = document.createElement('div');
        stage.id = 'fa-nemo-stage';
        stage.className = 'fa-nemo-stage';
        hero.appendChild(stage);
      }

      // Evitar reiniciar el temporizador aleatorio si seguimos en el mismo tema y ya está programado/activo
      if (this._companionTheme === activeTheme && (this._nemoTimer || stage.querySelector('.fa-nemo-fish'))) {
        return;
      }

      if (this._nemoTimer) {
        clearTimeout(this._nemoTimer);
        this._nemoTimer = null;
      }
      if (this._nemoRaf) {
        cancelAnimationFrame(this._nemoRaf);
        this._nemoRaf = null;
      }
      stage.innerHTML = '';
      this._companionTheme = activeTheme;

      const scheduleNext = (minMs, maxMs) => {
        if (this._nemoTimer) clearTimeout(this._nemoTimer);
        const waitMs = Math.round(minMs + Math.random() * Math.max(0, maxMs - minMs));
        this._nemoTimer = setTimeout(() => {
          this._nemoTimer = null;
          if (this._companionTheme !== activeTheme) return;
          const homeSection = document.getElementById('section-home');
          if (!homeSection || homeSection.classList.contains('hidden')) {
            scheduleNext(9000, 16000);
            return;
          }
          spawnCompanion();
        }, waitMs);
      };

      const spawnCompanion = () => {
        if (this._companionTheme !== activeTheme) return;
        const st = document.getElementById('fa-nemo-stage');
        if (!st) return;
        st.innerHTML = '';

        const w = st.clientWidth || 960;
        const h = st.clientHeight || 580;
        const dirRight = Math.random() < 0.5;
        const startX = dirRight ? -130 : w + 20;
        const endX = dirRight ? w + 30 : -135;
        const baseY = Math.round(h * (0.14 + Math.random() * 0.62));
        const waveAmp = 14 + Math.random() * 22;
        const waveCycles = 2.0 + Math.random() * 2.8;
        const duration = 6400 + Math.random() * 4000;
        const scale = (0.86 + Math.random() * 0.24).toFixed(2);

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.id = 'fa-nemo-fish';
        btn.className = `fa-nemo-fish theme-companion-${activeTheme} ${dirRight ? '' : 'face-left'}`;
        btn.setAttribute('data-theme-companion', activeTheme);
        btn.title = companion.title;
        btn.setAttribute('aria-label', companion.ariaLabel);
        btn.style.left = `${startX}px`;
        btn.style.top = `${baseY}px`;
        btn.style.transform = `scale(${scale})`;
        btn.innerHTML = `<span class="fa-nemo-bob">${companion.svg}</span>`;

        let squashed = false;
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (squashed) return;
          squashed = true;
          if (this._nemoRaf) cancelAnimationFrame(this._nemoRaf);
          btn.classList.add('is-squashed');

          window.TIQuest.audio?.playEffect?.('correct');
          window.TIQuest.gamification?.addXP(1, companion.reason);

          const pop = document.createElement('span');
          pop.className = 'fa-nemo-pop-point';
          pop.textContent = `+1 pt ${companion.emoji}`;
          pop.style.left = `${parseFloat(btn.style.left) + 54}px`;
          pop.style.top = `${parseFloat(btn.style.top) + 12}px`;
          st.appendChild(pop);
          setTimeout(() => pop.remove(), 920);

          setTimeout(() => {
            if (btn.parentNode) btn.remove();
            // Aparición ocasional y espaciada (16s a 36s)
            scheduleNext(16000, 36000);
          }, 260);
        });

        st.appendChild(btn);

        const tStart = performance.now();
        const step = (now) => {
          if (squashed || this._companionTheme !== activeTheme) return;
          const p = Math.min(1, (now - tStart) / duration);
          const curX = startX + (endX - startX) * p;
          const waveY = baseY + Math.sin(p * Math.PI * waveCycles) * waveAmp;
          btn.style.left = `${curX}px`;
          btn.style.top = `${waveY}px`;
          if (p < 1) {
            this._nemoRaf = requestAnimationFrame(step);
          } else {
            btn.remove();
            // Aparición ocasional y espaciada (16s a 36s)
            scheduleNext(16000, 36000);
          }
        };
        this._nemoRaf = requestAnimationFrame(step);
      };

      // Primera aparición aleatoria tras un respiro (3.5s a 8.5s) para que no salga de golpe
      scheduleNext(3500, 8500);
    }

    openModal(initialTab = null) {
      if (initialTab) {
        const mapped = (initialTab === 'typography' || initialTab === 'theme' || initialTab === 'accessibility')
          ? 'appearance'
          : initialTab;
        this.activeTab = mapped;
      }
      const overlay = document.getElementById('modal-overlay');
      const box = document.getElementById('modal-settings');
      if (!overlay || !box) return;

      overlay.classList.remove('hidden');
      overlay.querySelectorAll('.modal-content').forEach((m) => m.classList.add('hidden'));
      box.classList.remove('hidden');

      this.renderModal();
    }

    closeModal() {
      const overlay = document.getElementById('modal-overlay');
      if (overlay) overlay.classList.add('hidden');
    }

    renderModal() {
      const box = document.getElementById('modal-settings');
      if (!box) return;

      const tts = window.TIQuest.tts;
      const ttsCfg = tts ? tts.getConfig() : { rate: 0.98, pitch: 1.06, naturalFlow: true, voiceName: '' };
      const voices = tts ? tts.getVoices() : [];

      const tabs = [
        { id: 'voice', icon: '🎙️', label: 'Voz' },
        { id: 'sounds', icon: '🔊', label: 'Sonidos' },
        { id: 'appearance', icon: '🎨', label: 'Apariencia' },
        { id: 'ai', icon: '🤖', label: 'Guía Ada' }
      ];
      if (!tabs.some((t) => t.id === this.activeTab)) {
        this.activeTab = 'voice';
      }

      box.innerHTML = `
        <div class="modal-header-green">
          <div>
            <span class="modal-eyebrow">PERSONALIZACIÓN · TI QUEST</span>
            <h2 class="modal-title-light">⚙️ Ajustes rápidos</h2>
          </div>
          <button type="button" id="settings-close-btn" class="modal-close-light" aria-label="Cerrar configuración">&times;</button>
        </div>

        <div class="modal-body-cream">
          <div class="settings-tabs-row" role="tablist" aria-label="Categorías de configuración">
            ${tabs.map((t) => `
              <button type="button" role="tab" aria-selected="${this.activeTab === t.id}" class="settings-tab-btn ${this.activeTab === t.id ? 'active' : ''}" data-settings-tab="${t.id}">
                <span aria-hidden="true">${t.icon}</span>
                <span>${t.label}</span>
              </button>
            `).join('')}
          </div>

          <div class="settings-panel-card">
            ${this.activeTab === 'voice' ? this._renderVoiceTab(tts, ttsCfg, voices) : ''}
            ${this.activeTab === 'sounds' ? this._renderSoundsTab() : ''}
            ${this.activeTab === 'appearance' ? this._renderAppearanceTab() : ''}
            ${this.activeTab === 'ai' ? this._renderAiTab() : ''}
          </div>

          <div class="settings-footer-bar">
            <button type="button" id="btn-settings-reset" class="btn btn-cream btn-sm">↺ Restablecer</button>
            <button type="button" id="btn-settings-done" class="btn btn-encarta-green btn-sm">Listo ✓</button>
          </div>
        </div>
      `;

      this._attachModalEvents(box);
    }

    _renderVoiceTab(tts, cfg, voices) {
      const ratePct = Math.round((cfg.rate || 0.98) * 100);
      const pitchVal = Number(cfg.pitch || 1.01).toFixed(2);
      const selectedName = cfg.voiceName || '';
      const apiVoices = tts ? tts.getApiVoicePresets(cfg.apiProvider) : [];
      const presets = [
        { id: 'warm-female', label: '🎙️ Cálida natural' },
        { id: 'calm-teacher', label: '👩‍🏫 Docente pausada' },
        { id: 'clear-fast', label: '⚡ Ágil y clara' }
      ];

      return `
        <div class="settings-section">
          <div class="settings-section-head">
            <h3>🎙️ Voz de narración</h3>
            <p>Elige un estilo agradable para escuchar lecciones. Los ajustes técnicos están ocultos abajo si los necesitas.</p>
          </div>

          <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:12px;">
            ${presets.map((p) => `
              <button type="button" class="btn btn-sm ${cfg.preset === p.id ? 'btn-encarta-green' : 'btn-cream'}" data-voice-preset="${p.id}">${p.label}</button>
            `).join('')}
          </div>

          <div class="form-group">
            <label class="form-label" for="set-voice-select">Voz en español:</label>
            <select id="set-voice-select" class="form-input">
              ${voices.length > 0 ? voices.map((v) => {
                const meta = tts ? tts.getVoiceMetadata(v) : { label: `${v.name} (${v.lang})` };
                const sel = v.name === selectedName ? 'selected' : '';
                return `<option value="${escapeHtml(v.name)}" ${sel}>${escapeHtml(meta.label)}</option>`;
              }).join('') : `<option value="">Voz predeterminada del navegador</option>`}
            </select>
          </div>

          <div class="settings-preview-actions" style="margin-bottom:12px;">
            <button type="button" id="btn-voice-test" class="btn btn-encarta-green btn-sm">▶ Probar voz ahora</button>
            <button type="button" id="btn-voice-stop" class="btn btn-secondary btn-sm">⏹ Detener</button>
            <span class="level-status-pill ${cfg.usingNeuralApi ? 'status-approved' : 'status-available'}" style="margin-left:auto;">
              ${cfg.usingNeuralApi ? 'API Neural Activa ✓' : 'Voz local natural'}
            </span>
          </div>

          <details class="settings-advanced-drawer">
            <summary>⚙️ Ajustes avanzados de ritmo y Voz Neural por API</summary>
            <div class="settings-drawer-body">
              <div class="form-group">
                <label class="form-label" for="set-voice-engine">Motor de narración:</label>
                <select id="set-voice-engine" class="form-input">
                  <option value="auto" ${cfg.engineMode === 'auto' ? 'selected' : ''}>✨ Automático (API Neural si hay clave, si no navegador)</option>
                  <option value="browser" ${cfg.engineMode === 'browser' ? 'selected' : ''}>🖥️ Voz Natural del Navegador</option>
                  <option value="api" ${cfg.engineMode === 'api' ? 'selected' : ''}>🌟 Voz Neural Real por API (OpenAI / ElevenLabs / Custom)</option>
                </select>
              </div>

              <div class="settings-sliders-grid">
                <div class="settings-control-box">
                  <div class="settings-control-top">
                    <label class="form-label" for="set-voice-rate">Velocidad</label>
                    <span class="settings-value-badge" id="set-voice-rate-val">${(cfg.rate || 0.98).toFixed(2)}x (${ratePct}%)</span>
                  </div>
                  <input type="range" id="set-voice-rate" min="0.70" max="1.40" step="0.02" value="${cfg.rate || 0.98}" class="settings-range">
                  <div class="settings-range-labels"><span>Pausada</span><span>Natural</span><span>Ágil</span></div>
                </div>

                <div class="settings-control-box">
                  <div class="settings-control-top">
                    <label class="form-label" for="set-voice-pitch">Tono / calidez</label>
                    <span class="settings-value-badge" id="set-voice-pitch-val">${pitchVal}</span>
                  </div>
                  <input type="range" id="set-voice-pitch" min="0.85" max="1.18" step="0.01" value="${cfg.pitch || 1.01}" class="settings-range">
                  <div class="settings-range-labels"><span>Grave</span><span>Natural</span><span>Cálida</span></div>
                </div>
              </div>

              <label class="settings-switch-row" style="margin-bottom:10px;">
                <input type="checkbox" id="set-voice-natural" ${cfg.naturalFlow ? 'checked' : ''}>
                <span>
                  <strong>Prosodia humana y siglas naturales</strong>
                  <small>Lee naturalmente siglas como CPU, RAM, RJ45, TI Quest o BIOS con pausas respiratorias.</small>
                </span>
              </label>

              <div class="settings-api-card">
                <div class="grid-2" style="gap:10px;">
                  <div class="form-group" style="margin-bottom:6px;">
                    <label class="form-label" for="set-tts-api-prov">Proveedor TTS Neural:</label>
                    <select id="set-tts-api-prov" class="form-input">
                      <option value="openai" ${cfg.apiProvider === 'openai' ? 'selected' : ''}>OpenAI TTS (gpt-4o-mini-tts / tts-1)</option>
                      <option value="elevenlabs" ${cfg.apiProvider === 'elevenlabs' ? 'selected' : ''}>ElevenLabs Multilingual v2</option>
                      <option value="custom" ${cfg.apiProvider === 'custom' ? 'selected' : ''}>Endpoint HTTP personalizado</option>
                    </select>
                  </div>
                  <div class="form-group" style="margin-bottom:6px;">
                    <label class="form-label" for="set-tts-api-voice">Voz Neural:</label>
                    <select id="set-tts-api-voice" class="form-input">
                      ${apiVoices.map((av) => `<option value="${escapeHtml(av.id)}" ${cfg.apiVoice === av.id ? 'selected' : ''}>${escapeHtml(av.label)}</option>`).join('')}
                    </select>
                  </div>
                </div>

                ${cfg.apiProvider === 'custom' ? `
                  <div class="form-group" style="margin-bottom:6px;">
                    <label class="form-label" for="set-tts-api-endpoint">URL del endpoint TTS:</label>
                    <input type="url" id="set-tts-api-endpoint" class="form-input" value="${escapeHtml(cfg.apiEndpoint || '')}" placeholder="https://tu-servidor/v1/audio/speech">
                  </div>
                ` : ''}

                <div class="form-group" style="margin-bottom:0;">
                  <label class="form-label" for="set-tts-api-key">API Key TTS (solo en tu navegador):</label>
                  <input type="password" id="set-tts-api-key" class="form-input" value="${escapeHtml(cfg.apiKey || '')}" placeholder="sk-... / xi-api-key..." autocomplete="off">
                </div>
              </div>
            </div>
          </details>
        </div>
      `;
    }

    _renderAiTab() {
      const tutor = window.TIQuest.tutor;
      const cfg = tutor ? tutor.getApiConfig() : { provider: 'gemini', model: 'gemini-2.5-flash', apiKey: '', endpoint: '', enabled: true, active: false };
      const isGemini = cfg.provider === 'gemini';

      return `
        <div class="settings-section">
          <div class="settings-section-head">
            <h3>🤖 Guía Ada (Asistente de aprendizaje con Google Gemini)</h3>
            <p>Usa el modo local offline incluido o conecta tu clave gratuita de Google Gemini en 1 minuto para respuestas generativas.</p>
          </div>

          <div style="background:linear-gradient(135deg, #F0FDF4, #FFFBEB); border:1.5px solid #BBF7D0; border-radius:12px; padding:12px 14px; margin-bottom:14px; font-size:12.5px; line-height:1.5;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:6px;">
              <strong style="color:#166534;">🔑 Cómo obtener tu clave gratuita de Google Gemini (3 pasos):</strong>
              <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" class="btn btn-encarta-green btn-sm" style="text-decoration:none; padding:4px 10px; font-size:11.5px;">↗ Abrir Google AI Studio</a>
            </div>
            <ol style="margin:0; padding-left:18px; color:#1E3538;">
              <li>Entra a <strong>aistudio.google.com/apikey</strong> con tu cuenta de Google y pulsa <strong>"Create API key"</strong>.</li>
              <li>Copia la clave generada (empieza por <code>AIza...</code>) y pégala en el recuadro de abajo.</li>
              <li>Haz clic en <strong>Guardar configuración ✓</strong> y luego en <strong>⚡ Probar conexión</strong>.</li>
            </ol>
            <div style="margin-top:6px; font-size:11.5px; color:#4D6466;">
              🔒 <strong>Privacidad total:</strong> tu API Key se guarda <strong>únicamente en el <code>localStorage</code> de tu navegador</strong>; nunca se envía a GitHub ni a servidores terceros de TI Quest.
            </div>
          </div>

          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:12px;">
            <label class="settings-switch-row" style="flex:1; margin:0;">
              <input type="checkbox" id="set-ai-enabled" ${cfg.enabled ? 'checked' : ''}>
              <span>
                <strong>Conectar API en Guía Ada</strong>
                <small>Si no hay clave o falla internet, Ada responde automáticamente con su base local.</small>
              </span>
            </label>
            <span class="level-status-pill ${cfg.active ? 'status-approved' : 'status-available'}">
              ${cfg.active ? '🟢 API Lista ✓' : 'Modo Local Activo'}
            </span>
          </div>

          <div class="grid-2" style="gap:10px;">
            <div class="form-group">
              <label class="form-label" for="set-ai-prov">Proveedor IA:</label>
              <select id="set-ai-prov" class="form-input">
                <option value="gemini" ${cfg.provider === 'gemini' ? 'selected' : ''}>Google Gemini API (Recomendado · Gratis)</option>
                <option value="openai" ${cfg.provider === 'openai' ? 'selected' : ''}>OpenAI Chat API</option>
                <option value="groq" ${cfg.provider === 'groq' ? 'selected' : ''}>Groq (Llama / Mixtral)</option>
                <option value="openrouter" ${cfg.provider === 'openrouter' ? 'selected' : ''}>OpenRouter</option>
                <option value="custom" ${cfg.provider === 'custom' ? 'selected' : ''}>Endpoint Local / Custom (Ollama)</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="set-ai-key">API Key (solo en tu navegador):</label>
              <div style="display:flex; gap:6px;">
                <input type="password" id="set-ai-key" class="form-input" style="flex:1;" value="${escapeHtml(cfg.apiKey || '')}" placeholder="Ej: AIzaSyB... (sin espacios)" autocomplete="off">
                <button type="button" id="btn-ai-toggle-key" class="btn btn-secondary btn-sm" title="Mostrar u ocultar clave" style="padding:0 10px;">👁️</button>
              </div>
            </div>
          </div>

          <div class="form-group" style="margin-bottom:10px;">
            <label class="form-label" for="set-ai-model">Modelo activo:</label>
            <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
              <input type="text" id="set-ai-model" class="form-input" style="flex:1; min-width:180px;" value="${escapeHtml(cfg.model || '')}" placeholder="gemini-2.5-flash">
              ${isGemini ? `
                <button type="button" class="btn ${cfg.model === 'gemini-2.5-flash' ? 'btn-primary' : 'btn-cream'} btn-sm" data-ai-preset-model="gemini-2.5-flash">⚡ 2.5 Flash (Recomendado)</button>
                <button type="button" class="btn ${cfg.model === 'gemini-2.5-pro' ? 'btn-primary' : 'btn-cream'} btn-sm" data-ai-preset-model="gemini-2.5-pro">🧠 2.5 Pro</button>
                <button type="button" class="btn ${cfg.model === 'gemini-2.0-flash' ? 'btn-primary' : 'btn-cream'} btn-sm" data-ai-preset-model="gemini-2.0-flash">🚀 2.0 Flash</button>
              ` : ''}
            </div>
          </div>

          ${cfg.provider === 'custom' ? `
            <div class="form-group" style="margin-bottom:10px;">
              <label class="form-label" for="set-ai-endpoint">URL compatible OpenAI (/chat/completions):</label>
              <input type="url" id="set-ai-endpoint" class="form-input" value="${escapeHtml(cfg.endpoint || '')}" placeholder="http://localhost:11434/v1/chat/completions">
            </div>
          ` : ''}

          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; margin-bottom:10px;">
            <button type="button" id="btn-ai-save-cfg" class="btn btn-encarta-green btn-sm">Guardar configuración ✓</button>
            <button type="button" id="btn-ai-test-conn" class="btn btn-cream btn-sm">⚡ Probar conexión</button>
            ${cfg.apiKey ? `<button type="button" id="btn-ai-clear-key" class="btn btn-secondary btn-sm">🗑️ Borrar clave local</button>` : ''}
          </div>
          <div id="set-ai-status-msg" style="margin-bottom:8px; font-size:12.5px; font-weight:700;"></div>

          <p class="settings-hint-note" style="margin:0;">
            🛡️ <strong>Protección curricular activa:</strong> Ada bloquea lenguaje ofensivo o dañino y mantiene las respuestas enfocadas en las 6 áreas de TI Quest.
          </p>
        </div>
      `;
    }

    _renderSoundsTab() {
      const volPct = Math.round((typeof this.state.soundVolume === 'number' ? this.state.soundVolume : 0.75) * 100);
      return `
        <div class="settings-section">
          <div class="settings-section-head">
            <h3>🔊 Sonidos de la plataforma</h3>
            <p>Control rápido del volumen y efectos. Abre el detalle inferior si quieres ajustar cada categoría.</p>
          </div>

          <div class="settings-switches-stack" style="margin-bottom:12px;">
            <label class="settings-switch-row">
              <input type="checkbox" id="set-snd-master" ${this.state.soundEffects ? 'checked' : ''}>
              <span>
                <strong>Activar efectos de sonido</strong>
                <small>Interruptor principal (sincronizado con el botón de audio superior).</small>
              </span>
            </label>
          </div>

          <div class="settings-control-box" style="margin-bottom:12px;">
            <div class="settings-control-top">
              <label class="form-label" for="set-snd-volume">Volumen general</label>
              <span class="settings-value-badge" id="set-snd-vol-val">${volPct}%</span>
            </div>
            <input type="range" id="set-snd-volume" min="0" max="1" step="0.05" value="${typeof this.state.soundVolume === 'number' ? this.state.soundVolume : 0.75}" class="settings-range">
            <div class="settings-range-labels"><span>Silencioso</span><span>Equilibrado</span><span>Alto</span></div>
          </div>

          <details class="settings-advanced-drawer">
            <summary>🎛️ Personalizar categorías de sonido (hover, clics, logros, museo)</summary>
            <div class="settings-drawer-body">
              <div class="settings-switches-stack">
                <div class="settings-sound-row">
                  <label class="settings-switch-row" style="flex:1; margin:0;">
                    <input type="checkbox" id="set-snd-hover" ${this.state.soundHover ? 'checked' : ''}>
                    <span>
                      <strong>Sonido suave al pasar el mouse (hover)</strong>
                      <small>Destello cristalino breve sobre módulos y tarjetas.</small>
                    </span>
                  </label>
                  <button type="button" class="btn btn-cream btn-sm" data-test-sfx="hover">▶ Probar</button>
                </div>

                <div class="settings-sound-row">
                  <label class="settings-switch-row" style="flex:1; margin:0;">
                    <input type="checkbox" id="set-snd-click" ${this.state.soundClick ? 'checked' : ''}>
                    <span>
                      <strong>Sonidos de clic y navegación</strong>
                      <small>Tono limpio al abrir módulos o elegir opciones.</small>
                    </span>
                  </label>
                  <button type="button" class="btn btn-cream btn-sm" data-test-sfx="select">▶ Probar</button>
                </div>

                <div class="settings-sound-row">
                  <label class="settings-switch-row" style="flex:1; margin:0;">
                    <input type="checkbox" id="set-snd-rewards" ${this.state.soundRewards ? 'checked' : ''}>
                    <span>
                      <strong>Aciertos, errores y logros</strong>
                      <small>Campanilleos al aprobar evaluaciones o desbloquear marcos.</small>
                    </span>
                  </label>
                  <button type="button" class="btn btn-cream btn-sm" data-test-sfx="correct">▶ Probar</button>
                </div>

                <div class="settings-sound-row">
                  <label class="settings-switch-row" style="flex:1; margin:0;">
                    <input type="checkbox" id="set-snd-retro" ${this.state.soundRetro ? 'checked' : ''}>
                    <span>
                      <strong>Sonidos reales del Museo OS y Hardware</strong>
                      <small>Arranques clásicos (Windows, Mac) y efectos históricos.</small>
                    </span>
                  </label>
                  <button type="button" class="btn btn-cream btn-sm" data-test-sound="mac-chime">▶ Probar</button>
                </div>
              </div>
            </div>
          </details>
        </div>
      `;
    }

    _renderAppearanceTab() {
      const themes = [
        { id: 'classic', name: 'Encarta Clásico', desc: 'Crema pergamino y verde vivo.', swatches: ['#FAF6E6', '#64B816', '#FFE247', '#1E3538'] },
        { id: 'frutiger', name: '💧 Frutiger Aero · XP', desc: 'Cielo azul, cristal Aero, burbujas, colina Bliss y sonidos XP.', swatches: ['#0EA5E9', '#38BDF8', '#4ADE80', '#E0F7FF'] },
        { id: 'warm', name: 'Lectura Cálida', desc: 'Tono arena suave para leer.', swatches: ['#F3E8D2', '#4D8B31', '#E7B14A', '#2D241B'] },
        { id: 'dark', name: 'Modo Nocturno', desc: 'Oscuro suave de descanso.', swatches: ['#122024', '#1B3136', '#74C71F', '#E9F3F4'] },
        { id: 'contrast', name: 'Alto Contraste', desc: 'Máxima nitidez WCAG.', swatches: ['#FFFFFF', '#111827', '#15803D', '#FACC15'] }
      ];
      const fonts = [
        { id: 'default', name: 'Moderna limpia', sample: 'Segoe UI / Sans' },
        { id: 'friendly', name: 'Redondeada amigable', sample: 'Verdana / Tahoma' },
        { id: 'editorial', name: 'Editorial libro', sample: 'Georgia / Serif' },
        { id: 'dyslexia', name: 'Espaciado amplio', sample: 'Trebuchet / Abierta' }
      ];
      const sizes = [
        { id: 'md', label: 'Normal (100%)' },
        { id: 'lg', label: 'Grande (110%)' },
        { id: 'xl', label: 'Extra grande (120%)' }
      ];

      return `
        <div class="settings-section">
          <div class="settings-section-head">
            <h3>🎨 Apariencia y tamaño de lectura</h3>
            <p>Cambia el tema visual y el tamaño de letra de forma rápida.</p>
          </div>

          <div class="settings-option-grid" style="margin-bottom:14px;">
            ${themes.map((th) => `
              <button type="button" class="settings-choice-card ${this.state.theme === th.id ? 'active' : ''}" data-set-theme="${th.id}">
                <div class="theme-swatches-row" aria-hidden="true">
                  ${th.swatches.map((c) => `<span class="theme-swatch" style="background:${c};"></span>`).join('')}
                </div>
                <strong>${th.name}</strong>
                <small>${th.desc}</small>
              </button>
            `).join('')}
          </div>

          <div class="settings-control-box" style="margin-bottom:12px;">
            <label class="form-label" style="margin-bottom:8px;">Tamaño del texto</label>
            <div class="settings-pill-group">
              ${sizes.map((s) => `
                <button type="button" class="btn btn-sm ${this.state.fontScale === s.id ? 'btn-encarta-green' : 'btn-secondary'}" data-set-scale="${s.id}">${s.label}</button>
              `).join('')}
            </div>
          </div>

          <details class="settings-advanced-drawer">
            <summary>🔤 Tipografía avanzada, interlineado y accesibilidad</summary>
            <div class="settings-drawer-body">
              <div class="settings-option-grid" style="margin-bottom:12px;">
                ${fonts.map((f) => `
                  <button type="button" class="settings-choice-card ${this.state.fontFamily === f.id ? 'active' : ''}" data-set-font="${f.id}">
                    <strong>${f.name}</strong>
                    <span>${f.sample}</span>
                  </button>
                `).join('')}
              </div>

              <div class="settings-control-box" style="margin-bottom:12px;">
                <label class="form-label" style="margin-bottom:8px;">Espaciado entre líneas</label>
                <div class="settings-pill-group">
                  <button type="button" class="btn btn-sm ${this.state.lineHeight === 'normal' ? 'btn-encarta-green' : 'btn-secondary'}" data-set-lh="normal">Estándar</button>
                  <button type="button" class="btn btn-sm ${this.state.lineHeight === 'relaxed' ? 'btn-encarta-green' : 'btn-secondary'}" data-set-lh="relaxed">Amplio (cómodo)</button>
                </div>
              </div>

              <div class="settings-switches-stack">
                <label class="settings-switch-row">
                  <input type="checkbox" id="set-acc-rm" ${this.state.reducedMotion ? 'checked' : ''}>
                  <span>
                    <strong>Reducir animaciones no esenciales</strong>
                    <small>Desactiva flotaciones y transiciones amplias (WCAG 2.2).</small>
                  </span>
                </label>

                <label class="settings-switch-row">
                  <input type="checkbox" id="set-acc-focus" ${this.state.strongFocus ? 'checked' : ''}>
                  <span>
                    <strong>Resaltar foco de teclado</strong>
                    <small>Contorno de alto contraste al desplazarse con la tecla Tab.</small>
                  </span>
                </label>
              </div>
            </div>
          </details>
        </div>
      `;
    }

    _attachModalEvents(box) {
      box.querySelector('#settings-close-btn')?.addEventListener('click', () => this.closeModal());
      box.querySelector('#btn-settings-done')?.addEventListener('click', () => this.closeModal());

      box.querySelector('#btn-settings-reset')?.addEventListener('click', () => {
        this.resetAll();
        this.renderModal();
      });

      box.querySelectorAll('[data-settings-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.activeTab = btn.getAttribute('data-settings-tab');
          window.TIQuest.audio?.playEffect?.('tab');
          this.renderModal();
        });
      });

      // --- Sonidos granulares ---
      box.querySelector('#set-snd-master')?.addEventListener('change', (e) => {
        this.update({ soundEffects: e.target.checked });
      });

      const volSlider = box.querySelector('#set-snd-volume');
      const volBadge = box.querySelector('#set-snd-vol-val');
      if (volSlider) {
        volSlider.addEventListener('input', () => {
          const val = parseFloat(volSlider.value);
          this.update({ soundVolume: val });
          if (volBadge) volBadge.textContent = `${Math.round(val * 100)}%`;
        });
      }

      box.querySelector('#set-snd-hover')?.addEventListener('change', (e) => {
        this.update({ soundHover: e.target.checked });
      });
      box.querySelector('#set-snd-click')?.addEventListener('change', (e) => {
        this.update({ soundClick: e.target.checked });
      });
      box.querySelector('#set-snd-rewards')?.addEventListener('change', (e) => {
        this.update({ soundRewards: e.target.checked });
      });
      box.querySelector('#set-snd-retro')?.addEventListener('change', (e) => {
        this.update({ soundRetro: e.target.checked });
      });

      box.querySelectorAll('[data-test-sfx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const fx = btn.getAttribute('data-test-sfx');
          window.TIQuest.audio?.playEffect?.(fx);
        });
      });
      box.querySelectorAll('[data-test-sound]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const sid = btn.getAttribute('data-test-sound');
          window.TIQuest.audio?.play?.(sid);
        });
      });

      // --- Voz ---
      const voiceSel = box.querySelector('#set-voice-select');
      if (voiceSel) {
        voiceSel.addEventListener('change', () => {
          window.TIQuest.tts?.setVoice(voiceSel.value);
        });
      }

      const rateSlider = box.querySelector('#set-voice-rate');
      const rateBadge = box.querySelector('#set-voice-rate-val');
      if (rateSlider) {
        rateSlider.addEventListener('input', () => {
          const val = parseFloat(rateSlider.value);
          window.TIQuest.tts?.setRate(val);
          if (rateBadge) rateBadge.textContent = `${val.toFixed(2)}x (${Math.round(val * 100)}%)`;
        });
      }

      const pitchSlider = box.querySelector('#set-voice-pitch');
      const pitchBadge = box.querySelector('#set-voice-pitch-val');
      if (pitchSlider) {
        pitchSlider.addEventListener('input', () => {
          const val = parseFloat(pitchSlider.value);
          window.TIQuest.tts?.setPitch(val);
          if (pitchBadge) pitchBadge.textContent = val.toFixed(2);
        });
      }

      const natCheck = box.querySelector('#set-voice-natural');
      if (natCheck) {
        natCheck.addEventListener('change', () => {
          window.TIQuest.tts?.setNaturalFlow(natCheck.checked);
        });
      }

      box.querySelector('#btn-voice-test')?.addEventListener('click', () => {
        window.TIQuest.tts?.speak(
          '¡Hola, explorador! Soy tu guía de TI Quest. Con esta configuración, la lectura de tus lecciones suena más clara, cálida y natural.'
        );
      });

      box.querySelector('#btn-voice-stop')?.addEventListener('click', () => {
        window.TIQuest.tts?.stop();
      });

      box.querySelector('#set-voice-engine')?.addEventListener('change', (e) => {
        window.TIQuest.tts?.setApiConfig({ engineMode: e.target.value });
        this.renderModal();
      });

      box.querySelectorAll('[data-voice-preset]').forEach((btn) => {
        btn.addEventListener('click', () => {
          window.TIQuest.tts?.setPreset(btn.getAttribute('data-voice-preset'));
          window.TIQuest.audio?.playEffect?.('select');
          this.renderModal();
        });
      });

      box.querySelector('#set-tts-api-prov')?.addEventListener('change', (e) => {
        window.TIQuest.tts?.setApiConfig({ apiProvider: e.target.value });
        this.renderModal();
      });
      box.querySelector('#set-tts-api-voice')?.addEventListener('change', (e) => {
        window.TIQuest.tts?.setApiConfig({ apiVoice: e.target.value });
      });
      box.querySelector('#set-tts-api-endpoint')?.addEventListener('input', (e) => {
        window.TIQuest.tts?.setApiConfig({ apiEndpoint: e.target.value });
      });
      box.querySelector('#set-tts-api-key')?.addEventListener('input', (e) => {
        window.TIQuest.tts?.setApiConfig({ apiKey: e.target.value });
      });

      // --- Guía Ada (API) ---
      const saveAiFromInputs = (rerender = false) => {
        const tutor = window.TIQuest.tutor;
        if (!tutor) return;
        const prov = box.querySelector('#set-ai-prov')?.value;
        const model = box.querySelector('#set-ai-model')?.value;
        const key = box.querySelector('#set-ai-key')?.value;
        const ep = box.querySelector('#set-ai-endpoint')?.value;
        const enabled = box.querySelector('#set-ai-enabled')?.checked;
        tutor.setApiConfig({
          ...(prov ? { provider: prov } : {}),
          ...(model !== undefined ? { model } : {}),
          ...(key !== undefined ? { apiKey: key } : {}),
          ...(ep !== undefined ? { endpoint: ep } : {}),
          ...(enabled !== undefined ? { enabled } : {})
        });
        if (rerender) this.renderModal();
      };

      box.querySelector('#set-ai-prov')?.addEventListener('change', (e) => {
        const prov = e.target.value;
        const defModel = window.TIQuest.tutor?.getDefaultModel(prov) || '';
        window.TIQuest.tutor?.setApiConfig({ provider: prov, model: defModel });
        this.renderModal();
      });

      box.querySelector('#set-ai-enabled')?.addEventListener('change', () => saveAiFromInputs(true));
      box.querySelector('#btn-ai-toggle-key')?.addEventListener('click', () => {
        const inp = box.querySelector('#set-ai-key');
        if (inp) inp.type = inp.type === 'password' ? 'text' : 'password';
      });
      box.querySelectorAll('[data-ai-preset-model]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const m = btn.getAttribute('data-ai-preset-model');
          const inp = box.querySelector('#set-ai-model');
          if (inp && m) inp.value = m;
          saveAiFromInputs(true);
        });
      });
      box.querySelector('#btn-ai-clear-key')?.addEventListener('click', () => {
        window.TIQuest.tutor?.setApiConfig({ apiKey: '' });
        this.renderModal();
      });
      box.querySelector('#btn-ai-save-cfg')?.addEventListener('click', () => {
        saveAiFromInputs(true);
        window.TIQuest.audio?.playEffect?.('correct');
        const msg = document.getElementById('set-ai-status-msg');
        if (msg) {
          msg.style.color = '#16A34A';
          msg.textContent = '✓ Configuración de Guía Ada guardada en este navegador.';
        }
      });

      box.querySelector('#btn-ai-test-conn')?.addEventListener('click', async () => {
        saveAiFromInputs(false);
        const msg = box.querySelector('#set-ai-status-msg');
        if (msg) {
          msg.style.color = '#0369A1';
          msg.textContent = '⏳ Probando conexión con tu API...';
        }
        const res = await window.TIQuest.tutor?.testApiConnection();
        if (msg) {
          msg.style.color = res?.ok ? '#16A34A' : '#DC2626';
          msg.textContent = res?.ok ? `✓ Conexión exitosa: "${res.message}"` : `✕ Error: ${res?.message || 'Sin respuesta'}`;
        }
      });

      // --- Fuente y tamaño ---
      box.querySelectorAll('[data-set-font]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.update({ fontFamily: btn.getAttribute('data-set-font') });
          this.renderModal();
        });
      });

      box.querySelectorAll('[data-set-scale]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.update({ fontScale: btn.getAttribute('data-set-scale') });
          this.renderModal();
        });
      });

      box.querySelectorAll('[data-set-lh]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.update({ lineHeight: btn.getAttribute('data-set-lh') });
          this.renderModal();
        });
      });

      // --- Tema ---
      box.querySelectorAll('[data-set-theme]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const nextTheme = btn.getAttribute('data-set-theme');
          this.update({ theme: nextTheme });
          if (nextTheme === 'frutiger') {
            window.TIQuest.audio?.playThemeWelcome?.('frutiger');
          } else {
            window.TIQuest.audio?.playEffect?.('select');
          }
          this.renderModal();
        });
      });

      // --- Accesibilidad ---
      box.querySelector('#set-acc-rm')?.addEventListener('change', (e) => {
        this.update({ reducedMotion: e.target.checked });
      });

      box.querySelector('#set-acc-focus')?.addEventListener('change', (e) => {
        this.update({ strongFocus: e.target.checked });
      });

      box.querySelector('#set-acc-sound')?.addEventListener('change', (e) => {
        this.update({ soundEffects: e.target.checked });
      });
    }
  }

  window.TIQuest.SettingsManager = SettingsManager;
  window.TIQuest.settings = new SettingsManager();
})();
