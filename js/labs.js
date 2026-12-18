/**
 * TI QUEST - Laboratorios Interactivos Simulados (labs.js)
 * Implementa las 6 experiencias prácticas principales (PDF 2, Sección 10):
 * 1. lab-hardware: Ensamblaje y componentes (Novato..Experto + pregunta de verificación)
 * 2. lab-cisco: Mini Simulador Cisco Básico (Topología + CLI simulada)
 * 3. lab-rj45: Taller de Redes RJ45 (T568A/B, corte, ponchado y tester de 8 pines)
 * 4. lab-code: Programación Básica PSeInt <-> Python (huecos, bloques, intérprete acotado y casos límite)
 * 5. lab-bugs: Caza de Bugs (edición, diagnóstico por línea y pruebas)
 * 6. lab-security: Fortaleza Digital (claves ficticias, diccionario, supuestos y tasa r)
 */

(function () {
  'use strict';

  window.TIQuest = window.TIQuest || {};

  const LABS_META = [
    { id: 'lab-hardware', topic: 'hardware', icon: '🖥️', title: 'Taller de Ensamblaje', desc: 'Monta piezas, respeta dependencias y diagnostica fallos simulados.', xp: 150 },
    { id: 'lab-cisco', topic: 'redes', icon: '🐸', title: 'Desafío de Redes y Packet Tracer', desc: 'Salta por el estanque respondiendo preguntas básicas y mira animaciones en vivo de cómo funciona la red.', xp: 180 },
    { id: 'lab-rj45', topic: 'redes', icon: '🔌', title: 'Taller de Redes RJ45', desc: 'Ordena 8 hilos T568A/T568B, corta, poncha y comprueba continuidad.', xp: 150 },
    { id: 'lab-code', topic: 'programacion', icon: '🧩', title: 'PSeInt ↔ Python', desc: 'Recorre las 7 estructuras con diagramas de flujo, casos de prueba y traza de variables.', xp: 160 },
    { id: 'lab-bugs', topic: 'programacion', icon: '🐞', title: 'Caza de Bugs', desc: 'Localiza errores de sintaxis o lógica y supera todos los casos límite.', xp: 160 },
    { id: 'lab-security', topic: 'ciberseguridad', icon: '🔐', title: 'Fortaleza Digital', desc: 'Evalúa claves ficticias, patrones y tasa de intentos con criterios NIST.', xp: 150 }
  ];

  function recordLabCompletion(labId, title, score, maxScore, xpCap, moduleIdLinked) {
    const gam = window.TIQuest.gamification;
    if (!gam) return { xpAwarded: 0, bestScore: score };
    const res = gam.recordActivityResult({
      id: labId,
      type: 'lab',
      score,
      maxScore,
      xpCap,
      passed: true,
      isPractice: false,
      title
    });
    const linked = moduleIdLinked || window.TIQuest._pendingModulePractice;
    if (linked) {
      gam.markModulePracticePassed(linked, Math.round((score / maxScore) * 100));
      window.TIQuest._pendingModulePractice = null;
    }
    if (window.TIQuest.audio?.playEffect) window.TIQuest.audio.playEffect('correct');
    return res;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  class LabsManager {
    constructor() {
      this.activeLabId = null;
      this.activeLevel = 'Novato';
      this.linkedModuleId = null;
      this.cleanupFns = [];
    }

    cleanup() {
      this.cleanupFns.forEach((fn) => {
        try { fn(); } catch (e) {}
      });
      this.cleanupFns = [];
    }

    openLab(labId, level = null, moduleId = null) {
      this.cleanup();
      this.activeLabId = labId;
      this.activeLevel = level || (window.TIQuest.gamification?.getPreferredLevel() || 'Novato');
      this.linkedModuleId = moduleId || window.TIQuest._pendingModulePractice || null;
      this.render();
    }

    render() {
      const container = document.getElementById('labs-workspace');
      if (!container) return;

      const bc = document.getElementById('header-breadcrumb');
      if (bc) {
        const meta = LABS_META.find((l) => l.id === this.activeLabId);
        bc.textContent = meta ? `· Talleres / ${meta.title} (${this.activeLevel})` : '· Talleres Interactivos';
      }

      if (!this.activeLabId) {
        this.renderHub(container);
        return;
      }

      switch (this.activeLabId) {
        case 'lab-hardware':
          if (window.TIQuest.engine3d) {
            window.TIQuest.engine3d.mountHardwareLab3D(container, { level: this.activeLevel, moduleId: this.linkedModuleId, onBack: () => { this.activeLabId = null; this.render(); } });
          } else this.renderHardwareLab(container);
          break;
        case 'lab-cisco': this.renderCiscoLab(container); break;
        case 'lab-rj45':
          if (window.TIQuest.engine3d) {
            window.TIQuest.engine3d.mountRJ45Lab3D(container, { level: this.activeLevel, moduleId: this.linkedModuleId, onBack: () => { this.activeLabId = null; this.render(); } });
          } else this.renderRJ45Lab(container);
          break;
        case 'lab-code': this.renderCodeLab(container); break;
        case 'lab-bugs': this.renderBugsLab(container); break;
        case 'lab-security': this.renderSecurityLab(container); break;
        default: this.renderHub(container);
      }
    }

    renderHub(container) {
      const gam = window.TIQuest.gamification;
      container.innerHTML = `
        <div class="arcade-hero-fig1">
          <div>
            <span class="module-badge">LABORATORIOS SIMULADOS</span>
            <h1 style="font-size:28px; margin:4px 0;">Talleres de Práctica Guiada</h1>
            <p style="margin:0; color:#2B3E3F; max-width:650px;">
              Simulaciones educativas con reglas explícitas, diagnóstico de errores y alternativa accesible por teclado o clic. No ejecutan cambios reales en tu equipo ni en redes externas.
            </p>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            ${['Novato', 'Intermedio', 'Avanzado', 'Experto'].map((lvl) => `
              <button type="button" class="btn btn-sm ${this.activeLevel === lvl ? 'btn-encarta-green' : 'btn-secondary'}" data-hub-level="${lvl}">${lvl}</button>
            `).join('')}
          </div>
        </div>

        <div class="arcade-games-grid">
          ${LABS_META.map((lab) => {
            const rec = gam?.getActivityRecord(lab.id);
            const passed = rec && rec.passed;
            return `
              <article class="arcade-game-card">
                <div>
                  <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                    <span style="font-size:28px;">${lab.icon}</span>
                    <span class="level-status-pill ${passed ? 'status-approved' : 'status-available'}">
                      ${passed ? `Aprobado (${rec.bestScore} pts)` : `+${lab.xp} pts máx.`}
                    </span>
                  </div>
                  <h2 style="font-size:17px; margin-bottom:4px;">${lab.title}</h2>
                  <p style="font-size:13px; margin:0;">${lab.desc}</p>
                </div>
                <button type="button" class="btn btn-encarta-green btn-block" data-open-lab="${lab.id}">Abrir taller →</button>
              </article>
            `;
          }).join('')}
        </div>
      `;

      container.querySelectorAll('[data-hub-level]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.activeLevel = btn.getAttribute('data-hub-level');
          gam?.setPreferredLevel(this.activeLevel);
          this.renderHub(container);
        });
      });

      container.querySelectorAll('[data-open-lab]').forEach((btn) => {
        btn.addEventListener('click', () => this.openLab(btn.getAttribute('data-open-lab')));
      });
    }

    _labHeaderHTML(meta) {
      const rec = window.TIQuest.gamification?.getActivityRecord(meta.id);
      return `
        <div class="game-header">
          <div>
            <button type="button" class="btn btn-secondary btn-sm" id="btn-lab-back-hub">← Todos los talleres</button>
            <h1 class="game-title-text" style="margin-top:8px;">${meta.icon} ${meta.title} <span class="level-status-pill status-in_progress">${this.activeLevel}</span></h1>
          </div>
          <div class="game-meta-group">
            ${rec && rec.passed ? `<span class="game-score">Mejor marca: ${rec.bestScore} pts</span>` : `<span class="game-score">Hasta +${meta.xp} pts</span>`}
            <button type="button" class="btn btn-cream btn-sm" id="btn-lab-help">💊 Píldora / Ayuda</button>
          </div>
        </div>
      `;
    }

    _bindHeaderBackAndHelp(container, helpText) {
      const back = container.querySelector('#btn-lab-back-hub');
      if (back) {
        back.addEventListener('click', () => {
          this.cleanup();
          this.activeLabId = null;
          this.render();
        });
      }
      const help = container.querySelector('#btn-lab-help');
      if (help) {
        help.addEventListener('click', () => {
          if (window.TIQuest.tutor?.showHint) {
            window.TIQuest.tutor.showHint({ title: 'Guía del Taller', hint: helpText });
          } else {
            alert(helpText);
          }
        });
      }
    }

    /* =========================================================================
       1. TALLER DE ENSAMBLAJE Y COMPONENTES (Sec 10.5.1)
       ========================================================================= */
    renderHardwareLab(container) {
      const meta = LABS_META[0];
      const parts = [
        { id: 'cpu', name: 'Procesador (CPU)', slot: 'socket', order: 1, hint: 'Va en el zócalo central antes del disipador.', fn: 'Ejecuta instrucciones aritméticas y de control del sistema.' },
        { id: 'ram', name: 'Memoria RAM DDR', slot: 'dimm', order: 2, hint: 'Ranuras verticales largas con muesca asimétrica.', fn: 'Almacena datos e instrucciones activas de forma volátil y rápida.' },
        { id: 'ssd', name: 'Unidad SSD M.2', slot: 'm2', order: 3, hint: 'Ranura horizontal compacta sobre la placa base.', fn: 'Guarda el sistema operativo y archivos de forma persistente.' },
        { id: 'psu', name: 'Fuente de Poder (PSU)', slot: 'psu-bay', order: 4, hint: 'Alimenta la placa base (ATX 24 pines) y componentes.', fn: 'Convierte corriente alterna en voltajes continuos regulados.' },
        { id: 'gpu', name: 'Tarjeta Gráfica (GPU)', slot: 'pcie', order: 5, hint: 'Ranura PCIe x16 larga; se instala al final para no estorbar.', fn: 'Procesa gráficos en paralelo y envía señal al monitor.' }
      ];

      const installed = new Set();
      let selectedPartId = null;
      let diagnosticMsg = 'Selecciona una pieza y pulsa su ranura correspondiente (o arrástrala). En Experto también diagnosticarás un fallo.';
      let stepQuestionShown = false;
      const isExpert = this.activeLevel === 'Experto';

      const draw = () => {
        const allPlaced = parts.every((p) => installed.has(p.id));
        container.innerHTML = `
          <div class="lab-shell fade-in">
            ${this._labHeaderHTML(meta)}
            <p style="font-size:13.5px; margin-bottom:14px;">
              <strong>Regla pedagógica:</strong> Debes respetar conectores y dependencias (ej. instala la CPU antes que la GPU grande para no obstruir la placa). Luego responderás una pregunta sobre la función resuelta.
            </p>

            <div class="grid-2" style="align-items:start;">
              <!-- Banco de piezas -->
              <div style="background:var(--bg-card-alt); border:1.5px solid var(--border-color); border-radius:14px; padding:16px;">
                <h2 style="font-size:15px; margin-bottom:10px;">🧰 Piezas disponibles (clic o arrastre)</h2>
                <div style="display:flex; flex-direction:column; gap:8px;">
                  ${parts.map((p) => {
                    const done = installed.has(p.id);
                    const sel = selectedPartId === p.id;
                    return `
                      <button
                        type="button"
                        class="btn ${done ? 'btn-cream' : sel ? 'btn-gold' : 'btn-secondary'}"
                        style="justify-content:space-between;"
                        draggable="${!done}"
                        data-hw-part="${p.id}"
                        ${done ? 'disabled' : ''}
                      >
                        <span>${done ? '✓ ' : ''}${p.name}</span>
                        <span style="font-size:11px; opacity:0.8;">${done ? 'Instalada' : sel ? 'Seleccionada' : 'Elegir'}</span>
                      </button>
                    `;
                  }).join('')}
                </div>
                <div style="margin-top:12px; display:flex; gap:8px;">
                  <button type="button" class="btn btn-cream btn-sm" id="btn-hw-disassemble">🔧 Desmontar todo</button>
                </div>
              </div>

              <!-- Placa base interactiva -->
              <div style="background:#EEF5EB; border:2px solid #74B87A; border-radius:14px; padding:16px;">
                <h2 style="font-size:15px; margin-bottom:10px;">🟩 Placa Base y Gabinete Interactivo</h2>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
                  ${parts.map((p) => {
                    const done = installed.has(p.id);
                    return `
                      <button
                        type="button"
                        class="drop-zone ${done ? 'dropped' : ''}"
                        data-hw-slot="${p.slot}"
                        style="min-height:76px; text-align:center;"
                      >
                        <strong style="font-size:12.5px; color:var(--text-primary);">Ranura ${p.slot.toUpperCase()}</strong>
                        <span style="font-size:11.5px; color:var(--text-secondary);">${done ? `✅ ${p.name}` : 'Colocar componente aquí'}</span>
                      </button>
                    `;
                  }).join('')}
                </div>

                <div role="status" aria-live="polite" style="margin-top:12px; padding:10px 12px; border-radius:10px; background:#FFFFFF; border:1.5px solid var(--border-color); font-size:13px;">
                  <strong>Estado del montaje:</strong> ${diagnosticMsg}
                </div>
              </div>
            </div>

            ${allPlaced ? `
              <div style="margin-top:18px; padding:18px; border-radius:14px; background:#FFFBEB; border:2px solid var(--sun-gold);">
                <h3 style="font-size:16px; margin-bottom:8px;">
                  ${isExpert ? '🩺 Diagnóstico Experto + Verificación Final' : '✅ Verificación Conceptual Obligatoria'}
                </h3>
                <p style="font-size:13.5px; margin-bottom:10px;">
                  ${isExpert
                    ? 'Caso simulado: Tras montar el PC, encienden los ventiladores pero no da imagen y el BIOS emite 3 pitidos cortos repetidos. ¿Qué debes revisar y qué función cumple?'
                    : 'Para aprobar el taller, responde: ¿Por qué la memoria RAM es indispensable junto al SSD al abrir un programa?'}
                </p>
                <div class="game-options-grid" id="hw-verify-options">
                  ${isExpert ? `
                    <button type="button" class="game-option" data-hw-ans="correct">Reasentar la memoria RAM en las ranuras DIMM; guarda datos activos volátiles que la CPU necesita al arrancar.</button>
                    <button type="button" class="game-option" data-hw-ans="wrong">Cambiar el cable de audio verde; la RAM solo sirve para guardar fotos permanentemente.</button>
                  ` : `
                    <button type="button" class="game-option" data-hw-ans="correct">Porque la RAM almacena temporalmente a alta velocidad los datos en ejecución mientras el SSD guarda los archivos de forma persistente.</button>
                    <button type="button" class="game-option" data-hw-ans="wrong">Porque la RAM convierte la corriente alterna en continua y reemplaza a la PSU.</button>
                  `}
                </div>
                <div id="hw-verify-feedback" style="margin-top:10px; font-weight:700;"></div>
              </div>
            ` : ''}
          </div>
        `;

        this._bindHeaderBackAndHelp(container, 'Orden recomendado: CPU en Socket → RAM en DIMM → SSD en M.2 → PSU en bahía → GPU en PCIe x16.');

        container.querySelectorAll('[data-hw-part]').forEach((btn) => {
          btn.addEventListener('click', () => {
            selectedPartId = btn.getAttribute('data-hw-part');
            draw();
          });
          btn.addEventListener('dragstart', (e) => {
            selectedPartId = btn.getAttribute('data-hw-part');
            e.dataTransfer?.setData('text/plain', selectedPartId);
          });
        });

        const tryPlace = (slotName, partId) => {
          const part = parts.find((p) => p.id === partId);
          if (!part) {
            diagnosticMsg = 'Primero selecciona o arrastra una pieza de la lista izquierda.';
            draw();
            return;
          }
          if (part.slot !== slotName) {
            diagnosticMsg = `❌ Incompatibilidad física: "${part.name}" no encaja en ${slotName.toUpperCase()}. ${part.hint}`;
            window.TIQuest.audio?.playEffect('wrong');
            draw();
            return;
          }
          if (part.id === 'gpu' && !installed.has('cpu')) {
            diagnosticMsg = '⚠️ Dependencia de montaje: instala primero el Procesador (CPU) antes de montar la GPU grande.';
            window.TIQuest.audio?.playEffect('wrong');
            draw();
            return;
          }
          installed.add(part.id);
          selectedPartId = null;
          diagnosticMsg = `✅ ${part.name} instalada correctamente. Función: ${part.fn}`;
          window.TIQuest.audio?.playEffect('correct');
          draw();
        };

        container.querySelectorAll('[data-hw-slot]').forEach((slotEl) => {
          slotEl.addEventListener('click', () => {
            tryPlace(slotEl.getAttribute('data-hw-slot'), selectedPartId);
          });
          slotEl.addEventListener('dragover', (e) => {
            e.preventDefault();
            slotEl.classList.add('dragover');
          });
          slotEl.addEventListener('dragleave', () => slotEl.classList.remove('dragover'));
          slotEl.addEventListener('drop', (e) => {
            e.preventDefault();
            slotEl.classList.remove('dragover');
            const pid = e.dataTransfer?.getData('text/plain') || selectedPartId;
            tryPlace(slotEl.getAttribute('data-hw-slot'), pid);
          });
        });

        const disBtn = container.querySelector('#btn-hw-disassemble');
        if (disBtn) {
          disBtn.addEventListener('click', () => {
            installed.clear();
            selectedPartId = null;
            diagnosticMsg = 'Piezas desmontadas. Vuelve a ensamblar respetando dependencias.';
            draw();
          });
        }

        container.querySelectorAll('[data-hw-ans]').forEach((opt) => {
          opt.addEventListener('click', () => {
            const fb = container.querySelector('#hw-verify-feedback');
            if (opt.getAttribute('data-hw-ans') === 'correct') {
              opt.classList.add('correct');
              const res = recordLabCompletion(meta.id, meta.title, 100, 100, meta.xp, this.linkedModuleId);
              if (fb) fb.innerHTML = `🎉 ¡Taller aprobado! Mejor marca: ${res.bestScore} pts (+${res.xpAwarded} XP nuevos).`;
            } else {
              opt.classList.add('wrong');
              window.TIQuest.audio?.playEffect('wrong');
              if (fb) fb.innerHTML = '❌ Revisa la función de la RAM frente al almacenamiento y la fuente de poder.';
            }
          });
        });
      };

      draw();
    }

    /* =========================================================================
       2. DESAFÍO DE REDES Y PACKET TRACER (ESTILO FROGGY JUMPS + ANIMACIONES)
       ========================================================================= */
    renderCiscoLab(container) {
      const meta = LABS_META[1];

      const FROGGY_BANK = {
        Novato: [
          {
            q: '¿Qué es un Firewall (Cortafuegos) en una red o en Packet Tracer?',
            options: ['Dispositivo de impresión', 'Dispositivo de seguridad de red', 'Dispositivo de almacenamiento'],
            correct: 1,
            demo: 'firewall',
            cmd: 'Firewall: Permitir tráfico seguro ✅ · Bloquear ataques 🛑',
            explain: 'Vigila los mensajes que entran y salen: deja pasar los seguros y bloquea virus o intrusos.'
          },
          {
            q: '¿Qué aparato une varias computadoras cercanas dentro de un mismo salón o edificio?',
            options: ['Un Switch', 'Un Escáner láser', 'Una Tarjeta de sonido'],
            correct: 0,
            demo: 'switch',
            cmd: 'Switch: Conecta PCs cercanas en red local (LAN)',
            explain: 'El Switch recibe el mensaje y lo entrega exactamente al puerto de la computadora destino.'
          },
          {
            q: '¿Qué dispositivo funciona como puente para conectar tu red local con Internet u otra ciudad?',
            options: ['El Monitor', 'El Router', 'El Teclado'],
            correct: 1,
            demo: 'router',
            cmd: 'Router: Enruta mensajes hacia afuera de tu red',
            explain: 'El Router decide el mejor camino para llevar tus mensajes de una red a otra.'
          },
          {
            q: '¿Para qué sirve el comando básico "ping" entre dos computadoras?',
            options: ['Para apagar el monitor', 'Para comprobar si hay conexión y respuesta', 'Para borrar fotos antiguas'],
            correct: 1,
            demo: 'ping',
            cmd: 'ping 192.168.1.20',
            explain: 'Envía un saludo de ida y vuelta para confirmar si el otro equipo responde y en cuántos milisegundos.'
          },
          {
            q: '¿Qué es una Dirección IP en términos sencillos?',
            options: ['El color del cable de red', 'El número único que identifica a cada equipo en la red', 'La batería interna del mouse'],
            correct: 1,
            demo: 'dhcp',
            cmd: 'ipconfig  (Muestra tu IP, ej: 192.168.1.10)',
            explain: 'Es como el número de casa: sin dirección IP única, los mensajes no sabrían a qué computadora llegar.'
          },
          {
            q: 'Si conectas una PC a un Switch con un cable de red, ¿cuál es el conector correcto en sus puntas?',
            options: ['Conector RJ45 (8 pines)', 'Enchufe de corriente AC', 'Cable HDMI de televisor'],
            correct: 0,
            demo: 'cable',
            cmd: 'Cable UTP con conectores RJ45 (Norma T568B)',
            explain: 'Los 8 hilos ordenados dentro del conector RJ45 permiten que los datos viajen sin interferencia.'
          },
          {
            q: '¿Qué significa el comando básico "no shutdown" en un puerto del Router?',
            options: ['Desinstalar el sistema', 'Encender / abrir el puerto para que pasen datos', 'Bajar el brillo de la pantalla'],
            correct: 1,
            demo: 'noshut',
            cmd: 'Router(config-if)# no shutdown',
            explain: 'Los puertos del Router vienen dormidos por defecto; con "no shutdown" se encienden en luz verde.'
          },
          {
            q: '¿Para qué sirve el servidor DNS en Internet?',
            options: ['Para enfriar el procesador', 'Para traducir nombres como google.com en números IP', 'Para aumentar los gigas de RAM'],
            correct: 1,
            demo: 'dns',
            cmd: 'nslookup tiquest.edu',
            explain: 'DNS actúa como una guía telefónica automática entre nombres fáciles y direcciones IP.'
          }
        ],
        Intermedio: [
          {
            q: '¿Cuál es el comando en Windows/Packet Tracer para ver la IPv4, Máscara y Gateway de una PC?',
            options: ['format c:', 'ipconfig', 'mkdir red'],
            correct: 1,
            demo: 'dhcp',
            cmd: 'PC> ipconfig',
            explain: 'Muestra tu IP asignada, tu máscara de subred y la puerta de enlace (Gateway) hacia el Router.'
          },
          {
            q: '¿Qué protocolo entrega direcciones IP automáticas cuando conectas tu laptop a una red Wi-Fi?',
            options: ['DHCP', 'HDMI', 'BIOS'],
            correct: 0,
            demo: 'dhcp',
            cmd: 'PC> ipconfig /renew  (Solicita IP por DHCP)',
            explain: 'El servidor DHCP presta una dirección IP libre automáticamente para evitar conflictos manuales.'
          },
          {
            q: '¿Qué ocurre si dos PCs en la misma red tienen exactamente la misma dirección IP (ej. 192.168.1.10)?',
            options: ['Navegan al doble de velocidad', 'Conflicto de IP: la comunicación falla', 'Se convierte en fibra óptica'],
            correct: 1,
            demo: 'firewall',
            cmd: '⚠️ Error: Conflicto de dirección IP duplicada',
            explain: 'Dos casas no pueden tener el mismo número en la misma calle; cada equipo necesita una IP única.'
          },
          {
            q: 'En un Router Cisco, ¿qué comando muestra un resumen rápido del estado UP/DOWN de sus puertos?',
            options: ['show ip interface brief', 'ping all ports', 'open router door'],
            correct: 0,
            demo: 'noshut',
            cmd: 'Router# show ip interface brief',
            explain: 'Lista todas las interfaces (G0/0, G0/1), su IP asignada y si están encendidas (UP) o apagadas (DOWN).'
          },
          {
            q: '¿Qué dirección se coloca como "Default Gateway" (Puerta de Enlace) en una PC?',
            options: ['La IP del puerto del Router conectado a su red', 'La clave del Wi-Fi', 'La dirección del monitor'],
            correct: 0,
            demo: 'router',
            cmd: 'Gateway PC A = IP de R1 G0/0 (192.168.1.1)',
            explain: 'Es la puerta de salida hacia el Router cuando quieres enviar un mensaje a otra red distinta.'
          },
          {
            q: 'Al hacer "ping 192.168.2.10", obtienes "Reply from 192.168.2.10: bytes=32 time=3ms". ¿Qué indica?',
            options: ['Cable desconectado', 'Conectividad exitosa en 3 milisegundos', 'Batería baja del switch'],
            correct: 1,
            demo: 'ping',
            cmd: 'C:\\> ping 192.168.2.10  ->  Reply OK (3ms)',
            explain: 'Confirmó ida y vuelta exitosa entre ambos equipos a través del Switch y el Router.'
          },
          {
            q: '¿Qué hace un Switch antes de reenviar una trama por un puerto específico?',
            options: ['Consulta la dirección MAC en su tabla de puertos', 'Reincia el disco duro', 'Cambia el voltaje del enchufe'],
            correct: 0,
            demo: 'switch',
            cmd: 'Switch# show mac address-table',
            explain: 'Aprende qué dispositivo está conectado en cada puerto para enviar los datos solo adonde corresponden.'
          },
          {
            q: '¿Cómo se envían los archivos grandes por Internet sin atascar toda la red?',
            options: ['Divididos en pequeños paquetes numerados', 'En un solo bloque gigante sin control', 'Solo en formato de audio'],
            correct: 0,
            demo: 'cable',
            cmd: 'TCP/IP divide -> transmite -> reensambla paquetes',
            explain: 'Cada archivo se parte en paquetes pequeños con remitente y destino, y se vuelve a armar al llegar.'
          }
        ],
        Avanzado: [
          {
            q: '¿Cuál secuencia de comandos activa la interfaz GigabitEthernet0/1 en Cisco IOS?',
            options: ['enable → conf t → interface g0/1 → no shutdown', 'ipconfig → ping → close port', 'shutdown → exit → format'],
            correct: 0,
            demo: 'noshut',
            cmd: 'R1(config)# interface g0/1  ->  no shutdown',
            explain: 'Entras al modo privilegiado, configuración global, seleccionas la interfaz y levantas el puerto.'
          },
          {
            q: 'Si PCA tiene IP 192.168.1.10/24 y PCB tiene 192.168.2.10/24, ¿qué equipo es indispensable para comunicarse?',
            options: ['Solo un cable cruzado directo', 'Un Router (Capa 3) con interfaces en ambas subredes', 'Un repetidor USB'],
            correct: 1,
            demo: 'router',
            cmd: 'R1 G0/0 (192.168.1.1) <---> R1 G0/1 (192.168.2.1)',
            explain: 'Subredes diferentes necesitan un Router que enrute paquetes entre 192.168.1.0 y 192.168.2.0.'
          },
          {
            q: '¿Qué indica la máscara de subred 255.255.255.0 (/24)?',
            options: ['Los primeros 3 octetos son la Red y el último el Host', 'Solo permite 2 computadoras máximas', 'Es una contraseña encriptada'],
            correct: 0,
            demo: 'dhcp',
            cmd: 'ip address 192.168.1.1 255.255.255.0',
            explain: 'Define qué parte de la IP identifica al barrio (red) y qué parte a cada casa individual (host).'
          },
          {
            q: 'En Cisco IOS, ¿cómo asignas una dirección IPv4 a una interfaz dentro de config-if?',
            options: ['set ip = 192.168.1.1', 'ip address 192.168.1.1 255.255.255.0', 'ping 192.168.1.1 /set'],
            correct: 1,
            demo: 'noshut',
            cmd: 'R1(config-if)# ip address 192.168.1.1 255.255.255.0',
            explain: 'Se especifica siempre la IPv4 seguida de su máscara de subred antes de aplicar "no shutdown".'
          },
          {
            q: '¿Qué regla de Firewall permite navegación web cifrada HTTPS y bloquea acceso remoto inseguro Telnet?',
            options: ['Permitir puerto 443 · Denegar puerto 23', 'Bloquear todo el puerto 443', 'Abrir todos los puertos 1-65535'],
            correct: 0,
            demo: 'firewall',
            cmd: 'ACL: permit tcp any any eq 443 | deny tcp any eq 23',
            explain: 'HTTPS usa el puerto seguro 443; Telnet (puerto 23) viaja en texto plano y debe bloquearse.'
          },
          {
            q: '¿Para qué sirve la tabla MAC que construye un Switch Ethernet?',
            options: ['Asociar cada dirección física MAC a su puerto de conexión', 'Guardar contraseñas de correo', 'Asignar nombres DNS'],
            correct: 0,
            demo: 'switch',
            cmd: 'Switch# show mac address-table',
            explain: 'Evita inundar toda la red con tráfico repetido enviando la trama únicamente al puerto correcto.'
          },
          {
            q: '¿Qué herramienta verifica qué salto exacto (hop) falla entre tu PC y un servidor lejano?',
            options: ['tracert / traceroute', 'ipconfig /flushdns', 'notepad.exe'],
            correct: 0,
            demo: 'ping',
            cmd: 'C:\\> tracert 8.8.8.8',
            explain: 'Muestra cada Router intermedio por el que pasa el paquete hasta encontrar dónde se detiene.'
          },
          {
            q: 'En cableado Ethernet directo (PC → Switch), ¿qué norma se aplica en ambos conectores RJ45?',
            options: ['T568B en ambos extremos (o T568A en ambos)', 'Solo 2 cables conectados', 'Un extremo sin ponchar'],
            correct: 0,
            demo: 'cable',
            cmd: 'Directo: T568B <====> T568B (8 pines OK)',
            explain: 'Un cable directo usa el mismo estándar de colores en las dos puntas y pasa el tester 1 al 8.'
          }
        ],
        Experto: [
          {
            q: 'Un Router muestra "GigabitEthernet0/1 is administratively down, line protocol is down". ¿Cuál es la causa exacta?',
            options: ['La interfaz está apagada por configuración y requiere "no shutdown"', 'El servidor DNS externo falló', 'La memoria RAM de la PC está llena'],
            correct: 0,
            demo: 'noshut',
            cmd: 'R1(config)# interface g0/1 -> no shutdown',
            explain: '"Administratively down" en Cisco IOS indica que el puerto tiene shutdown activo, no falla física de cable.'
          },
          {
            q: '¿Qué ruta estática en R1 envía tráfico destinado a la subred 10.20.30.0/24 a través del siguiente salto 192.168.99.2?',
            options: ['ip route 10.20.30.0 255.255.255.0 192.168.99.2', 'ping route 10.20.30.0 /24', 'set gateway 10.20.30.0 to 192.168.99.2'],
            correct: 0,
            demo: 'router',
            cmd: 'R1(config)# ip route 10.20.30.0 255.255.255.0 192.168.99.2',
            explain: 'En Cisco IOS, ip route recibe: red destino + máscara de subred + IP del next-hop (o interfaz de salida).'
          },
          {
            q: 'En una subred 192.168.10.0/26 (máscara 255.255.255.192), ¿cuántas direcciones IP utilizables para hosts existen?',
            options: ['62 hosts utilizables (64 totales menos Red y Broadcast)', '254 hosts utilizables', 'Solo 4 hosts utilizables'],
            correct: 0,
            demo: 'dhcp',
            cmd: '/26 -> 2^(32-26) - 2 = 64 - 2 = 62 hosts (.1 a .62)',
            explain: 'Con 6 bits de host (32 - 26 = 6) hay 64 direcciones: .0 es Red, .63 es Broadcast y quedan 62 útiles.'
          },
          {
            q: 'En una ACL extendida de Cisco, deseas bloquear ping (ICMP echo) hacia 192.168.2.10 pero permitir el resto del tráfico IP. ¿Qué secuencia es correcta?',
            options: ['deny icmp any host 192.168.2.10 echo  seguido de  permit ip any any', 'deny ip any any  únicamente', 'shutdown icmp all'],
            correct: 0,
            demo: 'firewall',
            cmd: 'access-list 101 deny icmp any host 192.168.2.10 echo | permit ip any any',
            explain: 'Toda ACL termina con un "deny any" implícito; por eso tras bloquear ICMP específico debes permitir el tráfico válido restante.'
          },
          {
            q: '¿Qué protocolo y modo de puerto permite transportar múltiples VLANs simultáneamente entre dos Switches por un solo cable?',
            options: ['Enlace Trunk con etiquetado IEEE 802.1Q (switchport mode trunk)', 'Puerto Access sin etiquetas', 'Cable serial RS-232 analógico'],
            correct: 0,
            demo: 'switch',
            cmd: 'SW1(config-if)# switchport mode trunk  (IEEE 802.1Q)',
            explain: 'El estándar 802.1Q inserta una etiqueta (tag) de 4 bytes en la trama Ethernet para identificar a qué VLAN pertenece.'
          },
          {
            q: 'Si "ping 8.8.8.8" responde con éxito pero "ping google.com" falla con "could not find host", ¿dónde está el problema?',
            options: ['En la resolución DNS configurada en el host o red', 'El cable RJ45 está cortado', 'La interfaz del Router está en shutdown'],
            correct: 0,
            demo: 'dns',
            cmd: 'nslookup google.com 8.8.8.8  (Diagnóstico de DNS)',
            explain: 'Si hay ping hacia una IP externa ya tienes salida Capa 3 a Internet; el fallo está en traducir el dominio mediante DNS.'
          },
          {
            q: '¿Qué función cumple NAT Overload (PAT) en el Router de borde que conecta una LAN privada a Internet?',
            options: ['Traduce múltiples IPs privadas (RFC 1918) a una IP pública usando puertos únicos', 'Asigna direcciones MAC a los teclados', 'Cambia la frecuencia del monitor'],
            correct: 0,
            demo: 'router',
            cmd: 'R1(config)# ip nat inside source list 1 interface g0/1 overload',
            explain: 'PAT permite que decenas de equipos con IPs privadas salgan a Internet compartiendo una única IPv4 pública.'
          },
          {
            q: 'Al ejecutar "show ip route" en un Router Cisco, ¿qué significan los códigos "C" y "S" al inicio de cada ruta?',
            options: ['C = Red directamente Conectada · S = Ruta Estática configurada', 'C = Cable roto · S = Sin señal', 'C = Correo · S = Sonido'],
            correct: 0,
            demo: 'router',
            cmd: 'R1# show ip route  ->  C 192.168.1.0/24, S 10.0.0.0/8',
            explain: 'La tabla de enrutamiento marca con C las subredes de sus propias interfaces activas y con S las rutas estáticas manuales.'
          }
        ]
      };

      const renderLiveDemoSVG = (demoType) => {
        if (demoType === 'firewall') {
          return `
            <svg viewBox="0 0 360 118" class="froggy-demo-svg" aria-label="Animación Firewall">
              <rect width="360" height="118" rx="14" fill="#0F172A"/>
              <rect x="166" y="14" width="28" height="90" rx="8" fill="rgba(56,189,248,0.28)" stroke="#38BDF8" stroke-width="2.5"/>
              <text x="180" y="64" text-anchor="middle" font-size="18">🛡️</text>
              <text x="44" y="98" text-anchor="middle" font-size="10" fill="#94A3B8" font-weight="700">Internet</text>
              <text x="312" y="98" text-anchor="middle" font-size="10" fill="#94A3B8" font-weight="700">Tu Red</text>
              <rect x="284" y="34" width="54" height="44" rx="10" fill="#1E293B" stroke="#22C55E" stroke-width="2"/>
              <text x="311" y="62" text-anchor="middle" font-size="22">🖥️</text>
              <g class="anim-fw-good">
                <circle cx="42" cy="40" r="11" fill="#22C55E"/>
                <text x="42" y="44" text-anchor="middle" font-size="11" fill="#FFF" font-weight="900">✓</text>
              </g>
              <g class="anim-fw-bad">
                <circle cx="42" cy="78" r="11" fill="#EF4444"/>
                <text x="42" y="82" text-anchor="middle" font-size="11" fill="#FFF" font-weight="900">!</text>
              </g>
            </svg>
          `;
        }
        if (demoType === 'switch') {
          return `
            <svg viewBox="0 0 360 118" class="froggy-demo-svg" aria-label="Animación Switch">
              <rect width="360" height="118" rx="14" fill="#0F172A"/>
              <line x1="68" y1="59" x2="180" y2="59" stroke="#22C55E" stroke-width="4"/>
              <line x1="180" y1="59" x2="296" y2="34" stroke="#38BDF8" stroke-width="4"/>
              <line x1="180" y1="59" x2="296" y2="86" stroke="#334155" stroke-width="3" stroke-dasharray="5 4"/>
              <rect x="30" y="39" width="44" height="40" rx="10" fill="#1E293B" stroke="#4ADE80" stroke-width="2"/>
              <text x="52" y="65" text-anchor="middle" font-size="19">💻</text>
              <rect x="148" y="37" width="64" height="44" rx="12" fill="#FEF3C7" stroke="#F59E0B" stroke-width="2.5"/>
              <text x="180" y="63" text-anchor="middle" font-size="20">🔀</text>
              <rect x="282" y="16" width="44" height="36" rx="10" fill="#1E293B" stroke="#38BDF8" stroke-width="2"/>
              <text x="304" y="40" text-anchor="middle" font-size="18">🖥️</text>
              <rect x="282" y="68" width="44" height="36" rx="10" fill="#1E293B" stroke="#475569" stroke-width="1.5"/>
              <text x="304" y="92" text-anchor="middle" font-size="18">💻</text>
              <circle cx="72" cy="59" r="9" fill="#38BDF8" stroke="#FFF" stroke-width="2" class="anim-switch-pkt"/>
            </svg>
          `;
        }
        if (demoType === 'router' || demoType === 'noshut') {
          return `
            <svg viewBox="0 0 360 118" class="froggy-demo-svg" aria-label="Animación Router y Puerta">
              <rect width="360" height="118" rx="14" fill="#0F172A"/>
              <line x1="72" y1="58" x2="288" y2="58" stroke="#22C55E" stroke-width="5"/>
              <rect x="28" y="34" width="52" height="46" rx="12" fill="#1E293B" stroke="#4ADE80" stroke-width="2"/>
              <text x="54" y="63" text-anchor="middle" font-size="21">💻</text>
              <rect x="140" y="24" width="80" height="68" rx="14" fill="#064E3B" stroke="#10B981" stroke-width="2.5"/>
              <text x="180" y="54" text-anchor="middle" font-size="22">🌉</text>
              <text x="180" y="79" text-anchor="middle" font-size="10" font-weight="900" fill="#6EE7B7">🟢 UP / ABIERTA</text>
              <rect x="280" y="34" width="52" height="46" rx="12" fill="#1E293B" stroke="#38BDF8" stroke-width="2"/>
              <text x="306" y="63" text-anchor="middle" font-size="21">🌐</text>
              <circle cx="78" cy="58" r="10" fill="#FACC15" stroke="#FFF" stroke-width="2" class="anim-ping-go"/>
            </svg>
          `;
        }
        if (demoType === 'ping') {
          return `
            <svg viewBox="0 0 360 118" class="froggy-demo-svg" aria-label="Animación Ping">
              <rect width="360" height="118" rx="14" fill="#0F172A"/>
              <line x1="80" y1="59" x2="280" y2="59" stroke="#334155" stroke-width="4" stroke-dasharray="6 4"/>
              <rect x="26" y="34" width="56" height="48" rx="12" fill="#1E293B" stroke="#38BDF8" stroke-width="2"/>
              <text x="54" y="64" text-anchor="middle" font-size="22">💻</text>
              <rect x="278" y="34" width="56" height="48" rx="12" fill="#1E293B" stroke="#4ADE80" stroke-width="2"/>
              <text x="306" y="64" text-anchor="middle" font-size="22">🖥️</text>
              <circle cx="84" cy="59" r="10" fill="#4ADE80" stroke="#FFF" stroke-width="2" class="anim-ping-bounce"/>
              <text x="180" y="28" text-anchor="middle" font-size="11" font-weight="800" fill="#A7F3D0">PING ──▶ · ◀── PONG (2ms)</text>
            </svg>
          `;
        }
        return `
          <svg viewBox="0 0 360 118" class="froggy-demo-svg" aria-label="Animación Red en Vivo">
            <rect width="360" height="118" rx="14" fill="#0F172A"/>
            <line x1="78" y1="59" x2="282" y2="59" stroke="#38BDF8" stroke-width="5"/>
            <rect x="26" y="34" width="54" height="48" rx="12" fill="#1E293B" stroke="#38BDF8" stroke-width="2"/>
            <text x="53" y="64" text-anchor="middle" font-size="22">${demoType === 'cable' ? '🔌' : demoType === 'dns' ? '🔤' : '💻'}</text>
            <rect x="150" y="36" width="60" height="44" rx="12" fill="#1E3A8A" stroke="#60A5FA" stroke-width="2"/>
            <text x="180" y="64" text-anchor="middle" font-size="20">${demoType === 'cable' ? '🧪' : demoType === 'dns' ? '📖' : '📡'}</text>
            <rect x="280" y="34" width="54" height="48" rx="12" fill="#1E293B" stroke="#4ADE80" stroke-width="2"/>
            <text x="307" y="64" text-anchor="middle" font-size="22">${demoType === 'cable' ? '💡' : '🌐'}</text>
            <circle cx="80" cy="59" r="10" fill="#22C55E" stroke="#FFF" stroke-width="2" class="anim-ping-go"/>
          </svg>
        `;
      };

      const renderFroggyMode = () => {
        const levelKey = FROGGY_BANK[this.activeLevel] ? this.activeLevel : 'Novato';
        const questions = FROGGY_BANK[levelKey];
        const secLimit = levelKey === 'Novato' ? 25 : levelKey === 'Intermedio' ? 20 : levelKey === 'Avanzado' ? 16 : 14;

        const state = {
          qIdx: 0,
          lives: 4,
          score: 0,
          timeLeft: secLimit,
          totalElapsed: 0,
          sunkIndices: [],
          hintMsg: '',
          demoCard: null, // { item, chosenIdx }
          frogJumpingTo: null, // null | 0 | 1 | 2
          finished: false,
          gameOver: false
        };

        let tickTimer = null;
        const stopTicker = () => {
          if (tickTimer) {
            clearInterval(tickTimer);
            tickTimer = null;
          }
        };

        const startTicker = () => {
          stopTicker();
          tickTimer = setInterval(() => {
            if (!document.body.contains(container) || !container.querySelector('.froggy-stage')) {
              stopTicker();
              return;
            }
            if (state.demoCard || state.finished || state.gameOver) return;
            state.timeLeft--;
            state.totalElapsed++;
            if (state.timeLeft <= 0) {
              state.lives--;
              state.timeLeft = secLimit;
              window.TIQuest.audio?.playEffect('wrong');
              if (state.lives <= 0) {
                state.gameOver = true;
                stopTicker();
              } else {
                state.hintMsg = '⏱️ ¡Se acabó el tiempo de ese salto! Pierdes 1 vida. Inténtalo de nuevo.';
              }
              drawFroggy();
              return;
            }
            const timerNum = container.querySelector('#froggy-sec-num');
            const timerClock = container.querySelector('#froggy-clock-str');
            if (timerNum) timerNum.textContent = String(state.timeLeft);
            if (timerClock) {
              const mm = String(Math.floor(state.totalElapsed / 60)).padStart(2, '0');
              const ss = String(state.totalElapsed % 60).padStart(2, '0');
              timerClock.textContent = `${mm}:${ss}`;
            }
          }, 1000);
        };

        const choosePad = (optIdx) => {
          if (state.demoCard || state.finished || state.gameOver || state.sunkIndices.includes(optIdx)) return;
          const item = questions[state.qIdx];
          if (optIdx === item.correct) {
            state.frogJumpingTo = optIdx;
            state.score += 20 + state.timeLeft;
            state.hintMsg = '';
            window.TIQuest.audio?.playEffect('jump');
            drawFroggy();
            setTimeout(() => {
              if (!document.body.contains(container)) return;
              state.demoCard = { item };
              window.TIQuest.audio?.playEffect('correct');
              drawFroggy();
            }, 340);
          } else {
            state.sunkIndices.push(optIdx);
            state.lives--;
            window.TIQuest.audio?.playEffect('wrong');
            if (state.lives <= 0) {
              state.gameOver = true;
              stopTicker();
            } else {
              state.hintMsg = '💦 ¡Ese nenúfar se hundió! Pista: ' + item.explain;
            }
            drawFroggy();
          }
        };

        const nextQuestion = () => {
          state.demoCard = null;
          state.frogJumpingTo = null;
          state.sunkIndices = [];
          state.hintMsg = '';
          state.timeLeft = secLimit;
          if (state.qIdx + 1 >= questions.length) {
            state.finished = true;
            stopTicker();
            const reward = recordLabCompletion(meta.id, meta.title, state.score, 260, meta.xp, this.linkedModuleId);
            state.rewardText = `🏅 ¡Meta alcanzada! +${reward.xpAwarded} XP guardados en tu perfil.`;
            window.TIQuest.audio?.playEffect('fanfare');
          } else {
            state.qIdx++;
          }
          drawFroggy();
        };

        const drawFroggy = () => {
          const item = questions[state.qIdx];
          const mm = String(Math.floor(state.totalElapsed / 60)).padStart(2, '0');
          const ss = String(state.totalElapsed % 60).padStart(2, '0');
          const letters = ['A', 'B', 'C'];
          const frogPos = state.frogJumpingTo === 0 ? 'pad-0' : state.frogJumpingTo === 1 ? 'pad-1' : state.frogJumpingTo === 2 ? 'pad-2' : 'start';

          container.innerHTML = `
            <div class="lab-shell fade-in">
              ${this._labHeaderHTML(meta)}

              <div class="froggy-stage">
                <!-- Barra superior verde tipo juego -->
                <div class="froggy-topbar">
                  <div class="froggy-hud-stat" aria-label="Vidas restantes">
                    <span class="froggy-hud-lbl">VIDAS</span>
                    <span class="froggy-hud-val">❤️ ${state.lives}</span>
                  </div>
                  <div class="froggy-title-wrap">
                    <strong>🐸 Desafío de Redes &amp; Packet Tracer</strong>
                    <span class="froggy-diff-chip">${levelKey}</span>
                  </div>
                  <div class="froggy-hud-stat" aria-label="Puntos acumulados">
                    <span class="froggy-hud-lbl">PUNTOS</span>
                    <span class="froggy-hud-val">⭐ ${state.score}</span>
                  </div>
                </div>

                <!-- Pregunta flotante arriba -->
                ${!state.finished && !state.gameOver ? `
                  <div class="froggy-q-banner">
                    <span class="froggy-q-pill">Pregunta: ${state.qIdx + 1} / ${questions.length}</span>
                    <h2>${escapeHtml(item.q)}</h2>
                  </div>
                ` : ''}

                <!-- Estanque azul con nenúfares A, B, C y la rana animada -->
                <div class="froggy-pond">
                  <div class="froggy-water-caustics" aria-hidden="true"></div>

                  ${state.finished || state.gameOver ? `
                    <div class="froggy-end-card">
                      <div style="font-size:52px; margin-bottom:6px;">${state.finished ? '🏆🐸🎉' : '💦🐸'}</div>
                      <h3>${state.finished ? '¡Cruzaste todo el estanque de redes!' : '¡Te quedaste sin vidas en el estanque!'}</h3>
                      <p>Puntaje obtenido: <strong>${state.score} pts</strong> · Tiempo: <strong>${mm}:${ss}</strong></p>
                      ${state.rewardText ? `<div class="feedback-box correct" style="margin:8px 0;">${escapeHtml(state.rewardText)}</div>` : ''}
                      <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap; margin-top:12px;">
                        <button type="button" class="btn btn-encarta-green" id="btn-froggy-retry">🔄 Jugar otra vez</button>
                        <button type="button" class="btn btn-cream" id="btn-open-sandbox">🔧 Practicar en tablero de cables</button>
                      </div>
                    </div>
                  ` : `
                    <!-- 3 Nenúfares clicables A, B, C -->
                    <div class="froggy-pads-row">
                      ${item.options.map((optText, idx) => {
                        const sunk = state.sunkIndices.includes(idx);
                        const won = state.frogJumpingTo === idx;
                        return `
                          <button type="button"
                            class="froggy-lilypad pad-idx-${idx} ${sunk ? 'is-sunk' : ''} ${won ? 'is-won' : ''}"
                            data-frog-opt="${idx}"
                            ${sunk ? 'disabled' : ''}>
                            <span class="froggy-pad-letter">${letters[idx]}</span>
                            <span class="froggy-pad-text">${escapeHtml(optText)}</span>
                          </button>
                        `;
                      }).join('')}
                    </div>

                    <!-- Nenúfar inicial + Rana 3D ilustrada -->
                    <div class="froggy-start-pad">
                      <div class="froggy-avatar pos-${frogPos}" aria-hidden="true">
                        <svg viewBox="0 0 90 90" width="76" height="76">
                          <ellipse cx="45" cy="54" rx="25" ry="22" fill="#4D9E0E" stroke="#1E4606" stroke-width="2.5"/>
                          <rect x="30" y="42" width="30" height="24" rx="9" fill="#9333EA" stroke="#3B0764" stroke-width="2"/>
                          <circle cx="45" cy="54" r="7" fill="#4ADE80"/>
                          <text x="45" y="58" text-anchor="middle" font-size="11" font-weight="900" fill="#14532D">TI</text>
                          <ellipse cx="45" cy="28" rx="22" ry="15" fill="#65C116" stroke="#1E4606" stroke-width="2.5"/>
                          <circle cx="33" cy="18" r="7.5" fill="#FFFFFF" stroke="#1E4606" stroke-width="2"/>
                          <circle cx="57" cy="18" r="7.5" fill="#FFFFFF" stroke="#1E4606" stroke-width="2"/>
                          <circle cx="34" cy="17" r="3.5" fill="#0F172A"/>
                          <circle cx="56" cy="17" r="3.5" fill="#0F172A"/>
                          <ellipse cx="22" cy="36" rx="7" ry="10" fill="#65C116" stroke="#1E4606" stroke-width="2" transform="rotate(-20 22 36)"/>
                          <ellipse cx="68" cy="36" rx="7" ry="10" fill="#65C116" stroke="#1E4606" stroke-width="2" transform="rotate(20 68 36)"/>
                        </svg>
                      </div>
                    </div>

                    ${state.hintMsg ? `
                      <div class="froggy-hint-pill">${escapeHtml(state.hintMsg)}</div>
                    ` : ''}
                  `}

                  <!-- Tarjeta animada GIF-style + Comando básico tras responder bien -->
                  ${state.demoCard ? `
                    <div class="froggy-demo-overlay" role="dialog" aria-label="Explicación animada de cómo funciona">
                      <div class="froggy-demo-card">
                        <div class="froggy-demo-head">
                          <span>✅ ¡Salto correcto! Así funciona en vivo:</span>
                        </div>
                        ${renderLiveDemoSVG(state.demoCard.item.demo)}
                        <div class="froggy-cmd-badge">
                          <code>💻 ${escapeHtml(state.demoCard.item.cmd)}</code>
                        </div>
                        <p class="froggy-demo-explain">${escapeHtml(state.demoCard.item.explain)}</p>
                        <button type="button" class="btn btn-encarta-green btn-block" id="btn-froggy-next">
                          ${state.qIdx + 1 >= questions.length ? '🏆 ¡Ver resultado final!' : '🐸 ¡Siguiente salto! →'}
                        </button>
                      </div>
                    </div>
                  ` : ''}

                  <!-- Controles inferiores: Temporizador + Acceso a Tablero libre -->
                  <div class="froggy-bottom-bar">
                    <div class="froggy-timer-group">
                      <div class="froggy-timer-circle" id="froggy-sec-num">${state.timeLeft}</div>
                      <div class="froggy-clock-pill" id="froggy-clock-str">${mm}:${ss}</div>
                    </div>
                    <div class="froggy-tools-group">
                      <button type="button" class="froggy-tool-btn" id="btn-open-sandbox" title="Practicar conectando cables y comandos">
                        🔧 Tablero de cables
                      </button>
                      <button type="button" class="froggy-tool-btn" id="btn-froggy-restart" title="Reiniciar reto">
                        🔄 Reiniciar
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          `;

          this._bindHeaderBackAndHelp(
            container,
            'Elige el nenúfar correcto (A, B o C) para hacer saltar a la rana. Cada acierto muestra una animación en vivo y el comando básico de cómo funciona.'
          );

          container.querySelectorAll('[data-frog-opt]').forEach((btn) => {
            btn.addEventListener('click', () => choosePad(Number(btn.getAttribute('data-frog-opt'))));
          });
          container.querySelector('#btn-froggy-next')?.addEventListener('click', nextQuestion);
          container.querySelector('#btn-froggy-retry')?.addEventListener('click', () => {
            stopTicker();
            renderFroggyMode();
          });
          container.querySelector('#btn-froggy-restart')?.addEventListener('click', () => {
            stopTicker();
            renderFroggyMode();
          });
          container.querySelectorAll('#btn-open-sandbox').forEach((btn) => {
            btn.addEventListener('click', () => {
              stopTicker();
              renderSandboxMode();
            });
          });
        };

        drawFroggy();
        startTicker();
      };

      const renderSandboxMode = () => {
        const model = {
          showTech: false,
          selectedDevice: 'PCA',
          mode: 'user',
          activeIf: null,
          links: { pca_s1: true, s1_r1: true, pcb_s1: true },
          devices: {
            PCA: { name: 'Tu Compu (Casa A)', shortName: 'Tu Compu', type: 'pc', ip: '192.168.1.10', mask: '255.255.255.0', gw: '192.168.1.1' },
            PCB: { name: 'Otra Compu (Casa B)', shortName: 'Otra Compu', type: 'pc', ip: '192.168.2.10', mask: '255.255.255.0', gw: '192.168.2.1' },
            R1: {
              name: 'Router (Puente)',
              shortName: 'Router',
              type: 'router',
              interfaces: {
                'g0/0': { ip: '192.168.1.1', mask: '255.255.255.0', up: true },
                'g0/1': { ip: '192.168.2.1', mask: '255.255.255.0', up: false }
              }
            }
          },
          packet: null,
          missionRewardText: '',
          logs: ['Modo libre listo. Escribe "help" para ver comandos.']
        };

        let animTimer = null;
        const stopPacketAnim = () => {
          if (animTimer) { clearInterval(animTimer); animTimer = null; }
        };

        const isValidIPv4 = (ip) => {
          const parts = String(ip || '').trim().split('.');
          return parts.length === 4 && parts.every((p) => /^\d+$/.test(p) && Number(p) >= 0 && Number(p) <= 255);
        };
        const sameSubnet = (ip1, ip2, mask) => {
          const a = ip1.split('.').map(Number);
          const b = ip2.split('.').map(Number);
          const m = mask.split('.').map(Number);
          for (let i = 0; i < 4; i++) if ((a[i] & m[i]) !== (b[i] & m[i])) return false;
          return true;
        };

        const ROUTE_POINTS = [
          { x: 76,  y: 118, label: 'Saliendo de Tu Compu...' },
          { x: 167, y: 118, label: 'Pasando por el primer cable...' },
          { x: 256, y: 118, label: 'Cruzando el Switch...' },
          { x: 345, y: 118, label: 'Yendo hacia el Router...' },
          { x: 438, y: 118, label: 'Cruzando la puerta del Router...' },
          { x: 522, y: 118, label: 'Viajando por el cable final...' },
          { x: 604, y: 118, label: '🎉 ¡Llegó a la Otra Compu!' }
        ];

        const diagnoseConnection = () => {
          const pca = model.devices.PCA;
          const pcb = model.devices.PCB;
          const r1 = model.devices.R1;
          if (!model.links.pca_s1) return { ok: false, stopAt: 1, kidMsg: '✂️ ¡El primer cable está suelto! Tócalo para conectarlo.' };
          if (pca.ip === pcb.ip) return { ok: false, stopAt: 0, kidMsg: '⚠️ Las dos computadoras tienen la misma IP.' };
          if (!sameSubnet(pca.ip, pcb.ip, pca.mask)) {
            if (!model.links.s1_r1) return { ok: false, stopAt: 3, kidMsg: '✂️ ¡Falta el cable al Router! Tócalo para unirlo.' };
            if (!r1.interfaces['g0/0'].up || !r1.interfaces['g0/1'].up) {
              return { ok: false, stopAt: 4, kidMsg: '🚪 ¡La puerta del Router está cerrada! Toca el Router para abrirla.' };
            }
          }
          if (!model.links.pcb_s1) return { ok: false, stopAt: 5, kidMsg: '✂️ ¡Falta el último cable! Tócalo para conectarlo.' };
          return { ok: true, stopAt: ROUTE_POINTS.length - 1, kidMsg: '🎉 ¡Mensaje entregado! Todo conectado correctamente.' };
        };

        const triggerVisualSend = () => {
          stopPacketAnim();
          const diag = diagnoseConnection();
          let step = 0;
          window.TIQuest.audio?.playEffect('select');
          const advance = () => {
            if (!document.body.contains(container)) { stopPacketAnim(); return; }
            const pt = ROUTE_POINTS[step];
            const atStop = step >= diag.stopAt;
            model.packet = { x: pt.x, y: pt.y, status: !atStop ? 'moving' : diag.ok ? 'ok' : 'blocked', message: !atStop ? pt.label : diag.kidMsg };
            if (atStop) {
              stopPacketAnim();
              if (diag.ok) {
                const reward = recordLabCompletion(meta.id, meta.title, 100, 100, meta.xp, this.linkedModuleId);
                model.missionRewardText = `🏅 ¡Conexión completada! +${reward.xpAwarded} XP.`;
                window.TIQuest.audio?.playEffect('fanfare');
              } else {
                window.TIQuest.audio?.playEffect('wrong');
              }
            }
            drawBoard();
            step++;
          };
          advance();
          animTimer = setInterval(advance, 250);
        };

        const runCommand = (rawCmd) => {
          const cmd = rawCmd.trim();
          if (!cmd) return;
          const dev = model.devices[model.selectedDevice];
          model.logs.push(`> [${dev.shortName}] ${cmd}`);
          const lower = cmd.toLowerCase();
          if (lower === 'help') model.logs.push('Comandos: help, ipconfig, ping <ip>, interface g0/1, no shutdown, show ip interface brief.');
          else if (lower === 'ipconfig') model.logs.push(dev.type === 'pc' ? `IP: ${dev.ip} | Máscara: ${dev.mask} | GW: ${dev.gw}` : 'Usa show ip interface brief.');
          else if (lower.startsWith('interface ')) {
            const ifName = lower.replace('interface ', '').trim();
            if (dev.interfaces?.[ifName]) { model.activeIf = ifName; model.logs.push(`En ${ifName.toUpperCase()}.`); }
          } else if (lower === 'no shutdown' || lower === 'no shut') {
            if (dev.type === 'router' && model.activeIf) { dev.interfaces[model.activeIf].up = true; model.logs.push('✅ Interfaz UP.'); }
          } else if (lower === 'show ip interface brief' && dev.type === 'router') {
            Object.entries(dev.interfaces).forEach(([k, v]) => model.logs.push(`${k.toUpperCase()} | ${v.ip} | ${v.up ? 'UP' : 'DOWN'}`));
          } else if (lower.startsWith('ping ')) {
            const d = diagnoseConnection();
            model.logs.push(d.ok ? '✅ Respuesta recibida (4ms).' : d.kidMsg);
          } else model.logs.push('Escribe "help" para ver comandos.');
        };

        const drawBoard = () => {
          const r1 = model.devices.R1;
          const doorOpen = r1.interfaces['g0/0'].up && r1.interfaces['g0/1'].up;
          const diagNow = diagnoseConnection();
          const allHealthy = diagNow.ok;
          const faultStep = allHealthy ? -1 : diagNow.stopAt;

          container.innerHTML = `
            <div class="lab-shell fade-in">
              ${this._labHeaderHTML(meta)}
              <div class="netflow-board">
                <div class="netflow-topbar">
                  <div>
                    <p class="netflow-lead" style="margin:0;">Conecta los <strong>3 tramos de red</strong> y activa el <strong>Router</strong> para transmitir paquetes de extremo a extremo:</p>
                    <div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:6px; font-size:11.5px; font-weight:800;">
                      <span style="padding:2px 9px; border-radius:999px; background:${model.links.pca_s1 ? '#DCFCE7; color:#166534' : '#FEE2E2; color:#991B1B'};">${model.links.pca_s1 ? '✓' : '✕'} 1. Cable PC A → Switch</span>
                      <span style="padding:2px 9px; border-radius:999px; background:${model.links.s1_r1 ? '#DCFCE7; color:#166534' : '#FEE2E2; color:#991B1B'};">${model.links.s1_r1 ? '✓' : '✕'} 2. Cable Switch → Router</span>
                      <span style="padding:2px 9px; border-radius:999px; background:${doorOpen ? '#DCFCE7; color:#166534' : '#FEE2E2; color:#991B1B'};">${doorOpen ? '✓' : '✕'} 3. Puertos Router (no shutdown)</span>
                      <span style="padding:2px 9px; border-radius:999px; background:${model.links.pcb_s1 ? '#DCFCE7; color:#166534' : '#FEE2E2; color:#991B1B'};">${model.links.pcb_s1 ? '✓' : '✕'} 4. Cable Router → PC B</span>
                    </div>
                  </div>
                  <div class="netflow-actions">
                    <button type="button" class="btn btn-encarta-green" id="btn-cisco-send-magic">🚀 Probar Ping Animado</button>
                    <button type="button" class="btn btn-cream btn-sm" id="btn-cisco-random-fault">🎲 Simular Falla</button>
                    <button type="button" class="btn btn-primary btn-sm" id="btn-back-froggy">🐸 Volver al Reto Froggy</button>
                  </div>
                </div>
                <svg viewBox="0 0 680 242" width="100%" class="netflow-svg">
                  <rect x="0" y="0" width="680" height="242" rx="18" fill="#F0F9FF"/>
                  <rect x="16" y="18" width="320" height="206" rx="14" fill="rgba(34,197,94,0.06)" stroke="#BBF7D0" stroke-dasharray="5 4"/>
                  <text x="28" y="36" font-size="10.5" font-weight="800" fill="#15803D">SUBRED LAN A · 192.168.1.0/24</text>
                  <rect x="344" y="18" width="320" height="206" rx="14" fill="rgba(59,130,246,0.06)" stroke="#BFDBFE" stroke-dasharray="5 4"/>
                  <text x="650" y="36" text-anchor="end" font-size="10.5" font-weight="800" fill="#1D4ED8">SUBRED LAN B · 192.168.2.0/24</text>

                  ${allHealthy ? `
                    <line x1="118" y1="118" x2="558" y2="118" stroke="rgba(16,185,129,0.22)" stroke-width="16" stroke-linecap="round"/>
                    <circle r="6" cy="118" fill="#10B981">
                      <animate attributeName="cx" values="118;558;118" dur="3.2s" repeatCount="indefinite"/>
                    </circle>
                  ` : ''}

                  <g class="netflow-click" data-toggle-link="pca_s1" style="cursor:pointer;">
                    <line x1="118" y1="118" x2="214" y2="118" stroke="transparent" stroke-width="34"/>
                    ${faultStep === 1 ? '<circle cx="166" cy="118" r="24" fill="rgba(239,68,68,0.18)"><animate attributeName="r" values="18;28;18" dur="1.2s" repeatCount="indefinite"/></circle>' : ''}
                    <line x1="118" y1="118" x2="214" y2="118" stroke="${model.links.pca_s1 ? '#22C55E' : '#EF4444'}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${model.links.pca_s1 ? 'none' : '11 9'}"/>
                    <rect x="132" y="82" width="68" height="24" rx="12" fill="${model.links.pca_s1 ? '#DCFCE7' : '#FEE2E2'}" stroke="${model.links.pca_s1 ? '#16A34A' : '#DC2626'}" stroke-width="1.8"/>
                    <text x="166" y="98" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0F172A">${model.links.pca_s1 ? '✓ Cable 1' : '✂️ Conectar'}</text>
                  </g>
                  <g class="netflow-click" data-toggle-link="s1_r1" style="cursor:pointer;">
                    <line x1="298" y1="118" x2="386" y2="118" stroke="transparent" stroke-width="34"/>
                    ${faultStep === 3 ? '<circle cx="342" cy="118" r="24" fill="rgba(239,68,68,0.18)"><animate attributeName="r" values="18;28;18" dur="1.2s" repeatCount="indefinite"/></circle>' : ''}
                    <line x1="298" y1="118" x2="386" y2="118" stroke="${model.links.s1_r1 ? '#22C55E' : '#EF4444'}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${model.links.s1_r1 ? 'none' : '11 9'}"/>
                    <rect x="308" y="82" width="68" height="24" rx="12" fill="${model.links.s1_r1 ? '#DCFCE7' : '#FEE2E2'}" stroke="${model.links.s1_r1 ? '#16A34A' : '#DC2626'}" stroke-width="1.8"/>
                    <text x="342" y="98" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0F172A">${model.links.s1_r1 ? '✓ Cable 2' : '✂️ Conectar'}</text>
                  </g>
                  <g class="netflow-click" data-toggle-link="pcb_s1" style="cursor:pointer;">
                    <line x1="490" y1="118" x2="558" y2="118" stroke="transparent" stroke-width="34"/>
                    ${faultStep === 5 ? '<circle cx="524" cy="118" r="24" fill="rgba(239,68,68,0.18)"><animate attributeName="r" values="18;28;18" dur="1.2s" repeatCount="indefinite"/></circle>' : ''}
                    <line x1="490" y1="118" x2="558" y2="118" stroke="${model.links.pcb_s1 ? '#3B82F6' : '#EF4444'}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${model.links.pcb_s1 ? 'none' : '11 9'}"/>
                    <rect x="490" y="82" width="68" height="24" rx="12" fill="${model.links.pcb_s1 ? '#DBEAFE' : '#FEE2E2'}" stroke="${model.links.pcb_s1 ? '#2563EB' : '#DC2626'}" stroke-width="1.8"/>
                    <text x="524" y="98" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0F172A">${model.links.pcb_s1 ? '✓ Cable 3' : '✂️ Conectar'}</text>
                  </g>

                  <g>
                    <circle cx="76" cy="118" r="42" fill="#FFFFFF" stroke="#16A34A" stroke-width="3"/>
                    <text x="76" y="114" text-anchor="middle" font-size="27">💻</text>
                    <text x="76" y="137" text-anchor="middle" font-size="11" font-weight="900" fill="#14532D">Tu Compu</text>
                    <text x="76" y="177" text-anchor="middle" font-size="10" font-weight="800" fill="#166534">192.168.1.10</text>
                  </g>
                  <g>
                    <rect x="214" y="80" width="84" height="76" rx="18" fill="#FFFBEB" stroke="#F59E0B" stroke-width="3"/>
                    <text x="256" y="113" text-anchor="middle" font-size="25">🔀</text>
                    <text x="256" y="137" text-anchor="middle" font-size="11.5" font-weight="900" fill="#92400E">Switch L2</text>
                    <text x="256" y="175" text-anchor="middle" font-size="9.5" font-weight="700" fill="#92400E">Tabla MAC</text>
                  </g>
                  <g class="netflow-click" id="svg-router-door" style="cursor:pointer;">
                    ${faultStep === 4 ? '<rect x="376" y="66" width="124" height="104" rx="24" fill="none" stroke="#EF4444" stroke-width="3"><animate attributeName="opacity" values="0.25;0.95;0.25" dur="1.1s" repeatCount="indefinite"/></rect>' : ''}
                    <rect x="382" y="72" width="112" height="92" rx="20" fill="${doorOpen ? '#ECFDF5' : '#FEF2F2'}" stroke="${doorOpen ? '#10B981' : '#EF4444'}" stroke-width="3.2"/>
                    <text x="438" y="101" text-anchor="middle" font-size="24">🌉</text>
                    <text x="438" y="122" text-anchor="middle" font-size="11.5" font-weight="900" fill="#0F172A">Router R1</text>
                    <rect x="390" y="131" width="96" height="24" rx="10" fill="${doorOpen ? '#10B981' : '#EF4444'}"/>
                    <text x="438" y="147" text-anchor="middle" font-size="10" font-weight="800" fill="#FFFFFF">${doorOpen ? '🟢 G0/0 & G0/1 UP' : '🚪 Activar Puertos'}</text>
                    <text x="438" y="182" text-anchor="middle" font-size="9.5" font-weight="700" fill="#334155">.1.1 ⇄ .2.1</text>
                  </g>
                  <g>
                    <circle cx="604" cy="118" r="42" fill="#FFFFFF" stroke="#2563EB" stroke-width="3"/>
                    <text x="604" y="114" text-anchor="middle" font-size="27">🖥️</text>
                    <text x="604" y="137" text-anchor="middle" font-size="11" font-weight="900" fill="#1E3A8A">Otra Compu</text>
                    <text x="604" y="177" text-anchor="middle" font-size="10" font-weight="800" fill="#1D4ED8">192.168.2.10</text>
                  </g>
                  ${model.packet ? `
                    <g transform="translate(${model.packet.x}, ${model.packet.y})" style="pointer-events:none;">
                      <circle r="21" fill="${model.packet.status === 'ok' ? '#10B981' : model.packet.status === 'blocked' ? '#EF4444' : '#0EA5E9'}" stroke="#FFFFFF" stroke-width="3"/>
                      <text x="0" y="7" text-anchor="middle" font-size="18">${model.packet.status === 'blocked' ? '🛑' : model.packet.status === 'ok' ? '🎉' : '📦'}</text>
                    </g>
                  ` : ''}
                </svg>
                <div class="netflow-status ${model.packet ? `state-${model.packet.status}` : (allHealthy ? 'state-ok' : 'state-blocked')}">
                  ${model.packet ? escapeHtml(model.packet.message) : (allHealthy ? '🟢 Ruta completa lista: pulsa <strong>🚀 Probar Ping Animado</strong> para enviar el paquete ICMP.' : `🔎 <strong>Diagnóstico en vivo:</strong> ${escapeHtml(diagNow.kidMsg)}`)}
                </div>
                ${model.missionRewardText ? `<div class="feedback-box correct">${escapeHtml(model.missionRewardText)}</div>` : ''}
                <div class="netflow-footer">
                  <div class="netflow-legend"><span>🔀 <strong>Switch:</strong> une equipos</span> · <span>🌉 <strong>Router:</strong> abre camino afuera</span></div>
                  <button type="button" class="netflow-tech-link" id="btn-toggle-tech">${model.showTech ? '▲ Ocultar consola' : '⚙️ Consola avanzada (IP/CLI)'}</button>
                </div>
                ${model.showTech ? `
                  <div class="netflow-tech-drawer">
                    <div style="display:flex; gap:6px; flex-wrap:wrap; margin-bottom:8px;">
                      <button type="button" class="btn btn-cream btn-sm" data-quick-cmd="show ip interface brief">show ip interface brief</button>
                      <button type="button" class="btn btn-cream btn-sm" data-quick-cmd="interface g0/1">interface g0/1</button>
                      <button type="button" class="btn btn-encarta-green btn-sm" data-quick-cmd="no shutdown">no shutdown</button>
                    </div>
                    <div class="lab-console-box">
                      <div id="cisco-log-out" style="max-height:100px; overflow-y:auto; margin-bottom:6px;">${model.logs.map((l) => `<div>${escapeHtml(l)}</div>`).join('')}</div>
                      <form id="cisco-cli-form" style="display:flex; gap:6px;">
                        <input type="text" id="cisco-cli-input" placeholder="Ej: ping 192.168.2.10" style="flex:1; padding:6px 10px; border-radius:8px; border:1px solid #2BB3B1; background:#122022; color:#FFF;">
                        <button type="submit" class="btn btn-gold btn-sm">Ejecutar</button>
                      </form>
                    </div>
                  </div>
                ` : ''}
              </div>
            </div>
          `;

          this._bindHeaderBackAndHelp(container, 'Conecta los cables verdes y abre la puerta del Router para que viaje el mensaje.');
          container.querySelector('#btn-back-froggy')?.addEventListener('click', () => { stopPacketAnim(); renderFroggyMode(); });
          container.querySelector('#svg-router-door')?.addEventListener('click', () => {
            stopPacketAnim();
            const newUp = !(r1.interfaces['g0/0'].up && r1.interfaces['g0/1'].up);
            r1.interfaces['g0/0'].up = newUp;
            r1.interfaces['g0/1'].up = newUp;
            model.packet = null;
            window.TIQuest.audio?.playEffect(newUp ? 'correct' : 'click');
            drawBoard();
          });
          container.querySelectorAll('[data-toggle-link]').forEach((el) => {
            el.addEventListener('click', () => {
              stopPacketAnim();
              const k = el.getAttribute('data-toggle-link');
              model.links[k] = !model.links[k];
              model.packet = null;
              window.TIQuest.audio?.playEffect('click');
              drawBoard();
            });
          });
          container.querySelector('#btn-cisco-send-magic')?.addEventListener('click', triggerVisualSend);
          container.querySelector('#btn-cisco-random-fault')?.addEventListener('click', () => {
            stopPacketAnim();
            model.links = { pca_s1: true, s1_r1: true, pcb_s1: true };
            r1.interfaces['g0/0'].up = true; r1.interfaces['g0/1'].up = true;
            const faults = ['pca_s1', 's1_r1', 'pcb_s1', 'door'];
            const pick = faults[Math.floor(Math.random() * faults.length)];
            if (pick === 'door') r1.interfaces['g0/1'].up = false;
            else model.links[pick] = false;
            model.packet = { x: 76, y: 118, status: 'moving', message: '🔎 Pulsa "🚀 Enviar Mensaje" para descubrir qué falló.' };
            drawBoard();
          });
          container.querySelector('#btn-toggle-tech')?.addEventListener('click', () => { model.showTech = !model.showTech; drawBoard(); });
          container.querySelector('#cisco-cli-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            runCommand(container.querySelector('#cisco-cli-input').value);
            drawBoard();
          });
          container.querySelectorAll('[data-quick-cmd]').forEach((b) => {
            b.addEventListener('click', () => { runCommand(b.getAttribute('data-quick-cmd')); drawBoard(); });
          });
        };
        drawBoard();
      };

      renderFroggyMode();
    }

    /* =========================================================================
       3. TALLER DE REDES RJ45 (Sec 10.1.5 & 10.5.5)
       ========================================================================= */
    renderRJ45Lab(container) {
      const meta = LABS_META[2];
      const T568B = [
        { code: 'BN', name: 'Blanco-Naranja', color: '#FED7AA', stripe: '#F97316' },
        { code: 'N', name: 'Naranja', color: '#F97316', stripe: '#F97316' },
        { code: 'BV', name: 'Blanco-Verde', color: '#BBF7D0', stripe: '#16A34A' },
        { code: 'A', name: 'Azul', color: '#2563EB', stripe: '#2563EB' },
        { code: 'BA', name: 'Blanco-Azul', color: '#BFDBFE', stripe: '#2563EB' },
        { code: 'V', name: 'Verde', color: '#16A34A', stripe: '#16A34A' },
        { code: 'BM', name: 'Blanco-Marrón', color: '#E7D3C5', stripe: '#78350F' },
        { code: 'M', name: 'Marrón', color: '#78350F', stripe: '#78350F' }
      ];
      const T568A_CODES = ['BV', 'V', 'BN', 'A', 'BA', 'N', 'BM', 'M'];
      const T568B_CODES = ['BN', 'N', 'BV', 'A', 'BA', 'V', 'BM', 'M'];

      const showGuides = this.activeLevel === 'Novato' || this.activeLevel === 'Intermedio';
      let mode = 'direct-B'; // 'direct-B' | 'direct-A' | 'cross'
      let masterOrder = ['A', 'BN', 'V', 'BA', 'M', 'BV', 'N', 'BM'];
      let remoteOrder = ['BV', 'N', 'BA', 'M', 'BN', 'A', 'V', 'BM'];
      let cutLength = 14; // óptimo 12..16 mm; < 10 mm daña y produce circuito abierto
      let damaged = false;
      let selectedSwap = null; // { side: 'master'|'remote', idx }
      let testerResult = null;

      const wireObj = (code) => T568B.find((w) => w.code === code) || T568B[0];

      const draw = () => {
        const expectedMaster = mode === 'direct-A' ? T568A_CODES : T568B_CODES;
        const expectedRemote = mode === 'direct-A' ? T568A_CODES : mode === 'cross' ? T568A_CODES : T568B_CODES;

        container.innerHTML = `
          <div class="lab-shell fade-in">
            ${this._labHeaderHTML(meta)}

            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
              <div>
                <strong>Tipo de armado:</strong>
                <button type="button" class="btn btn-sm ${mode === 'direct-B' ? 'btn-encarta-green' : 'btn-secondary'}" data-rj-mode="direct-B">Directo T568B</button>
                <button type="button" class="btn btn-sm ${mode === 'direct-A' ? 'btn-encarta-green' : 'btn-secondary'}" data-rj-mode="direct-A">Directo T568A</button>
                <button type="button" class="btn btn-sm ${mode === 'cross' ? 'btn-encarta-green' : 'btn-secondary'}" data-rj-mode="cross">Cruce didáctico (A-B)</button>
              </div>
              <button type="button" class="btn btn-cream btn-sm" id="btn-rj-new-cable">✂️ Jalar cable nuevo</button>
            </div>

            ${showGuides ? `
              <div style="background:#FFFBEB; border:1px solid #F1D97A; padding:10px 14px; border-radius:10px; font-size:12.5px; margin-bottom:14px;">
                <strong>Guía ${this.activeLevel}:</strong>
                Maestro: <code>${expectedMaster.join(' - ')}</code> · Remoto: <code>${expectedRemote.join(' - ')}</code> (pulsa dos hilos del mismo extremo para intercambiarlos, o usa ◀ / ▶).
              </div>
            ` : `
              <div style="background:#EFF6FF; border:1px solid #93C5FD; padding:10px 14px; border-radius:10px; font-size:12.5px; margin-bottom:14px;">
                <strong>Modo ${this.activeLevel}:</strong> Guías ocultas. Ordena los 8 pines de memoria y comprueba con el tester.
              </div>
            `}

            <div class="grid-2">
              ${['master', 'remote'].map((side) => {
                const arr = side === 'master' ? masterOrder : remoteOrder;
                const title = side === 'master' ? '🔌 Extremo Maestro' : '🔌 Extremo Remoto';
                return `
                  <div style="background:var(--bg-card-alt); border:1.5px solid var(--border-color); border-radius:14px; padding:14px;">
                    <h2 style="font-size:15px; margin-bottom:10px;">${title}</h2>
                    <div style="display:grid; grid-template-columns:repeat(4, minmax(0, 1fr)); gap:8px;">
                      ${arr.map((code, idx) => {
                        const w = wireObj(code);
                        const isSel = selectedSwap && selectedSwap.side === side && selectedSwap.idx === idx;
                        return `
                          <div style="background:#FFFFFF; border:2px solid ${isSel ? '#64B816' : '#DDD4B2'}; border-radius:10px; padding:6px; text-align:center;">
                            <div style="font-size:10px; font-weight:800; color:var(--text-muted);">Pin ${idx + 1}</div>
                            <button type="button" data-rj-wire="${side}:${idx}" style="width:100%; height:26px; border-radius:6px; margin:4px 0; border:1.5px solid #1E3538; background:repeating-linear-gradient(45deg, ${w.color}, ${w.color} 6px, ${w.stripe} 6px, ${w.stripe} 12px);"></button>
                            <div style="font-size:11px; font-weight:800;">${w.code}</div>
                            <div style="display:flex; justify-content:center; gap:4px; margin-top:4px;">
                              <button type="button" class="btn btn-secondary btn-sm" style="padding:1px 6px; font-size:11px;" data-rj-move="${side}:${idx}:-1" aria-label="Mover pin ${idx + 1} izquierda" ${idx === 0 ? 'disabled' : ''}>◀</button>
                              <button type="button" class="btn btn-secondary btn-sm" style="padding:1px 6px; font-size:11px;" data-rj-move="${side}:${idx}:1" aria-label="Mover pin ${idx + 1} derecha" ${idx === 7 ? 'disabled' : ''}>▶</button>
                            </div>
                          </div>
                        `;
                      }).join('')}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>

            <!-- Corte y Ponchado -->
            <div style="margin-top:16px; background:#FFFFFF; border:1.5px solid var(--border-color); border-radius:14px; padding:16px;">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
                <div style="flex:1; min-width:220px;">
                  <label for="rj-cut-slider" class="form-label">✂️ Longitud de corte de excedente: <strong>${cutLength} mm</strong> (óptimo: 12–16 mm)</label>
                  <input type="range" id="rj-cut-slider" min="5" max="22" value="${cutLength}" style="width:100%;">
                </div>
                <button type="button" class="btn btn-encarta-green btn-lg" id="btn-rj-crimp">🔧 Ponchar y Probar en Tester</button>
              </div>

              ${testerResult ? `
                <div role="status" aria-live="polite" style="margin-top:14px; padding:14px; border-radius:12px; background:${testerResult.ok ? '#EBFBEE' : '#FFF0F0'}; border:2px solid ${testerResult.ok ? '#2F9E44' : '#D93838'};">
                  <strong>${testerResult.title}</strong>
                  <p style="margin:4px 0 8px 0; font-size:13px;">${testerResult.msg}</p>
                  <div style="display:flex; gap:8px; flex-wrap:wrap;">
                    ${testerResult.pins.map((ok, i) => `
                      <span style="padding:4px 10px; border-radius:8px; font-weight:800; font-size:12px; background:${ok ? '#22C55E' : '#EF4444'}; color:#FFFFFF;">Pin ${i + 1}: ${ok ? '●' : '✕'}</span>
                    `).join('')}
                  </div>
                  <p style="margin:8px 0 0 0; font-size:11.5px; color:var(--text-secondary);">Nota: El tester didáctico verifica continuidad y orden de pines, sin certificar categoría ni velocidad eléctrica real.</p>
                </div>
              ` : ''}
            </div>
          </div>
        `;

        this._bindHeaderBackAndHelp(container, 'T568B: BN, N, BV, A, BA, V, BM, M. T568A: BV, V, BN, A, BA, N, BM, M. Corta entre 12 y 16 mm para evitar circuito abierto.');

        container.querySelectorAll('[data-rj-mode]').forEach((btn) => {
          btn.addEventListener('click', () => {
            mode = btn.getAttribute('data-rj-mode');
            testerResult = null;
            draw();
          });
        });

        container.querySelectorAll('[data-rj-wire]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const [side, idxStr] = btn.getAttribute('data-rj-wire').split(':');
            const idx = parseInt(idxStr, 10);
            if (!selectedSwap || selectedSwap.side !== side) {
              selectedSwap = { side, idx };
            } else {
              const arr = side === 'master' ? masterOrder : remoteOrder;
              const tmp = arr[selectedSwap.idx];
              arr[selectedSwap.idx] = arr[idx];
              arr[idx] = tmp;
              selectedSwap = null;
            }
            draw();
          });
        });

        container.querySelectorAll('[data-rj-move]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const [side, idxStr, dirStr] = btn.getAttribute('data-rj-move').split(':');
            const idx = parseInt(idxStr, 10);
            const dir = parseInt(dirStr, 10);
            const arr = side === 'master' ? masterOrder : remoteOrder;
            const target = idx + dir;
            if (target >= 0 && target < 8) {
              const tmp = arr[idx];
              arr[idx] = arr[target];
              arr[target] = tmp;
              draw();
            }
          });
        });

        const slider = container.querySelector('#rj-cut-slider');
        if (slider) {
          slider.addEventListener('input', () => {
            cutLength = parseInt(slider.value, 10);
            const lbl = slider.previousElementSibling;
            if (lbl) lbl.innerHTML = `✂️ Longitud de corte de excedente: <strong>${cutLength} mm</strong> (óptimo: 12–16 mm)`;
          });
        }

        const newBtn = container.querySelector('#btn-rj-new-cable');
        if (newBtn) {
          newBtn.addEventListener('click', () => {
            damaged = false;
            cutLength = 14;
            testerResult = null;
            masterOrder = ['A', 'BN', 'V', 'BA', 'M', 'BV', 'N', 'BM'];
            remoteOrder = ['BV', 'N', 'BA', 'M', 'BN', 'A', 'V', 'BM'];
            draw();
          });
        }

        const crimpBtn = container.querySelector('#btn-rj-crimp');
        if (crimpBtn) {
          crimpBtn.addEventListener('click', () => {
            if (cutLength < 10) {
              damaged = true;
              testerResult = {
                ok: false,
                title: '❌ Circuito abierto (cable cortado demasiado corto)',
                msg: 'Los hilos no alcanzaron los contactos dorados del RJ45. Pulsa "Jalar cable nuevo" y corta entre 12 y 16 mm.',
                pins: [true, true, false, true, true, false, true, true]
              };
              window.TIQuest.audio?.playEffect('wrong');
              draw();
              return;
            }
            const pins = expectedMaster.map((c, i) => masterOrder[i] === c && remoteOrder[i] === expectedRemote[i]);
            const allOk = pins.every(Boolean);
            if (allOk) {
              const res = recordLabCompletion(meta.id, meta.title, 100, 100, meta.xp, this.linkedModuleId);
              testerResult = {
                ok: true,
                title: mode === 'cross' ? '✅ Cruce didáctico verificado' : '✅ Orden conforme y continuidad 8/8',
                msg: `Todos los pares coinciden con la norma elegida. Mejor marca: ${res.bestScore} pts (+${res.xpAwarded} XP).`,
                pins
              };
            } else {
              window.TIQuest.audio?.playEffect('wrong');
              testerResult = {
                ok: false,
                title: '⚠️ Orden no conforme',
                msg: 'Algunos pines no coinciden con la norma seleccionada. Corrige los pines marcados con ✕.',
                pins
              };
            }
            draw();
          });
        }
      };

      draw();
    }

    /* =========================================================================
       4. PROGRAMACIÓN BÁSICA PSEINT <-> PYTHON (Sec 10.1.3 & 10.5.3)
       ========================================================================= */
    renderCodeLab(container) {
      const meta = LABS_META[3];

      const fmt = (n) => {
        if (!Number.isFinite(n)) return String(n);
        return Number.isInteger(n) ? String(n) : String(Math.round(n * 100) / 100);
      };

      const KEYWORDS = {
        pseint: ['De Otro Modo', 'FinMientras', 'FinSegun', 'FinFuncion', 'FinPara', 'Hasta Que', 'Mientras', 'Repetir', 'Funcion', 'Escribir', 'Leer', 'Segun', 'Hacer', 'Hasta', 'Para', 'Sino', 'Entonces', 'FinSi', 'Si'],
        python: ['def', 'return', 'elif', 'else', 'while', 'for', 'in', 'range', 'break', 'print', 'input', 'True', 'False', 'int', 'float', 'if']
      };

      const hl = (code, lang) => {
        let out = escapeHtml(code);
        out = out.replace(/___/g, '<span class="pse-blank">___</span>');
        const words = KEYWORDS[lang]
          .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+'))
          .sort((a, b) => b.length - a.length);
        const re = new RegExp('\\b(' + words.join('|') + ')\\b', 'g');
        out = out.replace(re, '<span class="pse-kw">$1</span>');
        if (lang === 'pseint') out = out.replace(/&lt;-/g, '<span class="pse-op">&lt;-</span>');
        return out;
      };

      const exercises = [
        {
          id: 'secuencia',
          structure: 'Secuencial',
          icon: '➡️',
          title: 'Promedio de notas',
          goal: 'Lee dos notas, calcula su promedio y muestra el resultado. Completa el operador aritmético que falta.',
          pseint: 'Leer nota1\nLeer nota2\npromedio <- (nota1 + nota2) / 2\nEscribir "Promedio: ", promedio',
          template: [
            'nota1 = float(input())',
            'nota2 = float(input())',
            'promedio = (nota1 + nota2) ___ 2',
            'print("Promedio:", promedio)'
          ],
          blocks: [
            { code: '/', label: '/ dividir', desc: 'Promedio entre 2' },
            { code: '+', label: '+ sumar', desc: 'Suma 2 al total' },
            { code: '*', label: '* multiplicar', desc: 'Duplica el total' }
          ],
          cases: [
            { label: '8 y 6', input: [8, 6], expected: '7' },
            { label: '10 y 9', input: [10, 9], expected: '9.5' },
            { label: '6 y 6', input: [6, 6], expected: '6' },
            { label: '0 y 0', input: [0, 0], expected: '0' },
            { label: '5 y 8', input: [5, 8], expected: '6.5' }
          ],
          flow: [
            { icon: '📥', label: 'Leer nota1 y nota2', kind: 'io' },
            { icon: '➕', label: 'Sumar las notas', kind: 'process' },
            { icon: '➗', label: 'Dividir entre 2', kind: 'process' },
            { icon: '🖨️', label: 'Mostrar promedio', kind: 'output' }
          ],
          tip: 'La estructura secuencial ejecuta una instrucción detrás de otra, sin bifurcaciones ni repeticiones.',
          runFn: (op, input) => {
            const [a, b] = input;
            const v = op === '/' ? (a + b) / 2 : op === '+' ? (a + b) + 2 : (a + b) * 2;
            return {
              out: fmt(v),
              trace: [
                { line: 1, vars: { nota1: a } },
                { line: 2, vars: { nota1: a, nota2: b } },
                { line: 3, vars: { nota1: a, nota2: b, promedio: v } },
                { line: 4, vars: { nota1: a, nota2: b, promedio: v } }
              ]
            };
          }
        },
        {
          id: 'si-sino',
          structure: 'Si / Sino',
          icon: '🔀',
          title: 'Diagnóstico de latencia',
          goal: 'Clasifica un ping: menor que 0 es inválido, hasta 60 es "Óptima", hasta 120 es "Aceptable" y el resto "Revisar red". Completa la comparación del primer rango.',
          pseint: 'Leer ping\nSi ping < 0 Entonces\n  Escribir "Dato inválido"\nSino Si ping <= 60 Entonces\n  Escribir "Óptima"\nSino Si ping <= 120 Entonces\n  Escribir "Aceptable"\nSino\n  Escribir "Revisar red"\nFinSi',
          template: [
            'ping = int(input())',
            'if ping < 0:',
            '    print("Dato inválido")',
            'elif ping ___ 60:',
            '    print("Óptima")',
            'elif ping <= 120:',
            '    print("Aceptable")',
            'else:',
            '    print("Revisar red")'
          ],
          blocks: [
            { code: '<=', label: '<=', desc: 'menor o igual a 60' },
            { code: '<', label: '<', desc: 'estrictamente menor' },
            { code: '==', label: '==', desc: 'exactamente 60' },
            { code: '>', label: '>', desc: 'mayor que 60' }
          ],
          cases: [
            { label: 'Normal (35)', input: 35, expected: 'Óptima' },
            { label: 'Límite (60)', input: 60, expected: 'Óptima' },
            { label: 'Medio (100)', input: 100, expected: 'Aceptable' },
            { label: 'Alto (200)', input: 200, expected: 'Revisar red' },
            { label: 'Inválido (-5)', input: -5, expected: 'Dato inválido' }
          ],
          flow: [
            { icon: '📥', label: 'Leer ping', kind: 'io' },
            { icon: '◆', label: '¿ping < 0?', kind: 'decision' },
            { icon: '◆', label: '¿ping <= 60?', kind: 'decision' },
            { icon: '🖨️', label: 'Mensaje de estado', kind: 'output' }
          ],
          tip: 'Si / Sino evalúa condiciones en orden: la primera que se cumple ejecuta su rama y las demás se omiten.',
          runFn: (op, pingVal) => {
            const trace = [{ line: 1, vars: { ping: pingVal } }];
            if (pingVal < 0) {
              trace.push({ line: 2, vars: { ping: pingVal } });
              trace.push({ line: 3, vars: { ping: pingVal } });
              return { out: 'Dato inválido', trace };
            }
            const cond = op === '<=' ? pingVal <= 60 : op === '<' ? pingVal < 60 : op === '==' ? pingVal === 60 : pingVal > 60;
            trace.push({ line: 4, vars: { ping: pingVal } });
            if (cond) {
              trace.push({ line: 5, vars: { ping: pingVal } });
              return { out: 'Óptima', trace };
            }
            trace.push({ line: 6, vars: { ping: pingVal } });
            if (pingVal <= 120) {
              trace.push({ line: 7, vars: { ping: pingVal } });
              return { out: 'Aceptable', trace };
            }
            trace.push({ line: 9, vars: { ping: pingVal } });
            return { out: 'Revisar red', trace };
          }
        },
        {
          id: 'segun',
          structure: 'Segun',
          icon: '🧭',
          title: 'Menú de mantenimiento',
          goal: 'Elige una acción según la opción 1, 2 o 3; cualquier otro valor cae en "Opción inválida". Traduce el Segun a if / elif / else completando la comparación.',
          pseint: 'Leer opcion\nSegun opcion Hacer\n  1: Escribir "Reiniciar equipo"\n  2: Escribir "Actualizar sistema"\n  3: Escribir "Revisar disco"\n  De Otro Modo: Escribir "Opción inválida"\nFinSegun',
          template: [
            'opcion = int(input())',
            'if opcion == 1:',
            '    print("Reiniciar equipo")',
            'elif opcion == 2:',
            '    print("Actualizar sistema")',
            'elif opcion ___ 3:',
            '    print("Revisar disco")',
            'else:',
            '    print("Opción inválida")'
          ],
          blocks: [
            { code: '==', label: '==', desc: 'la opción es 3' },
            { code: '!=', label: '!=', desc: 'la opción no es 3' },
            { code: '>=', label: '>=', desc: 'cualquier valor mayor' }
          ],
          cases: [
            { label: 'Opción 1', input: 1, expected: 'Reiniciar equipo' },
            { label: 'Opción 2', input: 2, expected: 'Actualizar sistema' },
            { label: 'Opción 3', input: 3, expected: 'Revisar disco' },
            { label: 'Opción 4', input: 4, expected: 'Opción inválida' },
            { label: 'Opción -1', input: -1, expected: 'Opción inválida' }
          ],
          flow: [
            { icon: '📥', label: 'Leer opción', kind: 'io' },
            { icon: '🔢', label: '¿1, 2 o 3?', kind: 'decision' },
            { icon: '🧭', label: 'Ejecutar la rama', kind: 'process' },
            { icon: '🖨️', label: 'Mostrar acción', kind: 'output' }
          ],
          tip: 'Segun compara un mismo valor contra varias opciones exactas. En Python se escribe como una cadena de if / elif / else.',
          runFn: (op, value) => {
            const cond3 = op === '==' ? value === 3 : op === '!=' ? value !== 3 : value >= 3;
            let out;
            let line;
            if (value === 1) { out = 'Reiniciar equipo'; line = 3; }
            else if (value === 2) { out = 'Actualizar sistema'; line = 5; }
            else if (cond3) { out = 'Revisar disco'; line = 7; }
            else { out = 'Opción inválida'; line = 9; }
            return {
              out,
              trace: [
                { line: 1, vars: { opcion: value } },
                { line: line - 1, vars: { opcion: value } },
                { line, vars: { opcion: value } }
              ]
            };
          }
        },
        {
          id: 'para',
          structure: 'Para',
          icon: '🔁',
          title: 'Suma acumulada 1..n',
          goal: 'Suma todos los enteros desde 1 hasta n con el ciclo Para / for. Completa el límite superior del range de Python.',
          pseint: 'Leer n\nsuma <- 0\nPara i <- 1 Hasta n Hacer\n  suma <- suma + i\nFinPara\nEscribir suma',
          template: [
            'n = int(input())',
            'suma = 0',
            'for i in range(1, n ___ 1):',
            '    suma = suma + i',
            'print(suma)'
          ],
          blocks: [
            { code: '+', label: '+ 1', desc: 'incluye n' },
            { code: '-', label: '- 1', desc: 'excluye n' },
            { code: '*', label: '* 1', desc: 'deja n igual' }
          ],
          cases: [
            { label: 'n = 5', input: 5, expected: '15' },
            { label: 'n = 1', input: 1, expected: '1' },
            { label: 'n = 10', input: 10, expected: '55' },
            { label: 'n = 0', input: 0, expected: '0' }
          ],
          flow: [
            { icon: '📥', label: 'Leer n', kind: 'io' },
            { icon: '🔁', label: 'i = 1..n', kind: 'loop' },
            { icon: '➕', label: 'suma += i', kind: 'process' },
            { icon: '🖨️', label: 'Mostrar suma', kind: 'output' }
          ],
          tip: 'Para repite un número conocido de veces y controla el contador automáticamente. En Python, range(1, n + 1) incluye a n.',
          runFn: (op, n) => {
            const end = op === '+' ? n + 1 : op === '-' ? n - 1 : n;
            let suma = 0;
            const trace = [{ line: 1, vars: { n } }, { line: 2, vars: { n, suma } }];
            let shown = 0;
            for (let i = 1; i < end; i++) {
              suma += i;
              if (shown < 5) { trace.push({ line: 4, vars: { n, i, suma } }); shown++; }
            }
            trace.push({ line: 5, vars: { n, suma } });
            return { out: String(suma), trace };
          }
        },
        {
          id: 'mientras',
          structure: 'Mientras',
          icon: '🔄',
          title: 'Enfriar CPU con Mientras',
          goal: 'Baja la temperatura de 10 en 10 mientras supere 65 °C, sin caer en un ciclo infinito. Completa la actualización de la variable.',
          pseint: 'Leer temp\nMientras temp > 65 Hacer\n  temp <- temp - 10\nFinMientras\nEscribir temp',
          template: [
            'temp = int(input())',
            'while temp > 65:',
            '    temp = temp ___',
            'print(temp)'
          ],
          blocks: [
            { code: '- 10', label: '- 10', desc: 'resta hasta enfriar' },
            { code: '+ 10', label: '+ 10', desc: 'calienta todavía más' },
            { code: '* 1', label: '* 1', desc: 'no cambia el valor' }
          ],
          cases: [
            { label: 'Normal (85 °C)', input: 85, expected: '65' },
            { label: 'Límite (65 °C)', input: 65, expected: '65' },
            { label: 'Alta (90 °C)', input: 90, expected: '60' }
          ],
          flow: [
            { icon: '📥', label: 'Leer temp', kind: 'io' },
            { icon: '◆', label: '¿temp > 65?', kind: 'decision' },
            { icon: '➖', label: 'temp -= 10', kind: 'process' },
            { icon: '🖨️', label: 'Mostrar temp', kind: 'output' }
          ],
          tip: 'Mientras repite mientras la condición sea verdadera. Debes modificar la variable dentro del ciclo para que termine.',
          runFn: (op, startTemp) => {
            let temp = startTemp;
            const step = op === '- 10' ? -10 : op === '+ 10' ? 10 : 0;
            const trace = [{ line: 1, vars: { temp } }];
            let iters = 0;
            while (temp > 65) {
              iters++;
              if (iters > 20) {
                trace.push({ line: 3, vars: { temp, paso: iters, aviso: 'límite' } });
                return { out: '⛔ Ciclo interrumpido (temp no decrece)', trace };
              }
              temp += step;
              trace.push({ line: 3, vars: { temp, paso: iters } });
            }
            trace.push({ line: 4, vars: { temp } });
            return { out: String(temp), trace };
          }
        },
        {
          id: 'repetir',
          structure: 'Repetir',
          icon: '♻️',
          title: 'Contar intentos hasta acertar',
          goal: 'Repite la lectura hasta que el intento sea 42 y cuenta cuántos intentos hicieron falta. Completa el incremento del contador.',
          pseint: 'contador <- 0\nRepetir\n  Leer intento\n  contador <- contador + 1\nHasta Que intento = 42\nEscribir "Intentos: ", contador',
          template: [
            'contador = 0',
            'while True:',
            '    intento = int(input())',
            '    contador = contador ___',
            '    if intento == 42:',
            '        break',
            'print("Intentos:", contador)'
          ],
          blocks: [
            { code: '+ 1', label: '+ 1', desc: 'cuenta un intento' },
            { code: '- 1', label: '- 1', desc: 'resta un intento' },
            { code: '* 2', label: '* 2', desc: 'duplica el contador' }
          ],
          cases: [
            { label: '42 al primer intento', input: [42], expected: 'Intentos: 1' },
            { label: '7 → 42', input: [7, 42], expected: 'Intentos: 2' },
            { label: '1 → 2 → 3 → 42', input: [1, 2, 3, 42], expected: 'Intentos: 4' }
          ],
          flow: [
            { icon: '♻️', label: 'Repetir el cuerpo', kind: 'loop' },
            { icon: '📥', label: 'Leer intento', kind: 'io' },
            { icon: '◆', label: '¿intento = 42?', kind: 'decision' },
            { icon: '🖨️', label: 'Mostrar intentos', kind: 'output' }
          ],
          tip: 'Repetir…Hasta Que ejecuta el cuerpo al menos una vez y sale cuando la condición se cumple. En Python se emula con while True y break.',
          runFn: (op, attempts) => {
            let contador = 0;
            const trace = [{ line: 1, vars: { contador } }];
            for (const intento of attempts) {
              if (op === '+ 1') contador += 1;
              else if (op === '- 1') contador -= 1;
              else contador *= 2;
              trace.push({ line: 4, vars: { contador, intento } });
              if (intento === 42) {
                trace.push({ line: 7, vars: { contador, intento } });
                return { out: `Intentos: ${contador}`, trace };
              }
            }
            return { out: `Intentos: ${contador} (no acertó)`, trace };
          }
        },
        {
          id: 'funcion',
          structure: 'Funcion',
          icon: '🧩',
          title: 'Función doble(x)',
          goal: 'Define una función que devuelva el doble de un número y úsala desde el programa principal. Completa el operador del return.',
          pseint: 'Funcion resultado <- doble(x)\n  resultado <- x * 2\nFinFuncion\n\nLeer n\nEscribir doble(n)',
          template: [
            'def doble(x):',
            '    return x ___ 2',
            '',
            'n = int(input())',
            'print(doble(n))'
          ],
          blocks: [
            { code: '*', label: '* multiplicar', desc: 'devuelve x por 2' },
            { code: '+', label: '+ sumar', desc: 'devuelve x más 2' },
            { code: '/', label: '/ dividir', desc: 'devuelve la mitad' }
          ],
          cases: [
            { label: 'x = 5', input: 5, expected: '10' },
            { label: 'x = 7', input: 7, expected: '14' },
            { label: 'x = 10', input: 10, expected: '20' },
            { label: 'x = 6', input: 6, expected: '12' }
          ],
          flow: [
            { icon: '📥', label: 'Recibir x', kind: 'io' },
            { icon: '🧩', label: 'Llamar doble(x)', kind: 'process' },
            { icon: '✖️', label: 'x * 2', kind: 'process' },
            { icon: '↩️', label: 'Devolver resultado', kind: 'output' }
          ],
          tip: 'Una Funcion recibe parámetros, hace un cálculo y devuelve un valor reutilizable. Evita repetir el mismo código.',
          runFn: (op, n) => {
            const v = op === '*' ? n * 2 : op === '+' ? n + 2 : n / 2;
            return {
              out: fmt(v),
              trace: [
                { line: 1, vars: { x: n } },
                { line: 2, vars: { x: n, resultado: v } },
                { line: 5, vars: { x: n, resultado: v } }
              ]
            };
          }
        }
      ];

      const PSE_LINE_MAP = {
        secuencia: { 1: 1, 2: 2, 3: 3, 4: 4 },
        'si-sino': { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 7, 9: 9 },
        segun:     { 1: 1, 2: 2, 3: 3, 4: 2, 5: 4, 6: 2, 7: 5, 9: 6 },
        para:      { 1: 1, 2: 2, 3: 3, 4: 4, 5: 6 },
        mientras:  { 1: 1, 2: 2, 3: 3, 4: 5 },
        repetir:   { 1: 1, 3: 3, 4: 4, 5: 5, 7: 6 },
        funcion:   { 1: 1, 2: 2, 4: 5, 5: 6 }
      };

      const normalizeOpForExec = (rawOp, exId) => {
        const clean = String(rawOp || '').trim().replace(/\s+/g, '');
        if (!clean) return '';
        if (exId === 'mientras') {
          if (clean === '-10') return '- 10';
          if (clean === '+10') return '+ 10';
          if (clean === '*1') return '* 1';
        }
        if (exId === 'repetir') {
          if (clean === '+1') return '+ 1';
          if (clean === '-1') return '- 1';
          if (clean === '*2') return '* 2';
        }
        if (exId === 'para' && clean === '+1') return '+';
        return String(rawOp || '').trim();
      };

      let exIdx = 0;
      let chosenOp = '';
      let lastResults = null;
      let activeCase = 0;
      let rightTab = 'cases'; // 'cases' | 'console' | 'trace'
      let inputMode = (this.activeLevel === 'Avanzado' || this.activeLevel === 'Experto') ? 'free' : 'blocks';
      let showFlowDiagram = false;
      let traceStepIdx = -1;
      let stepTimer = null;
      const done = new Set();

      const stopStepTimer = () => {
        if (stepTimer) {
          clearInterval(stepTimer);
          stepTimer = null;
        }
      };

      const renderFlow = (nodes) => nodes.map((n, i) => `
        ${i ? '<span class="pse-flow-arrow">➜</span>' : ''}
        <div class="pse-flow-node pse-flow-node--${n.kind}">
          <span class="pse-flow-icon">${n.icon}</span>
          <span class="pse-flow-label">${escapeHtml(n.label)}</span>
        </div>
      `).join('');

      const renderCode = (lines, lang, rawLines, activeLineNum) => lines.map((line, i) => {
        const lineNo = i + 1;
        const hasSlot = rawLines ? rawLines[i].includes('___') : false;
        const isTracingHere = activeLineNum === lineNo;
        const classes = ['pse-line'];
        if (hasSlot) classes.push(chosenOp ? 'pse-line--filled' : 'pse-line--slot');
        if (isTracingHere) classes.push('pse-line--active');
        return `<span class="${classes.join(' ')}"><span class="pse-ln">${String(lineNo).padStart(2, '0')}</span>${hl(line, lang) || '&nbsp;'}</span>`;
      }).join('\n');

      const inputLabel = (val) => Array.isArray(val) ? val.join(' → ') : String(val);

      const executeCurrentOp = (switchToTab = null, startAtFirstStep = false) => {
        const ex = exercises[exIdx];
        const execOp = normalizeOpForExec(chosenOp, ex.id);
        if (!execOp) return;
        stopStepTimer();
        const caseOut = ex.cases.map((c) => {
          const r = ex.runFn(execOp, c.input);
          return { label: c.label, expected: c.expected, actual: r.out, pass: r.out === c.expected, trace: r.trace };
        });
        lastResults = { cases: caseOut };
        if (activeCase >= caseOut.length) activeCase = 0;
        const allPass = caseOut.every((c) => c.pass);
        if (allPass) {
          done.add(ex.id);
          recordLabCompletion(meta.id, meta.title, 100, 100, meta.xp, this.linkedModuleId);
          window.TIQuest.audio?.playEffect?.('correct');
        } else {
          window.TIQuest.audio?.playEffect?.('wrong');
        }
        const curTrace = caseOut[activeCase]?.trace || [];
        traceStepIdx = startAtFirstStep && curTrace.length ? 0 : (curTrace.length ? curTrace.length - 1 : -1);
        if (switchToTab) rightTab = switchToTab;
        draw();
      };

      const draw = () => {
        const ex = exercises[exIdx];
        const hasChoice = Boolean(String(chosenOp || '').trim());
        const caseResults = lastResults ? lastResults.cases : null;
        const activeResult = caseResults ? caseResults[activeCase] : null;
        const activeTrace = activeResult?.trace || [];
        const clampedStep = (activeTrace.length && traceStepIdx >= 0)
          ? Math.min(traceStepIdx, activeTrace.length - 1)
          : -1;
        const currentStepObj = clampedStep >= 0 ? activeTrace[clampedStep] : null;
        const activePyLine = currentStepObj ? currentStepObj.line : -1;
        const activePseLine = currentStepObj ? (PSE_LINE_MAP[ex.id]?.[activePyLine] || -1) : -1;

        const displayOp = normalizeOpForExec(chosenOp, ex.id) || chosenOp;
        const pyLines = ex.template.map((ln) => ln.replace(/___/g, hasChoice ? displayOp : '___'));
        const passCount = caseResults ? caseResults.filter((c) => c.pass).length : 0;

        container.innerHTML = `
          <div class="lab-shell fade-in">
            ${this._labHeaderHTML(meta)}

            <div class="pse-structure-bar">
              <div class="pse-structure-head">
                <span class="pse-structure-title">🗺️ Estructuras PSeInt ↔ Python (${escapeHtml(this.activeLevel || 'Novato')})</span>
                <span class="pse-panel-count">${done.size} / ${exercises.length} superadas</span>
              </div>
              <div class="pse-structure-track">
                ${exercises.map((item, i) => `
                  <button type="button" class="pse-structure-btn ${i === exIdx ? 'active' : ''} ${done.has(item.id) ? 'done' : ''}" data-code-ex="${i}">
                    <span class="pse-structure-icon">${item.icon}</span>
                    <span>${i + 1}. ${escapeHtml(item.structure)}</span>
                  </button>
                `).join('')}
              </div>
              <div class="pse-structure-progress"><span style="width:${(done.size / exercises.length) * 100}%;"></span></div>
            </div>

            <div class="pse-objective">
              <span class="pse-structure-pill">${ex.icon} ${escapeHtml(ex.title)}</span>
              <p><strong>Objetivo:</strong> ${escapeHtml(ex.goal)}</p>
              <button type="button" class="btn btn-cream btn-sm" id="btn-pse-toggle-flow" style="margin-left:auto;">
                ${showFlowDiagram ? '▲ Ocultar diagrama' : '📐 Ver diagrama de flujo'}
              </button>
            </div>

            ${showFlowDiagram ? `
              <div class="pse-flow" aria-label="Diagrama de flujo de la estructura">
                ${renderFlow(ex.flow)}
              </div>
            ` : ''}

            <div class="pse-code-grid">
              <div class="pse-code-panel">
                <div class="pse-code-head">
                  <span>🧾 PSeInt (Pseudocódigo)</span>
                  <small>${activePseLine > 0 ? `▶ Línea activa ${activePseLine}` : 'referencia equivalente'}</small>
                </div>
                <pre class="pse-code">${renderCode(ex.pseint.split('\n'), 'pseint', null, activePseLine)}</pre>
              </div>
              <div class="pse-code-panel">
                <div class="pse-code-head">
                  <span>🐍 Python 3</span>
                  <small>${activePyLine > 0 ? `▶ Ejecutando línea ${activePyLine}` : 'completa el hueco ___'}</small>
                </div>
                <pre class="pse-code">${renderCode(pyLines, 'python', ex.template, activePyLine)}</pre>
              </div>
            </div>

            <div class="grid-2" style="align-items:start; gap:14px;">
              <div>
                <div class="pse-blocks">
                  <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:10px;">
                    <span class="pse-blocks-title" style="margin:0;">${inputMode === 'free' ? '⌨️ Completa la expresión en Python' : '🧱 Elige el bloque para el hueco ___'}</span>
                    <div class="pse-mode-switch" role="group" aria-label="Modo de entrada">
                      <button type="button" class="pse-mode-btn ${inputMode === 'blocks' ? 'active' : ''}" data-pse-mode="blocks">🧱 Bloques</button>
                      <button type="button" class="pse-mode-btn ${inputMode === 'free' ? 'active' : ''}" data-pse-mode="free">⌨️ Escritura libre</button>
                    </div>
                  </div>

                  ${inputMode === 'free' ? `
                    <div class="pse-free-box">
                      <label for="pse-free-input" style="font-size:12px; font-weight:800; display:block; margin-bottom:5px;">Escribe el operador o expresión que reemplaza a <code>___</code>:</label>
                      <div style="display:flex; gap:8px; align-items:center;">
                        <input
                          type="text"
                          id="pse-free-input"
                          class="pse-free-input"
                          value="${escapeHtml(chosenOp)}"
                          placeholder="Ej: ${escapeHtml(ex.blocks[0]?.code || '==')}"
                          autocomplete="off"
                          spellcheck="false"
                        >
                        <button type="button" class="btn btn-secondary btn-sm" id="btn-pse-clear-op" title="Limpiar hueco">↺</button>
                      </div>
                      <small style="display:block; margin-top:5px; font-size:11px; color:var(--text-muted);">Sugerencia de sintaxis Python: operadores como <code>/</code>, <code>&lt;=</code>, <code>==</code>, <code>+</code>, <code>- 10</code>, <code>+ 1</code>, <code>*</code>.</small>
                    </div>
                  ` : `
                    <div class="pse-block-row">
                      ${ex.blocks.map((b) => `
                        <button type="button" class="pse-block-btn ${chosenOp === b.code ? 'active' : ''}" data-code-block="${escapeHtml(b.code)}">
                          <code>${escapeHtml(b.code)}</code>
                          <small>${escapeHtml(b.desc)}</small>
                        </button>
                      `).join('')}
                    </div>
                  `}

                  <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:10px;">
                    <button type="button" class="btn btn-encarta-green" id="btn-code-run" ${hasChoice ? '' : 'disabled'}>▶ Validar ${ex.cases.length} casos</button>
                    <button type="button" class="btn btn-cream" id="btn-code-step-debug" ${hasChoice ? '' : 'disabled'} title="Ejecutar línea por línea resaltando variables">👣 Depurar paso a paso</button>
                  </div>
                  <div class="pse-tip"><strong>💡 ${escapeHtml(ex.structure)}:</strong> ${escapeHtml(ex.tip)}</div>
                </div>
              </div>

              <div class="pse-inspector-card">
                <div class="pse-tabs-bar" role="tablist" aria-label="Panel de validación y depuración">
                  <button type="button" role="tab" aria-selected="${rightTab === 'cases'}" class="pse-tab-btn ${rightTab === 'cases' ? 'active' : ''}" data-pse-tab="cases">
                    🧪 Casos <span class="pse-tab-badge">${caseResults ? `${passCount}/${caseResults.length}` : ex.cases.length}</span>
                  </button>
                  <button type="button" role="tab" aria-selected="${rightTab === 'console'}" class="pse-tab-btn ${rightTab === 'console' ? 'active' : ''}" data-pse-tab="console">
                    💻 Consola ${caseResults ? `<span class="pse-tab-badge">${passCount === caseResults.length ? '✓' : '!'}</span>` : ''}
                  </button>
                  <button type="button" role="tab" aria-selected="${rightTab === 'trace'}" class="pse-tab-btn ${rightTab === 'trace' ? 'active' : ''}" data-pse-tab="trace">
                    🧭 Traza <span class="pse-tab-badge">${activeTrace.length ? `${clampedStep + 1}/${activeTrace.length}` : '0'}</span>
                  </button>
                </div>

                <div class="pse-tab-body">
                  ${rightTab === 'cases' ? `
                    <div class="pse-case-grid">
                      ${ex.cases.map((c, i) => {
                        const r = caseResults ? caseResults[i] : null;
                        return `
                          <button type="button" class="pse-case ${i === activeCase ? 'active' : ''} ${r ? (r.pass ? 'pass' : 'fail') : ''}" data-pse-case="${i}">
                            <div class="pse-case-label">${r ? (r.pass ? '✓ PASÓ' : '✕ FALLÓ') : '◇ PENDIENTE'} · Caso ${i + 1}</div>
                            <div class="pse-case-io">Entrada: <code>${escapeHtml(inputLabel(c.input))}</code></div>
                            <div class="pse-case-io">Espera: <code>${escapeHtml(c.expected)}</code></div>
                            ${r ? `<div class="pse-case-io">Salida: <code>${escapeHtml(r.actual)}</code></div>` : ''}
                          </button>
                        `;
                      }).join('')}
                    </div>
                  ` : ''}

                  ${rightTab === 'console' ? `
                    <div class="pse-console" aria-live="polite" style="margin-bottom:0;">
                      ${caseResults
                        ? caseResults.map((c) => `<div class="pse-console-line ${c.pass ? 'ok' : 'bad'}">${c.pass ? '✓' : '✕'} [${escapeHtml(c.label)}] → ${escapeHtml(c.actual)}${c.pass ? '' : ` (esperado: ${escapeHtml(c.expected)})`}</div>`).join('')
                        : '<div class="pse-console-line">> Completa el hueco y pulsa "▶ Validar casos" o "👣 Depurar paso a paso".</div>'}
                    </div>
                  ` : ''}

                  ${rightTab === 'trace' ? `
                    ${activeResult && activeTrace.length ? `
                      <div class="pse-debug-toolbar">
                        <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                          <label style="font-size:11.5px; font-weight:800;">Caso:</label>
                          <select id="pse-trace-case-sel" class="form-input" style="padding:3px 8px; font-size:12px; width:auto;">
                            ${ex.cases.map((c, idx) => `<option value="${idx}" ${idx === activeCase ? 'selected' : ''}>Caso ${idx + 1}: ${escapeHtml(c.label)}</option>`).join('')}
                          </select>
                        </div>
                        <div class="pse-step-controls">
                          <button type="button" class="btn btn-cream btn-sm" id="btn-trace-first" title="Primer paso" ${clampedStep <= 0 ? 'disabled' : ''}>⏮</button>
                          <button type="button" class="btn btn-cream btn-sm" id="btn-trace-prev" title="Paso anterior" ${clampedStep <= 0 ? 'disabled' : ''}>◀</button>
                          <span class="pse-step-indicator">Paso ${clampedStep + 1} / ${activeTrace.length}</span>
                          <button type="button" class="btn btn-cream btn-sm" id="btn-trace-next" title="Paso siguiente" ${clampedStep >= activeTrace.length - 1 ? 'disabled' : ''}>▶</button>
                          <button type="button" class="btn btn-encarta-green btn-sm" id="btn-trace-play" title="Reproducir pasos automáticamente">${stepTimer ? '⏸' : '⏯ Auto'}</button>
                        </div>
                      </div>
                      ${currentStepObj ? `
                        <div class="pse-active-vars-box">
                          <div style="font-size:11.5px; font-weight:900; color:#136B69; margin-bottom:6px;">
                            📍 Python Línea ${currentStepObj.line}${activePseLine > 0 ? ` ↔ PSeInt Línea ${activePseLine}` : ''} · Estado en memoria:
                          </div>
                          <div class="pse-vars-chips">
                            ${Object.entries(currentStepObj.vars).map(([k, v]) => `
                              <span class="pse-var-chip"><code>${escapeHtml(k)}</code> = <strong>${escapeHtml(String(v))}</strong></span>
                            `).join('')}
                          </div>
                        </div>
                      ` : ''}
                      <div class="pse-trace-track">
                        ${activeTrace.map((t, sIdx) => `
                          <button type="button" class="pse-trace-step ${sIdx === clampedStep ? 'active' : ''}" data-pse-step="${sIdx}">
                            <div class="pse-trace-line">Paso ${sIdx + 1} · L${t.line}</div>
                            <div class="pse-trace-vars">${Object.entries(t.vars).map(([k, v]) => `${escapeHtml(k)} = ${escapeHtml(String(v))}`).join('<br>')}</div>
                          </button>
                        `).join('')}
                      </div>
                    ` : '<p style="font-size:12.5px; margin:6px 0; color:var(--text-muted);">Pulsa <strong>👣 Depurar paso a paso</strong> para recorrer cada línea y ver cómo cambian las variables en memoria.</p>'}
                  ` : ''}
                </div>
              </div>
            </div>

            ${done.size === exercises.length ? '<div class="pse-complete">🏆 ¡Completaste las 7 estructuras de PSeInt ↔ Python!</div>' : ''}
          </div>
        `;

        this._bindHeaderBackAndHelp(container, 'Secuencial: una instrucción tras otra. Si/Sino: bifurcación. Segun: opciones exactas. Para: repetición con contador. Mientras: repite mientras la condición sea verdadera. Repetir: ejecuta al menos una vez. Funcion: bloque reutilizable que devuelve un valor. Usa "👣 Depurar paso a paso" o el modo "⌨️ Escritura libre" para practicar.');

        container.querySelector('#btn-pse-toggle-flow')?.addEventListener('click', () => {
          showFlowDiagram = !showFlowDiagram;
          draw();
        });

        container.querySelectorAll('[data-pse-mode]').forEach((btn) => {
          btn.addEventListener('click', () => {
            stopStepTimer();
            inputMode = btn.getAttribute('data-pse-mode') || 'blocks';
            draw();
            if (inputMode === 'free') container.querySelector('#pse-free-input')?.focus();
          });
        });

        const freeInput = container.querySelector('#pse-free-input');
        if (freeInput) {
          freeInput.addEventListener('input', (e) => {
            chosenOp = e.target.value;
            const hasVal = Boolean(chosenOp.trim());
            const rBtn = container.querySelector('#btn-code-run');
            const sBtn = container.querySelector('#btn-code-step-debug');
            if (rBtn) rBtn.disabled = !hasVal;
            if (sBtn) sBtn.disabled = !hasVal;
            const pyPre = container.querySelectorAll('.pse-code')[1];
            if (pyPre) {
              const disp = normalizeOpForExec(chosenOp, ex.id) || chosenOp;
              const updatedPy = ex.template.map((ln) => ln.replace(/___/g, hasVal ? disp : '___'));
              pyPre.innerHTML = renderCode(updatedPy, 'python', ex.template, -1);
            }
          });
          freeInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && chosenOp.trim()) {
              e.preventDefault();
              executeCurrentOp('cases', false);
            }
          });
        }

        container.querySelector('#btn-pse-clear-op')?.addEventListener('click', () => {
          stopStepTimer();
          chosenOp = '';
          lastResults = null;
          traceStepIdx = -1;
          draw();
          container.querySelector('#pse-free-input')?.focus();
        });

        container.querySelectorAll('[data-code-ex]').forEach((btn) => {
          btn.addEventListener('click', () => {
            stopStepTimer();
            exIdx = parseInt(btn.getAttribute('data-code-ex'), 10);
            chosenOp = '';
            lastResults = null;
            activeCase = 0;
            traceStepIdx = -1;
            draw();
          });
        });

        container.querySelectorAll('[data-code-block]').forEach((btn) => {
          btn.addEventListener('click', () => {
            stopStepTimer();
            chosenOp = btn.getAttribute('data-code-block') || '';
            lastResults = null;
            activeCase = 0;
            traceStepIdx = -1;
            draw();
          });
        });

        container.querySelectorAll('[data-pse-tab]').forEach((btn) => {
          btn.addEventListener('click', () => {
            stopStepTimer();
            rightTab = btn.getAttribute('data-pse-tab') || 'cases';
            draw();
          });
        });

        container.querySelectorAll('[data-pse-case]').forEach((btn) => {
          btn.addEventListener('click', () => {
            stopStepTimer();
            activeCase = parseInt(btn.getAttribute('data-pse-case'), 10);
            const tr = lastResults?.cases?.[activeCase]?.trace || [];
            traceStepIdx = tr.length ? 0 : -1;
            if (lastResults) rightTab = 'trace';
            draw();
          });
        });

        container.querySelector('#pse-trace-case-sel')?.addEventListener('change', (e) => {
          stopStepTimer();
          activeCase = parseInt(e.target.value, 10) || 0;
          traceStepIdx = 0;
          draw();
        });

        container.querySelectorAll('[data-pse-step]').forEach((btn) => {
          btn.addEventListener('click', () => {
            stopStepTimer();
            traceStepIdx = parseInt(btn.getAttribute('data-pse-step'), 10) || 0;
            draw();
          });
        });

        container.querySelector('#btn-trace-first')?.addEventListener('click', () => {
          stopStepTimer();
          traceStepIdx = 0;
          draw();
        });
        container.querySelector('#btn-trace-prev')?.addEventListener('click', () => {
          stopStepTimer();
          traceStepIdx = Math.max(0, clampedStep - 1);
          draw();
        });
        container.querySelector('#btn-trace-next')?.addEventListener('click', () => {
          stopStepTimer();
          traceStepIdx = Math.min(activeTrace.length - 1, clampedStep + 1);
          draw();
        });
        container.querySelector('#btn-trace-play')?.addEventListener('click', () => {
          if (stepTimer) {
            stopStepTimer();
            draw();
            return;
          }
          if (!activeTrace.length) return;
          if (clampedStep >= activeTrace.length - 1) traceStepIdx = 0;
          draw();
          stepTimer = setInterval(() => {
            if (!document.body.contains(container)) {
              stopStepTimer();
              return;
            }
            const tr = lastResults?.cases?.[activeCase]?.trace || [];
            if (traceStepIdx + 1 < tr.length) {
              traceStepIdx++;
              window.TIQuest.audio?.playEffect?.('click');
              draw();
            } else {
              stopStepTimer();
              draw();
            }
          }, 700);
        });

        container.querySelector('#btn-code-run')?.addEventListener('click', () => executeCurrentOp('cases', false));
        container.querySelector('#btn-code-step-debug')?.addEventListener('click', () => executeCurrentOp('trace', true));
      };

      draw();
    }

    /* =========================================================================
       5. CAZA DE BUGS (Sec 10.1.4 & 10.5.4)
       ========================================================================= */
    renderBugsLab(container) {
      const meta = LABS_META[4];
      const challenges = [
        {
          id: 'bug-syntax',
          title: 'Bug 1: Dos puntos y comparación',
          desc: 'Corrige los dos defectos: falta ":" en la línea 2 y se usó "=" en lugar de "==".',
          initialCode: 'estado = "OK"\nif estado = "OK"\n    print("Enlace activo")',
          validate: (code) => {
            const lines = code.split('\n');
            if (!lines[1] || !lines[1].trim().endsWith(':')) {
              return { ok: false, line: 2, msg: 'Error de sintaxis en línea 2: falta ":" al final de la sentencia if.' };
            }
            if (!lines[1].includes('==')) {
              return { ok: false, line: 2, msg: 'Error lógico/sintaxis en línea 2: usa "==" para comparar, no "=". ' };
            }
            if (!lines[2] || !lines[2].startsWith('    ')) {
              return { ok: false, line: 3, msg: 'Error de indentación en línea 3: el bloque dentro de if necesita 4 espacios.' };
            }
            return { ok: true, msg: '✅ Todos los casos superados (subconjunto educativo Python).' };
          }
        },
        {
          id: 'bug-ipv4',
          title: 'Bug 2: Validador de octeto IPv4 (0..255)',
          desc: 'El validador actual acepta números mayores a 255. Corrige la condición límite (n >= 0 and n <= 255).',
          initialCode: 'def validar_octeto(n):\n    if n >= 0:\n        return True\n    return False',
          validate: (code) => {
            const lines = code.split('\n');
            const condLine = lines.find((l) => l.includes('if ')) || '';
            if (!condLine.trim().endsWith(':')) {
              return { ok: false, line: 2, msg: 'Error de sintaxis: falta ":" en el condicional if.' };
            }
            if (!condLine.includes('255') || !condLine.includes('<=')) {
              return { ok: false, line: 2, msg: 'Caso de prueba límite fallido: validar_octeto(300) debe devolver False. Verifica el límite <= 255.' };
            }
            if (!condLine.includes('0') || !condLine.includes('>=')) {
              return { ok: false, line: 2, msg: 'Caso de prueba límite fallido: validar_octeto(-1) debe devolver False y validar_octeto(0) True.' };
            }
            return { ok: true, msg: '✅ Casos 0, 255, -1 y 300 validados correctamente.' };
          }
        }
      ];

      let cIdx = 0;
      let userCode = challenges[0].initialCode;
      let feedback = null;

      const draw = () => {
        const ch = challenges[cIdx];
        container.innerHTML = `
          <div class="lab-shell fade-in">
            ${this._labHeaderHTML(meta)}

            <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:12px;">
              ${challenges.map((c, i) => `
                <button type="button" class="btn btn-sm ${cIdx === i ? 'btn-encarta-green' : 'btn-secondary'}" data-bug-ch="${i}">${c.title}</button>
              `).join('')}
            </div>

            <p style="font-size:13.5px; margin-bottom:10px;"><strong>Misión de depuración:</strong> ${ch.desc}</p>

            <label for="bugs-editor" class="form-label">Editor de fragmento (subconjunto educativo):</label>
            <textarea id="bugs-editor" rows="6" class="lab-console-box" style="width:100%; resize:vertical; margin-bottom:10px;">${escapeHtml(userCode)}</textarea>

            <div style="display:flex; gap:10px; flex-wrap:wrap;">
              <button type="button" class="btn btn-encarta-green" id="btn-bugs-run">🧪 Probar corrección</button>
              <button type="button" class="btn btn-secondary" id="btn-bugs-restore">↩ Restaurar fragmento</button>
            </div>

            ${feedback ? `
              <div role="status" aria-live="polite" style="margin-top:14px; padding:12px 16px; border-radius:12px; background:${feedback.ok ? '#EBFBEE' : '#FFF0F0'}; border:2px solid ${feedback.ok ? '#2F9E44' : '#D93838'}; font-weight:700;">
                ${feedback.line ? `Línea ${feedback.line}: ` : ''}${escapeHtml(feedback.msg)}
              </div>
            ` : ''}
          </div>
        `;

        this._bindHeaderBackAndHelp(container, 'Revisa: 1) Dos puntos ":" al final del if/def; 2) Operador "==" para comparar; 3) Límite 0 <= n <= 255 para octetos IPv4.');

        container.querySelectorAll('[data-bug-ch]').forEach((btn) => {
          btn.addEventListener('click', () => {
            cIdx = parseInt(btn.getAttribute('data-bug-ch'), 10);
            userCode = challenges[cIdx].initialCode;
            feedback = null;
            draw();
          });
        });

        const ed = container.querySelector('#bugs-editor');
        if (ed) ed.addEventListener('input', () => { userCode = ed.value; });

        const restoreBtn = container.querySelector('#btn-bugs-restore');
        if (restoreBtn) {
          restoreBtn.addEventListener('click', () => {
            userCode = ch.initialCode;
            feedback = null;
            draw();
          });
        }

        const runBtn = container.querySelector('#btn-bugs-run');
        if (runBtn) {
          runBtn.addEventListener('click', () => {
            feedback = ch.validate(userCode);
            if (feedback.ok) {
              const res = recordLabCompletion(meta.id, meta.title, 100, 100, meta.xp, this.linkedModuleId);
              feedback.msg += ` (Mejor marca: ${res.bestScore} pts · +${res.xpAwarded} XP)`;
            } else {
              window.TIQuest.audio?.playEffect('wrong');
            }
            draw();
          });
        }
      };

      draw();
    }

    /* =========================================================================
       6. FORTALEZA DIGITAL (Sec 10.1.6, 10.4, 10.5.6)
       ========================================================================= */
    renderSecurityLab(container) {
      const meta = LABS_META[5];
      const COMMON = ['123456', '12345678', 'password', 'contraseña', 'admin', 'qwerty', 'abc123', 'letmein', 'tiquest', '111111'];
      let fictitiousInput = '';
      let rateExp = 3; // 10^3 = 1000 intentos/seg por defecto
      let approvedMessage = '';

      const evaluateStrength = (pwd, rPerSec) => {
        const len = pwd.length;
        const hasLower = /[a-z]/.test(pwd);
        const hasUpper = /[A-Z]/.test(pwd);
        const hasDigit = /\d/.test(pwd);
        const hasSym = /[^a-zA-Z0-9]/.test(pwd);
        const lowerPwd = pwd.toLowerCase();

        const isCommon = COMMON.some((w) => lowerPwd.includes(w));
        const hasSequential = /(0123|1234|2345|abcd|qwer)/i.test(pwd);
        const hasYear = /(19\d\d|20[0-3]\d)/.test(pwd);

        let N = 0;
        if (hasLower) N += 26;
        if (hasUpper) N += 26;
        if (hasDigit) N += 10;
        if (hasSym) N += 32;
        if (N === 0) N = 1;

        const H = len > 0 ? len * Math.log2(N) : 0;
        const avgGuesses = len > 0 ? Math.pow(2, Math.max(0, H - 1)) : 0;
        const seconds = avgGuesses / Math.max(1, rPerSec);

        const rules = [
          { ok: len >= 12, label: 'Longitud mínima recomendada (≥ 12 caracteres o frase de paso)' },
          { ok: !isCommon, label: 'Sin palabras de diccionario o claves filtradas comunes' },
          { ok: !hasSequential && !hasYear, label: 'Sin secuencias de teclado ni años predecibles' },
          { ok: (hasLower || hasUpper) && (hasDigit || hasSym || len >= 16), label: 'Variedad o frase de paso extensa' }
        ];
        const passedAll = len >= 12 && !isCommon && !hasSequential && !hasYear;
        return { len, N, H, seconds, isCommon, hasSequential, hasYear, rules, passedAll };
      };

      const formatDuration = (sec) => {
        if (!isFinite(sec) || sec > 3.15e16) return '> 1,000 millones de años (ilustrativo)';
        if (sec < 60) return `${sec.toFixed(2)} segundos`;
        if (sec < 3600) return `${(sec / 60).toFixed(1)} minutos`;
        if (sec < 86400) return `${(sec / 3600).toFixed(1)} horas`;
        if (sec < 31536000) return `${(sec / 86400).toFixed(1)} días`;
        return `${(sec / 31536000).toFixed(1)} años`;
      };

      const draw = () => {
        const rVal = Math.pow(10, rateExp);
        const ev = evaluateStrength(fictitiousInput, rVal);
        const meterCls = ev.passedAll ? 'strong' : ev.len >= 8 && !ev.isCommon ? 'medium' : 'weak';

        container.innerHTML = `
          <div class="lab-shell fade-in">
            ${this._labHeaderHTML(meta)}

            <div style="background:#FFF0F0; border:1.5px solid #FCA5A5; padding:10px 14px; border-radius:10px; font-size:12.5px; margin-bottom:14px;">
              <strong>🔒 Privacidad estricta (RF10):</strong> Introduce <strong>ÚNICAMENTE ejemplos ficticios</strong>. Este texto se evalúa solo en memoria temporal y nunca se guarda en tu perfil ni en <code>localStorage</code>.
            </div>

            <div class="grid-2" style="align-items:start;">
              <div>
                <label for="sec-pwd-input" class="form-label">Clave o frase de paso ficticia:</label>
                <input type="text" id="sec-pwd-input" class="form-input" placeholder="Ej: nube-teclado-rio-farol!" value="${escapeHtml(fictitiousInput)}" autocomplete="off">

                <div class="password-meter" style="margin:12px 0;">
                  <div class="password-meter-fill ${meterCls}"></div>
                </div>

                <label for="sec-rate-slider" class="form-label" style="margin-top:8px;">
                  Tasa de intentos supuesta (<em>r</em>): <strong>${rVal.toLocaleString('es-ES')} intentos/s</strong>
                  <small style="display:block; color:var(--text-muted); font-weight:600;">
                    (10²–10³ = ataque en línea limitado; 10⁸–10⁹ = ataque fuera de línea sobre hashes filtrados)
                  </small>
                </label>
                <input type="range" id="sec-rate-slider" min="2" max="9" value="${rateExp}" style="width:100%;">

                <div style="margin-top:12px; display:flex; flex-direction:column; gap:6px;">
                  ${ev.rules.map((r) => `
                    <div style="font-size:13px; padding:6px 10px; border-radius:8px; background:${r.ok ? '#EBFBEE' : '#FAF6E6'}; border:1px solid ${r.ok ? '#8CE99A' : 'var(--border-color)'};">
                      ${r.ok ? '✅' : '⬜'} ${r.label}
                    </div>
                  `).join('')}
                </div>
              </div>

              <div style="background:var(--bg-card-alt); border:1.5px solid var(--border-color); border-radius:14px; padding:16px;">
                <h2 style="font-size:15px; margin-bottom:8px;">📐 Estimación Ilustrativa del Modelo</h2>
                <p style="font-size:12.5px; margin-bottom:10px;">
                  Para una cadena uniformemente aleatoria: <code>H = L × log₂(N)</code> y <code>T = 2^(H-1) / r</code>.
                </p>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:10px;">
                  <div style="background:#FFFFFF; padding:10px; border-radius:10px; border:1px solid var(--border-light);">
                    <small style="color:var(--text-muted);">Longitud (L) / Alfabeto (N)</small>
                    <strong style="display:block; font-size:16px;">L=${ev.len} · N=${ev.N}</strong>
                  </div>
                  <div style="background:#FFFFFF; padding:10px; border-radius:10px; border:1px solid var(--border-light);">
                    <small style="color:var(--text-muted);">H teórico uniforme</small>
                    <strong style="display:block; font-size:16px;">${ev.H.toFixed(1)} bits</strong>
                  </div>
                </div>
                <div style="background:#FFFFFF; padding:10px 12px; border-radius:10px; border:1px solid var(--border-light); margin-bottom:10px;">
                  <small style="color:var(--text-muted);">Tiempo medio ilustrativo T (búsqueda exhaustiva uniforme)</small>
                  <strong style="display:block; font-size:15px; color:var(--text-primary);">${formatDuration(ev.seconds)}</strong>
                </div>

                <div style="background:#FFFBEB; border:1px solid #F1D97A; padding:10px; border-radius:10px; font-size:12px; margin-bottom:12px;">
                  ⚠️ <strong>Supuesto importante:</strong> Esta fórmula NO estima la entropía real de una contraseña humana con palabras, años o patrones. Combina siempre un <strong>gestor de contraseñas</strong> y <strong>MFA</strong>.
                </div>

                <button type="button" class="btn btn-encarta-green btn-block" id="btn-sec-approve" ${!ev.passedAll ? 'disabled' : ''}>
                  ${ev.passedAll ? '✅ Validar criterio y registrar práctica' : 'Cumple los 4 criterios para validar'}
                </button>
                ${approvedMessage ? `<p style="margin-top:8px; font-weight:800; color:var(--encarta-green-dark);">${approvedMessage}</p>` : ''}
              </div>
            </div>
          </div>
        `;

        this._bindHeaderBackAndHelp(container, 'Prueba una frase de paso larga inventada como "selva-cometa-cafe-48" y compara cómo cambia T al subir r de 10² a 10⁹.');

        const inp = container.querySelector('#sec-pwd-input');
        if (inp) {
          inp.addEventListener('input', () => {
            fictitiousInput = inp.value;
            const pos = inp.selectionStart;
            draw();
            const newInp = container.querySelector('#sec-pwd-input');
            if (newInp) {
              newInp.focus();
              newInp.setSelectionRange(pos, pos);
            }
          });
        }

        const slider = container.querySelector('#sec-rate-slider');
        if (slider) {
          slider.addEventListener('input', () => {
            rateExp = parseInt(slider.value, 10);
            draw();
          });
        }

        const appBtn = container.querySelector('#btn-sec-approve');
        if (appBtn) {
          appBtn.addEventListener('click', () => {
            const res = recordLabCompletion(meta.id, meta.title, 100, 100, meta.xp, this.linkedModuleId);
            approvedMessage = `🎉 Práctica validada (Mejor marca: ${res.bestScore} pts · +${res.xpAwarded} XP). Recuerda que la clave ficticia no fue almacenada.`;
            fictitiousInput = ''; // descartar de memoria tras validar
            draw();
          });
        }
      };

      draw();
    }
  }

  window.TIQuest.LabsManager = LabsManager;
  window.TIQuest.labs = new LabsManager();
})();
