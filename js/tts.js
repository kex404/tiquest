/**
 * TI Quest - Motor de Síntesis de Voz Natural (Text-to-Speech Engine)
 * Prioriza voces femeninas y naturales/neurales en español, normaliza símbolos
 * técnicos para una lectura fluida y divide en frases con pausas naturales.
 */

(function () {
  'use strict';

  window.TIQuest = window.TIQuest || {};

  const TTS_PREFS_KEY = 'tiquest_tts_prefs_v2';
  const LEGACY_TTS_PREFS_KEY = 'tiquest_tts_prefs_v1';

  const FEMALE_HINTS = [
    'dalia', 'elvira', 'helena', 'elena', 'laura', 'paloma', 'paulina',
    'monica', 'mónica', 'sabina', 'lucia', 'lucía', 'sofia', 'sofía',
    'valeria', 'camila', 'andrea', 'ximena', 'carmen', 'salome', 'salomé',
    'maria', 'maría', 'isabela', 'conchita', 'penelope', 'penélope',
    'catalina', 'natalia', 'tania', 'gabriela', 'esmeralda', 'victoria',
    'nova', 'shimmer', 'coral', 'sage', 'rachel', 'sarah',
    'female', 'woman', 'mujer', 'femenina', 'google español'
  ];

  const MALE_HINTS = [
    'pablo', 'raul', 'raúl', 'jorge', 'alvaro', 'álvaro', 'diego',
    'tomas', 'tomás', 'enrique', 'carlos', 'miguel', 'sebastian',
    'sebastián', 'alonso', 'emilio', 'gerardo', 'rodrigo', 'male', 'hombre'
  ];

  const NATURAL_HINTS = ['natural', 'neural', 'online', 'wavenet', 'google', 'studio', 'enhanced', 'premium', 'hd'];
  const LEGACY_ROBOTIC_HINTS = ['espeak', 'festival', 'sapi', 'mobile', 'android pico'];

  const API_VOICE_PRESETS = {
    openai: [
      { id: 'nova', label: 'Nova (Femenina cálida y expresiva · Recomendada)' },
      { id: 'coral', label: 'Coral (Femenina natural conversacional)' },
      { id: 'shimmer', label: 'Shimmer (Femenina suave y clara)' },
      { id: 'sage', label: 'Sage (Docente serena y didáctica)' },
      { id: 'alloy', label: 'Alloy (Neutra equilibrada)' }
    ],
    elevenlabs: [
      { id: '21m00Tcm4TlvDq8ikWAM', label: 'Rachel (Natural cálida multilingüe)' },
      { id: 'EXAVITQu4vr4xnSDxMaL', label: 'Sarah (Suave y expresiva)' },
      { id: 'FGY2WhTYpPnrIDTdsKH5', label: 'Laura (Dinámica juvenil)' },
      { id: 'XB0fDUnXU5powFXDhCwa', label: 'Charlotte (Clara y profesional)' }
    ]
  };

  class TTSEngine {
    constructor() {
      this.synth = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
      this.currentUtterance = null;
      this.rate = 0.98;
      this.pitch = 1.01;
      this.naturalFlow = true;
      this.preset = 'warm-female'; // 'warm-female' | 'calm-teacher' | 'clear-fast' | 'custom'
      this.engineMode = 'auto';    // 'auto' | 'browser' | 'api'
      this.apiProvider = 'openai'; // 'openai' | 'elevenlabs' | 'custom'
      this.apiKey = '';
      this.apiModel = 'tts-1';
      this.apiVoice = 'nova';
      this.apiEndpoint = '';
      this.preferredVoiceName = '';
      this.selectedVoice = null;
      this.voices = [];
      this._queue = [];
      this._speakSessionId = 0;
      this._pauseTimer = null;
      this._activeButtons = new Set();
      this._apiAudio = null;
      this._apiBlobCache = new Map();
      this._lastStatusNote = '';

      this._loadPrefs();
      this._initVoices();
    }

    _loadPrefs() {
      try {
        const raw = localStorage.getItem(TTS_PREFS_KEY) || localStorage.getItem(LEGACY_TTS_PREFS_KEY);
        if (!raw) return;
        const p = JSON.parse(raw);
        if (typeof p.rate === 'number') this.rate = Math.max(0.65, Math.min(1.6, p.rate));
        if (typeof p.pitch === 'number') this.pitch = Math.max(0.75, Math.min(1.35, p.pitch));
        if (typeof p.naturalFlow === 'boolean') this.naturalFlow = p.naturalFlow;
        if (typeof p.voiceName === 'string') this.preferredVoiceName = p.voiceName;
        if (typeof p.preset === 'string') this.preset = p.preset;
        if (typeof p.engineMode === 'string') this.engineMode = p.engineMode;
        if (typeof p.apiProvider === 'string') this.apiProvider = p.apiProvider;
        if (typeof p.apiKey === 'string') this.apiKey = p.apiKey;
        if (typeof p.apiModel === 'string') this.apiModel = p.apiModel;
        if (typeof p.apiVoice === 'string') this.apiVoice = p.apiVoice;
        if (typeof p.apiEndpoint === 'string') this.apiEndpoint = p.apiEndpoint;
      } catch (e) {
        // Ignorar errores de almacenamiento
      }
    }

    _savePrefs() {
      try {
        localStorage.setItem(TTS_PREFS_KEY, JSON.stringify({
          rate: this.rate,
          pitch: this.pitch,
          naturalFlow: this.naturalFlow,
          preset: this.preset,
          engineMode: this.engineMode,
          apiProvider: this.apiProvider,
          apiKey: this.apiKey,
          apiModel: this.apiModel,
          apiVoice: this.apiVoice,
          apiEndpoint: this.apiEndpoint,
          voiceName: this.selectedVoice ? this.selectedVoice.name : this.preferredVoiceName
        }));
      } catch (e) {
        // Ignorar errores de almacenamiento
      }
    }

    _initVoices() {
      if (!this.synth) return;

      const load = () => {
        try {
          this.voices = this.synth.getVoices() || [];
          if (this.preferredVoiceName) {
            const match = this.voices.find((v) => v.name.toLowerCase() === this.preferredVoiceName.toLowerCase());
            if (match) {
              this.selectedVoice = match;
              return;
            }
          }
          this._selectDefaultSpanishVoice();
        } catch (e) {
          console.warn('Error cargando voces de síntesis:', e);
        }
      };

      load();
      if (typeof this.synth.onvoiceschanged !== 'undefined') {
        this.synth.onvoiceschanged = load;
      }
    }

    _classifyVoice(voice) {
      const n = (voice?.name || '').toLowerCase();
      const lang = (voice?.lang || '').toLowerCase();
      const isSpanish = lang.startsWith('es');
      const isNatural = NATURAL_HINTS.some((k) => n.includes(k)) || voice?.localService === false;
      const isLegacyRobotic = !isNatural && LEGACY_ROBOTIC_HINTS.some((k) => n.includes(k));
      const isFemale = FEMALE_HINTS.some((k) => n.includes(k));
      const isMale = !isFemale && MALE_HINTS.some((k) => n.includes(k));

      let score = 0;
      if (isSpanish) score += 100;
      if (lang === 'es-es' || lang === 'es-mx' || lang === 'es-us' || lang === 'es-419' || lang === 'es-ec' || lang === 'es-co') score += 15;
      if (isNatural) score += 75;
      if (isFemale) score += 45;
      if (isMale) score -= 40;
      if (isLegacyRobotic) score -= 25;
      if (voice?.default && isSpanish) score += 5;

      const genderHint = isFemale ? 'Femenina' : isMale ? 'Masculina' : 'Estándar';
      return {
        name: voice?.name || 'Predeterminada',
        lang: voice?.lang || 'es-ES',
        isSpanish,
        isNatural,
        isFemale,
        isMale,
        genderHint,
        score
      };
    }

    getApiVoicePresets(provider = null) {
      const prov = provider || this.apiProvider || 'openai';
      return API_VOICE_PRESETS[prov] || API_VOICE_PRESETS.openai;
    }

    setPreset(presetId) {
      const presets = {
        'warm-female': { rate: 0.98, pitch: 1.01, naturalFlow: true },
        'calm-teacher': { rate: 0.91, pitch: 0.99, naturalFlow: true },
        'clear-fast': { rate: 1.08, pitch: 1.00, naturalFlow: true }
      };
      this.preset = presetId || 'custom';
      if (presets[presetId]) {
        this.rate = presets[presetId].rate;
        this.pitch = presets[presetId].pitch;
        this.naturalFlow = presets[presetId].naturalFlow;
      }
      this._savePrefs();
    }

    setApiConfig(partial = {}) {
      if (typeof partial.engineMode === 'string') this.engineMode = partial.engineMode;
      if (typeof partial.apiProvider === 'string') {
        this.apiProvider = partial.apiProvider;
        if (!partial.apiVoice) {
          const list = this.getApiVoicePresets(partial.apiProvider);
          if (list[0]) this.apiVoice = list[0].id;
        }
        if (!partial.apiModel) {
          this.apiModel = partial.apiProvider === 'elevenlabs' ? 'eleven_multilingual_v2' : 'tts-1';
        }
      }
      if (typeof partial.apiKey === 'string') this.apiKey = partial.apiKey.trim();
      if (typeof partial.apiModel === 'string') this.apiModel = partial.apiModel.trim();
      if (typeof partial.apiVoice === 'string') this.apiVoice = partial.apiVoice.trim();
      if (typeof partial.apiEndpoint === 'string') this.apiEndpoint = partial.apiEndpoint.trim();
      this._savePrefs();
    }

    hasApiConfigured() {
      if (this.apiProvider === 'custom') return Boolean(this.apiEndpoint);
      return Boolean(this.apiKey);
    }

    isUsingNeuralApi() {
      if (this.engineMode === 'browser') return false;
      return this.hasApiConfigured();
    }

    getVoiceMetadata(voice) {
      const meta = this._classifyVoice(voice);
      const tags = [meta.lang];
      if (meta.genderHint !== 'Estándar') tags.push(meta.genderHint);
      if (meta.isNatural) tags.push('Natural');
      return {
        ...meta,
        label: `${meta.name} (${tags.join(' · ')})`
      };
    }

    _selectDefaultSpanishVoice() {
      if (!this.voices || this.voices.length === 0) return;

      const ranked = [...this.voices].sort((a, b) => this._classifyVoice(b).score - this._classifyVoice(a).score);
      this.selectedVoice = ranked[0] || this.voices[0];
    }

    /**
     * Lista voces en español ordenadas por naturalidad y prioridad femenina
     */
    getVoices() {
      if ((!this.voices || this.voices.length === 0) && this.synth) {
        this.voices = this.synth.getVoices() || [];
      }
      const spanishVoices = this.voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith('es'));
      const pool = spanishVoices.length > 0 ? spanishVoices : this.voices;
      return [...pool].sort((a, b) => this._classifyVoice(b).score - this._classifyVoice(a).score);
    }

    setVoice(voiceName) {
      if (!voiceName) return;
      if ((!this.voices || this.voices.length === 0) && this.synth) {
        this.voices = this.synth.getVoices() || [];
      }
      const found = this.voices.find((v) => v.name.toLowerCase() === voiceName.toLowerCase());
      if (found) {
        this.selectedVoice = found;
        this.preferredVoiceName = found.name;
        this._savePrefs();
      } else {
        console.warn(`Voz "${voiceName}" no encontrada en el sistema.`);
      }
    }

    setRate(rate) {
      this.rate = Math.max(0.65, Math.min(1.6, Number(rate) || 0.98));
      this.preset = 'custom';
      this._savePrefs();
    }

    setPitch(pitch) {
      this.pitch = Math.max(0.75, Math.min(1.35, Number(pitch) || 1.01));
      this.preset = 'custom';
      this._savePrefs();
    }

    setNaturalFlow(enabled) {
      this.naturalFlow = Boolean(enabled);
      this._savePrefs();
    }

    getConfig() {
      return {
        rate: this.rate,
        pitch: this.pitch,
        naturalFlow: this.naturalFlow,
        preset: this.preset,
        engineMode: this.engineMode,
        apiProvider: this.apiProvider,
        apiKey: this.apiKey,
        apiModel: this.apiModel,
        apiVoice: this.apiVoice,
        apiEndpoint: this.apiEndpoint,
        usingNeuralApi: this.isUsingNeuralApi(),
        voiceName: this.selectedVoice ? this.selectedVoice.name : this.preferredVoiceName,
        voiceMeta: this.selectedVoice ? this.getVoiceMetadata(this.selectedVoice) : null
      };
    }

    resetDefaults() {
      this.rate = 0.98;
      this.pitch = 1.01;
      this.naturalFlow = true;
      this.preset = 'warm-female';
      this.engineMode = 'auto';
      this.preferredVoiceName = '';
      this._selectDefaultSpanishVoice();
      this._savePrefs();
    }

    isSpeaking() {
      const apiActive = Boolean(this._apiAudio && !this._apiAudio.paused && !this._apiAudio.ended);
      return apiActive || !!(this.synth && (this.synth.speaking || this.synth.pending || this._queue.length > 0));
    }

    /**
     * Limpia símbolos y abreviaturas técnicas para que suenen naturales en español
     */
    _prepareSpeechText(text) {
      let s = (text || '').toString();
      if (!this.naturalFlow) {
        return s.replace(/[`*_#]/g, '').trim();
      }

      // Quitar URLs largas, etiquetas HTML y backticks residuales
      s = s.replace(/https?:\/\/\S+/gi, 'enlace web').replace(/<[^>]+>/g, ' ').replace(/`/g, '');
      // Quitar emojis decorativos comunes
      s = s.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, ' ');

      // Reemplazos para lectura amigable y natural en español (evita deletreos robóticos)
      s = s
        .replace(/\s*↔\s*/g, ', equivalente a ')
        .replace(/\s*→\s*/g, ', hacia ')
        .replace(/\s*≠\s*/g, ' distinto de ')
        .replace(/\s*==\s*/g, ' igual a ')
        .replace(/\s*!=\s*/g, ' distinto de ')
        .replace(/\s*<=\s*/g, ' menor o igual que ')
        .replace(/\s*>=\s*/g, ' mayor o igual que ')
        .replace(/≥\s*/g, 'al menos ')
        .replace(/≤\s*/g, 'como máximo ')
        .replace(/H\s*=\s*L\s*[×x*]\s*log₂\(N\)/gi, 'H igual a L por logaritmo base 2 de N')
        .replace(/log₂\(N\)/gi, 'logaritmo base 2 de N')
        .replace(/\bTI\s*Quest\b/gi, 'Te í Quest')
        .replace(/\bPSeInt\b/g, 'Peseínt')
        .replace(/\bWi-Fi\b/gi, 'waifai')
        .replace(/\bCPU\b/g, 'ce pe ú')
        .replace(/\bGPU\b/g, 'ge pe ú')
        .replace(/\bPSU\b/g, 'fuente de poder')
        .replace(/\bSSD\b/g, 'disco sólido')
        .replace(/\bHDD\b/g, 'disco duro mecánico')
        .replace(/\bUSB\b/g, 'u ese be')
        .replace(/\bRJ45\b/gi, 'erre jota cuarenta y cinco')
        .replace(/\bIPv4\b/gi, 'i pe versión cuatro')
        .replace(/\bTCP\/IP\b/gi, 'te ce pe sobre i pe')
        .replace(/\bHTTP\b/g, 'hache te te pe')
        .replace(/\bHTTPS\b/g, 'hache te te pe ese')
        .replace(/\bHTML\b/g, 'hache te eme ele')
        .replace(/\bBIOS\b/g, 'bíos')
        .replace(/\bUEFI\b/g, 'uefi')
        .replace(/\b2FA\b/gi, 'doble factor')
        .replace(/\bMFA\b/g, 'autenticación multifactor')
        .replace(/\bAPI\b/g, 'ápi')
        .replace(/\bAPIs\b/g, 'ápis')
        .replace(/\b(\d+)\s*kW\b/g, '$1 kilovatios')
        .replace(/\b(\d+)\s*ms\b/g, '$1 milisegundos')
        .replace(/\b(\d+)\s*°C\b/g, '$1 grados Celsius')
        .replace(/10\^(\d+)/g, '10 elevado a $1')
        .replace(/10²/g, '10 al cuadrado')
        .replace(/10³/g, '10 al cubo')
        .replace(/10⁸/g, '10 a la 8')
        .replace(/10⁹/g, '10 a la 9')
        .replace(/\(([^()]{2,48})\)/g, ', $1, ')
        .replace(/\s*\|\s*/g, '. ')
        .replace(/\s+·\s+/g, ', ')
        .replace(/\s{2,}/g, ' ')
        .trim();

      return s;
    }

    /**
     * Divide en frases de tamaño natural para evitar cortes de 15s y dar pausas agradables
     */
    _splitIntoChunks(text) {
      const rawSentences = text
        .split(/(?<=[.!?;:])\s+/)
        .map((s) => s.trim())
        .filter(Boolean);

      const chunks = [];
      for (const sent of rawSentences) {
        if (sent.length <= 210) {
          chunks.push(sent);
        } else {
          // Dividir frases muy largas por comas manteniendo sentido
          const parts = sent.split(/(?<=,)\s+/);
          let buf = '';
          for (const part of parts) {
            if ((buf + ' ' + part).trim().length > 200 && buf) {
              chunks.push(buf.trim());
              buf = part;
            } else {
              buf = buf ? `${buf} ${part}` : part;
            }
          }
          if (buf.trim()) chunks.push(buf.trim());
        }
      }
      return chunks;
    }

    _notifyState(state) {
      this._updateActiveButtons(state);
      try {
        window.dispatchEvent(new CustomEvent('tiquest:tts-state', { detail: { state } }));
      } catch (e) {
        // Ignorar
      }
    }

    speak(text, options = {}) {
      const prepared = this._prepareSpeechText(text);
      if (!prepared) return;

      this.stop();

      const sessionId = ++this._speakSessionId;
      const speakOpts = {
        rate: typeof options.rate === 'number'
          ? Math.max(0.65, Math.min(2.0, options.rate))
          : (typeof options.rateMultiplier === 'number'
            ? Math.max(0.65, Math.min(2.0, this.rate * options.rateMultiplier))
            : null),
        singleChunk: Boolean(options.singleChunk),
        pauseScale: typeof options.pauseScale === 'number' ? options.pauseScale : 1,
        onComplete: typeof options.onComplete === 'function' ? options.onComplete : null
      };

      if (this.isUsingNeuralApi()) {
        this._speakViaNeuralApi(prepared, sessionId, speakOpts).catch((err) => {
          console.warn('TTS Neural API falló; usando voz del navegador como respaldo:', err?.message || err);
          if (sessionId === this._speakSessionId) {
            this._speakViaBrowser(prepared, sessionId, speakOpts);
          }
        });
        return;
      }

      this._speakViaBrowser(prepared, sessionId, speakOpts);
    }

    async _speakViaNeuralApi(text, sessionId, speakOpts = {}) {
      this._notifyState('speaking');
      const targetRate = Math.max(0.5, Math.min(2.0, speakOpts.rate || this.rate));
      const cacheKey = `${this.apiProvider}|${this.apiModel}|${this.apiVoice}|${targetRate.toFixed(2)}|${text.slice(0, 500)}`;
      let audioUrl = this._apiBlobCache.get(cacheKey);

      if (!audioUrl) {
        const cleanText = text.slice(0, 2200);
        let res;
        if (this.apiProvider === 'elevenlabs') {
          const voiceId = this.apiVoice || '21m00Tcm4TlvDq8ikWAM';
          res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'xi-api-key': this.apiKey
            },
            body: JSON.stringify({
              text: cleanText,
              model_id: this.apiModel || 'eleven_multilingual_v2',
              voice_settings: { stability: 0.48, similarity_boost: 0.78, style: 0.25, use_speaker_boost: true }
            })
          });
        } else if (this.apiProvider === 'custom') {
          res = await fetch(this.apiEndpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...(this.apiKey ? { Authorization: `Bearer ${this.apiKey}` } : {})
            },
            body: JSON.stringify({
              text: cleanText,
              input: cleanText,
              voice: this.apiVoice || 'nova',
              model: this.apiModel || 'tts-1',
              speed: targetRate
            })
          });
        } else {
          res = await fetch('https://api.openai.com/v1/audio/speech', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${this.apiKey}`
            },
            body: JSON.stringify({
              model: this.apiModel || 'tts-1',
              voice: this.apiVoice || 'nova',
              input: cleanText,
              speed: targetRate
            })
          });
        }

        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const blob = await res.blob();
        audioUrl = URL.createObjectURL(blob);
        if (this._apiBlobCache.size >= 24) {
          const firstKey = this._apiBlobCache.keys().next().value;
          const oldUrl = this._apiBlobCache.get(firstKey);
          if (oldUrl) URL.revokeObjectURL(oldUrl);
          this._apiBlobCache.delete(firstKey);
        }
        this._apiBlobCache.set(cacheKey, audioUrl);
      }

      if (sessionId !== this._speakSessionId) return;
      const audioEl = new Audio(audioUrl);
      audioEl.playbackRate = this.apiProvider === 'elevenlabs' ? Math.max(0.75, Math.min(1.6, targetRate)) : 1.0;
      this._apiAudio = audioEl;
      audioEl.onended = () => {
        if (sessionId !== this._speakSessionId) return;
        this._apiAudio = null;
        this._notifyState('idle');
        if (speakOpts.onComplete) speakOpts.onComplete();
      };
      audioEl.onerror = () => {
        if (sessionId !== this._speakSessionId) return;
        this._apiAudio = null;
        this._speakViaBrowser(text, sessionId, speakOpts);
      };
      await audioEl.play();
    }

    _speakViaBrowser(prepared, sessionId, speakOpts = {}) {
      if (!this.synth) {
        this._notifyState('idle');
        return;
      }
      if (!this.selectedVoice) {
        this._selectDefaultSpanishVoice();
      }
      const chunks = (!speakOpts.singleChunk && this.naturalFlow) ? this._splitIntoChunks(prepared) : [prepared];
      if (chunks.length === 0) {
        this._notifyState('idle');
        return;
      }
      this._queue = chunks;
      this._notifyState('speaking');
      if (this.synth.paused) {
        this.synth.resume();
      }
      this._speakNextChunk(sessionId, speakOpts);
    }

    _speakNextChunk(sessionId, speakOpts = {}) {
      if (sessionId !== this._speakSessionId || !this.synth) return;

      if (this._queue.length === 0) {
        this.currentUtterance = null;
        this._notifyState('idle');
        if (speakOpts.onComplete) speakOpts.onComplete();
        return;
      }

      const chunkText = this._queue.shift();
      const utterance = new SpeechSynthesisUtterance(chunkText);
      utterance.voice = this.selectedVoice || null;
      utterance.lang = (this.selectedVoice && this.selectedVoice.lang) ? this.selectedVoice.lang : 'es-ES';

      // Prosodia expresiva suave según puntuación (pregunta vs enunciado) sin elevar demasiado el pitch
      const meta = this._classifyVoice(this.selectedVoice);
      const isQuestion = /\?$/.test(chunkText);
      const effectiveRate = speakOpts.rate || this.rate;
      const basePitch = meta.isNatural ? Math.min(1.06, this.pitch) : Math.min(1.04, this.pitch);
      utterance.rate = isQuestion && this.naturalFlow ? Math.max(0.7, effectiveRate * 0.98) : effectiveRate;
      utterance.pitch = isQuestion && this.naturalFlow ? Math.min(1.12, basePitch + 0.03) : basePitch;

      this.currentUtterance = utterance;

      utterance.onend = () => {
        if (sessionId !== this._speakSessionId) return;
        this.currentUtterance = null;
        if (this._queue.length === 0) {
          this._notifyState('idle');
          if (speakOpts.onComplete) speakOpts.onComplete();
          return;
        }
        const pauseScale = typeof speakOpts.pauseScale === 'number' ? speakOpts.pauseScale : 1;
        const basePause = this.naturalFlow ? (/[.!?]$/.test(chunkText) ? 145 : 75) : 0;
        const pauseMs = Math.round(basePause * pauseScale);
        if (pauseMs <= 0) {
          this._speakNextChunk(sessionId, speakOpts);
        } else {
          this._pauseTimer = setTimeout(() => this._speakNextChunk(sessionId, speakOpts), pauseMs);
        }
      };

      utterance.onerror = (e) => {
        if (sessionId !== this._speakSessionId) return;
        this.currentUtterance = null;
        this._queue = [];
        this._notifyState('idle');
        if (e.error !== 'interrupted' && e.error !== 'canceled') {
          console.warn('Error en síntesis de voz:', e);
        }
      };

      this.synth.speak(utterance);
    }

    pause() {
      if (this._apiAudio && !this._apiAudio.paused) {
        this._apiAudio.pause();
        this._notifyState('paused');
        return;
      }
      if (this.synth && this.synth.speaking && !this.synth.paused) {
        this.synth.pause();
        this._notifyState('paused');
      }
    }

    resume() {
      if (this._apiAudio && this._apiAudio.paused) {
        this._apiAudio.play().catch(() => {});
        this._notifyState('speaking');
        return;
      }
      if (this.synth && this.synth.paused) {
        this.synth.resume();
        this._notifyState('speaking');
      }
    }

    stop() {
      this._speakSessionId++;
      this._queue = [];
      if (this._pauseTimer) {
        clearTimeout(this._pauseTimer);
        this._pauseTimer = null;
      }
      if (this._apiAudio) {
        try {
          this._apiAudio.pause();
          this._apiAudio.currentTime = 0;
        } catch (e) {}
        this._apiAudio = null;
      }
      if (this.synth) {
        try {
          this.synth.cancel();
        } catch (e) {
          // Ignorar error de cancelación
        }
      }
      this.currentUtterance = null;
      this._notifyState('idle');
    }

    _registerButton(btn, updateFn) {
      this._activeButtons.add({ btn, updateFn });
    }

    _unregisterButton(btn) {
      for (const item of this._activeButtons) {
        if (item.btn === btn) {
          this._activeButtons.delete(item);
          break;
        }
      }
    }

    _updateActiveButtons(state) {
      this._activeButtons.forEach(({ updateFn }) => {
        try {
          updateFn(state);
        } catch (e) {
          // Ignorar
        }
      });
    }

    createTTSButton(text, parentElement = null) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-sm btn-tts tts-control-btn';
      btn.setAttribute('aria-label', 'Escuchar texto con voz asistida');
      btn.style.display = 'inline-flex';
      btn.style.alignItems = 'center';
      btn.style.gap = '6px';
      btn.style.cursor = 'pointer';
      btn.style.userSelect = 'none';

      let state = 'idle';
      let isThisButtonSpeaking = false;

      const updateUI = (newState) => {
        if (!isThisButtonSpeaking && newState !== 'idle') return;

        if (newState === 'idle') {
          isThisButtonSpeaking = false;
          state = 'idle';
          btn.innerHTML = '<span>🔊</span><span>Escuchar</span>';
          btn.classList.remove('tts-speaking', 'tts-paused');
          btn.setAttribute('title', 'Escuchar texto');
        } else if (newState === 'speaking') {
          state = 'speaking';
          btn.innerHTML = '<span>⏹️</span><span>Detener</span>';
          btn.classList.add('tts-speaking');
          btn.classList.remove('tts-paused');
          btn.setAttribute('title', 'Detener lectura');
        } else if (newState === 'paused') {
          state = 'paused';
          btn.innerHTML = '<span>▶️</span><span>Reanudar</span>';
          btn.classList.add('tts-paused');
          btn.classList.remove('tts-speaking');
          btn.setAttribute('title', 'Reanudar lectura');
        }
      };

      updateUI('idle');
      this._registerButton(btn, (globalState) => {
        if (globalState === 'idle') updateUI('idle');
      });

      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();

        if (state === 'speaking' && isThisButtonSpeaking) {
          this.stop();
          updateUI('idle');
          return;
        }

        const rawText = typeof text === 'function' ? text() : text;
        const targetText = (rawText || '').toString().trim();
        if (!targetText) return;

        isThisButtonSpeaking = true;
        this.speak(targetText);
        updateUI('speaking');
      });

      if (parentElement && typeof parentElement.appendChild === 'function') {
        parentElement.appendChild(btn);
      }

      return btn;
    }
  }

  const ttsInstance = new TTSEngine();
  window.TIQuest.TTSEngine = TTSEngine;
  window.TIQuest.tts = ttsInstance;

  window.createTTSButton = function (text, parentElement) {
    return ttsInstance.createTTSButton(text, parentElement);
  };
})();
