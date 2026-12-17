/**
 * TI Quest - Enciclopedia Multimedia Interactiva
 * Módulo de Minijuegos (minigames.js)
 * 
 * Contiene los 10 minijuegos educativos completamente funcionales:
 * 1. Completa el SO por su Imagen
 * 2. Melodía Binaria: ¿Qué Windows inició?
 * 3. Une con Líneas: Hardware y Función
 * 4. Une con Líneas: Redes e Internet
 * 5. Autocompletado Rápido de TI
 * 6. Viajero del Tiempo TI (Orden Cronológico)
 * 7. Cazador de Phishing: ¿Seguro o Trampa?
 * 8. Forjador de Contraseñas Seguras
 * 9. Ensambla el PC (Montaje de Hardware)
 * 10. Sonidos del Pasado y Presente (Hardware Audio)
 * 
 * Totalmente compatible con protocolo file://, sin dependencias externas obligatorias,
 * con fallback de síntesis Web Audio API, animaciones SVG/Canvas y diseño responsive Encarta 2009.
 */

(function () {
  'use strict';

  // Espacio de nombres global
  window.TIQuest = window.TIQuest || {};

  // =========================================================================
  // SECCIÓN 1: MOTOR DE AUDIO Y EFECTOS SINTETIZADOS (FALLBACK AUTÓNOMO)
  // =========================================================================
  class MiniAudioSynth {
    constructor() {
      this.ctx = null;
      this.analyser = null;
      this.isInitialized = false;
    }

    init() {
      if (this.isInitialized && this.ctx) return;
      try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (AudioContextClass) {
          this.ctx = new AudioContextClass();
          this.analyser = this.ctx.createAnalyser();
          this.analyser.fftSize = 128;
          this.isInitialized = true;
        }
      } catch (e) {
        console.warn('Web Audio no disponible en este navegador:', e);
      }
    }

    ensureContext() {
      this.init();
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    }

    playTone(freq, type = 'sine', duration = 0.2, gainVal = 0.15, startTime = 0) {
      this.ensureContext();
      if (!this.ctx) return;
      try {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime + startTime);

        gain.gain.setValueAtTime(gainVal, this.ctx.currentTime + startTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + startTime + duration);

        osc.connect(gain);
        if (this.analyser) {
          gain.connect(this.analyser);
          this.analyser.connect(this.ctx.destination);
        } else {
          gain.connect(this.ctx.destination);
        }

        osc.start(this.ctx.currentTime + startTime);
        osc.stop(this.ctx.currentTime + startTime + duration);
      } catch (err) {
        // Silenciar error en caso de restricciones de autoplay
      }
    }

    playNoise(duration = 0.5, gainVal = 0.1, startTime = 0) {
      this.ensureContext();
      if (!this.ctx) return;
      try {
        const bufferSize = this.ctx.sampleRate * duration;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = Math.random() * 2 - 1;
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1200, this.ctx.currentTime + startTime);
        filter.Q.setValueAtTime(2, this.ctx.currentTime + startTime);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(gainVal, this.ctx.currentTime + startTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + startTime + duration);

        noise.connect(filter);
        filter.connect(gain);
        if (this.analyser) {
          gain.connect(this.analyser);
          this.analyser.connect(this.ctx.destination);
        } else {
          gain.connect(this.ctx.destination);
        }

        noise.start(this.ctx.currentTime + startTime);
      } catch (e) {}
    }

    playEffect(name) {
      // Intentar primero con el motor principal de la aplicación si existe
      if (window.TIQuest?.audio?.playEffect) {
        try {
          window.TIQuest.audio.playEffect(name);
          return;
        } catch (e) {}
      }

      this.ensureContext();
      if (name === 'click') {
        this.playTone(800, 'sine', 0.04, 0.1);
      } else if (name === 'correct') {
        this.playTone(523.25, 'sine', 0.1, 0.2, 0);       // C5
        this.playTone(659.25, 'sine', 0.1, 0.2, 0.08);    // E5
        this.playTone(783.99, 'sine', 0.15, 0.2, 0.16);   // G5
        this.playTone(1046.50, 'triangle', 0.35, 0.25, 0.25); // C6
      } else if (name === 'wrong') {
        this.playTone(220, 'sawtooth', 0.15, 0.2, 0);     // A3
        this.playTone(174.61, 'sawtooth', 0.35, 0.25, 0.12); // F3
      } else if (name === 'fanfare') {
        const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98];
        notes.forEach((f, idx) => {
          this.playTone(f, 'triangle', 0.4, 0.2, idx * 0.09);
        });
        setTimeout(() => {
          this.playTone(1046.50, 'sine', 0.8, 0.25, 0);
          this.playTone(1318.51, 'triangle', 0.8, 0.25, 0);
          this.playTone(1567.98, 'triangle', 1.0, 0.3, 0);
        }, 600);
      }
    }

    playSound(soundId) {
      // Si el audio principal del proyecto está listo, delegar
      if (window.TIQuest?.audio?.play) {
        try {
          window.TIQuest.audio.play(soundId);
          return;
        } catch (e) {}
      }

      this.ensureContext();
      // Síntesis procedimental de los sonidos clásicos requeridos
      switch (soundId) {
        case 'win95':
          // Brian Eno ambient chords (Db, Ab, Db, Eb, Ab)
          [277.18, 415.3, 554.37, 622.25, 830.61].forEach((freq, idx) => {
            this.playTone(freq, 'sine', 2.8, 0.15, idx * 0.18);
            this.playTone(freq * 0.5, 'triangle', 2.5, 0.12, idx * 0.18);
          });
          break;

        case 'win98':
          // Arpegio orquestal brillante
          [261.63, 392.00, 523.25, 659.25, 783.99, 1046.50].forEach((freq, idx) => {
            this.playTone(freq, 'triangle', 2.2, 0.18, idx * 0.14);
          });
          break;

        case 'winxp':
          // Acorde cálido de marimba / campana (Eb, Bb, Ab, Eb)
          this.playTone(311.13, 'sine', 1.8, 0.25, 0.0);
          this.playTone(466.16, 'triangle', 1.6, 0.2, 0.15);
          this.playTone(415.30, 'sine', 1.6, 0.2, 0.32);
          this.playTone(622.25, 'sine', 2.2, 0.3, 0.52);
          break;

        case 'winvista':
          // Acordes etéreos de vidrio
          [349.23, 523.25, 698.46, 880.00, 1046.50].forEach((freq, idx) => {
            this.playTone(freq, 'sine', 3.0, 0.14, idx * 0.12);
          });
          break;

        case 'win10':
          // Campanadas sutiles modernas de 2 notas
          this.playTone(587.33, 'sine', 0.8, 0.2, 0);     // D5
          this.playTone(880.00, 'triangle', 1.2, 0.25, 0.15); // A5
          break;

        case 'mac-chime':
          // F# Major chord cálido y expansivo
          [185.00, 369.99, 466.16, 554.37, 739.99, 932.33].forEach(freq => {
            this.playTone(freq, 'sine', 2.5, 0.2, 0);
            this.playTone(freq * 1.5, 'triangle', 1.8, 0.08, 0.05);
          });
          break;

        case 'dialup':
          // Secuencia Dial-up módem 56k (tono de marcar, DTMF, squeal y ruido de apretón de manos)
          this.playTone(350, 'sine', 0.5, 0.2, 0);
          this.playTone(440, 'sine', 0.5, 0.2, 0);
          // DTMF dígitos
          [697, 770, 852, 941, 1209, 1336].forEach((f, idx) => {
            this.playTone(f, 'sine', 0.08, 0.15, 0.6 + idx * 0.1);
          });
          // Handshake screech
          this.playTone(2100, 'sawtooth', 0.7, 0.12, 1.3);
          this.playTone(1800, 'square', 0.6, 0.09, 2.0);
          this.playNoise(1.2, 0.18, 2.3);
          this.playTone(1200, 'sawtooth', 0.5, 0.1, 3.2);
          break;

        case 'floppy':
          // Sonido mecánico de disquetera: pasos de motor y lectura
          for (let i = 0; i < 7; i++) {
            this.playTone(180 + (i % 3) * 60, 'square', 0.05, 0.18, i * 0.12);
            this.playNoise(0.04, 0.12, i * 0.12);
          }
          this.playNoise(0.4, 0.15, 0.9);
          for (let i = 0; i < 4; i++) {
            this.playTone(220, 'square', 0.04, 0.15, 1.4 + i * 0.08);
          }
          break;

        case 'bios-ok':
          // Pitido POST limpio de verificación exitosa
          this.playTone(880, 'sine', 0.15, 0.3, 0);
          break;

        case 'bios-error':
          // 3 pitidos de alerta de memoria RAM
          this.playTone(750, 'sawtooth', 0.3, 0.25, 0);
          this.playTone(750, 'sawtooth', 0.3, 0.25, 0.45);
          this.playTone(750, 'sawtooth', 0.3, 0.25, 0.90);
          break;

        case 'server-fans':
          // Turbinas de alta velocidad de rack de servidores
          this.playTone(180, 'sawtooth', 3.0, 0.1, 0);
          this.playTone(360, 'sine', 3.0, 0.12, 0);
          this.playNoise(3.0, 0.22, 0);
          break;

        case 'hdd':
          // Aceleración de platos y movimiento de cabezal
          for (let i = 0; i < 15; i++) {
            const freq = 120 + i * 25;
            this.playTone(freq, 'sine', 0.1, 0.08, i * 0.08);
          }
          for (let k = 0; k < 6; k++) {
            this.playNoise(0.03, 0.15, 1.3 + k * 0.14);
            this.playTone(400, 'square', 0.02, 0.1, 1.3 + k * 0.14);
          }
          break;

        default:
          this.playTone(440, 'sine', 0.3, 0.2);
          break;
      }
    }
  }

  const audioHelper = new MiniAudioSynth();

  // =========================================================================
  // SECCIÓN 2: ESTILOS VISUALES RETRO-MODERNOS (ENCARTA 2009 THEME)
  // =========================================================================
  function injectMinigamesStyles() {
    if (document.getElementById('tiquest-minigames-custom-css')) return;
    const styleEl = document.createElement('style');
    styleEl.id = 'tiquest-minigames-custom-css';
    styleEl.textContent = `
      /* Contenedor Zona de Juego (Figura 1 - Paleta Encarta Exploradores 01) */
      .mg-hub-wrapper {
        max-width: 1200px;
        margin: 0 auto;
        padding: 0.4rem 0 2.5rem 0;
        font-family: var(--font-family, 'Segoe UI', sans-serif);
        color: #1E3538;
      }
      .mg-hub-banner {
        background: radial-gradient(circle at 75% 45%, #FFE759 0%, #FFD438 55%, #FFAA24 100%);
        color: #1E3538;
        border-radius: 20px;
        padding: 2rem;
        border: 2px solid #F0B429;
        box-shadow: 0 8px 24px rgba(178, 108, 10, 0.16);
        margin-bottom: 1.5rem;
        position: relative;
        overflow: hidden;
      }
      .mg-hub-banner h2 {
        margin: 0 0 0.5rem 0;
        font-size: 2rem;
        font-weight: 900;
        color: #1E3538;
        display: flex;
        align-items: center;
        gap: 0.65rem;
      }
      .mg-hub-banner p {
        margin: 0;
        font-size: 1rem;
        color: #2B3E3F;
        max-width: 720px;
        line-height: 1.5;
      }
      .mg-hub-stats-bar {
        display: flex;
        gap: 0.85rem;
        margin-top: 1.1rem;
        flex-wrap: wrap;
      }
      .mg-stat-pill {
        background: rgba(255, 255, 255, 0.72);
        padding: 0.45rem 0.95rem;
        border-radius: 999px;
        font-size: 0.9rem;
        font-weight: 700;
        display: flex;
        align-items: center;
        gap: 0.45rem;
        border: 1.5px solid #E5B93A;
        color: #1E3538;
      }

      /* Grilla de tarjetas doradas/crema */
      .mg-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(295px, 1fr));
        gap: 1.25rem;
      }
      .mg-card {
        background: #FFFBEB;
        border-radius: 18px;
        border: 2px solid #F1D97A;
        box-shadow: 0 5px 0 rgba(217, 165, 32, 0.22);
        display: flex;
        flex-direction: column;
        padding: 1.35rem;
        position: relative;
        transition: transform 0.2s ease, border-color 0.2s ease;
      }
      .mg-card:hover {
        transform: translateY(-3px);
        border-color: #64B816;
      }
      .mg-card-badge {
        position: absolute;
        top: 0.95rem;
        right: 0.95rem;
        background: #FFFFFF;
        color: #485E60;
        font-weight: 800;
        font-size: 0.76rem;
        padding: 0.25rem 0.65rem;
        border-radius: 999px;
        border: 1px solid #E2DAB9;
      }
      .mg-card.completed .mg-card-badge {
        background: #DCFCE7;
        color: #166534;
        border-color: #86EFAC;
      }
      .mg-card-icon {
        font-size: 2.5rem;
        margin-bottom: 0.65rem;
        display: inline-block;
      }
      .mg-card-title {
        font-size: 1.15rem;
        font-weight: 900;
        color: #1E3538;
        margin: 0 0 0.35rem 0;
      }
      .mg-card-desc {
        font-size: 0.9rem;
        color: #485E60;
        line-height: 1.45;
        margin-bottom: 0.9rem;
        flex-grow: 1;
      }
      .mg-card-meta {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 0.82rem;
        color: #485E60;
        margin-bottom: 1rem;
        padding-top: 0.7rem;
        border-top: 1px dashed #E2DAB9;
      }
      .mg-stars { color: #D97706; letter-spacing: 1.5px; font-size: 1rem; }
      .mg-play-btn {
        background: linear-gradient(180deg, #74C71F 0%, #52A70F 100%);
        color: #132C03;
        border: 2px solid #2A5B05;
        padding: 0.7rem 1.25rem;
        border-radius: 10px;
        font-weight: 900;
        font-size: 0.95rem;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.45rem;
        transition: transform 0.15s ease;
        box-shadow: 0 3px 0 #316A07;
      }
      .mg-play-btn:hover { transform: translateY(-2px); }
      .mg-play-btn:active { transform: translateY(1px); }

      /* Área de juego activa */
      .mg-play-wrapper { max-width: 980px; margin: 0 auto; padding: 0.5rem 0 2.5rem 0; }
      .mg-play-header {
        background: #FFFFFF;
        border-radius: 18px;
        padding: 1.1rem 1.4rem;
        border: 2px solid #E2DAB9;
        box-shadow: 0 4px 12px rgba(30, 53, 56, 0.08);
        margin-bottom: 1.25rem;
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 0.9rem;
      }
      .mg-title-group h2 { margin: 0; font-size: 1.35rem; color: #1E3538; display: flex; align-items: center; gap: 0.5rem; }
      .mg-title-group span { font-size: 0.86rem; color: #485E60; }
      .mg-header-actions { display: flex; align-items: center; gap: 0.65rem; flex-wrap: wrap; }
      .mg-round-chip, .mg-score-chip, .mg-timer-chip {
        padding: 0.4rem 0.85rem;
        border-radius: 999px;
        font-weight: 800;
        font-size: 0.85rem;
        display: flex;
        align-items: center;
        gap: 0.35rem;
      }
      .mg-round-chip { background: #E6F7F7; color: #136B69; border: 1px solid #99E2E0; }
      .mg-score-chip { background: #FFF8D6; color: #7C5200; border: 1px solid #F3D15B; }
      .mg-timer-chip { background: #FFF0F0; color: #991B1B; border: 1px solid #FCA5A5; }
      .mg-btn-sm {
        background: #FAF6E6;
        border: 1.5px solid #D5CCA7;
        color: #1E3538;
        padding: 0.45rem 0.85rem;
        border-radius: 10px;
        font-weight: 700;
        font-size: 0.85rem;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 0.35rem;
      }
      .mg-btn-sm:hover { background: #FFF6CC; border-color: #FF9E1B; }
      .mg-btn-hint { background: #ECF8DF; border-color: #64B816; color: #2A5B05; }

      .mg-timer-track {
        width: 100%; height: 9px; background: #EAE3C6; border-radius: 999px; overflow: hidden; margin-bottom: 1.25rem;
      }
      .mg-timer-fill {
        height: 100%;
        background: linear-gradient(90deg, #64B816, #FFE247, #D93838);
        width: 100%;
        transition: width 1s linear;
      }
      .mg-game-box {
        background: #FFFFFF;
        border-radius: 20px;
        padding: 1.75rem;
        border: 2px solid #E2DAB9;
        box-shadow: 0 8px 24px rgba(30, 53, 56, 0.08);
        position: relative;
        min-height: 380px;
        display: flex;
        flex-direction: column;
      }
      .mg-screen-intro, .mg-screen-result { text-align: center; padding: 2rem 1rem; margin: auto; max-width: 620px; }
      .mg-screen-intro .icon-hero { font-size: 4rem; margin-bottom: 0.8rem; display: inline-block; }
      .mg-intro-meta-box {
        display: flex; justify-content: center; gap: 1.25rem; margin: 1.25rem 0 1.75rem 0;
        background: #FBF9F0; padding: 1rem; border-radius: 14px; border: 1.5px solid #E2DAB9; flex-wrap: wrap;
      }
      .mg-canvas-audio {
        width: 100%; max-width: 480px; height: 100px;
        background: #1B2D30; border-radius: 14px; border: 2px solid #2BB3B1;
        margin: 1rem auto; display: block;
      }
      .mg-flash-correct { animation: flashGreen 0.5s ease; }
      .mg-flash-wrong { animation: flashRed 0.5s ease; }
      @keyframes flashGreen { 50% { box-shadow: 0 0 28px 6px rgba(47, 158, 68, 0.45); } }
      @keyframes flashRed { 50% { box-shadow: 0 0 28px 6px rgba(217, 56, 56, 0.45); } }

      .mg-modal-backdrop {
        position: fixed; inset: 0; background: rgba(22, 42, 20, 0.65); backdrop-filter: blur(4px);
        display: flex; align-items: center; justify-content: center; z-index: 9999; padding: 1rem;
      }
      .mg-hint-dialog {
        background: #FBF9EE; border-radius: 20px; max-width: 480px; width: 100%; padding: 1.6rem;
        box-shadow: 0 20px 40px rgba(0,0,0,0.25); border: 3px solid #64B816;
      }

      /* Selector de Dificultad Dentro de Cada Minijuego */
      .mg-ingame-diff-bar {
        max-width: 980px;
        margin: 0 auto 14px auto;
        padding: 12px 14px;
        background: linear-gradient(135deg, #FFFDF2 0%, #F4F9EC 100%);
        border: 2px solid #D9CEA3;
        border-radius: 16px;
        box-shadow: 0 4px 14px rgba(30, 53, 56, 0.06);
      }
      .mg-ingame-diff-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
        margin-bottom: 9px;
      }
      .mg-ingame-diff-title {
        font-size: 11.5px;
        font-weight: 900;
        letter-spacing: 0.8px;
        text-transform: uppercase;
        color: #3D5A45;
      }
      .mg-ingame-diff-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 8px;
      }
      .mg-diff-option {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 2px;
        padding: 9px 11px;
        border-radius: 12px;
        border: 2px solid #DDD4AF;
        background: #FFFFFF;
        color: #1E3538;
        cursor: pointer;
        text-align: left;
        transition: all 0.16s ease;
      }
      .mg-diff-option:hover {
        border-color: #64B816;
        transform: translateY(-1px);
      }
      .mg-diff-option.active {
        background: #ECF8DF;
        border-color: #54A30D;
        box-shadow: 0 3px 0 rgba(84, 163, 13, 0.25);
      }
      .mg-diff-option strong {
        font-size: 13.5px;
        font-weight: 900;
        display: flex;
        align-items: center;
        justify-content: space-between;
        width: 100%;
      }
      .mg-diff-option small {
        font-size: 11px;
        color: #52686A;
        font-weight: 700;
        line-height: 1.25;
      }

      /* Tarjetas de Logotipos Reales de Distros y SO */
      .distro-cards-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 14px;
        margin-bottom: 20px;
      }
      .distro-cards-grid.cols-4 {
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 12px;
      }
      .distro-cards-grid.cols-5 {
        grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 11px;
      }
      .distro-logo-card {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: flex-start;
        text-align: center;
        background: #FFFEFB;
        border: 1px solid #EDE6D2;
        border-radius: 16px;
        padding: 12px 10px 10px;
        min-height: 160px;
        box-shadow: 0 1px 2px rgba(30, 53, 56, 0.04);
        transition: border-color 0.16s ease, transform 0.14s ease, box-shadow 0.16s ease, background 0.16s ease;
      }
      .distro-cards-grid.cols-4 .distro-logo-card {
        min-height: 140px;
        padding: 11px 9px 9px;
      }
      .distro-cards-grid.cols-5 .distro-logo-card {
        min-height: 132px;
        padding: 10px 8px 8px;
      }
      .distro-logo-card.placed {
        border-color: #B5D68C;
        background: #FBFEF6;
      }
      .distro-logo-card.ready-target {
        border-color: #E7D89E;
      }
      .distro-logo-card.ready-target:hover {
        border-color: #C9A227;
        box-shadow: 0 4px 12px rgba(201, 162, 39, 0.12);
        transform: translateY(-2px);
      }
      .distro-logo-index {
        font-size: 9.5px;
        font-weight: 800;
        letter-spacing: 1px;
        color: #C4BCA2;
        line-height: 1;
      }
      .distro-logo-pedestal {
        width: 74px;
        height: 74px;
        border-radius: 16px;
        background: #F7F4EA;
        display: flex;
        align-items: center;
        justify-content: center;
        margin: 12px 0 14px;
      }
      .distro-cards-grid.cols-4 .distro-logo-pedestal {
        width: 64px;
        height: 64px;
        margin: 9px 0 11px;
      }
      .distro-cards-grid.cols-5 .distro-logo-pedestal {
        width: 54px;
        height: 54px;
        margin: 8px 0 9px;
      }
      .distro-logo-img {
        width: 54px;
        height: 54px;
        object-fit: contain;
        user-select: none;
        pointer-events: none;
      }
      .distro-cards-grid.cols-4 .distro-logo-img {
        width: 48px;
        height: 48px;
      }
      .distro-cards-grid.cols-5 .distro-logo-img {
        width: 40px;
        height: 40px;
      }
      .distro-family-hint {
        font-size: 10px;
        font-weight: 600;
        color: #8A9496;
        margin-bottom: 8px;
        line-height: 1.25;
      }
      .distro-name-slot {
        width: 100%;
        margin-top: auto;
        min-height: 30px;
        padding: 6px 6px 5px;
        border: none;
        border-bottom: 1.5px dashed #D8D0B8;
        border-radius: 8px 8px 0 0;
        background: transparent;
        color: #2E6B06;
        font-size: 11px;
        font-weight: 800;
        line-height: 1.2;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
      }
      .distro-name-slot:hover:not(:disabled) {
        border-bottom-color: #8CBF4A;
        background: #F6FBF0;
      }
      .distro-name-slot.filled {
        border-bottom-style: solid;
        border-bottom-color: #B5D68C;
        background: #F2F9E6;
        color: #2E6B06;
      }
      .distro-name-slot:disabled {
        cursor: default;
      }

      body.theme-dark .mg-ingame-diff-bar {
        background: #142328;
        border-color: #2E4B53;
      }
      body.theme-dark .mg-diff-option {
        background: #1B2E35;
        border-color: #34555F;
        color: #ECF4F6;
      }
      body.theme-dark .mg-diff-option small {
        color: #A7C4CC;
      }
      body.theme-dark .mg-diff-option.active {
        background: #1B3B28;
        border-color: #4ADE80;
      }
      body.theme-dark .distro-logo-card {
        background: #172A31;
        border-color: #2E4B53;
      }
      body.theme-dark .distro-logo-card.placed {
        background: #183627;
        border-color: #4ADE80;
      }
      body.theme-dark .distro-logo-index {
        color: #6E8388;
      }
      body.theme-dark .distro-logo-pedestal {
        background: #1D343C;
      }
      body.theme-dark .distro-name-slot {
        border-bottom-color: #35505A;
        color: #B9F0CB;
      }
      body.theme-dark .distro-name-slot:hover:not(:disabled) {
        background: #1E3A2A;
        border-bottom-color: #4ADE80;
      }
      body.theme-dark .distro-name-slot.filled {
        background: #183627;
        border-bottom-color: #4ADE80;
      }

      @media (max-width: 720px) {
        .mg-ingame-diff-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        .distro-cards-grid,
        .distro-cards-grid.cols-4,
        .distro-cards-grid.cols-5 { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
      }
      @media (max-width: 640px) {
        .mg-grid { grid-template-columns: 1fr; }
        .mg-play-header { flex-direction: column; align-items: stretch; }
        .mg-game-box { padding: 1.1rem; }
      }
    `;
    document.head.appendChild(styleEl);
  }

  // =========================================================================
  // SECCIÓN 3: CONTROLADOR PRINCIPAL DE MINIJUEGOS (MinigamesManager)
  // =========================================================================
  class MinigamesManager {
    constructor() {
      this.currentGame = null;
      this.activeTimers = [];
      this.activeRaf = null;
      this.selectedFilter = 'Todos';
      this.perGameLevels = {};
      this.gamesMeta = [
        {
          id: 'game-distro',
          num: 1,
          topic: 'Sistemas operativos',
          icon: '🐧',
          title: '¿Qué distro o SO es? (Logotipos Reales)',
          desc: 'Reconoce logotipos oficiales reales: desde las 6 distros clásicas en Novato (100s) hasta 15 sistemas y distros poco conocidas en Experto (50s).',
          stars: 1,
          time: '100s → 50s · Hasta 240 pts',
          type: 'Reconocimiento Visual',
          xpCap: 150
        },
        {
          id: 'game-1',
          num: 2,
          topic: 'Sistemas operativos',
          icon: '🖥️',
          title: 'Completa el SO por su Escritorio',
          desc: 'Reconoce 30 sistemas por su interfaz. Alterna entre ilustraciones y capturas reales y completa los caracteres que faltan.',
          stars: 1,
          time: '3 min',
          type: 'Identificación Visual',
          xpCap: 150
        },
        {
          id: 'game-6',
          num: 3,
          topic: 'Historia',
          icon: '⏳',
          title: 'Viajero del Tiempo TI',
          desc: 'Reordena cronológicamente los hitos de la computación desde la ENIAC hasta la nube actual con botones accesibles y arrastre.',
          stars: 2,
          time: '4 min',
          type: 'Orden Cronológico',
          xpCap: 150
        },
        {
          id: 'game-7',
          num: 4,
          topic: 'Ciberseguridad',
          icon: '🎣',
          title: 'Cazador de Phishing: ¿Seguro o Trampa?',
          desc: 'Analiza correos y SMS ficticios para detectar dominios engañosos y proteger tu escudo digital.',
          stars: 2,
          time: '4 min',
          type: 'Ciberseguridad',
          xpCap: 150
        },
        {
          id: 'game-5',
          num: 5,
          topic: 'Sistemas operativos',
          icon: '⌨️',
          title: 'Autocompletado Rápido de TI',
          desc: 'Demuestra tu agilidad identificando y tecleando conceptos clave de sistemas, redes y seguridad.',
          stars: 2,
          time: '3 min',
          type: 'Agilidad Mental',
          xpCap: 150
        },
        {
          id: 'game-10',
          num: 6,
          topic: 'Hardware',
          icon: '🔊',
          title: 'Sonidos del Pasado y Presente',
          desc: 'Escucha el módem 56K, disquetera, pitido POST del BIOS y ventiladores de servidor con equivalente visual.',
          stars: 2,
          time: '3 min',
          type: 'Audio Hardware',
          xpCap: 150
        },
        {
          id: 'game-runner',
          num: 7,
          topic: 'Ciberseguridad',
          icon: '🦖',
          title: 'Byte Runner: Dino Sin Conexión',
          desc: 'Cyber-Raptor 2.5D con nubes y skyline: esquiva gusanos troyanos, drones, láseres y OVNIs spam, vence Jefes TI y sigue al Infinito.',
          stars: 3,
          time: 'Infinito · 6 enemigos + Jefes',
          type: 'Runner 2.5D + Jefes',
          xpCap: 160
        },
        {
          id: 'game-space',
          num: 8,
          topic: 'Redes e Internet',
          icon: '🛸',
          title: 'Cortafuegos Galáctico',
          desc: 'Autopista 3D de 3 a 5 carriles según dificultad: esquiva bloques Tetris, bichos Galaga, meteoros y satélites hasta Modo Infinito.',
          stars: 3,
          time: '3→5 Carriles · Infinito',
          type: 'Nave 3D + Oleadas',
          xpCap: 165
        }
      ];

      this.activeByteRunner = null;

      this.labsShortcuts = [
        { id: 'lab-hardware', topic: 'Hardware', icon: '🖥️', title: 'Ensamblaje y Componentes', desc: 'Monta y desmonta la PC respetando dependencias y responde la verificación.', pts: '+150 pts' },
        { id: 'lab-cisco', topic: 'Redes e Internet', icon: '🐸', title: 'Desafío de Redes y Packet Tracer', desc: 'Juego tipo salto de rana con animaciones en vivo y comandos básicos.', pts: '+180 pts' },
        { id: 'lab-rj45', topic: 'Redes e Internet', icon: '🔌', title: 'Taller de Redes RJ45', desc: 'Ordena 8 hilos T568A/T568B, corta, poncha y comprueba continuidad.', pts: '+150 pts' },
        { id: 'lab-code', topic: 'Programación', icon: '🧩', title: 'PSeInt ↔ Python', desc: '7 estructuras con diagramas, casos de prueba y traza de variables.', pts: '+160 pts' },
        { id: 'lab-bugs', topic: 'Programación', icon: '🐞', title: 'Caza de Bugs', desc: 'Corrige sintaxis, indentación y rangos IPv4 con pruebas automatizadas.', pts: '+160 pts' },
        { id: 'lab-security', topic: 'Ciberseguridad', icon: '🔐', title: 'Fortaleza Digital', desc: 'Evalúa claves ficticias, patrones y supuestos de resistencia.', pts: '+150 pts' }
      ];

      injectMinigamesStyles();
    }

    clearTimers() {
      this.activeTimers.forEach(id => {
        clearInterval(id);
        clearTimeout(id);
      });
      this.activeTimers = [];
      if (this.activeRaf) {
        cancelAnimationFrame(this.activeRaf);
        this.activeRaf = null;
      }
      if (this.activeByteRunner && typeof this.activeByteRunner.destroy === 'function') {
        this.activeByteRunner.destroy();
        this.activeByteRunner = null;
      }
    }

    addTimer(id) {
      this.activeTimers.push(id);
      return id;
    }

    getCurrentGame() {
      return this.currentGame;
    }

    isGameCompleted(gameId) {
      try {
        if (window.TIQuest?.gamification) {
          const rec = window.TIQuest.gamification.getActivityRecord(gameId);
          return Boolean((rec && rec.passed) || window.TIQuest.gamification.isMinigameCompleted(gameId));
        }
        return false;
      } catch (e) {
        return false;
      }
    }

    getBestScore(gameId) {
      try {
        if (window.TIQuest?.gamification?.getBestScore) {
          return window.TIQuest.gamification.getBestScore(gameId);
        }
        return null;
      } catch (e) {
        return null;
      }
    }

    saveBestScore(gameId, score) {
      // Delegado ahora a gamification.recordActivityResult para aislamiento por perfil
      return score;
    }

    // =======================================================================
    // RENDER ZONA DE JUEGO / ARCADE HUB (FIGURA 1)
    // =======================================================================
    renderArcadeHub() {
      const hubContainer = document.getElementById('section-arcade');
      if (!hubContainer) return;

      this.clearTimers();
      this.currentGame = null;

      const gam = window.TIQuest.gamification;
      const profile = gam ? gam.getProfile() : { name: 'Explorador', xp: 0, badges: [], unlockedFrames: ['frame-none'] };
      const preferredLevel = gam ? gam.getPreferredLevel() : 'Novato';
      const framesEarned = Math.max(0, (profile.unlockedFrames || ['frame-none']).length - 1);

      const filters = ['Todos', 'Historia', 'Hardware', 'Sistemas operativos', 'Redes e Internet', 'Programación', 'Ciberseguridad'];
      const filteredGames = this.gamesMeta.filter((g) => this.selectedFilter === 'Todos' || g.topic === this.selectedFilter);
      const filteredLabs = this.labsShortcuts.filter((l) => this.selectedFilter === 'Todos' || l.topic === this.selectedFilter);

      const bc = document.getElementById('header-breadcrumb');
      if (bc) bc.textContent = '· Zona de Juego / Retos y Talleres';

      hubContainer.innerHTML = `
        <div class="mg-hub-wrapper fade-in">
          <!-- Hero Amarillo-Naranja Zona de Juego (Figura 1) -->
          <div class="arcade-hero-fig1">
            <div>
              <span class="module-badge">TI QUEST · ZONA DE JUEGO</span>
              <h1 style="font-size:32px; margin:4px 0 6px 0;">Una nueva aventura.<br>Un nivel más arriba.</h1>
              <p style="margin:0; color:#2B3E3F; max-width:520px; font-size:14.5px;">
                Conecta, construye y demuestra lo que sabes. Ahora puedes elegir la dificultad directamente dentro de cada minijuego o taller.
              </p>
              <div style="display:flex; gap:8px; margin-top:12px; flex-wrap:wrap;">
                <span class="mg-stat-pill">🎚️ Dificultad configurable en cada juego</span>
                <span class="mg-stat-pill">🏅 Mejores marcas sin duplicados</span>
              </div>
            </div>
            <div style="text-align:center;">
              <div class="hero-curiosity-sticker" style="margin-bottom:6px;">¡Acepta el reto!</div>
              <div style="font-size:64px; line-height:1;">🖥️</div>
              <small style="display:block; font-weight:800; color:#4D3B10; margin-top:4px;">0101 · 1010</small>
            </div>
          </div>

          <!-- Franja de Perfil y Métricas -->
          <div class="arcade-profile-strip">
            <div>
              <strong style="font-size:15px; display:block;">¡Tu siguiente descubrimiento te espera, ${profile.name}!</strong>
              <span style="font-size:12.5px; color:var(--text-secondary);">Entra a cualquier minijuego para elegir tu nivel (Novato, Intermedio, Avanzado o Experto).</span>
            </div>
            <div class="arcade-metrics-row">
              <div class="arcade-metric"><strong>${(profile.xp || 0).toLocaleString('es-ES')}</strong><span>puntos</span></div>
              <div class="arcade-metric"><strong>${(profile.badges || []).length}/${gam ? Object.keys(gam.getAllBadgeDefinitions()).length : 11}</strong><span>medallas</span></div>
              <div class="arcade-metric"><strong>${framesEarned}/${gam ? Math.max(1, gam.getFrameDefinitions().length - 1) : 12}</strong><span>marcos</span></div>
              <button type="button" class="btn btn-cream btn-sm" id="btn-arcade-to-ranked">Mi clasificación →</button>
            </div>
          </div>

          <!-- CATÁLOGO DE RETOS Y TALLERES -->
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:10px;">
            <div>
              <div style="font-size:11px; font-weight:900; letter-spacing:1px; color:var(--text-muted);">EXPLORA LOS DESAFÍOS</div>
              <h2 style="font-size:20px; margin:0;">El laboratorio de los curiosos</h2>
            </div>
            <button type="button" class="btn btn-cream btn-sm" data-section="section-quests-hub">Demuestra lo aprendido · Quizzes →</button>
          </div>

          <div class="arcade-filter-pills">
            ${filters.map((f) => `
              <button type="button" class="filter-pill-btn ${this.selectedFilter === f ? 'active' : ''}" data-arcade-filter="${f}">${f}</button>
            `).join('')}
          </div>

          <div class="arcade-games-grid">
            ${filteredLabs.map((lab) => {
              const rec = gam?.getActivityRecord(lab.id);
              const done = Boolean(rec && rec.passed);
              return `
                <article class="arcade-game-card">
                  <div>
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                      <span style="font-size:11px; font-weight:900; color:var(--encarta-green-dark); text-transform:uppercase;">TALLER · ${lab.topic}</span>
                      <span class="level-status-pill ${done ? 'status-approved' : 'status-available'}">${done ? `Marca: ${rec.bestScore} pts` : lab.pts}</span>
                    </div>
                    <div style="display:flex; align-items:center; gap:10px; margin-bottom:6px;">
                      <span style="font-size:28px;">${lab.icon}</span>
                      <h3 style="font-size:16.5px; margin:0;">${lab.title}</h3>
                    </div>
                    <p style="font-size:13px; margin:0;">${lab.desc}</p>
                  </div>
                  <button type="button" class="btn btn-encarta-green btn-block" data-open-arcade-lab="${lab.id}">¡Entrar al taller! →</button>
                </article>
              `;
            }).join('')}

            ${filteredGames.map((game) => {
              const isDone = this.isGameCompleted(game.id);
              const best = this.getBestScore(game.id);
              return `
                <article class="mg-card ${isDone ? 'completed' : ''}" data-game-id="${game.id}">
                  <div class="mg-card-badge">${isDone ? `✓ Marca: ${best ?? 100} pts` : 'Disponible'}</div>
                  <div class="mg-card-icon">${game.icon}</div>
                  <h3 class="mg-card-title">${game.title}</h3>
                  <p class="mg-card-desc">${game.desc}</p>
                  <div class="mg-card-meta">
                    <span>${game.topic}</span>
                    <span>⏱️ ${game.time}</span>
                  </div>
                  <button type="button" class="mg-play-btn" data-start-game="${game.id}">
                    <span>${isDone ? 'Mejorar marca' : '¡Entrar al reto!'}</span>
                    <span>→</span>
                  </button>
                </article>
              `;
            }).join('')}
          </div>
        </div>
      `;

      hubContainer.querySelector('#btn-arcade-to-ranked')?.addEventListener('click', () => {
        window.TIQuest.nav?.navigateTo('section-ranked');
      });

      hubContainer.querySelectorAll('[data-arcade-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.selectedFilter = btn.getAttribute('data-arcade-filter');
          this.renderArcadeHub();
        });
      });

      hubContainer.querySelectorAll('[data-open-arcade-lab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const lid = btn.getAttribute('data-open-arcade-lab');
          window.TIQuest.labs?.openLab(lid, gam?.getPreferredLevel() || 'Novato');
          window.TIQuest.nav?.navigateTo('section-labs');
        });
      });

      hubContainer.querySelectorAll('[data-start-game]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          const gId = e.currentTarget.getAttribute('data-start-game');
          audioHelper.playEffect('click');
          this.startGame(gId);
        });
      });
    }

    startMinigame(gameId, level = null) {
      return this.startGame(gameId, level);
    }

    getDifficultySpecsForGame(gameId) {
      const specs = {
        'game-distro': {
          Novato:     { icon: '🌱', sub: '6 clásicas · 100s · Con guía', xpCap: 150 },
          Intermedio: { icon: '💎', sub: '9 SO/distros · 80s · +2 distractores', xpCap: 175 },
          Avanzado:   { icon: '✦',  sub: '12 servidores/BSD · 65s · Sin pistas', xpCap: 200 },
          Experto:    { icon: '👑', sub: '15 poco conocidas · 50s · Reto élite', xpCap: 240 }
        },
        'game-1': Object.fromEntries(Object.entries(window.TIQuest.desktopQuiz.levels).map(([level, cfg]) => [
          level, { icon:cfg.icon, xpCap:cfg.xpCap,
            sub:cfg.counts.reduce((total,n)=>total+n,0) + ' rondas · ' + cfg.seconds + ' s · ' + (cfg.hint ? 'Pista opcional' : 'Sin pista') }
        ])),
        'game-5': {
          Novato:     { icon: '🌱', sub: '6 aleatorias (de 24) · 20s c/u · Con pista', xpCap: 150 },
          Intermedio: { icon: '💎', sub: '8 aleatorias (de 24) · 15s c/u · Estándar', xpCap: 165 },
          Avanzado:   { icon: '✦',  sub: '10 aleatorias (de 24) · 11s c/u · Sin pista', xpCap: 185 },
          Experto:    { icon: '👑', sub: '12 aleatorias (de 24) · 8s c/u · Velocidad', xpCap: 210 }
        },
        'game-6': {
          Novato:     { icon: '🌱', sub: '2 rondas · Sin reloj · Con pista', xpCap: 150 },
          Intermedio: { icon: '💎', sub: '2 rondas · 90s por ronda', xpCap: 165 },
          Avanzado:   { icon: '✦',  sub: '2 rondas · 60s · Sin pistas', xpCap: 185 },
          Experto:    { icon: '👑', sub: '2 rondas · 40s · Cronómetro estricto', xpCap: 210 }
        },
        'game-7': {
          Novato:     { icon: '🌱', sub: '5 casos · Escudo -15% · Con pista', xpCap: 150 },
          Intermedio: { icon: '💎', sub: '6 casos · Contrasta la solicitud', xpCap: 165 },
          Avanzado:   { icon: '✦',  sub: '6 casos · Verifica la operación', xpCap: 185 },
          Experto:    { icon: '👑', sub: '6 casos · Revisa los detalles', xpCap: 210 }
        },
        'game-10': {
          Novato:     { icon: '🌱', sub: 'Con pista técnica · Sin límite', xpCap: 150 },
          Intermedio: { icon: '💎', sub: 'Modo estándar · Con pista', xpCap: 165 },
          Avanzado:   { icon: '✦',  sub: 'Sin pistas · Oído técnico', xpCap: 185 },
          Experto:    { icon: '👑', sub: '14s por audio · Sin pistas', xpCap: 210 }
        },
        'game-runner': {
          Novato:     { icon: '🌱', sub: 'Meta 2,500 pts · 3 escudos · +Infinito', xpCap: 160 },
          Intermedio: { icon: '💎', sub: 'Meta 5,000 pts · 2 escudos · +Infinito', xpCap: 185 },
          Avanzado:   { icon: '✦',  sub: 'Meta 8,000 pts · 2 escudos · +Infinito', xpCap: 215 },
          Experto:    { icon: '👑', sub: 'Meta 12,000 pts · 1 escudo · Turbo', xpCap: 250 }
        },
        'game-space': {
          Novato:     { icon: '🌱', sub: '3 carriles · Meta 2,500 · 3 escudos', xpCap: 165 },
          Intermedio: { icon: '💎', sub: '3 carriles · Meta 5,000 · 2 escudos', xpCap: 190 },
          Avanzado:   { icon: '✦',  sub: '4 carriles · Meta 8,000 · 2 escudos', xpCap: 220 },
          Experto:    { icon: '👑', sub: '5 carriles · Meta 12,000 · 1 escudo', xpCap: 255 }
        }
      };
      return specs[gameId] || specs['game-1'];
    }

    // =======================================================================
    // INICIAR MINIJUEGO ESPECÍFICO (CON SELECTOR DE DIFICULTAD INTEGRADO)
    // =======================================================================
    startGame(rawGameId, explicitLevel = null) {
      this.clearTimers();
      let gameId = String(rawGameId || '');
      if (/^\d+$/.test(gameId)) gameId = `game-${gameId}`;

      // Redirigir juegos retirados del catálogo (Sec 6 & RF05) hacia su equivalente moderno
      if (gameId === 'game-2') {
        window.TIQuest.nav?.navigateTo('section-gallery');
        return;
      }
      if (gameId === 'game-3' || gameId === 'game-9') {
        window.TIQuest.labs?.openLab('lab-hardware');
        window.TIQuest.nav?.navigateTo('section-labs');
        return;
      }
      if (gameId === 'game-4') {
        window.TIQuest.labs?.openLab('lab-cisco');
        window.TIQuest.nav?.navigateTo('section-labs');
        return;
      }
      if (gameId === 'game-8') {
        window.TIQuest.labs?.openLab('lab-security');
        window.TIQuest.nav?.navigateTo('section-labs');
        return;
      }

      this.currentGame = gameId;
      const gam = window.TIQuest?.gamification;
      const activeLevel = explicitLevel || this.perGameLevels[gameId] || (gam ? gam.getPreferredLevel() : 'Novato') || 'Novato';
      this.perGameLevels[gameId] = activeLevel;
      gam?.setPreferredLevel?.(activeLevel);

      if (window.TIQuest?.nav?.navigateTo && window.TIQuest.nav.currentSection !== 'section-minigame') {
        try {
          window.TIQuest.nav.navigateTo('section-minigame');
        } catch (e) {}
      }

      const outerContainer = document.getElementById('section-minigame');
      if (!outerContainer) return;

      const diffSpecs = this.getDifficultySpecsForGame(gameId);
      const levelsOrder = ['Novato', 'Intermedio', 'Avanzado', 'Experto'];

      outerContainer.innerHTML = `
        <div class="mg-ingame-diff-bar">
          <div class="mg-ingame-diff-head">
            <span class="mg-ingame-diff-title">🎚️ Nivel de dificultad del minijuego</span>
            <span style="font-size:11.5px; font-weight:800; color:#2E6B06;">Hasta ${diffSpecs[activeLevel]?.xpCap || 150} pts en ${activeLevel}</span>
          </div>
          <div class="mg-ingame-diff-grid" role="tablist" aria-label="Seleccionar dificultad del minijuego">
            ${levelsOrder.map((lvl) => {
              const info = diffSpecs[lvl];
              const isAct = activeLevel === lvl;
              return `
                <button type="button" role="tab" aria-selected="${isAct}" class="mg-diff-option ${isAct ? 'active' : ''}" data-mg-level="${lvl}">
                  <strong>
                    <span>${info.icon} ${lvl}</span>
                    ${isAct ? '<span style="font-size:10.5px; color:#2E6B06;">Activo ✓</span>' : ''}
                  </strong>
                  <small>${info.sub}</small>
                </button>
              `;
            }).join('')}
          </div>
        </div>
        <div id="mg-game-stage"></div>
      `;

      outerContainer.querySelectorAll('[data-mg-level]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const nextLvl = btn.getAttribute('data-mg-level');
          if (nextLvl && nextLvl !== activeLevel) {
            audioHelper.playEffect('tab');
            this.startGame(gameId, nextLvl);
          }
        });
      });

      const stage = outerContainer.querySelector('#mg-game-stage');

      switch (gameId) {
        case 'game-distro': this.runGameDistro(stage, activeLevel); break;
        case 'game-1': this.runGame1(stage, activeLevel); break;
        case 'game-5': this.runGame5(stage, activeLevel); break;
        case 'game-6': this.runGame6(stage, activeLevel); break;
        case 'game-7': this.runGame7(stage, activeLevel); break;
        case 'game-10': this.runGame10(stage, activeLevel); break;
        case 'game-runner': this.runGameRunner(stage, activeLevel); break;
        case 'game-space': this.runGameSpace(stage, activeLevel); break;
        default:
          this.renderArcadeHub();
          break;
      }
    }

    // =======================================================================
    // ACTIVIDAD FIGURA A2 MEJORADA: ¿QUÉ DISTRO O SO ES? (43 LOGOTIPOS REALES)
    // - Novato: Las 6 distros clásicas (Mint, Ubuntu, Fedora, Arch, Kali, CachyOS) · 100s
    // - Intermedio: 9 sistemas y distros populares · 80s · +2 distractores
    // - Avanzado: 12 servidores, entusiastas y BSD · 65s · +4 distractores · Sin pistas
    // - Experto: 15 distros poco conocidas / de culto / inmutables · 50s · +6 distractores
    // =======================================================================
    runGameDistro(container, level = 'Novato') {
      const CATALOG = {
        novato: [
          { id: 'mint',   name: 'Linux Mint', family: 'Base Ubuntu · Cinnamon', note: 'Conocida por su facilidad de uso y escritorio verde menta Cinnamon.' },
          { id: 'ubuntu', name: 'Ubuntu',     family: 'Canonical · Base Debian', note: 'Una de las distribuciones más usadas en escritorio, nube y servidores.' },
          { id: 'fedora', name: 'Fedora',     family: 'Comunidad Red Hat · RPM', note: 'Integra tecnologías punteras como Wayland, PipeWire y GNOME puro.' },
          { id: 'arch',   name: 'Arch Linux', family: 'Rolling Release · Pacman', note: 'Minimalista, modular y documentada mediante la famosa Arch Wiki.' },
          { id: 'kali',   name: 'Kali Linux', family: 'Auditoría y Pentesting', note: 'Especializada en ciberseguridad ofensiva y pruebas de penetración.' },
          { id: 'cachy',  name: 'CachyOS',    family: 'Base Arch · Optimizada CPU', note: 'Compila paquetes optimizados para microarquitecturas modernas x86-64-v3/v4.' }
        ],
        intermedio: [
          { id: 'windows11', name: 'Windows 11',    family: 'Microsoft · NT Kernel', note: 'Sistema comercial de escritorio con menú centrado y subsistema WSL2.' },
          { id: 'macos',     name: 'macOS',         family: 'Apple · Base UNIX/Darwin', note: 'Sistema operativo certificado UNIX optimizado para chips Apple Silicon.' },
          { id: 'android',   name: 'Android',       family: 'Móvil · Kernel Linux', note: 'El sistema móvil más extendido del planeta, basado en el kernel Linux.' },
          { id: 'debian',    name: 'Debian',        family: 'Sistema Universal · APT', note: 'Proyecto comunitario de 1993 célebre por su estabilidad extrema.' },
          { id: 'redhat',    name: 'Red Hat (RHEL)', family: 'Empresarial · RPM', note: 'Estándar corporativo en centros de datos empresariales y soporte crítico.' },
          { id: 'opensuse',  name: 'openSUSE',      family: 'Alemania · YaST / Zypper', note: 'Reconocida por su camaleón Geeko, su herramienta YaST y versión Tumbleweed.' },
          { id: 'manjaro',   name: 'Manjaro',       family: 'Base Arch · Amigable', note: 'Acerca el ecosistema Rolling Release de Arch con instaladores gráficos.' },
          { id: 'popos',     name: 'Pop!_OS',       family: 'System76 · Base Ubuntu', note: 'Desarrollada por System76 con enfoque en ciencia, IA y mosaico automático.' }
        ],
        avanzado: [
          { id: 'gentoo',     name: 'Gentoo Linux',    family: 'Compilada · Portage', note: 'Compila el sistema desde código fuente adaptándolo con banderas USE.' },
          { id: 'alpine',     name: 'Alpine Linux',    family: 'Contenedores · musl', note: 'Ultraligera (~5 MB en contenedores Docker) usando musl libc y BusyBox.' },
          { id: 'freebsd',    name: 'FreeBSD',         family: 'UNIX BSD · ZFS / Jails', note: 'Sistema derivado de Berkeley UNIX famoso por su pila de red y ZFS.' },
          { id: 'endeavour',  name: 'EndeavourOS',     family: 'Base Arch · Terminal', note: 'Sucesora espiritual de Antergos, muy fiel a Arch Linux puro.' },
          { id: 'garuda',     name: 'Garuda Linux',    family: 'Base Arch · Gaming Btrfs', note: 'Orientada a rendimiento y videojuegos con instantáneas automáticas Btrfs.' },
          { id: 'rocky',      name: 'Rocky Linux',     family: 'Servidor · 1:1 RHEL', note: 'Creada por el fundador original de CentOS para compatibilidad empresarial.' },
          { id: 'alma',       name: 'AlmaLinux',       family: 'Servidor · ABI RHEL', note: 'Distribución empresarial comunitaria respaldada por CloudLinux.' },
          { id: 'centos',     name: 'CentOS',          family: 'CentOS Stream · RPM', note: 'Plataforma previa de integración continua del ecosistema Red Hat.' },
          { id: 'zorin',      name: 'Zorin OS',        family: 'Base Ubuntu · Transición', note: 'Diseñada para facilitar la migración visual desde Windows o macOS.' },
          { id: 'elementary', name: 'elementary OS',   family: 'Escritorio Pantheon', note: 'Cuida al extremo la coherencia visual con su entorno propio Pantheon.' },
          { id: 'raspberry',  name: 'Raspberry Pi OS', family: 'ARM SBC · Base Debian', note: 'Sistema oficial optimizado para placas de desarrollo Raspberry Pi.' },
          { id: 'steamos',    name: 'SteamOS',         family: 'Valve · Arch + Proton', note: 'Impulsa Steam Deck ejecutando juegos de PC mediante la capa Proton.' },
          { id: 'kubuntu',    name: 'Kubuntu',         family: 'Ubuntu + KDE Plasma', note: 'Sabor oficial de Ubuntu con el escritorio altamente personalizable KDE Plasma.' },
          { id: 'xubuntu',    name: 'Xubuntu',         family: 'Ubuntu + Xfce ligero', note: 'Combina la base Ubuntu con el escritorio rápido y liviano Xfce.' }
        ],
        experto: [
          { id: 'nixos',     name: 'NixOS',           family: 'Declarativa e Inmutable', note: 'Todo el sistema se define en archivos funcionales reproducibles sin roturas.' },
          { id: 'void',      name: 'Void Linux',      family: 'Independiente · runit', note: 'Creada desde cero con gestor XBPS y sistema de inicio ultrarrápido runit.' },
          { id: 'slackware', name: 'Slackware',       family: '1993 · Clásica UNIX-like', note: 'La distribución de Linux en activo más antigua del mundo (Patrick Volkerding).' },
          { id: 'tails',     name: 'Tails',           family: 'Amnésica · Red Tor', note: 'No deja rastro en el equipo anfitrión y enruta todo el tráfico por Tor.' },
          { id: 'qubes',     name: 'Qubes OS',        family: 'Aislamiento Xen VMs', note: 'Seguridad mediante compartimentación estricta en máquinas virtuales aisladas.' },
          { id: 'openbsd',   name: 'OpenBSD',         family: 'BSD · Seguridad Proactiva', note: 'Cuna de OpenSSH y PF, célebre por su auditoría continua de código.' },
          { id: 'netbsd',    name: 'NetBSD',          family: 'BSD · Multi-arquitectura', note: 'Su lema es "Of course it runs NetBSD" por funcionar en decenas de CPUs.' },
          { id: 'artix',     name: 'Artix Linux',     family: 'Arch libre de systemd', note: 'Variante de Arch que emplea OpenRC, runit, s6 o dinit en lugar de systemd.' },
          { id: 'solus',     name: 'Solus',           family: 'Independiente · Budgie', note: 'Distribución independiente creadora del escritorio Budgie y gestor eopkg.' },
          { id: 'mxlinux',   name: 'MX Linux',        family: 'Base Debian + antiX', note: 'Destaca por sus MX Tools y gran rendimiento en equipos modestos.' },
          { id: 'deepin',    name: 'Deepin',          family: 'Base Debian · DDE', note: 'Conocida internacionalmente por su entorno gráfico Deepin Desktop (DDE).' },
          { id: 'asahi',     name: 'Asahi Linux',     family: 'Port Apple Silicon M1/M2', note: 'Proyecto de ingeniería inversa para ejecutar Linux nativo en chips Apple M.' },
          { id: 'parrot',    name: 'Parrot Security', family: 'Ciberseguridad y Forense', note: 'Suite ligera basada en Debian para auditoría, análisis forense y privacidad.' },
          { id: 'nobara',    name: 'Nobara Linux',    family: 'Base Fedora · Gaming/Creación', note: 'Mantenida por GloriousEggroll con parches de kernel para gaming y OBS.' },
          { id: 'lubuntu',   name: 'Lubuntu',         family: 'Ubuntu + LXQt ultraligero', note: 'Pensada para consumir muy poca RAM reviviendo portátiles antiguos.' }
        ]
      };

      const ALL_ITEMS = [
        ...CATALOG.novato,
        ...CATALOG.intermedio,
        ...CATALOG.avanzado,
        ...CATALOG.experto
      ];

      const LEVEL_CFG = {
        Novato:     { count: 6,  seconds: 100, distractors: 0, showHint: true,  xpCap: 150 },
        Intermedio: { count: 9,  seconds: 80,  distractors: 2, showHint: true,  xpCap: 175 },
        Avanzado:   { count: 12, seconds: 65,  distractors: 4, showHint: false, xpCap: 200 },
        Experto:    { count: 15, seconds: 50,  distractors: 6, showHint: false, xpCap: 240 }
      };

      const cfg = LEVEL_CFG[level] || LEVEL_CFG.Novato;
      const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);

      const buildRoundSet = () => {
        if (level === 'Novato') {
          // En Novato se conservan exactamente las 6 distros originales con sus logotipos oficiales reales
          return [...CATALOG.novato];
        }
        if (level === 'Intermedio') {
          const pickedMain = shuffle(CATALOG.intermedio).slice(0, 6);
          const pickedBase = shuffle(CATALOG.novato).slice(0, 3);
          return shuffle([...pickedMain, ...pickedBase]);
        }
        if (level === 'Avanzado') {
          const pickedAdv = shuffle(CATALOG.avanzado).slice(0, 10);
          const pickedMid = shuffle(CATALOG.intermedio).slice(0, 2);
          return shuffle([...pickedAdv, ...pickedMid]);
        }
        // Experto: 15 distros poco conocidas y de culto
        return shuffle(CATALOG.experto).slice(0, 15);
      };

      let distros = buildRoundSet();
      const buildNameBank = (activeList) => {
        const activeIds = new Set(activeList.map((d) => d.id));
        const extraPool = shuffle(ALL_ITEMS.filter((item) => !activeIds.has(item.id))).slice(0, cfg.distractors);
        return shuffle([...activeList, ...extraPool]);
      };

      let bank = buildNameBank(distros);
      let assignments = {}; // distroId -> chosenName
      let selectedName = null;
      let started = false;
      let finished = false;
      let timeLeft = cfg.seconds;

      const buildReviewHTML = () => `
        <div style="text-align:left; margin: 1rem 0 1.4rem; max-height: 250px; overflow-y: auto; padding: 10px; background: #F8FAFC; border: 1.5px solid #CBD5E1; border-radius: 14px;">
          <div style="font-size: 11.5px; font-weight: 900; text-transform: uppercase; color: #475569; margin-bottom: 8px;">
            📋 Revisión de Logotipos (${level}):
          </div>
          <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(215px, 1fr)); gap:8px;">
            ${distros.map((d) => {
              const userAns = assignments[d.id] || 'Sin responder';
              const ok = userAns === d.name;
              return `
                <div style="display:flex; align-items:center; gap:9px; padding:7px 9px; border-radius:10px; background:${ok ? '#ECFDF5' : '#FEF2F2'}; border:1.5px solid ${ok ? '#34D399' : '#FCA5A5'};">
                  <img src="assets/os-logos/${d.id}.svg?v=11" alt="" width="30" height="30" style="width:30px; height:30px; object-fit:contain; flex-shrink:0;">
                  <div style="min-width:0; font-size:11.5px; line-height:1.25;">
                    <strong style="display:block; color:#0F172A;">${ok ? '✅' : '❌'} ${d.name}</strong>
                    ${ok ? `<span style="color:#047857;">${d.family}</span>` : `<span style="color:#B91C1C;">Tu elección: ${userAns}</span>`}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;

      const draw = () => {
        const placedNames = new Set(Object.values(assignments));
        const assignedCount = Object.keys(assignments).length;

        container.innerHTML = `
          <div class="mg-play-wrapper fade-in">
            <div class="mg-play-header">
              <div class="mg-title-group">
                <h2>🐧 ¿Qué distro o SO es? · <span style="color:#2E6B06;">${level}</span></h2>
                <span>Identifica los <strong>${distros.length} logotipos oficiales reales</strong> antes de que termine el tiempo (clic o arrastrar).</span>
              </div>
              <div class="mg-header-actions">
                <span class="mg-round-chip">${assignedCount} / ${distros.length} asignados</span>
                <span class="mg-timer-chip" id="distro-timer">⏱️ ${timeLeft}s</span>
                <span class="mg-score-chip">${cfg.xpCap} pts máx.</span>
                <button type="button" class="mg-btn-sm" id="btn-distro-back">← Volver</button>
              </div>
            </div>

            <div class="mg-timer-track">
              <div class="mg-timer-fill" id="distro-timer-bar" style="width: ${(timeLeft / cfg.seconds) * 100}%;"></div>
            </div>

            <div class="mg-game-box">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
                <p style="margin:0; font-size:13.5px;">
                  ${started
                    ? (selectedName
                      ? `📌 Seleccionado: <strong style="color:#B45309;">${selectedName}</strong> — pulsa ahora sobre la tarjeta del logotipo correspondiente.`
                      : 'Elige un nombre del banco inferior y pulsa su logotipo (o arrástralo). Pulsa una tarjeta ya asignada si deseas cambiarla.')
                    : `Observa los <strong>${distros.length} logotipos reales</strong> (${cfg.distractors > 0 ? `banco con ${bank.length} opciones` : 'sin distractores'}) y pulsa <strong>Comenzar desafío</strong> para iniciar el cronómetro de <strong>${cfg.seconds}s</strong>.`}
                </p>
                <div style="display:flex; gap:8px; flex-wrap:wrap;">
                  ${!started && level !== 'Novato' ? `<button type="button" class="btn btn-secondary btn-sm" id="btn-distro-reroll">🎲 Mezclar otros logos</button>` : ''}
                  ${!started ? `<button type="button" class="mg-play-btn" id="btn-distro-start">Comenzar desafío (${cfg.seconds}s) ↗</button>` : ''}
                </div>
              </div>

              <div class="distro-cards-grid ${distros.length >= 15 ? 'cols-5' : distros.length >= 12 ? 'cols-4' : 'cols-3'}">
                ${distros.map((d, idx) => {
                  const placed = assignments[d.id];
                  return `
                    <div class="drop-zone distro-logo-card ${placed ? 'placed' : ''} ${selectedName ? 'ready-target' : ''}" data-distro-slot="${d.id}">
                      <div class="distro-logo-index">${String(idx + 1).padStart(2, '0')}</div>
                      <div class="distro-logo-pedestal">
                        <img
                          class="distro-logo-img"
                          src="assets/os-logos/${d.id}.svg?v=11"
                          alt="Logotipo misterioso ${idx + 1}"
                          width="46"
                          height="46"
                          draggable="false"
                        >
                      </div>
                      ${cfg.showHint ? `<div class="distro-family-hint">${d.family}</div>` : ''}
                      <button type="button" class="distro-name-slot ${placed ? 'filled' : ''}" data-distro-btn="${d.id}" aria-label="${placed ? `Cambiar nombre de ${d.name}` : 'Escribir nombre aquí'}" ${!started || finished ? 'disabled' : ''}>
                        ${placed ? `✓ ${placed}` : ''}
                      </button>
                    </div>
                  `;
                }).join('')}
              </div>

              <div style="background:var(--bg-card-alt); border:1.5px solid var(--border-color); border-radius:14px; padding:13px;">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:8px;">
                  <strong style="font-size:12px; text-transform:uppercase; color:var(--text-muted);">
                    Banco de Sistemas Operativos y Distribuciones (${bank.length} opciones):
                  </strong>
                  ${cfg.distractors > 0 ? `<span style="font-size:11px; font-weight:700; color:#B45309;">⚠️ Incluye ${cfg.distractors} nombres distractores</span>` : ''}
                </div>
                <div style="display:flex; flex-wrap:wrap; gap:7px;">
                  ${bank.map((b) => {
                    const used = placedNames.has(b.name);
                    const isSel = selectedName === b.name;
                    return `
                      <button
                        type="button"
                        class="btn btn-sm ${isSel ? 'btn-gold' : used ? 'btn-cream' : 'btn-secondary'}"
                        draggable="${started && !used}"
                        data-distro-name="${b.name}"
                        ${!started || used || finished ? 'disabled' : ''}
                      >
                        ⋮⋮ ${b.name}
                      </button>
                    `;
                  }).join('')}
                </div>
              </div>

              ${started && assignedCount === distros.length ? `
                <div class="text-center mt-2">
                  <button type="button" class="btn btn-encarta-green btn-lg" id="btn-distro-submit">
                    Comprobar los ${distros.length} logotipos (${level}) ✓
                  </button>
                </div>
              ` : ''}
            </div>
          </div>
        `;

        container.querySelector('#btn-distro-back')?.addEventListener('click', () => {
          this.clearTimers();
          window.TIQuest.nav?.navigateTo('section-arcade');
          this.renderArcadeHub();
        });

        container.querySelector('#btn-distro-reroll')?.addEventListener('click', () => {
          audioHelper.playEffect('click');
          distros = buildRoundSet();
          bank = buildNameBank(distros);
          assignments = {};
          selectedName = null;
          draw();
        });

        container.querySelector('#btn-distro-start')?.addEventListener('click', () => {
          started = true;
          audioHelper.playEffect('select');
          this.addTimer(setInterval(() => {
            timeLeft--;
            const el = document.getElementById('distro-timer');
            const bar = document.getElementById('distro-timer-bar');
            if (el) el.textContent = `⏱️ ${timeLeft}s`;
            if (bar) bar.style.width = `${Math.max(0, (timeLeft / cfg.seconds) * 100)}%`;
            if (timeLeft <= 0) {
              this.clearTimers();
              finished = true;
              let correctOnTimeout = 0;
              distros.forEach((d) => {
                if (assignments[d.id] === d.name) correctOnTimeout++;
              });
              this.endGame(
                'game-distro',
                correctOnTimeout,
                distros.length,
                `Se agotó el límite de ${cfg.seconds}s en nivel ${level} (llevabas ${correctOnTimeout}/${distros.length} correctos).`,
                true,
                { xpCapOverride: cfg.xpCap, extraHtml: buildReviewHTML() }
              );
            }
          }, 1000));
          draw();
        });

        container.querySelectorAll('[data-distro-name]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const clicked = btn.getAttribute('data-distro-name');
            selectedName = selectedName === clicked ? null : clicked;
            draw();
          });
          btn.addEventListener('dragstart', (e) => {
            selectedName = btn.getAttribute('data-distro-name');
            e.dataTransfer?.setData('text/plain', selectedName);
          });
        });

        const placeName = (distroId, nameVal) => {
          if (!nameVal || !started || finished) return;
          // Evitar que un mismo nombre quede duplicado en dos casillas
          Object.keys(assignments).forEach((k) => {
            if (assignments[k] === nameVal) delete assignments[k];
          });
          assignments[distroId] = nameVal;
          selectedName = null;
          audioHelper.playEffect('click');
          draw();
        };

        container.querySelectorAll('[data-distro-btn]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const did = btn.getAttribute('data-distro-btn');
            if (selectedName) {
              placeName(did, selectedName);
            } else if (assignments[did]) {
              delete assignments[did];
              audioHelper.playEffect('click');
              draw();
            }
          });
        });

        container.querySelectorAll('[data-distro-slot]').forEach((slot) => {
          slot.addEventListener('click', (e) => {
            if (e.target.closest('[data-distro-btn]')) return;
            if (!started || finished) return;
            const did = slot.getAttribute('data-distro-slot');
            if (selectedName) {
              placeName(did, selectedName);
            }
          });
          slot.addEventListener('dragover', (e) => e.preventDefault());
          slot.addEventListener('drop', (e) => {
            e.preventDefault();
            const val = e.dataTransfer?.getData('text/plain') || selectedName;
            placeName(slot.getAttribute('data-distro-slot'), val);
          });
        });

        container.querySelector('#btn-distro-submit')?.addEventListener('click', () => {
          this.clearTimers();
          finished = true;
          let correct = 0;
          distros.forEach((d) => {
            if (assignments[d.id] === d.name) correct++;
          });
          this.endGame(
            'game-distro',
            correct,
            distros.length,
            `Nivel ${level}: identificaste ${correct} de ${distros.length} sistemas operativos y distribuciones con ${timeLeft}s restantes.`,
            false,
            { xpCapOverride: cfg.xpCap, extraHtml: buildReviewHTML() }
          );
        });
      };

      draw();
    }

    // =======================================================================
    // FINALIZAR JUEGO Y ENTREGA DE RESULTADOS IDEMPOTENTES
    // =======================================================================
    endGame(gameId, score, maxScore, customMsg = '', timedOut = false, extraOpts = {}) {
      this.clearTimers();
      const activeLvl = this.perGameLevels[gameId] || 'Novato';
      const diffSpec = this.getDifficultySpecsForGame(gameId)?.[activeLvl];
      const meta = this.gamesMeta.find(g => g.id === gameId) || { title: 'Desafío', icon: '🎮', xpCap: 150 };
      const ratio = (!timedOut && maxScore > 0) ? (score / maxScore) : 0;
      const xpCap = extraOpts.xpCapOverride || diffSpec?.xpCap || meta.xpCap || 150;
      const passed = !timedOut && ratio >= 0.5;

      let rewardInfo = { xpAwarded: 0, improved: false, bestScore: score };
      if (!timedOut && window.TIQuest?.gamification?.recordActivityResult) {
        rewardInfo = window.TIQuest.gamification.recordActivityResult({
          id: gameId,
          type: 'minigame',
          score: Math.round(ratio * xpCap),
          maxScore: xpCap,
          xpCap,
          passed,
          isPractice: false,
          title: `${meta.title} (${activeLvl})`
        });
      }

      if (passed && window.TIQuest._pendingModulePractice && window.TIQuest.gamification) {
        window.TIQuest.gamification.markModulePracticePassed(window.TIQuest._pendingModulePractice, Math.round(ratio * 100));
        window.TIQuest._pendingModulePractice = null;
      }

      audioHelper.playEffect(passed ? 'fanfare' : 'wrong');

      let feedbackTitle = timedOut ? '⏱️ Tiempo agotado' : ratio >= 0.9 ? '¡Rendimiento Sobresaliente! 🌟' : passed ? '¡Buen Trabajo Técnico! 👍' : '¡Sigue practicando! 💡';
      let feedbackSub = timedOut
        ? 'Este intento obtuvo 0 puntos, pero tus logros anteriores permanecen intactos.'
        : (rewardInfo.rewardStatusText || 'Primera victoria suma 100% XP; repasos aprobados (≥70%) otorgan +10 XP máx. 2 veces.');

      const container = document.getElementById('mg-game-stage') || document.getElementById('section-minigame');
      if (!container) return;

      container.innerHTML = `
        <div class="mg-play-wrapper">
          <div class="mg-game-box">
            <div class="mg-screen-result" style="max-width: 760px;">
              <div style="font-size: 4.2rem; margin-bottom: 0.4rem;">${passed ? '🏆' : '🎯'}</div>
              <h2 style="font-size: 1.8rem; color: #1E3538; margin-bottom: 0.4rem;">${feedbackTitle}</h2>
              <p style="color: #485E60; font-size: 1rem; margin-bottom: 1.1rem;">${customMsg} ${feedbackSub}</p>

              <div style="background: #FBF9F0; border: 2px dashed #D8CEA6; border-radius: 16px; padding: 1.2rem; margin-bottom: 1.2rem;">
                <div style="display: flex; justify-content: space-around; gap:12px; flex-wrap:wrap;">
                  <div>
                    <div style="font-size: 0.8rem; color: #6C8082; text-transform: uppercase; font-weight: 800;">Dificultad</div>
                    <div style="font-size: 1.45rem; font-weight: 900; color: #2E6B06;">${activeLvl}</div>
                  </div>
                  <div>
                    <div style="font-size: 0.8rem; color: #6C8082; text-transform: uppercase; font-weight: 800;">Aciertos</div>
                    <div style="font-size: 1.8rem; font-weight: 900; color: #136B69;">${score} / ${maxScore}</div>
                  </div>
                  <div>
                    <div style="font-size: 0.8rem; color: #6C8082; text-transform: uppercase; font-weight: 800;">Mejor marca</div>
                    <div style="font-size: 1.8rem; font-weight: 900; color: #438A09;">${rewardInfo.bestScore} pts</div>
                  </div>
                  <div>
                    <div style="font-size: 0.8rem; color: #6C8082; text-transform: uppercase; font-weight: 800;">Puntos nuevos</div>
                    <div style="font-size: 1.8rem; font-weight: 900; color: #D97706;">+${rewardInfo.xpAwarded} pts</div>
                  </div>
                </div>
              </div>

              ${extraOpts.extraHtml || ''}

              <div style="display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap;">
                <button type="button" class="btn btn-secondary" id="mg-btn-replay">🔄 Reintentar en ${activeLvl}</button>
                <button type="button" class="mg-play-btn" id="mg-btn-hub">🎮 Volver a Zona de Juego</button>
              </div>
            </div>
          </div>
        </div>
      `;

      document.getElementById('mg-btn-replay')?.addEventListener('click', () => {
        audioHelper.playEffect('click');
        this.startGame(gameId, activeLvl);
      });

      document.getElementById('mg-btn-hub')?.addEventListener('click', () => {
        audioHelper.playEffect('click');
        if (window.TIQuest?.nav?.navigateTo) {
          window.TIQuest.nav.navigateTo('section-arcade');
        }
        this.renderArcadeHub();
      });
    }

    // Modal de Pistas Inteligentes (AI Tutor)
    showAIHint(contextTitle, hintText) {
      audioHelper.playEffect('click');

      // Si el tutor IA global existe, invocarlo
      if (window.TIQuest?.tutor?.showHint) {
        try {
          window.TIQuest.tutor.showHint({ title: contextTitle, hint: hintText });
        } catch (e) {}
      }

      // Opcional locución de texto
      if (window.TIQuest?.tts?.speak) {
        try {
          window.TIQuest.tts.speak(`Pista del tutor: ${hintText}`);
        } catch (e) {}
      }

      // Modal emergente interno para respuesta inmediata
      const existing = document.getElementById('mg-hint-overlay');
      if (existing) existing.remove();

      const modal = document.createElement('div');
      modal.id = 'mg-hint-overlay';
      modal.className = 'mg-modal-backdrop';
      modal.innerHTML = `
        <div class="mg-hint-dialog">
          <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.8rem;">
            <div style="font-size: 2.2rem;">🤖</div>
            <div>
              <h3 style="margin: 0; color: #a21caf; font-size: 1.2rem;">Tutor IA - Pista de Aprendizaje</h3>
              <span style="font-size: 0.82rem; color: #64748b;">${contextTitle}</span>
            </div>
          </div>
          <p style="color: #334155; line-height: 1.55; font-size: 1rem; margin: 1rem 0 1.5rem 0; background: #faf5ff; padding: 1rem; border-radius: 12px; border-left: 4px solid #c084fc;">
            "${hintText}"
          </p>
          <div style="text-align: right;">
            <button class="mg-play-btn" id="mg-close-hint" style="padding: 0.5rem 1.2rem; font-size: 0.9rem; margin-left: auto;">
              ¡Entendido, gracias!
            </button>
          </div>
        </div>
      `;
      document.body.appendChild(modal);

      document.getElementById('mg-close-hint')?.addEventListener('click', () => {
        audioHelper.playEffect('click');
        modal.remove();
      });
      modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.remove();
      });
    }

    // =======================================================================
    // MINIJUEGO 1: Completa el SO por su Imagen
    // =======================================================================
    runGame1(container, level = 'Novato') {
      const library = window.TIQuest.desktopQuiz;
      const settings = library.levels[level];
      const rounds = library.deal(level);
      let roundIndex = 0;
      let score = 0;
      const results = [];

      const renderRound = () => {
        const entry = rounds[roundIndex];
        const name = entry.name.toUpperCase();
        const hidden = library.mask(name, settings.fraction);
        let remaining = settings.seconds;
        let settled = false;
        let interval;
        let imageAvailable = Boolean(entry.photo);
        const inputs = [];
        container.innerHTML = `
          <div class="mg-play-wrapper desk-game">
            <div class="mg-play-header">
              <div class="mg-title-group">
                <h2>Completa el SO por su imagen · ${level}</h2>
                <span>Observa la interfaz y completa los caracteres que faltan.</span>
              </div>
              <div class="mg-header-actions">
                <span class="mg-round-chip">Ronda ${roundIndex + 1} / ${rounds.length}</span>
                <span class="mg-score-chip">Puntos: ${score}</span>
                <span class="mg-timer-chip" data-clock>${remaining} s</span>
              </div>
            </div>
            <div class="mg-timer-track"><div class="mg-timer-fill" data-bar></div></div>
            <div class="mg-game-box desk-box">
              <div class="desk-visual-tools" role="group" aria-label="Vista del escritorio">
                <button type="button" data-view="art">Ilustración</button>
                ${imageAvailable ? '<button type="button" data-view="photo">' + (entry.isPhotograph ? 'Fotografía real' : 'Captura real') + '</button>' : ''}
              </div>
              <div class="desk-frame" data-frame></div>
              <form class="desk-form" autocomplete="off">
                <div class="desk-caption" id="desk-answer-label">Nombre del sistema operativo</div>
                <div class="desk-letters" aria-labelledby="desk-answer-label" role="group"></div>
                <div class="desk-actions">
                  <button type="submit" class="mg-play-btn">Comprobar respuesta</button>
                  ${settings.hint ? '<button type="button" data-hint class="mg-btn-sm mg-btn-hint" aria-expanded="false">Ver pista</button>' : ''}
                </div>
              </form>
              <p class="desk-hint" hidden></p>
              <p class="desk-feedback" role="status"></p>
            </div>
          </div>`;
        const find = selector => container.querySelector(selector);
        const frame = find('[data-frame]');
        const clock = find('[data-clock]');
        const bar = find('[data-bar]');
        const feedback = find('.desk-feedback');
        const views = [...container.querySelectorAll('[data-view]')];
        const showView = mode => {
          views.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.view === mode)));
          if (mode === 'art') {
            frame.innerHTML = library.illustrate(entry);
            frame.setAttribute('role','img');
            frame.setAttribute('aria-label',entry.description);
            return;
          }
          frame.removeAttribute('role');
          frame.removeAttribute('aria-label');
          const image = new Image();
          image.alt = entry.photoDescription || entry.description;
          image.onerror = () => {
            if (!frame.contains(image)) return;
            imageAvailable = false;
            find('[data-view="photo"]').disabled = true;
            showView('art');
            feedback.textContent = 'La captura no pudo cargarse. Puedes continuar con la ilustración.';
          };
          frame.replaceChildren(image);
          image.src = entry.photo;
        };
        views.forEach(button => button.onclick = () => showView(button.dataset.view));
        showView(imageAvailable && roundIndex % 2 === 1 ? 'photo' : 'art');
        const letters = find('.desk-letters');
        let pos = 0;
        for (const word of name.split(' ')) {
          const group = document.createElement('span');
          group.className = 'desk-word';
          for (const char of word) {
            const index = pos++;
            if (!hidden.has(index)) {
              const tile = document.createElement('span');
              tile.className = 'desk-tile'; tile.textContent = char;
              group.append(tile);
              continue;
            }
            const input = document.createElement('input');
            input.className = 'desk-tile';
            input.maxLength = 1;
            input.autocomplete = 'off';
            input.spellcheck = false;
            input.setAttribute('autocapitalize','characters');
            input.setAttribute('aria-label','Carácter ' + (index+1));
            const order = inputs.length;
            inputs.push({input, char});
            input.onfocus = () => input.select();
            input.oninput = () => {
              input.value = input.value.toUpperCase().replace(/[^A-Z0-9]/g,'');
              if (input.value) inputs[order+1]?.input.focus();
              feedback.textContent = '';
            };
            input.onkeydown = event => {
              if (event.key === 'Backspace' && !input.value && order > 0) {
                event.preventDefault(); inputs[order-1].input.focus();
              }
            };
            group.append(input);
          }
          letters.append(group);
          pos++; // Separador entre palabras del nombre original.
        }
        const hint = find('[data-hint]');
        if (hint) hint.onclick = () => {
          const note = find('.desk-hint');
          note.textContent = entry.hint;
          note.hidden = !note.hidden;
          hint.setAttribute('aria-expanded',String(!note.hidden));
        };
        function grade(expired) {
          if (settled) return;
          const missing = inputs.find(({input}) => !input.value);
          if (!expired && missing) {
            feedback.textContent = 'Completa las casillas azules antes de comprobar.';
            missing.input.focus();
            return;
          }
          settled = true;
          clearInterval(interval);
          const correct = !expired && inputs.every(({input,char}) => input.value.toUpperCase() === char);
          if (correct) score++;
          results.push({name:entry.name,correct});
          inputs.forEach(({input,char}) => {input.disabled=true;input.value=char;});
          find('button[type="submit"]').disabled = true;
          if (hint) hint.disabled = true;
          audioHelper.playEffect(correct ? 'correct' : 'wrong');
          feedback.textContent = (correct ? '¡Correcto! ' : expired ? 'Se acabó el tiempo. ' : 'La respuesta era ') + entry.name + '.';
          find('.desk-box').classList.add(correct ? 'mg-flash-correct' : 'mg-flash-wrong');
          find('.mg-score-chip').textContent = 'Puntos: ' + score;
          advance();
        }
        const advance = () => this.addTimer(setTimeout(() => {
          roundIndex++;
          if (roundIndex < rounds.length) { renderRound(); return; }
          const review = '<details class="desk-review"><summary>Revisar los sistemas de esta partida</summary><ul>' +
            results.map(result => '<li>' + (result.correct ? '✓ ' : '✗ ') + result.name + '</li>').join('') +
            '</ul><a href="assets/desktops/creditos.html" target="_blank" rel="noopener">Créditos de las capturas</a></details>';
          this.endGame('game-1', score, rounds.length, '', false, {extraHtml: review});
        }, 1700));
        find('form').onsubmit = event => { event.preventDefault(); grade(false); };
        if (matchMedia('(pointer: fine)').matches) inputs[0]?.input.focus({preventScroll:true});
        interval = this.addTimer(setInterval(() => {
          clock.textContent = --remaining + ' s';
          bar.style.width = (100 * remaining / settings.seconds) + '%';
          if (remaining <= 0) grade(true);
        }, 1000));
      };
      renderRound();
    }



    // =======================================================================
    // MINIJUEGO 2: Melodía Binaria: ¿Qué Windows inició?
    // =======================================================================
    runGame2(container) {
      const allQuestions = [
        {
          id: 'win95',
          correct: 'Windows 95',
          options: ['Windows 95', 'Windows 3.1', 'Windows 98', 'MS-DOS'],
          hint: 'La célebre melodía ambient de 3.2 segundos compuesta por Brian Eno en 1995 usando sintetizadores.'
        },
        {
          id: 'win98',
          correct: 'Windows 98',
          options: ['Windows 95', 'Windows 98', 'Windows 2000', 'Windows ME'],
          hint: 'Un flourish orquestal brillante y expansivo que acompañó el auge de Internet a finales de los años 90.'
        },
        {
          id: 'winxp',
          correct: 'Windows XP',
          options: ['Windows 2000', 'Windows Vista', 'Windows XP', 'Windows 7'],
          hint: 'Cuatro notas cálidas y amigables tocadas con estilo marimba, símbolo del escritorio con la colina verde Bliss.'
        },
        {
          id: 'winvista',
          correct: 'Windows Vista / 7',
          options: ['Windows Vista / 7', 'Windows XP', 'Windows 8', 'Windows 10'],
          hint: 'Acordes modernos de campanas de cristal compuestos por Robert Fripp que representaban la interfaz Aero Glass.'
        },
        {
          id: 'win10',
          correct: 'Windows 10 / 11',
          options: ['Windows XP', 'Windows 8', 'Windows 10 / 11', 'Windows 7'],
          hint: 'Un sonido sutil, limpio y de alta frecuencia de dos campanas digitales diseñado para no saturar al usuario.'
        },
        {
          id: 'mac-chime',
          correct: 'macOS (Chime)',
          options: ['Windows 98', 'macOS (Chime)', 'Ubuntu Linux', 'AmigaOS'],
          hint: 'El legendario acorde en Fa sostenido mayor (F#) creado por Jim Reekes para indicar que el hardware Apple está listo.'
        }
      ];

      // Barajar preguntas
      const questions = allQuestions.sort(() => Math.random() - 0.5);
      let currentRound = 0;
      let score = 0;
      let timeLeft = 20;
      let timerInterval = null;

      const renderRound = () => {
        if (currentRound >= questions.length) {
          this.endGame('game-2', score, questions.length);
          return;
        }

        const q = questions[currentRound];
        timeLeft = 20;

        container.innerHTML = `
          <div class="mg-play-wrapper">
            <div class="mg-play-header">
              <div class="mg-title-group">
                <h2>🎵 Melodía Binaria: ¿Qué Windows inició?</h2>
                <span>Escucha atentamente el sonido de arranque e identifica el sistema operativo</span>
              </div>
              <div class="mg-header-actions">
                <div class="mg-round-chip">Ronda ${currentRound + 1} / ${questions.length}</div>
                <div class="mg-score-chip">Puntos: ${score}</div>
                <div class="mg-timer-chip" id="mg-timer-text">⏱️ 20s</div>
                <button class="mg-btn-sm mg-btn-hint" id="mg-hint-btn">🤖 Pista IA</button>
              </div>
            </div>

            <div class="mg-timer-track">
              <div class="mg-timer-fill" id="mg-timer-bar" style="width: 100%;"></div>
            </div>

            <div class="mg-game-box" id="mg-game-box">
              <div style="text-align: center; margin: auto; max-width: 600px; width: 100%;">
                
                <canvas id="mg-audio-canvas" class="mg-canvas-audio" width="480" height="100"></canvas>

                <div style="margin: 1.5rem 0;">
                  <button class="mg-play-btn" id="mg-btn-playsound" style="margin: 0 auto; padding: 0.9rem 2rem; font-size: 1.1rem; background: linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%);">
                    <span>🔊 Reproducir Sonido</span>
                  </button>
                </div>

                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-top: 1.8rem;">
                  ${q.options.map(opt => `
                    <button class="mg-btn-sm mg-option-btn" data-answer="${opt}" style="padding: 1.1rem; font-size: 1.05rem; justify-content: center; font-weight: 700; background: #f8fafc; border: 2px solid #e2e8f0;">
                      ${opt}
                    </button>
                  `).join('')}
                </div>
              </div>
            </div>
          </div>
        `;

        document.getElementById('mg-hint-btn')?.addEventListener('click', () => {
          this.showAIHint('Pista de Audio', q.hint);
        });

        // Osciloscopio en Canvas
        const canvas = document.getElementById('mg-audio-canvas');
        let isWaveActive = false;
        let wavePhase = 0;

        const drawWave = () => {
          if (!canvas) return;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(0, 0, canvas.width, canvas.height);

          ctx.lineWidth = 2.5;
          ctx.strokeStyle = isWaveActive ? '#38bdf8' : '#334155';
          ctx.beginPath();

          const sliceWidth = canvas.width / 60;
          let x = 0;

          for (let i = 0; i <= 60; i++) {
            const amp = isWaveActive ? 28 * Math.sin(i * 0.2 + wavePhase) : 4 * Math.sin(i * 0.1);
            const y = (canvas.height / 2) + amp;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
            x += sliceWidth;
          }
          ctx.stroke();

          if (isWaveActive) wavePhase += 0.25;
          this.activeRaf = requestAnimationFrame(drawWave);
        };
        drawWave();

        const playAudioSample = () => {
          audioHelper.playSound(q.id);
          isWaveActive = true;
          setTimeout(() => { isWaveActive = false; }, 3200);
        };

        // Reproducir automáticamente al iniciar ronda
        setTimeout(playAudioSample, 400);

        document.getElementById('mg-btn-playsound')?.addEventListener('click', () => {
          playAudioSample();
        });

        // Manejador de respuestas
        const handleChoice = (selectedBtn) => {
          clearInterval(timerInterval);
          const chosen = selectedBtn.getAttribute('data-answer');
          const isCorrect = (chosen === q.correct);

          const allBtns = container.querySelectorAll('.mg-option-btn');
          allBtns.forEach(btn => {
            btn.disabled = true;
            if (btn.getAttribute('data-answer') === q.correct) {
              btn.style.background = '#dcfce7';
              btn.style.borderColor = '#22c55e';
              btn.style.color = '#15803d';
            } else if (btn === selectedBtn) {
              btn.style.background = '#fee2e2';
              btn.style.borderColor = '#ef4444';
              btn.style.color = '#b91c1c';
            }
          });

          const box = document.getElementById('mg-game-box');
          if (isCorrect) {
            score++;
            audioHelper.playEffect('correct');
            if (box) box.classList.add('mg-flash-correct');
          } else {
            audioHelper.playEffect('wrong');
            if (box) box.classList.add('mg-flash-wrong');
          }

          setTimeout(() => {
            currentRound++;
            renderRound();
          }, 1800);
        };

        container.querySelectorAll('.mg-option-btn').forEach(btn => {
          btn.addEventListener('click', (e) => {
            handleChoice(e.currentTarget);
          });
        });

        // Temporizador de 20 segundos
        const timerBar = document.getElementById('mg-timer-bar');
        const timerText = document.getElementById('mg-timer-text');

        timerInterval = setInterval(() => {
          timeLeft--;
          if (timerText) timerText.textContent = `⏱️ ${timeLeft}s`;
          if (timerBar) timerBar.style.width = `${(timeLeft / 20) * 100}%`;

          if (timeLeft <= 0) {
            clearInterval(timerInterval);
            audioHelper.playEffect('wrong');
            setTimeout(() => {
              currentRound++;
              renderRound();
            }, 1000);
          }
        }, 1000);
        this.addTimer(timerInterval);
      };

      renderRound();
    }

    // =======================================================================
    // MINIJUEGO 3: Une con Líneas: Hardware y Función
    // =======================================================================
    runGame3(container) {
      const roundsData = [
        {
          title: 'Componentes Principales (Ronda 1)',
          hint: 'El Procesador (CPU) ejecuta las órdenes del software, la RAM es veloz pero temporal y el SSD retiene tus archivos permanentemente.',
          pairs: [
            { id: 'cpu', left: 'CPU (Procesador)', right: 'Ejecuta instrucciones y procesa datos del sistema', icon: '🧠' },
            { id: 'ram', left: 'Memoria RAM', right: 'Almacenamiento temporal volátil de alta velocidad', icon: '⚡' },
            { id: 'ssd', left: 'Unidad SSD', right: 'Almacenamiento permanente de estado sólido sin partes móviles', icon: '💾' },
            { id: 'mobo', left: 'Placa Base (Motherboard)', right: 'Circuito principal que conecta todos los componentes', icon: '🖲️' },
            { id: 'psu', left: 'Fuente de Poder (PSU)', right: 'Convierte corriente alterna en continua para alimentar el PC', icon: '🔌' }
          ]
        },
        {
          title: 'Componentes Gráficos y Soporte (Ronda 2)',
          hint: 'La GPU se especializa en gráficos vectoriales y píxeles, mientras la batería CMOS evita que el reloj y BIOS se borren al apagar el PC.',
          pairs: [
            { id: 'gpu', left: 'Tarjeta de Video (GPU)', right: 'Procesa y renderiza gráficos e imágenes en pantalla', icon: '🎮' },
            { id: 'hdd', left: 'Disco Duro (HDD)', right: 'Almacenamiento magnético mecánico de gran capacidad', icon: '💽' },
            { id: 'nic', left: 'Tarjeta de Red (NIC)', right: 'Permite la conexión del equipo a redes LAN o WiFi', icon: '🌐' },
            { id: 'cooler', left: 'Disipador y Ventilador', right: 'Enfría el procesador evacuando el calor generado', icon: '❄️' },
            { id: 'cmos', left: 'Batería CMOS', right: 'Mantiene la configuración del BIOS cuando el PC está apagado', icon: '🔋' }
          ]
        }
      ];

      this.runLineMatchingGame(container, 'game-3', '🔧 Une con Líneas: Hardware y Función', roundsData);
    }

    // =======================================================================
    // MINIJUEGO 4: Une con Líneas: Redes e Internet
    // =======================================================================
    runGame4(container) {
      const roundsData = [
        {
          title: 'Infraestructura de Red (Ronda 1)',
          hint: 'El Router conecta distintas redes públicas y privadas, el Switch conmuta tramas por MAC y el DNS traduce nombres a IPs numéricas.',
          pairs: [
            { id: 'router', left: 'Router', right: 'Dirige paquetes entre redes diferentes y conecta a Internet', icon: '📡' },
            { id: 'switch', left: 'Switch', right: 'Interconecta dispositivos en una red local (LAN) por MAC', icon: '🔀' },
            { id: 'utp', left: 'Cable UTP (RJ45)', right: 'Medio físico de cobre trenzado para transmisión de datos', icon: '🔌' },
            { id: 'fiber', left: 'Fibra Óptica', right: 'Transmite datos mediante pulsos de luz a alta velocidad', icon: '💡' },
            { id: 'dns', left: 'Servidor DNS', right: 'Traduce nombres de dominio a direcciones IP numéricas', icon: '📖' }
          ]
        },
        {
          title: 'Seguridad y Protocolos (Ronda 2)',
          hint: 'El Firewall inspecciona y filtra el tráfico de red peligroso, mientras TCP/IP define las reglas de empaquetado y entrega mundial.',
          pairs: [
            { id: 'firewall', left: 'Firewall', right: 'Filtra tráfico de red y bloquea accesos no autorizados', icon: '🛡️' },
            { id: 'ap', left: 'Access Point (AP)', right: 'Extiende la red cableada mediante señal inalámbrica WiFi', icon: '📶' },
            { id: 'webserver', left: 'Servidor Web', right: 'Aloja y entrega páginas web a los navegadores clientes', icon: '🖥️' },
            { id: 'ip', left: 'Dirección IP', right: 'Identificador numérico único de un dispositivo en red', icon: '🏷️' },
            { id: 'tcpip', left: 'Protocolo TCP/IP', right: 'Conjunto de reglas que gobierna la comunicación en Internet', icon: '📜' }
          ]
        }
      ];

      this.runLineMatchingGame(container, 'game-4', '🌐 Une con Líneas: Redes e Internet', roundsData);
    }

    // MOTOR REUTILIZABLE DE CONEXIÓN CON LÍNEAS SVG CURVAS (Para Juegos 3 y 4)
    runLineMatchingGame(container, gameId, gameTitle, roundsData) {
      let currentRoundIdx = 0;
      let totalScore = 0;

      const renderRound = () => {
        if (currentRoundIdx >= roundsData.length) {
          this.endGame(gameId, totalScore, roundsData.length * 5);
          return;
        }

        const currentData = roundsData[currentRoundIdx];
        const leftItems = [...currentData.pairs];
        // Barajar ítems de la derecha para reto
        const rightItems = [...currentData.pairs].sort(() => Math.random() - 0.5);

        // Estado de conexiones: key = leftId, val = rightId
        const connections = {};
        let selectedLeftId = null;

        container.innerHTML = `
          <div class="mg-play-wrapper">
            <div class="mg-play-header">
              <div class="mg-title-group">
                <h2>${gameTitle}</h2>
                <span>${currentData.title}: Haz clic en un elemento de la izquierda y luego en su función</span>
              </div>
              <div class="mg-header-actions">
                <div class="mg-round-chip">Ronda ${currentRoundIdx + 1} / ${roundsData.length}</div>
                <div class="mg-score-chip">Puntos: ${totalScore}</div>
                <button class="mg-btn-sm mg-btn-hint" id="mg-hint-btn">🤖 Pista IA</button>
              </div>
            </div>

            <div class="mg-game-box" id="mg-game-box" style="padding: 1.5rem; position: relative;">
              <!-- Overlay SVG para trazo de curvas Bezier -->
              <svg id="mg-lines-svg" style="position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 5;"></svg>

              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 4rem; position: relative; z-index: 10;">
                <!-- Columna Izquierda -->
                <div id="mg-col-left" style="display: flex; flex-direction: column; gap: 1rem;">
                  ${leftItems.map(item => `
                    <div class="mg-match-node" data-left-id="${item.id}" style="background: #f8fafc; border: 2px solid #cbd5e1; border-radius: 12px; padding: 0.9rem 1.1rem; display: flex; align-items: center; justify-content: space-between; cursor: pointer; user-select: none; transition: all 0.2s;">
                      <div style="display: flex; align-items: center; gap: 0.75rem; font-weight: 700; color: #0f172a; font-size: 0.98rem;">
                        <span style="font-size: 1.5rem;">${item.icon}</span>
                        <span>${item.left}</span>
                      </div>
                      <div class="mg-port-dot" style="width: 14px; height: 14px; border-radius: 50%; background: #94a3b8; border: 2px solid #ffffff; box-shadow: 0 0 0 2px #cbd5e1;"></div>
                    </div>
                  `).join('')}
                </div>

                <!-- Columna Derecha -->
                <div id="mg-col-right" style="display: flex; flex-direction: column; gap: 1rem;">
                  ${rightItems.map(item => `
                    <div class="mg-match-node" data-right-id="${item.id}" style="background: #f8fafc; border: 2px solid #cbd5e1; border-radius: 12px; padding: 0.9rem 1.1rem; display: flex; align-items: center; justify-content: space-between; cursor: pointer; user-select: none; transition: all 0.2s;">
                      <div class="mg-port-dot" style="width: 14px; height: 14px; border-radius: 50%; background: #94a3b8; border: 2px solid #ffffff; box-shadow: 0 0 0 2px #cbd5e1;"></div>
                      <div style="font-size: 0.88rem; color: #334155; line-height: 1.4; padding-left: 0.8rem; font-weight: 500;">
                        ${item.right}
                      </div>
                    </div>
                  `).join('')}
                </div>
              </div>

              <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 2rem; pt: 1rem; border-top: 1px solid #e2e8f0;">
                <button class="mg-btn-sm" id="mg-btn-clear" style="color: #64748b;">
                  🗑️ Limpiar Conexiones
                </button>
                <button class="mg-play-btn" id="mg-btn-validate" style="min-width: 190px;">
                  <span>Validar Conexiones</span>
                  <span>✓</span>
                </button>
              </div>
            </div>
          </div>
        `;

        document.getElementById('mg-hint-btn')?.addEventListener('click', () => {
          this.showAIHint('Pista de Emparejamiento', currentData.hint);
        });

        const svgEl = document.getElementById('mg-lines-svg');
        const boxEl = document.getElementById('mg-game-box');
        const colors = ['#0284c7', '#8b5cf6', '#10b981', '#f59e0b', '#ec4899'];

        const redrawLines = (validationResults = null) => {
          if (!svgEl || !boxEl) return;
          svgEl.innerHTML = '';
          const boxRect = boxEl.getBoundingClientRect();

          let colorIdx = 0;
          for (const [leftId, rightId] of Object.entries(connections)) {
            const leftEl = container.querySelector(`[data-left-id="${leftId}"] .mg-port-dot`);
            const rightEl = container.querySelector(`[data-right-id="${rightId}"] .mg-port-dot`);

            if (leftEl && rightEl) {
              const rL = leftEl.getBoundingClientRect();
              const rR = rightEl.getBoundingClientRect();

              const x1 = (rL.left + rL.width / 2) - boxRect.left;
              const y1 = (rL.top + rL.height / 2) - boxRect.top;
              const x2 = (rR.left + rR.width / 2) - boxRect.left;
              const y2 = (rR.top + rR.height / 2) - boxRect.top;

              const dx = (x2 - x1) * 0.5;
              const pathD = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;

              let strokeColor = colors[colorIdx % colors.length];
              let strokeWidth = 3.5;
              let dash = 'none';

              if (validationResults) {
                const isCorrect = (leftId === rightId);
                strokeColor = isCorrect ? '#10b981' : '#ef4444';
                dash = isCorrect ? 'none' : '6,4';
              }

              const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
              path.setAttribute('d', pathD);
              path.setAttribute('fill', 'none');
              path.setAttribute('stroke', strokeColor);
              path.setAttribute('stroke-width', strokeWidth);
              path.setAttribute('stroke-linecap', 'round');
              if (dash !== 'none') path.setAttribute('stroke-dasharray', dash);
              svgEl.appendChild(path);

              colorIdx++;
            }
          }
        };

        window.addEventListener('resize', () => redrawLines());

        // Eventos de selección y enlace
        container.querySelectorAll('[data-left-id]').forEach(el => {
          el.addEventListener('click', () => {
            const lId = el.getAttribute('data-left-id');
            audioHelper.playEffect('click');

            // Si ya estaba conectado, desvincular
            if (connections[lId]) {
              delete connections[lId];
              redrawLines();
            }

            container.querySelectorAll('[data-left-id]').forEach(node => {
              node.style.borderColor = '#cbd5e1';
              node.style.background = '#f8fafc';
            });

            selectedLeftId = lId;
            el.style.borderColor = '#0284c7';
            el.style.background = '#f0f9ff';
          });
        });

        container.querySelectorAll('[data-right-id]').forEach(el => {
          el.addEventListener('click', () => {
            if (!selectedLeftId) return;
            const rId = el.getAttribute('data-right-id');
            audioHelper.playEffect('click');

            // Si otro ya usaba este rightId, desvincularlo
            for (const key in connections) {
              if (connections[key] === rId) delete connections[key];
            }

            connections[selectedLeftId] = rId;

            // Restablecer estilos de selección
            container.querySelectorAll('[data-left-id]').forEach(node => {
              node.style.borderColor = '#cbd5e1';
              node.style.background = '#f8fafc';
            });
            selectedLeftId = null;

            redrawLines();
          });
        });

        document.getElementById('mg-btn-clear')?.addEventListener('click', () => {
          audioHelper.playEffect('click');
          for (const k in connections) delete connections[k];
          selectedLeftId = null;
          redrawLines();
        });

        // Validar respuestas
        document.getElementById('mg-btn-validate')?.addEventListener('click', () => {
          const keys = Object.keys(connections);
          if (keys.length < 5) {
            alert('Por favor conecta los 5 elementos antes de validar.');
            return;
          }

          let roundScore = 0;
          for (const [leftId, rightId] of Object.entries(connections)) {
            if (leftId === rightId) roundScore++;
          }

          totalScore += roundScore;
          redrawLines(true);

          if (roundScore >= 4) {
            audioHelper.playEffect('correct');
          } else {
            audioHelper.playEffect('wrong');
          }

          const btn = document.getElementById('mg-btn-validate');
          if (btn) {
            btn.disabled = true;
            btn.textContent = `Aciertos: ${roundScore} / 5`;
          }

          setTimeout(() => {
            currentRoundIdx++;
            renderRound();
          }, 2400);
        });
      };

      renderRound();
    }

    // =======================================================================
    // MINIJUEGO 5: Autocompletado Rápido de TI (96 palabras en 4 niveles)
    // =======================================================================
    runGame5(container, level = 'Novato') {
      const banksByLevel = {
        Novato: [
          { word: 'MOUSE', clue: 'Dispositivo apuntador que mueve el cursor en pantalla y permite hacer clic.' },
          { word: 'TECLADO', clue: 'Periférico con teclas alfanuméricas para escribir texto y atajos en la computadora.' },
          { word: 'MONITOR', clue: 'Pantalla principal que muestra imágenes, ventanas y texto generados por el equipo.' },
          { word: 'ROUTER', clue: 'Equipo de red que conecta tus dispositivos domésticos con Internet y reparte señal.' },
          { word: 'CPU', clue: 'Cerebro del computador que procesa instrucciones y cálculos de cada programa.' },
          { word: 'RAM', clue: 'Memoria rápida temporal donde viven los programas que tienes abiertos ahora mismo.' },
          { word: 'USB', clue: 'Puerto universal empleado para conectar pendrives, teclados, ratones y cargadores.' },
          { word: 'WIFI', clue: 'Tecnología inalámbrica por ondas de radio para conectarse a redes sin cables.' },
          { word: 'INTERNET', clue: 'Red mundial gigante que interconecta millones de computadoras y servidores.' },
          { word: 'ARCHIVO', clue: 'Documento, foto, canción o programa guardado con un nombre dentro del sistema.' },
          { word: 'CARPETA', clue: 'Contenedor lógico del explorador donde organizas archivos ordenadamente.' },
          { word: 'CORREO', clue: 'Servicio digital para enviar y recibir mensajes electrónicos con archivos adjuntos.' },
          { word: 'CLAVE', clue: 'Contraseña secreta personal que protege el acceso a tu cuenta o dispositivo.' },
          { word: 'ANTIVIRUS', clue: 'Programa defensivo que detecta y bloquea amenazas y archivos sospechosos.' },
          { word: 'IMPRESORA', clue: 'Periférico de salida que plasma documentos y fotografías digitales sobre papel.' },
          { word: 'PANTALLA', clue: 'Superficie visual táctil o LCD/OLED donde ves la interfaz gráfica.' },
          { word: 'NAVEGADOR', clue: 'Aplicación como Chrome o Firefox usada para abrir páginas web.' },
          { word: 'DISCO', clue: 'Unidad física de almacenamiento (SSD o HDD) que guarda información sin apagarse.' },
          { word: 'BATERIA', clue: 'Componente recargable que suministra energía eléctrica a laptops y teléfonos.' },
          { word: 'CAMARA', clue: 'Sensor óptico integrado para videollamadas, fotografías y lectura de QR.' },
          { word: 'SISTEMA', clue: 'Software base como Windows o Linux que coordina hardware y aplicaciones.' },
          { word: 'PROGRAMA', clue: 'Conjunto de instrucciones escritas para que la computadora realice una tarea.' },
          { word: 'SERVIDOR', clue: 'Computadora potente que entrega páginas web, juegos o archivos a otros usuarios.' },
          { word: 'PIXEL', clue: 'Punto luminoso mínimo de color que compone toda imagen o pantalla digital.' }
        ],
        Intermedio: [
          { word: 'PHISHING', clue: 'Engaño mediante correos o mensajes falsos para robar claves y datos bancarios.' },
          { word: 'FIREWALL', clue: 'Barrera de seguridad que filtra tráfico de red y bloquea accesos no autorizados.' },
          { word: 'PROTOCOLO', clue: 'Conjunto formal de reglas que define cómo se comunican dos dispositivos en red.' },
          { word: 'HARDWARE', clue: 'Todas las partes físicas y electrónicas tangibles de una computadora.' },
          { word: 'SOFTWARE', clue: 'Programas, aplicaciones y sistemas lógicos intangibles que corren sobre el hardware.' },
          { word: 'MALWARE', clue: 'Nombre general para cualquier programa hostil diseñado para dañar o espiar equipos.' },
          { word: 'TROYANO', clue: 'Programa malicioso disfrazado de aplicación inofensiva para engañar al usuario.' },
          { word: 'MODEM', clue: 'Equipo modulador-demodulador que adapta la señal del proveedor a datos digitales.' },
          { word: 'SWITCH', clue: 'Dispositivo que interconecta computadoras dentro de una red local usando direcciones MAC.' },
          { word: 'ETHERNET', clue: 'Estándar cableado clásico con conector RJ45 para redes locales veloces y estables.' },
          { word: 'DOMINIO', clue: 'Nombre legible de un sitio web (como tiquest.edu) antes de traducirse a IP.' },
          { word: 'MEMORIA', clue: 'Espacio electrónico donde la computadora retiene datos de forma temporal o permanente.' },
          { word: 'TERMINAL', clue: 'Consola de comandos de texto para controlar el sistema operativo con precisión.' },
          { word: 'RESPALDO', clue: 'Copia de seguridad externa para recuperar archivos ante fallos o ransomware.' },
          { word: 'BINARIO', clue: 'Sistema numérico base 2 que representa toda la información usando solo 0 y 1.' },
          { word: 'ALGORITMO', clue: 'Secuencia finita de pasos lógicos ordenados para resolver un problema.' },
          { word: 'DISIPADOR', clue: 'Bloque metálico con aletas o ventilador que extrae calor del procesador.' },
          { word: 'NUCLEO', clue: 'Unidad de procesamiento independiente dentro del chip de la CPU (core).' },
          { word: 'ENLACE', clue: 'Vínculo hipertexto o canal de comunicación que une dos puntos.' },
          { word: 'CONEXION', clue: 'Sesión establecida entre cliente y servidor para intercambiar paquetes de datos.' },
          { word: 'VENTANA', clue: 'Área rectangular en pantalla donde se muestra y controla una aplicación gráfica.' },
          { word: 'TARJETA', clue: 'Placa de expansión dedicada, como la gráfica (GPU) o de red.' },
          { word: 'CONSOLA', clue: 'Interfaz de línea de comandos o terminal usada para administrar software y redes.' },
          { word: 'GRAFICA', clue: 'Tarjeta o unidad especializada en acelerar videojuegos, render 3D e IA.' }
        ],
        Avanzado: [
          { word: 'MOTHERBOARD', clue: 'Placa base principal que interconecta CPU, RAM, almacenamiento y ranuras PCIe.' },
          { word: 'PROCESADOR', clue: 'Circuito integrado que ejecuta el ciclo Fetch, Decode y Execute en gigahercios.' },
          { word: 'RANSOMWARE', clue: 'Malware extorsivo que cifra archivos personales y exige un rescate económico.' },
          { word: 'ENCRIPTAR', clue: 'Transformar información legible en datos cifrados ilegibles sin la clave correcta.' },
          { word: 'BANDWIDTH', clue: 'Ancho de banda o capacidad máxima de datos por segundo en un enlace de red.' },
          { word: 'COMPILADOR', clue: 'Traductor que convierte código fuente completo a lenguaje máquina antes de ejecutarlo.' },
          { word: 'PSEUDOCODIGO', clue: 'Representación clara de algoritmos en lenguaje humano cercano a la programación.' },
          { word: 'HIPERTEXTO', clue: 'Sistema de documentos conectados mediante enlaces navegables, base de la Web.' },
          { word: 'SUBRED', clue: 'Subdivisión lógica de una red IP usando máscara para organizar dispositivos y tráfico.' },
          { word: 'KERNEL', clue: 'Núcleo privilegiado del sistema operativo que administra CPU, RAM y hardware.' },
          { word: 'CONTROLADOR', clue: 'Driver que traduce instrucciones del sistema operativo al hardware específico.' },
          { word: 'FIRMWARE', clue: 'Software permanente grabado en chips como UEFI o BIOS para iniciar el equipo.' },
          { word: 'LATENCIA', clue: 'Tiempo en milisegundos que tarda un paquete de red en viajar ida y vuelta.' },
          { word: 'PAQUETE', clue: 'Fragmento numerado de datos que viaja independientemente por redes TCP/IP.' },
          { word: 'VARIABLE', clue: 'Espacio con nombre en memoria donde un programa guarda valores que pueden cambiar.' },
          { word: 'CONDICIONAL', clue: 'Estructura if/else que elige qué bloque ejecutar evaluando una expresión booleana.' },
          { word: 'BUCLE', clue: 'Ciclo repetitivo (for o while) que automatiza tareas hasta cumplir una condición.' },
          { word: 'FUNCION', clue: 'Bloque modular reutilizable de código que recibe parámetros y retorna un resultado.' },
          { word: 'DEPURAR', clue: 'Localizar, rastrear y corregir bugs lógicos o de sintaxis en un programa.' },
          { word: 'PARTICION', clue: 'División lógica independiente dentro de una unidad SSD o HDD.' },
          { word: 'PUERTO', clue: 'Número lógico (como 80 o 443) o conector físico donde escucha un servicio.' },
          { word: 'TRANSISTOR', clue: 'Interruptor semiconductor microscópico que sustituyó a las válvulas de vacío.' },
          { word: 'CORTAFUEGOS', clue: 'Equivalente en español de firewall para filtrar puertos y tráfico peligroso.' },
          { word: 'ESCANER', clue: 'Herramienta de red o periférico usada para inspeccionar puertos activos o documentos.' }
        ],
        Experto: [
          { word: 'CRIPTOGRAFIA', clue: 'Disciplina matemática que garantiza confidencialidad, integridad y firma digital.' },
          { word: 'AUTENTICACION', clue: 'Proceso de verificar fehacientemente la identidad de un usuario o servicio (MFA).' },
          { word: 'VIRTUALIZACION', clue: 'Técnica para ejecutar múltiples máquinas virtuales aisladas sobre un mismo servidor físico.' },
          { word: 'HIPERVISOR', clue: 'Capa de software o firmware que crea, asigna recursos y gobierna máquinas virtuales.' },
          { word: 'MULTIPLEXOR', clue: 'Circuito o técnica que combina varias señales independientes en un único canal.' },
          { word: 'CONTENEDOR', clue: 'Entorno ligero aislado que empaqueta una app con sus dependencias portables.' },
          { word: 'REPOSITORIO', clue: 'Almacén versionado en Git que conserva historial de commits, ramas y código.' },
          { word: 'CONCURRENCIA', clue: 'Capacidad de gestionar múltiples hilos o tareas avanzando simultáneamente sin bloqueos.' },
          { word: 'RECURSIVIDAD', clue: 'Técnica donde una función se invoca a sí misma hasta alcanzar su caso base.' },
          { word: 'TRAZABILIDAD', clue: 'Registro completo de auditoría para reconstruir qué ocurrió paso a paso en un sistema.' },
          { word: 'SEGMENTACION', clue: 'Dividir una red corporativa o memoria en zonas aisladas para contener ataques.' },
          { word: 'VULNERABILIDAD', clue: 'Debilidad de diseño o configuración explotable para comprometer un sistema.' },
          { word: 'DESBORDAMIENTO', clue: 'Fallo crítico al escribir datos fuera del búfer reservado en memoria.' },
          { word: 'POLIMORFISMO', clue: 'Principio orientado a objetos donde distintos tipos responden a una misma interfaz.' },
          { word: 'ENCAPSULAMIENTO', clue: 'Ocultar detalles internos de un módulo o envolver datos con cabeceras de protocolo.' },
          { word: 'ARQUITECTURA', clue: 'Diseño estructural integral que define componentes, buses e interacciones del sistema.' },
          { word: 'SINCRONIZACION', clue: 'Coordinación temporal precisa entre relojes, hilos o copias distribuidas.' },
          { word: 'INTEROPERABILIDAD', clue: 'Capacidad de sistemas y marcas distintas para intercambiar datos sin fricción.' },
          { word: 'REDUNDANCIA', clue: 'Duplicación estratégica de enlaces, fuentes o discos para tolerar fallos sin caer.' },
          { word: 'CIBERSEGURIDAD', clue: 'Conjunto integral de controles técnicos y humanos para proteger activos digitales.' },
          { word: 'CONMUTACION', clue: 'Reenvío rápido de tramas o paquetes dentro de switches y núcleos de red.' },
          { word: 'ORQUESTACION', clue: 'Automatización del despliegue, escalado y recuperación de múltiples contenedores.' },
          { word: 'PAGINACION', clue: 'Mecanismo de memoria virtual que divide procesos en bloques fijos entre RAM y disco.' },
          { word: 'INTERPRETE', clue: 'Motor que lee y ejecuta instrucciones de alto nivel línea por línea al vuelo.' }
        ]
      };

      const g5Cfg = ({
        Novato:     { words: 6,  secs: 20, hint: true,  maskRatio: 0.30, maxBlanks: 3 },
        Intermedio: { words: 8,  secs: 15, hint: true,  maskRatio: 0.40, maxBlanks: 4 },
        Avanzado:   { words: 10, secs: 11, hint: false, maskRatio: 0.52, maxBlanks: 6 },
        Experto:    { words: 12, secs: 8,  hint: false, maskRatio: 0.62, maxBlanks: 9 }
      })[level] || { words: 8, secs: 15, hint: true, maskRatio: 0.40, maxBlanks: 4 };

      const shuffle = (arr) => {
        const copy = [...arr];
        for (let i = copy.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
      };

      const buildDynamicMask = (word) => {
        const letters = word.split('');
        if (letters.length <= 3) return letters.map((c, idx) => (idx === 1 ? '_' : c)).join(' ');
        const interiorIndices = [];
        for (let i = 1; i < letters.length - 1; i++) interiorIndices.push(i);
        const targetBlanks = Math.min(
          interiorIndices.length,
          Math.max(1, Math.min(g5Cfg.maxBlanks, Math.round(letters.length * g5Cfg.maskRatio)))
        );
        const pickedBlanks = new Set(shuffle(interiorIndices).slice(0, targetBlanks));
        return letters.map((ch, idx) => (pickedBlanks.has(idx) ? '_' : ch)).join(' ');
      };

      this._lastGame5Words = this._lastGame5Words || {};
      const pool = banksByLevel[level] || banksByLevel.Intermedio;
      const lastSet = new Set(this._lastGame5Words[level] || []);
      const unseen = shuffle(pool.filter((item) => !lastSet.has(item.word)));
      const seen = shuffle(pool.filter((item) => lastSet.has(item.word)));
      const selectedWords = [...unseen, ...seen].slice(0, g5Cfg.words).map((item) => ({
        ...item,
        masked: buildDynamicMask(item.word)
      }));
      this._lastGame5Words[level] = selectedWords.map((item) => item.word);

      let currentRound = 0;
      let score = 0;
      let timeLeft = g5Cfg.secs;
      let timerInterval = null;

      const normalizeAnswer = (str) => String(str || '')
        .trim()
        .toUpperCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');

      const renderRound = () => {
        if (currentRound >= selectedWords.length) {
          this.endGame('game-5', score, selectedWords.length);
          return;
        }

        const item = selectedWords[currentRound];
        timeLeft = g5Cfg.secs;
        let roundResolved = false;

        container.innerHTML = `
          <div class="mg-play-wrapper">
            <div class="mg-play-header">
              <div class="mg-title-group">
                <h2>⌨️ Autocompletado Rápido de TI · <span style="color:#2E6B06;">${level}</span></h2>
                <span>Lee la definición técnica y completa la palabra aleatoria antes que expire el reloj (${pool.length} términos en este nivel)</span>
              </div>
              <div class="mg-header-actions">
                <div class="mg-round-chip">Palabra ${currentRound + 1} / ${selectedWords.length}</div>
                <div class="mg-score-chip">Puntos: ${score}</div>
                <div class="mg-timer-chip" id="mg-timer-text">⏱️ ${g5Cfg.secs}s</div>
                ${g5Cfg.hint ? '<button class="mg-btn-sm mg-btn-hint" id="mg-hint-btn">🤖 Pista IA</button>' : ''}
              </div>
            </div>

            <div class="mg-timer-track">
              <div class="mg-timer-fill" id="mg-timer-bar" style="width: 100%;"></div>
            </div>

            <div class="mg-game-box" id="mg-game-box">
              <div style="text-align: center; max-width: 650px; margin: auto; width: 100%;">
                
                <div style="background: #f0fdf4; border: 2px solid #bbf7d0; border-radius: 16px; padding: 1.2rem; margin-bottom: 2rem;">
                  <div style="font-size: 0.82rem; text-transform: uppercase; color: #166534; font-weight: 800; margin-bottom: 0.4rem;">
                    💡 Definición Técnica:
                  </div>
                  <p style="margin: 0; font-size: 1.15rem; color: #14532d; font-weight: 600; line-height: 1.45;">
                    "${item.clue}"
                  </p>
                </div>

                <div id="mg-masked-word" style="font-family: monospace; font-size: clamp(1.45rem, 3.3vw, 2.25rem); font-weight: 900; letter-spacing: 5px; color: #0284c7; margin-bottom: 1.5rem; text-shadow: 1px 1px 0 #bae6fd; word-break: break-word;">
                  ${item.masked}
                </div>

                <div style="margin-bottom: 1.5rem;">
                  <input type="text" id="mg-input-word" placeholder="Escribe la palabra completa..." autocomplete="off" autofocus style="width: 100%; max-width: 420px; font-size: 1.4rem; padding: 0.8rem 1.2rem; border-radius: 12px; border: 2px solid #0284c7; text-align: center; text-transform: uppercase; font-weight: 800; outline: none; background: #f8fafc;">
                </div>

                <button class="mg-play-btn" id="mg-btn-send" style="margin: 0 auto; min-width: 200px;">
                  <span>Enviar Respuesta (Enter)</span>
                </button>
              </div>
            </div>
          </div>
        `;

        document.getElementById('mg-hint-btn')?.addEventListener('click', () => {
          this.showAIHint('Pista de Definición', `La palabra comienza por "${item.word.slice(0, 2)}", termina en "${item.word.slice(-1)}" y tiene ${item.word.length} letras.`);
        });

        const inputEl = document.getElementById('mg-input-word');
        setTimeout(() => inputEl?.focus(), 150);

        const checkWord = () => {
          if (roundResolved) return;
          roundResolved = true;
          clearInterval(timerInterval);
          const userVal = normalizeAnswer(inputEl?.value || '');
          const isCorrect = (userVal === normalizeAnswer(item.word));

          const box = document.getElementById('mg-game-box');
          if (isCorrect) {
            score++;
            audioHelper.playEffect('correct');
            if (box) box.classList.add('mg-flash-correct');
          } else {
            audioHelper.playEffect('wrong');
            if (box) box.classList.add('mg-flash-wrong');
            if (inputEl) {
              inputEl.value = item.word;
              inputEl.style.color = '#ef4444';
              inputEl.style.borderColor = '#ef4444';
            }
          }

          setTimeout(() => {
            currentRound++;
            renderRound();
          }, 1250);
        };

        document.getElementById('mg-btn-send')?.addEventListener('click', checkWord);
        inputEl?.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') checkWord();
        });

        const timerBar = document.getElementById('mg-timer-bar');
        const timerText = document.getElementById('mg-timer-text');

        timerInterval = setInterval(() => {
          timeLeft--;
          if (timerText) timerText.textContent = `⏱️ ${timeLeft}s`;
          if (timerBar) timerBar.style.width = `${(timeLeft / g5Cfg.secs) * 100}%`;

          if (timeLeft <= 0) {
            clearInterval(timerInterval);
            checkWord();
          }
        }, 1000);
        this.addTimer(timerInterval);
      };

      renderRound();
    }

    // =======================================================================
    // MINIJUEGO 6: Viajero del Tiempo TI (Orden Cronológico)
    // =======================================================================
    runGame6(container, level = 'Novato') {
      const roundsData = [
        {
          title: 'Hitos Pioneros de la Computación (Ronda 1)',
          hint: 'La ENIAC inició la computación en la Segunda Guerra Mundial (1945), el microprocesador Intel nació en los 70 y el IBM PC definió los 80.',
          events: [
            { id: 1, year: 1945, title: 'ENIAC', desc: 'Primera computadora electrónica digital de propósito general construida en EE.UU.' },
            { id: 2, year: 1971, title: 'Intel 4004', desc: 'Primer microprocesador comercial del mundo en un solo chip de silicio.' },
            { id: 3, year: 1981, title: 'IBM PC 5150', desc: 'Computadora personal con arquitectura abierta que definió el estándar del PC.' },
            { id: 4, year: 1991, title: 'Linux & World Wide Web', desc: 'Linus Torvalds publica el kernel Linux y Tim Berners-Lee abre la WWW al público.' },
            { id: 5, year: 2007, title: 'Lanzamiento del iPhone', desc: 'Inaugura la era de la computación móvil moderna y pantallas táctiles capacitivas.' }
          ]
        },
        {
          title: 'Redes y Era Digital (Ronda 2)',
          hint: 'El transistor en Bell Labs (1947) reemplazó los tubos de vacío; ARPANET nació en 1969 y la nube despegó hacia 2010.',
          events: [
            { id: 6, year: 1947, title: 'Invención del Transistor', desc: 'Revolución en los Laboratorios Bell que reemplazó las válvulas de vacío por silicio.' },
            { id: 7, year: 1969, title: 'Red ARPANET', desc: 'La precursora de Internet interconecta por primera vez 4 nodos universitarios.' },
            { id: 8, year: 1985, title: 'Windows 1.0', desc: 'Microsoft introduce su primer entorno gráfico operativo sobre MS-DOS.' },
            { id: 9, year: 1995, title: 'Windows 95 e Internet', desc: 'Boom de la web comercial con menú Inicio, arquitectura de 32 bits y módem.' },
            { id: 10, year: 2010, title: 'Boom del Cloud Computing', desc: 'Consolidación de la computación elástica en la nube y virtualización masiva.' }
          ]
        }
      ];

      let currentRoundIdx = 0;
      let totalScore = 0;

      const renderRound = () => {
        if (currentRoundIdx >= roundsData.length) {
          this.endGame('game-6', totalScore, roundsData.length * 5);
          return;
        }

        const currentData = roundsData[currentRoundIdx];
        // Desordenar inicialmente
        let list = [...currentData.events].sort(() => Math.random() - 0.5);

        container.innerHTML = `
          <div class="mg-play-wrapper">
            <div class="mg-play-header">
              <div class="mg-title-group">
                <h2>⏳ Viajero del Tiempo TI</h2>
                <span>Ordena los 5 acontecimientos de más antiguo (arriba) a más moderno (abajo)</span>
              </div>
              <div class="mg-header-actions">
                <div class="mg-round-chip">Ronda ${currentRoundIdx + 1} / ${roundsData.length}</div>
                <div class="mg-score-chip">Puntos: ${totalScore}</div>
                <button class="mg-btn-sm mg-btn-hint" id="mg-hint-btn">🤖 Pista IA</button>
              </div>
            </div>

            <div class="mg-game-box" id="mg-game-box">
              <div style="max-width: 680px; margin: 0 auto; width: 100%;">
                <div id="mg-timeline-list" style="display: flex; flex-direction: column; gap: 0.8rem; margin-bottom: 2rem;">
                  <!-- Tarjetas ordenables -->
                </div>

                <div style="display: flex; justify-content: center; gap: 1rem;">
                  <button class="mg-play-btn" id="mg-btn-check-order" style="min-width: 220px;">
                    <span>Verificar Cronología</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        `;

        document.getElementById('mg-hint-btn')?.addEventListener('click', () => {
          this.showAIHint('Pista Cronológica', currentData.hint);
        });

        const listContainer = document.getElementById('mg-timeline-list');

        const renderItems = () => {
          if (!listContainer) return;
          listContainer.innerHTML = '';

          list.forEach((item, idx) => {
            const card = document.createElement('div');
            card.className = 'mg-timeline-card';
            card.style.background = '#FBF9F0';
            card.style.border = '2px solid #E2DAB9';
            card.style.borderRadius = '14px';
            card.style.padding = '0.9rem 1.2rem';
            card.style.display = 'flex';
            card.style.alignItems = 'center';
            card.style.justifyContent = 'space-between';
            card.style.gap = '1rem';
            card.style.boxShadow = '0 2px 6px rgba(30,53,56,0.05)';

            card.innerHTML = `
              <div style="display: flex; align-items: center; gap: 1rem;">
                <div style="background: #64B816; color: #132C03; width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 900; font-size: 0.85rem; border: 1.5px solid #2A5B05;">
                  ${idx + 1}
                </div>
                <div>
                  <div style="font-weight: 800; font-size: 1.05rem; color: #0f172a;">${item.title}</div>
                  <div style="font-size: 0.85rem; color: #64748b; line-height: 1.35;">${item.desc}</div>
                </div>
              </div>
              <div style="display: flex; flex-direction: column; gap: 4px;">
                <button class="mg-btn-sm btn-move-up" data-idx="${idx}" style="padding: 2px 8px;" ${idx === 0 ? 'disabled' : ''}>▲</button>
                <button class="mg-btn-sm btn-move-down" data-idx="${idx}" style="padding: 2px 8px;" ${idx === list.length - 1 ? 'disabled' : ''}>▼</button>
              </div>
            `;

            listContainer.appendChild(card);
          });

          // Eventos para mover arriba/abajo
          listContainer.querySelectorAll('.btn-move-up').forEach(btn => {
            btn.addEventListener('click', (e) => {
              const i = parseInt(e.currentTarget.getAttribute('data-idx'), 10);
              if (i > 0) {
                audioHelper.playEffect('click');
                const temp = list[i];
                list[i] = list[i - 1];
                list[i - 1] = temp;
                renderItems();
              }
            });
          });

          listContainer.querySelectorAll('.btn-move-down').forEach(btn => {
            btn.addEventListener('click', (e) => {
              const i = parseInt(e.currentTarget.getAttribute('data-idx'), 10);
              if (i < list.length - 1) {
                audioHelper.playEffect('click');
                const temp = list[i];
                list[i] = list[i + 1];
                list[i + 1] = temp;
                renderItems();
              }
            });
          });
        };

        renderItems();

        document.getElementById('mg-btn-check-order')?.addEventListener('click', () => {
          let roundScore = 0;
          const cards = listContainer.querySelectorAll('.mg-timeline-card');

          list.forEach((item, idx) => {
            const card = cards[idx];
            // Verificar si el elemento está en la posición cronológica exacta
            const correctSorted = [...currentData.events].sort((a, b) => a.year - b.year);
            const isMatch = (item.id === correctSorted[idx].id);

            if (isMatch) {
              roundScore++;
              card.style.borderColor = '#10b981';
              card.style.background = '#f0fdf4';
            } else {
              card.style.borderColor = '#ef4444';
              card.style.background = '#fef2f2';
            }

            // Revelar el año histórico
            const yearBadge = document.createElement('span');
            yearBadge.textContent = ` (${item.year})`;
            yearBadge.style.color = '#0284c7';
            yearBadge.style.fontWeight = 'bold';
            card.querySelector('div > div')?.appendChild(yearBadge);
          });

          totalScore += roundScore;
          if (roundScore >= 4) audioHelper.playEffect('correct');
          else audioHelper.playEffect('wrong');

          const btn = document.getElementById('mg-btn-check-order');
          if (btn) {
            btn.disabled = true;
            btn.textContent = `Aciertos en orden: ${roundScore} / 5`;
          }

          setTimeout(() => {
            currentRoundIdx++;
            renderRound();
          }, 2600);
        });
      };

      renderRound();
    }

    // =======================================================================
    // MINIJUEGO 7: Cazador de Phishing: ¿Seguro o Trampa?
    // =======================================================================
    runGame7(container, level = 'Novato') {
      const casesByLevel = {
  "Novato": [
    {
      "subject": "Paquete en reparto",
      "context": "La compra incluye el envío. El seguimiento de la tienda indica que el paquete está en reparto.",
      "sender": "Ruta Sur",
      "service": "reparto",
      "body": "Tu paquete ya salió del almacén. Puedes revisar aquí la próxima parada.",
      "action": "Seguimiento del envío",
      "valid": "Entrega prevista de 14 a 16 h. Envío pagado.",
      "invalid": "Pago pendiente para continuar el reparto.",
      "advice": "Consulta el pedido desde la tienda donde compraste."
    },
    {
      "subject": "Premio de un sorteo",
      "context": "Participaste en un sorteo gratuito. Las bases indican que los ganadores se publican en la tienda y la entrega es gratuita.",
      "sender": "Tienda Plaza",
      "service": "sorteos",
      "body": "Ya cerramos el sorteo del sábado. La lista está en la ficha del evento.",
      "action": "Ver resultado",
      "valid": "Retirada gratuita en tienda.",
      "invalid": "Gastos de envío a cargo del ganador.",
      "advice": "Consulta las bases y la lista desde la tienda."
    },
    {
      "subject": "Cambio de contraseña",
      "context": "Acabas de cambiar tu contraseña desde los ajustes de tu cuenta.",
      "sender": "Cuenta Nube",
      "service": "cuentas",
      "body": "Se registró un cambio en tu cuenta esta mañana. Te dejamos el detalle.",
      "action": "Ver actividad",
      "valid": "Contraseña cambiada. Aviso informativo.",
      "invalid": "Dato solicitado por el formulario: contraseña anterior.",
      "advice": "Revisa la actividad desde los ajustes y mantén tus contraseñas en privado."
    },
    {
      "subject": "Recibo del teléfono",
      "context": "La factura del mes ya aparece pagada en tu aplicación.",
      "sender": "Línea Norte",
      "service": "facturas",
      "body": "Ya está disponible el detalle de tu línea de este mes.",
      "action": "Ver factura",
      "valid": "Saldo pendiente: 0. Recibo disponible.",
      "invalid": "Trámite para evitar el corte: enviar los datos de tarjeta por correo.",
      "advice": "Comprueba el estado de la línea en la aplicación."
    },
    {
      "subject": "Venta de segunda mano",
      "context": "La plataforma muestra que el comprador aún no ha pagado.",
      "sender": "Mercado Patio",
      "service": "ventas",
      "body": "Hay una actualización sobre el artículo que pusiste a la venta.",
      "action": "Ver movimiento",
      "valid": "Pago pendiente. Conserva el artículo hasta recibir el abono.",
      "invalid": "Para recibir el dinero se solicitan los datos de la tarjeta del vendedor.",
      "advice": "Comprueba el saldo dentro de la plataforma antes de entregar el artículo."
    },
    {
      "subject": "Soporte técnico",
      "context": "Abriste una consulta para saber cuánto espacio libre queda en tu teléfono.",
      "sender": "Mesa Digital",
      "service": "soporte",
      "body": "Sobre tu consulta de ayer, te dejamos la indicación del técnico.",
      "action": "Leer respuesta",
      "valid": "Abrir Ajustes y consultar Almacenamiento.",
      "invalid": "Dato solicitado para consultar el espacio: contraseña del correo.",
      "advice": "Abre Ajustes en el dispositivo y consulta allí el almacenamiento."
    }
  ],
  "Intermedio": [
    {
      "subject": "Reserva de alojamiento",
      "context": "Tu reserva figura como pagada. La plataforma indica que todos los cargos deben aparecer en la reserva.",
      "sender": "Posada Mirador",
      "service": "reservas",
      "body": "Hola, ya tenemos preparada tu llegada del viernes. Te dejo el detalle de la reserva.",
      "action": "Abrir reserva",
      "valid": "Llegada desde las 15 h. Saldo pagado.",
      "invalid": "Para mantener la reserva figura un nuevo depósito por transferencia externa.",
      "advice": "Comprueba los cargos desde tu reserva y consulta a soporte dentro de la plataforma."
    },
    {
      "subject": "Una foto compartida",
      "context": "Una amiga confirmó por teléfono que te envió un álbum con acceso de lectura.",
      "sender": "Álbum Compartido",
      "service": "fotos",
      "body": "Ana compartió contigo las fotos del paseo. Ya puedes abrir el álbum.",
      "action": "Abrir álbum",
      "valid": "Acceso solicitado: ver el álbum compartido.",
      "invalid": "Acceso solicitado: leer tu libreta de contactos.",
      "advice": "Revisa qué permisos solicita la aplicación antes de aceptarlos."
    },
    {
      "subject": "Reembolso de una compra",
      "context": "Devolviste un pedido. El comercio confirma que abonará el importe al medio de pago original.",
      "sender": "Tienda Plaza",
      "service": "devoluciones",
      "body": "Recibimos tu devolución en el almacén. Este es el estado del reembolso.",
      "action": "Consultar abono",
      "valid": "Abono en curso al medio de pago original.",
      "invalid": "Paso pendiente: registrar una segunda tarjeta para recibir el importe.",
      "advice": "Entra en el historial de devoluciones desde la tienda."
    },
    {
      "subject": "Mensaje de un familiar",
      "context": "Recibes un mensaje desde un número nuevo. Puedes contactar al familiar por su número habitual.",
      "sender": "Correo Personal",
      "service": "familia",
      "body": "Hola, soy Dani. Cambié de número esta semana. ¿Me llamas cuando puedas?",
      "action": "Consultar conversación",
      "valid": "En la llamada al número de siempre Dani confirma el mensaje.",
      "invalid": "En el hilo hay una petición de dinero. Al llamarlo al número de siempre Dani niega haberla enviado.",
      "advice": "Verifica la identidad por un medio que ya conocías."
    },
    {
      "subject": "Invitación a clase",
      "context": "El docente anunció una videollamada mediante la aplicación instalada en el aula virtual.",
      "sender": "Aula Virtual",
      "service": "clases",
      "body": "Nos vemos a las diez para la tutoría. Te dejo la invitación de la clase.",
      "action": "Ver convocatoria",
      "valid": "Entrada desde la aplicación habitual del aula.",
      "invalid": "Requisito de acceso: instalar una herramienta de control remoto.",
      "advice": "Entra por el calendario del aula y consulta al docente si cambia la herramienta."
    },
    {
      "subject": "Aviso de nómina",
      "context": "Tu empresa publica los recibos en el portal interno. Recursos Humanos confirma que no ha cambiado el procedimiento.",
      "sender": "Portal Laboral",
      "service": "nominas",
      "body": "Ya puedes consultar el recibo de este mes. Gracias, equipo de personal.",
      "action": "Consultar recibo",
      "valid": "Disponible en el portal interno habitual.",
      "invalid": "Para habilitar la descarga se solicita contestar con las credenciales del portal.",
      "advice": "Abre el portal interno desde tu acceso habitual."
    }
  ],
  "Avanzado": [
    {
      "subject": "Código durante una compra",
      "context": "Estás pagando en la tienda. El banco indica en su aplicación qué operación autoriza cada código.",
      "sender": "Banco Sierra",
      "service": "operaciones",
      "body": "Hay una operación pendiente de confirmación. Revisa los datos en la aplicación.",
      "action": "Ver operación",
      "valid": "Compra en el comercio y por el importe que acabas de introducir.",
      "invalid": "Alta de dispositivo. En la llamada te piden leer el código recibido.",
      "advice": "Lee el tipo de operación en la aplicación antes de aprobarla."
    },
    {
      "subject": "Factura de un proveedor",
      "context": "La factura y el importe coinciden con una compra real. Contabilidad exige confirmar por teléfono los cambios de cuenta.",
      "sender": "Suministros Valle",
      "service": "facturacion",
      "body": "Te envío la referencia de la factura de este mes. El importe coincide con el presupuesto.",
      "action": "Ver orden de pago",
      "valid": "El proveedor confirma por el teléfono archivado la cuenta de la orden.",
      "invalid": "El proveedor reconoce la factura pero desconoce la cuenta que figura en la orden.",
      "advice": "Verifica el beneficiario por el número que ya tenías registrado."
    },
    {
      "subject": "Documento de trabajo",
      "context": "Esperas un informe de una compañera. TI confirma que el visor habitual solo necesita acceso al archivo compartido.",
      "sender": "Equipo Editorial",
      "service": "archivos",
      "body": "Ya subí el informe que comentamos ayer. Cuando puedas, revisa la última página.",
      "action": "Abrir informe",
      "valid": "Permiso solicitado: lectura del informe compartido.",
      "invalid": "Permiso solicitado: enviar mensajes en tu nombre de forma permanente.",
      "advice": "Lee el alcance de los permisos aunque reconozcas a la persona que comparte el archivo."
    },
    {
      "subject": "Aviso de mensajería",
      "context": "Estás vinculando tu propio portátil a la cuenta. Puedes ver el dispositivo y el momento en la aplicación.",
      "sender": "Mensajería Sur",
      "service": "dispositivos",
      "body": "Tu cuenta tiene una solicitud de vinculación pendiente. El detalle aparece en la aplicación.",
      "action": "Ver dispositivos",
      "valid": "Equipo: tu portátil. Hora: la de tu solicitud.",
      "invalid": "Equipo: un segundo portátil desconocido. En el hilo se indica que aprobarlo cancelará la primera solicitud.",
      "advice": "Revisa los dispositivos vinculados y rechaza los que no reconoces."
    },
    {
      "subject": "Pago de matrícula",
      "context": "La universidad confirmó por secretaría el importe y el beneficiario institucional.",
      "sender": "Secretaría Central",
      "service": "matricula",
      "body": "Ya está generada la orden de matrícula. Puedes revisar el detalle antes de confirmar.",
      "action": "Consultar orden",
      "valid": "Beneficiario: la institución confirmada por secretaría.",
      "invalid": "Beneficiario: cuenta personal ajena a la institución confirmada.",
      "advice": "Contrasta el beneficiario en el banco antes de confirmar."
    },
    {
      "subject": "Copia de seguridad",
      "context": "Pediste recuperar una carpeta. El soporte interno confirma el número del caso y que la restauración se hace dentro de tu cuenta.",
      "sender": "Mesa Digital",
      "service": "recuperacion",
      "body": "Tenemos novedades del caso de recuperación de ayer. Te dejo el movimiento para que lo revises.",
      "action": "Consultar caso",
      "valid": "Carpeta restaurada en tu espacio habitual.",
      "invalid": "Acción pendiente: exportar todo el buzón a una dirección externa al servicio.",
      "advice": "Consulta el caso en el sistema interno y limita el acceso a lo necesario."
    }
  ],
  "Experto": [
    {
      "subject": "Autorización durante una llamada",
      "context": "Has llamado al banco desde la aplicación para bloquear una tarjeta. La aplicación muestra la operación exacta que estás por aprobar.",
      "sender": "Banco Sierra",
      "service": "tarjetas",
      "body": "Sobre la llamada de esta mañana, ya aparece la gestión de la tarjeta terminada en 4821.",
      "action": "Revisar gestión",
      "valid": "Tarjeta 4821 · operación pendiente: bloqueo.",
      "invalid": "Tarjeta 4821 · operación pendiente: alta en cartera digital.",
      "advice": "Comprueba el verbo de la operación. Añadir una tarjeta a otra cartera permite usarla y no ejecuta un bloqueo."
    },
    {
      "subject": "Cambio de depósito",
      "context": "Recibiste el hilo habitual de facturación. Un contacto registrado confirma por teléfono el cambio de cuenta y sus cuatro últimos dígitos, 7318.",
      "sender": "Suministros Valle",
      "service": "proveedores",
      "body": "Buenos días. Te adjunto el detalle actualizado para el pago de la factura del mes. Gracias, Marta.",
      "action": "Ver orden",
      "valid": "Beneficiario confirmado · cuenta terminada en 7318.",
      "invalid": "Beneficiario confirmado · cuenta terminada en 7138.",
      "advice": "Compara la cuenta completa mediante el canal ya registrado, incluso dentro de una conversación conocida."
    },
    {
      "subject": "Firma de un contrato",
      "context": "La asesoría confirma que la versión final autoriza una sola compra y que debe firmarse en el portal de siempre.",
      "sender": "Asesoría Prado",
      "service": "firmas",
      "body": "Ya está lista la versión de firma que hablamos el martes. El resumen aparece antes de la última pantalla.",
      "action": "Revisar documento",
      "valid": "Autorización de compra · modalidad: única.",
      "invalid": "Autorización de compra · modalidad: recurrente.",
      "advice": "Lee el alcance en la pantalla de firma. Un portal auténtico también puede contener una solicitud fraudulenta."
    },
    {
      "subject": "Invitación de proyecto",
      "context": "Tu compañera confirmó que compartió una carpeta para comentar un borrador. TI registró el visor con acceso exclusivo a esa carpeta.",
      "sender": "Equipo Editorial",
      "service": "proyectos",
      "body": "Hola, dejé el borrador en la carpeta del proyecto. ¿Puedes comentar la segunda propuesta?",
      "action": "Ver invitación",
      "valid": "Alcance: comentar documentos de la carpeta compartida.",
      "invalid": "Alcance: acceso delegado al buzón completo, también sin conexión.",
      "advice": "Comprueba el recurso y la duración del permiso en la pantalla de consentimiento."
    },
    {
      "subject": "Devolución con recogida",
      "context": "El comercio confirma la recogida y un abono de 24 dólares. Tu banco distingue en el detalle entre un abono recibido y una solicitud de cobro.",
      "sender": "Tienda Plaza",
      "service": "recogidas",
      "body": "El transportista registró la recogida. Te dejo la referencia del movimiento de 24 dólares.",
      "action": "Ver movimiento",
      "valid": "Importe: 24 dólares · tipo: abono recibido.",
      "invalid": "Importe: 24 dólares · tipo: solicitud de cobro recibida.",
      "advice": "Comprueba quién paga a quién. Un importe correcto puede corresponder a una operación en sentido contrario."
    },
    {
      "subject": "Recuperación de cuenta",
      "context": "Solicitaste recuperar el acceso a tu cuenta. El soporte confirmó por un canal independiente que se conservará el teléfono de recuperación terminado en 62.",
      "sender": "Cuenta Nube",
      "service": "recuperacion",
      "body": "Hemos actualizado el caso que abriste esta mañana. Revisa el resumen antes de cerrar la gestión.",
      "action": "Ver resumen",
      "valid": "Cambio de contraseña · teléfono de recuperación: termina en 62.",
      "invalid": "Cambio de contraseña · teléfono de recuperación: termina en 26.",
      "advice": "Revisa los métodos de recuperación antes de confirmar. Un número ajeno permitiría recuperar la cuenta después."
    }
  ]
};
      const g7Cfg = ({
        Novato:     { count: 5, penalty: 15, hint: true },
        Intermedio: { count: 6, penalty: 20, hint: true },
        Avanzado:   { count: 6, penalty: 30, hint: false },
        Experto:    { count: 6, penalty: 45, hint: false }
      })[level] || { count: 6, penalty: 20, hint: true };

      const shuffle = list => {
        const copy = [...list];
        for (let i = copy.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
      };

      const selected = shuffle(casesByLevel[level] || casesByLevel.Novato).slice(0,g7Cfg.count);
      const traps = Math.floor(selected.length / 2) + (selected.length % 2 && Math.random() < .5 ? 1 : 0);
      const labels = shuffle(selected.map((_, i) => i < traps));
      const rounds = selected.map((mail, i) => {
        const isPhishing = labels[i];
        const detail = isPhishing ? mail.invalid : mail.valid;
        const host = mail.sender.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replaceAll(' ', '-') + '.example';
        return { ...mail, from: mail.service + '@' + host, url: 'https://' + host + '/' + mail.service,
          detail, isPhishing, flags: [detail, mail.advice] };
      });
      let currentRound = 0;
      let score = 0;
      let shieldHealth = 100;

      const renderRound = () => {
        let answered = false;
        if (currentRound >= rounds.length) {
          this.endGame('game-7', score, rounds.length, `Escudo de Seguridad final: ${shieldHealth}%`);
          return;
        }

        const msg = rounds[currentRound];

        container.innerHTML = `
          <div class="mg-play-wrapper">
            <div class="mg-play-header">
              <div class="mg-title-group">
                <h2>🎣 Cazador de Phishing: ¿Seguro o Trampa? · <span style="color:#2E6B06;">${level}</span></h2>
                <span>Lee el correo, inspecciona el enlace y contrasta el detalle con lo que ya verificaste.</span>
              </div>
              <div class="mg-header-actions">
                <div class="mg-round-chip">Mensaje ${currentRound + 1} / ${rounds.length}</div>
                <div class="mg-score-chip">Puntos: ${score}</div>
                <div class="mg-timer-chip" style="background: #e0f2fe; color: #0369a1;">🛡️ Escudo: ${shieldHealth}%</div>
                ${g7Cfg.hint ? '<button class="mg-btn-sm mg-btn-hint" id="mg-hint-btn">🤖 Pista IA</button>' : ''}
              </div>
            </div>

            <div class="mg-game-box" id="mg-game-box">
              <div style="max-width: 720px; margin: 0 auto; width: 100%;">
                

                <!-- Bandeja de correo simulada -->
                <div style="background: #ffffff; border: 2px solid #e2e8f0; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.06); margin-bottom: 1.8rem;">
                  <!-- Cabecera de email -->
                  <div style="background: #f8fafc; padding: 1rem 1.4rem; border-bottom: 1px solid #e2e8f0;">
                    <div style="margin-bottom:.4rem;overflow-wrap:anywhere"><strong>De:</strong> ${msg.sender} &lt;${msg.from}&gt;</div>
                    <div style="margin-bottom:.4rem"><strong>Para:</strong> Mi bandeja de entrada</div>
                    <div style="display: flex; gap: 0.5rem; font-size: 0.95rem; font-weight: 700; color: #0f172a;">
                      <span style="color: #475569;">Asunto:</span>
                      <span>${msg.subject}</span>
                    </div>
                  </div>

                  <!-- Cuerpo del correo -->
                  <div style="padding: 1.5rem; color: #334155; font-size: 1.05rem; line-height: 1.6;">
                    <p style="margin-top: 0;">${msg.body}</p>${level === 'Novato' ? '<p>' + msg.detail + '</p>' : ''}
                    <details style="background:#f1f5f9;padding:.7rem;border-radius:8px">
                      <summary style="color:#14516c;cursor:pointer"><strong>${msg.action}</strong> · Inspeccionar enlace</summary>
                      <p style="overflow-wrap:anywhere"><strong>Destino:</strong> <code>${msg.url}</code></p>
                      <p><strong>Detalle simulado:</strong> ${msg.detail}</p>
                    </details>


                  </div>
                </div>

                <details style="margin:0 0 1rem"><summary style="cursor:pointer">Consultar lo que ya verificaste</summary><p>${msg.context}</p></details>
                <!-- Botones de Decisión -->
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.2rem;">
                  <button class="mg-play-btn" id="btn-mark-phishing" style="background: linear-gradient(135deg, #ef4444 0%, #b91c1c 100%); padding: 1.1rem; font-size: 1.1rem;">
                    <span>🚨 Trampa de Phishing</span>
                  </button>
                  <button class="mg-play-btn" id="btn-mark-safe" style="background: linear-gradient(135deg, #10b981 0%, #047857 100%); padding: 1.1rem; font-size: 1.1rem;">
                    <span>✅ Correo Legítimo Seguro</span>
                  </button>
                </div>

                <!-- Tarjeta explicativa de resolución -->
                <div id="mg-forensic-box" style="margin-top: 1.5rem; display: none; background: #f8fafc; border-radius: 14px; padding: 1.2rem; border: 2px solid #cbd5e1;">
                  <h4 id="mg-forensic-title" style="margin: 0 0 0.5rem 0; font-size: 1.1rem;"></h4>
                  <ul id="mg-forensic-list" style="margin: 0; padding-left: 1.2rem; color: #475569; font-size: 0.95rem; line-height: 1.5;"></ul>
                </div>
              </div>
            </div>
          </div>
        `;

        document.getElementById('mg-hint-btn')?.addEventListener('click', () => {
          this.showAIHint('Pista de Ciberseguridad', 'Compara lo que habías iniciado con lo que te piden ahora. ¿Coinciden el canal, los datos y la acción?');
        });

        const handleDecision = (userSaidPhishing) => {
          if (answered) return;
          answered = true;
          const isCorrect = (userSaidPhishing === msg.isPhishing);
          const box = document.getElementById('mg-game-box');
          const forensicBox = document.getElementById('mg-forensic-box');
          const forensicTitle = document.getElementById('mg-forensic-title');
          const forensicList = document.getElementById('mg-forensic-list');

          document.getElementById('btn-mark-phishing').disabled = true;
          document.getElementById('btn-mark-safe').disabled = true;

          if (isCorrect) {
            score++;
            audioHelper.playEffect('correct');
            if (box) box.classList.add('mg-flash-correct');
          } else {
            shieldHealth = Math.max(0, shieldHealth - g7Cfg.penalty);
            audioHelper.playEffect('wrong');
            if (box) box.classList.add('mg-flash-wrong');
          }

          if (forensicBox && forensicTitle && forensicList) {
            forensicBox.style.display = 'block';
            if (msg.isPhishing) {
              forensicTitle.textContent = isCorrect ? '¡Excelente! Detectaste la trampa:' : '¡Alerta! Era un ataque de Phishing:';
              forensicTitle.style.color = '#b91c1c';
              forensicBox.style.borderColor = '#fca5a5';
            } else {
              forensicTitle.textContent = isCorrect ? '¡Correcto! El correo es legítimo:' : '¡Cuidado! Este mensaje era auténtico:';
              forensicTitle.style.color = '#15803d';
              forensicBox.style.borderColor = '#86efac';
            }
            forensicList.innerHTML = msg.flags.map(f => `<li>${f}</li>`).join('');
          }

          container.querySelector('.mg-score-chip').textContent = 'Puntos: ' + score;
          container.querySelector('.mg-timer-chip').textContent = '🛡️ Escudo: ' + shieldHealth + '%';
          const next = document.createElement('button');
          next.type = 'button';
          next.className = 'mg-btn-sm';
          next.style.marginTop = '12px';
          next.textContent = currentRound + 1 === rounds.length ? 'Ver resultados' : 'Siguiente mensaje';
          forensicBox.append(next);
          next.onclick = () => { currentRound++; renderRound(); };
          next.focus({ preventScroll: true });
        };

        document.getElementById('btn-mark-phishing')?.addEventListener('click', () => handleDecision(true));
        document.getElementById('btn-mark-safe')?.addEventListener('click', () => handleDecision(false));
      };

      renderRound();
    }

    // =======================================================================
    // MINIJUEGO 8: Forjador de Contraseñas Seguras
    // =======================================================================
    runGame8(container) {
      const weakPasswords = [
        { pwd: '123456', why: 'Secuencia puramente numérica. Puede ser descifrada en 0.0001 segundos por fuerza bruta.' },
        { pwd: 'pepe2026', why: 'Combina un nombre común con un año cercano. Altamente predecible en ataques de diccionario.' },
        { pwd: 'admin', why: 'Credencial por defecto de millones de routers y servidores. Primera opción de los ciberdelincuentes.' },
        { pwd: 'qwerty', why: 'Secuencia horizontal directa de teclado. Es una de las contraseñas más vulneradas del mundo.' }
      ];

      let currentRound = 0;
      let score = 0;
      let timeLeft = 45;
      let timerInterval = null;

      const renderRound = () => {
        if (currentRound >= weakPasswords.length) {
          this.endGame('game-8', score, weakPasswords.length);
          return;
        }

        const currentTarget = weakPasswords[currentRound];
        timeLeft = 45;

        container.innerHTML = `
          <div class="mg-play-wrapper">
            <div class="mg-play-header">
              <div class="mg-title-group">
                <h2>🔐 Forjador de Contraseñas Seguras</h2>
                <span>Transforma la contraseña débil en una clave blindada de nivel superior</span>
              </div>
              <div class="mg-header-actions">
                <div class="mg-round-chip">Ronda ${currentRound + 1} / ${weakPasswords.length}</div>
                <div class="mg-score-chip">Puntos: ${score}</div>
                <div class="mg-timer-chip" id="mg-timer-text">⏱️ 45s</div>
                <button class="mg-btn-sm mg-btn-hint" id="mg-hint-btn">🤖 Pista IA</button>
              </div>
            </div>

            <div class="mg-timer-track">
              <div class="mg-timer-fill" id="mg-timer-bar" style="width: 100%;"></div>
            </div>

            <div class="mg-game-box" id="mg-game-box">
              <div style="max-width: 680px; margin: 0 auto; width: 100%;">
                
                <!-- Contraseña débil a corregir -->
                <div style="background: #fef2f2; border: 2px solid #fecaca; border-radius: 14px; padding: 1.2rem; margin-bottom: 1.5rem; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.8rem;">
                  <div>
                    <span style="background: #ef4444; color: white; font-weight: 800; font-size: 0.75rem; padding: 2px 8px; border-radius: 6px; text-transform: uppercase;">
                      🔴 Vulnerable
                    </span>
                    <div style="font-size: 1.5rem; font-weight: 900; color: #991b1b; font-family: monospace; margin-top: 0.2rem;">
                      "${currentTarget.pwd}"
                    </div>
                  </div>
                  <div style="max-width: 380px; font-size: 0.85rem; color: #7f1d1d; line-height: 1.35;">
                    ${currentTarget.why}
                  </div>
                </div>

                <!-- Input interactivo con medidor -->
                <div style="margin-bottom: 1.2rem;">
                  <label style="display: block; font-weight: 700; color: #334155; margin-bottom: 0.4rem; font-size: 0.95rem;">
                    Escribe tu nueva contraseña blindada:
                  </label>
                  <div style="position: relative;">
                    <input type="text" id="mg-input-pwd" placeholder="Ingresa letras, mayúsculas, números y símbolos..." autocomplete="off" style="width: 100%; font-size: 1.15rem; padding: 0.8rem 1rem; border-radius: 12px; border: 2px solid #cbd5e1; outline: none; font-family: monospace; font-weight: 600;">
                  </div>
                </div>

                <!-- Barra y etiqueta de fuerza de contraseña -->
                <div style="margin-bottom: 1.5rem;">
                  <div style="display: flex; justify-content: space-between; font-size: 0.88rem; font-weight: 700; margin-bottom: 0.3rem;">
                    <span>Nivel de Seguridad:</span>
                    <span id="mg-pwd-level-text" style="color: #ef4444;">Peligroso (0%)</span>
                  </div>
                  <div style="height: 12px; background: #e2e8f0; border-radius: 999px; overflow: hidden;">
                    <div id="mg-pwd-meter-bar" style="height: 100%; width: 0%; background: #ef4444; transition: width 0.3s ease, background-color 0.3s ease;"></div>
                  </div>
                </div>

                <!-- Lista de verificación en vivo -->
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.6rem; background: #f8fafc; padding: 1rem; border-radius: 12px; border: 1px solid #e2e8f0; margin-bottom: 1.8rem; font-size: 0.88rem;">
                  <div id="chk-len">❌ Mínimo 12 caracteres (+20%)</div>
                  <div id="chk-upper">❌ Letra mayúscula (A-Z) (+15%)</div>
                  <div id="chk-lower">❌ Letra minúscula (a-z) (+15%)</div>
                  <div id="chk-num">❌ Número (0-9) (+15%)</div>
                  <div id="chk-sym">❌ Símbolo especial (!@#$%) (+15%)</div>
                  <div id="chk-complex">❌ Sin secuencias obvias (+20%)</div>
                </div>

                <div style="display: flex; gap: 1rem; justify-content: space-between; flex-wrap: wrap;">
                  <button class="mg-btn-sm" id="mg-btn-suggest-pwd" style="color: #0284c7; background: #f0f9ff; border-color: #bae6fd;">
                    🎲 Sugerir Contraseña Blindada
                  </button>
                  <button class="mg-play-btn" id="mg-btn-forge" style="min-width: 200px;" disabled>
                    <span>¡Forjar y Probar!</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        `;

        document.getElementById('mg-hint-btn')?.addEventListener('click', () => {
          this.showAIHint('Técnica de Contraseñas', 'Una técnica recomendada es usar frases de paso (passphrases) combinando 3 palabras inusuales con números y caracteres especiales como # o $');
        });

        const inputEl = document.getElementById('mg-input-pwd');
        const meterBar = document.getElementById('mg-pwd-meter-bar');
        const levelText = document.getElementById('mg-pwd-level-text');
        const forgeBtn = document.getElementById('mg-btn-forge');

        const evaluatePassword = (val) => {
          let strength = 0;
          const hasLen = val.length >= 12;
          const hasUpper = /[A-Z]/.test(val);
          const hasLower = /[a-z]/.test(val);
          const hasNum = /[0-9]/.test(val);
          const hasSym = /[^A-Za-z0-9]/.test(val);
          const noSequential = !/(123|abc|qwerty|password|admin)/i.test(val) && val.length > 0;

          if (hasLen) strength += 20;
          if (hasUpper) strength += 15;
          if (hasLower) strength += 15;
          if (hasNum) strength += 15;
          if (hasSym) strength += 15;
          if (noSequential && val.length >= 8) strength += 20;

          // Actualizar checklist
          document.getElementById('chk-len').innerHTML = (hasLen ? '✅' : '❌') + ' Mínimo 12 caracteres (+20%)';
          document.getElementById('chk-upper').innerHTML = (hasUpper ? '✅' : '❌') + ' Letra mayúscula (A-Z) (+15%)';
          document.getElementById('chk-lower').innerHTML = (hasLower ? '✅' : '❌') + ' Letra minúscula (a-z) (+15%)';
          document.getElementById('chk-num').innerHTML = (hasNum ? '✅' : '❌') + ' Número (0-9) (+15%)';
          document.getElementById('chk-sym').innerHTML = (hasSym ? '✅' : '❌') + ' Símbolo especial (!@#$%) (+15%)';
          document.getElementById('chk-complex').innerHTML = (noSequential ? '✅' : '❌') + ' Sin secuencias obvias (+20%)';

          if (meterBar) meterBar.style.width = `${strength}%`;

          let color = '#ef4444';
          let label = `Peligroso 🔴 (${strength}%)`;

          if (strength >= 95) {
            color = '#8b5cf6';
            label = `Nivel Blindado 🛡️ (${strength}%)`;
          } else if (strength >= 80) {
            color = '#10b981';
            label = `Fuerte 🟢 (${strength}%)`;
          } else if (strength >= 60) {
            color = '#eab308';
            label = `Aceptable 🟡 (${strength}%)`;
          } else if (strength >= 30) {
            color = '#f97316';
            label = `Débil 🟠 (${strength}%)`;
          }

          if (meterBar) meterBar.style.backgroundColor = color;
          if (levelText) {
            levelText.textContent = label;
            levelText.style.color = color;
          }

          if (forgeBtn) {
            forgeBtn.disabled = (strength < 80);
          }

          return strength;
        };

        inputEl?.addEventListener('input', (e) => {
          evaluatePassword(e.target.value);
        });

        // Sugerencia aleatoria de contraseña fuerte
        document.getElementById('mg-btn-suggest-pwd')?.addEventListener('click', () => {
          audioHelper.playEffect('click');
          const samples = ['K9#vP!9m$Zx2Q8', 'Galaxia*Nube#2026', 'Cyber$Escudo!981', 'Router%Fibra#772'];
          const chosen = samples[Math.floor(Math.random() * samples.length)];
          if (inputEl) {
            inputEl.value = chosen;
            evaluatePassword(chosen);
          }
        });

        forgeBtn?.addEventListener('click', () => {
          clearInterval(timerInterval);
          score++;
          audioHelper.playEffect('correct');
          const box = document.getElementById('mg-game-box');
          if (box) box.classList.add('mg-flash-correct');

          setTimeout(() => {
            currentRound++;
            renderRound();
          }, 1400);
        });

        const timerBar = document.getElementById('mg-timer-bar');
        const timerText = document.getElementById('mg-timer-text');

        timerInterval = setInterval(() => {
          timeLeft--;
          if (timerText) timerText.textContent = `⏱️ ${timeLeft}s`;
          if (timerBar) timerBar.style.width = `${(timeLeft / 45) * 100}%`;

          if (timeLeft <= 0) {
            clearInterval(timerInterval);
            audioHelper.playEffect('wrong');
            setTimeout(() => {
              currentRound++;
              renderRound();
            }, 1000);
          }
        }, 1000);
        this.addTimer(timerInterval);
      };

      renderRound();
    }

    // =======================================================================
    // MINIJUEGO 9: Ensambla el PC
    // =======================================================================
    runGame9(container) {
      const components = [
        { id: 'comp-cpu', name: 'CPU (Procesador)', slot: 'slot-cpu', icon: '🔲', hint: 'El procesador se instala en el socket central con contactos dorados.' },
        { id: 'comp-ram', name: 'Memoria RAM DDR4', slot: 'slot-ram', icon: '🔋', hint: 'Las memorias RAM van en las ranuras verticales alargadas a la derecha del CPU.' },
        { id: 'comp-gpu', name: 'Tarjeta Gráfica (GPU)', slot: 'slot-gpu', icon: '🎮', hint: 'La tarjeta de video requiere la ranura horizontal PCIe x16 blindada.' },
        { id: 'comp-ssd', name: 'SSD M.2 NVMe', slot: 'slot-ssd', icon: '💾', hint: 'La pequeña unidad de estado sólido ultrarrápida va en el puerto M.2 atornillado.' },
        { id: 'comp-atx', name: 'Cable de Poder ATX 24 Pines', slot: 'slot-atx', icon: '🔌', hint: 'El conector principal de alimentación eléctrica se ubica en el borde derecho.' }
      ];

      let installed = {};
      let selectedComp = null;
      let timeLeft = 60;
      let timerInterval = null;

      container.innerHTML = `
        <div class="mg-play-wrapper">
          <div class="mg-play-header">
            <div class="mg-title-group">
              <h2>🛠️ Ensambla el PC</h2>
              <span>Arrastra o selecciona cada pieza técnica e instálala en su ranura correcta de la Placa Base</span>
            </div>
            <div class="mg-header-actions">
              <div class="mg-round-chip" id="mg-installed-count">Piezas: 0 / 5</div>
              <div class="mg-timer-chip" id="mg-timer-text">⏱️ 60s</div>
              <button class="mg-btn-sm mg-btn-hint" id="mg-hint-btn">🤖 Pista IA</button>
            </div>
          </div>

          <div class="mg-timer-track">
            <div class="mg-timer-fill" id="mg-timer-bar" style="width: 100%;"></div>
          </div>

          <div class="mg-game-box" id="mg-game-box" style="padding: 1.5rem;">
            <!-- Esquema estilizado de Motherboard -->
            <div id="mg-mobo-board" style="width: 100%; max-width: 650px; height: 350px; background: linear-gradient(135deg, #064e3b 0%, #022c22 100%); border-radius: 16px; margin: 0 auto 1.5rem auto; position: relative; border: 4px solid #047857; box-shadow: 0 10px 25px rgba(0,0,0,0.3); overflow: hidden;">
              <!-- Pistas de circuito decorativas -->
              <div style="position: absolute; inset: 0; opacity: 0.15; background-image: radial-gradient(#10b981 1px, transparent 1px); background-size: 16px 16px;"></div>

              <!-- Slot CPU (Socket) -->
              <div id="slot-cpu" data-slot="slot-cpu" style="position: absolute; top: 40px; left: 80px; width: 100px; height: 100px; border: 2px dashed #34d399; border-radius: 10px; display: flex; flex-direction: column; align-items: center; justify-content: center; background: rgba(6, 78, 59, 0.6); color: #a7f3d0; font-size: 0.75rem; font-weight: 700; text-align: center; cursor: pointer;">
                <span>Socket CPU</span>
              </div>

              <!-- Slot RAM (Ranuras DIMM) -->
              <div id="slot-ram" data-slot="slot-ram" style="position: absolute; top: 35px; left: 220px; width: 70px; height: 110px; border: 2px dashed #34d399; border-radius: 8px; display: flex; flex-direction: column; align-items: center; justify-content: center; background: rgba(6, 78, 59, 0.6); color: #a7f3d0; font-size: 0.75rem; font-weight: 700; text-align: center; cursor: pointer;">
                <span>Ranuras RAM</span>
              </div>

              <!-- Slot ATX 24 Pines -->
              <div id="slot-atx" data-slot="slot-atx" style="position: absolute; top: 50px; right: 40px; width: 55px; height: 95px; border: 2px dashed #34d399; border-radius: 6px; display: flex; flex-direction: column; align-items: center; justify-content: center; background: rgba(6, 78, 59, 0.6); color: #a7f3d0; font-size: 0.72rem; font-weight: 700; text-align: center; cursor: pointer;">
                <span>Conector ATX</span>
              </div>

              <!-- Slot PCIe x16 (GPU) -->
              <div id="slot-gpu" data-slot="slot-gpu" style="position: absolute; bottom: 85px; left: 60px; width: 260px; height: 48px; border: 2px dashed #34d399; border-radius: 8px; display: flex; align-items: center; justify-content: center; background: rgba(6, 78, 59, 0.6); color: #a7f3d0; font-size: 0.8rem; font-weight: 700; cursor: pointer;">
                <span>Ranura PCIe x16 (Tarjeta Gráfica)</span>
              </div>

              <!-- Slot M.2 NVMe SSD -->
              <div id="slot-ssd" data-slot="slot-ssd" style="position: absolute; bottom: 25px; left: 130px; width: 140px; height: 35px; border: 2px dashed #34d399; border-radius: 6px; display: flex; align-items: center; justify-content: center; background: rgba(6, 78, 59, 0.6); color: #a7f3d0; font-size: 0.75rem; font-weight: 700; cursor: pointer;">
                <span>Puerto M.2 NVMe</span>
              </div>

              <!-- LED de Encendido decorativo -->
              <div id="mg-mobo-led" style="position: absolute; bottom: 15px; right: 25px; width: 12px; height: 12px; border-radius: 50%; background: #ef4444; box-shadow: 0 0 8px #ef4444;"></div>
            </div>

            <!-- Bandeja de componentes para ensamblar -->
            <div style="background: #f8fafc; border: 2px solid #e2e8f0; border-radius: 14px; padding: 1rem; max-width: 650px; margin: 0 auto;">
              <div style="font-size: 0.85rem; font-weight: 700; color: #64748b; margin-bottom: 0.6rem; text-transform: uppercase;">
                📦 Bandeja de Componentes (Haz clic en una pieza y luego en su zócalo):
              </div>
              <div id="mg-tray-components" style="display: flex; gap: 0.8rem; flex-wrap: wrap; justify-content: center;">
                ${components.map(c => `
                  <div class="mg-comp-card" id="${c.id}" data-comp-id="${c.id}" data-target-slot="${c.slot}" style="background: #ffffff; border: 2px solid #cbd5e1; border-radius: 10px; padding: 0.6rem 0.9rem; display: flex; align-items: center; gap: 0.5rem; cursor: pointer; font-size: 0.88rem; font-weight: 700; color: #1e293b; user-select: none; box-shadow: 0 2px 4px rgba(0,0,0,0.05); transition: all 0.2s;">
                    <span style="font-size: 1.3rem;">${c.icon}</span>
                    <span>${c.name}</span>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        </div>
      `;

      document.getElementById('mg-hint-btn')?.addEventListener('click', () => {
        this.showAIHint('Pista de Montaje', 'El zócalo cuadrado aloja la CPU, las ranuras verticales son para la RAM y la ranura larga horizontal inferior es el puerto PCIe para la tarjeta gráfica.');
      });

      // Selección de componente
      container.querySelectorAll('.mg-comp-card').forEach(card => {
        card.addEventListener('click', () => {
          const cId = card.getAttribute('data-comp-id');
          if (installed[cId]) return;

          audioHelper.playEffect('click');
          container.querySelectorAll('.mg-comp-card').forEach(c => {
            c.style.borderColor = '#cbd5e1';
            c.style.background = '#ffffff';
          });

          selectedComp = components.find(c => c.id === cId);
          card.style.borderColor = '#0284c7';
          card.style.background = '#f0f9ff';
        });
      });

      // Selección de slot en la placa madre
      container.querySelectorAll('[data-slot]').forEach(slotEl => {
        slotEl.addEventListener('click', () => {
          if (!selectedComp) return;
          const slotName = slotEl.getAttribute('data-slot');

          if (selectedComp.slot === slotName) {
            // ¡Correcto! Ensamblar pieza
            audioHelper.playEffect('correct');
            installed[selectedComp.id] = true;

            slotEl.style.background = '#10b981';
            slotEl.style.borderColor = '#ffffff';
            slotEl.style.color = '#ffffff';
            slotEl.innerHTML = `<span style="font-size: 1.5rem;">${selectedComp.icon}</span><span style="font-size: 0.75rem;">¡Instalado!</span>`;

            const compCard = document.getElementById(selectedComp.id);
            if (compCard) {
              compCard.style.opacity = '0.35';
              compCard.style.pointerEvents = 'none';
            }

            selectedComp = null;
            const count = Object.keys(installed).length;
            const countEl = document.getElementById('mg-installed-count');
            if (countEl) countEl.textContent = `Piezas: ${count} / 5`;

            // Si se completaron las 5 piezas
            if (count === 5) {
              clearInterval(timerInterval);
              const led = document.getElementById('mg-mobo-led');
              if (led) {
                led.style.background = '#10b981';
                led.style.boxShadow = '0 0 15px #10b981';
              }
              audioHelper.playSound('bios-ok');
              setTimeout(() => {
                this.endGame('game-9', 5, 5, '¡El computador arrancó con éxito pasando el test POST!');
              }, 1600);
            }
          } else {
            // Error en ranura
            audioHelper.playEffect('wrong');
            slotEl.style.borderColor = '#ef4444';
            setTimeout(() => {
              slotEl.style.borderColor = '#34d399';
            }, 600);
          }
        });
      });

      // Temporizador de 60 segundos
      const timerBar = document.getElementById('mg-timer-bar');
      const timerText = document.getElementById('mg-timer-text');

      timerInterval = setInterval(() => {
        timeLeft--;
        if (timerText) timerText.textContent = `⏱️ ${timeLeft}s`;
        if (timerBar) timerBar.style.width = `${(timeLeft / 60) * 100}%`;

        if (timeLeft <= 0) {
          clearInterval(timerInterval);
          this.endGame('game-9', Object.keys(installed).length, 5);
        }
      }, 1000);
      this.addTimer(timerInterval);
    }

    // =======================================================================
    // MINIJUEGO 10: Sonidos del Pasado y Presente (Hardware Audio)
    // =======================================================================
    runGame10(container, level = 'Novato') {
      const hardwareSounds = [
        {
          id: 'dialup',
          correct: 'Módem Dial-Up 56K',
          options: ['Módem Dial-Up 56K', 'Disquetera 3.5"', 'Impresora Matricial', 'Escáner SCSI'],
          use: 'Permitía conectarse a Internet en los años 90 utilizando la línea telefónica convencional a una velocidad máxima de 56 kbps.',
          hint: 'Emitía un agudo apretón de manos (handshake) con pitidos y ruido blanco para negociar la frecuencia portadora telefónica.'
        },
        {
          id: 'floppy',
          correct: 'Disquetera 3.5"',
          options: ['Disco Duro HDD', 'Disquetera 3.5"', 'Lector de CD-ROM', 'Cinta Magnética'],
          use: 'Medio de almacenamiento extraíble portátil estándar en los 80 y 90, con una capacidad clásica de 1.44 Megabytes.',
          hint: 'Su motor paso a paso producía un característico claqueteo mecánico y zumbido al posicionar el cabezal de lectura magnética.'
        },
        {
          id: 'bios-ok',
          correct: 'Pitido POST del BIOS (OK)',
          options: ['Error de RAM', 'Pitido POST del BIOS (OK)', 'Alarma de Temperatura', 'Batería Agotada'],
          use: 'Un único pitido corto emitido por el altavoz piezoeléctrico de la placa base indicando que el hardware superó el test POST inicial.',
          hint: 'Es la señal universal del BIOS que confirma que el procesador, memoria RAM y tarjeta de video están en condiciones de arrancar.'
        },
        {
          id: 'server-fans',
          correct: 'Ventiladores de Servidor Rack',
          options: ['Ventiladores de Servidor Rack', 'Aire Acondicionado', 'Fuente de Poder Doméstica', 'Extractor de Humo'],
          use: 'Turbinas de alto flujo y alta presión estática (más de 10,000 RPM) diseñadas para disipar calor crítico en centros de datos 24/7.',
          hint: 'Generan un zumbido intenso parecido al motor de un avión a reacción debido a la alta densidad de componentes en racks 1U/2U.'
        },
        {
          id: 'hdd',
          correct: 'Disco Duro Mecánico (HDD)',
          options: ['Memoria SSD NVMe', 'Disco Duro Mecánico (HDD)', 'Memoria RAM', 'Lector de Tarjetas SD'],
          use: 'Almacena datos masivos en platos giratorios magnéticos (a 5400 o 7200 RPM) leídos por un cabezal mecánico móvil.',
          hint: 'El sonido combina el silbido de aceleración del motor de rotación con los clics rápidos del actuador al buscar pistas.'
        }
      ];

      // Barajar preguntas
      const rounds = [...hardwareSounds].sort(() => Math.random() - 0.5);
      let currentRound = 0;
      let score = 0;

      const renderRound = () => {
        if (currentRound >= rounds.length) {
          this.endGame('game-10', score, rounds.length);
          return;
        }

        const q = rounds[currentRound];

        container.innerHTML = `
          <div class="mg-play-wrapper">
            <div class="mg-play-header">
              <div class="mg-title-group">
                <h2>🔊 Sonidos del Pasado y Presente</h2>
                <span>Escucha el sonido de hardware técnico e identifica qué dispositivo lo emite</span>
              </div>
              <div class="mg-header-actions">
                <div class="mg-round-chip">Ronda ${currentRound + 1} / ${rounds.length}</div>
                <div class="mg-score-chip">Puntos: ${score}</div>
                <button class="mg-btn-sm mg-btn-hint" id="mg-hint-btn">🤖 Pista</button>
                <button class="mg-btn-sm" id="mg-g10-back">← Volver</button>
              </div>
            </div>

            <div class="mg-game-box" id="mg-game-box">
              <div style="max-width: 620px; margin: 0 auto; width: 100%; text-align: center;">
                
                <canvas id="mg-audio-canvas" class="mg-canvas-audio" width="480" height="100"></canvas>

                <div style="margin: 1.1rem 0;">
                  <button class="mg-play-btn" id="mg-btn-playsound" style="margin: 0 auto; padding: 0.9rem 2.2rem; font-size: 1.1rem;">
                    <span>🔊 Escuchar Sonido de Hardware</span>
                  </button>
                  <p style="margin: 0.7rem auto 0; max-width: 520px; font-size: 0.88rem; color: #485E60; background: #FFFBEB; border: 1px solid #F1D97A; border-radius: 10px; padding: 0.55rem 0.85rem;">
                    <strong>Descripción accesible (sin audio):</strong> ${q.hint}
                  </p>
                </div>

                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-top: 1.5rem;">
                  ${q.options.map(opt => `
                    <button class="mg-btn-sm mg-hw-option" data-answer="${opt}" style="padding: 1.1rem; font-size: 1.05rem; justify-content: center; font-weight: 700; background: #f8fafc; border: 2px solid #e2e8f0;">
                      ${opt}
                    </button>
                  `).join('')}
                </div>

                <!-- Tarjeta explicativa con contexto técnico -->
                <div id="mg-hw-info-card" style="display: none; background: #f0f9ff; border: 2px solid #bae6fd; border-radius: 14px; padding: 1.2rem; margin-top: 1.8rem; text-align: left;">
                  <div style="font-weight: 800; color: #0369a1; font-size: 1.1rem; margin-bottom: 0.4rem;" id="mg-hw-title"></div>
                  <p style="margin: 0; color: #1e293b; font-size: 0.95rem; line-height: 1.5;" id="mg-hw-desc"></p>
                </div>
              </div>
            </div>
          </div>
        `;

        document.getElementById('mg-hint-btn')?.addEventListener('click', () => {
          this.showAIHint('Pista Acústica', q.hint);
        });
        document.getElementById('mg-g10-back')?.addEventListener('click', () => {
          this.clearTimers();
          window.TIQuest.nav?.navigateTo('section-arcade');
          this.renderArcadeHub();
        });

        const canvas = document.getElementById('mg-audio-canvas');
        let isWaveActive = false;
        let wavePhase = 0;

        const drawWave = () => {
          if (!canvas) return;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(0, 0, canvas.width, canvas.height);

          ctx.lineWidth = 2.5;
          ctx.strokeStyle = isWaveActive ? '#38bdf8' : '#334155';
          ctx.beginPath();

          const sliceWidth = canvas.width / 50;
          let x = 0;
          for (let i = 0; i <= 50; i++) {
            const amp = isWaveActive ? 25 * Math.sin(i * 0.3 + wavePhase) : 3;
            const y = (canvas.height / 2) + amp;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
            x += sliceWidth;
          }
          ctx.stroke();

          if (isWaveActive) wavePhase += 0.3;
          this.activeRaf = requestAnimationFrame(drawWave);
        };
        drawWave();

        const playSample = () => {
          audioHelper.playSound(q.id);
          isWaveActive = true;
          setTimeout(() => { isWaveActive = false; }, 3000);
        };

        setTimeout(playSample, 300);

        document.getElementById('mg-btn-playsound')?.addEventListener('click', playSample);

        const handleAnswer = (selectedBtn) => {
          const chosen = selectedBtn.getAttribute('data-answer');
          const isCorrect = (chosen === q.correct);

          const allBtns = container.querySelectorAll('.mg-hw-option');
          allBtns.forEach(btn => {
            btn.disabled = true;
            if (btn.getAttribute('data-answer') === q.correct) {
              btn.style.background = '#dcfce7';
              btn.style.borderColor = '#22c55e';
              btn.style.color = '#15803d';
            } else if (btn === selectedBtn) {
              btn.style.background = '#fee2e2';
              btn.style.borderColor = '#ef4444';
              btn.style.color = '#b91c1c';
            }
          });

          const box = document.getElementById('mg-game-box');
          if (isCorrect) {
            score++;
            audioHelper.playEffect('correct');
            if (box) box.classList.add('mg-flash-correct');
          } else {
            audioHelper.playEffect('wrong');
            if (box) box.classList.add('mg-flash-wrong');
          }

          // Revelar ficha educativa
          const infoCard = document.getElementById('mg-hw-info-card');
          const hwTitle = document.getElementById('mg-hw-title');
          const hwDesc = document.getElementById('mg-hw-desc');
          if (infoCard && hwTitle && hwDesc) {
            infoCard.style.display = 'block';
            hwTitle.textContent = `Dispositivo: ${q.correct}`;
            hwDesc.textContent = q.use;
          }

          setTimeout(() => {
            currentRound++;
            renderRound();
          }, 3200);
        };

        container.querySelectorAll('.mg-hw-option').forEach(btn => {
          btn.addEventListener('click', (e) => {
            handleAnswer(e.currentTarget);
          });
        });
      };

      renderRound();
    }

    // =======================================================================
    // JUEGOS 7 Y 8: BYTE RUNNER (DINO) Y CORTAFUEGOS GALÁCTICO (3 CARRILES)
    // =======================================================================
    _mountArcadeAction(gameId, mode, container, level = 'Novato') {
      const mountFn = mode === 'space'
        ? window.TIQuest?.byteRunner?.mountSpace
        : window.TIQuest?.byteRunner?.mountDino;

      if (!mountFn) {
        container.innerHTML = `<div class="feedback-box wrong">No se pudo cargar el motor Arcade 2.5D. Recarga la página.</div>`;
        return;
      }

      if (this.activeByteRunner && typeof this.activeByteRunner.destroy === 'function') {
        this.activeByteRunner.destroy();
      }

      const gameLabel = mode === 'space' ? 'Cortafuegos Galáctico: 3 Carriles' : 'Byte Runner: Dino Sin Conexión';

      this.activeByteRunner = mountFn(container, level, {
        onBack: () => {
          window.TIQuest.nav?.navigateTo('section-arcade');
        },
        onFinish: (res) => {
          this.activeByteRunner = null;
          const pctScore = Math.min(res.target, res.score);
          const extra = `
            <div style="background:var(--bg-card-alt); border:1.5px solid var(--border-color); border-radius:14px; padding:14px; margin:12px 0; text-align:left;">
              <strong>📊 Resumen de ${gameLabel} (${level}):</strong>
              <ul style="margin:8px 0 0; padding-left:18px; font-size:13.5px; line-height:1.6;">
                <li><strong>Puntuación alcanzada:</strong> ${res.score.toLocaleString('es-ES')} pts (Meta ${level}: ${res.target.toLocaleString('es-ES')} pts)</li>
                <li><strong>Jefes TI derrotados:</strong> ${res.bossesDefeated}</li>
                ${mode === 'space' ? `<li><strong>Amenazas destruidas:</strong> ${res.enemiesDestroyed}</li>` : ''}
                <li><strong>Modo Infinito:</strong> ${res.endlessMode ? `✅ Activado (+${res.endlessXpEarned} XP extra en hitos de 1,000 pts)` : 'Finalizado al superar meta o agotar escudos'}</li>
              </ul>
            </div>
          `;
          this.endGame(
            gameId,
            pctScore,
            res.target,
            res.passed
              ? `¡Meta de ${res.target.toLocaleString('es-ES')} pts completada con ${res.score.toLocaleString('es-ES')} pts totales y ${res.bossesDefeated} Jefe(s) derrotado(s)!`
              : `Alcanzaste ${res.score.toLocaleString('es-ES')} pts de los ${res.target.toLocaleString('es-ES')} pts requeridos en nivel ${level}.`,
            !res.passed,
            { xpCapOverride: res.xpCap, extraHtml: extra }
          );
        }
      });
    }

    runGameRunner(container, level = 'Novato') {
      this._mountArcadeAction('game-runner', 'dino', container, level);
    }

    runGameSpace(container, level = 'Novato') {
      this._mountArcadeAction('game-space', 'space', container, level);
    }
  }

  // =========================================================================
  // SECCIÓN 4: INICIALIZACIÓN GLOBAL
  // =========================================================================
  window.TIQuest.minigames = new MinigamesManager();

  // Si el DOM ya está listo o cuando cargue, renderizar el Arcade Hub si existe el contenedor
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      const arcHub = document.getElementById('section-arcade');
      if (arcHub && !arcHub.innerHTML.trim()) {
        window.TIQuest.minigames.renderArcadeHub();
      }
    });
  } else {
    const arcHub = document.getElementById('section-arcade');
    if (arcHub && !arcHub.innerHTML.trim()) {
      window.TIQuest.minigames.renderArcadeHub();
    }
  }

})();
