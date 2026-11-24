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
      /* Contenedor y estructura general del salón arcade */
      .mg-hub-wrapper {
        max-width: 1200px;
        margin: 0 auto;
        padding: 1.5rem 1rem 3rem 1rem;
        font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
        color: #1e293b;
      }
      .mg-hub-banner {
        background: linear-gradient(135deg, #0284c7 0%, #0369a1 50%, #0f172a 100%);
        color: #ffffff;
        border-radius: 20px;
        padding: 2.2rem 2rem;
        box-shadow: 0 12px 28px rgba(2, 132, 199, 0.25);
        margin-bottom: 2rem;
        position: relative;
        overflow: hidden;
      }
      .mg-hub-banner::after {
        content: '🎮';
        position: absolute;
        right: 1.5rem;
        bottom: -1rem;
        font-size: 8rem;
        opacity: 0.15;
        pointer-events: none;
      }
      .mg-hub-banner h2 {
        margin: 0 0 0.5rem 0;
        font-size: 2.2rem;
        font-weight: 800;
        letter-spacing: -0.5px;
        display: flex;
        align-items: center;
        gap: 0.75rem;
      }
      .mg-hub-banner p {
        margin: 0;
        font-size: 1.1rem;
        opacity: 0.95;
        max-width: 750px;
        line-height: 1.5;
      }
      .mg-hub-stats-bar {
        display: flex;
        gap: 1.5rem;
        margin-top: 1.2rem;
        flex-wrap: wrap;
      }
      .mg-stat-pill {
        background: rgba(255, 255, 255, 0.18);
        backdrop-filter: blur(8px);
        padding: 0.5rem 1rem;
        border-radius: 999px;
        font-size: 0.95rem;
        font-weight: 600;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        border: 1px solid rgba(255, 255, 255, 0.3);
      }

      /* Grilla de cartas de juegos */
      .mg-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
        gap: 1.5rem;
      }
      .mg-card {
        background: #ffffff;
        border-radius: 18px;
        border: 1px solid #e2e8f0;
        box-shadow: 0 4px 14px rgba(0, 0, 0, 0.05);
        display: flex;
        flex-direction: column;
        padding: 1.5rem;
        position: relative;
        transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
      }
      .mg-card:hover {
        transform: translateY(-5px);
        box-shadow: 0 16px 30px rgba(2, 132, 199, 0.15);
        border-color: #38bdf8;
      }
      .mg-card-badge {
        position: absolute;
        top: 1rem;
        right: 1rem;
        background: #f1f5f9;
        color: #475569;
        font-weight: 700;
        font-size: 0.8rem;
        padding: 0.3rem 0.7rem;
        border-radius: 999px;
      }
      .mg-card.completed .mg-card-badge {
        background: #dcfce7;
        color: #15803d;
      }
      .mg-card-icon {
        font-size: 3rem;
        margin-bottom: 0.8rem;
        display: inline-block;
      }
      .mg-card-title {
        font-size: 1.25rem;
        font-weight: 700;
        color: #0f172a;
        margin: 0 0 0.4rem 0;
      }
      .mg-card-desc {
        font-size: 0.92rem;
        color: #64748b;
        line-height: 1.45;
        margin-bottom: 1rem;
        flex-grow: 1;
      }
      .mg-card-meta {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 0.85rem;
        color: #64748b;
        margin-bottom: 1.2rem;
        padding-top: 0.8rem;
        border-top: 1px dashed #e2e8f0;
      }
      .mg-stars {
        color: #f59e0b;
        letter-spacing: 2px;
        font-size: 1.05rem;
      }
      .mg-play-btn {
        background: linear-gradient(135deg, #0284c7 0%, #0369a1 100%);
        color: #ffffff;
        border: none;
        padding: 0.8rem 1.4rem;
        border-radius: 12px;
        font-weight: 700;
        font-size: 1rem;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;
        transition: filter 0.2s, transform 0.15s;
        box-shadow: 0 4px 10px rgba(2, 132, 199, 0.3);
      }
      .mg-play-btn:hover {
        filter: brightness(1.1);
        transform: scale(1.02);
      }
      .mg-play-btn:active {
        transform: scale(0.98);
      }

      /* Estructura del área de juego activa */
      .mg-play-wrapper {
        max-width: 950px;
        margin: 0 auto;
        padding: 1rem 1rem 3rem 1rem;
      }
      .mg-play-header {
        background: #ffffff;
        border-radius: 18px;
        padding: 1.2rem 1.5rem;
        border: 1px solid #e2e8f0;
        box-shadow: 0 4px 12px rgba(0,0,0,0.04);
        margin-bottom: 1.5rem;
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 1rem;
      }
      .mg-title-group h2 {
        margin: 0;
        font-size: 1.4rem;
        color: #0f172a;
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }
      .mg-title-group span {
        font-size: 0.88rem;
        color: #64748b;
      }
      .mg-header-actions {
        display: flex;
        align-items: center;
        gap: 0.8rem;
      }
      .mg-round-chip, .mg-score-chip, .mg-timer-chip {
        padding: 0.45rem 0.9rem;
        border-radius: 10px;
        font-weight: 700;
        font-size: 0.9rem;
        display: flex;
        align-items: center;
        gap: 0.4rem;
      }
      .mg-round-chip { background: #eff6ff; color: #1d4ed8; }
      .mg-score-chip { background: #fef3c7; color: #b45309; }
      .mg-timer-chip { background: #fee2e2; color: #b91c1c; }
      .mg-btn-sm {
        background: #f1f5f9;
        border: 1px solid #cbd5e1;
        color: #334155;
        padding: 0.45rem 0.9rem;
        border-radius: 10px;
        font-weight: 600;
        font-size: 0.85rem;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 0.4rem;
        transition: all 0.2s;
      }
      .mg-btn-sm:hover {
        background: #e2e8f0;
      }
      .mg-btn-hint {
        background: #fdf4ff;
        border: 1px solid #f0abfc;
        color: #a21caf;
      }
      .mg-btn-hint:hover {
        background: #fae8ff;
      }

      /* Barra de progreso de tiempo */
      .mg-timer-track {
        width: 100%;
        height: 8px;
        background: #e2e8f0;
        border-radius: 999px;
        overflow: hidden;
        margin-bottom: 1.5rem;
      }
      .mg-timer-fill {
        height: 100%;
        background: linear-gradient(90deg, #10b981, #f59e0b, #ef4444);
        width: 100%;
        transition: width 1s linear;
      }

      /* Contenedor de escenario de juego */
      .mg-game-box {
        background: #ffffff;
        border-radius: 20px;
        padding: 2rem;
        border: 1px solid #e2e8f0;
        box-shadow: 0 8px 24px rgba(0,0,0,0.06);
        position: relative;
        min-height: 420px;
        display: flex;
        flex-direction: column;
      }

      /* Pantallas de bienvenida y resultados */
      .mg-screen-intro, .mg-screen-result {
        text-align: center;
        padding: 2.5rem 1.5rem;
        margin: auto;
        max-width: 600px;
      }
      .mg-screen-intro .icon-hero {
        font-size: 4.5rem;
        margin-bottom: 1rem;
        display: inline-block;
        animation: floatAnim 3s ease-in-out infinite;
      }
      @keyframes floatAnim {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-10px); }
      }
      .mg-intro-meta-box {
        display: flex;
        justify-content: center;
        gap: 1.5rem;
        margin: 1.5rem 0 2rem 0;
        background: #f8fafc;
        padding: 1rem;
        border-radius: 14px;
        border: 1px solid #e2e8f0;
      }

      /* Visualizador Canvas de Onda de Audio */
      .mg-canvas-audio {
        width: 100%;
        max-width: 480px;
        height: 100px;
        background: #0f172a;
        border-radius: 14px;
        box-shadow: inset 0 2px 8px rgba(0,0,0,0.5), 0 0 15px rgba(2, 132, 199, 0.2);
        margin: 1rem auto;
        display: block;
      }

      /* Flash de feedback */
      .mg-flash-correct {
        animation: flashGreen 0.6s ease;
      }
      .mg-flash-wrong {
        animation: flashRed 0.6s ease;
      }
      @keyframes flashGreen {
        0% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7); }
        50% { box-shadow: 0 0 35px 8px rgba(16, 185, 129, 0.6); }
        100% { box-shadow: 0 8px 24px rgba(0,0,0,0.06); }
      }
      @keyframes flashRed {
        0% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7); }
        50% { box-shadow: 0 0 35px 8px rgba(239, 68, 68, 0.6); }
        100% { box-shadow: 0 8px 24px rgba(0,0,0,0.06); }
      }

      /* Modal de pista IA */
      .mg-modal-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(15, 23, 42, 0.6);
        backdrop-filter: blur(4px);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 9999;
        padding: 1rem;
      }
      .mg-hint-dialog {
        background: #ffffff;
        border-radius: 20px;
        max-width: 480px;
        width: 100%;
        padding: 1.8rem;
        box-shadow: 0 20px 40px rgba(0,0,0,0.25);
        border: 2px solid #f0abfc;
        position: relative;
        animation: popIn 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.275);
      }
      @keyframes popIn {
        from { transform: scale(0.85); opacity: 0; }
        to { transform: scale(1); opacity: 1; }
      }

      /* Responsive */
      @media (max-width: 640px) {
        .mg-grid { grid-template-columns: 1fr; }
        .mg-play-header { flex-direction: column; align-items: stretch; }
        .mg-header-actions { justify-content: space-between; }
        .mg-game-box { padding: 1.2rem; }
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
      this.gamesMeta = [
        {
          id: 'game-1',
          num: 1,
          icon: '🖥️',
          title: 'Completa el SO por su Imagen',
          desc: 'Reconoce entornos de Windows, Linux y macOS por su escritorio característico y completa las letras faltantes de su nombre.',
          stars: 1,
          time: '3-4 min',
          type: 'Identificación Visual'
        },
        {
          id: 'game-2',
          num: 2,
          icon: '🎵',
          title: 'Melodía Binaria: ¿Qué Windows inició?',
          desc: 'Entrena tu oído nostálgico reconociendo los célebres sonidos de inicio de Windows 95, 98, XP, Vista y macOS con visualizador de ondas.',
          stars: 2,
          time: '2-3 min',
          type: 'Identificación de Audio'
        },
        {
          id: 'game-3',
          num: 3,
          icon: '🔧',
          title: 'Une con Líneas: Hardware y Función',
          desc: 'Traza conexiones curvas interactivas entre piezas fundamentales del computador (CPU, RAM, SSD) y su rol técnico.',
          stars: 2,
          time: '3 min',
          type: 'Conexión Conceptual'
        },
        {
          id: 'game-4',
          num: 4,
          icon: '🌐',
          title: 'Une con Líneas: Redes e Internet',
          desc: 'Conecta con líneas fluidas los dispositivos y protocolos de telecomunicaciones (Router, Switch, DNS, TCP/IP) con su misión en la red.',
          stars: 2,
          time: '3 min',
          type: 'Conexión Conceptual'
        },
        {
          id: 'game-5',
          num: 5,
          icon: '⌨️',
          title: 'Autocompletado Rápido de TI',
          desc: 'Carrera contra el reloj de 15 segundos para adivinar y teclear conceptos informáticos clave como Firewall, Phishing y Malware.',
          stars: 2,
          time: '3 min',
          type: 'Agilidad Mental'
        },
        {
          id: 'game-6',
          num: 6,
          icon: '⏳',
          title: 'Viajero del Tiempo TI',
          desc: 'Arrastra y reordena cronológicamente los hitos dorados de la computación, desde la ENIAC y el transistor hasta la nube actual.',
          stars: 3,
          time: '4 min',
          type: 'Orden Cronológico'
        },
        {
          id: 'game-7',
          num: 7,
          icon: '🎣',
          title: 'Cazador de Phishing: ¿Seguro o Trampa?',
          desc: 'Analiza correos y SMS realistas. Protege tu Escudo de Seguridad detectando dominios engañosos y trampas de ingeniería social.',
          stars: 3,
          time: '4 min',
          type: 'Ciberseguridad'
        },
        {
          id: 'game-8',
          num: 8,
          icon: '🔐',
          title: 'Forjador de Contraseñas Seguras',
          desc: 'Toma contraseñas altamente vulnerables y transfórmalas en claves blindadas evaluadas por un medidor de entropía en tiempo real.',
          stars: 2,
          time: '3 min',
          type: 'Fortalecimiento de Claves'
        },
        {
          id: 'game-9',
          num: 9,
          icon: '🛠️',
          title: 'Ensambla el PC',
          desc: 'Coloca el Procesador, RAM, GPU, SSD M.2 y cables de poder en sus ranuras exactas de la Placa Madre interactiva antes que acabe el tiempo.',
          stars: 3,
          time: '4 min',
          type: 'Montaje de Hardware'
        },
        {
          id: 'game-10',
          num: 10,
          icon: '🔊',
          title: 'Sonidos del Pasado y Presente',
          desc: 'Escucha el chirrido del módem 56K, el quejido de la disquetera, el pitido POST del BIOS y ventiladores de servidores para descubrir su historia.',
          stars: 2,
          time: '3 min',
          type: 'Audio Hardware Histórico'
        }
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
        if (window.TIQuest?.gamification?.isCompleted) {
          return window.TIQuest.gamification.isCompleted(gameId);
        }
        return localStorage.getItem(`tiquest_completed_${gameId}`) === 'true';
      } catch (e) {
        return false;
      }
    }

    getBestScore(gameId) {
      try {
        const val = localStorage.getItem(`tiquest_minigame_${gameId}_best`);
        return val ? parseInt(val, 10) : null;
      } catch (e) {
        return null;
      }
    }

    saveBestScore(gameId, score) {
      try {
        const prev = this.getBestScore(gameId) || 0;
        if (score > prev) {
          localStorage.setItem(`tiquest_minigame_${gameId}_best`, score.toString());
        }
        localStorage.setItem(`tiquest_completed_${gameId}`, 'true');
      } catch (e) {}
    }

    // =======================================================================
    // RENDER ARCADE HUB
    // =======================================================================
    renderArcadeHub() {
      const hubContainer = document.getElementById('section-arcade');
      if (!hubContainer) return;

      this.clearTimers();
      this.currentGame = null;

      let completedCount = 0;
      this.gamesMeta.forEach(g => {
        if (this.isGameCompleted(g.id)) completedCount++;
      });

      let html = `
        <div class="mg-hub-wrapper">
          <div class="mg-hub-banner">
            <h2>🎮 Salón Arcade TI Quest</h2>
            <p>Pon a prueba tus destrezas tecnológicas en 10 desafíos interactivos. Cada minijuego otorga entre <strong>50 y 150 puntos de XP</strong>, desbloquea medallas exclusivas y te posiciona en la cima del Ranked Local.</p>
            <div class="mg-hub-stats-bar">
              <div class="mg-stat-pill">🏆 Desafíos completados: <strong>${completedCount} / 10</strong></div>
              <div class="mg-stat-pill">⭐ XP Máxima disponible: <strong>1,500 XP</strong></div>
              <div class="mg-stat-pill">✨ Modo 100% Interactivo</div>
            </div>
          </div>

          <div class="mg-grid">
      `;

      this.gamesMeta.forEach(game => {
        const isDone = this.isGameCompleted(game.id);
        const best = this.getBestScore(game.id);
        const starsHtml = '★'.repeat(game.stars) + '☆'.repeat(3 - game.stars);

        html += `
          <div class="mg-card ${isDone ? 'completed' : ''}" data-game-id="${game.id}">
            <div class="mg-card-badge">${isDone ? '✓ Completado' : 'Pendiente'}</div>
            <div class="mg-card-icon">${game.icon}</div>
            <h3 class="mg-card-title">${game.num}. ${game.title}</h3>
            <p class="mg-card-desc">${game.desc}</p>
            <div class="mg-card-meta">
              <span>Dificultad: <span class="mg-stars">${starsHtml}</span></span>
              <span>${best !== null ? `Récord: <strong>${best} pts</strong>` : `⏱️ ${game.time}`}</span>
            </div>
            <button class="mg-play-btn" data-start-game="${game.id}">
              <span>¡Jugar Desafío!</span>
              <span>➔</span>
            </button>
          </div>
        `;
      });

      html += `
          </div>
        </div>
      `;

      hubContainer.innerHTML = html;

      // Adjuntar eventos a los botones de juego
      hubContainer.querySelectorAll('[data-start-game]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const gId = e.currentTarget.getAttribute('data-start-game');
          audioHelper.playEffect('click');
          this.startGame(gId);
        });
      });
    }

    // =======================================================================
    // INICIAR MINIJUEGO ESPECÍFICO
    // =======================================================================
    startGame(gameId) {
      this.clearTimers();
      this.currentGame = gameId;

      // Notificar navegación si existe el controlador
      if (window.TIQuest?.nav?.navigateTo) {
        try {
          window.TIQuest.nav.navigateTo('section-minigame');
        } catch (e) {}
      } else {
        // Fallback directo por DOM
        document.querySelectorAll('section').forEach(s => s.classList.remove('active'));
        const playSec = document.getElementById('section-minigame');
        if (playSec) {
          playSec.classList.add('active');
          playSec.style.display = 'block';
        }
        const arcSec = document.getElementById('section-arcade');
        if (arcSec) arcSec.style.display = 'none';
      }

      const container = document.getElementById('section-minigame');
      if (!container) return;

      container.scrollIntoView({ behavior: 'smooth' });

      // Enrutar al minijuego correspondiente
      switch (gameId) {
        case 'game-1': this.runGame1(container); break;
        case 'game-2': this.runGame2(container); break;
        case 'game-3': this.runGame3(container); break;
        case 'game-4': this.runGame4(container); break;
        case 'game-5': this.runGame5(container); break;
        case 'game-6': this.runGame6(container); break;
        case 'game-7': this.runGame7(container); break;
        case 'game-8': this.runGame8(container); break;
        case 'game-9': this.runGame9(container); break;
        case 'game-10': this.runGame10(container); break;
        default:
          this.renderArcadeHub();
          break;
      }
    }

    // =======================================================================
    // FINALIZAR JUEGO Y ENTREGA DE RESULTADOS + XP
    // =======================================================================
    endGame(gameId, score, maxScore, customMsg = '') {
      this.clearTimers();
      const meta = this.gamesMeta.find(g => g.id === gameId) || { title: 'Minijuego', icon: '🎮' };
      
      const ratio = maxScore > 0 ? (score / maxScore) : 1;
      const baseXP = 50;
      const bonusXP = Math.round(100 * ratio);
      const totalXP = baseXP + bonusXP;

      // Guardar puntaje
      this.saveBestScore(gameId, score);

      // Notificar al sistema de gamificación de TI Quest
      if (window.TIQuest?.gamification?.addXP) {
        try {
          window.TIQuest.gamification.addXP(totalXP, `Minijuego: ${meta.title}`);
        } catch (e) {}
      }
      if (window.TIQuest?.gamification?.markMinigameCompleted) {
        try {
          window.TIQuest.gamification.markMinigameCompleted(gameId);
        } catch (e) {}
      }

      // Reproducir fanfarria triunfal
      audioHelper.playEffect('fanfare');

      let feedbackTitle = '¡Misión Cumplida!';
      let feedbackSub = 'Has demostrado gran conocimiento informático.';
      let badgeEmoji = '🏅';

      if (ratio >= 0.9) {
        feedbackTitle = '¡Rendimiento Sobresaliente! 🌟';
        feedbackSub = '¡Dominio total del desafío! Eres un experto certificado.';
        badgeEmoji = '🏆';
      } else if (ratio >= 0.6) {
        feedbackTitle = '¡Buen Trabajo Técnico! 👍';
        feedbackSub = 'Gran esfuerzo con respuestas muy sólidas.';
        badgeEmoji = '⭐';
      } else {
        feedbackTitle = '¡Práctica Completada! 💡';
        feedbackSub = 'Sigue practicando para perfeccionar tus destrezas.';
        badgeEmoji = '🎯';
      }

      const container = document.getElementById('section-minigame');
      if (!container) return;

      container.innerHTML = `
        <div class="mg-play-wrapper">
          <div class="mg-game-box">
            <div class="mg-screen-result">
              <div style="font-size: 5rem; margin-bottom: 0.5rem;">${badgeEmoji}</div>
              <h2 style="font-size: 2rem; color: #0f172a; margin-bottom: 0.5rem;">${feedbackTitle}</h2>
              <p style="color: #64748b; font-size: 1.1rem; margin-bottom: 1.5rem;">${feedbackSub} ${customMsg}</p>

              <div style="background: #f8fafc; border: 2px dashed #cbd5e1; border-radius: 16px; padding: 1.5rem; margin-bottom: 2rem;">
                <div style="display: flex; justify-content: space-around; margin-bottom: 1rem;">
                  <div>
                    <div style="font-size: 0.85rem; color: #64748b; text-transform: uppercase; font-weight: 700;">Aciertos</div>
                    <div style="font-size: 2rem; font-weight: 800; color: #0284c7;">${score} / ${maxScore}</div>
                  </div>
                  <div>
                    <div style="font-size: 0.85rem; color: #64748b; text-transform: uppercase; font-weight: 700;">Porcentaje</div>
                    <div style="font-size: 2rem; font-weight: 800; color: #10b981;">${Math.round(ratio * 100)}%</div>
                  </div>
                  <div>
                    <div style="font-size: 0.85rem; color: #64748b; text-transform: uppercase; font-weight: 700;">XP Ganada</div>
                    <div style="font-size: 2rem; font-weight: 800; color: #f59e0b;">+${totalXP} XP</div>
                  </div>
                </div>
                <div style="font-size: 0.88rem; color: #64748b;">
                  Base: <strong>${baseXP} XP</strong> + Bonificación por Aciertos: <strong>${bonusXP} XP</strong>
                </div>
              </div>

              <div style="display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap;">
                <button class="mg-play-btn" id="mg-btn-replay" style="background: #475569;">
                  <span>🔄 Reintentar</span>
                </button>
                <button class="mg-play-btn" id="mg-btn-hub">
                  <span>🎮 Volver al Arcade</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      `;

      document.getElementById('mg-btn-replay')?.addEventListener('click', () => {
        audioHelper.playEffect('click');
        this.startGame(gameId);
      });

      document.getElementById('mg-btn-hub')?.addEventListener('click', () => {
        audioHelper.playEffect('click');
        if (window.TIQuest?.nav?.navigateTo) {
          window.TIQuest.nav.navigateTo('section-arcade');
        } else {
          document.querySelectorAll('section').forEach(s => s.classList.remove('active'));
          const arc = document.getElementById('section-arcade');
          if (arc) {
            arc.classList.add('active');
            arc.style.display = 'block';
          }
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
    runGame1(container) {
      const rounds = [
        {
          name: 'WINDOWS XP',
          masked: 'W _ N D _ W S   X _',
          blanks: ['I', 'O', 'P'],
          hint: 'Lanzado por Microsoft en 2001, su nombre en código fue Whistler y su fondo Bliss es una fotografía real de colinas verdes en California.',
          renderVisual: () => `
            <div style="width: 100%; height: 210px; background: linear-gradient(180deg, #1e70e9 0%, #4da5fb 50%, #87ceeb 65%, #3cb043 66%, #1b8a24 100%); border-radius: 14px; position: relative; overflow: hidden; box-shadow: inset 0 2px 8px rgba(0,0,0,0.2);">
              <!-- Nubes estilizadas -->
              <div style="position: absolute; top: 20px; left: 40px; width: 80px; height: 30px; background: rgba(255,255,255,0.85); border-radius: 50px;"></div>
              <div style="position: absolute; top: 12px; left: 65px; width: 45px; height: 40px; background: rgba(255,255,255,0.85); border-radius: 50%;"></div>
              <div style="position: absolute; top: 40px; right: 80px; width: 100px; height: 26px; background: rgba(255,255,255,0.7); border-radius: 50px;"></div>
              <!-- Colina verde Bliss -->
              <svg viewBox="0 0 500 200" preserveAspectRatio="none" style="position: absolute; bottom: 30px; left: 0; width: 100%; height: 110px;">
                <path d="M0,120 Q150,40 320,90 T500,60 L500,200 L0,200 Z" fill="#2e7d32" opacity="0.9" />
                <path d="M0,150 Q180,70 380,110 T500,90 L500,200 L0,200 Z" fill="#388e3c" />
              </svg>
              <!-- Barra de tareas clásica azul y botón verde Inicio -->
              <div style="position: absolute; bottom: 0; left: 0; right: 0; height: 32px; background: linear-gradient(180deg, #245edb 0%, #1941a5 100%); display: flex; align-items: center; padding: 0 8px; justify-content: space-between;">
                <div style="background: linear-gradient(180deg, #44b93b 0%, #2f8e28 100%); color: white; font-weight: bold; font-style: italic; font-size: 0.85rem; padding: 3px 12px; border-radius: 0 10px 10px 0; display: flex; align-items: center; gap: 4px; box-shadow: 1px 1px 3px rgba(0,0,0,0.4);">
                  <span style="font-size: 0.9rem;">⊞</span> inicio
                </div>
                <div style="background: #0f2c79; color: #fff; font-size: 0.75rem; padding: 2px 8px; border-radius: 4px;">12:00 PM</div>
              </div>
            </div>
          `
        },
        {
          name: 'LINUX MINT',
          masked: 'L _ N _ X   M _ N T',
          blanks: ['I', 'U', 'I'],
          hint: 'Popular distribución basada en Ubuntu conocida por su elegancia, estabilidad y el entorno de escritorio Cinnamon con tono verde menta.',
          renderVisual: () => `
            <div style="width: 100%; height: 210px; background: radial-gradient(circle at center, #2e4a38 0%, #152219 100%); border-radius: 14px; position: relative; overflow: hidden; display: flex; align-items: center; justify-content: center; box-shadow: inset 0 2px 8px rgba(0,0,0,0.4);">
              <div style="width: 100px; height: 100px; border-radius: 20px; background: #87cf3e; display: flex; align-items: center; justify-content: center; box-shadow: 0 10px 25px rgba(0,0,0,0.5); border: 4px solid #ffffff;">
                <span style="font-family: monospace; font-size: 3rem; font-weight: 900; color: #1e3a1e;">LM</span>
              </div>
              <div style="position: absolute; bottom: 0; left: 0; right: 0; height: 32px; background: #222222; border-top: 2px solid #87cf3e; display: flex; align-items: center; padding: 0 10px;">
                <span style="background: #87cf3e; color: #111; font-weight: bold; font-size: 0.75rem; padding: 2px 8px; border-radius: 4px;">Menú</span>
              </div>
            </div>
          `
        },
        {
          name: 'UBUNTU',
          masked: 'U B _ N T _',
          blanks: ['U', 'U'],
          hint: 'Distribución Linux creada por Mark Shuttleworth y Canonical; su nombre proviene de una filosofía africana de solidaridad.',
          renderVisual: () => `
            <div style="width: 100%; height: 210px; background: linear-gradient(135deg, #77216F 0%, #5E2750 40%, #E95420 100%); border-radius: 14px; position: relative; overflow: hidden; display: flex; align-items: center; justify-content: center; box-shadow: inset 0 2px 8px rgba(0,0,0,0.3);">
              <!-- Logo Círculo de Amigos de Ubuntu -->
              <svg width="110" height="110" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="42" fill="none" stroke="#ffffff" stroke-width="8" opacity="0.9" />
                <circle cx="50" cy="16" r="8" fill="#E95420" stroke="#fff" stroke-width="2" />
                <circle cx="20" cy="67" r="8" fill="#E95420" stroke="#fff" stroke-width="2" />
                <circle cx="80" cy="67" r="8" fill="#E95420" stroke="#fff" stroke-width="2" />
              </svg>
              <!-- Dock lateral estilo Unity/GNOME -->
              <div style="position: absolute; left: 0; top: 0; bottom: 0; width: 36px; background: rgba(0,0,0,0.45); display: flex; flex-direction: column; align-items: center; padding-top: 10px; gap: 8px;">
                <div style="width: 22px; height: 22px; border-radius: 6px; background: #E95420;"></div>
                <div style="width: 22px; height: 22px; border-radius: 6px; background: #38bdf8;"></div>
                <div style="width: 22px; height: 22px; border-radius: 6px; background: #e2e8f0;"></div>
              </div>
            </div>
          `
        },
        {
          name: 'MACOS',
          masked: 'M _ C _ S',
          blanks: ['A', 'O'],
          hint: 'Sistema operativo Unix de Apple para ordenadores Macintosh, famoso por su barra de menús superior y su dock flotante con efecto aumento.',
          renderVisual: () => `
            <div style="width: 100%; height: 210px; background: linear-gradient(180deg, #f97316 0%, #ec4899 50%, #3b82f6 100%); border-radius: 14px; position: relative; overflow: hidden; box-shadow: inset 0 2px 8px rgba(0,0,0,0.3);">
              <!-- Barra superior de menús Apple -->
              <div style="height: 24px; background: rgba(255,255,255,0.7); backdrop-filter: blur(8px); display: flex; align-items: center; padding: 0 12px; gap: 12px; font-size: 0.75rem; font-weight: 600; color: #1e293b;">
                <span style="font-size: 0.95rem;"></span>
                <span>Finder</span>
                <span>Archivo</span>
                <span>Edición</span>
                <span>Visualización</span>
              </div>
              <!-- Dock flotante característico de macOS -->
              <div style="position: absolute; bottom: 10px; left: 50%; transform: translateX(-50%); background: rgba(255,255,255,0.4); backdrop-filter: blur(12px); border: 1px solid rgba(255,255,255,0.6); padding: 6px 14px; border-radius: 16px; display: flex; gap: 8px; box-shadow: 0 10px 25px rgba(0,0,0,0.3);">
                <div style="width: 28px; height: 28px; border-radius: 8px; background: #3b82f6; display: flex; align-items: center; justify-content: center; font-size: 0.8rem;">📂</div>
                <div style="width: 28px; height: 28px; border-radius: 8px; background: #06b6d4; display: flex; align-items: center; justify-content: center; font-size: 0.8rem;">🧭</div>
                <div style="width: 28px; height: 28px; border-radius: 8px; background: #22c55e; display: flex; align-items: center; justify-content: center; font-size: 0.8rem;">💬</div>
                <div style="width: 28px; height: 28px; border-radius: 8px; background: #f43f5e; display: flex; align-items: center; justify-content: center; font-size: 0.8rem;">🎵</div>
              </div>
            </div>
          `
        },
        {
          name: 'ANDROID',
          masked: 'A N D R _ _ D',
          blanks: ['O', 'I'],
          hint: 'El sistema operativo móvil de código abierto desarrollado por Google, cuyo logotipo es el amigable robot verde Bugdroid.',
          renderVisual: () => `
            <div style="width: 100%; height: 210px; background: #0d1b2a; border-radius: 14px; position: relative; overflow: hidden; display: flex; flex-direction: column; align-items: center; justify-content: center; box-shadow: inset 0 2px 8px rgba(0,0,0,0.5);">
              <!-- Mascota Bugdroid de Android en SVG -->
              <svg width="100" height="90" viewBox="0 0 100 90">
                <!-- Antenas -->
                <line x1="35" y1="20" x2="25" y2="5" stroke="#3DDC84" stroke-width="4" stroke-linecap="round"/>
                <line x1="65" y1="20" x2="75" y2="5" stroke="#3DDC84" stroke-width="4" stroke-linecap="round"/>
                <!-- Cabeza semicircular -->
                <path d="M 20 40 A 30 30 0 0 1 80 40 Z" fill="#3DDC84" />
                <!-- Ojos -->
                <circle cx="38" cy="28" r="3.5" fill="#ffffff"/>
                <circle cx="62" cy="28" r="3.5" fill="#ffffff"/>
                <!-- Cuerpo -->
                <rect x="22" y="44" width="56" height="38" rx="8" fill="#3DDC84"/>
              </svg>
              <!-- Barra de navegación inferior móvil -->
              <div style="position: absolute; bottom: 8px; display: flex; gap: 40px; color: #94a3b8; font-size: 0.9rem;">
                <span>◀</span>
                <span>●</span>
                <span>■</span>
              </div>
            </div>
          `
        },
        {
          name: 'WINDOWS 95',
          masked: 'W _ N D O W S   _ 5',
          blanks: ['I', '9'],
          hint: 'Revolucionó la computación en 1995 introduciendo la arquitectura de 32 bits, el botón de Inicio y la célebre melodía de Brian Eno.',
          renderVisual: () => `
            <div style="width: 100%; height: 210px; background: #008080; border-radius: 14px; position: relative; overflow: hidden; box-shadow: inset 0 2px 8px rgba(0,0,0,0.3);">
              <!-- Ventana clásica gris 3D -->
              <div style="position: absolute; top: 25px; left: 50%; transform: translateX(-50%); width: 240px; background: #c0c0c0; border: 2px solid #ffffff; border-right-color: #000; border-bottom-color: #000; box-shadow: 2px 2px 6px rgba(0,0,0,0.4);">
                <div style="background: #000080; color: #fff; padding: 3px 6px; font-size: 0.75rem; font-weight: bold; display: flex; justify-content: space-between;">
                  <span>Mi PC</span>
                  <div style="background: #c0c0c0; color: #000; width: 14px; height: 12px; text-align: center; font-size: 0.65rem; border: 1px solid #fff; border-right-color: #000; border-bottom-color: #000;">✕</div>
                </div>
                <div style="padding: 10px; font-size: 0.75rem; color: #000;">
                  💾 Disco local (C:)<br>
                  💿 Unidad de CD-ROM (D:)
                </div>
              </div>
              <!-- Barra de tareas retro Windows 95 -->
              <div style="position: absolute; bottom: 0; left: 0; right: 0; height: 32px; background: #c0c0c0; border-top: 2px solid #ffffff; display: flex; align-items: center; padding: 0 6px; justify-content: space-between;">
                <div style="background: #c0c0c0; border: 2px solid #ffffff; border-right-color: #000; border-bottom-color: #000; padding: 2px 8px; font-weight: bold; font-size: 0.8rem; display: flex; align-items: center; gap: 4px;">
                  <span style="color: #c00;">⊞</span> Inicio
                </div>
                <div style="border: 2px solid #808080; border-right-color: #fff; border-bottom-color: #fff; padding: 2px 6px; font-size: 0.75rem;">12:00</div>
              </div>
            </div>
          `
        }
      ];

      let currentRound = 0;
      let score = 0;
      let timeLeft = 30;
      let timerInterval = null;

      const renderRound = () => {
        if (currentRound >= rounds.length) {
          this.endGame('game-1', score, rounds.length);
          return;
        }

        const r = rounds[currentRound];
        timeLeft = 30;

        container.innerHTML = `
          <div class="mg-play-wrapper">
            <div class="mg-play-header">
              <div class="mg-title-group">
                <h2>🖥️ Completa el SO por su Imagen</h2>
                <span>Observa el entorno de escritorio y completa las letras faltantes</span>
              </div>
              <div class="mg-header-actions">
                <div class="mg-round-chip">Ronda ${currentRound + 1} / ${rounds.length}</div>
                <div class="mg-score-chip">Puntos: ${score}</div>
                <div class="mg-timer-chip" id="mg-timer-text">⏱️ 30s</div>
                <button class="mg-btn-sm mg-btn-hint" id="mg-hint-btn">🤖 Pista IA</button>
              </div>
            </div>

            <div class="mg-timer-track">
              <div class="mg-timer-fill" id="mg-timer-bar" style="width: 100%;"></div>
            </div>

            <div class="mg-game-box" id="mg-game-box">
              <div style="max-width: 600px; margin: 0 auto; width: 100%;">
                ${r.renderVisual()}

                <div style="margin-top: 1.8rem; text-align: center;">
                  <div style="font-size: 0.95rem; color: #64748b; margin-bottom: 0.8rem; font-weight: 600;">
                    NOMBRE DEL SISTEMA OPERATIVO:
                  </div>

                  <!-- Campos de entrada de letras -->
                  <div id="mg-letter-slots" style="display: flex; justify-content: center; gap: 0.45rem; flex-wrap: wrap; margin-bottom: 1.5rem;">
                    <!-- Se inyecta dinámicamente -->
                  </div>

                  <div style="display: flex; gap: 1rem; justify-content: center;">
                    <button class="mg-play-btn" id="mg-btn-submit" style="min-width: 180px;">
                      <span>Comprobar Respuesta</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        `;

        document.getElementById('mg-hint-btn')?.addEventListener('click', () => {
          this.showAIHint(`Pista sobre ${r.name}`, r.hint);
        });

        // Construir slots interactivos de letras
        const slotsContainer = document.getElementById('mg-letter-slots');
        let blankIndex = 0;
        const inputsRef = [];

        for (let i = 0; i < r.masked.length; i++) {
          const char = r.masked[i];
          if (char === ' ') {
            const space = document.createElement('div');
            space.style.width = '14px';
            slotsContainer.appendChild(space);
          } else if (char === '_') {
            const targetChar = r.blanks[blankIndex];
            const input = document.createElement('input');
            input.type = 'text';
            input.maxLength = 1;
            input.dataset.target = targetChar;
            input.style.width = '42px';
            input.style.height = '48px';
            input.style.fontSize = '1.4rem';
            input.style.fontWeight = '800';
            input.style.textAlign = 'center';
            input.style.textTransform = 'uppercase';
            input.style.border = '2px solid #0284c7';
            input.style.borderRadius = '10px';
            input.style.background = '#f0f9ff';
            input.style.color = '#0369a1';
            input.style.outline = 'none';

            input.addEventListener('input', (e) => {
              if (input.value.length === 1) {
                const next = inputsRef[inputsRef.indexOf(input) + 1];
                if (next) next.focus();
              }
            });

            input.addEventListener('keydown', (e) => {
              if (e.key === 'Backspace' && !input.value) {
                const prev = inputsRef[inputsRef.indexOf(input) - 1];
                if (prev) prev.focus();
              } else if (e.key === 'Enter') {
                checkAnswer();
              }
            });

            slotsContainer.appendChild(input);
            inputsRef.push(input);
            blankIndex++;
          } else {
            const staticChar = document.createElement('div');
            staticChar.textContent = char;
            staticChar.style.width = '42px';
            staticChar.style.height = '48px';
            staticChar.style.display = 'flex';
            staticChar.style.alignItems = 'center';
            staticChar.style.justifyContent = 'center';
            staticChar.style.fontSize = '1.4rem';
            staticChar.style.fontWeight = '800';
            staticChar.style.background = '#e2e8f0';
            staticChar.style.color = '#334155';
            staticChar.style.borderRadius = '10px';
            slotsContainer.appendChild(staticChar);
          }
        }

        if (inputsRef.length > 0) {
          setTimeout(() => inputsRef[0].focus(), 100);
        }

        const checkAnswer = () => {
          clearInterval(timerInterval);
          let allCorrect = true;
          inputsRef.forEach(inp => {
            if (inp.value.trim().toUpperCase() !== inp.dataset.target.toUpperCase()) {
              allCorrect = false;
            }
          });

          const box = document.getElementById('mg-game-box');
          if (allCorrect) {
            score++;
            audioHelper.playEffect('correct');
            if (box) box.classList.add('mg-flash-correct');
          } else {
            audioHelper.playEffect('wrong');
            if (box) box.classList.add('mg-flash-wrong');
            // Revelar respuestas correctas
            inputsRef.forEach(inp => {
              inp.value = inp.dataset.target;
              inp.style.background = '#fee2e2';
              inp.style.color = '#b91c1c';
              inp.style.borderColor = '#ef4444';
            });
          }

          setTimeout(() => {
            currentRound++;
            renderRound();
          }, 1500);
        };

        document.getElementById('mg-btn-submit')?.addEventListener('click', checkAnswer);

        // Temporizador de 30 segundos
        const timerBar = document.getElementById('mg-timer-bar');
        const timerText = document.getElementById('mg-timer-text');

        timerInterval = setInterval(() => {
          timeLeft--;
          if (timerText) timerText.textContent = `⏱️ ${timeLeft}s`;
          if (timerBar) timerBar.style.width = `${(timeLeft / 30) * 100}%`;

          if (timeLeft <= 0) {
            clearInterval(timerInterval);
            checkAnswer();
          }
        }, 1000);
        this.addTimer(timerInterval);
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
    // MINIJUEGO 5: Autocompletado Rápido de TI
    // =======================================================================
    runGame5(container) {
      const wordBank = [
        { word: 'PHISHING', masked: 'P H _ S H _ N G', clue: 'Técnica de engaño para robar credenciales y datos bancarios mediante correos falsificados.' },
        { word: 'FIREWALL', masked: 'F I R E W _ L L', clue: 'Barrera de seguridad de red que filtra y bloquea paquetes y accesos no autorizados.' },
        { word: 'MOTHERBOARD', masked: 'M O T H E R B _ A R D', clue: 'Placa de circuito impreso principal que conecta el CPU, memoria y periféricos del PC.' },
        { word: 'PROTOCOLO', masked: 'P R O T O C _ L O', clue: 'Conjunto formal de reglas que gobierna el formato y la transmisión de datos entre dispositivos.' },
        { word: 'MALWARE', masked: 'M A L W _ R E', clue: 'Término general para cualquier software hostil diseñado para dañar o infiltrar un sistema.' },
        { word: 'RANSOMWARE', masked: 'R A N S _ M W A R E', clue: 'Malware extorsivo que cifra los archivos de la víctima y exige un rescate en criptomonedas.' },
        { word: 'ENCRIPTAR', masked: 'E N C R _ P T A R', clue: 'Proceso criptográfico de transformar datos legibles en texto cifrado para proteger su confidencialidad.' },
        { word: 'SERVIDOR', masked: 'S E R V _ D O R', clue: 'Computador potente configurado para suministrar servicios, páginas web o recursos a clientes en red.' },
        { word: 'PROCESADOR', masked: 'P R O C E S _ D O R', clue: 'Circuito integrado central que realiza los cálculos aritmético-lógicos y ejecuta programas.' },
        { word: 'BANDWIDTH', masked: 'B A N D W _ D T H', clue: 'Capacidad máxima de transferencia de datos a través de una conexión de red en un periodo determinado.' },
        { word: 'ROUTER', masked: 'R O U T _ R', clue: 'Dispositivo inteligente que reenvía paquetes de datos entre redes distintas según su dirección IP.' },
        { word: 'TROYANO', masked: 'T R O Y _ N O', clue: 'Programa malicioso camuflado como una aplicación legítima y útil para engañar al usuario.' }
      ];

      // Seleccionar 8 palabras al azar
      const selectedWords = [...wordBank].sort(() => Math.random() - 0.5).slice(0, 8);
      let currentRound = 0;
      let score = 0;
      let timeLeft = 15;
      let timerInterval = null;

      const renderRound = () => {
        if (currentRound >= selectedWords.length) {
          this.endGame('game-5', score, selectedWords.length);
          return;
        }

        const item = selectedWords[currentRound];
        timeLeft = 15;

        container.innerHTML = `
          <div class="mg-play-wrapper">
            <div class="mg-play-header">
              <div class="mg-title-group">
                <h2>⌨️ Autocompletado Rápido de TI</h2>
                <span>Lee la pista conceptual y escribe la palabra técnica antes que expire el reloj</span>
              </div>
              <div class="mg-header-actions">
                <div class="mg-round-chip">Palabra ${currentRound + 1} / ${selectedWords.length}</div>
                <div class="mg-score-chip">Puntos: ${score}</div>
                <div class="mg-timer-chip" id="mg-timer-text">⏱️ 15s</div>
                <button class="mg-btn-sm mg-btn-hint" id="mg-hint-btn">🤖 Pista IA</button>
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

                <div style="font-family: monospace; font-size: 2.3rem; font-weight: 900; letter-spacing: 6px; color: #0284c7; margin-bottom: 1.5rem; text-shadow: 1px 1px 0 #bae6fd;">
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
          this.showAIHint('Pista de Definición', `La palabra comienza por "${item.word.slice(0, 2)}" y tiene ${item.word.length} letras.`);
        });

        const inputEl = document.getElementById('mg-input-word');
        setTimeout(() => inputEl?.focus(), 150);

        const checkWord = () => {
          clearInterval(timerInterval);
          const userVal = inputEl?.value.trim().toUpperCase() || '';
          const isCorrect = (userVal === item.word);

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
          }, 1500);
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
          if (timerBar) timerBar.style.width = `${(timeLeft / 15) * 100}%`;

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
    runGame6(container) {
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
            card.style.background = '#f8fafc';
            card.style.border = '2px solid #cbd5e1';
            card.style.borderRadius = '14px';
            card.style.padding = '0.9rem 1.2rem';
            card.style.display = 'flex';
            card.style.alignItems = 'center';
            card.style.justifyContent = 'space-between';
            card.style.gap = '1rem';
            card.style.boxShadow = '0 2px 6px rgba(0,0,0,0.03)';

            card.innerHTML = `
              <div style="display: flex; align-items: center; gap: 1rem;">
                <div style="background: #0284c7; color: white; width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 0.85rem;">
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
    runGame7(container) {
      const messagesPool = [
        {
          isPhishing: true,
          from: 'seguridad@banc0-nacional.com.xyz',
          subject: '⚠️ URGENTE: Su cuenta será bloqueada en 24 horas',
          body: 'Estimado cliente, hemos detectado accesos no autorizados. Haga clic en el botón inferior para verificar su identidad y evitar la suspensión irreversible de sus fondos.',
          linkText: 'Verificar cuenta ahora en banconacional-seguridad.fake.ru/login',
          realUrl: 'http://banconacional-seguridad.fake.ru/login',
          flags: ['Dominio del remitente sospechoso (banc0 con cero y TLD .xyz)', 'Sentido de urgencia amenazante artificial', 'Enlace apunta a un dominio no oficial (.fake.ru)']
        },
        {
          isPhishing: true,
          from: 'soporte@amaz0n-prime.net',
          subject: 'Su paquete no pudo ser entregado - Acción requerida',
          body: 'El transportista no encontró su domicilio. Para reprogramar la entrega de su pedido pendiente, confirme sus datos de facturación y tarjeta de crédito.',
          linkText: 'Actualizar método de pago en amazon-soporte.phish.co/verify',
          realUrl: 'http://amazon-soporte.phish.co/verify',
          flags: ['Sustitución de letra "o" por número "0" en amaz0n', 'Solicitud ilegítima de datos financieros por correo', 'URL de redirección phishing ajena a amazon.com']
        },
        {
          isPhishing: true,
          from: 'admin@tu-universidad.edu.co.ru',
          subject: 'Beca Académica 100% aprobada - Responda de inmediato',
          body: 'Felicitaciones, ha sido beneficiado con una beca de manutención estudiantil. Responda con su cédula, contraseña del campus y clave bancaria para habilitar la transferencia.',
          linkText: 'Formulario de registro bancario estudiantil',
          realUrl: 'http://hack-universidad.tk/steal',
          flags: ['Dominio falso con extensión rusa (.ru) disfrazado de universidad', 'Petición directa de contraseñas confidenciales', 'Presión de respuesta inmediata']
        },
        {
          isPhishing: true,
          from: 'servicio@netfl1x-cuenta.com',
          subject: 'Problema con su facturación mensual - Suspensión temporal',
          body: 'No pudimos procesar el cobro de su membresía premium. Su suscripción finalizará hoy a menos que actualice su número de tarjeta y código CVV.',
          linkText: 'http://netflix-pay.scam.net/update',
          realUrl: 'http://netflix-pay.scam.net/update',
          flags: ['Nombre de marca modificado (netfl1x con número uno)', 'Enlace no oficial scam.net', 'Intimidación con corte de servicio en horas']
        },
        {
          isPhishing: false,
          from: 'noreply@google.com',
          subject: 'Alerta de seguridad: Nuevo inicio de sesión en Windows',
          body: 'Se inició sesión en tu cuenta de Google desde un dispositivo con Windows en Riobamba, Ecuador. Si fuiste tú, no tienes que hacer nada. Si no fuiste tú, revisa tu actividad de seguridad.',
          linkText: 'myaccount.google.com/notifications',
          realUrl: 'https://myaccount.google.com/notifications',
          flags: ['Remitente legítimo oficial (@google.com)', 'No exige contraseñas ni datos sensibles por correo', 'Enlace directo al subdominio oficial con protocolo HTTPS']
        },
        {
          isPhishing: false,
          from: 'notificaciones@espoch.edu.ec',
          subject: 'Calificaciones del segundo parcial publicadas',
          body: 'Estimado estudiante politécnico, los reportes de calificaciones del segundo parcial han sido registrados en el Sistema Académico Oasis. Ingrese con sus credenciales habituales en la plataforma institucional.',
          linkText: 'oasis.espoch.edu.ec/login',
          realUrl: 'https://oasis.espoch.edu.ec/login',
          flags: ['Dominio oficial gubernamental/educativo (.edu.ec)', 'No incluye enlaces de terceros ni pide claves por correo', 'Mensaje de carácter estrictamente informativo']
        },
        {
          isPhishing: false,
          from: 'team@github.com',
          subject: 'Se ha fusionado tu Pull Request #142',
          body: 'Tu contribución al repositorio TI-Quest ha sido aprobada y fusionada en la rama principal por el revisor del proyecto.',
          linkText: 'github.com/espoch-ti/project/pull/142',
          realUrl: 'https://github.com/espoch-ti/project/pull/142',
          flags: ['Dominio auténtico verificado @github.com', 'Contenido coherente con la actividad técnica', 'Sin solicitudes financieras ni urgencia maliciosa']
        },
        {
          isPhishing: false,
          from: 'soporte@microsoft.com',
          subject: 'Recordatorio: Renovación de licencia Microsoft 365',
          body: 'Tu suscripción para estudiantes continuará activa el próximo mes. Puedes gestionar tus licencias educativas y almacenamiento OneDrive en tu cuenta institucional.',
          linkText: 'account.microsoft.com/services',
          realUrl: 'https://account.microsoft.com/services',
          flags: ['Dominio oficial genuino de Microsoft', 'No requiere acción urgente inmediata', 'Protocolo seguro en enlaces oficiales']
        }
      ];

      // Barajar y tomar 6
      const rounds = [...messagesPool].sort(() => Math.random() - 0.5).slice(0, 6);
      let currentRound = 0;
      let score = 0;
      let shieldHealth = 100;

      const renderRound = () => {
        if (currentRound >= rounds.length) {
          this.endGame('game-7', score, rounds.length, `Escudo de Seguridad final: ${shieldHealth}%`);
          return;
        }

        const msg = rounds[currentRound];

        container.innerHTML = `
          <div class="mg-play-wrapper">
            <div class="mg-play-header">
              <div class="mg-title-group">
                <h2>🎣 Cazador de Phishing: ¿Seguro o Trampa?</h2>
                <span>Inspecciona el remitente, enlaces y redacción para desenmascarar estafas digitales</span>
              </div>
              <div class="mg-header-actions">
                <div class="mg-round-chip">Mensaje ${currentRound + 1} / ${rounds.length}</div>
                <div class="mg-score-chip">Puntos: ${score}</div>
                <div class="mg-timer-chip" style="background: #e0f2fe; color: #0369a1;">🛡️ Escudo: ${shieldHealth}%</div>
                <button class="mg-btn-sm mg-btn-hint" id="mg-hint-btn">🤖 Pista IA</button>
              </div>
            </div>

            <div class="mg-game-box" id="mg-game-box">
              <div style="max-width: 720px; margin: 0 auto; width: 100%;">
                
                <!-- Bandeja de correo simulada -->
                <div style="background: #ffffff; border: 2px solid #e2e8f0; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.06); margin-bottom: 1.8rem;">
                  <!-- Cabecera de email -->
                  <div style="background: #f8fafc; padding: 1rem 1.4rem; border-bottom: 1px solid #e2e8f0;">
                    <div style="display: flex; gap: 0.5rem; margin-bottom: 0.4rem; font-size: 0.9rem;">
                      <span style="font-weight: 700; color: #475569;">De:</span>
                      <span style="font-family: monospace; background: #e2e8f0; padding: 1px 6px; border-radius: 4px; color: #0f172a;">${msg.from}</span>
                    </div>
                    <div style="display: flex; gap: 0.5rem; font-size: 0.95rem; font-weight: 700; color: #0f172a;">
                      <span style="color: #475569;">Asunto:</span>
                      <span>${msg.subject}</span>
                    </div>
                  </div>

                  <!-- Cuerpo del correo -->
                  <div style="padding: 1.5rem; color: #334155; font-size: 1.05rem; line-height: 1.6;">
                    <p style="margin-top: 0;">${msg.body}</p>

                    <div style="margin: 1.5rem 0; padding: 0.8rem; background: #f1f5f9; border-radius: 8px; border-left: 4px solid #0284c7;">
                      <div style="font-size: 0.78rem; text-transform: uppercase; color: #64748b; font-weight: 700; margin-bottom: 0.2rem;">
                        🔗 Enlace adjunto en el correo:
                      </div>
                      <a href="javascript:void(0)" id="mg-inspect-link" style="color: #0284c7; font-weight: 600; text-decoration: underline; word-break: break-all;">
                        ${msg.linkText}
                      </a>
                      <div id="mg-link-preview" style="font-size: 0.8rem; color: #e11d48; margin-top: 0.4rem; display: none;">
                        🔍 Destino real del enlace: <strong>${msg.realUrl}</strong>
                      </div>
                    </div>
                  </div>
                </div>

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
          this.showAIHint('Pista de Ciberseguridad', 'Fíjate con lupa en el dominio exacto del remitente (después del arroba) y si contiene números que sustituyen letras o extensiones extrañas.');
        });

        // Revelar URL real al pasar el mouse o tocar
        const inspectLink = document.getElementById('mg-inspect-link');
        const linkPreview = document.getElementById('mg-link-preview');
        if (inspectLink && linkPreview) {
          inspectLink.addEventListener('mouseenter', () => { linkPreview.style.display = 'block'; });
          inspectLink.addEventListener('mouseleave', () => { linkPreview.style.display = 'none'; });
          inspectLink.addEventListener('click', (e) => {
            e.preventDefault();
            linkPreview.style.display = (linkPreview.style.display === 'none') ? 'block' : 'none';
          });
        }

        const handleDecision = (userSaidPhishing) => {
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
            shieldHealth = Math.max(0, shieldHealth - 15);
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

          setTimeout(() => {
            currentRound++;
            renderRound();
          }, 3200);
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
    runGame10(container) {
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
                <button class="mg-btn-sm mg-btn-hint" id="mg-hint-btn">🤖 Pista IA</button>
              </div>
            </div>

            <div class="mg-game-box" id="mg-game-box">
              <div style="max-width: 620px; margin: 0 auto; width: 100%; text-align: center;">
                
                <canvas id="mg-audio-canvas" class="mg-canvas-audio" width="480" height="100"></canvas>

                <div style="margin: 1.5rem 0;">
                  <button class="mg-play-btn" id="mg-btn-playsound" style="margin: 0 auto; padding: 0.9rem 2.2rem; font-size: 1.15rem; background: linear-gradient(135deg, #0284c7 0%, #0369a1 100%);">
                    <span>🔊 Escuchar Sonido de Hardware</span>
                  </button>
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
