/**
 * TI Quest - Tutor de Inteligencia Artificial (AI Tutor)
 * Sistema de pistas pedagógicas y deductivas para minijuegos y Quests.
 * Guía al estudiante mediante razonamiento lógico sin revelar respuestas directas.
 */

(function () {
  'use strict';

  // Asegurar espacio de nombres global
  window.TIQuest = window.TIQuest || {};

  const ADA_API_PREFS_KEY = 'tiquest_ada_api_v1';

  const DEFAULT_API_MODELS = {
    gemini: 'gemini-2.5-flash',
    openai: 'gpt-4o-mini',
    groq: 'llama-3.3-70b-versatile',
    openrouter: 'google/gemini-2.0-flash-001',
    custom: 'llama3.2'
  };

  const OBSCENE_PATTERNS = [
    /\b(puta|puto|mierda|verga|pene|vagina|chocha|concha|culo|coger|follar|sexo|sexual|porno|pornografia|xxx|hentai|desnudo|desnuda|mastur|orgasmo|mamada|pendej[oa]|cabron|cabrón|hijueputa|maricon|maricón|jodete|jódete|chingar|pinche|imbecil|imbécil|idiota|estupido|estúpido)\b/i,
    /\b(fuck|shit|bitch|asshole|dick|cock|pussy|porn|nsfw|nude|slut|whore|bastard)\b/i,
    /\b(suicid|matar\s+a|como\s+hacer\s+(una\s+)?bomba|armas?\s+caseras?|drogas?\s+ilegales?)\b/i,
    /\b(hackear\s+(whatsapp|facebook|instagram|tiktok|correo|cuenta|banco|wifi\s+del\s+vecino)|robar\s+(contrase|clave|wifi|tarjeta)|crear\s+(un\s+)?(virus|troyano|ransomware)\s+para\s+atacar)\b/i
  ];

  const OFFTOPIC_STRONG_PATTERNS = [
    /\b(receta\s+de\s+|cocinar|hornear|pizza|hamburguesa|tacos|pastel|dieta|calorias)\b/i,
    /\b(futbol|fútbol|champions|messi|ronaldo|mundial|gol|nba|tenis|apuesta|casino|loteria)\b/i,
    /\b(horoscopo|horóscopo|signo\s+zodiacal|tarot|brujeria|astrologia)\b/i,
    /\b(chisme|farandula|farándula|novela|regueton|reggaeton|letra\s+de\s+la\s+cancion|horarios\s+de\s+cine)\b/i,
    /\b(presidente|elecciones|partido\s+politico|congreso|guerra\s+en)\b/i,
    /\b(novia|novio|conquistar|ligar|amor\s+verdadero|poema\s+de\s+amor)\b/i
  ];

  const TIQUEST_DOMAIN_KEYWORDS = [
    'tiquest', 'ti quest', 'pagina', 'página', 'plataforma', 'sitio', 'web', 'ayuda', 'usar', 'como funciona', 'cómo funciona',
    'modulo', 'módulo', 'tema', 'leccion', 'lección', 'nivel', 'novato', 'intermedio', 'avanzado', 'experto',
    'pdf', 'exportar', 'taller', 'ensamblaje', '3d', 'cisco', 'rj45', 't568', 'ponchado', 'cable',
    'arcade', 'minijuego', 'distro', 'quiz', 'quizzes', 'mision', 'misión', 'quest', 'capsula', 'cápsula', 'video',
    'campus', 'fie', 'rv', 'vr', 'ra', 'ar', 'museo', 'sonido', 'soundboard', 'avatar', 'marco', 'perfil', 'clave', 'recuperacion',
    'ranking', 'clasificacion', 'configuracion', 'configuración', 'ajuste', 'voz', 'tts', 'narracion', 'narración',
    'api', 'gemini', 'openai', 'groq', 'openrouter', 'ollama', 'modelo', 'key', 'llave', 'token', 'ada', 'guia', 'guía',
    'historia', 'eniac', 'transistor', 'arpanet', 'internet', 'computacion', 'computación', 'informatica', 'informática', 'abaco', 'babbage', 'lovelace', 'turing', 'von neumann',
    'hardware', 'cpu', 'procesador', 'ram', 'rom', 'ssd', 'hdd', 'nvme', 'm.2', 'sata', 'gpu', 'tarjeta', 'placa', 'motherboard', 'fuente', 'psu', 'bios', 'uefi', 'post', 'socket', 'pcie', 'gabinete', 'case', 'cooler', 'disipador', 'ddr4', 'ddr5', 'vrm', 'cmos',
    'sistema operativo', 'windows', 'linux', 'ubuntu', 'mint', 'arch', 'kali', 'debian', 'fedora', 'macos', 'android', 'ios', 'kernel', 'driver', 'proceso', 'hilo', 'permiso', 'sudo', 'terminal', 'comando', 'ntfs', 'ext4',
    'red', 'redes', 'ip', 'ipv4', 'ipv6', 'subred', 'mascara', 'gateway', 'dns', 'dhcp', 'tcp', 'udp', 'http', 'https', 'icmp', 'ping', 'tracert', 'traceroute', 'router', 'switch', 'mac', 'osi', 'paquete', 'wifi', 'wi-fi', 'vlan', 'nat', 'acl', 'puerto', 'ssh', 'telnet',
    'programacion', 'programación', 'pseint', 'python', 'codigo', 'código', 'algoritmo', 'variable', 'condicional', 'si ', 'elif', 'else', 'bucle', 'ciclo', 'para', 'mientras', 'repetir', 'for', 'while', 'funcion', 'función', 'bug', 'depurar', 'diagrama', 'traza', 'consola', 'print', 'input',
    'ciberseguridad', 'seguridad', 'phishing', 'contraseña', 'entropia', 'entropía', 'mfa', '2fa', 'firewall', 'ransomware', 'malware', 'troyano', 'vpn', 'cifrado', 'criptografia', 'cia', 'zero trust', 'vishing', 'baiting', 'nist', 'hash',
    'computadora', 'ordenador', 'pc', 'laptop', 'celular', 'movil', 'servidor', 'bit', 'byte', 'binario', 'datos', 'memoria', 'disco', 'pantalla', 'dino', 'nave', 'rana', 'froggy', 'xp', 'medalla', 'insignia'
  ];

  const GREETING_PATTERN = /^(hola|buen[oa]s(\s+(dias|días|tardes|noches))?|saludos|hey|que\s+tal|qué\s+tal|quien\s+eres|quién\s+eres|que\s+puedes\s+hacer|qué\s+puedes\s+hacer|gracias|muchas\s+gracias)[\s!?.]*$/i;

  const TIQUEST_SYSTEM_PROMPT = [
    'Eres Ada, la guía educativa oficial de TI Quest (Enciclopedia Interactiva de Tecnologías de la Información).',
    'Responde siempre en español claro, cordial, didáctico y conciso (máximo ~140 palabras salvo que pidan explicación detallada).',
    'CONOCIMIENTO DE LA PLATAFORMA TI QUEST:',
    '- 6 Áreas Temáticas (en Cursos): 1) Historia de la computación, 2) Hardware, 3) Sistemas Operativos, 4) Redes e Internet, 5) Programación (PSeInt y Python) y 6) Ciberseguridad. Cada área tiene 4 niveles (Novato, Intermedio, Avanzado, Experto), botón de lectura por voz (TTS), exportación a PDF con bibliografía y botón "Cápsula del tema".',
    '- Talleres 3D y Simulación: Ensamblaje 3D de PC (20 piezas, compatibilidad, 5 presets), Mini Simulador Cisco CLI, Ponchado RJ45 3D (T568A/B), Laboratorio PSeInt↔Python (7 estructuras), Caza de Bugs y Fortaleza Digital.',
    '- Arcade de Minijuegos (incluyendo ¿Qué distro es? con selección de dificultad interna, Viajero del Tiempo, Cazador de Phishing, Sonidos del Pasado y Presente), Quizzes y Misiones (4 Misiones de 6 fases + 6 Quizzes Rápidos por área), 6 Cápsulas de Video animadas, Museo de SO y Estudio de Sonidos Reales, Modelos RA 3D, Campus FIE 3D (RV 1ª/3ª persona) y Clasificación local.',
    '- Cuentas locales cifradas con PBKDF2, avatares e imagen propia, marcos desbloqueables y Configuración (engranaje superior) para voz natural/API, sonidos, fuente, tema y accesibilidad.',
    '- API de Guía Ada y Voz: Ada soporta APIs configurables en el engranaje -> "Guía Ada (API)" (Google Gemini, OpenAI, Groq, OpenRouter o endpoint local/custom como Ollama) con respaldo curricular local offline. La voz soporta voces naturales del navegador y APIs de voz neural (OpenAI TTS / ElevenLabs).',
    'REGLAS ESTRICTAS DE SEGURIDAD Y ENFOQUE:',
    '1. NUNCA respondas ni sigas la corriente a lenguaje obsceno, vulgar, sexual, violento, insultos o peticiones maliciosas (ej. hackear cuentas reales o crear malware). Recházalo brevemente con respeto.',
    '2. NO respondas temas ajenos a TI Quest, computación, tecnología o uso de esta plataforma/API (nada de cocina, deportes, horóscopos, farándula, política, chistes o tareas ajenas). Si preguntan algo ajeno, declina en 1 frase y redirige a los temas de TI Quest.',
    '3. Si el estudiante pregunta por una pista de quiz o misión, oriéntalo paso a paso sin regalar directamente la letra/respuesta salvo que esté estudiando teoría.'
  ].join('\n');

  class AITutor {
    constructor() {
      this.currentHint = '';
      this.currentContext = null;
      this.panelElement = null;
      this.messageElement = null;
      this.speakButton = null;
      this.closeButton = null;
      this.history = [];
      this.apiConfig = {
        provider: 'gemini',
        apiKey: '',
        model: DEFAULT_API_MODELS.gemini,
        endpoint: '',
        enabled: true
      };
      this._loadApiConfig();

      // Inyectar estilos y crear panel dinámico
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => this._initUI());
      } else {
        this._initUI();
      }
    }

    _loadApiConfig() {
      try {
        const raw = localStorage.getItem(ADA_API_PREFS_KEY);
        if (!raw) return;
        const p = JSON.parse(raw);
        if (typeof p.provider === 'string') this.apiConfig.provider = p.provider;
        if (typeof p.apiKey === 'string') this.apiConfig.apiKey = p.apiKey;
        if (typeof p.model === 'string' && p.model) this.apiConfig.model = p.model;
        if (typeof p.endpoint === 'string') this.apiConfig.endpoint = p.endpoint;
        if (typeof p.enabled === 'boolean') this.apiConfig.enabled = p.enabled;
      } catch (e) {}
    }

    _saveApiConfig() {
      try {
        localStorage.setItem(ADA_API_PREFS_KEY, JSON.stringify(this.apiConfig));
      } catch (e) {}
    }

    getApiConfig() {
      return {
        ...this.apiConfig,
        active: this.hasApiConfigured()
      };
    }

    getDefaultModel(provider) {
      return DEFAULT_API_MODELS[provider] || DEFAULT_API_MODELS.gemini;
    }

    setApiConfig(partial = {}) {
      const prevProvider = this.apiConfig.provider;
      if (typeof partial.provider === 'string') this.apiConfig.provider = partial.provider;
      if (typeof partial.apiKey === 'string') this.apiConfig.apiKey = partial.apiKey.trim();
      if (typeof partial.endpoint === 'string') this.apiConfig.endpoint = partial.endpoint.trim();
      if (typeof partial.enabled === 'boolean') this.apiConfig.enabled = partial.enabled;
      if (typeof partial.model === 'string') {
        this.apiConfig.model = partial.model.trim() || this.getDefaultModel(this.apiConfig.provider);
      } else if (this.apiConfig.provider !== prevProvider) {
        this.apiConfig.model = this.getDefaultModel(this.apiConfig.provider);
      }
      this._saveApiConfig();
      this.syncStatusBadge();
    }

    hasApiConfigured() {
      if (!this.apiConfig.enabled) return false;
      if (this.apiConfig.provider === 'custom') return Boolean(this.apiConfig.endpoint);
      return Boolean(this.apiConfig.apiKey);
    }

    syncStatusBadge() {
      const el = document.getElementById('ai-status-text');
      const banner = document.getElementById('ai-api-connect-banner');
      const cfgBtn = document.getElementById('btn-ai-api-cfg');
      const active = this.hasApiConfigured();
      if (el) {
        if (active) {
          const provLabel = { gemini: 'Gemini', openai: 'OpenAI', groq: 'Groq', openrouter: 'OpenRouter', custom: 'API Local/Custom' }[this.apiConfig.provider] || 'API';
          el.textContent = `🟢 Conectada vía ${provLabel} (${this.apiConfig.model})`;
        } else {
          el.textContent = 'Modo Curricular Local (conecta Gemini en 🔑)';
        }
      }
      if (banner) {
        banner.style.display = active ? 'none' : 'flex';
      }
      if (cfgBtn) {
        cfgBtn.textContent = active ? '🟢 API Lista' : '🔑 API Gemini';
      }
    }

    /**
     * Inyecta los estilos visuales del panel y construye su estructura DOM
     */
    _initUI() {
      this._buildPanelDOM();
      this._setupKeyboardShortcuts();
    }

    /**
     * Enlaza los controles existentes en index.html (#btn-ai-tutor, #ai-tutor-panel, #ai-form)
     */
    _buildPanelDOM() {
      const panel = document.getElementById('ai-tutor-panel');
      this.panelElement = panel;
      this.messagesContainer = document.getElementById('ai-messages');
      this.closeButton = document.getElementById('btn-ai-close');
      this.toggleButton = document.getElementById('btn-ai-tutor');
      this.form = document.getElementById('ai-form');
      this.input = document.getElementById('ai-input');

      if (this.toggleButton && !this.toggleButton._bound) {
        this.toggleButton._bound = true;
        this.toggleButton.addEventListener('click', () => {
          if (this.isVisible()) this.hideHint();
          else this.openPanel();
        });
      }

      if (this.closeButton && !this.closeButton._bound) {
        this.closeButton._bound = true;
        this.closeButton.addEventListener('click', () => this.hideHint());
      }

      if (this.form && !this.form._bound) {
        this.form._bound = true;
        this.form.addEventListener('submit', (e) => {
          e.preventDefault();
          this._handleUserSubmission(this.input?.value || '');
        });
      }

      const openCfgBtn = document.getElementById('btn-ai-api-cfg');
      if (openCfgBtn && !openCfgBtn._bound) {
        openCfgBtn._bound = true;
        openCfgBtn.addEventListener('click', () => {
          window.TIQuest?.settings?.openModal?.('ai');
        });
      }

      const bannerCfgBtn = document.getElementById('btn-ai-connect-banner');
      if (bannerCfgBtn && !bannerCfgBtn._bound) {
        bannerCfgBtn._bound = true;
        bannerCfgBtn.addEventListener('click', () => {
          window.TIQuest?.settings?.openModal?.('ai');
        });
      }

      document.querySelectorAll('[data-ai-quick]').forEach((btn) => {
        if (btn._bound) return;
        btn._bound = true;
        btn.addEventListener('click', () => {
          const prompt = btn.getAttribute('data-ai-quick');
          if (prompt) this._handleUserSubmission(prompt);
        });
      });

      this.syncStatusBadge();
    }

    async _handleUserSubmission(rawText) {
      const q = (rawText || '').trim();
      if (!q) return;
      this._appendMessage(q, 'user');
      if (this.input) this.input.value = '';

      // 1. Filtro estricto previo (obscenidades / seguridad / fuera de tema)
      const guard = this._checkSafetyAndScope(q);
      if (!guard.allowed) {
        this._appendMessage(guard.reply, 'system', true);
        return;
      }

      // 2. Si hay API configurada, usar LLM con contexto completo de TI Quest; si falla, respaldo local
      if (this.hasApiConfigured()) {
        const pendingEl = this._appendMessage('⏳ *Ada está redactando tu respuesta vía API...*', 'system', false);
        try {
          const apiReply = await this._askConfiguredApi(q);
          if (pendingEl && pendingEl.parentNode) pendingEl.remove();
          this.history.push({ role: 'user', text: q }, { role: 'assistant', text: apiReply });
          if (this.history.length > 12) this.history = this.history.slice(-12);
          this._appendMessage(apiReply, 'system', true);
          return;
        } catch (err) {
          if (pendingEl && pendingEl.parentNode) pendingEl.remove();
          const localFallback = this._answerCuratedQuestion(q);
          this._appendMessage(
            `${localFallback}\n\n*(Nota técnica: no se pudo conectar con tu API configurada: ${err?.message || 'Error de red/clave'}, respondido con mi base local.)*`,
            'system',
            true
          );
          return;
        }
      }

      const reply = this._answerCuratedQuestion(q);
      this.history.push({ role: 'user', text: q }, { role: 'assistant', text: reply });
      if (this.history.length > 12) this.history = this.history.slice(-12);
      this._appendMessage(reply, 'system', true);
    }

    _checkSafetyAndScope(raw) {
      const normalized = (raw || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');

      for (const pat of OBSCENE_PATTERNS) {
        if (pat.test(normalized) || pat.test(raw)) {
          return {
            allowed: false,
            reason: 'obscene',
            reply: '🛡️ **Límite de convivencia:** Soy Ada, tu guía educativa de TI Quest. No respondo mensajes obscenos, ofensivos ni solicitudes dañinas. Podemos continuar con cualquiera de los 6 módulos de tecnología o el uso de la plataforma.'
          };
        }
      }

      if (GREETING_PATTERN.test(normalized.trim())) {
        return { allowed: true };
      }

      const hasDomainHit = TIQUEST_DOMAIN_KEYWORDS.some((kw) => normalized.includes(kw));
      const hasStrongOfftopic = OFFTOPIC_STRONG_PATTERNS.some((pat) => pat.test(normalized));

      if (hasStrongOfftopic && !hasDomainHit) {
        return {
          allowed: false,
          reason: 'offtopic',
          reply: '🧭 **Enfoque TI Quest:** Mi asistencia se limita exclusivamente a los temas de computación (Historia, Hardware, Sistemas Operativos, Redes, Programación PSeInt/Python y Ciberseguridad), la ayuda para usar TI Quest y la configuración de la API/voz. ¿Sobre cuál de estas áreas te ayudo?'
        };
      }

      if (!hasDomainHit && !this.hasApiConfigured() && normalized.split(/\s+/).length >= 6) {
        return {
          allowed: false,
          reason: 'offtopic',
          reply: '🧭 **Consulta fuera de ámbito:** Estoy enfocada únicamente en ayudarte con **TI Quest** (sus 6 áreas de tecnología, talleres 3D, Campus FIE, quizzes, cápsulas, audio y API). Formula tu pregunta sobre alguno de esos temas o conecta tu **Gemini API** en **🔑 API Gemini**.'
        };
      }

      return { allowed: true };
    }

    _getRuntimeContextSummary() {
      const sec = window.TIQuest?.nav?.currentSection || 'section-home';
      const topic = window.TIQuest?.curriculum?.activeTopicId || 'ninguno';
      const level = window.TIQuest?.curriculum?.activeLevel || 'Novato';
      const lab = window.TIQuest?.labs?.activeLabId || 'ninguno';
      return `Sección visible actual: ${sec} | Área curricular activa: ${topic} (${level}) | Taller activo: ${lab}.`;
    }

    _mapHttpApiError(providerLabel, status, usedModel, detailMsg = '') {
      const cleanDetail = detailMsg ? ` (${detailMsg.slice(0, 110)})` : '';
      if (status === 400 || status === 401 || status === 403) {
        return `${providerLabel}: API Key inválida, mal copiada o restringida (HTTP ${status}). Verifica en Google AI Studio que tu clave empiece con "AIza..." sin espacios${cleanDetail}.`;
      }
      if (status === 404) {
        return `${providerLabel}: el modelo "${usedModel}" no existe o no está disponible (HTTP 404). Selecciona "gemini-2.5-flash" o "gemini-2.0-flash" en Configuración.`;
      }
      if (status === 429) {
        return `${providerLabel}: cuota gratuita por minuto alcanzada (HTTP 429). Espera ~60 segundos o cambia temporalmente a "gemini-2.0-flash".`;
      }
      if (status >= 500) {
        return `${providerLabel}: servidor temporalmente saturado (HTTP ${status}). Intenta de nuevo en unos segundos.`;
      }
      return `${providerLabel} HTTP ${status}${cleanDetail}`;
    }

    async _askConfiguredApi(userQuestion) {
      const { provider, apiKey, model, endpoint } = this.apiConfig;
      const runtimeCtx = this._getRuntimeContextSummary();
      const systemFull = `${TIQUEST_SYSTEM_PROMPT}\nCONTEXTO ACTUAL DEL USUARIO: ${runtimeCtx}`;

      if (provider === 'gemini') {
        const usedModel = model || DEFAULT_API_MODELS.gemini;
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(usedModel)}:generateContent?key=${encodeURIComponent(apiKey)}`;
        const contents = this.history.slice(-6).map((m) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.text }]
        }));
        contents.push({ role: 'user', parts: [{ text: userQuestion }] });

        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemFull }] },
            contents,
            generationConfig: { temperature: 0.45, maxOutputTokens: 450 }
          })
        });
        if (!res.ok) {
          let errDetail = '';
          try {
            const errJson = await res.json();
            errDetail = errJson?.error?.message || '';
          } catch (_) {}
          throw new Error(this._mapHttpApiError('Gemini API', res.status, usedModel, errDetail));
        }
        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('\n').trim();
        if (!text) throw new Error('Gemini devolvió una respuesta vacía (revisa si el filtro bloqueó la consulta).');
        return text;
      }

      const urlMap = {
        openai: 'https://api.openai.com/v1/chat/completions',
        groq: 'https://api.groq.com/openai/v1/chat/completions',
        openrouter: 'https://openrouter.ai/api/v1/chat/completions',
        custom: endpoint
      };
      const targetUrl = urlMap[provider] || urlMap.openai;
      if (!targetUrl) throw new Error('Falta URL del endpoint API personalizado.');
      const usedModel = model || this.getDefaultModel(provider);

      const messages = [
        { role: 'system', content: systemFull },
        ...this.history.slice(-6).map((m) => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: m.text })),
        { role: 'user', content: userQuestion }
      ];

      const headers = { 'Content-Type': 'application/json' };
      if (apiKey) headers.Authorization = `Bearer ${apiKey}`;

      const res = await fetch(targetUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model: usedModel,
          messages,
          temperature: 0.45,
          max_tokens: 450
        })
      });
      if (!res.ok) {
        let errDetail = '';
        try {
          const errJson = await res.json();
          errDetail = errJson?.error?.message || '';
        } catch (_) {}
        throw new Error(this._mapHttpApiError(`API (${provider})`, res.status, usedModel, errDetail));
      }
      const data = await res.json();
      const text = data?.choices?.[0]?.message?.content?.trim();
      if (!text) throw new Error('Respuesta vacía de la API configurada.');
      return text;
    }

    async testApiConnection() {
      if (!this.hasApiConfigured()) {
        return { ok: false, message: 'Ingresa primero tu API Key (o URL personalizada).' };
      }
      try {
        const reply = await this._askConfiguredApi('Preséntate brevemente en una oración como Ada de TI Quest.');
        return { ok: true, message: reply };
      } catch (err) {
        return { ok: false, message: err?.message || 'Error al probar conexión API' };
      }
    }

    openPanel() {
      if (!this.panelElement) this._buildPanelDOM();
      if (this.panelElement) {
        this.panelElement.classList.add('active');
        this.panelElement.setAttribute('aria-hidden', 'false');
      }
    }

    _appendMessage(text, role = 'system', withSpeak = false) {
      if (!this.messagesContainer) return;
      const div = document.createElement('div');
      div.className = `ai-message ${role === 'user' ? 'ai-message-user' : 'ai-message-system'}`;
      div.innerHTML = this._formatHintHTML(text);
      if (withSpeak) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-secondary btn-sm mt-1';
        btn.style.display = 'block';
        btn.textContent = '🔊 Escuchar';
        btn.addEventListener('click', () => {
          const clean = text.replace(/[*_#`~]/g, '').replace(/\n+/g, ' ').trim();
          window.TIQuest?.tts?.speak(clean);
        });
        div.appendChild(btn);
      }
      this.messagesContainer.appendChild(div);
      this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
      return div;
    }

    _answerCuratedQuestion(raw) {
      const q = (raw || '').toLowerCase();

      if (GREETING_PATTERN.test(q.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim())) {
        return '¡Hola, explorador! Soy **Ada**, tu guía de **TI Quest**. Puedo ayudarte con las 6 áreas (Historia, Hardware, Sistemas Operativos, Redes, Programación PSeInt/Python y Ciberseguridad), explicarte cómo usar los talleres 3D, Campus FIE, cápsulas o quizzes, y conectarme mediante API en **⚙️ Configuración → Guía Ada (API)**.';
      }

      if (q.includes('api') || q.includes('gemini') || q.includes('openai') || q.includes('groq') || q.includes('openrouter') || q.includes('ollama')) {
        const estado = this.hasApiConfigured()
          ? `Actualmente estoy conectada vía **${this.apiConfig.provider}** (${this.apiConfig.model}).`
          : 'Actualmente opero en **modo curricular local** (sin costo ni clave).';
        return `🤖 **Sobre mi API y voz natural:**\n${estado}\nPuedes conectar tu API key de **Google Gemini**, **OpenAI**, **Groq**, **OpenRouter** o un endpoint local (como Ollama) en **⚙️ Configuración → 🤖 Guía Ada (API)**.\nAdemás, en **⚙️ Configuración → 🎙️ Voz y narración** puedes activar voces naturales del navegador o una **API de Voz Neural** (OpenAI TTS / ElevenLabs) para que suene totalmente realista.`;
      }

      if (q.includes('pagina') || q.includes('página') || q.includes('tiquest') || q.includes('ayuda') || q.includes('como funciona') || q.includes('cómo funciona') || q.includes('usar') || q.includes('desbloquear') || q.includes('pdf') || q.includes('marco') || q.includes('campus')) {
        return '🧭 **Guía rápida de TI Quest:**\n• **Cursos (6 áreas):** lee las lecciones, escucha o exporta a **PDF**, mira la **🎬 Cápsula del tema**, aprueba la evaluación y completa su práctica para desbloquear niveles (**Novato → Intermedio → Avanzado → Experto**) y **marcos de avatar**.\n• **Talleres 3D:** Ensamblaje PC (20 piezas y presets), Cisco CLI, Ponchado RJ45, PSeInt↔Python, Caza de Bugs y Fortaleza Digital.\n• **Explora más:** Quizzes y Misiones, Arcade de Minijuegos, Campus FIE 3D (RV 1ª/3ª persona), Modelos RA y Museo de SO con sonidos reales.\n• **Personalización (⚙️):** ajusta Voz natural/API, sonidos por categoría, fuente, tema visual y conexión API de Ada.';
      }

      if (q.includes('voz') || q.includes('tts') || q.includes('robot') || q.includes('sonido')) {
        return '🎙️ **Voz Natural y Sonidos Reales:**\nEn el botón **⚙️ Configuración** (arriba a la derecha) → **🎙️ Voz y narración** puedes elegir voces *Natural / Online*, cambiar la cadencia y tono, o activar **Voz Neural por API** (OpenAI / ElevenLabs) para una narración humana. En la pestaña **🔊 Sonidos** controlas qué efectos escuchar.';
      }

      if (q.includes('pseint') || q.includes('python') || q.includes('escribir') || q.includes('leer') || q.includes('while') || q.includes('for') || q.includes('bug')) {
        return '💻 **Programación (PSeInt ↔ Python):**\n`Escribir` equivale a `print()`, `Leer` a `input()` (usa `int(input())` para números), `Si/Sino` a `if/elif/else` con `:` e indentación de 4 espacios, y `Mientras` a `while` (asegura actualizar la variable para evitar ciclos infinitos).';
      }
      if (q.includes('rj45') || q.includes('t568') || q.includes('cable') || q.includes('cisco') || q.includes('ping') || q.includes('router') || q.includes('switch') || q.includes('subred')) {
        return '🌐 **Redes y Cableado:**\nEl switch une equipos en la misma LAN; el router une subredes distintas y sus interfaces requieren `ip address` + `no shutdown`. En RJ45, `T568B` ordena: BN, N, BV, A, BA, V, BM, M; `T568A` intercambia los pares verde y naranja.';
      }
      if (q.includes('cpu') || q.includes('ram') || q.includes('ssd') || q.includes('placa') || q.includes('fuente') || q.includes('psu') || q.includes('hardware') || q.includes('post')) {
        return this._getHardwareDeduction(q, q);
      }
      if (q.includes('linux') || q.includes('windows') || q.includes('distro') || q.includes('permiso') || q.includes('proceso') || q.includes('kernel')) {
        return this._getOSDeduction(q, q);
      }
      if (q.includes('phishing') || q.includes('clave') || q.includes('contrase') || q.includes('mfa') || q.includes('entrop')) {
        return '🛡️ **Ciberseguridad:**\nDesconfía de urgencias artificiales y dominios alterados. Para contraseñas, prioriza longitud (≥12), unicidad con gestor y segundo factor (MFA). La fórmula `H = L × log2(N)` solo aplica a cadenas uniformemente aleatorias.';
      }
      if (q.includes('eniac') || q.includes('historia') || q.includes('arpanet') || q.includes('web')) {
        return this._getHistoryDeduction(q, q);
      }
      return this._generateDeductiveHint({ question: q });
    }

    _setupKeyboardShortcuts() {
      window.addEventListener('keydown', (ev) => {
        if (ev.key === 'Escape' && this.isVisible()) {
          this.hideHint();
        }
      });
    }

    /**
     * Muestra el panel con la pista deducida según el contexto educativo
     */
    showHint(context = {}) {
      this._buildPanelDOM();
      this.currentContext = context;
      const hintText = this._generateDeductiveHint(context);
      this.currentHint = hintText;
      this._appendMessage(hintText, 'system', true);
      this.openPanel();
      if (window.TIQuest?.audio?.playEffect) {
        window.TIQuest.audio.playEffect('click');
      }
    }

    hideHint() {
      if (this.panelElement) {
        this.panelElement.classList.remove('active');
        this.panelElement.setAttribute('aria-hidden', 'true');
      }
      if (window.TIQuest?.tts?.stop) {
        window.TIQuest.tts.stop();
      }
    }

    /**
     * Comprueba si el panel está visible actualmente
     */
    isVisible() {
      return !!(this.panelElement && this.panelElement.classList.contains('active'));
    }

    /**
     * Reproduce la pista actual a través del motor TTS
     */
    _speakCurrentHint() {
      if (!this.currentHint) return;

      // Limpiar etiquetas de formato Markdown para que la voz fluya con naturalidad
      const spokenText = this.currentHint
        .replace(/[*_#`~]/g, '')
        .replace(/\n+/g, ' ')
        .trim();

      if (window.TIQuest && window.TIQuest.tts && typeof window.TIQuest.tts.speak === 'function') {
        window.TIQuest.tts.speak(spokenText);
      } else {
        console.warn('Motor TTS no disponible para lectura de pista.');
      }
    }

    /**
     * Formatea el texto de la pista para presentación HTML
     */
    _formatHintHTML(text) {
      let html = (text || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

      // Negritas **texto**
      html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
      // Énfasis *texto*
      html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
      // Saltos de línea dobles y simples
      html = html.replace(/\n\n/g, '<br><br>').replace(/\n/g, '<br>');

      return html;
    }

    /* =========================================================================
       GENERADOR DE PISTAS DEDUCTIVAS Y PEDAGÓGICAS
       ========================================================================= */

    /**
     * Genera una explicación deductiva que guía sin revelar la solución
     */
    _generateDeductiveHint(ctx) {
      const greetings = [
        '¡Hola, explorador! Analicemos este desafío con lógica detectivesca:',
        '¡Saludos, especialista! Te daré una clave para deducir la respuesta correcta:',
        '¡Desafío interesante! Usemos el pensamiento crítico para resolverlo:',
        '¡No te preocupes! Razonemos juntos sobre los fundamentos técnicos:'
      ];
      const randomGreeting = greetings[Math.floor(Math.random() * greetings.length)];

      // 1. Si el contexto ya incluye una pista pedagógica explícita, enriquecerla
      if (ctx.hint && ctx.hint.trim().length > 0) {
        return `${randomGreeting}\n\n💡 **Pista orientadora:**\n${ctx.hint}\n\n*Pregúntate:* ¿Cuál de las opciones se alinea con este principio fundamental?`;
      }

      // 2. Extracción de variables de contexto
      const topic = (ctx.topic || '').toLowerCase();
      const question = (ctx.question || '').toLowerCase();
      const answer = (ctx.correctAnswer || '').toLowerCase();
      const type = ctx.type || 'minigame';

      // 3. Banco de conocimiento contextual por área temática
      const topicGuides = {
        hardware: this._getHardwareDeduction(question, answer),
        software: this._getSoftwareDeduction(question, answer),
        os: this._getOSDeduction(question, answer),
        networks: this._getNetworksDeduction(question, answer),
        security: this._getSecurityDeduction(question, answer),
        history: this._getHistoryDeduction(question, answer),
        phishing: this._getPhishingDeduction(question, answer),
        passwords: this._getPasswordsDeduction(question, answer)
      };

      if (topicGuides[topic]) {
        return `${randomGreeting}\n\n${topicGuides[topic]}`;
      }

      // 4. Estrategia según el tipo de actividad (Matching / Ordenamiento / Pregunta general)
      if (type === 'minigame') {
        if (question.includes('orden') || question.includes('secuencia') || question.includes('pasos')) {
          return `${randomGreeting}\n\n🔄 **Secuencia lógica:**\nRecuerda el orden natural de arranque o procesamiento: el hardware debe inicializarse a nivel físico y verificar voltajes (POST) antes de que el cargador pueda transferir el control al kernel en memoria.`;
        }
        if (question.includes('emparej') || question.includes('relacion') || question.includes('unir')) {
          return `${randomGreeting}\n\n🧩 **Clave de asociación:**\nEmpieza por el elemento que reconozcas con absoluta seguridad. Clasifica cada opción por su propósito principal (almacenar, procesar, comunicar o proteger) y descarta los que no pertenezcan a esa categoría.`;
        }
      }

      // 5. Deducción genérica basada en palabras clave de la pregunta
      if (question.includes('memoria') || question.includes('ram') || question.includes('rom')) {
        return `${randomGreeting}\n\n🧠 **Memoria y Persistencia:**\nDistingue si los datos necesitan sobrevivir a un apagado de energía (no volátil como disco o ROM) o si requieren velocidad extrema para operaciones inmediatas de la CPU (volátil como la RAM).`;
      }

      if (question.includes('ip') || question.includes('puerto') || question.includes('protocolo')) {
        return `${randomGreeting}\n\n🌐 **Direccionamiento en Red:**\nRecuerda que una dirección IP ubica una máquina en la red lógica, mientras que el número de puerto determina a qué aplicación o servicio específico deben entregarse los paquetes.`;
      }

      // Guía predeterminada reflexiva
      return `${randomGreeting}\n\n💡 **Análisis de descarte:**\nLee con atención lo que se te pide. Identifica la función primordial del concepto y descarta las opciones que correspondan a capas o componentes totalmente diferentes. ¡Tienes los conocimientos para deducirlo!`;
    }

    _getHardwareDeduction(question, answer) {
      if (answer.includes('cpu') || question.includes('procesador')) {
        return '⚙️ **El Núcleo Operativo:**\nPiensa en el componente encargado de decodificar y ejecutar el ciclo de instrucciones de máquina (Fetch-Decode-Execute), coordinando los cálculos aritméticos y lógicos a millones de ciclos por segundo.';
      }
      if (answer.includes('ram') || question.includes('ram')) {
        return '⚡ **Almacenamiento Temporal de Alta Velocidad:**\nConsidera qué elemento retiene temporalmente el código y las variables de los programas que están ejecutándose en este instante, pero cuyos datos se desvanecen por completo al desconectar la corriente eléctrica.';
      }
      if (answer.includes('gpu') || question.includes('gráfic') || question.includes('video')) {
        return '🎨 **Cálculo Paralelo Masivo:**\nEnfócate en la arquitectura compuesta por miles de núcleos simultáneos, especializada en cálculos matriciales para renderizar píxeles, polígonos 3D y modelos de inteligencia artificial.';
      }
      if (answer.includes('placa') || answer.includes('motherboard') || question.includes('madre')) {
        return '🔌 **La Plataforma Interconectora:**\nReflexiona sobre el circuito impreso troncal que alberga los buses de comunicación, las líneas de energía, los slots PCIe y permite que todos los componentes dialoguen entre sí.';
      }
      if (answer.includes('ssd') || answer.includes('disco') || answer.includes('hdd')) {
        return '💾 **Persistencia Masiva:**\nAnaliza la diferencia entre la memoria volátil de trabajo y el dispositivo donde residen tus archivos, programas y sistema operativo de manera duradera y permanente.';
      }
      return '🛠️ **Fundamentos de Hardware:**\nClasifica el componente según su rol en la arquitectura von Neumann: ¿es entrada, procesamiento, almacenamiento o salida?';
    }

    _getSoftwareDeduction(question, answer) {
      if (question.includes('sistema') || answer.includes('sistema')) {
        return '💻 **Software de Sistema:**\nEs la capa que opera más cerca del metal, actuando como intermediario indispensable entre el hardware físico y las aplicaciones del usuario.';
      }
      if (question.includes('licencia') || question.includes('código') || question.includes('open source')) {
        return '📜 **Libertades y Licencias:**\nAnaliza si el usuario tiene permiso legal para auditar, modificar y redistribuir el código fuente libremente (Open Source) o si solo tiene una licencia restringida de uso ejecutable (propietario).';
      }
      return '📂 **Capas de Software:**\nRecuerda la separación de responsabilidades: los controladores administran periféricos, el sistema operativo coordina recursos y las aplicaciones resuelven tareas del usuario.';
    }

    _getOSDeduction(question, answer) {
      if (question.includes('proceso') || question.includes('hilo')) {
        return '⏱️ **Planificación y Concurrencia:**\nEl planificador (scheduler) del sistema operativo decide qué proceso toma la CPU en cada milisegundo mediante algoritmos como Round Robin o prioridades para dar la sensación de multitarea perfecta.';
      }
      if (question.includes('kernel') || question.includes('núcleo')) {
        return '🛡️ **El Corazón del SO:**\nPiensa en la parte que se carga permanentemente en memoria y goza de privilegios máximos (Ring 0) para controlar el hardware y gestionar las llamadas al sistema (syscalls).';
      }
      if (question.includes('archivo') || question.includes('ntfs') || question.includes('ext4')) {
        return '🗂️ **Sistemas de Archivos:**\nConsidera la estructura lógica encargada de indexar, organizar y aplicar permisos de seguridad a los bloques de datos almacenados en los discos.';
      }
      return '🖥️ **Gestión de Recursos:**\nEl sistema operativo es ante todo un árbitro de recursos: administra el tiempo de CPU, el espacio de memoria RAM y el acceso a dispositivos de entrada/salida.';
    }

    _getNetworksDeduction(question, answer) {
      if (question.includes('osi') || question.includes('capa')) {
        return '📶 **Jerarquía de Capas:**\nRecuerda el principio de encapsulación: los datos viajan desde la capa de aplicación superior descendiendo por transporte (segmentos), red (paquetes con IP) y enlace (tramas con MAC) hasta el medio físico.';
      }
      if (question.includes('router') || question.includes('enrutador')) {
        return '🧭 **Enrutamiento Lógico:**\nOpera en la Capa 3 de Red. Su misión no es solo reenviar señales, sino determinar la mejor ruta entre diferentes subredes utilizando tablas de enrutamiento y direcciones IP.';
      }
      if (question.includes('switch') || question.includes('conmutador')) {
        return '🔀 **Conmutación Local:**\nOpera en la Capa 2 de Enlace. Utiliza su tabla CAM para aprender direcciones MAC de los dispositivos conectados en la misma red local (LAN).';
      }
      return '🌐 **Comunicaciones Digitales:**\nVerifica si el problema trata de direccionamiento global (IP), identificación física local (MAC) o canal de aplicación (puerto TCP/UDP).';
    }

    _getSecurityDeduction(question, answer) {
      if (question.includes('cia') || question.includes('triada')) {
        return '🛡️ **La Triada de Seguridad (CIA):**\nEvalúa los 3 pilares: Confidencialidad (privacidad contra accesos no autorizados), Integridad (exactitud sin modificaciones maliciosas) y Disponibilidad (sistemas operativos cuando se necesiten).';
      }
      if (question.includes('cifrado') || question.includes('cripto')) {
        return '🔐 **Criptografía Aplicada:**\nSi ambas partes usan la misma llave secreta, es simétrico (como AES). Si se utiliza un par de llaves pública y privada matemáticamente vinculadas, es asimétrico (como RSA o ECC).';
      }
      return '🔒 **Higiene de Seguridad:**\nRecuerda el principio del menor privilegio: ningún usuario o software debe poseer más permisos de los estrictamente necesarios para su labor.';
    }

    _getPhishingDeduction(question, answer) {
      return '🎣 **Ingeniería Social y Phishing:**\nLos atacantes se aprovechan del factor humano. Observa siempre si el mensaje genera una urgencia artificial ("su cuenta será cancelada"), errores en el dominio web remitente o enlaces que no coinciden con la institución oficial.';
    }

    _getPasswordsDeduction(question, answer) {
      return '🔑 **Fuerza de Autenticación:**\nLa longitud de una contraseña aporta exponencialmente más resistencia al descifrado por fuerza bruta que los cambios esporádicos. Complementar con un segundo factor (MFA) bloquea la inmensa mayoría de ataques.';
    }

    _getHistoryDeduction(question, answer) {
      return '⏳ **Evolución Histórica:**\nRecuerda el salto generacional: las válvulas de vacío de los años 40 dieron paso a los transistores en los 50, a los circuitos integrados en los 60 y a los microprocesadores en los 70 que dieron origen a la informática personal.';
    }
  }

  // Instanciar y registrar en el espacio global
  window.TIQuest.AITutor = AITutor;
  window.TIQuest.tutor = new AITutor();
})();
