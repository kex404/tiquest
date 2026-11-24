/**
 * TI Quest - Motor de Síntesis de Voz (Text-to-Speech Engine)
 * Envoltorio robusto sobre window.speechSynthesis en español con soporte offline y control de interfaz.
 */

(function () {
  'use strict';

  // Asegurar espacio de nombres global
  window.TIQuest = window.TIQuest || {};

  class TTSEngine {
    constructor() {
      this.synth = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
      this.currentUtterance = null;
      this.rate = 1.0;
      this.pitch = 1.0;
      this.selectedVoice = null;
      this.voices = [];
      this._keepAliveTimer = null;
      this._activeButtons = new Set();

      this._initVoices();
    }

    /**
     * Inicializa y detecta las voces disponibles del sistema
     */
    _initVoices() {
      if (!this.synth) return;

      const load = () => {
        try {
          this.voices = this.synth.getVoices() || [];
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

    /**
     * Selecciona la voz en español óptima disponible
     */
    _selectDefaultSpanishVoice() {
      if (!this.voices || this.voices.length === 0) return;

      // Prioridades: es-ES, es-MX, es-US, cualquier 'es'
      const priorities = ['es-ES', 'es-MX', 'es-US', 'es'];
      for (const pref of priorities) {
        const found = this.voices.find(
          (v) => v.lang && (v.lang.toLowerCase() === pref.toLowerCase() || v.lang.toLowerCase().startsWith(pref.toLowerCase()))
        );
        if (found) {
          this.selectedVoice = found;
          return;
        }
      }

      // Si no hay voz española explícita, usar la predeterminada del sistema
      this.selectedVoice = this.voices.find((v) => v.default) || this.voices[0];
    }

    /**
     * Obtiene la lista de voces en español disponibles
     */
    getVoices() {
      if (!this.voices || this.voices.length === 0) {
        if (this.synth) {
          this.voices = this.synth.getVoices() || [];
        }
      }
      const spanishVoices = this.voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith('es'));
      return spanishVoices.length > 0 ? spanishVoices : this.voices;
    }

    /**
     * Asigna una voz específica por nombre
     */
    setVoice(voiceName) {
      if (!voiceName) return;
      const found = this.voices.find((v) => v.name.toLowerCase() === voiceName.toLowerCase());
      if (found) {
        this.selectedVoice = found;
      } else {
        console.warn(`Voz "${voiceName}" no encontrada en el sistema.`);
      }
    }

    /**
     * Ajusta la velocidad de reproducción (0.5 a 2.0)
     */
    setRate(rate) {
      this.rate = Math.max(0.5, Math.min(2.0, Number(rate) || 1.0));
    }

    /**
     * Devuelve verdadero si actualmente se está reproduciendo voz
     */
    isSpeaking() {
      return !!(this.synth && (this.synth.speaking || this.synth.pending));
    }

    /**
     * Pronuncia un texto en español
     */
    speak(text) {
      if (!this.synth) {
        console.warn('La síntesis de voz no está soportada en este entorno.');
        return;
      }

      const cleanText = (text || '').toString().trim();
      if (!cleanText) return;

      // Cancelar reproducción previa para evitar superposiciones en cola
      this.stop();

      // Asegurar que la voz esté lista
      if (!this.selectedVoice) {
        this._selectDefaultSpanishVoice();
      }

      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.voice = this.selectedVoice || null;
      utterance.lang = (this.selectedVoice && this.selectedVoice.lang) ? this.selectedVoice.lang : 'es-ES';
      utterance.rate = this.rate;
      utterance.pitch = this.pitch;

      this.currentUtterance = utterance;

      // Notificar a los botones activos
      this._updateActiveButtons('speaking');

      // Corrección de temporizador de larga duración (evita pausa a los 15s en navegadores basados en Chromium)
      this._clearKeepAlive();
      this._keepAliveTimer = setInterval(() => {
        if (this.synth && this.synth.speaking) {
          this.synth.pause();
          this.synth.resume();
        } else {
          this._clearKeepAlive();
        }
      }, 10000);

      utterance.onend = () => {
        this._clearKeepAlive();
        this.currentUtterance = null;
        this._updateActiveButtons('idle');
      };

      utterance.onerror = (e) => {
        this._clearKeepAlive();
        this.currentUtterance = null;
        this._updateActiveButtons('idle');
        if (e.error !== 'interrupted' && e.error !== 'canceled') {
          console.warn('Error en síntesis de voz:', e);
        }
      };

      // Si el sintetizador estaba en pausa, cancelarlo y reanudarlo
      if (this.synth.paused) {
        this.synth.resume();
      }

      this.synth.speak(utterance);
    }

    /**
     * Pausa la síntesis de voz
     */
    pause() {
      if (this.synth && this.synth.speaking && !this.synth.paused) {
        this.synth.pause();
        this._updateActiveButtons('paused');
      }
    }

    /**
     * Reanuda la síntesis de voz pausada
     */
    resume() {
      if (this.synth && this.synth.paused) {
        this.synth.resume();
        this._updateActiveButtons('speaking');
      }
    }

    /**
     * Detiene por completo cualquier reproducción de voz
     */
    stop() {
      this._clearKeepAlive();
      if (this.synth) {
        try {
          this.synth.cancel();
        } catch (e) {
          // Ignorar error de cancelación
        }
      }
      this.currentUtterance = null;
      this._updateActiveButtons('idle');
    }

    _clearKeepAlive() {
      if (this._keepAliveTimer) {
        clearInterval(this._keepAliveTimer);
        this._keepAliveTimer = null;
      }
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

    /**
     * Crea un botón de reproducción TTS vinculado a un texto o contenedor
     * @param {string|Function} text - Texto a leer o función que retorna el texto actual
     * @param {HTMLElement} [parentElement] - Elemento del DOM donde se añadirá el botón
     * @returns {HTMLElement} El botón creado
     */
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

      let state = 'idle'; // 'idle' | 'speaking' | 'paused'
      let isThisButtonSpeaking = false;

      const updateUI = (newState) => {
        if (!isThisButtonSpeaking && newState !== 'idle') {
          // Otro reproductor o texto está activo
          return;
        }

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
        if (globalState === 'idle') {
          updateUI('idle');
        }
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

  // Instanciar y registrar en API global
  const ttsInstance = new TTSEngine();
  window.TIQuest.TTSEngine = TTSEngine;
  window.TIQuest.tts = ttsInstance;

  // Función de ayuda global
  window.createTTSButton = function (text, parentElement) {
    return ttsInstance.createTTSButton(text, parentElement);
  };
})();
