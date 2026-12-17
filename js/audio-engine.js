/**
 * TI Quest - Motor de Audio Procedural (Audio Engine)
 * Síntesis completa de audio mediante Web Audio API sin dependencias externas.
 * Soporta arranque de sistemas operativos retro, sonidos de hardware y efectos de juego.
 */

(function () {
  'use strict';

  // Asegurar espacio de nombres global
  window.TIQuest = window.TIQuest || {};

  const REAL_AUDIO_FILES = {
    // Sistemas Operativos (arranques reales originales)
    'win31': 'assets/audio/os/win31-orig.wav',
    'win3x': 'assets/audio/os/win31-orig.wav',
    'win95': 'assets/audio/os/win95-orig.wav',
    'winnt': 'assets/audio/os/winnt.ogg',
    'win98': 'assets/audio/os/win98.ogg',
    'win2000': 'assets/audio/os/win2000.ogg',
    'winxp': 'assets/audio/os/winxp-orig.wav',
    'winvista': 'assets/audio/os/winvista.ogg',
    'win7': 'assets/audio/os/win7.wav',
    'win7-logon': 'assets/audio/os/win7-logon.wav',
    'win8': 'assets/audio/os/win8.wav',
    'win10': 'assets/audio/windows/logon.wav',
    'win11': 'assets/audio/os/win11.mp3',
    'mac-chime': 'assets/audio/os/mac-chime.ogg',
    'macos': 'assets/audio/os/mac-chime.ogg',
    'ios': 'assets/audio/os/mac-chime.ogg',
    'ubuntu-classic': 'assets/audio/os/ubuntu-classic.ogg',
    'ubuntu': 'assets/audio/os/ubuntu.ogg',
    'linux-mint': 'assets/audio/os/linux-boot.wav',
    'linux-boot': 'assets/audio/os/linux-boot.wav',
    'linux': 'assets/audio/os/linux-boot.wav',
    'android': 'assets/audio/os/linux-notify.wav',
    'linux-notify': 'assets/audio/os/linux-notify.wav',

    // Eventos reales de Windows (assets/audio/windows/)
    'win-startup': 'assets/audio/windows/startup.wav',
    'startup': 'assets/audio/windows/startup.wav',
    'win-logon': 'assets/audio/windows/logon.wav',
    'logon': 'assets/audio/windows/logon.wav',
    'win-logoff': 'assets/audio/windows/logoff.wav',
    'logoff': 'assets/audio/windows/logoff.wav',
    'win-shutdown': 'assets/audio/windows/shutdown.wav',
    'shutdown': 'assets/audio/windows/shutdown.wav',
    'win-error': 'assets/audio/windows/error.wav',
    'error': 'assets/audio/windows/error.wav',
    'win-warning': 'assets/audio/windows/warning.wav',
    'warning': 'assets/audio/windows/warning.wav',
    'win-critical': 'assets/audio/windows/critical.wav',
    'critical': 'assets/audio/windows/critical.wav',
    'win-connect': 'assets/audio/windows/connect.wav',
    'connect': 'assets/audio/windows/connect.wav',
    'win-disconnect': 'assets/audio/windows/disconnect.wav',
    'disconnect': 'assets/audio/windows/disconnect.wav',
    'win-device-fail': 'assets/audio/windows/device-fail.wav',
    'device-fail': 'assets/audio/windows/device-fail.wav',
    'win-recycle': 'assets/audio/windows/recycle.wav',
    'recycle': 'assets/audio/windows/recycle.wav',
    'win-uac': 'assets/audio/windows/uac.wav',
    'uac': 'assets/audio/windows/uac.wav',
    'win-unlock': 'assets/audio/windows/unlock.wav',
    'unlock': 'assets/audio/windows/unlock.wav',
    'win-notify': 'assets/audio/windows/notify.wav',
    'notify': 'assets/audio/windows/notify.wav',
    'win-tada': 'assets/audio/windows/tada.wav',
    'tada': 'assets/audio/windows/tada.wav',
    'win-chimes': 'assets/audio/windows/chimes.wav',
    'chimes': 'assets/audio/windows/chimes.wav',

    // Hardware y redes reales (assets/audio/hw/)
    'dialup': 'assets/audio/hw/dialup.mp3',
    'modem': 'assets/audio/hw/dialup.mp3',
    'bios-ok': 'assets/audio/hw/bios-ok.wav',
    'cpu-beep': 'assets/audio/hw/bios-ok.wav',
    'bios-error': 'assets/audio/hw/bios-error.wav',
    'floppy': 'assets/audio/hw/floppy.wav',
    'floppy-read': 'assets/audio/hw/floppy-read.wav',
    'hdd': 'assets/audio/hw/hdd.wav',
    'harddrive': 'assets/audio/hw/hdd.wav',
    'hdd-loop': 'assets/audio/hw/hdd-loop.wav',
    'server-fans': 'assets/audio/hw/server-fans.wav',
    'server-hum': 'assets/audio/hw/server-fans.wav'
  };

  const REAL_EFFECT_FILES = {
    'hover': { url: 'assets/audio/windows/nav.wav', gain: 0.22 },
    'click': { url: 'assets/audio/windows/nav.wav', gain: 0.65 },
    'tab': { url: 'assets/audio/windows/menu.wav', gain: 0.55 },
    'select': { url: 'assets/audio/windows/menu.wav', gain: 0.68 },
    'modal-open': { url: 'assets/audio/windows/connect.wav', gain: 0.42 },
    'door': { url: 'assets/audio/windows/connect.wav', gain: 0.48 },
    'terminal': { url: 'assets/audio/windows/ding.wav', gain: 0.55 },
    'correct': { url: 'assets/audio/windows/unlock.wav', gain: 0.65 },
    'wrong': { url: 'assets/audio/windows/error.wav', gain: 0.62 },
    'fanfare': { url: 'assets/audio/windows/tada.wav', gain: 0.78 },
    'rank-up': { url: 'assets/audio/windows/chimes.wav', gain: 0.78 },
    'quest-complete': { url: 'assets/audio/windows/tada.wav', gain: 0.82 },
    'level-up': { url: 'assets/audio/windows/chimes.wav', gain: 0.78 }
  };

  class AudioEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.reverbNode = null;
      this.reverbGain = null;
      this.dryGain = null;
      this.activeSources = new Set();
      this.customBuffers = new Map();
      this.realAudioBuffers = new Map();
      this._pendingLoads = new Map();
      this.activeSampleSource = null;
      this.activeHtmlAudio = null;
      this._corePreloaded = false;
      this.volume = 0.75;
      this.isMuted = false;
      this.soundTheme = 'default';
      this.channels = {
        hover: true,
        click: true,
        rewards: true,
        retro: true
      };

      // Inicialización perezosa de AudioContext al interactuar
      this._boundUserGesture = this._initContext.bind(this);
      window.addEventListener('click', this._boundUserGesture, { once: false, passive: true });
      window.addEventListener('keydown', this._boundUserGesture, { once: false, passive: true });
      window.addEventListener('touchstart', this._boundUserGesture, { once: false, passive: true });
    }

    /**
     * Inicializa o reactiva el AudioContext tras la interacción del usuario
     */
    _initContext(createIfMissing = true) {
      if (!this.ctx) {
        if (!createIfMissing) return;
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) {
          console.warn('Web Audio API no está soportada en este navegador.');
          return;
        }
        this.ctx = new AudioCtx();

        // Nodo de Ganancia Principal
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime);
        this.masterGain.connect(this.ctx.destination);

        // Configuración de reverberación convolutiva procedural
        this._setupReverb();
      }

      if (this.ctx && !this._corePreloaded) {
        this._corePreloaded = true;
        this._preloadCoreEffects();
      }

      if (this.ctx && this.ctx.state === 'suspended' && createIfMissing) {
        this.ctx.resume().catch((err) => console.warn('Error al reanudar AudioContext:', err));
      }
    }

    _preloadCoreEffects() {
      Object.values(REAL_EFFECT_FILES).forEach((entry) => {
        if (entry?.url) this._loadAudioUrl(entry.url).catch(() => {});
      });
    }

    async _loadAudioUrl(url) {
      if (!url) return null;
      if (this.realAudioBuffers.has(url)) return this.realAudioBuffers.get(url);
      if (this._pendingLoads.has(url)) return this._pendingLoads.get(url);

      const loadPromise = (async () => {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status} loading ${url}`);
        const arrBuf = await res.arrayBuffer();
        if (!this.ctx) this._initContext(true);
        const decoded = await this.ctx.decodeAudioData(arrBuf);
        this.realAudioBuffers.set(url, decoded);
        return decoded;
      })().finally(() => {
        this._pendingLoads.delete(url);
      });

      this._pendingLoads.set(url, loadPromise);
      return loadPromise;
    }

    _stopCurrentSample() {
      if (this.activeSampleSource) {
        try { this.activeSampleSource.stop(); } catch (e) {}
        this.activeSources.delete(this.activeSampleSource);
        this.activeSampleSource = null;
      }
      if (this.activeHtmlAudio) {
        try {
          this.activeHtmlAudio.pause();
          this.activeHtmlAudio.currentTime = 0;
        } catch (e) {}
        this.activeHtmlAudio = null;
      }
    }

    /**
     * Genera una respuesta de impulso procedural para reverberación
     */
    _setupReverb() {
      if (!this.ctx) return;
      try {
        const sampleRate = this.ctx.sampleRate;
        const duration = 2.5; // 2.5 segundos de cola de reverb
        const decay = 2.0;
        const length = Math.floor(sampleRate * duration);
        const impulse = this.ctx.createBuffer(2, length, sampleRate);
        const left = impulse.getChannelData(0);
        const right = impulse.getChannelData(1);

        for (let i = 0; i < length; i++) {
          const t = i / length;
          const envelope = Math.pow(1 - t, decay);
          left[i] = (Math.random() * 2 - 1) * envelope;
          right[i] = (Math.random() * 2 - 1) * envelope;
        }

        this.reverbNode = this.ctx.createConvolver();
        this.reverbNode.buffer = impulse;

        this.reverbGain = this.ctx.createGain();
        this.reverbGain.gain.setValueAtTime(0.35, this.ctx.currentTime);

        this.dryGain = this.ctx.createGain();
        this.dryGain.gain.setValueAtTime(0.8, this.ctx.currentTime);

        this.reverbNode.connect(this.reverbGain);
        this.reverbGain.connect(this.masterGain);
        this.dryGain.connect(this.masterGain);
      } catch (e) {
        console.warn('Error configurando reverb procedural:', e);
      }
    }

    /**
     * Crea y aplica una envolvente ADSR a un parámetro de audio
     */
    createEnvelope(ctx, param, attack, decay, sustain, release, peak = 1.0, sustainLevel = 0.7, startTime = null) {
      const now = startTime !== null ? startTime : ctx.currentTime;
      const t0 = Math.max(now, 0.0001);
      const t1 = t0 + Math.max(attack, 0.001);
      const t2 = t1 + Math.max(decay, 0.001);
      const t3 = t2 + Math.max(sustain, 0.001);
      const t4 = t3 + Math.max(release, 0.001);

      param.cancelScheduledValues(t0);
      param.setValueAtTime(0.0001, t0);
      param.linearRampToValueAtTime(Math.max(peak, 0.0001), t1);
      param.exponentialRampToValueAtTime(Math.max(sustainLevel * peak, 0.0001), t2);
      param.setValueAtTime(Math.max(sustainLevel * peak, 0.0001), t3);
      param.exponentialRampToValueAtTime(0.0001, t4);
      param.setValueAtTime(0, t4 + 0.01);

      return t4 + 0.02; // Tiempo estimado de finalización
    }

    /**
     * Registra un nodo reproducible para permitir detención global
     */
    _registerActive(node) {
      this.activeSources.add(node);
      const cleanup = () => {
        this.activeSources.delete(node);
      };
      if (node.onended !== undefined) {
        const prev = node.onended;
        node.onended = (ev) => {
          if (typeof prev === 'function') prev(ev);
          cleanup();
        };
      }
    }

    /**
     * Define el volumen principal (0.0 a 1.0)
     */
    setVolume(volume) {
      this.volume = Math.max(0, Math.min(1, Number(volume)));
      if (this.masterGain && this.ctx) {
        const target = this.isMuted ? 0 : this.volume;
        this.masterGain.gain.setValueAtTime(target, this.ctx.currentTime);
      }
    }

    setMuted(muted) {
      this.isMuted = Boolean(muted);
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime);
      }
      if (this.isMuted) {
        this.stop();
      }
    }

    getMuted() {
      return this.isMuted;
    }

    setSoundChannels(partial) {
      if (!partial || typeof partial !== 'object') return;
      this.channels = { ...this.channels, ...partial };
    }

    getSoundChannels() {
      return { ...this.channels };
    }

    setThemeSoundMode(themeId) {
      this.soundTheme = themeId === 'frutiger' ? 'frutiger' : 'default';
    }

    playThemeWelcome(themeId) {
      if (this.isMuted) return;
      if (themeId === 'frutiger') {
        this._initContext(true);
        if (this.channels.retro !== false) {
          this.play('winxp');
        } else {
          this._playFrutigerEffect('rank-up');
        }
      }
    }

    /**
     * Detiene todas las fuentes de audio activas
     */
    stop() {
      this._stopCurrentSample();
      this.activeSources.forEach((source) => {
        try {
          if (typeof source.stop === 'function') {
            source.stop();
          } else if (typeof source.disconnect === 'function') {
            source.disconnect();
          }
        } catch (e) {
          // Ignorar nodos ya detenidos
        }
      });
      this.activeSources.clear();
    }

    /**
     * Carga un sonido personalizado externo (.mp3, .wav) decodificando su ArrayBuffer
     */
    async loadCustomSound(soundId, arrayBuffer) {
      this._initContext();
      if (!this.ctx) {
        throw new Error('AudioContext no inicializado');
      }
      try {
        const audioBuffer = await this.ctx.decodeAudioData(arrayBuffer);
        this.customBuffers.set(soundId, audioBuffer);
        return true;
      } catch (err) {
        console.error(`Error al decodificar audio personalizado para ${soundId}:`, err);
        throw err;
      }
    }

    /**
     * Reproduce un sonido real (OS, Windows, Linux, macOS, Hardware) con respaldo sintético si falla
     */
    play(soundId) {
      if (this.isMuted) return;
      this._initContext(true);
      if (!this.ctx) return;

      // 1. Revisar si es un sonido cargado en customBuffers
      if (this.customBuffers.has(soundId)) {
        if (this.channels.retro !== false) {
          this._stopCurrentSample();
          this.activeSampleSource = this._playBuffer(this.customBuffers.get(soundId), 1.0);
        }
        return;
      }

      // 2. Priorizar archivos de audio reales auténticos
      const realUrl = REAL_AUDIO_FILES[soundId];
      if (realUrl) {
        if (this.channels.retro === false) return;
        this._stopCurrentSample();
        const cached = this.realAudioBuffers.get(realUrl);
        if (cached) {
          this.activeSampleSource = this._playBuffer(cached, 0.92);
          return;
        }
        this._loadAudioUrl(realUrl)
          .then((buf) => {
            if (!this.isMuted && this.channels.retro !== false && buf) {
              this._stopCurrentSample();
              this.activeSampleSource = this._playBuffer(buf, 0.92);
            }
          })
          .catch(() => {
            try {
              const a = new Audio(realUrl);
              a.volume = this.isMuted ? 0 : Math.min(1, this.volume);
              this.activeHtmlAudio = a;
              a.play().catch(() => this._playSynthFallback(soundId));
            } catch (e) {
              this._playSynthFallback(soundId);
            }
          });
        return;
      }

      // 3. Ejecutar sonido sintético si no tiene archivo real mapeado o probar como efecto
      if (!this._playSynthFallback(soundId)) {
        this.playEffect(soundId);
      }
    }

    _playSynthFallback(soundId) {
      const sounds = {
        'win95': () => this._playWin95(),
        'win98': () => this._playWin98(),
        'winxp': () => this._playWinXP(),
        'winvista': () => this._playWinVista(),
        'win10': () => this._playWin10(),
        'mac-chime': () => this._playMacChime(),
        'dialup': () => this._playDialup(),
        'bios-ok': () => this._playBiosOk(),
        'bios-error': () => this._playBiosError(),
        'floppy': () => this._playFloppy(),
        'server-fans': () => this._playServerFans(),
        'hdd': () => this._playHdd()
      };
      if (sounds[soundId]) {
        if (this.channels.retro === false) return true;
        sounds[soundId]();
        return true;
      }
      return false;
    }

    /**
     * Reproduce efectos de interfaz y gamificación (priorizando WAV reales en caché)
     */
    playEffect(effectId) {
      if (this.isMuted) return;
      // Para hover no forzamos crear/reanudar AudioContext antes del primer gesto del usuario
      const isHover = effectId === 'hover';
      if (isHover && (!this.ctx || this.ctx.state !== 'running')) return;
      this._initContext(!isHover);
      if (!this.ctx || this.ctx.state !== 'running') return;

      const channelMap = {
        'hover': 'hover',
        'click': 'click',
        'tab': 'click',
        'select': 'click',
        'modal-open': 'click',
        'footstep': 'click',
        'jump': 'click',
        'door': 'retro',
        'terminal': 'retro',
        'correct': 'rewards',
        'wrong': 'rewards',
        'fanfare': 'rewards',
        'rank-up': 'rewards',
        'quest-complete': 'rewards',
        'level-up': 'rewards'
      };
      const ch = channelMap[effectId];
      if (ch && this.channels[ch] === false) return;

      if (this.soundTheme === 'frutiger' && this._playFrutigerEffect(effectId)) {
        return;
      }

      const realFx = REAL_EFFECT_FILES[effectId];
      if (realFx) {
        const cached = this.realAudioBuffers.get(realFx.url);
        if (cached) {
          this._playBuffer(cached, realFx.gain || 0.7);
          return;
        }
        this._loadAudioUrl(realFx.url).catch(() => {});
      }

      const effects = {
        'hover': () => this._playHoverEffect(),
        'click': () => this._playClickEffect(),
        'tab': () => this._playTabEffect(),
        'select': () => this._playSelectEffect(),
        'modal-open': () => this._playModalOpenEffect(),
        'footstep': () => this._playFootstepEffect(),
        'jump': () => this._playJumpEffect(),
        'door': () => this._playDoorEffect(),
        'terminal': () => this._playTerminalEffect(),
        'correct': () => this._playCorrectEffect(),
        'wrong': () => this._playWrongEffect(),
        'fanfare': () => this._playFanfareEffect(),
        'rank-up': () => this._playRankUpEffect(),
        'quest-complete': () => this._playQuestCompleteEffect(),
        'level-up': () => this._playLevelUpEffect()
      };

      if (effects[effectId]) {
        effects[effectId]();
      } else {
        console.warn(`Efecto desconocido: ${effectId}`);
      }
    }

    /**
     * Efectos cristalinos estilo Frutiger Aero / Windows XP (gotas de agua, cristal y acordes suaves)
     */
    _playFrutigerEffect(effectId) {
      const ctx = this.ctx;
      if (!ctx) return false;
      const t0 = ctx.currentTime;

      const playTone = (fStart, fEnd, delay, dur, gainPeak = 0.12, type = 'sine', useReverb = false) => {
        const start = t0 + delay;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(fStart, start);
        if (fEnd && fEnd !== fStart) {
          osc.frequency.exponentialRampToValueAtTime(fEnd, start + dur);
        }
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(gainPeak, start + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
        osc.connect(gain);
        if (useReverb && this.reverbNode) {
          gain.connect(this.dryGain || this.masterGain);
          gain.connect(this.reverbNode);
        } else {
          gain.connect(this.masterGain);
        }
        this._registerActive(osc);
        osc.start(start);
        osc.stop(start + dur + 0.03);
      };

      switch (effectId) {
        case 'hover':
          // Gota cristalina ascendente muy sutil
          playTone(980, 1480, 0, 0.055, 0.038, 'sine');
          return true;
        case 'click':
        case 'select':
          // Burbuja Aqua + destello cristal
          playTone(620, 1140, 0, 0.065, 0.11, 'sine', true);
          playTone(1320, 1760, 0.015, 0.06, 0.055, 'triangle');
          return true;
        case 'tab':
          playTone(784, 1174, 0, 0.08, 0.085, 'sine', true);
          return true;
        case 'modal-open':
          // Acorde cristalino Aero (F5 - A5 - C6 - E6)
          [698.46, 880.0, 1046.5, 1318.5].forEach((freq, i) => {
            playTone(freq, freq * 1.005, i * 0.04, 0.36, 0.08, 'sine', true);
          });
          return true;
        case 'correct':
          // Campana Aqua XP ascendente
          [587.33, 739.99, 880.0, 1174.66].forEach((freq, i) => {
            playTone(freq, freq, i * 0.065, 0.32, 0.11, 'sine', true);
          });
          return true;
        case 'wrong':
          // Notificación doble suave tipo XP
          playTone(392, 330, 0, 0.14, 0.11, 'triangle');
          playTone(311, 246.94, 0.12, 0.22, 0.11, 'triangle');
          return true;
        case 'fanfare':
        case 'rank-up':
        case 'quest-complete':
        case 'level-up':
          [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((freq, i) => {
            playTone(freq, freq, i * 0.08, 0.52, 0.12, 'sine', true);
          });
          return true;
        default:
          return false;
      }
    }

    /**
     * Reproductor de buffers de audio decodificados
     */
    _playBuffer(buffer, gainScale = 1.0) {
      const source = this.ctx.createBufferSource();
      source.buffer = buffer;
      if (gainScale !== 1.0) {
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(gainScale, this.ctx.currentTime);
        source.connect(g);
        g.connect(this.masterGain);
      } else {
        source.connect(this.masterGain);
      }
      this._registerActive(source);
      source.start();
      return source;
    }

    /* =========================================================================
       SÍNTESIS DE SONIDOS DE ARRANQUE Y HARDWARE
       ========================================================================= */

    /**
     * 1. Windows 95 - Brian Eno's ethereal ambient pad chord
     * Acorde suspendido en Si mayor con osciladores desafinados, ataque suave (2s) y larga caída.
     */
    _playWin95() {
      const ctx = this.ctx;
      const t0 = ctx.currentTime;
      const freqs = [
        123.47, // B2 (Bajo)
        185.00, // F#3
        246.94, // B3
        311.13, // D#4
        369.99, // F#4
        466.16, // A#4
        622.25  // D#5 (Campanilleo alto)
      ];

      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const detune = (idx % 2 === 0 ? 1 : -1) * (idx * 3.5);
        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, t0);
        osc.detune.setValueAtTime(detune, t0);

        const gain = ctx.createGain();
        const baseVol = 0.13 - (idx * 0.012);
        this.createEnvelope(ctx, gain.gain, 1.8 + idx * 0.1, 1.0, 1.2, 2.8, baseVol, 0.75, t0);

        // Envío a reverb y a mezcla seca
        osc.connect(gain);
        if (this.reverbNode) gain.connect(this.reverbNode);
        gain.connect(this.dryGain || this.masterGain);

        this._registerActive(osc);
        osc.start(t0);
        osc.stop(t0 + 6.8);
      });
    }

    /**
     * 2. Windows 98 - Bright ascending arpeggio
     * Notas C5 -> E5 -> G5 -> C6 con brillo de onda triangular/cuadrada filtrada.
     */
    _playWin98() {
      const ctx = this.ctx;
      const t0 = ctx.currentTime;
      const notes = [
        { f: 523.25, time: 0.0, dur: 0.4 }, // C5
        { f: 659.25, time: 0.12, dur: 0.4 }, // E5
        { f: 783.99, time: 0.24, dur: 0.5 }, // G5
        { f: 1046.50, time: 0.38, dur: 1.6 } // C6
      ];

      notes.forEach((note) => {
        const startTime = t0 + note.time;
        // Mezcla triángulo + onda cuadrada filtrada para brillo
        const oscTri = ctx.createOscillator();
        const oscSqr = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        oscTri.type = 'triangle';
        oscTri.frequency.setValueAtTime(note.f, startTime);

        oscSqr.type = 'square';
        oscSqr.frequency.setValueAtTime(note.f, startTime);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(2800, startTime);
        filter.frequency.exponentialRampToValueAtTime(1400, startTime + note.dur);

        this.createEnvelope(ctx, gain.gain, 0.015, 0.12, note.dur * 0.5, 0.4, 0.22, 0.5, startTime);

        oscTri.connect(filter);
        oscSqr.connect(filter);
        filter.connect(gain);

        gain.connect(this.dryGain || this.masterGain);
        if (this.reverbNode) gain.connect(this.reverbNode);

        this._registerActive(oscTri);
        this._registerActive(oscSqr);

        oscTri.start(startTime);
        oscSqr.start(startTime);
        oscTri.stop(startTime + note.dur + 0.5);
        oscSqr.stop(startTime + note.dur + 0.5);
      });
    }

    /**
     * 3. Windows XP - Iconic startup melody
     * Melodía clásica de 4 compases: D5 -> A5 -> pausa -> D6-A5-F#5 con calidez.
     */
    _playWinXP() {
      const ctx = this.ctx;
      const t0 = ctx.currentTime;

      const melody = [
        { f: 587.33, start: 0.0, dur: 0.32, vol: 0.25 },  // D5
        { f: 880.00, start: 0.33, dur: 0.45, vol: 0.25 }, // A5
        // Breve respiro
        { f: 1174.66, start: 0.95, dur: 0.9, vol: 0.26 }, // D6
        { f: 880.00, start: 1.05, dur: 1.4, vol: 0.22 },  // A5
        { f: 739.99, start: 1.15, dur: 1.6, vol: 0.18 },  // F#5
        { f: 293.66, start: 0.95, dur: 1.8, vol: 0.20 }   // D4 (bajo cálido)
      ];

      melody.forEach((note) => {
        const time = t0 + note.start;
        const osc = ctx.createOscillator();
        const oscWarm = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(note.f, time);

        oscWarm.type = 'triangle';
        oscWarm.frequency.setValueAtTime(note.f, time);

        // Sutil vibrato
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.frequency.setValueAtTime(5.2, time);
        lfoGain.gain.setValueAtTime(3.5, time);
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);
        lfoGain.connect(oscWarm.frequency);
        lfo.start(time);
        lfo.stop(time + note.dur + 0.5);

        this.createEnvelope(ctx, gain.gain, 0.04, 0.15, note.dur * 0.4, 0.6, note.vol, 0.65, time);

        osc.connect(gain);
        oscWarm.connect(gain);
        gain.connect(this.dryGain || this.masterGain);
        if (this.reverbNode) gain.connect(this.reverbNode);

        this._registerActive(osc);
        this._registerActive(oscWarm);
        osc.start(time);
        oscWarm.start(time);
        osc.stop(time + note.dur + 0.8);
        oscWarm.stop(time + note.dur + 0.8);
      });
    }

    /**
     * 4. Windows Vista / 7 - Crystalline orchestral chord
     * Acorde de Mi bemol mayor con capas armónicas relucientes y apertura orquestal.
     */
    _playWinVista() {
      const ctx = this.ctx;
      const t0 = ctx.currentTime;
      const chord = [
        { f: 155.56, type: 'sine', vol: 0.22 },     // Eb3
        { f: 233.08, type: 'sine', vol: 0.20 },     // Bb3
        { f: 311.13, type: 'triangle', vol: 0.18 }, // Eb4
        { f: 392.00, type: 'sine', vol: 0.16 },     // G4
        { f: 466.16, type: 'triangle', vol: 0.15 }, // Bb4
        { f: 622.25, type: 'sine', vol: 0.14 },     // Eb5
        { f: 1244.51, type: 'sine', vol: 0.08 },    // Eb6 (armónico cristalino)
        { f: 1567.98, type: 'sine', vol: 0.06 }     // G6 (destello superior)
      ];

      chord.forEach((item, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = item.type;
        osc.frequency.setValueAtTime(item.f, t0);

        // Ligera modulación coral
        const detuneAmt = (idx - 3) * 3;
        osc.detune.setValueAtTime(detuneAmt, t0);

        this.createEnvelope(ctx, gain.gain, 0.4 + idx * 0.08, 0.8, 1.4, 2.2, item.vol, 0.7, t0);

        osc.connect(gain);
        gain.connect(this.dryGain || this.masterGain);
        if (this.reverbNode) gain.connect(this.reverbNode);

        this._registerActive(osc);
        osc.start(t0);
        osc.stop(t0 + 4.8);
      });
    }

    /**
     * 5. Windows 10/11 - Modern minimal clean chord
     * Acorde limpio en Re mayor, transitorio breve y elegante.
     */
    _playWin10() {
      const ctx = this.ctx;
      const t0 = ctx.currentTime;
      const notes = [
        { f: 293.66, delay: 0.0, vol: 0.18 },  // D4
        { f: 440.00, delay: 0.04, vol: 0.16 }, // A4
        { f: 587.33, delay: 0.08, vol: 0.16 }, // D5
        { f: 739.99, delay: 0.12, vol: 0.15 }  // F#5
      ];

      notes.forEach((n) => {
        const time = t0 + n.delay;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(n.f, time);

        this.createEnvelope(ctx, gain.gain, 0.02, 0.35, 0.4, 0.9, n.vol, 0.45, time);

        osc.connect(gain);
        gain.connect(this.dryGain || this.masterGain);
        if (this.reverbNode) gain.connect(this.reverbNode);

        this._registerActive(osc);
        osc.start(time);
        osc.stop(time + 1.8);
      });
    }

    /**
     * 6. Mac Startup Chime - Iconic F# Major "Bong"
     * Acorde pleno F#3 - A#3 - C#4 - F#4 con resonancia armónica profunda.
     */
    _playMacChime() {
      const ctx = this.ctx;
      const t0 = ctx.currentTime;
      const chord = [
        { f: 185.00, vol: 0.35 }, // F#3 fundamental
        { f: 233.08, vol: 0.30 }, // A#3
        { f: 277.18, vol: 0.28 }, // C#4
        { f: 369.99, vol: 0.25 }, // F#4
        { f: 554.37, vol: 0.15 }, // C#5
        { f: 739.99, vol: 0.10 }  // F#5 armónico
      ];

      chord.forEach((item) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(item.f, t0);

        // Ataque percusivo redondo e inconfundible con caída suave de 3 segundos
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(item.vol, t0 + 0.015);
        gain.gain.exponentialRampToValueAtTime(item.vol * 0.4, t0 + 0.6);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 3.2);

        osc.connect(gain);
        gain.connect(this.dryGain || this.masterGain);
        if (this.reverbNode) gain.connect(this.reverbNode);

        this._registerActive(osc);
        osc.start(t0);
        osc.stop(t0 + 3.3);
      });
    }

    /**
     * 7. 56k Modem Dial-up - Secuencia completa de ~8 segundos
     * DTMF tones -> Tono de llamada (2 rings) -> Chirridos y negociación V.90 -> Portadora estable.
     */
    _playDialup() {
      const ctx = this.ctx;
      const t0 = ctx.currentTime;

      // Pares de frecuencias DTMF estándar
      const dtmfMap = {
        '5': [770, 1336],
        '0': [941, 1336],
        '1': [697, 1209],
        '9': [852, 1477]
      };
      const dialSequence = ['5', '5', '5', '0', '1', '9', '9'];

      // A) Marcación telefónica DTMF (0s a 1.2s)
      let dtmfTime = t0 + 0.1;
      dialSequence.forEach((digit) => {
        const freqs = dtmfMap[digit] || [697, 1209];
        freqs.forEach((f) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, dtmfTime);
          gain.gain.setValueAtTime(0.08, dtmfTime);
          gain.gain.setValueAtTime(0.0001, dtmfTime + 0.08);

          osc.connect(gain);
          gain.connect(this.masterGain);
          this._registerActive(osc);
          osc.start(dtmfTime);
          osc.stop(dtmfTime + 0.085);
        });
        dtmfTime += 0.14;
      });

      // B) Timbrado de teléfono clásico (1.4s a 3.4s) - 2 timbres
      const rings = [1.4, 2.4];
      rings.forEach((ringStart) => {
        const ringTime = t0 + ringStart;
        [440, 480].forEach((freq) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, ringTime);

          gain.gain.setValueAtTime(0.0001, ringTime);
          gain.gain.linearRampToValueAtTime(0.07, ringTime + 0.05);
          gain.gain.setValueAtTime(0.07, ringTime + 0.65);
          gain.gain.exponentialRampToValueAtTime(0.0001, ringTime + 0.7);

          osc.connect(gain);
          gain.connect(this.masterGain);
          this._registerActive(osc);
          osc.start(ringTime);
          osc.stop(ringTime + 0.72);
        });
      });

      // C) Negociación y chirridos del módem (3.5s a 6.8s)
      const handshakeStart = t0 + 3.5;
      const handshakeDur = 3.3;

      // Ruido blanco filtrado con barrido agresivo de frecuencias
      const bufferSize = Math.floor(ctx.sampleRate * handshakeDur);
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.9;
      }
      const noiseNode = ctx.createBufferSource();
      noiseNode.buffer = noiseBuffer;

      const bandpass = ctx.createBiquadFilter();
      bandpass.type = 'bandpass';
      bandpass.Q.setValueAtTime(8, handshakeStart);
      bandpass.frequency.setValueAtTime(900, handshakeStart);
      bandpass.frequency.exponentialRampToValueAtTime(3200, handshakeStart + 1.2);
      bandpass.frequency.exponentialRampToValueAtTime(1400, handshakeStart + 2.4);
      bandpass.frequency.linearRampToValueAtTime(2100, handshakeStart + handshakeDur);

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.0001, handshakeStart);
      noiseGain.gain.linearRampToValueAtTime(0.2, handshakeStart + 0.1);
      noiseGain.gain.setValueAtTime(0.2, handshakeStart + handshakeDur - 0.3);
      noiseGain.gain.exponentialRampToValueAtTime(0.0001, handshakeStart + handshakeDur);

      noiseNode.connect(bandpass);
      bandpass.connect(noiseGain);
      noiseGain.connect(this.masterGain);

      this._registerActive(noiseNode);
      noiseNode.start(handshakeStart);
      noiseNode.stop(handshakeStart + handshakeDur);

      // Osciladores de chirrido / modulación de frecuencias
      const screech = ctx.createOscillator();
      const screechGain = ctx.createGain();
      screech.type = 'sawtooth';
      screech.frequency.setValueAtTime(1600, handshakeStart);
      screech.frequency.linearRampToValueAtTime(2400, handshakeStart + 0.8);
      screech.frequency.setValueAtTime(1200, handshakeStart + 1.2);
      screech.frequency.linearRampToValueAtTime(1800, handshakeStart + 2.2);

      screechGain.gain.setValueAtTime(0.0001, handshakeStart);
      screechGain.gain.linearRampToValueAtTime(0.12, handshakeStart + 0.1);
      screechGain.gain.exponentialRampToValueAtTime(0.0001, handshakeStart + 2.8);

      screech.connect(screechGain);
      screechGain.connect(this.masterGain);
      this._registerActive(screech);
      screech.start(handshakeStart);
      screech.stop(handshakeStart + 3.0);

      // D) Portadora estabilizada final (6.8s a 8.0s)
      const carrierStart = t0 + 6.8;
      const carrierOsc = ctx.createOscillator();
      const carrierGain = ctx.createGain();
      carrierOsc.type = 'sine';
      carrierOsc.frequency.setValueAtTime(1800, carrierStart);

      carrierGain.gain.setValueAtTime(0.08, carrierStart);
      carrierGain.gain.exponentialRampToValueAtTime(0.0001, carrierStart + 1.2);

      carrierOsc.connect(carrierGain);
      carrierGain.connect(this.masterGain);
      this._registerActive(carrierOsc);
      carrierOsc.start(carrierStart);
      carrierOsc.stop(carrierStart + 1.25);
    }

    /**
     * 8. BIOS POST Beep OK - Pitido corto de inicio exitoso (1000Hz, ~200ms)
     */
    _playBiosOk() {
      const ctx = this.ctx;
      const t0 = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = 'square';
      osc.frequency.setValueAtTime(1000, t0);

      // Suavizar ligeramente las esquinas de la onda cuadrada
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(3500, t0);

      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(0.25, t0 + 0.005);
      gain.gain.setValueAtTime(0.25, t0 + 0.18);
      gain.gain.linearRampToValueAtTime(0.0001, t0 + 0.20);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      this._registerActive(osc);
      osc.start(t0);
      osc.stop(t0 + 0.21);
    }

    /**
     * 9. BIOS POST Error - 3 pitidos cortos (800Hz, error RAM)
     */
    _playBiosError() {
      const ctx = this.ctx;
      const t0 = ctx.currentTime;
      const beeps = [0, 0.35, 0.70];

      beeps.forEach((startOffset) => {
        const time = t0 + startOffset;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();

        osc.type = 'square';
        osc.frequency.setValueAtTime(800, time);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(3000, time);

        gain.gain.setValueAtTime(0.0001, time);
        gain.gain.linearRampToValueAtTime(0.28, time + 0.005);
        gain.gain.setValueAtTime(0.28, time + 0.15);
        gain.gain.linearRampToValueAtTime(0.0001, time + 0.16);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);

        this._registerActive(osc);
        osc.start(time);
        osc.stop(time + 0.18);
      });
    }

    /**
     * 10. Floppy Disk Drive - Ráfagas mecánicas paso a paso (~2 segundos)
     */
    _playFloppy() {
      const ctx = this.ctx;
      const t0 = ctx.currentTime;
      const steps = 6;

      for (let s = 0; s < steps; s++) {
        const stepTime = t0 + s * 0.32 + (Math.random() * 0.03);

        // Impulso mecánico (click/step)
        const dur = 0.08;
        const bufferSize = Math.floor(ctx.sampleRate * dur);
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1);
        }

        const noise = ctx.createBufferSource();
        noise.buffer = noiseBuffer;

        const bandpass = ctx.createBiquadFilter();
        bandpass.type = 'bandpass';
        bandpass.frequency.setValueAtTime(1200 + (s % 2 === 0 ? 300 : -200), stepTime);
        bandpass.Q.setValueAtTime(5, stepTime);

        // Golpe motor de pasos (sub-grave)
        const motorOsc = ctx.createOscillator();
        motorOsc.type = 'triangle';
        motorOsc.frequency.setValueAtTime(140, stepTime);
        motorOsc.frequency.exponentialRampToValueAtTime(40, stepTime + dur);

        const motorGain = ctx.createGain();
        motorGain.gain.setValueAtTime(0.18, stepTime);
        motorGain.gain.exponentialRampToValueAtTime(0.001, stepTime + dur);

        const noiseGain = ctx.createGain();
        noiseGain.gain.setValueAtTime(0.22, stepTime);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, stepTime + dur);

        noise.connect(bandpass);
        bandpass.connect(noiseGain);
        noiseGain.connect(this.masterGain);

        motorOsc.connect(motorGain);
        motorGain.connect(this.masterGain);

        this._registerActive(noise);
        this._registerActive(motorOsc);

        noise.start(stepTime);
        motorOsc.start(stepTime);
        noise.stop(stepTime + dur + 0.02);
        motorOsc.stop(stepTime + dur + 0.02);
      }
    }

    /**
     * 11. Server Rack Fans - Whirring de alta frecuencia y flujo de aire constante (~3 segundos)
     */
    _playServerFans() {
      const ctx = this.ctx;
      const t0 = ctx.currentTime;
      const duration = 3.2;

      // Generar ruido blanco continuo
      const bufferSize = Math.floor(ctx.sampleRate * duration);
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;

      // Filtro pasa-altos resonante para el silbido agudo del ventilador 1U
      const highpass = ctx.createBiquadFilter();
      highpass.type = 'highpass';
      highpass.frequency.setValueAtTime(1400, t0);
      highpass.Q.setValueAtTime(2.5, t0);

      // Zumbido grave del motor eléctrico (120Hz + armónico 240Hz)
      const drone = ctx.createOscillator();
      drone.type = 'sawtooth';
      drone.frequency.setValueAtTime(120, t0);

      const droneFilter = ctx.createBiquadFilter();
      droneFilter.type = 'lowpass';
      droneFilter.frequency.setValueAtTime(320, t0);

      const noiseGain = ctx.createGain();
      const droneGain = ctx.createGain();

      this.createEnvelope(ctx, noiseGain.gain, 0.4, 0.2, 1.8, 0.8, 0.18, 0.85, t0);
      this.createEnvelope(ctx, droneGain.gain, 0.5, 0.2, 1.8, 0.7, 0.08, 0.8, t0);

      noise.connect(highpass);
      highpass.connect(noiseGain);
      noiseGain.connect(this.masterGain);

      drone.connect(droneFilter);
      droneFilter.connect(droneGain);
      droneGain.connect(this.masterGain);

      this._registerActive(noise);
      this._registerActive(drone);

      noise.start(t0);
      drone.start(t0);
      noise.stop(t0 + duration);
      drone.stop(t0 + duration);
    }

    /**
     * 12. HDD Seeking - Clics rápidos irregulares y zumbido de plato magnético (~2 segundos)
     */
    _playHdd() {
      const ctx = this.ctx;
      const t0 = ctx.currentTime;
      const duration = 2.2;

      // Zumbido sutil del eje (spindle motor ~90Hz)
      const spindle = ctx.createOscillator();
      const spindleGain = ctx.createGain();
      spindle.type = 'sine';
      spindle.frequency.setValueAtTime(90, t0);
      this.createEnvelope(ctx, spindleGain.gain, 0.1, 0.1, duration - 0.5, 0.3, 0.09, 0.7, t0);
      spindle.connect(spindleGain);
      spindleGain.connect(this.masterGain);
      this._registerActive(spindle);
      spindle.start(t0);
      spindle.stop(t0 + duration);

      // Clics mecánicos irregulares del cabezal actuador
      const numClicks = 28;
      for (let i = 0; i < numClicks; i++) {
        const clickTime = t0 + Math.random() * (duration - 0.2);
        const clickDur = 0.012;

        const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * clickDur), ctx.sampleRate);
        const bData = buffer.getChannelData(0);
        for (let j = 0; j < bData.length; j++) {
          bData[j] = Math.random() * 2 - 1;
        }

        const clickSource = ctx.createBufferSource();
        clickSource.buffer = buffer;

        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(2400 + Math.random() * 1200, clickTime);
        bp.Q.setValueAtTime(4.0, clickTime);

        const clickGain = ctx.createGain();
        clickGain.gain.setValueAtTime(0.14, clickTime);
        clickGain.gain.exponentialRampToValueAtTime(0.001, clickTime + clickDur);

        clickSource.connect(bp);
        bp.connect(clickGain);
        clickGain.connect(this.masterGain);

        this._registerActive(clickSource);
        clickSource.start(clickTime);
        clickSource.stop(clickTime + clickDur + 0.01);
      }
    }

    /* =========================================================================
       EFECTOS DE INTERFAZ Y GAMIFICACIÓN (playEffect)
       ========================================================================= */

    /**
     * Hover suave - Destello cristalino muy sutil al pasar el cursor (40ms)
     */
    _playHoverEffect() {
      const ctx = this.ctx;
      const t0 = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(987.77, t0); // B5 suave
      osc.frequency.exponentialRampToValueAtTime(1318.51, t0 + 0.036); // E6

      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(0.048, t0 + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.042);

      osc.connect(gain);
      gain.connect(this.masterGain);

      this._registerActive(osc);
      osc.start(t0);
      osc.stop(t0 + 0.045);
    }

    /**
     * Cambio de pestaña suave (60ms)
     */
    _playTabEffect() {
      const ctx = this.ctx;
      const t0 = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, t0); // C5
      osc.frequency.exponentialRampToValueAtTime(659.25, t0 + 0.055); // E5

      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(0.08, t0 + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.065);

      osc.connect(gain);
      gain.connect(this.masterGain);

      this._registerActive(osc);
      osc.start(t0);
      osc.stop(t0 + 0.07);
    }

    /**
     * Selección agradable (avatar, marco, tema)
     */
    _playSelectEffect() {
      const ctx = this.ctx;
      const t0 = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(659.25, t0); // E5
      osc.frequency.exponentialRampToValueAtTime(880.0, t0 + 0.075); // A5

      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(0.11, t0 + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.09);

      osc.connect(gain);
      gain.connect(this.masterGain);

      this._registerActive(osc);
      osc.start(t0);
      osc.stop(t0 + 0.095);
    }

    /**
     * Apertura suave de modal
     */
    _playModalOpenEffect() {
      const ctx = this.ctx;
      const t0 = ctx.currentTime;
      [523.25, 659.25].forEach((freq, idx) => {
        const time = t0 + idx * 0.04;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, time);
        gain.gain.setValueAtTime(0.0001, time);
        gain.gain.linearRampToValueAtTime(0.08, time + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.11);
        osc.connect(gain);
        gain.connect(this.masterGain);
        this._registerActive(osc);
        osc.start(time);
        osc.stop(time + 0.12);
      });
    }

    /**
     * UI Click - Chasquido limpio y breve (50ms)
     */
    _playClickEffect() {
      const ctx = this.ctx;
      const t0 = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(900, t0);
      osc.frequency.exponentialRampToValueAtTime(220, t0 + 0.045);

      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(0.18, t0 + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.048);

      osc.connect(gain);
      gain.connect(this.masterGain);

      this._registerActive(osc);
      osc.start(t0);
      osc.stop(t0 + 0.05);
    }

    /**
     * Correct Answer - Campanilleo ascendente alegre (C5 -> E5, 300ms)
     */
    _playCorrectEffect() {
      const ctx = this.ctx;
      const t0 = ctx.currentTime;
      const notes = [
        { f: 523.25, time: 0.0, dur: 0.15 }, // C5
        { f: 659.25, time: 0.12, dur: 0.28 } // E5
      ];

      notes.forEach((n) => {
        const time = t0 + n.time;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(n.f, time);

        gain.gain.setValueAtTime(0.0001, time);
        gain.gain.linearRampToValueAtTime(0.22, time + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + n.dur);

        osc.connect(gain);
        gain.connect(this.dryGain || this.masterGain);
        if (this.reverbNode) gain.connect(this.reverbNode);

        this._registerActive(osc);
        osc.start(time);
        osc.stop(time + n.dur + 0.05);
      });
    }

    /**
     * Wrong Answer - Zumbido descendente (E3 -> C3, 300ms)
     */
    _playWrongEffect() {
      const ctx = this.ctx;
      const t0 = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(164.81, t0); // E3
      osc.frequency.linearRampToValueAtTime(130.81, t0 + 0.28); // C3

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(550, t0);

      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(0.22, t0 + 0.015);
      gain.gain.setValueAtTime(0.2, t0 + 0.2);
      gain.gain.linearRampToValueAtTime(0.0001, t0 + 0.3);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      this._registerActive(osc);
      osc.start(t0);
      osc.stop(t0 + 0.32);
    }

    /**
     * Victory Fanfare - Tonalidad triunfal C4 -> E4 -> G4 -> C5 (1.5s)
     */
    _playFanfareEffect() {
      const ctx = this.ctx;
      const t0 = ctx.currentTime;
      const notes = [
        { f: 261.63, delay: 0.0, dur: 0.22 },  // C4
        { f: 329.63, delay: 0.2, dur: 0.22 },  // E4
        { f: 392.00, delay: 0.4, dur: 0.25 },  // G4
        { f: 523.25, delay: 0.65, dur: 0.85 }  // C5 (acorde de resolución)
      ];

      notes.forEach((n) => {
        const time = t0 + n.delay;
        const osc = ctx.createOscillator();
        const oscWarm = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(n.f, time);

        oscWarm.type = 'sawtooth';
        oscWarm.frequency.setValueAtTime(n.f, time);

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1800, time);

        this.createEnvelope(ctx, gain.gain, 0.02, 0.08, n.dur * 0.5, 0.3, 0.22, 0.7, time);

        osc.connect(filter);
        oscWarm.connect(filter);
        filter.connect(gain);
        gain.connect(this.dryGain || this.masterGain);
        if (this.reverbNode) gain.connect(this.reverbNode);

        this._registerActive(osc);
        this._registerActive(oscWarm);
        osc.start(time);
        oscWarm.start(time);
        osc.stop(time + n.dur + 0.4);
        oscWarm.stop(time + n.dur + 0.4);
      });
    }

    /**
     * Rank Up - Barrido dramático ascendente con destellos (2s)
     */
    _playRankUpEffect() {
      const ctx = this.ctx;
      const t0 = ctx.currentTime;

      // Barrido de tono principal
      const sweep = ctx.createOscillator();
      const sweepGain = ctx.createGain();
      sweep.type = 'sawtooth';
      sweep.frequency.setValueAtTime(180, t0);
      sweep.frequency.exponentialRampToValueAtTime(980, t0 + 1.2);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(600, t0);
      filter.frequency.exponentialRampToValueAtTime(2600, t0 + 1.2);

      this.createEnvelope(ctx, sweepGain.gain, 0.1, 0.3, 0.8, 0.7, 0.18, 0.6, t0);

      sweep.connect(filter);
      filter.connect(sweepGain);
      sweepGain.connect(this.dryGain || this.masterGain);
      if (this.reverbNode) sweepGain.connect(this.reverbNode);

      this._registerActive(sweep);
      sweep.start(t0);
      sweep.stop(t0 + 2.0);

      // Campanilleos superiores (arpegio de destello)
      const sparkles = [783.99, 987.77, 1174.66, 1567.98, 2093.00];
      sparkles.forEach((freq, idx) => {
        const time = t0 + 0.8 + idx * 0.12;
        const sOsc = ctx.createOscillator();
        const sGain = ctx.createGain();
        sOsc.type = 'sine';
        sOsc.frequency.setValueAtTime(freq, time);

        sGain.gain.setValueAtTime(0.0001, time);
        sGain.gain.linearRampToValueAtTime(0.12, time + 0.01);
        sGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.35);

        sOsc.connect(sGain);
        sGain.connect(this.dryGain || this.masterGain);
        if (this.reverbNode) sGain.connect(this.reverbNode);

        this._registerActive(sOsc);
        sOsc.start(time);
        sOsc.stop(time + 0.4);
      });
    }

    /**
     * Quest Complete - Gran fanfarria con impacto inicial y resolución orquestal (3s)
     */
    _playQuestCompleteEffect() {
      const ctx = this.ctx;
      const t0 = ctx.currentTime;

      // 1. Simulación de platillo / impacto brillante (ruido blanco en pasa-altos)
      const crashDur = 1.6;
      const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * crashDur), ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 1.8);
      }
      const crash = ctx.createBufferSource();
      crash.buffer = buffer;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(3500, t0);
      const crashGain = ctx.createGain();
      crashGain.gain.setValueAtTime(0.15, t0);
      crashGain.gain.exponentialRampToValueAtTime(0.0001, t0 + crashDur);

      crash.connect(hp);
      hp.connect(crashGain);
      crashGain.connect(this.masterGain);
      this._registerActive(crash);
      crash.start(t0);
      crash.stop(t0 + crashDur + 0.05);

      // 2. Acorde triunfal orquestal resonante
      const chord = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50];
      chord.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, t0 + 0.05);

        this.createEnvelope(ctx, gain.gain, 0.05, 0.4, 1.2, 1.3, 0.16 / (idx * 0.3 + 1), 0.6, t0 + 0.05);

        osc.connect(gain);
        gain.connect(this.dryGain || this.masterGain);
        if (this.reverbNode) gain.connect(this.reverbNode);

        this._registerActive(osc);
        osc.start(t0 + 0.05);
        osc.stop(t0 + 3.0);
      });
    }

    /**
     * Level Up - Arpegio veloz ascendente con destellos (1s)
     */
    _playLevelUpEffect() {
      const ctx = this.ctx;
      const t0 = ctx.currentTime;
      const arpeggio = [523.25, 659.25, 783.99, 987.77, 1174.66]; // C5, E5, G5, B5, D6

      arpeggio.forEach((f, idx) => {
        const time = t0 + idx * 0.09;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, time);

        gain.gain.setValueAtTime(0.0001, time);
        gain.gain.linearRampToValueAtTime(0.2, time + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.35);

        osc.connect(gain);
        gain.connect(this.dryGain || this.masterGain);
        if (this.reverbNode) gain.connect(this.reverbNode);

        this._registerActive(osc);
        osc.start(time);
        osc.stop(time + 0.4);
      });
    }

    /**
     * Paso suave en campus 3D (footstep)
     */
    _playFootstepEffect() {
      const ctx = this.ctx;
      const t0 = ctx.currentTime;
      const dur = 0.045;
      const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 2.2);
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(340 + Math.random() * 140, t0);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.055, t0);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(lp);
      lp.connect(gain);
      gain.connect(this.masterGain);
      this._registerActive(src);
      src.start(t0);
      src.stop(t0 + dur + 0.005);
    }

    /**
     * Salto ligero de avatar 3D (jump)
     */
    _playJumpEffect() {
      const ctx = this.ctx;
      const t0 = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(210, t0);
      osc.frequency.exponentialRampToValueAtTime(480, t0 + 0.12);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(0.085, t0 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.14);
      osc.connect(gain);
      gain.connect(this.masterGain);
      this._registerActive(osc);
      osc.start(t0);
      osc.stop(t0 + 0.15);
    }

    /**
     * Apertura/cierre de puerta de aula en Campus FIE (door)
     */
    _playDoorEffect() {
      const ctx = this.ctx;
      const t0 = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(190, t0);
      osc.frequency.exponentialRampToValueAtTime(310, t0 + 0.16);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(0.09, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.18);
      osc.connect(gain);
      gain.connect(this.masterGain);
      this._registerActive(osc);
      osc.start(t0);
      osc.stop(t0 + 0.19);
    }

    /**
     * Activación de computadora o estación educativa en aula (terminal)
     */
    _playTerminalEffect() {
      const ctx = this.ctx;
      const t0 = ctx.currentTime;
      [740, 987.77].forEach((f, idx) => {
        const time = t0 + idx * 0.055;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, time);
        gain.gain.setValueAtTime(0.0001, time);
        gain.gain.linearRampToValueAtTime(0.08, time + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.11);
        osc.connect(gain);
        gain.connect(this.masterGain);
        this._registerActive(osc);
        osc.start(time);
        osc.stop(time + 0.12);
      });
    }
  }

  // Instanciar y exportar a la API global window.TIQuest
  window.TIQuest.AudioEngine = AudioEngine;
  window.TIQuest.audio = new AudioEngine();
})();
