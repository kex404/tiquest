/**
 * TI Quest - Tutor de Inteligencia Artificial (AI Tutor)
 * Sistema de pistas pedagógicas y deductivas para minijuegos y Quests.
 * Guía al estudiante mediante razonamiento lógico sin revelar respuestas directas.
 */

(function () {
  'use strict';

  // Asegurar espacio de nombres global
  window.TIQuest = window.TIQuest || {};

  class AITutor {
    constructor() {
      this.currentHint = '';
      this.currentContext = null;
      this.panelElement = null;
      this.messageElement = null;
      this.speakButton = null;
      this.closeButton = null;

      // Inyectar estilos y crear panel dinámico
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => this._initUI());
      } else {
        this._initUI();
      }
    }

    /**
     * Inyecta los estilos visuales del panel y construye su estructura DOM
     */
    _initUI() {
      this._injectStyles();
      this._buildPanelDOM();
      this._setupKeyboardShortcuts();
    }

    /**
     * Inyecta hojas de estilo CSS para garantizar transiciones fluidas y diseño profesional
     */
    _injectStyles() {
      if (document.getElementById('ai-tutor-styles')) return;

      const style = document.createElement('style');
      style.id = 'ai-tutor-styles';
      style.textContent = `
        /* Panel del Tutor IA */
        .ai-panel {
          position: fixed;
          top: 0;
          right: 0;
          bottom: 0;
          width: 380px;
          max-width: 90vw;
          background: #111827;
          color: #f3f4f6;
          box-shadow: -8px 0 25px rgba(0, 0, 0, 0.45);
          z-index: 99999;
          transform: translateX(100%);
          transition: transform 0.35s cubic-bezier(0.16, 1, 0.3, 1);
          display: flex;
          flex-direction: column;
          border-left: 2px solid #3b82f6;
          font-family: system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
          box-sizing: border-box;
        }

        .ai-panel * {
          box-sizing: border-box;
        }

        .ai-panel.active {
          transform: translateX(0);
        }

        .ai-panel-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px 20px;
          background: #1f2937;
          border-bottom: 1px solid #374151;
        }

        .ai-avatar {
          font-size: 26px;
          margin-right: 10px;
          animation: ai-pulse 2s infinite ease-in-out;
          display: inline-block;
        }

        .ai-title {
          font-size: 17px;
          font-weight: 700;
          color: #60a5fa;
          flex: 1;
        }

        .ai-close {
          background: transparent;
          border: none;
          color: #9ca3af;
          font-size: 20px;
          cursor: pointer;
          padding: 4px 8px;
          border-radius: 6px;
          transition: background 0.2s, color 0.2s;
        }

        .ai-close:hover {
          background: #374151;
          color: #ffffff;
        }

        .ai-panel-body {
          padding: 22px 20px;
          overflow-y: auto;
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        .ai-message {
          line-height: 1.65;
          font-size: 15px;
          color: #e5e7eb;
          background: #1f2937;
          padding: 18px;
          border-radius: 12px;
          border: 1px solid #374151;
        }

        .ai-message strong {
          color: #93c5fd;
        }

        .ai-message em {
          color: #fcd34d;
          font-style: normal;
        }

        .ai-message ul {
          margin: 10px 0 0 0;
          padding-left: 20px;
        }

        .ai-message li {
          margin-bottom: 6px;
        }

        .ai-speak {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          background: #2563eb;
          color: #ffffff;
          border: none;
          padding: 12px 18px;
          font-size: 15px;
          font-weight: 600;
          border-radius: 8px;
          cursor: pointer;
          transition: background 0.2s, transform 0.1s;
          box-shadow: 0 4px 12px rgba(37, 99, 235, 0.35);
        }

        .ai-speak:hover {
          background: #1d4ed8;
          transform: translateY(-1px);
        }

        .ai-speak:active {
          transform: translateY(0);
        }

        @keyframes ai-pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.12); }
        }
      `;
      document.head.appendChild(style);
    }

    /**
     * Construye o recupera los elementos del DOM del panel
     */
    _buildPanelDOM() {
      let panel = document.getElementById('ai-panel');

      if (!panel) {
        panel = document.createElement('div');
        panel.className = 'ai-panel';
        panel.id = 'ai-panel';
        panel.setAttribute('role', 'complementary');
        panel.setAttribute('aria-label', 'Tutor de Inteligencia Artificial');

        panel.innerHTML = `
          <div class="ai-panel-header">
            <span class="ai-avatar">🤖</span>
            <span class="ai-title">Tutor IA - Pista</span>
            <button class="ai-close" id="ai-close" aria-label="Cerrar panel de ayuda">✕</button>
          </div>
          <div class="ai-panel-body">
            <div class="ai-message" id="ai-message"></div>
            <button class="btn btn-primary ai-speak" id="ai-speak">🔊 Escuchar pista</button>
          </div>
        `;

        document.body.appendChild(panel);
      }

      this.panelElement = panel;
      this.messageElement = panel.querySelector('#ai-message');
      this.closeButton = panel.querySelector('#ai-close');
      this.speakButton = panel.querySelector('#ai-speak');

      if (this.closeButton) {
        this.closeButton.onclick = () => this.hideHint();
      }

      if (this.speakButton) {
        this.speakButton.onclick = () => this._speakCurrentHint();
      }
    }

    /**
     * Atajos de teclado para accesibilidad (ej. ESC para cerrar)
     */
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

      // Generar la pista deductiva
      const hintText = this._generateDeductiveHint(context);
      this.currentHint = hintText;

      // Renderizar texto formateado en el panel
      if (this.messageElement) {
        this.messageElement.innerHTML = this._formatHintHTML(hintText);
      }

      // Deslizar panel hacia la pantalla
      if (this.panelElement) {
        this.panelElement.classList.add('active');
      }

      // Reproducir sonido sutil de apertura
      if (window.TIQuest && window.TIQuest.audio && typeof window.TIQuest.audio.playEffect === 'function') {
        window.TIQuest.audio.playEffect('click');
      }
    }

    /**
     * Oculta el panel del tutor IA
     */
    hideHint() {
      if (this.panelElement) {
        this.panelElement.classList.remove('active');
      }

      // Detener cualquier locución en curso al cerrar
      if (window.TIQuest && window.TIQuest.tts && typeof window.TIQuest.tts.stop === 'function') {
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
