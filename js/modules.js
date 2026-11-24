/**
 * TI QUEST - modules.js
 * Módulos Educativos 1 y 2, y Galería Multimedia
 * Desarrollado para la plataforma educativa TI Quest
 */

(function () {
  'use strict';

  window.TIQuest = window.TIQuest || {};

  // Helpers seguros para integración con API global
  function safePlaySound(soundId) {
    if (window.TIQuest.audio && typeof window.TIQuest.audio.play === 'function') {
      window.TIQuest.audio.play(soundId);
    } else if (window.TIQuest.audio && typeof window.TIQuest.audio.playEffect === 'function') {
      window.TIQuest.audio.playEffect(soundId);
    } else {
      console.log('[TIQuest Audio] Reproduciendo sonido:', soundId);
    }
  }

  function safePlayEffect(effectId) {
    if (window.TIQuest.audio && typeof window.TIQuest.audio.playEffect === 'function') {
      window.TIQuest.audio.playEffect(effectId);
    } else {
      console.log('[TIQuest Audio] Efecto:', effectId);
    }
  }

  function safeSpeak(text) {
    if (window.TIQuest.tts && typeof window.TIQuest.tts.speak === 'function') {
      window.TIQuest.tts.speak(text);
    } else if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'es-ES';
      utterance.rate = 1.0;
      window.speechSynthesis.speak(utterance);
    } else {
      console.log('[TIQuest TTS] Texto a voz:', text);
    }
  }

  function safeNavigate(sectionId) {
    if (window.TIQuest.nav && typeof window.TIQuest.nav.navigateTo === 'function') {
      window.TIQuest.nav.navigateTo(sectionId);
    } else {
      const el = document.getElementById('section-' + sectionId);
      if (el) {
        document.querySelectorAll('section, .app-section').forEach(s => s.classList.add('hidden'));
        el.classList.remove('hidden');
      }
    }
  }

  function safeAddXP(amount, reason) {
    if (window.TIQuest.gamification && typeof window.TIQuest.gamification.addXP === 'function') {
      window.TIQuest.gamification.addXP(amount, reason);
    }
  }

  class ModulesRenderer {
    constructor() {
      this.currentM1Tab = 'timeline';
      this.currentM2Tab = 'networks';
      this.currentGalleryTab = 'os';
      this.packetStep = 0;
      this.phishingFound = new Set();
    }

    // =========================================================================
    // MÓDULO 1: HISTORIA, HARDWARE Y SISTEMAS OPERATIVOS
    // =========================================================================
    renderModule1() {
      const container = document.getElementById('section-module1');
      if (!container) return;

      container.innerHTML = `
        <div class="module-container">
          <!-- Cabecera del Módulo -->
          <div class="module-header bg-gradient-m1">
            <div class="module-header-content">
              <span class="module-badge">Módulo 1</span>
              <h1 class="module-title">Historia de la Computación, Hardware y Sistemas Operativos</h1>
              <p class="module-subtitle">
                Desde las válvulas termoiónicas de la ENIAC hasta las arquitecturas multinúcleo modernas y los entornos de escritorio que definieron generaciones.
              </p>
              <div class="module-meta-actions">
                <button class="tq-btn tq-btn-tts" id="m1-tts-intro-btn">
                  🔊 Escuchar Introducción
                </button>
              </div>
            </div>
          </div>

          <!-- Pestañas de Navegación del Módulo 1 -->
          <div class="module-subnav">
            <button class="subnav-tab ${this.currentM1Tab === 'timeline' ? 'active' : ''}" data-target="timeline">
              ⏳ Línea de Tiempo Interactiva
            </button>
            <button class="subnav-tab ${this.currentM1Tab === 'hardware' ? 'active' : ''}" data-target="hardware">
              ⚙️ Hardware Interno al Detalle
            </button>
            <button class="subnav-tab ${this.currentM1Tab === 'os-museum' ? 'active' : ''}" data-target="os-museum">
              🖥️ Museo Visual y Auditivo de SO
            </button>
          </div>

          <!-- Contenido de las Pestañas -->
          <div class="module-tab-content">
            <div id="m1-tab-timeline" class="subtab-panel ${this.currentM1Tab === 'timeline' ? 'active' : ''}">
              ${this.getTimelineHTML()}
            </div>
            <div id="m1-tab-hardware" class="subtab-panel ${this.currentM1Tab === 'hardware' ? 'active' : ''}">
              ${this.getHardwareHTML()}
            </div>
            <div id="m1-tab-os-museum" class="subtab-panel ${this.currentM1Tab === 'os-museum' ? 'active' : ''}">
              ${this.getOSMuseumHTML()}
            </div>
          </div>
        </div>
      `;

      this.attachModule1Events(container);
    }

    attachModule1Events(container) {
      // Intro TTS
      const introBtn = container.querySelector('#m1-tts-intro-btn');
      if (introBtn) {
        introBtn.addEventListener('click', () => {
          safeSpeak('Módulo 1: Historia de la Computación, Hardware y Sistemas Operativos. Recorre la línea de tiempo desde la ENIAC de 1945, explora cada componente del computador moderno y revive los sistemas operativos icónicos.');
        });
      }

      // Tab switcher
      container.querySelectorAll('.module-subnav .subnav-tab').forEach(btn => {
        btn.addEventListener('click', (e) => {
          safePlayEffect('click');
          const target = btn.getAttribute('data-target');
          this.currentM1Tab = target;
          container.querySelectorAll('.module-subnav .subnav-tab').forEach(b => b.classList.remove('active'));
          container.querySelectorAll('.subtab-panel').forEach(p => p.classList.remove('active'));
          btn.classList.add('active');
          const panel = container.querySelector(`#m1-tab-${target}`);
          if (panel) panel.classList.add('active');
        });
      });

      // TTS buttons en Línea de Tiempo
      container.querySelectorAll('.timeline-tts-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const text = btn.getAttribute('data-tts');
          if (text) safeSpeak(text);
        });
      });

      // Hardware cards TTS & interactive tabs
      container.querySelectorAll('.hw-tts-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const text = btn.getAttribute('data-tts');
          if (text) safeSpeak(text);
        });
      });

      container.querySelectorAll('.hw-subnav-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const card = btn.closest('.hw-card');
          const tabKey = btn.getAttribute('data-hwtab');
          card.querySelectorAll('.hw-subnav-btn').forEach(b => b.classList.remove('active'));
          card.querySelectorAll('.hw-tab-pane').forEach(p => p.classList.remove('active'));
          btn.classList.add('active');
          const targetPane = card.querySelector(`.hw-tab-pane[data-pane="${tabKey}"]`);
          if (targetPane) targetPane.classList.add('active');
        });
      });

      // OS Museum Audio & TTS
      container.querySelectorAll('.os-play-sound-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const soundId = btn.getAttribute('data-sound');
          safePlaySound(soundId);
          btn.classList.add('playing');
          setTimeout(() => btn.classList.remove('playing'), 1800);
        });
      });

      container.querySelectorAll('.os-tts-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const text = btn.getAttribute('data-tts');
          if (text) safeSpeak(text);
        });
      });
    }

    // --- HTML SUB-SECCIÓN A: Línea de Tiempo ---
    getTimelineHTML() {
      const events = [
        {
          year: "1945",
          era: "Primera Generación: Tubos de Vacío",
          title: "ENIAC: El Gigante Electrónico",
          paragraphs: [
            "La ENIAC (Electronic Numerical Integrator and Computer), desarrollada por John Mauchly y J. Presper Eckert en la Universidad de Pensilvania, fue la primera computadora electrónica de propósito general del mundo.",
            "Ocupaba una sala entera de 167 metros cuadrados, pesaba más de 30 toneladas métricas y contenía aproximadamente 18,000 tubos de vacío termoiónicos que consumían 150 kilovatios de potencia eléctrica. No almacenaba programas en memoria; se reprogramaba manualmente reconectando paneles de clavijas y cables de puente.",
            "Su capacidad de realizar 5,000 sumas por segundo revolucionó los cálculos de tablas balísticas y cálculos de física nuclear, marcando el nacimiento de la computación digital moderna."
          ],
          svg: `
            <svg class="timeline-svg" viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg">
              <rect x="10" y="10" width="140" height="100" rx="8" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/>
              <!-- Paneles de válvulas -->
              <rect x="25" y="25" width="25" height="40" rx="12" fill="#0f172a" stroke="#f59e0b" stroke-width="2"/>
              <circle cx="37.5" cy="40" r="6" fill="#f59e0b" opacity="0.8"/>
              <line x1="37.5" y1="25" x2="37.5" y2="65" stroke="#ef4444" stroke-width="1.5"/>
              
              <rect x="65" y="25" width="25" height="40" rx="12" fill="#0f172a" stroke="#f59e0b" stroke-width="2"/>
              <circle cx="77.5" cy="40" r="6" fill="#f59e0b" opacity="0.8"/>
              <line x1="77.5" y1="25" x2="77.5" y2="65" stroke="#ef4444" stroke-width="1.5"/>
              
              <rect x="105" y="25" width="25" height="40" rx="12" fill="#0f172a" stroke="#f59e0b" stroke-width="2"/>
              <circle cx="117.5" cy="40" r="6" fill="#f59e0b" opacity="0.8"/>
              <line x1="117.5" y1="25" x2="117.5" y2="65" stroke="#ef4444" stroke-width="1.5"/>
              
              <!-- Cables de parcheo inferiores -->
              <path d="M 25 85 Q 50 100 80 85 T 135 85" fill="none" stroke="#22c55e" stroke-width="2"/>
              <circle cx="25" cy="85" r="3" fill="#22c55e"/>
              <circle cx="80" cy="85" r="3" fill="#22c55e"/>
              <circle cx="135" cy="85" r="3" fill="#22c55e"/>
            </svg>
          `
        },
        {
          year: "1947 - 1958",
          era: "Segunda y Tercera Generación: Estado Sólido",
          title: "Transistores y Circuitos Integrados",
          paragraphs: [
            "En diciembre de 1947, John Bardeen, Walter Brattain y William Shockley en los laboratorios Bell inventaron el transistor de contacto puntual. Este diminuto interruptor de semiconductor de silicio y germanio reemplazó los frágiles, voluminosos y calientes tubos de vacío.",
            "En 1958, Jack Kilby (Texas Instruments) y Robert Noyce (Fairchild Semiconductor) concibieron independientemente el Circuito Integrado (Microchip): la capacidad de imprimir múltiples transistores, diodos, resistencias y condensadores sobre una única lámina de silicio.",
            "Este avance exponencial permitió la Ley de Moore (1965), que predijo la duplicación del número de transistores en un microchip cada dos años, impulsando la caída de costos y la miniaturización global de la tecnología."
          ],
          svg: `
            <svg class="timeline-svg" viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg">
              <rect x="15" y="15" width="130" height="90" rx="10" fill="#0f172a" stroke="#10b981" stroke-width="2"/>
              <!-- Chip base -->
              <rect x="45" y="35" width="70" height="50" rx="4" fill="#064e3b" stroke="#34d399" stroke-width="2"/>
              <!-- Pines del microchip -->
              <line x1="30" y1="45" x2="45" y2="45" stroke="#fbbf24" stroke-width="3"/>
              <line x1="30" y1="60" x2="45" y2="60" stroke="#fbbf24" stroke-width="3"/>
              <line x1="30" y1="75" x2="45" y2="75" stroke="#fbbf24" stroke-width="3"/>
              <line x1="115" y1="45" x2="130" y2="45" stroke="#fbbf24" stroke-width="3"/>
              <line x1="115" y1="60" x2="130" y2="60" stroke="#fbbf24" stroke-width="3"/>
              <line x1="115" y1="75" x2="130" y2="75" stroke="#fbbf24" stroke-width="3"/>
              <!-- Núcleo de silicio / die -->
              <rect x="65" y="50" width="30" height="20" fill="#022c22" stroke="#6ee7b7" stroke-width="1"/>
              <circle cx="80" cy="60" r="4" fill="#10b981"/>
            </svg>
          `
        },
        {
          year: "1975 - 1984",
          era: "Cuarta Generación: Microcomputadoras",
          title: "La Revolución de la Computación Personal",
          paragraphs: [
            "La aparición del microprocesador Intel 8080 dio vida a la Altair 8800 en 1975, encendiendo la chispa del Homebrew Computer Club en Silicon Valley, donde Bill Gates y Paul Allen fundaron Microsoft para escribir Altair BASIC.",
            "En 1977, Steve Wozniak y Steve Jobs lanzaron el Apple II, la primera microcomputadora empaquetada como electrodoméstico listo para usar con pantalla a color y teclado integrado, que se convirtió en un éxito masivo gracias a la hoja de cálculo VisiCalc.",
            "En agosto de 1981, IBM presentó el IBM PC (modelo 5150) con procesador Intel 8088 y sistema operativo MS-DOS, estableciendo la arquitectura estándar de compatibilidad abierta que dominó los negocios y los hogares durante las décadas siguientes."
          ],
          svg: `
            <svg class="timeline-svg" viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg">
              <!-- Monitor CRT Vintage -->
              <rect x="35" y="15" width="90" height="65" rx="6" fill="#cbd5e1" stroke="#475569" stroke-width="2"/>
              <rect x="45" y="23" width="70" height="48" rx="4" fill="#000" stroke="#334155" stroke-width="1.5"/>
              <text x="50" y="45" fill="#22c55e" font-family="monospace" font-size="10">C:\\&gt; DIR</text>
              <rect x="75" y="80" width="10" height="8" fill="#94a3b8"/>
              <!-- Teclado plano -->
              <polygon points="25,102 135,102 145,115 15,115" fill="#94a3b8" stroke="#475569" stroke-width="1.5"/>
            </svg>
          `
        },
        {
          year: "1990 - 1999",
          era: "Era de las Interfaces Gráficas y la Web",
          title: "Sistemas Visuales y la Red Global",
          paragraphs: [
            "En agosto de 1995, Microsoft lanzó Windows 95, acompañado por una masiva campaña publicitaria con el tema 'Start Me Up' de The Rolling Stones. Introdujo la arquitectura de 32 bits preventiva, el botón 'Inicio', la barra de tareas y el explorador de archivos con soporte 'Plug and Play'.",
            "Simultáneamente, en 1991, Linus Torvalds en Helsinki publicó el núcleo Linux como software libre, que combinado con las utilidades de GNU dio origen a un ecosistema de sistemas operativos abiertos y robustos que hoy sostienen los servidores mundiales.",
            "Tim Berners-Lee inventó la World Wide Web (HTTP, HTML y URLs) en el CERN en 1989-1990. Con la llegada del navegador NCSA Mosaic y Netscape Navigator en 1994, Internet dejó de ser una red militar/académica para transformar la economía, la información y la sociedad."
          ],
          svg: `
            <svg class="timeline-svg" viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg">
              <!-- Ventana GUI clásica -->
              <rect x="15" y="15" width="130" height="85" rx="4" fill="#c0c0c0" stroke="#808080" stroke-width="2"/>
              <rect x="17" y="17" width="126" height="16" fill="#000080"/>
              <text x="22" y="29" fill="#ffffff" font-family="sans-serif" font-size="9" font-weight="bold">Explorador de Archivos</text>
              <rect x="130" y="19" width="11" height="12" fill="#c0c0c0" stroke="#000" stroke-width="1"/>
              <text x="133" y="28" font-size="8" fill="#000">X</text>
              <!-- Iconos internos -->
              <rect x="25" y="42" width="22" height="18" fill="#eab308" rx="2"/>
              <text x="52" y="55" font-family="sans-serif" font-size="8" fill="#000">Documentos</text>
              <circle cx="36" cy="80" r="8" fill="#3b82f6"/>
              <text x="52" y="83" font-family="sans-serif" font-size="8" fill="#000">Internet (WWW)</text>
              <!-- Barra de inicio inferior -->
              <rect x="15" y="100" width="130" height="16" fill="#c0c0c0" stroke="#808080" stroke-width="1.5"/>
              <rect x="17" y="102" width="30" height="12" fill="#d4d4d4" stroke="#000" stroke-width="1"/>
              <text x="21" y="111" font-size="8" font-weight="bold" fill="#000">Inicio</text>
            </svg>
          `
        },
        {
          year: "2000 - Presente",
          era: "Era Móvil, Cloud e Inteligencia Artificial",
          title: "Computación Ubicua y Modelos Masivos",
          paragraphs: [
            "El lanzamiento del iPhone en 2007 por Apple y el surgimiento del sistema operativo Android en 2008 llevaron supercomputadoras táctiles a los bolsillos de miles de millones de personas, integrando GPS, sensores biométricos, cámaras avanzadas y conectividad celular continua.",
            "La computación en la nube (Amazon Web Services, Microsoft Azure, Google Cloud) reemplazó la infraestructura local por centros de datos planetarios elásticos, permitiendo virtualización, microservicios, almacenamiento distribuido y procesamiento masivo de Big Data.",
            "Hoy en día, las Unidades de Procesamiento Gráfico (GPU) y los aceleradores de IA (TPU/NPU) ejecutan redes neuronales profundas y Grandes Modelos de Lenguaje (LLMs), inaugurando una era donde las máquinas no solo ejecutan algoritmos, sino que aprenden, generan contenido y razonan."
          ],
          svg: `
            <svg class="timeline-svg" viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg">
              <!-- Smartphone moderno -->
              <rect x="20" y="20" width="45" height="85" rx="8" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/>
              <rect x="24" y="25" width="37" height="73" rx="4" fill="#1e293b"/>
              <circle cx="42.5" cy="93" r="3" fill="#64748b"/>
              <!-- Nube de datos -->
              <path d="M 85 50 a 14 14 0 0 1 24 -6 a 18 18 0 0 1 30 10 a 14 14 0 0 1 -4 20 l -46 0 a 12 12 0 0 1 -4 -24 z" fill="#0284c7" opacity="0.8"/>
              <!-- Conexiones neuronales IA -->
              <circle cx="95" cy="85" r="4" fill="#a855f7"/>
              <circle cx="120" cy="80" r="4" fill="#a855f7"/>
              <circle cx="140" cy="92" r="4" fill="#a855f7"/>
              <line x1="95" y1="85" x2="120" y2="80" stroke="#c084fc" stroke-width="1.5"/>
              <line x1="120" y1="80" x2="140" y2="92" stroke="#c084fc" stroke-width="1.5"/>
              <line x1="65" y1="60" x2="85" y2="55" stroke="#38bdf8" stroke-dasharray="3,3" stroke-width="1.5"/>
            </svg>
          `
        }
      ];

      return `
        <div class="timeline-intro">
          <p class="timeline-lead">
            Explora las cinco grandes eras que convirtieron calculadoras mecánicas gigantes en superordenadores de bolsillo y centros de inteligencia artificial global.
          </p>
        </div>
        <div class="vertical-timeline">
          ${events.map((ev, idx) => `
            <div class="timeline-item" data-index="${idx}">
              <div class="timeline-marker">
                <span class="marker-dot"></span>
                <span class="marker-year">${ev.year}</span>
              </div>
              <div class="timeline-card">
                <div class="timeline-card-header">
                  <div class="timeline-titles">
                    <span class="timeline-era-tag">${ev.era}</span>
                    <h3 class="timeline-event-title">${ev.title}</h3>
                  </div>
                  <div class="timeline-illustration">
                    ${ev.svg}
                  </div>
                </div>
                <div class="timeline-card-body">
                  ${ev.paragraphs.map(p => `<p class="timeline-paragraph">${p}</p>`).join('')}
                </div>
                <div class="timeline-card-footer">
                  <button class="tq-btn tq-btn-sm tq-btn-outline timeline-tts-btn" data-tts="${ev.title}. ${ev.paragraphs[0]} ${ev.paragraphs[1]}">
                    🔊 Escuchar esta Era
                  </button>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }

    // --- HTML SUB-SECCIÓN B: Hardware Interno ---
    getHardwareHTML() {
      const components = [
        {
          id: "motherboard",
          name: "Placa Base (Motherboard)",
          subtitle: "La columna vertebral y sistema circulatorio del computador",
          svg: `
            <svg class="hw-svg" viewBox="0 0 200 160" xmlns="http://www.w3.org/2000/svg">
              <rect x="10" y="10" width="180" height="140" rx="8" fill="#14532d" stroke="#22c55e" stroke-width="2"/>
              <!-- Socket CPU -->
              <rect x="35" y="30" width="45" height="45" fill="#334155" stroke="#94a3b8" stroke-width="1.5"/>
              <rect x="42" y="37" width="31" height="31" fill="#475569"/>
              <text x="44" y="56" fill="#f8fafc" font-size="8" font-family="monospace">SOCKET</text>
              <!-- Ranuras RAM DIMM -->
              <rect x="95" y="25" width="8" height="60" fill="#0f172a" stroke="#eab308" stroke-width="1"/>
              <rect x="110" y="25" width="8" height="60" fill="#0f172a" stroke="#eab308" stroke-width="1"/>
              <rect x="125" y="25" width="8" height="60" fill="#0f172a" stroke="#eab308" stroke-width="1"/>
              <rect x="140" y="25" width="8" height="60" fill="#0f172a" stroke="#eab308" stroke-width="1"/>
              <!-- Ranura PCIe x16 -->
              <rect x="35" y="95" width="115" height="12" fill="#0f172a" stroke="#38bdf8" stroke-width="1.5"/>
              <text x="65" y="104" fill="#38bdf8" font-size="8" font-family="monospace">PCIe x16 GPU</text>
              <!-- Ranura M.2 SSD -->
              <rect x="35" y="115" width="60" height="8" fill="#1e293b" stroke="#f59e0b" stroke-width="1"/>
              <!-- Chipset Heatsink -->
              <rect x="115" y="105" width="45" height="35" rx="3" fill="#374151" stroke="#9ca3af" stroke-width="1"/>
              <line x1="120" y1="110" x2="155" y2="110" stroke="#6b7280" stroke-width="2"/>
              <line x1="120" y1="120" x2="155" y2="120" stroke="#6b7280" stroke-width="2"/>
              <line x1="120" y1="130" x2="155" y2="130" stroke="#6b7280" stroke-width="2"/>
              <!-- Panel I/O Trasero -->
              <rect x="10" y="20" width="12" height="70" fill="#64748b"/>
            </svg>
          `,
          overview: "El circuito impreso multicapa (PCB) principal que interconecta eléctrica y lógicamente cada componente del computador. Contiene los buses de datos, líneas de alimentación y el firmware UEFI/BIOS que inicializa el sistema.",
          specs: [
            "<strong>Factores de Forma:</strong> ATX (305x244 mm), Micro-ATX (244x244 mm), Mini-ITX (170x170 mm).",
            "<strong>Sockets Populares:</strong> AMD AM4/AM5 (LGA 1718), Intel LGA 1700 / LGA 1851.",
            "<strong>Chipsets:</strong> Controlan líneas PCIe auxiliares, puertos SATA y USB (Ej. AMD B650/X670, Intel B760/Z790).",
            "<strong>VRM (Voltage Regulator Module):</strong> Fases de poder encargadas de reducir y limpiar los 12V de la fuente a ~1.2V exactos que demanda el procesador."
          ],
          trivia: "Las placas madre modernas pueden tener entre 6 y 12 capas internas de cobre laminado para transportar miles de trazas microscópicas sin interferencia electromagnética cruzada (crosstalk).",
          tips: "Al ensamblar, utiliza siempre los separadores dorados (standoffs) entre el chasis y la placa para evitar cortocircuitos mortales al encender. Nunca toques los pines del socket LGA con los dedos."
        },
        {
          id: "cpu",
          name: "Procesador (CPU)",
          subtitle: "La Unidad Central de Procesamiento: cerebro lógico y aritmético",
          svg: `
            <svg class="hw-svg" viewBox="0 0 200 160" xmlns="http://www.w3.org/2000/svg">
              <!-- PCB verde del CPU -->
              <rect x="35" y="15" width="130" height="130" rx="6" fill="#047857" stroke="#10b981" stroke-width="2"/>
              <!-- Marcador de orientación pin 1 -->
              <polygon points="40,20 48,20 40,28" fill="#fbbf24"/>
              <!-- Disipador Integrado (IHS) de níquel cobreado -->
              <rect x="50" y="30" width="100" height="100" rx="8" fill="#94a3b8" stroke="#cbd5e1" stroke-width="2"/>
              <rect x="58" y="38" width="84" height="84" rx="4" fill="#64748b"/>
              <text x="70" y="70" fill="#f8fafc" font-family="monospace" font-size="11" font-weight="bold">OCTA-CORE</text>
              <text x="72" y="85" fill="#38bdf8" font-family="monospace" font-size="9">4.8 GHz Turbo</text>
              <text x="68" y="100" fill="#cbd5e1" font-family="monospace" font-size="8">L3 Cache: 32MB</text>
            </svg>
          `,
          overview: "Ejecuta miles de millones de instrucciones por segundo mediante el ciclo fundamental: Búsqueda (Fetch), Decodificación (Decode) y Ejecución (Execute). Procesa desde el movimiento del puntero del mouse hasta simulaciones científicas complejas.",
          specs: [
            "<strong>Frecuencia de Reloj:</strong> Medida en Gigahertz (GHz). Frecuencia base vs. Turbo Boost dinámico.",
            "<strong>Núcleos e Hilos:</strong> Núcleos físicos (Cores) y lógicos mediante SMT/Hyper-Threading (Ej. 8 núcleos / 16 hilos).",
            "<strong>Memoria Caché:</strong> Almacenamiento ultrarrápido on-die (L1 para instrucciones inmediatas, L2 por núcleo, L3 compartida).",
            "<strong>TDP (Thermal Design Power):</strong> Consumo energético térmico estimado en vatios (65W - 250W+)."
          ],
          trivia: "Un procesador moderno de 3 nanómetros contiene más de 15,000 millones de transistores en un área menor al tamaño de una moneda de 10 centavos.",
          tips: "Aplica siempre la cantidad correcta de pasta térmica (tamaño de un grano de guisante en el centro del IHS) para eliminar microburbujas de aire entre la CPU y el disipador."
        },
        {
          id: "ram",
          name: "Memoria RAM",
          subtitle: "Memoria de Acceso Aleatorio: almacén temporal ultrarrápido",
          svg: `
            <svg class="hw-svg" viewBox="0 0 200 160" xmlns="http://www.w3.org/2000/svg">
              <!-- Módulo DIMM -->
              <rect x="15" y="45" width="170" height="60" rx="4" fill="#0f172a" stroke="#3b82f6" stroke-width="2"/>
              <!-- Disipador de aluminio negro con detalles azules -->
              <rect x="20" y="48" width="160" height="42" rx="3" fill="#1e293b"/>
              <!-- Chips DRAM -->
              <rect x="30" y="55" width="22" height="28" rx="2" fill="#000" stroke="#475569" stroke-width="1"/>
              <rect x="60" y="55" width="22" height="28" rx="2" fill="#000" stroke="#475569" stroke-width="1"/>
              <rect x="90" y="55" width="22" height="28" rx="2" fill="#000" stroke="#475569" stroke-width="1"/>
              <rect x="120" y="55" width="22" height="28" rx="2" fill="#000" stroke="#475569" stroke-width="1"/>
              <rect x="150" y="55" width="22" height="28" rx="2" fill="#000" stroke="#475569" stroke-width="1"/>
              <!-- Contactos dorados inferiores con muesca divisoria -->
              <rect x="20" y="94" width="60" height="12" fill="#fbbf24"/>
              <!-- Muesca central clave -->
              <rect x="80" y="94" width="8" height="14" fill="#0f172a"/>
              <rect x="88" y="94" width="92" height="12" fill="#fbbf24"/>
              <!-- Tira RGB superior -->
              <rect x="25" y="46" width="150" height="4" fill="#a855f7"/>
            </svg>
          `,
          overview: "Almacenamiento volátil de lectura y escritura ultrarrápida donde el procesador carga el kernel del sistema operativo, aplicaciones abiertas y datos en uso inmediato. Pierde todos sus datos al apagar el equipo.",
          specs: [
            "<strong>Estándares Actuales:</strong> DDR4 (2133 - 3600 MT/s) y DDR5 (4800 - 7200+ MT/s).",
            "<strong>Latencias (CAS / CL):</strong> Ciclos de reloj de espera antes de entregar datos (ej. CL16 en DDR4, CL30 en DDR5).",
            "<strong>Arquitectura de Canal:</strong> Dual-Channel duplica el ancho de banda efectivo de 64 bits a 128 bits.",
            "<strong>Capacidades Estándar:</strong> 16 GB (uso general / oficina), 32 GB (gaming moderno y multitarea pesada), 64+ GB (edición 4K y render 3D)."
          ],
          trivia: "El término 'Acceso Aleatorio' significa que el tiempo requerido para leer o escribir cualquier byte de memoria es exactamente el mismo, sin importar su ubicación física dentro de los chips DRAM.",
          tips: "Instala los módulos en las ranuras 2 y 4 (A2 y B2) según el manual de tu placa base para habilitar el modo Dual Channel y activa el perfil XMP / EXPO en la BIOS."
        },
        {
          id: "storage",
          name: "Almacenamiento (HDD, SSD SATA, NVMe M.2)",
          subtitle: "Persistencia permanente de datos de alta velocidad",
          svg: `
            <svg class="hw-svg" viewBox="0 0 200 160" xmlns="http://www.w3.org/2000/svg">
              <!-- HDD Clásico a la izquierda -->
              <rect x="15" y="25" width="75" height="110" rx="5" fill="#334155" stroke="#64748b" stroke-width="2"/>
              <circle cx="52" cy="70" r="28" fill="#94a3b8" stroke="#cbd5e1" stroke-width="2"/>
              <circle cx="52" cy="70" r="8" fill="#475569"/>
              <line x1="52" y1="70" x2="70" y2="92" stroke="#ef4444" stroke-width="2.5"/>
              <text x="25" y="125" fill="#f8fafc" font-size="8">HDD 7200 RPM</text>
              <!-- NVMe M.2 SSD a la derecha -->
              <rect x="105" y="30" width="80" height="24" rx="3" fill="#064e3b" stroke="#10b981" stroke-width="1.5"/>
              <rect x="115" y="34" width="16" height="16" fill="#000"/>
              <rect x="135" y="34" width="20" height="16" fill="#0f172a"/>
              <rect x="160" y="34" width="20" height="16" fill="#0f172a"/>
              <rect x="182" y="37" width="5" height="10" fill="#fbbf24"/>
              <text x="110" y="66" fill="#10b981" font-size="8" font-family="monospace">NVMe PCIe 4.0</text>
              <text x="110" y="78" fill="#94a3b8" font-size="7">7,000 MB/s lectura</text>
              <!-- SSD SATA 2.5 pulgadas abajo -->
              <rect x="105" y="90" width="80" height="45" rx="4" fill="#1e293b" stroke="#475569" stroke-width="1.5"/>
              <text x="115" y="112" fill="#38bdf8" font-size="8">SSD SATA III</text>
              <text x="115" y="124" fill="#94a3b8" font-size="7">550 MB/s lectura</text>
            </svg>
          `,
          overview: "Almacenamiento no volátil donde se guardan de forma permanente el sistema operativo, las fotos, los documentos y los juegos. Ha evolucionado de platos magnéticos a memoria flash NAND sólida ultrarrápida.",
          specs: [
            "<strong>HDD (Hard Disk Drive):</strong> Platos mecánicos (5400/7200 RPM), interfaz SATA III (~150 MB/s). Gran capacidad y bajo costo por gigabyte.",
            "<strong>SSD SATA 2.5\":</strong> Memoria Flash NAND sin partes móviles (~550 MB/s). Ideal para revivir computadoras antiguas.",
            "<strong>SSD NVMe M.2:</strong> Conexión directa a las líneas PCIe (Gen 3: ~3,500 MB/s, Gen 4: ~7,500 MB/s, Gen 5: ~14,000 MB/s). Protocolo diseñado específicamente para memoria sólida.",
            "<strong>TBW (Terabytes Written):</strong> Índice de vida útil garantizada antes del desgaste de las celdas de silicio."
          ],
          trivia: "El cabezal de lectura de un disco mecánico HDD 'vuela' sobre la superficie del plato magnético a una distancia de solo 3 nanómetros, menor que el grosor de una hebra de humo o una huella dactilar.",
          tips: "Nunca desfragmentes un SSD; acortarás su vida útil inútilmente. Los sistemas operativos modernos utilizan el comando TRIM para gestionar el borrado de bloques en segundo plano."
        },
        {
          id: "psu",
          name: "Fuente de Alimentación (PSU)",
          subtitle: "La central de energía: transforma la red eléctrica en voltaje puro",
          svg: `
            <svg class="hw-svg" viewBox="0 0 200 160" xmlns="http://www.w3.org/2000/svg">
              <!-- Chasis ATX negro -->
              <rect x="20" y="20" width="160" height="120" rx="6" fill="#18181b" stroke="#3f3f46" stroke-width="2"/>
              <!-- Rejilla y ventilador central de 120mm -->
              <circle cx="95" cy="80" r="42" fill="#09090b" stroke="#71717a" stroke-width="1.5"/>
              <circle cx="95" cy="80" r="14" fill="#27272a"/>
              <!-- Aspas simuladas -->
              <line x1="95" y1="42" x2="95" y2="118" stroke="#52525b" stroke-width="2"/>
              <line x1="57" y1="80" x2="133" y2="80" stroke="#52525b" stroke-width="2"/>
              <!-- Insignia 80 PLUS Gold -->
              <rect x="145" y="32" width="25" height="30" rx="3" fill="#ca8a04" stroke="#facc15" stroke-width="1.5"/>
              <text x="148" y="46" fill="#000" font-size="7" font-weight="bold">80</text>
              <text x="148" y="55" fill="#000" font-size="6" font-weight="bold">PLUS</text>
              <!-- Conectores modulares abajo a la derecha -->
              <rect x="145" y="75" width="26" height="50" rx="2" fill="#000"/>
              <circle cx="152" cy="85" r="2" fill="#ef4444"/>
              <circle cx="163" cy="85" r="2" fill="#ef4444"/>
              <circle cx="152" cy="98" r="2" fill="#fbbf24"/>
              <circle cx="163" cy="98" r="2" fill="#fbbf24"/>
              <circle cx="152" cy="112" r="2" fill="#22c55e"/>
              <circle cx="163" cy="112" r="2" fill="#22c55e"/>
            </svg>
          `,
          overview: "Convierte la corriente alterna de alta tensión (AC 110V/220V) del tomacorriente de pared en corrientes continuas de bajo voltaje perfectamente reguladas (DC +12V para GPU/CPU, +5V y +3.3V para placa base y almacenamiento).",
          specs: [
            "<strong>Potencia Nominal (Vatios):</strong> Rangos típicos de 550W para equipos de oficina hasta 850W-1200W para estaciones de trabajo y gaming extremo.",
            "<strong>Certificación 80 PLUS:</strong> Mide la eficiencia energética (White > Bronze > Silver > Gold > Platinum > Titanium). Una fuente Gold garantiza más de 90% de eficiencia a media carga.",
            "<strong>Diseño Modular:</strong> Cables no modulares (todos fijos), semi-modulares o full modulares (solo conectas los cables que tu equipo necesita para un flujo de aire óptimo).",
            "<strong>Protecciones OVP/UVP/OCP/SCP:</strong> Circuitos de corte automático ante sobretensiones o cortocircuitos que salvan el resto de tus componentes."
          ],
          trivia: "Una fuente de alimentación ineficiente o defectuosa no solo desperdicia energía en forma de calor residual, sino que puede generar ruido de rizado (ripple) que degrada silenciosamente los condensadores de tu placa base.",
          tips: "Nunca escatimes en la fuente de poder al armar una PC. Si falla catastróficamente, puede enviar picos de tensión letales a través del riel de 12V y freír el procesador y la tarjeta gráfica."
        },
        {
          id: "gpu-nic",
          name: "Tarjeta Gráfica (GPU) y Red (NIC)",
          subtitle: "Aceleración visual masiva y conectividad con el mundo exterior",
          svg: `
            <svg class="hw-svg" viewBox="0 0 200 160" xmlns="http://www.w3.org/2000/svg">
              <!-- Tarjeta Gráfica GPU -->
              <rect x="15" y="20" width="170" height="85" rx="6" fill="#1e1b4b" stroke="#6366f1" stroke-width="2"/>
              <!-- Dos ventiladores de disipación -->
              <circle cx="65" cy="58" r="25" fill="#0f172a" stroke="#818cf8" stroke-width="1.5"/>
              <circle cx="65" cy="58" r="8" fill="#312e81"/>
              <circle cx="130" cy="58" r="25" fill="#0f172a" stroke="#818cf8" stroke-width="1.5"/>
              <circle cx="130" cy="58" r="8" fill="#312e81"/>
              <!-- Conector PCIe x16 dorado -->
              <rect x="45" y="103" width="90" height="10" fill="#fbbf24"/>
              <!-- Soporte metálico I/O trasero -->
              <rect x="15" y="15" width="8" height="95" fill="#94a3b8"/>
              <!-- Tarjeta de red NIC inferior -->
              <rect x="25" y="120" width="110" height="28" rx="3" fill="#064e3b" stroke="#10b981" stroke-width="1.5"/>
              <!-- Puerto RJ45 Ethernet -->
              <rect x="145" y="122" width="22" height="24" rx="2" fill="#334155" stroke="#94a3b8" stroke-width="1.5"/>
              <circle cx="152" cy="126" r="2" fill="#22c55e"/> <!-- LED verde link -->
              <circle cx="160" cy="126" r="2" fill="#f59e0b"/> <!-- LED naranja actividad -->
            </svg>
          `,
          overview: "La GPU posee miles de núcleos de procesamiento paralelo especializados en álgebra lineal y renderizado de píxeles. La tarjeta de interfaz de red (NIC) conecta la estación a redes locales cableadas (Ethernet) o inalámbricas (Wi-Fi 6E/7).",
          specs: [
            "<strong>Núcleos GPU:</strong> CUDA Cores (NVIDIA) o Stream Processors (AMD) junto a núcleos Tensor y RT (Ray Tracing).",
            "<strong>Memoria de Video (VRAM):</strong> GDDR6 / GDDR6X conectada a un bus de 128 a 384 bits con anchos de banda superiores a 1000 GB/s.",
            "<strong>NIC Ethernet:</strong> Puertos RJ45 de 1 Gbps, 2.5 Gbps o 10 Gbps con soporte para tramas Jumbo y Wake-on-LAN.",
            "<strong>Conectividad Inalámbrica:</strong> Wi-Fi 6E / Wi-Fi 7 en bandas de 2.4 GHz, 5 GHz y 6 GHz con Bluetooth integrado."
          ],
          trivia: "La arquitectura paralela de las GPUs demostró ser tan eficiente multiplicando matrices que se convirtió en el motor indispensable para entrenar todos los modelos de Inteligencia Artificial modernos.",
          tips: "Mantén limpios los ventiladores de la GPU con aire comprimido cada 6 meses. Si la temperatura sobrepasa los 85°C de forma sostenida, la tarjeta aplicará 'thermal throttling' reduciendo drásticamente su rendimiento."
        }
      ];

      return `
        <div class="hardware-intro">
          <p class="hardware-lead">
            Haz clic en los diferentes aspectos de cada componente para entender cómo trabajan en perfecta sincronía dentro del gabinete.
          </p>
        </div>
        <div class="hardware-grid">
          ${components.map(comp => `
            <div class="hw-card" id="hw-card-${comp.id}">
              <div class="hw-card-top">
                <div class="hw-diagram-box">
                  ${comp.svg}
                </div>
                <div class="hw-header-info">
                  <h3 class="hw-title">${comp.name}</h3>
                  <p class="hw-subtitle">${comp.subtitle}</p>
                  <p class="hw-overview">${comp.overview}</p>
                </div>
              </div>

              <!-- Navegación interna de la tarjeta -->
              <div class="hw-subnav">
                <button class="hw-subnav-btn active" data-hwtab="specs">📋 Especificaciones</button>
                <button class="hw-subnav-btn" data-hwtab="trivia">💡 Curiosidades</button>
                <button class="hw-subnav-btn" data-hwtab="tips">🛠️ Consejos Técnicos</button>
              </div>

              <div class="hw-tab-bodies">
                <div class="hw-tab-pane active" data-pane="specs">
                  <ul class="hw-specs-list">
                    ${comp.specs.map(s => `<li>${s}</li>`).join('')}
                  </ul>
                </div>
                <div class="hw-tab-pane" data-pane="trivia">
                  <div class="hw-trivia-box">
                    <span class="trivia-icon">🔍</span>
                    <p>${comp.trivia}</p>
                  </div>
                </div>
                <div class="hw-tab-pane" data-pane="tips">
                  <div class="hw-tips-box">
                    <span class="tips-icon">⚠️</span>
                    <p>${comp.tips}</p>
                  </div>
                </div>
              </div>

              <div class="hw-card-actions">
                <button class="tq-btn tq-btn-sm tq-btn-outline hw-tts-btn" data-tts="${comp.name}. ${comp.overview}">
                  🔊 Escuchar Resumen
                </button>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }

    // --- HTML SUB-SECCIÓN C: Museo de SO ---
    getOSMuseumHTML() {
      const osList = [
        {
          id: "win95",
          name: "Windows 95",
          year: "1995",
          soundId: "win95",
          tag: "Revolución de la GUI",
          desc: "Introdujo el mítico botón 'Inicio', la barra de tareas y el modelo Plug and Play. Su sonido de inicio de 6 segundos fue compuesto por el músico Brian Eno en una Mac.",
          mockup: `
            <div class="os-mockup os-mockup-win95">
              <div class="win95-desktop">
                <div class="win95-icon"><div class="win-ico-box">💻</div><span>Mi PC</span></div>
                <div class="win95-icon"><div class="win-ico-box">📁</div><span>Red</span></div>
                <div class="win95-icon"><div class="win-ico-box">🗑️</div><span>Papelera</span></div>
              </div>
              <div class="win95-taskbar">
                <button class="win95-start-btn"><b>Inicio</b></button>
                <div class="win95-clock">12:00 PM</div>
              </div>
            </div>
          `
        },
        {
          id: "win98",
          name: "Windows 98",
          year: "1998",
          soundId: "win98",
          tag: "Integración de Internet",
          desc: "Optimizó el soporte para periféricos USB, incorporó el sistema de archivos FAT32 para discos grandes y vino integrado con Internet Explorer 4 y Windows Update.",
          mockup: `
            <div class="os-mockup os-mockup-win98">
              <div class="win98-desktop">
                <div class="win95-icon"><div class="win-ico-box">🌐</div><span>Internet</span></div>
                <div class="win98-window">
                  <div class="win98-titlebar"><span>Canal Activo</span><span class="btn-x">X</span></div>
                  <div class="win98-body">Bienvenido a la Web</div>
                </div>
              </div>
              <div class="win98-taskbar">
                <button class="win95-start-btn">Inicio</button>
                <div class="win95-clock">04:20 PM</div>
              </div>
            </div>
          `
        },
        {
          id: "winxp",
          name: "Windows XP",
          year: "2001",
          soundId: "winxp",
          tag: "El Clásico Inmortal",
          desc: "Fusionó la estabilidad del núcleo corporativo NT con la facilidad de uso del hogar. Su tema visual 'Luna' con azul brillante y la colina verde 'Bliss' enamoraron al mundo.",
          mockup: `
            <div class="os-mockup os-mockup-winxp">
              <div class="winxp-desktop">
                <!-- Colina Bliss simulada con degradado -->
                <div class="winxp-bliss-sky"></div>
                <div class="winxp-bliss-hill"></div>
                <div class="winxp-icon"><span>Mi PC</span></div>
              </div>
              <div class="winxp-taskbar">
                <button class="winxp-start-btn">inicio</button>
                <div class="winxp-tray">10:45 AM</div>
              </div>
            </div>
          `
        },
        {
          id: "winvista",
          name: "Windows Vista",
          year: "2006",
          soundId: "winvista",
          tag: "Interfaz Aero Glass",
          desc: "Pionero en aceleración gráfica 3D para el escritorio con transparencias Aero Glass, el Control de Cuentas de Usuario (UAC) y Windows Search indexado.",
          mockup: `
            <div class="os-mockup os-mockup-vista">
              <div class="vista-desktop">
                <div class="vista-window-aero">
                  <div class="vista-aero-bar"><span>Equipo</span></div>
                  <div class="vista-content">Disco C: (Seguro)</div>
                </div>
                <div class="vista-sidebar">
                  <div class="vista-gadget">Reloj</div>
                </div>
              </div>
              <div class="vista-taskbar">
                <div class="vista-start-orb">❖</div>
              </div>
            </div>
          `
        },
        {
          id: "win7",
          name: "Windows 7",
          year: "2009",
          soundId: "winvista",
          tag: "Eficiencia y Elegancia",
          desc: "Perfeccionó la visión de Vista eliminando la sobrecarga de recursos. Introdujo la 'Superbar' con iconos anclados, Aero Snap para dividir ventanas y bibliotecas de archivos.",
          mockup: `
            <div class="os-mockup os-mockup-win7">
              <div class="win7-desktop">
                <div class="win7-window">
                  <div class="win7-bar"><span>Panel de Control</span></div>
                </div>
              </div>
              <div class="win7-taskbar">
                <div class="win7-orb">❖</div>
                <div class="win7-app-icons">
                  <span class="ico">📁</span>
                  <span class="ico">🌐</span>
                  <span class="ico">🎵</span>
                </div>
              </div>
            </div>
          `
        },
        {
          id: "win10",
          name: "Windows 10",
          year: "2015",
          soundId: "win10",
          tag: "Windows como Servicio",
          desc: "Reconcilió a los usuarios restaurando el menú Inicio tradicional fusionado con Live Tiles. Incorporó escritorios virtuales, el navegador Edge y la asistente de voz Cortana.",
          mockup: `
            <div class="os-mockup os-mockup-win10">
              <div class="win10-desktop">
                <div class="win10-startmenu">
                  <div class="win10-tiles">
                    <span class="tile tile-blue"></span>
                    <span class="tile tile-green"></span>
                  </div>
                </div>
              </div>
              <div class="win10-taskbar">
                <span class="win-logo">⊞</span>
                <span class="cortana-circle">◯</span>
                <span class="taskview-ico">🗖</span>
              </div>
            </div>
          `
        },
        {
          id: "win11",
          name: "Windows 11",
          year: "2021",
          soundId: "win10",
          tag: "Diseño Centrado y Fluent",
          desc: "Rediseño completo con esquinas redondeadas, barra de tareas e inicio centrados, Snap Layouts para productividad rápida y exigencia estricta de chip de seguridad TPM 2.0.",
          mockup: `
            <div class="os-mockup os-mockup-win11">
              <div class="win11-desktop">
                <div class="win11-bloom"></div>
              </div>
              <div class="win11-taskbar">
                <div class="win11-dock">
                  <span>⊞</span>
                  <span>🔍</span>
                  <span>📁</span>
                  <span>🌐</span>
                  <span>💬</span>
                </div>
              </div>
            </div>
          `
        },
        {
          id: "linux-mint",
          name: "Linux Mint",
          year: "2006",
          soundId: "win7",
          tag: "El Refugio Familiar Libre",
          desc: "Distribución derivada de Ubuntu que creó el entorno de escritorio Cinnamon. Su filosofía busca ofrecer una transición sumamente amigable y libre de frustraciones para usuarios que vienen de Windows.",
          mockup: `
            <div class="os-mockup os-mockup-mint">
              <div class="mint-desktop">
                <div class="mint-logo-watermark">🍃</div>
              </div>
              <div class="mint-taskbar">
                <button class="mint-menu-btn">LM</button>
                <div class="mint-apps"><span>📂</span><span>🦊</span><span>⚙️</span></div>
              </div>
            </div>
          `
        },
        {
          id: "ubuntu",
          name: "Ubuntu",
          year: "2004",
          soundId: "winxp",
          tag: "Linux para Seres Humanos",
          desc: "Fundada por Mark Shuttleworth con Canonical. Popularizó el software libre para el usuario de a pie con su ciclo de lanzamientos semestrales y soporte a largo plazo (LTS).",
          mockup: `
            <div class="os-mockup os-mockup-ubuntu">
              <div class="ubuntu-dock">
                <span>📁</span>
                <span>🦊</span>
                <span>🎧</span>
                <span>⚙️</span>
              </div>
              <div class="ubuntu-desktop">
                <div class="ubuntu-topbar"><span>Actividades</span><span>14:30</span></div>
              </div>
            </div>
          `
        },
        {
          id: "macos",
          name: "macOS (Apple)",
          year: "2001",
          soundId: "mac-chime",
          tag: "Unix con Estilo Supremo",
          desc: "Construido sobre el núcleo Darwin basado en Unix y Mach. Destaca por su motor gráfico Quartz, el dock flotante característico y una integración impecable con el hardware de Apple.",
          mockup: `
            <div class="os-mockup os-mockup-macos">
              <div class="macos-topbar">
                <span> Finder Archivo Edición</span>
                <span>100% 🔋 10:45 AM</span>
              </div>
              <div class="macos-desktop"></div>
              <div class="macos-dock">
                <span>Finder</span><span>Safari</span><span>Mail</span><span>Fotos</span>
              </div>
            </div>
          `
        },
        {
          id: "android",
          name: "Android (Google)",
          year: "2008",
          soundId: "win10",
          tag: "El Gigante Móvil Abierto",
          desc: "Sistema operativo de código abierto basado en el núcleo de Linux. Con más del 70% de cuota mundial, motoriza smartphones, tablets, televisores y vehículos inteligentes.",
          mockup: `
            <div class="os-mockup os-mockup-android">
              <div class="droid-screen">
                <div class="droid-clock">09:41</div>
                <div class="droid-search">G Buscar...</div>
                <div class="droid-icons">
                  <span>📞</span><span>💬</span><span>📷</span><span>Chrome</span>
                </div>
              </div>
            </div>
          `
        },
        {
          id: "ios",
          name: "iOS (Apple)",
          year: "2007",
          soundId: "mac-chime",
          tag: "Fluidez y Seguridad Cerrada",
          desc: "Originalmente bautizado como iPhone OS. Su interfaz multitáctil capacitiva, gestos de pellizco para zoom y la App Store revolucionaron para siempre la telefonía mundial.",
          mockup: `
            <div class="os-mockup os-mockup-ios">
              <div class="ios-screen">
                <div class="ios-notch"></div>
                <div class="ios-grid">
                  <div class="ios-app">✉️</div>
                  <div class="ios-app">📷</div>
                  <div class="ios-app">🗺️</div>
                  <div class="ios-app">⚙️</div>
                </div>
                <div class="ios-dock">
                  <span>📞</span><span>Safari</span><span>Mensajes</span><span>Música</span>
                </div>
              </div>
            </div>
          `
        }
      ];

      return `
        <div class="os-museum-intro">
          <p class="os-lead">
            Recorre la evolución visual y auditiva de los sistemas operativos más trascendentales. Pulsa el botón para escuchar su icónico sonido de arranque sintetizado.
          </p>
        </div>
        <div class="os-grid">
          ${osList.map(os => `
            <div class="os-card" id="os-${os.id}">
              <div class="os-card-header">
                <div>
                  <h3 class="os-title">${os.name}</h3>
                  <span class="os-year">${os.year} • ${os.tag}</span>
                </div>
              </div>
              <div class="os-card-preview">
                ${os.mockup}
              </div>
              <div class="os-card-body">
                <p class="os-desc">${os.desc}</p>
              </div>
              <div class="os-card-footer">
                <button class="tq-btn tq-btn-sm tq-btn-sound os-play-sound-btn" data-sound="${os.soundId}">
                  🔊 Sonido de Inicio
                </button>
                <button class="tq-btn tq-btn-sm tq-btn-ghost os-tts-btn" data-tts="${os.name}, año ${os.year}. ${os.desc}">
                  🗣️ Narrar
                </button>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }

    // =========================================================================
    // MÓDULO 2: REDES Y PRECAUCIÓN DIGITAL
    // =========================================================================
    renderModule2() {
      const container = document.getElementById('section-module2');
      if (!container) return;

      container.innerHTML = `
        <div class="module-container">
          <!-- Cabecera Módulo 2 -->
          <div class="module-header bg-gradient-m2">
            <div class="module-header-content">
              <span class="module-badge">Módulo 2</span>
              <h1 class="module-title">Redes de Computadoras y Precaución Digital</h1>
              <p class="module-subtitle">
                Descubre cómo viaja la información por el planeta a la velocidad de la luz y construye tu escudo defensivo contra ciberataques, phishing y malware.
              </p>
              <div class="module-meta-actions">
                <button class="tq-btn tq-btn-tts" id="m2-tts-intro-btn">
                  🔊 Escuchar Introducción
                </button>
              </div>
            </div>
          </div>

          <!-- Pestañas del Módulo 2 -->
          <div class="module-subnav">
            <button class="subnav-tab ${this.currentM2Tab === 'networks' ? 'active' : ''}" data-target="networks">
              🌐 Cómo Funcionan las Redes e Internet
            </button>
            <button class="subnav-tab ${this.currentM2Tab === 'security' ? 'active' : ''}" data-target="security">
              🛡️ Precaución Digital y Ciberseguridad
            </button>
          </div>

          <!-- Contenido de las Pestañas -->
          <div class="module-tab-content">
            <div id="m2-tab-networks" class="subtab-panel ${this.currentM2Tab === 'networks' ? 'active' : ''}">
              ${this.getNetworksHTML()}
            </div>
            <div id="m2-tab-security" class="subtab-panel ${this.currentM2Tab === 'security' ? 'active' : ''}">
              ${this.getSecurityHTML()}
            </div>
          </div>
        </div>
      `;

      this.attachModule2Events(container);
    }

    attachModule2Events(container) {
      // Intro TTS
      const introBtn = container.querySelector('#m2-tts-intro-btn');
      if (introBtn) {
        introBtn.addEventListener('click', () => {
          safeSpeak('Módulo 2: Redes y Precaución Digital. Aprende el viaje de un paquete de datos por Internet, los dispositivos de red esenciales y domina las defensas contra phishing, contraseñas débiles y malware.');
        });
      }

      // Subtabs switch
      container.querySelectorAll('.module-subnav .subnav-tab').forEach(btn => {
        btn.addEventListener('click', () => {
          safePlayEffect('click');
          const target = btn.getAttribute('data-target');
          this.currentM2Tab = target;
          container.querySelectorAll('.module-subnav .subnav-tab').forEach(b => b.classList.remove('active'));
          container.querySelectorAll('.subtab-panel').forEach(p => p.classList.remove('active'));
          btn.classList.add('active');
          const panel = container.querySelector(`#m2-tab-${target}`);
          if (panel) panel.classList.add('active');
        });
      });

      // Packet Journey Simulator Events
      this.attachPacketSimulatorEvents(container);

      // Phishing Interactive Simulator Events
      this.attachPhishingEvents(container);

      // Password Checker Events
      this.attachPasswordEvents(container);

      // General TTS buttons in Module 2
      container.querySelectorAll('.m2-tts-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const text = btn.getAttribute('data-tts');
          if (text) safeSpeak(text);
        });
      });
    }

    // --- HTML SUB-SECCIÓN A: Redes e Internet ---
    getNetworksHTML() {
      const devices = [
        {
          name: "Router Inalámbrico",
          layer: "Capa 3 (Red) del Modelo OSI",
          svg: `
            <svg class="net-svg" viewBox="0 0 160 100" xmlns="http://www.w3.org/2000/svg">
              <rect x="25" y="45" width="110" height="35" rx="6" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/>
              <!-- Antenas -->
              <line x1="40" y1="45" x2="25" y2="15" stroke="#94a3b8" stroke-width="3"/>
              <line x1="80" y1="45" x2="80" y2="12" stroke="#94a3b8" stroke-width="3"/>
              <line x1="120" y1="45" x2="135" y2="15" stroke="#94a3b8" stroke-width="3"/>
              <!-- Ondas Wi-Fi -->
              <path d="M 65 20 Q 80 10 95 20" fill="none" stroke="#38bdf8" stroke-width="2"/>
              <path d="M 55 12 Q 80 -2 105 12" fill="none" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="2,2"/>
              <!-- LEDs frontales -->
              <circle cx="45" cy="62" r="3" fill="#22c55e"/>
              <circle cx="55" cy="62" r="3" fill="#22c55e"/>
              <circle cx="65" cy="62" r="3" fill="#22c55e"/>
              <circle cx="75" cy="62" r="3" fill="#38bdf8"/>
            </svg>
          `,
          desc: "Conecta la red de área local (LAN) doméstica con la red de área amplia (WAN / Internet). Asigna direcciones IP privadas automáticamente vía DHCP, realiza traducción NAT y filtra intrusiones con firewall SPI."
        },
        {
          name: "Switch Empresarial",
          layer: "Capa 2 (Enlace de Datos) del Modelo OSI",
          svg: `
            <svg class="net-svg" viewBox="0 0 160 100" xmlns="http://www.w3.org/2000/svg">
              <rect x="15" y="35" width="130" height="32" rx="4" fill="#0f172a" stroke="#22c55e" stroke-width="2"/>
              <!-- Puertos Ethernet RJ45 y LEDs -->
              ${[30, 48, 66, 84, 102, 120].map(x => `
                <rect x="${x}" y="42" width="10" height="12" fill="#000" stroke="#64748b" stroke-width="1"/>
                <circle cx="${x+5}" cy="38" r="1.5" fill="#22c55e"/>
              `).join('')}
              <text x="20" y="80" fill="#94a3b8" font-size="8">Tabla de Direcciones MAC</text>
            </svg>
          `,
          desc: "Interconecta decenas o cientos de computadores dentro de una misma LAN. Conmuta tramas Ethernet eficientemente memorizando las direcciones MAC físicas en una tabla interna para enviar los datos únicamente al puerto destino sin saturar la red."
        },
        {
          name: "Cable UTP (RJ45)",
          layer: "Capa 1 (Física): Pares de Cobre Trenzados",
          svg: `
            <svg class="net-svg" viewBox="0 0 160 100" xmlns="http://www.w3.org/2000/svg">
              <!-- Conector RJ45 transparente -->
              <rect x="25" y="30" width="55" height="40" rx="4" fill="#64748b" opacity="0.6" stroke="#94a3b8" stroke-width="1.5"/>
              <rect x="15" y="42" width="10" height="16" fill="#fbbf24"/>
              <!-- Cable azul que sale -->
              <path d="M 80 50 Q 110 50 145 65" fill="none" stroke="#2563eb" stroke-width="10"/>
              <!-- Pines dorados 8P8C -->
              <line x1="28" y1="35" x2="28" y2="65" stroke="#fbbf24" stroke-width="1.5"/>
              <line x1="33" y1="35" x2="33" y2="65" stroke="#fbbf24" stroke-width="1.5"/>
              <line x1="38" y1="35" x2="38" y2="65" stroke="#fbbf24" stroke-width="1.5"/>
            </svg>
          `,
          desc: "Cable de par trenzado no blindado (Unshielded Twisted Pair) con 8 hilos de cobre codificados por color (T568B). Categorías: Cat5e (1 Gbps a 100m), Cat6 (10 Gbps hasta 55m) y Cat6A (10 Gbps a 100m completos)."
        },
        {
          name: "Fibra Óptica",
          layer: "Capa 1 (Física): Pulsos de Fotones de Luz",
          svg: `
            <svg class="net-svg" viewBox="0 0 160 100" xmlns="http://www.w3.org/2000/svg">
              <!-- Tubo de fibra con núcleo brillante -->
              <rect x="20" y="40" width="120" height="20" rx="10" fill="#0f172a" stroke="#eab308" stroke-width="2"/>
              <line x1="25" y1="50" x2="135" y2="50" stroke="#38bdf8" stroke-width="4"/>
              <!-- Destellos de luz interna -->
              <circle cx="45" cy="50" r="3" fill="#ffffff"/>
              <circle cx="85" cy="50" r="3" fill="#ffffff"/>
              <circle cx="125" cy="50" r="3" fill="#ffffff"/>
            </svg>
          `,
          desc: "Transmite información transformando bits en pulsos de luz láser a través de filamentos de vidrio de silicio puro. Monomodo para enlaces continentales submarinos de miles de km; Multimodo para interiores de data centers. Totalmente inmune a interferencias electromagnéticas."
        },
        {
          name: "Servidores en Rack",
          layer: "Capa de Aplicación y Servicios 24/7",
          svg: `
            <svg class="net-svg" viewBox="0 0 160 100" xmlns="http://www.w3.org/2000/svg">
              <rect x="25" y="15" width="110" height="70" rx="3" fill="#1e293b" stroke="#64748b" stroke-width="2"/>
              <!-- Chasis 1U, 2U -->
              <rect x="30" y="22" width="100" height="12" fill="#0f172a" stroke="#38bdf8" stroke-width="1"/>
              <rect x="30" y="38" width="100" height="12" fill="#0f172a" stroke="#38bdf8" stroke-width="1"/>
              <rect x="30" y="54" width="100" height="24" fill="#0f172a" stroke="#38bdf8" stroke-width="1"/>
              <!-- LEDs y bahías hot-swap -->
              <circle cx="36" cy="28" r="1.5" fill="#22c55e"/>
              <circle cx="36" cy="44" r="1.5" fill="#22c55e"/>
              <circle cx="36" cy="66" r="1.5" fill="#22c55e"/>
            </svg>
          `,
          desc: "Computadores industriales ultracompactos montados en armarios estandarizados de 19 pulgadas. Sus alturas se miden en Unidades de Rack (1U = 1.75 pulgadas). Incluyen fuentes de poder redundantes y discos hot-swap que se reemplazan en caliente sin apagar el equipo."
        },
        {
          name: "Centros de Datos (Data Centers)",
          layer: "Infraestructura Crítica Global",
          svg: `
            <svg class="net-svg" viewBox="0 0 160 100" xmlns="http://www.w3.org/2000/svg">
              <rect x="20" y="20" width="120" height="65" rx="4" fill="#020617" stroke="#6366f1" stroke-width="2"/>
              <line x1="50" y1="20" x2="50" y2="85" stroke="#334155" stroke-width="2"/>
              <line x1="80" y1="20" x2="80" y2="85" stroke="#334155" stroke-width="2"/>
              <line x1="110" y1="20" x2="110" y2="85" stroke="#334155" stroke-width="2"/>
              <!-- Climatización y redundancia -->
              <text x="35" y="94" fill="#a5b4fc" font-size="7">Tier III/IV: 99.99% Uptime</text>
            </svg>
          `,
          desc: "Instalaciones de máxima seguridad que albergan miles de servidores. Disponen de pasillos fríos y calientes, sistemas de extinción por gas inocuo, generadores diésel de emergencia y múltiples conexiones directas a los backbones mundiales de Internet."
        }
      ];

      return `
        <!-- Simulador interactivo del Viaje de un Paquete -->
        <div class="network-section-card">
          <div class="section-title-wrap">
            <span class="badge-accent">Paso a Paso Interactivo</span>
            <h2 class="net-heading">1. El Viaje de un Paquete de Datos</h2>
            <p class="net-subhead">
              ¿Qué ocurre exactamente cuando escribes una URL como <code>https://tiquest.edu</code> en tu navegador y presionas Enter?
            </p>
          </div>

          <div class="packet-simulator-container">
            <div class="sim-steps-bar">
              <button class="sim-step-btn active" data-step="0">1. Resolución DNS</button>
              <button class="sim-step-btn" data-step="1">2. Handshake TCP</button>
              <button class="sim-step-btn" data-step="2">3. Enrutamiento IP</button>
              <button class="sim-step-btn" data-step="3">4. Solicitud y Respuesta HTTP</button>
            </div>

            <div class="sim-stage" id="packet-stage">
              <!-- Renderizado dinámico vía JavaScript -->
            </div>

            <div class="sim-controls">
              <button class="tq-btn tq-btn-sm tq-btn-outline" id="sim-prev-btn">⬅️ Paso Anterior</button>
              <button class="tq-btn tq-btn-sm tq-btn-primary" id="sim-next-btn">Siguiente Paso ➡️</button>
            </div>
          </div>
        </div>

        <!-- Dispositivos de Red -->
        <div class="network-section-card">
          <div class="section-title-wrap">
            <h2 class="net-heading">2. Dispositivos Fundamentales de Red</h2>
            <p class="net-subhead">El hardware que construye las carreteras digitales del mundo moderno.</p>
          </div>
          <div class="devices-grid">
            ${devices.map(d => `
              <div class="device-card">
                <div class="device-svg-box">${d.svg}</div>
                <div class="device-content">
                  <span class="device-layer">${d.layer}</span>
                  <h3 class="device-title">${d.name}</h3>
                  <p class="device-desc">${d.desc}</p>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Direccionamiento IP Básico -->
        <div class="network-section-card">
          <div class="section-title-wrap">
            <h2 class="net-heading">3. Direccionamiento IP: El Código Postal de Internet</h2>
            <p class="net-subhead">Cómo se identifican y comunican de forma única los dispositivos.</p>
          </div>
          <div class="ip-explainer">
            <div class="ip-diagram-visual">
              <div class="ip-octet-box">
                <span class="octet-val">192</span>
                <span class="octet-bin">11000000</span>
                <span class="octet-lbl">Octeto 1</span>
              </div>
              <span class="ip-dot">.</span>
              <div class="ip-octet-box">
                <span class="octet-val">168</span>
                <span class="octet-bin">10101000</span>
                <span class="octet-lbl">Octeto 2</span>
              </div>
              <span class="ip-dot">.</span>
              <div class="ip-octet-box">
                <span class="octet-val">1</span>
                <span class="octet-bin">00000001</span>
                <span class="octet-lbl">Octeto 3</span>
              </div>
              <span class="ip-dot">.</span>
              <div class="ip-octet-box">
                <span class="octet-val">25</span>
                <span class="octet-bin">00011001</span>
                <span class="octet-lbl">Octeto 4</span>
              </div>
            </div>

            <div class="ip-concepts-grid">
              <div class="ip-concept-card">
                <h4>Dirección IPv4 (32 bits)</h4>
                <p>Compuesta por 4 números separados por puntos, cada uno de 0 a 255 (8 bits cada uno). Ofrece unas 4,294 millones de combinaciones posibles.</p>
              </div>
              <div class="ip-concept-card">
                <h4>IP Privada vs. IP Pública</h4>
                <p>Las IPs privadas (como <code>192.168.x.x</code> o <code>10.x.x.x</code>) son exclusivas de tu hogar u oficina. Tu router usa una única IP pública para salir al mundo exterior.</p>
              </div>
              <div class="ip-concept-card">
                <h4>Máscara de Subred (255.255.255.0)</h4>
                <p>Define qué porción de la IP identifica a la red completa y qué porción identifica a tu equipo específico (Host).</p>
              </div>
              <div class="ip-concept-card">
                <h4>Puerta de Enlace (Default Gateway)</h4>
                <p>Es la dirección IP de tu router en la red local (generalmente <code>192.168.1.1</code> o <code>192.168.0.1</code>), por donde salen todos los paquetes hacia Internet.</p>
              </div>
            </div>

            <!-- Probador interactivo de IP -->
            <div class="ip-tester-box">
              <h4>🔍 Analizador Rápido de Direcciones IP</h4>
              <p>Ingresa una dirección IPv4 para analizar si es privada, pública o de prueba:</p>
              <div class="ip-input-row">
                <input type="text" id="ip-test-input" placeholder="Ej: 192.168.1.15" value="192.168.1.100" class="tq-input">
                <button class="tq-btn tq-btn-primary" id="ip-test-btn">Analizar IP</button>
              </div>
              <div id="ip-test-result" class="ip-result-box"></div>
            </div>
          </div>
        </div>
      `;
    }

    attachPacketSimulatorEvents(container) {
      const stepsData = [
        {
          title: "Paso 1: Resolución DNS (Domain Name System)",
          desc: "Tu computadora no comprende el nombre de texto 'tiquest.edu'. Consulta a la caché local y al Servidor DNS de tu proveedor, el cual actúa como la guía telefónica mundial y traduce el dominio a la dirección IP numérica del servidor: 198.51.100.42.",
          graphic: `
            <div class="step-viz step-viz-dns">
              <div class="viz-node viz-client">💻 Tu PC<br><small>192.168.1.50</small></div>
              <div class="viz-arrow">
                <span class="viz-packet-anim">¿Quién es tiquest.edu? ➡️</span>
              </div>
              <div class="viz-node viz-dns">🗄️ Servidor DNS<br><small>8.8.8.8</small></div>
              <div class="viz-arrow">
                <span class="viz-packet-anim-back">⬅️ Es 198.51.100.42</span>
              </div>
            </div>
          `
        },
        {
          title: "Paso 2: Apretón de Manos TCP (Three-Way Handshake)",
          desc: "Antes de transferir datos, el protocolo de control de transmisión (TCP) garantiza una conexión 100% fiable mediante 3 mensajes: 1. SYN (Tu PC envía sincronización) -> 2. SYN-ACK (El servidor confirma) -> 3. ACK (Tu PC ratifica la sesión establecida).",
          graphic: `
            <div class="step-viz step-viz-tcp">
              <div class="viz-node viz-client">💻 Tu PC</div>
              <div class="viz-handshake-lines">
                <div class="hs-line">1. SYN (Solicitud) ➡️</div>
                <div class="hs-line">⬅️ 2. SYN-ACK (Respuesta)</div>
                <div class="hs-line">3. ACK (Confirmación) ➡️</div>
              </div>
              <div class="viz-node viz-server">🌐 Servidor Web<br><small>198.51.100.42</small></div>
            </div>
          `
        },
        {
          title: "Paso 3: Fragmentación y Enrutamiento de Paquetes IP",
          desc: "La página web no viaja en un solo bloque macizo. Se divide en paquetes numerados de unos 1500 bytes (MTU). Cada paquete viaja independientemente a través de múltiples routers por cables transatlánticos, buscando siempre la ruta más veloz y menos congestionada.",
          graphic: `
            <div class="step-viz step-viz-routing">
              <div class="viz-node">🏠 Router Casa</div>
              <div class="viz-router-mesh">
                <span class="router-node">Router ISP 1</span>
                <span class="packet-flying">📦 Paquete #1</span>
                <span class="router-node">Router Tránsito</span>
                <span class="packet-flying">📦 Paquete #2</span>
                <span class="router-node">Router CDN</span>
              </div>
              <div class="viz-node">🏢 Centro de Datos</div>
            </div>
          `
        },
        {
          title: "Paso 4: Solicitud HTTP y Renderizado en Pantalla",
          desc: "Tu navegador envía un 'GET /index.html HTTP/1.1'. El servidor responde con 'HTTP/200 OK' entregando código HTML, CSS y JavaScript cifrado con TLS (HTTPS). Tu navegador reordena los paquetes recibidos y dibuja la interfaz en milisegundos.",
          graphic: `
            <div class="step-viz step-viz-render">
              <div class="viz-node viz-server">🌐 Servidor: HTTP 200 OK (HTML/CSS) ➡️</div>
              <div class="viz-node viz-client">💻 Navegador: Reensambla paquetes y ¡Renderiza la Web! 🎉</div>
            </div>
          `
        }
      ];

      const renderStep = (idx) => {
        this.packetStep = idx;
        const stage = container.querySelector('#packet-stage');
        const buttons = container.querySelectorAll('.sim-step-btn');
        if (!stage) return;

        buttons.forEach((b, i) => {
          b.classList.toggle('active', i === idx);
        });

        const data = stepsData[idx];
        stage.innerHTML = `
          <div class="sim-step-active">
            <h3 class="sim-step-title">${data.title}</h3>
            ${data.graphic}
            <p class="sim-step-desc">${data.desc}</p>
          </div>
        `;
      };

      // Inicializar paso 0
      renderStep(0);

      container.querySelectorAll('.sim-step-btn').forEach((b, i) => {
        b.addEventListener('click', () => {
          safePlayEffect('click');
          renderStep(i);
        });
      });

      const nextBtn = container.querySelector('#sim-next-btn');
      const prevBtn = container.querySelector('#sim-prev-btn');

      if (nextBtn) {
        nextBtn.addEventListener('click', () => {
          safePlayEffect('click');
          const next = (this.packetStep + 1) % stepsData.length;
          renderStep(next);
        });
      }

      if (prevBtn) {
        prevBtn.addEventListener('click', () => {
          safePlayEffect('click');
          const prev = (this.packetStep - 1 + stepsData.length) % stepsData.length;
          renderStep(prev);
        });
      }

      // Analizador de IP
      const testBtn = container.querySelector('#ip-test-btn');
      const testInput = container.querySelector('#ip-test-input');
      const testResult = container.querySelector('#ip-test-result');

      const analyzeIP = () => {
        const ip = testInput.value.trim();
        const parts = ip.split('.').map(Number);

        if (parts.length !== 4 || parts.some(p => isNaN(p) || p < 0 || p > 255)) {
          testResult.innerHTML = `<span class="res-bad">❌ Dirección IPv4 inválida. Debe tener 4 octetos entre 0 y 255 (ej: 192.168.1.1).</span>`;
          return;
        }

        let type = 'IP Pública Global';
        let detail = 'Enrutable directamente en la Internet abierta.';

        if (parts[0] === 10) {
          type = 'IP Privada (Clase A)';
          detail = 'Reservada para redes locales corporativas masivas (RFC 1918).';
        } else if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) {
          type = 'IP Privada (Clase B)';
          detail = 'Reservada para redes locales medianas (RFC 1918).';
        } else if (parts[0] === 192 && parts[1] === 168) {
          type = 'IP Privada (Clase C)';
          detail = 'La más común en enrutadores Wi-Fi hogareños y oficinas pequeñas.';
        } else if (parts[0] === 127) {
          type = 'Dirección de Bucle Local (Loopback / localhost)';
          detail = 'Apunta a tu propia máquina; los paquetes nunca salen a la tarjeta de red.';
        } else if (parts[0] === 169 && parts[1] === 254) {
          type = 'APIPA (Automatic Private IP Addressing)';
          detail = 'Asignada por el sistema cuando falla la conexión con el servidor DHCP.';
        }

        testResult.innerHTML = `
          <div class="res-good">
            <strong>Resultado: ${ip}</strong><br>
            <span>🏷️ <b>Clasificación:</b> ${type}</span><br>
            <small>ℹ️ ${detail}</small>
          </div>
        `;
      };

      if (testBtn) testBtn.addEventListener('click', analyzeIP);
      if (testInput) {
        testInput.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') analyzeIP();
        });
        analyzeIP();
      }
    }

    // --- HTML SUB-SECCIÓN B: Precaución y Ciberseguridad ---
    getSecurityHTML() {
      return `
        <!-- Simulador de Phishing -->
        <div class="network-section-card">
          <div class="section-title-wrap">
            <span class="badge-danger">Amenaza #1 en Internet</span>
            <h2 class="net-heading">1. Anatomía de un Ataque de Phishing</h2>
            <p class="net-subhead">
              Los cibercriminales intentan engañarte para que reveles tus claves bancarias o descargues troyanos.
              <b>Haz clic sobre los 6 elementos sospechosos (Banderas Rojas)</b> en este correo electrónico simulado para desactivarlos:
            </p>
          </div>

          <div class="phishing-lab-container">
            <div class="phishing-scoreboard">
              <span>Banderas Rojas Detectadas: <b id="phish-count">0</b> / 6</span>
              <div class="phish-progress-bar"><div id="phish-bar" style="width: 0%"></div></div>
            </div>

            <div class="fake-email-window">
              <div class="fake-email-topbar">
                <span>✉️ Cliente de Correo Seguro - Mensaje Entrante</span>
              </div>
              <div class="fake-email-headers">
                <div class="f-header-line">
                  <span class="f-lbl">De:</span>
                  <span class="phish-clickable" data-flag="sender" title="Haz clic para inspeccionar">
                    "Banco Nacional de Crédito" &lt;soporte@banc0-seguro-alerta.net&gt; 🚩
                  </span>
                </div>
                <div class="f-header-line">
                  <span class="f-lbl">Para:</span>
                  <span>usuario@correo.com</span>
                </div>
                <div class="f-header-line">
                  <span class="f-lbl">Asunto:</span>
                  <span class="phish-clickable" data-flag="urgency" title="Haz clic para inspeccionar">
                    ¡URGENTE! Su cuenta será suspendida en 2 horas por actividad sospechosa 🚩
                  </span>
                </div>
              </div>

              <div class="fake-email-body">
                <p>
                  <span class="phish-clickable" data-flag="greeting" title="Haz clic para inspeccionar">
                    Estimado señor/a cliente valuado, 🚩
                  </span>
                </p>
                <p>
                  Hemos detectado ingresos sospechosos en su cuenta bancaria. De acuerdo con nuestra política de seguridad federal, debe confirmar su identidad de inmediato para evitar el bloqueo total de sus fondos monetarios.
                </p>
                <div class="fake-btn-wrap">
                  <a href="javascript:void(0)" class="fake-action-btn phish-clickable" data-flag="fakelink" title="Haz clic para inspeccionar el enlace">
                    🔗 Haga Clic Aquí para Verificar su Cuenta Bancaria
                  </a>
                  <span class="fake-url-preview">Destino real: http://185.220.101.42/phish/login.php</span>
                </div>
                <p>
                  <span class="phish-clickable" data-flag="datarequest" title="Haz clic para inspeccionar">
                    Por favor, ingrese en el formulario su número de tarjeta, PIN de 4 dígitos y clave del cajero. 🚩
                  </span>
                </p>
                <div class="fake-attachment-box">
                  <span class="phish-clickable" data-flag="attachment" title="Haz clic para inspeccionar el adjunto">
                    📎 Adjunto: <b>formulario_reactivacion_banco.exe</b> (340 KB) 🚩
                  </span>
                </div>
              </div>
            </div>

            <div id="phish-feedback" class="phish-feedback-box">
              Haz clic en cualquier bandera roja (🚩) del correo para analizar por qué es una trampa.
            </div>
          </div>
        </div>

        <!-- Probador y Reglas de Contraseñas Blindadas -->
        <div class="network-section-card">
          <div class="section-title-wrap">
            <h2 class="net-heading">2. Reglas para Contraseñas Blindadas</h2>
            <p class="net-subhead">Construye credenciales que tarden siglos en ser descifradas por ataques de fuerza bruta.</p>
          </div>

          <div class="pwd-interactive-wrapper">
            <div class="pwd-rules-grid">
              <div class="pwd-rule-item">
                <span class="rule-icon">📏</span>
                <h4>Mínimo 12-16 caracteres</h4>
                <p>La longitud exponencialmente aumenta las combinaciones frente a ataques por GPU.</p>
              </div>
              <div class="pwd-rule-item">
                <span class="rule-icon">🔠</span>
                <h4>Mezcla Caótica</h4>
                <p>Combina mayúsculas, minúsculas, dígitos numéricos y símbolos (!@#$%^&*).</p>
              </div>
              <div class="pwd-rule-item">
                <span class="rule-icon">🚫</span>
                <h4>Cero Palabras del Diccionario</h4>
                <p>Los atacantes usan listas automatizadas con millones de palabras comunes.</p>
              </div>
              <div class="pwd-rule-item">
                <span class="rule-icon">🔐</span>
                <h4>Gestor de Contraseñas</h4>
                <p>Usa herramientas como Bitwarden para generar y recordar claves únicas por cada sitio.</p>
              </div>
              <div class="pwd-rule-item">
                <span class="rule-icon">📲</span>
                <h4>Activa 2FA / MFA</h4>
                <p>Usa aplicaciones como Google Authenticator. Aunque roben tu clave, no podrán entrar sin el código temporal.</p>
              </div>
            </div>

            <!-- Probador interactivo de contraseñas -->
            <div class="pwd-tester-box">
              <h3>🧪 Probador Interactivo de Fortaleza</h3>
              <p>Escribe una contraseña de prueba para medir su entropía y tiempo estimado de crackeo:</p>
              <div class="pwd-input-wrap">
                <input type="text" id="pwd-input" placeholder="Escribe aquí tu contraseña..." class="tq-input" value="Correct-Horse-Battery-2026!">
                <button class="tq-btn tq-btn-sm tq-btn-outline" id="pwd-gen-btn">🎲 Generar Clave Segura</button>
              </div>

              <div class="pwd-meter-container">
                <div class="pwd-meter-bar"><div id="pwd-meter-fill"></div></div>
                <div class="pwd-meter-labels">
                  <span id="pwd-strength-text">Muy Fuerte</span>
                  <span id="pwd-crack-time">Tiempo estimado de crackeo: Millones de años</span>
                </div>
              </div>

              <div class="pwd-checks" id="pwd-checks">
                <span class="pwd-chk" data-req="len">12+ caracteres</span>
                <span class="pwd-chk" data-req="upper">Mayúsculas</span>
                <span class="pwd-chk" data-req="lower">Minúsculas</span>
                <span class="pwd-chk" data-req="num">Números</span>
                <span class="pwd-chk" data-req="sym">Símbolos</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Peligros de Wi-Fi Público -->
        <div class="network-section-card">
          <div class="section-title-wrap">
            <h2 class="net-heading">3. Peligros del Wi-Fi Público</h2>
            <p class="net-subhead">Aeropuertos, cafeterías y hoteles: cómo protegerte en redes abiertas sin cifrar.</p>
          </div>
          <div class="wifi-scenarios-grid">
            <div class="wifi-card">
              <div class="wifi-icon">🕵️</div>
              <h3>Ataque Man-in-the-Middle (MitM)</h3>
              <p>Un atacante conectado a la misma red intercepta las tramas de datos que viajan por el aire entre tu dispositivo y el router, espiando tus conversaciones si no usas cifrado extremo a extremo.</p>
            </div>
            <div class="wifi-card">
              <div class="wifi-icon">👥</div>
              <h3>Redes Gemelo Malvado (Evil Twin)</h3>
              <p>El hacker crea una red Wi-Fi falsa con el mismo nombre del local ('Café_Gratis_WiFi') para que tu teléfono se conecte automáticamente y todo tu tráfico pase por su computadora espía.</p>
            </div>
            <div class="wifi-card">
              <div class="wifi-icon">🛡️</div>
              <h3>Protocolo de Supervivencia</h3>
              <ul class="wifi-tips-list">
                <li>Usa siempre una <b>VPN de confianza</b> que encapsule y cifre todo el túnel.</li>
                <li>Verifica siempre el candado verde <b>HTTPS</b> en la barra de direcciones.</li>
                <li><b>Nunca</b> realices transacciones bancarias ni compras con tarjeta en Wi-Fi público.</li>
                <li>Desactiva la opción de "Conexión automática a redes abiertas" en tu móvil.</li>
              </ul>
            </div>
          </div>
        </div>

        <!-- Prevención de Malware -->
        <div class="network-section-card">
          <div class="section-title-wrap">
            <h2 class="net-heading">4. Prevención de Malware y Amenazas Modernas</h2>
            <p class="net-subhead">Conoce los principales tipos de software malicioso y cómo neutralizarlos.</p>
          </div>
          <div class="malware-grid">
            <div class="malware-card">
              <div class="malware-badge badge-ransom">Extorsión Crítica</div>
              <h3>Ransomware</h3>
              <p>Cifra todos tus archivos personales (fotos, bases de datos) con algoritmos asimétricos indestructibles como RSA-4096 y exige un rescate en criptomonedas para desbloquearlos.</p>
              <div class="malware-shield">
                <b>🛡️ Escudo de Prevención:</b> Regla de copia de seguridad 3-2-1 (3 copias en 2 medios distintos y 1 fuera de línea).
              </div>
            </div>
            <div class="malware-card">
              <div class="malware-badge badge-trojan">Infiltración Oculta</div>
              <h3>Troyanos y Spyware</h3>
              <p>Se camuflan como programas legítimos, instaladores de juegos piratas o utilidades de video. Una vez ejecutados, abren puertas traseras e instalan registradores de teclado (keyloggers).</p>
              <div class="malware-shield">
                <b>🛡️ Escudo de Prevención:</b> Descarga software únicamente de tiendas o sitios oficiales verificados y mantén tu antivirus activo.
              </div>
            </div>
            <div class="malware-card">
              <div class="malware-badge badge-social">Manipulación Humana</div>
              <h3>Ingeniería Social</h3>
              <p>No ataca al software, sino a la psicología humana. Utiliza engaños de autoridad, miedo o codicia para convencerte de deshabilitar la seguridad o entregar contraseñas por teléfono.</p>
              <div class="malware-shield">
                <b>🛡️ Escudo de Prevención:</b> Filosofía 'Zero Trust' (Confianza Cero). Verifica siempre la identidad por canales independientes antes de ceder.
              </div>
            </div>
          </div>
        </div>
      `;
    }

    attachPhishingEvents(container) {
      const flagsInfo = {
        sender: "🚨 <b>Remitente Falso:</b> El nombre dice 'Banco Nacional' pero la dirección de correo real termina en <code>@banc0-seguro-alerta.net</code>. Los bancos oficiales NUNCA usan dominios con números sustituyendo letras ni dominios genéricos no verificados.",
        urgency: "🚨 <b>Urgencia Artificial:</b> Amenazan con 'suspender la cuenta en 2 horas'. Los atacantes usan el pánico para que actúes impulsivamente sin pensar ni verificar.",
        greeting: "🚨 <b>Saludo Genérico:</b> 'Estimado señor/a cliente valuado'. Tu banco real conoce tu nombre y apellido completos y nunca te llamará con fórmulas impersonales traducidas con programas automáticos.",
        fakelink: "🚨 <b>Enlace Trampa:</b> El texto visible parece seguro, pero al pasar el mouse apunta a una dirección IP numérica externa sin HTTPS (<code>http://185.220.101.42...</code>). Es un clon exacto de la web del banco para robar tus credenciales.",
        datarequest: "🚨 <b>Solicitud de Datos Confidenciales:</b> NINGÚN banco, entidad o servicio legítimo te pedirá tu contraseña, PIN de tarjeta o claves de acceso por correo electrónico.",
        attachment: "🚨 <b>Adjunto Peligroso (.exe):</b> Un archivo ejecutable jamás debe ser abierto desde un correo electrónico. En realidad es un troyano que tomaría control de tu computador."
      };

      const countEl = container.querySelector('#phish-count');
      const barEl = container.querySelector('#phish-bar');
      const feedbackEl = container.querySelector('#phish-feedback');

      container.querySelectorAll('.phish-clickable').forEach(el => {
        el.addEventListener('click', () => {
          const flag = el.getAttribute('data-flag');
          if (!flag) return;

          safePlayEffect('click');
          this.phishingFound.add(flag);
          el.classList.add('flag-found');

          const foundCount = this.phishingFound.size;
          if (countEl) countEl.textContent = foundCount;
          if (barEl) barEl.style.width = `${(foundCount / 6) * 100}%`;

          if (feedbackEl) {
            feedbackEl.innerHTML = flagsInfo[flag] || "Elemento detectado.";
            feedbackEl.className = "phish-feedback-box feedback-active";
          }

          if (foundCount === 6) {
            safePlayEffect('success');
            safeAddXP(50, 'Experto en detección de Phishing');
            setTimeout(() => {
              if (feedbackEl) {
                feedbackEl.innerHTML = "🎉 <b>¡Excelente trabajo de ciberseguridad!</b> Has identificado las 6 señales de alerta de este ataque de ingeniería social. ¡Ganaste +50 XP!";
                feedbackEl.className = "phish-feedback-box feedback-completed";
              }
            }, 300);
          }
        });
      });
    }

    attachPasswordEvents(container) {
      const pwdInput = container.querySelector('#pwd-input');
      const meterFill = container.querySelector('#pwd-meter-fill');
      const strengthText = container.querySelector('#pwd-strength-text');
      const crackTime = container.querySelector('#pwd-crack-time');
      const genBtn = container.querySelector('#pwd-gen-btn');
      const checks = container.querySelectorAll('.pwd-chk');

      const checkPassword = () => {
        if (!pwdInput) return;
        const val = pwdInput.value;
        const len = val.length;
        const hasUpper = /[A-Z]/.test(val);
        const hasLower = /[a-z]/.test(val);
        const hasNum = /[0-9]/.test(val);
        const hasSym = /[^A-Za-z0-9]/.test(val);

        // Actualizar badges de chequeo
        checks.forEach(chk => {
          const req = chk.getAttribute('data-req');
          let ok = false;
          if (req === 'len') ok = len >= 12;
          if (req === 'upper') ok = hasUpper;
          if (req === 'lower') ok = hasLower;
          if (req === 'num') ok = hasNum;
          if (req === 'sym') ok = hasSym;
          chk.classList.toggle('chk-ok', ok);
        });

        // Cálculo de entropía simplificada
        let pool = 0;
        if (hasLower) pool += 26;
        if (hasUpper) pool += 26;
        if (hasNum) pool += 10;
        if (hasSym) pool += 33;

        let score = 0;
        if (len >= 8) score += 20;
        if (len >= 12) score += 25;
        if (len >= 16) score += 15;
        if (hasUpper && hasLower) score += 15;
        if (hasNum) score += 10;
        if (hasSym) score += 15;

        score = Math.min(100, Math.max(5, score));

        let color = '#ef4444';
        let label = 'Muy Débil';
        let time = 'Menos de un segundo';

        if (score >= 80) {
          color = '#22c55e';
          label = 'Impenetrable';
          time = 'Varios millones de años en supercomputadoras';
        } else if (score >= 60) {
          color = '#38bdf8';
          label = 'Fuerte';
          time = 'Aproximadamente 400 a 10,000 años';
        } else if (score >= 40) {
          color = '#eab308';
          label = 'Media';
          time = 'Entre 3 horas y varios días';
        }

        if (meterFill) {
          meterFill.style.width = `${score}%`;
          meterFill.style.backgroundColor = color;
        }
        if (strengthText) {
          strengthText.textContent = label;
          strengthText.style.color = color;
        }
        if (crackTime) crackTime.textContent = `Tiempo de crackeo estimado: ${time}`;
      };

      if (pwdInput) {
        pwdInput.addEventListener('input', checkPassword);
        checkPassword();
      }

      if (genBtn) {
        genBtn.addEventListener('click', () => {
          safePlayEffect('click');
          const words = ['Titan', 'Cyber', 'Quantum', 'Falcon', 'Matrix', 'Nexus', 'Shield', 'Vector'];
          const syms = ['#', '$', '!', '&', '*', '@', '='];
          const randWord1 = words[Math.floor(Math.random() * words.length)];
          const randWord2 = words[Math.floor(Math.random() * words.length)];
          const randNum = Math.floor(100 + Math.random() * 900);
          const randSym = syms[Math.floor(Math.random() * syms.length)];
          pwdInput.value = `${randWord1}-${randWord2}${randSym}${randNum}!`;
          checkPassword();
        });
      }
    }

    // =========================================================================
    // GALERÍA MULTIMEDIA UNIFICADA
    // =========================================================================
    renderGallery() {
      const container = document.getElementById('section-gallery');
      if (!container) return;

      container.innerHTML = `
        <div class="module-container">
          <!-- Cabecera de la Galería -->
          <div class="module-header bg-gradient-gallery">
            <div class="module-header-content">
              <span class="module-badge">Multimedia</span>
              <h1 class="module-title">Galería Interactiva y Sala de Sonidos</h1>
              <p class="module-subtitle">
                Explora el museo de sistemas operativos, el hardware al microscopio, experimenta con el sintetizador de sonidos retro y accede a las cápsulas animadas.
              </p>
            </div>
          </div>

          <!-- Pestañas de la Galería -->
          <div class="module-subnav">
            <button class="subnav-tab ${this.currentGalleryTab === 'os' ? 'active' : ''}" data-target="os">
              🖥️ Sistemas Operativos
            </button>
            <button class="subnav-tab ${this.currentGalleryTab === 'hardware' ? 'active' : ''}" data-target="hardware">
              ⚙️ Hardware
            </button>
            <button class="subnav-tab ${this.currentGalleryTab === 'soundboard' ? 'active' : ''}" data-target="soundboard">
              🎹 Sala de Sonidos
            </button>
            <button class="subnav-tab ${this.currentGalleryTab === 'capsules' ? 'active' : ''}" data-target="capsules">
              🎬 Cápsulas de Video
            </button>
          </div>

          <!-- Contenido de las Pestañas de Galería -->
          <div class="module-tab-content">
            <div id="gal-tab-os" class="subtab-panel ${this.currentGalleryTab === 'os' ? 'active' : ''}">
              ${this.getOSMuseumHTML()}
            </div>
            <div id="gal-tab-hardware" class="subtab-panel ${this.currentGalleryTab === 'hardware' ? 'active' : ''}">
              ${this.getHardwareHTML()}
            </div>
            <div id="gal-tab-soundboard" class="subtab-panel ${this.currentGalleryTab === 'soundboard' ? 'active' : ''}">
              ${this.getSoundboardHTML()}
            </div>
            <div id="gal-tab-capsules" class="subtab-panel ${this.currentGalleryTab === 'capsules' ? 'active' : ''}">
              ${this.getGalleryCapsulesHTML()}
            </div>
          </div>
        </div>
      `;

      this.attachGalleryEvents(container);
    }

    attachGalleryEvents(container) {
      container.querySelectorAll('.module-subnav .subnav-tab').forEach(btn => {
        btn.addEventListener('click', () => {
          safePlayEffect('click');
          const target = btn.getAttribute('data-target');
          this.currentGalleryTab = target;
          container.querySelectorAll('.module-subnav .subnav-tab').forEach(b => b.classList.remove('active'));
          container.querySelectorAll('.subtab-panel').forEach(p => p.classList.remove('active'));
          btn.classList.add('active');
          const panel = container.querySelector(`#gal-tab-${target}`);
          if (panel) panel.classList.add('active');
        });
      });

      // Soundboard pad buttons
      container.querySelectorAll('.sound-pad').forEach(pad => {
        pad.addEventListener('click', () => {
          const sound = pad.getAttribute('data-sound');
          const isEffect = pad.getAttribute('data-iseffect') === 'true';
          if (isEffect) {
            safePlayEffect(sound);
          } else {
            safePlaySound(sound);
          }
          pad.classList.add('pad-active');
          setTimeout(() => pad.classList.remove('pad-active'), 500);
        });
      });

      // OS sounds and TTS inside Gallery
      container.querySelectorAll('.os-play-sound-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const soundId = btn.getAttribute('data-sound');
          safePlaySound(soundId);
        });
      });

      container.querySelectorAll('.os-tts-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const text = btn.getAttribute('data-tts');
          if (text) safeSpeak(text);
        });
      });

      // Capsules jump button
      container.querySelectorAll('.goto-capsule-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const capId = btn.getAttribute('data-capsule');
          safeNavigate('capsules');
          if (window.TIQuest.capsules && typeof window.TIQuest.capsules.playCapsule === 'function') {
            setTimeout(() => window.TIQuest.capsules.playCapsule(capId), 200);
          }
        });
      });
    }

    getSoundboardHTML() {
      const sounds = [
        { id: "win95", name: "Windows 95", isEffect: false, icon: "🪟", color: "#2563eb" },
        { id: "win98", name: "Windows 98", isEffect: false, icon: "💻", color: "#0284c7" },
        { id: "winxp", name: "Windows XP", isEffect: false, icon: "🌄", color: "#16a34a" },
        { id: "winvista", name: "Windows Vista", isEffect: false, icon: "💎", color: "#0d9488" },
        { id: "win10", name: "Windows 10", isEffect: false, icon: "💠", color: "#4f46e5" },
        { id: "mac-chime", name: "Mac Chime", isEffect: false, icon: "🍎", color: "#9333ea" },
        { id: "modem", name: "Modem Dial-up 56k", isEffect: true, icon: "📞", color: "#ea580c" },
        { id: "cpu-beep", name: "BIOS Beep", isEffect: true, icon: "⚡", color: "#ca8a04" },
        { id: "harddrive", name: "Acceso Disco HDD", isEffect: true, icon: "💾", color: "#475569" },
        { id: "server-hum", name: "Zumbido Servidor", isEffect: true, icon: "🏢", color: "#0891b2" },
        { id: "quest-complete", name: "¡Fanfarria de Victoria!", isEffect: true, icon: "🏆", color: "#eab308" },
        { id: "click", name: "Clic Mecánico", isEffect: true, icon: "🔘", color: "#64748b" },
        { id: "success", name: "Acierto / Éxito", isEffect: true, icon: "✅", color: "#10b981" },
        { id: "error", name: "Error Crítico", isEffect: true, icon: "❌", color: "#ef4444" }
      ];

      return `
        <div class="soundboard-container">
          <div class="soundboard-header">
            <h3>🎹 Sintetizador y Soundboard Web Audio</h3>
            <p>Todos estos sonidos son generados en tiempo real mediante el motor de síntesis Web Audio API, sin requerir descargas de archivos mp3 externos.</p>
          </div>
          <div class="soundboard-grid">
            ${sounds.map(s => `
              <button class="sound-pad" data-sound="${s.id}" data-iseffect="${s.isEffect}" style="--pad-color: ${s.color}">
                <span class="pad-icon">${s.icon}</span>
                <span class="pad-title">${s.name}</span>
                <span class="pad-wave"></span>
              </button>
            `).join('')}
          </div>
        </div>
      `;
    }

    getGalleryCapsulesHTML() {
      const capsules = [
        {
          id: "capsule-1",
          title: "De los Tubos de Vacío al Bolsillo",
          dur: "45 segundos",
          desc: "Un viaje visual acelerado que muestra la miniaturización extrema desde los 18,000 tubos de la ENIAC hasta los chips nanométricos en tu teléfono.",
          icon: "⏳"
        },
        {
          id: "capsule-2",
          title: "El Viaje de un Paquete de Datos",
          dur: "45 segundos",
          desc: "Acompaña a un paquete de datos TCP/IP atravesando servidores DNS, switches y cables submarinos transoceánicos.",
          icon: "🌐"
        },
        {
          id: "capsule-3",
          title: "Escudo Digital: Detectar Phishing en 5 Segundos",
          dur: "40 segundos",
          desc: "Técnica ultra rápida de 5 pasos para escanear y neutralizar correos fraudulentos e ingeniería social antes de hacer clic.",
          icon: "🛡️"
        }
      ];

      return `
        <div class="capsules-gallery-view">
          <div class="capsules-header">
            <h3>🎬 Micro-Videos Educativos Interactivos</h3>
            <p>Animaciones sincronizadas en tiempo real sobre Canvas con narración por voz artificial (TTS).</p>
          </div>
          <div class="capsules-card-grid">
            ${capsules.map(c => `
              <div class="capsule-preview-card">
                <div class="cap-card-icon">${c.icon}</div>
                <div class="cap-card-body">
                  <span class="cap-duration">⏱️ ${c.dur}</span>
                  <h4 class="cap-title">${c.title}</h4>
                  <p class="cap-desc">${c.desc}</p>
                </div>
                <button class="tq-btn tq-btn-primary goto-capsule-btn" data-capsule="${c.id}">
                  ▶️ Ver Cápsula en Vivo
                </button>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }
  }

  // Instanciar en el espacio global
  window.TIQuest.modules = new ModulesRenderer();

})();
