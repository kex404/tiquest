/**
 * TI QUEST - quests.js
 * Sistema de Quests de Certificación Final para Módulo 1 y Módulo 2
 * Desarrollado para la plataforma educativa TI Quest
 */

(function () {
  'use strict';

  window.TIQuest = window.TIQuest || {};

  function safePlaySound(soundId) {
    if (window.TIQuest.audio && typeof window.TIQuest.audio.play === 'function') {
      window.TIQuest.audio.play(soundId);
    } else if (window.TIQuest.audio && typeof window.TIQuest.audio.playEffect === 'function') {
      window.TIQuest.audio.playEffect(soundId);
    }
  }

  function safePlayEffect(effectId) {
    if (window.TIQuest.audio && typeof window.TIQuest.audio.playEffect === 'function') {
      window.TIQuest.audio.playEffect(effectId);
    }
  }

  function safeAddXP(amount, reason) {
    if (window.TIQuest.gamification && typeof window.TIQuest.gamification.addXP === 'function') {
      window.TIQuest.gamification.addXP(amount, reason);
    }
  }

  function safeAwardBadge(badgeId) {
    if (window.TIQuest.gamification && typeof window.TIQuest.gamification.awardBadge === 'function') {
      window.TIQuest.gamification.awardBadge(badgeId);
    }
  }

  function safeMarkQuestCompleted(questId) {
    if (window.TIQuest.gamification && typeof window.TIQuest.gamification.markQuestCompleted === 'function') {
      window.TIQuest.gamification.markQuestCompleted(questId);
    }
  }

  function isQuestCompleted(questId) {
    try {
      if (window.TIQuest.gamification && typeof window.TIQuest.gamification.isQuestCompleted === 'function') {
        return window.TIQuest.gamification.isQuestCompleted(questId);
      }
      return false;
    } catch (e) {
      return false;
    }
  }

  function safeShowHint(context) {
    if (window.TIQuest.tutor && typeof window.TIQuest.tutor.showHint === 'function') {
      if (typeof context === 'string') {
        window.TIQuest.tutor.showHint({ title: 'Pista de Misión', hint: context });
      } else {
        window.TIQuest.tutor.showHint(context || {});
      }
    } else {
      const msg = typeof context === 'string' ? context : (context?.hint || 'Analiza los detalles técnicos.');
      alert("🤖 Pista del Tutor IA:\n\n" + msg);
    }
  }

  function safeNavigate(sectionId, options = {}) {
    const normalizeMap = {
      'quests-hub': 'section-quests-hub',
      'quest-play': 'section-quest-play',
      'ranked': 'section-ranked',
      'capsules': 'section-capsules',
      'gallery': 'section-gallery',
      'labs': 'section-labs',
      'arcade': 'section-arcade',
      'module1': 'section-course',
      'module2': 'section-course'
    };
    const finalId = sectionId.startsWith('section-') ? sectionId : (normalizeMap[sectionId] || ('section-' + sectionId));
    const finalOpts = { ...options };
    if (sectionId === 'module1' && !finalOpts.topic) finalOpts.topic = 'hardware';
    if (sectionId === 'module2' && !finalOpts.topic) finalOpts.topic = 'redes';

    if (window.TIQuest.nav && typeof window.TIQuest.nav.navigateTo === 'function') {
      window.TIQuest.nav.navigateTo(finalId, finalOpts);
    } else {
      const el = document.getElementById(finalId);
      if (el) {
        document.querySelectorAll('.section-view').forEach((s) => {
          s.classList.remove('active');
          s.style.display = 'none';
        });
        el.classList.add('active');
        el.style.display = 'block';
      }
    }
  }

  // Animación de Confeti en Canvas para la victoria
  function launchConfetti(canvas) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = canvas.parentElement.clientWidth;
    canvas.height = canvas.parentElement.clientHeight;

    const pieces = [];
    const colors = ['#f59e0b', '#38bdf8', '#22c55e', '#ec4899', '#8b5cf6', '#ffffff'];

    for (let i = 0; i < 90; i++) {
      pieces.push({
        x: Math.random() * canvas.width,
        y: Math.random() * -canvas.height,
        size: Math.random() * 8 + 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        velY: Math.random() * 3 + 2,
        velX: (Math.random() - 0.5) * 2,
        rot: Math.random() * 360,
        rotSpeed: (Math.random() - 0.5) * 6
      });
    }

    let frames = 0;
    function render() {
      if (frames > 220) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        return;
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach(p => {
        p.y += p.velY;
        p.x += p.velX;
        p.rot += p.rotSpeed;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rot * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        ctx.restore();
      });
      frames++;
      requestAnimationFrame(render);
    }
    requestAnimationFrame(render);
  }

  // =========================================================================
  // BANCO DE PREGUNTAS Y FASES DE QUEST 1 Y 2
  // =========================================================================
  const QUEST_DEFINITIONS = {
    "quest-1": {
      id: "quest-1",
      badgeId: "quest1-master",
      title: "Maestro del Hardware y los Sistemas Operativos",
      subtitle: "Certificación de Maestría del Módulo 1",
      description: "Demuestra tus habilidades técnicas diagnosticando hardware, reconociendo sonidos de inicio históricos, identificando interfaces visuales y completando enigmas de arquitectura computacional.",
      requirements: "Recomendado: haber explorado la Línea de Tiempo, Hardware y Museo del Módulo 1.",
      icon: "🏆",
      xpReward: 500,
      phases: [
        // FASE 1: Audio Challenge
        {
          phaseNum: 1,
          type: "audio",
          title: "Fase 1: Reconocimiento Auditivo de SO",
          instruction: "Escucha el sonido de inicio sintetizado y determina a qué sistema operativo pertenece:",
          variants: [
            {
              soundId: "win95",
              hint: "Sonido icónico de 6 segundos compuesto por Brian Eno en 1995 usando sintetizadores ambientales.",
              correctIndex: 0,
              options: ["Windows 95", "Windows 98", "Windows XP", "MS-DOS 6.22"]
            },
            {
              soundId: "winxp",
              hint: "El acorde más célebre de Microsoft, lanzado en 2001 para acompañar la interfaz visual Luna y la colina Bliss.",
              correctIndex: 1,
              options: ["Windows 2000", "Windows XP", "Windows Vista", "Windows 7"]
            },
            {
              soundId: "mac-chime",
              hint: "El acorde de arranque de campana mayor característico que emiten los equipos de la manzana mordida desde la década de los 90.",
              correctIndex: 2,
              options: ["Ubuntu Linux", "Windows 11", "macOS (Apple)", "Android"]
            },
            {
              soundId: "winvista",
              hint: "Acorde orquestal de 4 notas que acompañaba la elegante interfaz Aero Glass de Microsoft lanzada en 2006.",
              correctIndex: 3,
              options: ["Windows 95", "Windows 3.11", "Linux Mint", "Windows Vista / 7"]
            }
          ]
        },

        // FASE 2: Image / Interface Identification
        {
          phaseNum: 2,
          type: "image-id",
          title: "Fase 2: Identificación de Interfaz Visual",
          instruction: "Observa el fragmento gráfico estilizado y selecciona a qué sistema operativo corresponde:",
          variants: [
            {
              mockupHtml: `
                <div class="q-mockup q-mockup-win95">
                  <div class="q-win-taskbar">
                    <div class="q-btn-start-95"><b>Inicio</b></div>
                    <div class="q-tray-95">11:42 AM</div>
                  </div>
                </div>
              `,
              question: "¿Qué histórico sistema operativo introdujo esta barra de tareas gris con efecto 3D y el clásico botón 'Inicio'?",
              hint: "Lanzado en agosto de 1995, rompió récords vendiendo 7 millones de copias en sus primeras 5 semanas.",
              correctIndex: 0,
              options: ["Windows 95", "Windows XP", "Windows 11", "macOS Monterey"]
            },
            {
              mockupHtml: `
                <div class="q-mockup q-mockup-winxp">
                  <div class="q-win-taskbar-xp">
                    <div class="q-btn-start-xp">inicio</div>
                    <div class="q-tray-xp">10:15 PM</div>
                  </div>
                </div>
              `,
              question: "¿A qué sistema operativo corresponde esta icónica barra de tareas azul con botón de inicio verde brillante (estilo Luna)?",
              hint: "Lanzado en 2001, unificó las ramas de consumo doméstico y empresarial bajo el núcleo NT.",
              correctIndex: 1,
              options: ["Windows Vista", "Windows XP", "Windows 98", "Linux Mint"]
            },
            {
              mockupHtml: `
                <div class="q-mockup q-mockup-win11">
                  <div class="q-win-taskbar-11">
                    <div class="q-dock-11">
                      <span>⊞</span><span>🔍</span><span>📁</span><span>🌐</span>
                    </div>
                  </div>
                </div>
              `,
              question: "¿Qué sistema operativo moderno renovó el escritorio centrando los iconos y exigiendo un chip de seguridad TPM 2.0?",
              hint: "Lanzado a finales de 2021 con diseño Fluent y esquinas suavemente redondeadas.",
              correctIndex: 2,
              options: ["Windows 7", "Ubuntu 22.04", "Windows 11", "macOS Sonoma"]
            }
          ]
        },

        // FASE 3: Hardware Matching
        {
          phaseNum: 3,
          type: "scenario-match",
          title: "Fase 3: Correspondencia de Hardware",
          instruction: "Analiza el requerimiento del usuario y selecciona el componente de hardware más crítico:",
          variants: [
            {
              scenario: "Un usuario desea armar una estación de trabajo para renderizado 3D fotorrealista por trazado de rayos (Ray Tracing) y videojuegos a resolución 4K y 120 FPS. ¿Qué componente debe priorizarse con el mayor presupuesto?",
              hint: "Este componente realiza billones de operaciones de coma flotante por segundo en miles de núcleos especializados en geometría.",
              correctIndex: 0,
              options: [
                "Tarjeta Gráfica dedicada (GPU con alta VRAM GDDR6X)",
                "Disco duro mecánico de 5400 RPM",
                "Fuente de poder genérica de 300W",
                "Tarjeta de red inalámbrica Wi-Fi básica"
              ]
            },
            {
              scenario: "Una computadora de oficina tarda 4 minutos en iniciar y las aplicaciones abren con lentitud extrema, pero el procesador se mantiene en reposo al 5% de uso. ¿Qué actualización transformará drásticamente la velocidad del equipo?",
              hint: "Reemplazar el almacenamiento electromecánico giratorio por memoria de estado sólido flash elimina los cuellos de botella de acceso.",
              correctIndex: 1,
              options: [
                "Cambiar la pasta térmica del disipador",
                "Instalar una unidad SSD NVMe M.2 o SSD SATA",
                "Instalar un nuevo monitor con mayor brillo",
                "Aumentar la potencia de la fuente a 1000W"
              ]
            },
            {
              scenario: "Un desarrollador suele tener abiertas 60 pestañas del navegador, dos entornos de programación (IDE) y tres contenedores Docker simultáneamente. El sistema se congela y entra en paginación a disco. ¿Qué componente se ha quedado sin capacidad?",
              hint: "Es la memoria volátil ultrarrápida donde residen todos los programas que están en ejecución activa en este instante.",
              correctIndex: 2,
              options: [
                "La tarjeta gráfica integrada",
                "La memoria caché L1 del procesador",
                "La Memoria RAM (se requiere ampliar a 32 GB o más)",
                "El conector de red RJ45"
              ]
            }
          ]
        },

        // FASE 4: Multiple Choice Técnica
        {
          phaseNum: 4,
          type: "multiple-choice",
          title: "Fase 4: Evaluación Técnica de Arquitectura",
          instruction: "Responde a la pregunta técnica fundamental sobre el funcionamiento del hardware:",
          variants: [
            {
              question: "¿Qué componente de la placa madre mantiene alimentado el reloj de tiempo real (RTC) y la configuración del BIOS cuando el computador se desenchufa por completo?",
              hint: "Es una pequeña batería de litio de 3 voltios en forma de moneda.",
              correctIndex: 0,
              options: [
                "Batería o Pila de litio CMOS (tipo botón CR2032)",
                "Módulo regulador de voltaje (VRM)",
                "Condensador electrolítico del panel de audio",
                "Disipador pasivo del chipset norte"
              ]
            },
            {
              question: "¿Cuál es el propósito indispensable de aplicar una fina capa de pasta térmica entre el IHS del procesador y la base del disipador?",
              hint: "El aire microscópico atrapado en las porosidades del metal es un pésimo transmisor del calor.",
              correctIndex: 1,
              options: [
                "Soldar permanentemente ambos metales para que nunca se separen",
                "Eliminar las microburbujas de aire mejorando la conductividad del calor",
                "Evitar que la electricidad del enchufe pase al procesador",
                "Acelerar la frecuencia de reloj aumentando los gigahertz de fábrica"
              ]
            },
            {
              question: "¿En qué etapa del ciclo de instrucción de la CPU se interpreta la instrucción binaria y se activan los circuitos de control correspondientes?",
              hint: "Ocurre después de buscar la instrucción en memoria o caché y antes de ejecutar el cálculo.",
              correctIndex: 2,
              options: [
                "Búsqueda (Fetch)",
                "Escritura en registros (Writeback)",
                "Decodificación (Decode)",
                "Interrupción externa (IRQ)"
              ]
            }
          ]
        },

        // FASE 5: Lab Scenario
        {
          phaseNum: 5,
          type: "diagnostic-lab",
          title: "Fase 5: Diagnóstico Práctico de Laboratorio",
          instruction: "Actúa como técnico de soporte y diagnostica la causa raíz del fallo descrito:",
          variants: [
            {
              problem: "Enciendes una computadora que acabas de ensamblar. Los ventiladores giran a tope, los LEDs se iluminan pero la pantalla no recibe señal ('No signal') y la placa base emite 3 pitidos largos intermitentes. ¿Cuál es el diagnóstico más probable?",
              hint: "Tres pitidos largos continuos en la mayoría de BIOS UEFI señalan que el subsistema de memoria primaria no se pudo inicializar.",
              correctIndex: 0,
              options: [
                "Fallo de contacto o mala inserción de los módulos de memoria RAM",
                "El cable de alimentación de la fuente está invertido",
                "El disco duro tiene archivos fragmentados en el sistema operativo",
                "El monitor necesita actualización de controladores"
              ]
            },
            {
              problem: "Una computadora de escritorio funciona con normalidad en tareas livianas como navegar o redactar textos. Sin embargo, a los 5 minutos de abrir un videojuego exigente, la máquina se apaga de forma súbita sin advertencia y el disipador despide un calor abrasador. ¿Qué ocurre?",
              hint: "Las CPUs modernas incluyen sensores que cortan el suministro energético instantáneamente al superar los 100°C para no quemarse.",
              correctIndex: 1,
              options: [
                "La tarjeta de red inalámbrica está saturada de paquetes",
                "Apagado por protección térmica (Thermal Shutdown) por sobrecalentamiento del CPU",
                "El sistema operativo tiene un troyano programado para apagar la máquina",
                "La pantalla tiene una tasa de refresco demasiado baja"
              ]
            },
            {
              problem: "Al presionar el botón de encendido se escucha un sonido metálico repetitivo ('clic... clic... clic...') proveniente del interior de la torre y la pantalla se queda clavada en el mensaje: 'No bootable device found'. ¿Qué pieza ha fallado?",
              hint: "El temido 'Click of Death' ocurre cuando los cabezales electromecánicos de lectura no logran calibrar sobre el plato magnético.",
              correctIndex: 2,
              options: [
                "Fallo en la tarjeta de red Gigabit",
                "El ventilador del gabinete roza con un cable suelto",
                "Fallo mecánico irreversible en el cabezal del disco duro HDD",
                "Se agotó la memoria RAM volátil"
              ]
            }
          ]
        },

        // FASE 6: Autocomplete Term
        {
          phaseNum: 6,
          type: "autocomplete",
          title: "Fase 6: Enigma de Terminología Técnica",
          instruction: "Lee la definición y completa las letras faltantes del término técnico fundamental:",
          variants: [
            {
              definition: "Memoria ultrarrápida situada dentro del propio encapsulado del procesador que almacena temporalmente instrucciones y datos de acceso inmediato (L1, L2, L3):",
              masked: "C _ C _ E",
              fullWord: "CACHE",
              optionsPool: ["CACHE", "FLASH", "DRAM", "MODEM"]
            },
            {
              definition: "Programa de firmware fundamental grabado en la memoria no volátil de la placa madre que realiza el autodiagnóstico inicial (POST):",
              masked: "B _ _ S",
              fullWord: "BIOS",
              optionsPool: ["BIOS", "BOOT", "BYTE", "SATA"]
            },
            {
              definition: "Componente que convierte la corriente alterna de pared (AC) en voltajes continuos regulados (DC) para alimentar todo el computador:",
              masked: "P _ U",
              fullWord: "PSU",
              optionsPool: ["PSU", "GPU", "CPU", "UPS"]
            }
          ]
        }
      ]
    },

    "quest-2": {
      id: "quest-2",
      badgeId: "quest2-guardian",
      title: "Guardián de las Redes y la Ciberseguridad",
      subtitle: "Certificación de Maestría del Módulo 2",
      description: "Pon a prueba tu instinto de ciberdefensa reconociendo sonidos de infraestructura de red, identificando dispositivos clave, cazando correos de phishing y respondiendo a incidentes de seguridad reales.",
      requirements: "Recomendado: haber completado el Módulo 2 (Redes e Internet y Precaución Digital).",
      icon: "🛡️",
      xpReward: 500,
      phases: [
        // FASE 1: Audio Challenge
        {
          phaseNum: 1,
          type: "audio",
          title: "Fase 1: Reconocimiento Auditivo de Redes",
          instruction: "Escucha con atención este sonido de telecomunicaciones y selecciona qué dispositivo lo emite:",
          variants: [
            {
              soundId: "modem",
              hint: "El legendario apretón de manos analógico con frecuencias de tonos que se escuchaba al conectar a Internet mediante línea telefónica fija en los años 90.",
              correctIndex: 0,
              options: ["Módem Dial-Up 56k (Línea Telefónica)", "Zumbido de Data Center", "Ventilador de Tarjeta Gráfica", "Error de Windows 95"]
            },
            {
              soundId: "server-hum",
              hint: "El potente flujo de aire de turbinas que mantiene refrigerados cientos de servidores en rack dentro de una sala fría.",
              correctIndex: 1,
              options: ["Pulsos de Fibra Óptica", "Sala de Servidores / Centro de Datos", "Módem Telefónico de 56k", "Pitido de BIOS POST"]
            },
            {
              soundId: "harddrive",
              hint: "El chasquido del brazo mecánico desplazándose sobre los platos magnéticos de almacenamiento durante una operación de lectura masiva.",
              correctIndex: 2,
              options: ["Crimpado de cable RJ45", "Descarga eléctrica estática", "Acceso electromecánico de Disco Duro HDD", "Switch de 24 puertos"]
            }
          ]
        },

        // FASE 2: Network Device ID
        {
          phaseNum: 2,
          type: "device-id",
          title: "Fase 2: Identificación de Dispositivos de Red",
          instruction: "Lee la función técnica descrita y determina qué equipo de red la realiza:",
          variants: [
            {
              description: "Dispositivo de Capa 3 (Red) del modelo OSI encargado de interconectar diferentes subredes lógicas, asignar direcciones dinámicas por DHCP y reenviar paquetes entre la red doméstica y la WAN pública.",
              hint: "Es la caja con antenas que tienes en casa y que te provee de Internet por Wi-Fi y cable.",
              correctIndex: 0,
              options: ["Router (Enrutador)", "Switch de capa 2", "Cable UTP", "Tarjeta de video"]
            },
            {
              description: "Equipo de interconexión que opera en la Capa 2 (Enlace de datos). Utiliza una tabla interna de direcciones físicas MAC para conmutar tramas exclusivamente hacia el puerto del dispositivo destinatario.",
              hint: "Permite conectar decenas de computadores en una oficina sin saturar la red con mensajes a todos.",
              correctIndex: 1,
              options: ["Hub pasivo", "Switch (Conmutador Empresarial)", "Módem satelital", "Servidor DNS"]
            },
            {
              description: "Medio físico compuesto por filamentos de silicio transparente que transmite datos mediante pulsos de luz láser a distancias enormes sin verse afectado jamás por interferencias electromagnéticas.",
              hint: "Cruza océanos completos en el fondo del mar para conectar los continentes a velocidades de terabits por segundo.",
              correctIndex: 2,
              options: ["Cable Coaxial RG6", "Cable de par trenzado UTP Cat5e", "Fibra Óptica (Monomodo/Multimodo)", "Bus Serial USB 3.0"]
            }
          ]
        },

        // FASE 3: Phishing Detection
        {
          phaseNum: 3,
          type: "phishing-eval",
          title: "Fase 3: Caza de Phishing en Tiempo Real",
          instruction: "Inspecciona el siguiente mensaje y determina si es un intento de ciberataque y cuál es la prueba irrefutable:",
          variants: [
            {
              emailBox: `
                <div class="q-email-box">
                  <div class="q-mail-head"><b>De:</b> "Netflix Seguridad" &lt;alerta@netfl1x-cuenta-soporte.xyz&gt;</div>
                  <div class="q-mail-head"><b>Asunto:</b> ¡Su suscripción se cerrará en 15 minutos!</div>
                  <div class="q-mail-body">
                    Estimado cliente: No hemos podido procesar su pago mensual. Haga clic aquí para renovar sus datos:
                    <br><span class="q-mail-link">http://185.122.30.9/netflix-login</span>
                  </div>
                </div>
              `,
              question: "¿Cuál es el veredicto de seguridad respecto a este mensaje?",
              hint: "Observa el remitente: sustituye letras por números (.xyz) y el enlace apunta a una dirección IP sin certificado seguro HTTPS.",
              correctIndex: 0,
              options: [
                "Es un ataque de Phishing evidente: remitente falso, urgencia artificial y enlace a una IP no oficial",
                "Es un correo oficial y legítimo de Netflix para advertir sobre el corte de cuenta",
                "Es un archivo troyano que se ejecuta automáticamente sin necesidad de hacer clic",
                "Es un mensaje normal de prueba de la red local"
              ]
            },
            {
              emailBox: `
                <div class="q-email-box">
                  <div class="q-mail-head"><b>De:</b> "Notificaciones Google" &lt;no-reply@accounts.google.com&gt;</div>
                  <div class="q-mail-head"><b>Asunto:</b> Alerta de seguridad: Nuevo inicio de sesión detectado</div>
                  <div class="q-mail-body">
                    Hola Carlos, detectamos un nuevo acceso a tu cuenta desde Chrome en Windows. Si fuiste tú, no tienes que hacer nada. Si no reconoces esta actividad, revisa tus dispositivos en:
                    <br><span class="q-mail-link">https://myaccount.google.com/security</span>
                  </div>
                </div>
              `,
              question: "¿Cómo debe evaluarse este mensaje?",
              hint: "El dominio remitente oficial coincide exactamente con el dominio de Google y no te pide claves ni dinero.",
              correctIndex: 1,
              options: [
                "Es un virus que infectó el correo electrónico con ransomware",
                "Es una notificación legítima y segura: el dominio es auténtico y el enlace apunta a los servidores oficiales con HTTPS",
                "Es phishing porque menciona el sistema operativo Windows",
                "Es una estafa de soporte telefónico"
              ]
            },
            {
              emailBox: `
                <div class="q-email-box">
                  <div class="q-mail-head"><b>De:</b> "Departamento de Recursos Humanos" &lt;rrhh@empresa-premios-navidad.tk&gt;</div>
                  <div class="q-mail-head"><b>Asunto:</b> Bono especial de fin de año: Descargar comprobante</div>
                  <div class="q-mail-body">
                    Felicitaciones. Se le ha otorgado un incentivo extraordinario de $800 dólares.
                    Para coordinar el depósito, abra el archivo adjunto: <b>bono_extraordinario.zip</b> y ejecute el archivo .exe.
                  </div>
                </div>
              `,
              question: "¿Cuál es la acción correcta frente a este correo laboral?",
              hint: "Ofrecer dinero fácil a cambio de abrir archivos comprimidos con ejecutables (.exe) es la técnica reina del malware.",
              correctIndex: 2,
              options: [
                "Descomprimir el archivo y ejecutarlo con permisos de administrador",
                "Reenviar el mensaje a todos los compañeros para que cobren el bono",
                "Reportarlo a ciberseguridad y jamás abrir el adjunto; es un ataque de ingeniería social con troyano",
                "Responder adjuntando copia del documento de identidad"
              ]
            }
          ]
        },

        // FASE 4: Networking Multiple Choice
        {
          phaseNum: 4,
          type: "multiple-choice",
          title: "Fase 4: Fundamentos de Arquitectura de Red",
          instruction: "Demuestra tu comprensión sobre el protocolo y direccionamiento de Internet:",
          variants: [
            {
              question: "¿En qué capa del modelo de referencia OSI opera un Switch ethernet convencional para conmutar tramas de datos?",
              hint: "Es la capa responsable del direccionamiento físico MAC y detección de errores de trama.",
              correctIndex: 0,
              options: [
                "Capa 2 (Enlace de Datos)",
                "Capa 1 (Física)",
                "Capa 3 (Red)",
                "Capa 7 (Aplicación)"
              ]
            },
            {
              question: "¿Cuál de las siguientes direcciones IPv4 corresponde a un rango estrictamente reservado para redes privadas (RFC 1918) y no es enrutable en la Internet pública?",
              hint: "Es el rango típico que asignan la gran mayoría de enrutadores Wi-Fi domésticos.",
              correctIndex: 1,
              options: [
                "8.8.4.4",
                "192.168.1.50",
                "142.250.190.46",
                "1.1.1.1"
              ]
            },
            {
              question: "¿Qué protocolo de la capa de transporte garantiza que los paquetes de datos lleguen sin pérdidas, ordenados y confirmados mediante acuses de recibo (ACK)?",
              hint: "Es el protocolo que sustenta la navegación web, descargas y correo electrónico.",
              correctIndex: 2,
              options: [
                "UDP (User Datagram Protocol)",
                "ICMP (Ping de red)",
                "TCP (Transmission Control Protocol)",
                "ARP (Address Resolution Protocol)"
              ]
            }
          ]
        },

        // FASE 5: Practical Security Scenario
        {
          phaseNum: 5,
          type: "scenario-eval",
          title: "Fase 5: Toma de Decisiones en Ciberseguridad",
          instruction: "Evalúa el escenario de la vida real y elige la respuesta que mitigue el riesgo:",
          variants: [
            {
              scenario: "Te encuentras esperando un tren en una estación internacional y te quedas sin datos en el móvil. Descubres una red Wi-Fi abierta sin contraseña llamada 'Free_Station_HighSpeed_WiFi'. Necesitas hacer una transferencia bancaria urgente. ¿Cuál es la decisión correcta?",
              hint: "Cualquiera con un router portátil en la estación puede estar capturando el tráfico no cifrado en el aire (Man-In-The-Middle).",
              correctIndex: 0,
              options: [
                "NO ingresar a la banca en línea; esperar a tener cobertura móvil o activar una VPN de confianza estricta",
                "Conectarte y hacer la transferencia rápido antes de que se desconecte la señal",
                "Desactivar el firewall del teléfono para acelerar la conexión",
                "Preguntar a un transeúnte si la red es confiable y conectarte"
              ]
            },
            {
              scenario: "Un empleado de tu empresa recibe una llamada telefónica de alguien que dice ser 'Ingeniero de Soporte de Microsoft', alertando de que su computadora está llena de virus y pidiendo que instale AnyDesk para 'repararla remotamente'. ¿Qué debe hacer el empleado?",
              hint: "Microsoft nunca realiza llamadas telefónicas imprevistas a usuarios individuales. Es una estafa de Vishing e Ingeniería Social.",
              correctIndex: 1,
              options: [
                "Darle acceso remoto para que elimine los supuestos virus de Windows",
                "Colgar de inmediato e informar a seguridad; las empresas oficiales jamás llaman de sorpresa para soporte no solicitado",
                "Pagar los 100 dólares que solicita como fianza de servicio",
                "Entregar las contraseñas de correo para que las cambien por seguridad"
              ]
            },
            {
              scenario: "Encuentras una memoria USB plateada en el estacionamiento de tu empresa con una etiqueta escrita a mano: 'Salarios Confidenciales 2026'. ¿Cómo debes proceder de acuerdo con el protocolo de seguridad?",
              hint: "Este ataque se conoce como 'Baiting' o USB Dropping, donde se espera que la curiosidad haga que conectes malware a la red de la empresa.",
              correctIndex: 2,
              options: [
                "Conectarla en tu PC laboral para ver quién es el dueño del archivo",
                "Llevarla a casa y conectarla en la computadora personal de la familia",
                "Entregarla al equipo de seguridad informática sin conectarla a ningún dispositivo",
                "Formatearla directamente sin mirar los archivos"
              ]
            }
          ]
        },

        // FASE 6: Autocomplete Term
        {
          phaseNum: 6,
          type: "autocomplete",
          title: "Fase 6: Enigma de Ciberdefensa",
          instruction: "Lee la descripción y completa el término fundamental de la ciberseguridad moderna:",
          variants: [
            {
              definition: "Tipo de software malicioso que secuestra la información del usuario cifrando sus archivos y exigiendo un rescate monetario:",
              masked: "R _ N _ O _ W _ R E",
              fullWord: "RANSOMWARE",
              optionsPool: ["RANSOMWARE", "SPYWARE", "ROOTKIT", "BOTNET"]
            },
            {
              definition: "Barrera o sistema de seguridad perimetral que inspecciona y bloquea el tráfico de red no autorizado según políticas predefinidas:",
              masked: "F _ R _ W _ L L",
              fullWord: "FIREWALL",
              optionsPool: ["FIREWALL", "ETHERNET", "GATEWAY", "PHISHING"]
            },
            {
              definition: "Mecanismo de seguridad que exige un segundo factor de confirmación (como un código de 6 dígitos en tu móvil) además de tu contraseña habitual:",
              masked: "2 _ A",
              fullWord: "2FA",
              optionsPool: ["2FA", "VPN", "DNS", "MAC"]
            }
          ]
        }
      ]
    },

    "quest-history": {
      id: "quest-history",
      badgeId: "quest-history-master",
      title: "Crononauta de la Computación",
      subtitle: "Misión Integradora de Historia TI",
      description: "Recorre desde los 18,000 tubos de vacío de ENIAC hasta los transistores, la Altair 8800, ARPANET y la Web moderna superando 6 fases históricas.",
      requirements: "Recomendado: Historia de la computación y Viajero del Tiempo.",
      icon: "⏳",
      xpReward: 500,
      phases: [
        {
          phaseNum: 1,
          type: "audio",
          title: "Fase 1: Ecos de la Historia",
          instruction: "Escucha el audio histórico real y reconoce qué sonido marcó la informática clásica:",
          variants: [
            {
              soundId: "dialup",
              hint: "Tonos de marcado DTMF y handshake analógico para enlazar la computadora a Internet por línea telefónica.",
              correctIndex: 0,
              options: ["Módem Dial-up 56k (Años 90)", "Motor de cinta magnética IBM", "Campana de Mac OS", "Ventilador de ENIAC"]
            },
            {
              soundId: "win31",
              hint: "Fanfarria corta Tada.wav que simbolizó la llegada del audio multimedia a Windows en 1992.",
              correctIndex: 1,
              options: ["Windows XP (2001)", "Windows 3.1 (Tada, 1992)", "Ubuntu Warthog (2004)", "BIOS POST Beep"]
            },
            {
              soundId: "floppy",
              hint: "Chasquido paso a paso de un cabezal leyendo disquetes portátiles de 1.44 MB.",
              correctIndex: 2,
              options: ["Router Cisco", "Disco SSD NVMe", "Disquetera 3.5\"", "Tarjeta gráfica GPU"]
            }
          ]
        },
        {
          phaseNum: 2,
          type: "terminal-diag",
          title: "Fase 2: Hitos Fundamentales",
          instruction: "Identifica la tecnología clave que resolvió cada límite histórico:",
          variants: [
            {
              question: "¿Qué invención de 1947 en los Laboratorios Bell reemplazó a los frágiles tubos de vacío al conmutar señales mediante silicio semiconductor?",
              hint: "Bardeen, Brattain y Shockley recibieron el Premio Nobel por este componente.",
              correctIndex: 1,
              options: ["Cable coaxial submarino", "El Transistor", "La memoria DDR5", "El código QR"]
            },
            {
              question: "¿Qué red precursora de 1969 implementó la conmutación de paquetes entre universidades antes de adoptar TCP/IP en 1983?",
              hint: "Fue financiada por la agencia ARPA estadounidense.",
              correctIndex: 0,
              options: ["ARPANET", "Ethernet Wi-Fi 6", "Bluetooth Mesh", "Intranet LAN"]
            }
          ]
        },
        {
          phaseNum: 3,
          type: "terminal-diag",
          title: "Fase 3: Pioneros del Software y la Web",
          instruction: "Selecciona la afirmación históricamente exacta:",
          variants: [
            {
              question: "¿Quién creó la World Wide Web (HTTP, HTML y el primer navegador/servidor) en el CERN entre 1989 y 1990?",
              hint: "Propuso un sistema de hipertexto para compartir documentos científicos.",
              correctIndex: 2,
              options: ["Linus Torvalds", "Bill Gates", "Tim Berners-Lee", "Vint Cerf"]
            },
            {
              question: "¿Qué lenguaje y primera programadora documentaron algoritmos para la Máquina Analítica en 1843?",
              hint: "Su nombre inspira a la asistente principal de TI Quest.",
              correctIndex: 0,
              options: ["Ada Lovelace", "Grace Hopper", "Margaret Hamilton", "Katherine Johnson"]
            }
          ]
        },
        {
          phaseNum: 4,
          type: "scenario-eval",
          title: "Fase 4: Evolución de Arquitectura",
          instruction: "Analiza la comparación histórica de capacidades y elige la interpretación correcta:",
          variants: [
            {
              scenario: "ENIAC en 1945 consumía cerca de 150 kW, pesaba 30 toneladas y realizaba ~5,000 sumas por segundo. Un smartphone actual cabe en la palma de la mano y ejecuta miles de millones de operaciones por segundo.",
              hint: "La integración fotolitográfica (Ley de Moore) multiplicó la densidad de transistores en centímetros cuadrados.",
              correctIndex: 1,
              options: [
                "Los teléfonos usan tubos de vacío en miniatura enfriados por nitrógeno",
                "La microelectrónica de circuitos integrados permitió miles de millones de transistores nanométricos en un solo SoC",
                "El software moderno elimina por completo la necesidad de electricidad",
                "ENIAC tenía mayor capacidad RAM que un computador actual"
              ]
            }
          ]
        },
        {
          phaseNum: 5,
          type: "terminal-diag",
          title: "Fase 5: Sistemas Abiertos y Microcomputadoras",
          instruction: "Responde sobre el nacimiento de la computación personal:",
          variants: [
            {
              question: "¿Qué sistema operativo de núcleo libre publicó Linus Torvalds en 1991, base actual de servidores cloud y Android?",
              hint: "Se combinó con herramientas del proyecto GNU.",
              correctIndex: 3,
              options: ["CP/M", "MS-DOS", "Solaris", "Linux"]
            }
          ]
        },
        {
          phaseNum: 6,
          type: "autocomplete",
          title: "Fase 6: Enigma Histórico",
          instruction: "Completa el término histórico que describe la duplicación aproximada de transistores cada dos años:",
          variants: [
            {
              definition: "Observación formulada en 1965 sobre el crecimiento exponencial de densidad en microchips:",
              masked: "L _ Y   D E   M _ O R E",
              fullWord: "LEY DE MOORE",
              optionsPool: ["LEY DE MOORE", "LEY DE OHM", "ENIAC", "TURING"]
            }
          ]
        }
      ]
    },

    "quest-code": {
      id: "quest-code",
      badgeId: "quest-code-master",
      title: "Arquitecto de Algoritmos y Depuración",
      subtitle: "Misión Integradora de Programación (PSeInt ↔ Python)",
      description: "Domina condicionales, ciclos Para/Mientras, funciones, validación de entradas y caza de bugs en 6 fases prácticas.",
      requirements: "Recomendado: Módulo de Programación y Laboratorio PSeInt ↔ Python.",
      icon: "🧩",
      xpReward: 500,
      phases: [
        {
          phaseNum: 1,
          type: "terminal-diag",
          title: "Fase 1: Lógica Condicional",
          instruction: "Evalúa el flujo lógico y selecciona el resultado correcto:",
          variants: [
            {
              question: "En Python, si x = 15 y evaluamos `if x >= 18: print('Mayor') elif x >= 13: print('Joven') else: print('Niño')`, ¿qué imprime?",
              hint: "15 no es >= 18, pero sí >= 13.",
              correctIndex: 1,
              options: ["Mayor", "Joven", "Niño", "Nada"]
            },
            {
              question: "En PSeInt, ¿qué estructura permite elegir entre múltiples casos exactos según el valor entero de una variable `opcion`?",
              hint: "Equivale a match/case o cadena elif.",
              correctIndex: 0,
              options: ["Según opcion Hacer", "Mientras opcion Hacer", "Dimension opcion", "SubProceso"]
            }
          ]
        },
        {
          phaseNum: 2,
          type: "terminal-diag",
          title: "Fase 2: Bucles e Iteraciones",
          instruction: "Determina cuántas iteraciones o qué suma acumulada produce el algoritmo:",
          variants: [
            {
              question: "En Python: `suma = 0` y `for i in range(1, 5): suma += i`. ¿Cuál es el valor final de `suma`?",
              hint: "range(1, 5) genera 1, 2, 3 y 4 (el límite superior 5 no se incluye).",
              correctIndex: 2,
              options: ["15", "4", "10", "5"]
            },
            {
              question: "¿Qué diferencia esencial existe entre un ciclo `Mientras` (while) y `Repetir ... Hasta Que` en PSeInt?",
              hint: "Uno evalúa la condición antes de entrar y el otro después de ejecutar el bloque al menos una vez.",
              correctIndex: 0,
              options: [
                "Repetir ejecuta el cuerpo al menos 1 vez antes de comprobar la condición; Mientras evalúa al inicio",
                "Mientras solo sirve para números negativos",
                "Repetir nunca puede detenerse",
                "No existe ninguna diferencia entre ambos"
              ]
            }
          ]
        },
        {
          phaseNum: 3,
          type: "terminal-diag",
          title: "Fase 3: Caza de Bugs en Código",
          instruction: "Detecta el error clásico que impediría ejecutar el programa correctamente:",
          variants: [
            {
              question: "Un estudiante escribe `if edad = 18:` en Python para comparar si `edad` vale 18. ¿Qué error ocurre y cómo se corrige?",
              hint: "`=` asigna un valor; la comparación de igualdad requiere doble signo.",
              correctIndex: 1,
              options: [
                "Falta punto y coma `;` al final",
                "SyntaxError: usó asignación `=` en lugar de comparación `==`",
                "Falta importar math",
                "No se pueden comparar números enteros con `if`"
              ]
            },
            {
              question: "Un bucle `while temp > 70:` imprime `temp` indefinidamente sin actualizar `temp -= 5`. ¿Qué problema produce?",
              hint: "La condición nunca pasa a falsa.",
              correctIndex: 0,
              options: [
                "Un bucle infinito por falta de actualización de la variable de control",
                "Un desbordamiento de disco duro instantáneo",
                "Se borra el código fuente",
                "Python convierte el while en una función"
              ]
            }
          ]
        },
        {
          phaseNum: 4,
          type: "terminal-diag",
          title: "Fase 4: Equivalencia PSeInt ↔ Python",
          instruction: "Traduce correctamente de pseudocódigo a Python:",
          variants: [
            {
              question: "Si en PSeInt tienes `Escribir 'Hola ', nombre`, ¿cuál es su equivalente válido en Python?",
              hint: "Python usa print() y entrada con input().",
              correctIndex: 2,
              options: [
                "input('Hola ', nombre)",
                "writeLine('Hola ' + nombre)",
                "print('Hola', nombre)",
                "echo nombre"
              ]
            }
          ]
        },
        {
          phaseNum: 5,
          type: "scenario-eval",
          title: "Fase 5: Validación de Casos Límite",
          instruction: "Aplica buenas prácticas de ingeniería de software al caso propuesto:",
          variants: [
            {
              scenario: "Escribes una función `dividir(a, b)` en Python. Funciona con `(10, 2)`, pero el programa falla cuando el usuario ingresa `b = 0`. ¿Cómo debes robustecer la función?",
              hint: "Nunca asumas que la entrada del usuario siempre es válida; valida casos borde.",
              correctIndex: 0,
              options: [
                "Validar `if b == 0:` al inicio de la función para retornar un aviso o manejar el error de forma segura",
                "Eliminar el parámetro `b` de la función",
                "Multiplicar por cero para evitar dividir",
                "Ignorar todos los números mayores que cero"
              ]
            }
          ]
        },
        {
          phaseNum: 6,
          type: "autocomplete",
          title: "Fase 6: Enigma de Programación",
          instruction: "Identifica la palabra clave de Python para definir una función reutilizable:",
          variants: [
            {
              definition: "Palabra reservada de Python que declara una función con parámetros y valor de retorno:",
              masked: "D _ F",
              fullWord: "DEF",
              optionsPool: ["DEF", "FOR", "VAR", "END"]
            }
          ]
        }
      ]
    }
  };

  const QUICK_QUIZ_TOPICS = [
    {
      id: "historia",
      name: "Historia de la Computación",
      icon: "⏳",
      color: "#D97706",
      desc: "ENIAC, transistores, microprocesadores, ARPANET y la Web.",
      questions: [
        { q: "¿Qué componente electrónico permitió a ENIAC operar sin engranajes móviles en 1945?", opts: ["Tubos de vacío", "Fibra óptica", "SSD NVMe", "Relés Bluetooth"], ans: 0, exp: "ENIAC utilizó cerca de 18,000 tubos de vacío para conmutar estados eléctricos." },
        { q: "¿Quién es reconocida históricamente por publicar el primer algoritmo pensado para una máquina en 1843?", opts: ["Marie Curie", "Ada Lovelace", "Hedy Lamarr", "Rosalind Franklin"], ans: 1, exp: "Ada Lovelace escribió las notas y algoritmo sobre la Máquina Analítica de Babbage." },
        { q: "¿Qué avance de 1947 sustituyó los tubos de vacío permitiendo computadoras más pequeñas y frías?", opts: ["El transistor", "El disquete 3.5", "El router Wi-Fi", "La pantalla LCD"], ans: 0, exp: "El transistor semiconductor redujo drásticamente tamaño, calor y consumo eléctrico." },
        { q: "¿Qué protocolo unificó las redes heterogéneas en 1983 dando forma a Internet?", opts: ["HDMI", "TCP/IP", "USB-C", "BIOS"], ans: 1, exp: "La adopción de la familia de protocolos TCP/IP permitió interconectar redes distintas." },
        { q: "¿Qué institución albergó la invención de la World Wide Web (HTTP/HTML) en 1989?", opts: ["NASA", "CERN", "UNESCO", "ONU"], ans: 1, exp: "Tim Berners-Lee diseñó la Web mientras trabajaba en el CERN." }
      ]
    },
    {
      id: "hardware",
      name: "El Mundo del Hardware",
      icon: "🖥️",
      color: "#2563EB",
      desc: "CPU, memoria RAM, almacenamiento SSD, placa base, GPU y fuentes PSU.",
      questions: [
        { q: "¿Qué memoria conserva los datos aunque apagues por completo la computadora?", opts: ["Memoria caché L1", "Memoria RAM DDR5", "Unidad SSD / HDD", "Registros de la CPU"], ans: 2, exp: "El almacenamiento secundario (SSD/HDD) es no volátil y guarda archivos y SO." },
        { q: "¿Qué hace la prueba POST al encender el equipo?", opts: ["Envía correos pendientes", "Verifica CPU, RAM y video antes de iniciar el SO", "Instala drivers gráficos", "Borra la BIOS"], ans: 1, exp: "El Power-On Self Test comprueba el hardware esencial antes de cargar el sistema operativo." },
        { q: "¿Qué ventaja tiene activar doble canal (Dual Channel) con dos módulos de RAM?", opts: ["Duplica la capacidad del SSD", "Aumenta el ancho de banda de transferencia hacia la CPU", "Reduce el ruido del ventilador", "Convierte el monitor en táctil"], ans: 1, exp: "Dos canales paralelos duplican el ancho de banda efectivo del bus de memoria." },
        { q: "¿Qué ranura de la placa base ofrece la mayor velocidad directa para una tarjeta gráfica dedicada?", opts: ["PCIe x16", "SATA III", "Puerto PS/2", "Zócalo M.2 Wi-Fi"], ans: 0, exp: "PCI Express x16 brinda el mayor ancho de banda para GPU dedicadas." },
        { q: "¿Para qué sirve la pasta térmica entre el procesador y el disipador?", opts: ["Conducir mejor el calor eliminando bolsas de aire microscópicas", "Pegar permanentemente la CPU", "Aumentar la velocidad de Internet", "Suministrar electricidad a los pines"], ans: 0, exp: "Mejora la transferencia térmica entre la tapa metálica de la CPU y el bloque del disipador." }
      ]
    },
    {
      id: "sistemas-operativos",
      name: "Sistemas Operativos",
      icon: "💿",
      color: "#16A34A",
      desc: "Kernel, procesos, multitarea, Windows, Linux, macOS y permisos.",
      questions: [
        { q: "¿Qué componente del sistema operativo gestiona directamente CPU, RAM y dispositivos de hardware?", opts: ["El navegador web", "El núcleo o Kernel", "El fondo de pantalla", "La papelera de reciclaje"], ans: 1, exp: "El kernel actúa como intermediario privilegiado entre aplicaciones y hardware físico." },
        { q: "¿Por qué Linux y macOS usan cuentas estándar y elevación (`sudo`) para cambios críticos?", opts: ["Para hacer más lento el equipo", "Para aplicar mínimo privilegio y evitar daños accidentales o malware", "Para apagar el monitor", "Porque no tienen interfaz gráfica"], ans: 1, exp: "Separar tareas cotidianas de privilegios administrativos protege la integridad del sistema." },
        { q: "¿Qué comando en terminal Linux muestra el directorio de trabajo actual?", opts: ["ls", "pwd", "cd ..", "mkdir"], ans: 1, exp: "`pwd` (Print Working Directory) imprime la ruta completa actual." },
        { q: "¿Qué función cumple un controlador o driver?", opts: ["Traducir llamadas del sistema operativo a instrucciones específicas de un dispositivo", "Comprimir archivos ZIP", "Generar contraseñas aleatorias", "Diseñar gráficos 3D manualmente"], ans: 0, exp: "Permite que el kernel controle impresoras, GPUs o tarjetas de red sin conocer cada modelo de fábrica." },
        { q: "¿Cuál de estas distribuciones Linux está orientada principalmente a pruebas de ciberseguridad?", opts: ["Kali Linux", "Linux Mint", "Ubuntu MATE", "Zorin OS"], ans: 0, exp: "Kali Linux incluye herramientas preinstaladas de auditoría y análisis de seguridad." }
      ]
    },
    {
      id: "redes",
      name: "Redes e Internet",
      icon: "🌐",
      color: "#0D9488",
      desc: "Switch, router, IPv4, DNS, TCP/UDP, cables RJ45 T568A/B y ping.",
      questions: [
        { q: "¿Qué dispositivo interconecta distintas redes o subredes y enruta paquetes hacia Internet?", opts: ["Switch no administrable", "Router (Enrutador)", "Fuente ATX", "Teclado USB"], ans: 1, exp: "El router trabaja en capa 3 (IP) conectando tu red local con otras redes o tu ISP." },
        { q: "¿Cuál es la función del sistema DNS?", opts: ["Traducir nombres de dominio legibles (ej. tiq.edu) a direcciones IP", "Medir temperatura de la CPU", "Enfriar el rack de servidores", "Ponchar cables Ethernet"], ans: 0, exp: "DNS funciona como la guía telefónica de Internet resolviendo dominios a IPs." },
        { q: "¿Qué protocolo usa `ping` para verificar si un host responde en la red?", opts: ["HTTP", "ICMP", "SMTP", "USB"], ans: 1, exp: "Ping envía solicitudes Eco ICMP y mide la latencia de respuesta." },
        { q: "En un cable directo Ethernet para conectar PC a Switch, ¿qué norma debe usarse en ambos extremos?", opts: ["T568B en un lado y T568A en el otro", "La misma norma (ej. T568B) en ambos extremos", "Solo 2 hilos conectados", "Solo fibra multimodo"], ans: 1, exp: "Un cable directo (straight-through) mantiene el mismo esquema T568A o T568B en ambas puntas." },
        { q: "¿Cuál de estas direcciones IPv4 pertenece al rango privado local?", opts: ["8.8.8.8", "192.168.1.25", "1.1.1.1", "172.217.1.1"], ans: 1, exp: "El bloque 192.168.0.0/16 está reservado por RFC 1918 para redes privadas internas." }
      ]
    },
    {
      id: "programacion",
      name: "Programación (PSeInt y Python)",
      icon: "🧩",
      color: "#7C3AED",
      desc: "Variables, condicionales, bucles Para/Mientras, funciones y depuración.",
      questions: [
        { q: "¿Qué tipo de bucle resulta ideal cuando sabes exactamente cuántas veces debe repetirse un bloque?", opts: ["Bucle Para / for", "Condicional Si", "Comentario", "Impresión print"], ans: 0, exp: "`for` / `Para` recorre un rango o colección con inicio y fin definidos." },
        { q: "¿Qué operador devuelve el residuo (resto) de una división entera en Python?", opts: ["/", "%", "//", "**"], ans: 1, exp: "El operador módulo `%` devuelve el resto; por ejemplo `10 % 3 == 1`." },
        { q: "Si `lista = [10, 20, 30]` en Python, ¿qué valor devuelve `lista[1]`?", opts: ["10", "20", "30", "Error"], ans: 1, exp: "Los índices en Python comienzan en 0, por lo que el índice 1 es el segundo elemento (20)." },
        { q: "¿Qué función cumple `return` dentro de una función Python?", opts: ["Reiniciar la computadora", "Devolver un resultado al punto donde fue llamada y terminar la función", "Crear una tabla HTML", "Borrar la variable global"], ans: 1, exp: "`return` entrega el valor calculado por la función para reutilizarlo." },
        { q: "¿Cuál es la práctica recomendada antes de aceptar entradas de usuario en un algoritmo?", opts: ["Validar tipos, rangos y casos borde (como división entre cero)", "Confiar siempre en que escribirán bien", "Quitar todos los mensajes de error", "Convertir todo a imágenes"], ans: 0, exp: "La validación temprana evita fallos de ejecución y resultados incoherentes." }
      ]
    },
    {
      id: "ciberseguridad",
      name: "Ciberseguridad y Precaución",
      icon: "🛡️",
      color: "#DC2626",
      desc: "Phishing, entropía de contraseñas, 2FA/MFA, ransomware y redes seguras.",
      questions: [
        { q: "¿Qué pista delata con mayor claridad un correo de phishing?", opts: ["Dominio falso similar al real, urgencia artificial y solicitud de credenciales", "Incluye el nombre completo del titular", "Está redactado sin enlaces", "Llega en horario laboral"], ans: 0, exp: "Los atacantes combinan dominios suplantados (typosquatting) con urgencia para inducir errores." },
        { q: "¿Qué característica aporta MÁS resistencia frente a ataques de fuerza bruta en una contraseña?", opts: ["Usar el año de nacimiento", "Longitud alta (12-16+ caracteres) y frase impredecible", "Repetir una sola palabra común", "Usar '123456'"], ans: 1, exp: "Cada carácter adicional multiplica exponencialmente el espacio de búsqueda." },
        { q: "¿Qué ofrece la autenticación multifactor (2FA/MFA)?", opts: ["Acelera la carga de páginas web", "Exige una segunda prueba independiente además de la contraseña", "Reemplaza al sistema operativo", "Elimina el Wi-Fi"], ans: 1, exp: "Incluso si filtran tu clave, el atacante no posee el segundo factor (app TOTP o llave física)." },
        { q: "¿Qué medida protege mejor tus archivos frente a un ataque de Ransomware?", opts: ["Pagar siempre al instante", "Mantener copias de seguridad periódicas bajo la regla 3-2-1 con copia aislada", "Desactivar el antivirus", "Abrir todo archivo .exe adjunto"], ans: 1, exp: "Un respaldo desconectado o inmutable permite recuperar los archivos sin ceder al chantaje." },
        { q: "¿Qué precaución debes tomar en una red Wi-Fi abierta de aeropuerto o cafetería?", opts: ["Evitar operaciones bancarias sensibles o usar un túnel VPN confiable", "Desactivar el firewall", "Compartir carpetas sin clave", "Aceptar certificados desconocidos"], ans: 0, exp: "Las redes abiertas sin cifrado facilitan ataques Man-in-the-Middle o gemelo malvado." }
      ]
    }
  ];

  class QuestsManager {
    constructor() {
      this.currentQuest = null;
      this.currentPhaseIndex = 0;
      this.selectedVariants = [];
      this.userAnswers = []; // { phaseNum, isCorrect, chosenText, correctText, explanation }
      this.hubTab = 'missions'; // 'missions' | 'quizzes'
      this.activeQuizTopic = null;
      this.activeQuizIdx = 0;
      this.activeQuizScore = 0;
      this.activeQuizHistory = [];
    }

    getCurrentQuest() {
      return this.currentQuest;
    }

    // =========================================================================
    // RENDER: HUB DE SELECCIÓN DE QUESTS
    // =========================================================================
    renderQuestsHub(options = {}) {
      const container = document.getElementById('section-quests-hub');
      if (!container) return;
      if (options.tab) this.hubTab = options.tab;

      const questList = Object.values(QUEST_DEFINITIONS);
      const completedCount = questList.filter(q => isQuestCompleted(q.id)).length;
      const gam = window.TIQuest.gamification;
      const profile = gam ? gam.getProfile() : null;

      container.innerHTML = `
        <div class="quests-hub-container">
          <div class="quests-hub-header">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:12px;">
              <div>
                <span class="hub-pill">Centro de Desafíos y Evaluación</span>
                <h1 class="hub-title">Quizzes y Misiones TI Quest</h1>
                <p class="hub-subtitle">
                  Pon a prueba tu dominio en las <b>6 áreas temáticas</b> con Quizzes rápidos de repaso o supera las <b>4 Misiones integradoras</b> de 6 fases (≥5 aciertos para obtener diploma e insignia).
                </p>
              </div>
              <div class="quests-stats-chip">
                <strong>${completedCount} / ${questList.length}</strong>
                <span>Misiones superadas</span>
              </div>
            </div>
          </div>

          <div class="quests-mode-tabs" role="tablist">
            <button type="button" class="quests-mode-btn ${this.hubTab === 'missions' ? 'active' : ''}" data-hub-tab="missions">
              ⚔️ Misiones Integradoras (${questList.length})
            </button>
            <button type="button" class="quests-mode-btn ${this.hubTab === 'quizzes' ? 'active' : ''}" data-hub-tab="quizzes">
              ⚡ Quizzes Rápidos por Área (${QUICK_QUIZ_TOPICS.length})
            </button>
          </div>

          ${this.hubTab === 'missions' ? `
            <div class="quests-cards-grid">
              ${questList.map((q) => {
                const done = isQuestCompleted(q.id);
                return `
                  <div class="quest-card ${done ? 'quest-card-done' : ''}" id="hub-card-${q.id}">
                    <div class="quest-card-top">
                      <div class="quest-icon-shield">${q.icon}</div>
                      <div class="quest-status-badge">
                        ${done ? '✅ Completada con Éxito' : '⭐ Lista para Iniciar'}
                      </div>
                    </div>
                    <div class="quest-card-body">
                      <span class="quest-subtag">${q.subtitle}</span>
                      <h3 class="quest-card-title">${q.title}</h3>
                      <p class="quest-card-desc">${q.description}</p>
                      <div class="quest-card-reqs">
                        <span>📌 <b>Base:</b> ${q.requirements}</span>
                        <span>🎖️ <b>Recompensa:</b> +${q.xpReward} XP + Insignia '${q.badgeId}'</span>
                      </div>
                    </div>
                    <div class="quest-card-footer">
                      <button type="button" class="tq-btn tq-btn-primary quest-start-btn" data-quest="${q.id}">
                        ${done ? '🔄 Repetir Misión' : '⚔️ Iniciar Misión'}
                      </button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          ` : `
            <div class="quiz-topic-grid">
              ${QUICK_QUIZ_TOPICS.map((t) => {
                const best = profile?.activityHistory?.[`quiz-area-${t.id}`]?.bestScore ?? null;
                return `
                  <div class="quiz-topic-card" style="--qt-color:${t.color}">
                    <div class="qt-top-row">
                      <span class="qt-icon">${t.icon}</span>
                      <span class="qt-pill">${best !== null ? `Mejor marca: ${best}/${t.questions.length}` : `${t.questions.length} preguntas`}</span>
                    </div>
                    <h3 class="qt-title">${t.name}</h3>
                    <p class="qt-desc">${t.desc}</p>
                    <div class="qt-footer">
                      <button type="button" class="tq-btn tq-btn-primary quiz-topic-start-btn" data-quiz-topic="${t.id}">
                        ⚡ Iniciar Quiz →
                      </button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          `}
        </div>
      `;

      container.querySelectorAll('[data-hub-tab]').forEach(btn => {
        btn.addEventListener('click', () => {
          safePlayEffect('tab');
          this.hubTab = btn.getAttribute('data-hub-tab') || 'missions';
          this.renderQuestsHub();
        });
      });

      container.querySelectorAll('.quest-start-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const qId = btn.getAttribute('data-quest');
          safePlayEffect('click');
          this.startQuest(qId);
        });
      });

      container.querySelectorAll('.quiz-topic-start-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const tId = btn.getAttribute('data-quiz-topic');
          safePlayEffect('click');
          this.startTopicQuiz(tId);
        });
      });
    }

    startTopicQuiz(topicId) {
      const topic = QUICK_QUIZ_TOPICS.find(t => t.id === topicId);
      if (!topic) return;
      this.activeQuizTopic = topic;
      this.activeQuizIdx = 0;
      this.activeQuizScore = 0;
      this.activeQuizHistory = [];
      safeNavigate('section-quest-play');
      this.renderCurrentQuizQuestion();
    }

    renderCurrentQuizQuestion() {
      const container = document.getElementById('section-quest-play');
      const topic = this.activeQuizTopic;
      if (!container || !topic) return;

      if (this.activeQuizIdx >= topic.questions.length) {
        this.finishTopicQuiz();
        return;
      }

      const item = topic.questions[this.activeQuizIdx];
      const total = topic.questions.length;
      const pct = Math.round((this.activeQuizIdx / total) * 100);

      container.innerHTML = `
        <div class="quest-play-wrapper">
          <div class="quest-play-topbar">
            <div class="qp-quest-info">
              <span class="qp-icon">${topic.icon}</span>
              <div>
                <h2 class="qp-title">Quiz Rápido: ${topic.name}</h2>
                <span class="qp-phase-lbl">Pregunta ${this.activeQuizIdx + 1} de ${total} · Aciertos: ${this.activeQuizScore}</span>
              </div>
            </div>
            <button type="button" class="tq-btn tq-btn-sm tq-btn-ghost" id="qq-exit-btn">← Volver a Quizzes</button>
          </div>

          <div class="qp-progress-wrap">
            <div class="qp-progress-bar">
              <div class="qp-progress-fill" style="width:${pct}%;"></div>
            </div>
          </div>

          <div class="qp-phase-card">
            <h3 class="qp-phase-title">${item.q}</h3>
            <div class="q-options-grid q-options-vertical" style="margin-top:16px;">
              ${item.opts.map((opt, idx) => `
                <button type="button" class="q-opt-btn" data-qq-idx="${idx}">
                  <span class="q-opt-letter">${String.fromCharCode(65 + idx)}</span>
                  <span class="q-opt-text">${opt}</span>
                </button>
              `).join('')}
            </div>
            <div id="qq-feedback" class="qp-feedback-msg" style="margin-top:16px;"></div>
          </div>
        </div>
      `;

      container.querySelector('#qq-exit-btn')?.addEventListener('click', () => {
        safePlayEffect('click');
        safeNavigate('section-quests-hub');
        this.renderQuestsHub({ tab: 'quizzes' });
      });

      const opts = container.querySelectorAll('[data-qq-idx]');
      opts.forEach(btn => {
        btn.addEventListener('click', () => {
          const chosen = parseInt(btn.getAttribute('data-qq-idx'), 10);
          const isOk = chosen === item.ans;
          opts.forEach(b => { b.disabled = true; });
          if (isOk) {
            this.activeQuizScore++;
            btn.classList.add('btn-opt-correct');
            safePlayEffect('correct');
          } else {
            btn.classList.add('btn-opt-wrong');
            opts[item.ans]?.classList.add('btn-opt-correct');
            safePlayEffect('wrong');
          }
          this.activeQuizHistory.push({ q: item.q, ok: isOk, correct: item.opts[item.ans], exp: item.exp });
          const fb = container.querySelector('#qq-feedback');
          if (fb) {
            fb.innerHTML = `<div class="${isOk ? 'feedback-good' : 'feedback-bad'}">${isOk ? '✅ ¡Correcto!' : '❌ Incorrecto.'} ${item.exp}</div>`;
          }
          setTimeout(() => {
            this.activeQuizIdx++;
            this.renderCurrentQuizQuestion();
          }, 1500);
        });
      });
    }

    finishTopicQuiz() {
      const container = document.getElementById('section-quest-play');
      const topic = this.activeQuizTopic;
      if (!container || !topic) return;

      const total = topic.questions.length;
      const pct = Math.round((this.activeQuizScore / total) * 100);
      const passed = pct >= 60;
      let reward = { xpAwarded: 0, bestScore: this.activeQuizScore };
      if (window.TIQuest.gamification?.recordActivityResult) {
        reward = window.TIQuest.gamification.recordActivityResult({
          id: `quiz-area-${topic.id}`,
          type: 'quiz',
          score: this.activeQuizScore,
          maxScore: total,
          xpCap: 120,
          passed,
          title: `Quiz Rápido: ${topic.name}`
        });
      }
      if (passed) safePlayEffect('fanfare');

      container.innerHTML = `
        <div class="quest-play-wrapper">
          <div class="qp-phase-card" style="text-align:center;">
            <div style="font-size:46px; margin-bottom:8px;">${passed ? '🏆' : '📘'}</div>
            <h2 style="margin:0 0 6px;">${passed ? '¡Quiz Completado!' : 'Sigue practicando'} · ${topic.name}</h2>
            <p style="font-size:15px; color:var(--text-secondary);">Obtuviste <b>${this.activeQuizScore} / ${total}</b> (${pct}%) · +${reward.xpAwarded} pts nuevos · Mejor marca: ${reward.bestScore}/${total}${reward.rewardStatusText ? ` · <em>${reward.rewardStatusText}</em>` : ''}</p>

            <div style="text-align:left; margin:18px 0; display:flex; flex-direction:column; gap:10px;">
              ${this.activeQuizHistory.map((h, i) => `
                <div class="fail-item" style="border-left:4px solid ${h.ok ? '#16A34A' : '#DC2626'};">
                  <strong>${i + 1}. ${h.q}</strong>
                  <div style="font-size:13px; margin-top:4px;">${h.ok ? '✅ Acertado' : `❌ Respuesta correcta: <b>${h.correct}</b>`} · <span style="color:var(--text-secondary);">${h.exp}</span></div>
                </div>
              `).join('')}
            </div>

            <div style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap;">
              <button type="button" class="tq-btn tq-btn-primary" id="qq-retry">🔄 Reintentar Quiz</button>
              <button type="button" class="tq-btn tq-btn-outline" id="qq-goto-course">📖 Repasar Área</button>
              <button type="button" class="tq-btn tq-btn-ghost" id="qq-back-hub">← Volver a Quizzes y Misiones</button>
            </div>
          </div>
        </div>
      `;

      container.querySelector('#qq-retry')?.addEventListener('click', () => this.startTopicQuiz(topic.id));
      container.querySelector('#qq-goto-course')?.addEventListener('click', () => safeNavigate('section-course', { topic: topic.id }));
      container.querySelector('#qq-back-hub')?.addEventListener('click', () => {
        safeNavigate('section-quests-hub');
        this.renderQuestsHub({ tab: 'quizzes' });
      });
    }

    // =========================================================================
    // INICIAR Y GESTIONAR UNA QUEST
    // =========================================================================
    startQuest(questId) {
      const def = QUEST_DEFINITIONS[questId];
      if (!def) {
        console.error('Quest no encontrada:', questId);
        return;
      }

      this.currentQuest = def;
      this.currentPhaseIndex = 0;
      this.userAnswers = [];

      // Seleccionar aleatoriamente una variante para cada una de las 6 fases
      this.selectedVariants = def.phases.map(phaseDef => {
        const randIndex = Math.floor(Math.random() * phaseDef.variants.length);
        return {
          phaseNum: phaseDef.phaseNum,
          type: phaseDef.type,
          title: phaseDef.title,
          instruction: phaseDef.instruction,
          variant: phaseDef.variants[randIndex]
        };
      });

      // Navegar a la pantalla de juego
      safeNavigate('section-quest-play');
      this.renderCurrentPhase();
    }

    renderCurrentPhase() {
      const container = document.getElementById('section-quest-play');
      if (!container || !this.currentQuest) return;

      const currentPhase = this.selectedVariants[this.currentPhaseIndex];
      const totalPhases = this.selectedVariants.length;
      const progressPercent = Math.round(((this.currentPhaseIndex) / totalPhases) * 100);

      container.innerHTML = `
        <div class="quest-play-wrapper">
          <!-- Cabecera de la Quest Activa -->
          <div class="quest-play-topbar">
            <div class="qp-quest-info">
              <span class="qp-icon">${this.currentQuest.icon}</span>
              <div>
                <h2 class="qp-title">${this.currentQuest.title}</h2>
                <span class="qp-phase-lbl">Fase ${this.currentPhaseIndex + 1} de ${totalPhases}</span>
              </div>
            </div>
            <div class="qp-actions-top">
              <button class="tq-btn tq-btn-sm tq-btn-ghost" id="qp-abandon-btn">
                ✕ Salir al Hub
              </button>
            </div>
          </div>

          <!-- Barra de Progreso Superior -->
          <div class="qp-progress-wrap">
            <div class="qp-progress-bar">
              <div class="qp-progress-fill" style="width: ${progressPercent}%;"></div>
            </div>
            <div class="qp-phases-indicators">
              ${this.selectedVariants.map((p, idx) => {
                let statusClass = '';
                if (idx < this.currentPhaseIndex) {
                  statusClass = this.userAnswers[idx]?.isCorrect ? 'ind-correct' : 'ind-wrong';
                } else if (idx === this.currentPhaseIndex) {
                  statusClass = 'ind-current';
                }
                return `<div class="phase-dot ${statusClass}" title="Fase ${idx+1}">F${idx+1}</div>`;
              }).join('')}
            </div>
          </div>

          <!-- Escenario de la Fase Actual -->
          <div class="qp-phase-card">
            <div class="qp-phase-card-header">
              <h3 class="qp-phase-title">${currentPhase.title}</h3>
              <p class="qp-phase-instruction">${currentPhase.instruction}</p>
            </div>

            <div class="qp-phase-body" id="qp-phase-body">
              ${this.getPhaseChallengeHTML(currentPhase)}
            </div>

            <div class="qp-phase-footer">
              <button class="tq-btn tq-btn-hint" id="qp-hint-btn">
                🤖 Pista IA
              </button>
              <div id="qp-feedback-msg" class="qp-feedback-msg"></div>
            </div>
          </div>
        </div>
      `;

      this.attachPhaseEvents(container, currentPhase);
    }

    getPhaseChallengeHTML(phaseData) {
      const v = phaseData.variant;

      switch (phaseData.type) {
        case "audio":
          return `
            <div class="q-audio-challenge">
              <div class="q-audio-box">
                <span class="q-audio-big-icon">🎵</span>
                <p>Presiona el botón para reproducir el sonido y reconocerlo:</p>
                <button class="tq-btn tq-btn-sound" id="q-play-sound-btn" data-sound="${v.soundId}">
                  🔊 Reproducir Sonido de Desafío
                </button>
              </div>
              <div class="q-options-grid">
                ${v.options.map((opt, i) => `
                  <button class="q-opt-btn" data-idx="${i}">
                    <span class="q-opt-letter">${String.fromCharCode(65 + i)}</span>
                    <span class="q-opt-text">${opt}</span>
                  </button>
                `).join('')}
              </div>
            </div>
          `;

        case "image-id":
          return `
            <div class="q-image-challenge">
              <div class="q-mockup-display">
                ${v.mockupHtml}
              </div>
              <h4 class="q-subquestion">${v.question}</h4>
              <div class="q-options-grid">
                ${v.options.map((opt, i) => `
                  <button class="q-opt-btn" data-idx="${i}">
                    <span class="q-opt-letter">${String.fromCharCode(65 + i)}</span>
                    <span class="q-opt-text">${opt}</span>
                  </button>
                `).join('')}
              </div>
            </div>
          `;

        case "scenario-match":
        case "scenario-eval":
          return `
            <div class="q-scenario-challenge">
              <div class="q-scenario-box">
                <span class="q-scenario-icon">📋</span>
                <p class="q-scenario-text">${v.scenario}</p>
              </div>
              <div class="q-options-grid q-options-vertical">
                ${v.options.map((opt, i) => `
                  <button class="q-opt-btn" data-idx="${i}">
                    <span class="q-opt-letter">${String.fromCharCode(65 + i)}</span>
                    <span class="q-opt-text">${opt}</span>
                  </button>
                `).join('')}
              </div>
            </div>
          `;

        case "multiple-choice":
          return `
            <div class="q-mc-challenge">
              <h4 class="q-mc-question">${v.question}</h4>
              <div class="q-options-grid q-options-vertical">
                ${v.options.map((opt, i) => `
                  <button class="q-opt-btn" data-idx="${i}">
                    <span class="q-opt-letter">${String.fromCharCode(65 + i)}</span>
                    <span class="q-opt-text">${opt}</span>
                  </button>
                `).join('')}
              </div>
            </div>
          `;

        case "diagnostic-lab":
          return `
            <div class="q-lab-challenge">
              <div class="q-lab-box">
                <div class="q-lab-badge">🛠️ Reporte de Incidente en Taller</div>
                <p class="q-lab-text">${v.problem}</p>
              </div>
              <div class="q-options-grid q-options-vertical">
                ${v.options.map((opt, i) => `
                  <button class="q-opt-btn" data-idx="${i}">
                    <span class="q-opt-letter">${String.fromCharCode(65 + i)}</span>
                    <span class="q-opt-text">${opt}</span>
                  </button>
                `).join('')}
              </div>
            </div>
          `;

        case "device-id":
          return `
            <div class="q-device-challenge">
              <div class="q-device-box">
                <span class="q-device-icon">🌐</span>
                <p class="q-device-desc">${v.description}</p>
              </div>
              <div class="q-options-grid">
                ${v.options.map((opt, i) => `
                  <button class="q-opt-btn" data-idx="${i}">
                    <span class="q-opt-letter">${String.fromCharCode(65 + i)}</span>
                    <span class="q-opt-text">${opt}</span>
                  </button>
                `).join('')}
              </div>
            </div>
          `;

        case "phishing-eval":
          return `
            <div class="q-phishing-challenge">
              <div class="q-email-preview-container">
                ${v.emailBox}
              </div>
              <h4 class="q-subquestion">${v.question}</h4>
              <div class="q-options-grid q-options-vertical">
                ${v.options.map((opt, i) => `
                  <button class="q-opt-btn" data-idx="${i}">
                    <span class="q-opt-letter">${String.fromCharCode(65 + i)}</span>
                    <span class="q-opt-text">${opt}</span>
                  </button>
                `).join('')}
              </div>
            </div>
          `;

        case "autocomplete":
          return `
            <div class="q-autocomplete-challenge">
              <div class="q-auto-box">
                <p class="q-auto-def">${v.definition}</p>
                <div class="q-auto-masked">${v.masked}</div>
              </div>
              <p class="q-auto-prompt">Selecciona el término técnico correcto:</p>
              <div class="q-options-grid">
                ${v.optionsPool.map((opt, i) => `
                  <button class="q-opt-btn q-opt-word" data-word="${opt}">
                    <span class="q-opt-text font-bold">${opt}</span>
                  </button>
                `).join('')}
              </div>
            </div>
          `;

        default:
          return `<p>Fase no reconocida.</p>`;
      }
    }

    attachPhaseEvents(container, currentPhase) {
      const v = currentPhase.variant;

      // Abandonar
      const abandonBtn = container.querySelector('#qp-abandon-btn');
      if (abandonBtn) {
        abandonBtn.addEventListener('click', () => {
          safePlayEffect('click');
          safeNavigate('section-quests-hub');
          this.renderQuestsHub();
        });
      }

      // Reproducir sonido si es reto de audio
      const playSoundBtn = container.querySelector('#q-play-sound-btn');
      if (playSoundBtn) {
        playSoundBtn.addEventListener('click', () => {
          const snd = playSoundBtn.getAttribute('data-sound');
          safePlaySound(snd);
          playSoundBtn.classList.add('playing');
          setTimeout(() => playSoundBtn.classList.remove('playing'), 2000);
        });
      }

      // Pista IA
      const hintBtn = container.querySelector('#qp-hint-btn');
      if (hintBtn) {
        hintBtn.addEventListener('click', () => {
          safePlayEffect('click');
          const hintText = v.hint || "Presta atención a los detalles técnicos y descarta las opciones que no coincidan con los estándares de la industria.";
          safeShowHint({ title: currentPhase.title, hint: hintText });
        });
      }

      // Manejar selección de opciones
      const optionButtons = container.querySelectorAll('.q-opt-btn');
      optionButtons.forEach(btn => {
        btn.addEventListener('click', () => {
          let isCorrect = false;
          let chosenText = '';
          let correctText = '';

          // Si es autocompletado de palabra
          if (currentPhase.type === 'autocomplete') {
            const chosenWord = btn.getAttribute('data-word');
            chosenText = chosenWord;
            correctText = v.fullWord;
            isCorrect = (chosenWord === v.fullWord);
          } else {
            const chosenIdx = parseInt(btn.getAttribute('data-idx'), 10);
            chosenText = v.options[chosenIdx];
            correctText = v.options[v.correctIndex];
            isCorrect = (chosenIdx === v.correctIndex);
          }

          // Desactivar todos los botones de opciones para evitar múltiples clics
          optionButtons.forEach(b => {
            b.disabled = true;
            b.style.pointerEvents = 'none';
          });

          // Retroalimentación visual en los botones
          if (isCorrect) {
            btn.classList.add('btn-opt-correct');
            safePlayEffect('success');
          } else {
            btn.classList.add('btn-opt-wrong');
            safePlayEffect('error');
            // Resaltar la correcta
            optionButtons.forEach(b => {
              if (currentPhase.type === 'autocomplete') {
                if (b.getAttribute('data-word') === v.fullWord) b.classList.add('btn-opt-correct');
              } else {
                if (parseInt(b.getAttribute('data-idx'), 10) === v.correctIndex) b.classList.add('btn-opt-correct');
              }
            });
          }

          // Guardar respuesta del usuario
          this.userAnswers.push({
            phaseNum: currentPhase.phaseNum,
            phaseTitle: currentPhase.title,
            isCorrect: isCorrect,
            chosenText: chosenText,
            correctText: correctText,
            hint: v.hint || ''
          });

          // Mostrar mensaje de feedback
          const feedbackMsg = container.querySelector('#qp-feedback-msg');
          if (feedbackMsg) {
            feedbackMsg.innerHTML = isCorrect ?
              `<span class="feedback-good">✅ ¡Correcto! Excelente análisis.</span>` :
              `<span class="feedback-bad">❌ Incorrecto. La respuesta esperada era: <b>${correctText}</b></span>`;
          }

          // Avanzar a la siguiente fase o finalizar tras breve pausa
          setTimeout(() => {
            if (this.currentPhaseIndex + 1 < this.selectedVariants.length) {
              this.currentPhaseIndex++;
              this.renderCurrentPhase();
            } else {
              this.finishQuest();
            }
          }, 1800);
        });
      });
    }

    // =========================================================================
    // FINALIZACIÓN: EVALUACIÓN Y MODAL / CERTIFICADO
    // =========================================================================
    finishQuest() {
      const totalPhases = this.selectedVariants.length;
      const correctCount = this.userAnswers.filter(a => a.isCorrect).length;
      const passed = correctCount >= 5; // Requiere al menos 5 de 6

      const container = document.getElementById('section-quest-play');
      if (!container) return;

      if (passed) {
        // --- QUEST APROBADA (5 o 6 aciertos) - Recompensa idempotente ---
        safePlayEffect('quest-complete');
        let rewardRes = { xpAwarded: 0, bestScore: correctCount };
        if (window.TIQuest.gamification?.recordActivityResult) {
          rewardRes = window.TIQuest.gamification.recordActivityResult({
            id: this.currentQuest.id,
            type: 'quest',
            score: correctCount,
            maxScore: totalPhases,
            xpCap: this.currentQuest.xpReward,
            passed: true,
            title: this.currentQuest.title
          });
        }
        safeAwardBadge(this.currentQuest.badgeId);
        safeMarkQuestCompleted(this.currentQuest.id);
        if (window.TIQuest._pendingModulePractice && window.TIQuest.gamification?.markModulePracticePassed) {
          window.TIQuest.gamification.markModulePracticePassed(
            window.TIQuest._pendingModulePractice,
            Math.round((correctCount / totalPhases) * 100)
          );
          window.TIQuest._pendingModulePractice = null;
        }

        container.innerHTML = `
          <div class="quest-result-container">
            <canvas id="confetti-canvas" class="confetti-canvas"></canvas>
            
            <div class="certificate-modal">
              <div class="cert-gold-border">
                <div class="cert-inner">
                  <div class="cert-header">
                    <span class="cert-seal">🏅</span>
                    <h2 class="cert-main-title">Reconocimiento de Misión Completada</h2>
                    <span class="cert-sub">TI Quest · Logro formativo local (no constituye certificación oficial)</span>
                  </div>

                  <div class="cert-body">
                    <p class="cert-intro">Has superado las fases evaluativas de la misión educativa:</p>
                    <h3 class="cert-quest-name">${this.currentQuest.title}</h3>
                    <p class="cert-score-line">
                      Resultado del intento: <b>${correctCount} / ${totalPhases} Acertadas</b> (${Math.round((correctCount/totalPhases)*100)}%) · Mejor marca: <b>${rewardRes.bestScore}/${totalPhases}</b>
                    </p>
                    <div class="cert-reward-pills">
                      <span class="pill-xp">⚡ +${rewardRes.xpAwarded} pts nuevos</span>
                      <span class="pill-badge">🎖️ Insignia: ${this.currentQuest.badgeId}</span>
                      ${rewardRes.rewardStatusText ? `<span class="pill-xp" style="background:#FFFBEB; border-color:#F59E0B; color:#92400E;">${rewardRes.rewardStatusText}</span>` : ''}
                    </div>
                  </div>

                  <div class="cert-footer">
                    <div class="cert-signature">
                      <span class="sig-line">Dr. Ada Lovelace & Alan Turing</span>
                      <small>Comité de Acreditación TI Quest</small>
                    </div>
                    <div class="cert-actions">
                      <button class="tq-btn tq-btn-primary" id="cert-goto-ranking">
                        📊 Ver mi Posición en el Ranking
                      </button>
                      <button class="tq-btn tq-btn-outline" id="cert-goto-hub">
                        🏛️ Volver al Centro de Quests
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        `;

        // Lanzar partículas de confeti
        const canvas = container.querySelector('#confetti-canvas');
        if (canvas) launchConfetti(canvas);

        container.querySelector('#cert-goto-ranking')?.addEventListener('click', () => {
          safePlayEffect('click');
          safeNavigate('section-ranked');
        });

        container.querySelector('#cert-goto-hub')?.addEventListener('click', () => {
          safePlayEffect('click');
          safeNavigate('section-quests-hub');
          this.renderQuestsHub();
        });

      } else {
        // --- QUEST NO SUPERADA (< 5 aciertos) ---
        safePlayEffect('wrong');

        const wrongAnswers = this.userAnswers.filter(a => !a.isCorrect);

        container.innerHTML = `
          <div class="quest-fail-container">
            <div class="fail-card">
              <div class="fail-icon">⚠️</div>
              <h2 class="fail-title">No se alcanzó la puntuación requerida</h2>
              <p class="fail-lead">
                Obtuviste <b>${correctCount} de ${totalPhases} aciertos</b>. Para recibir el certificado oficial y la insignia dorada necesitas al menos <b>5 aciertos (83%)</b>.
              </p>

              <div class="fail-review-section">
                <h3>🔍 Revisión de Fases para Mejorar:</h3>
                <div class="fail-items-list">
                  ${wrongAnswers.map(wa => `
                    <div class="fail-item">
                      <span class="fail-phase-tag">${wa.phaseTitle}</span>
                      <p><b>Tu respuesta:</b> <span class="text-wrong">${wa.chosenText}</span></p>
                      <p><b>Respuesta correcta:</b> <span class="text-correct">${wa.correctText}</span></p>
                      ${wa.hint ? `<small class="fail-hint-text">💡 <b>Consejo:</b> ${wa.hint}</small>` : ''}
                    </div>
                  `).join('')}
                </div>
              </div>

              <div class="fail-actions">
                <button class="tq-btn tq-btn-primary" id="fail-retry-btn">
                  🔄 Reintentar Quest Ahora
                </button>
                <button class="tq-btn tq-btn-outline" id="fail-review-btn">
                  📚 Repasar el Módulo
                </button>
                <button class="tq-btn tq-btn-ghost" id="fail-hub-btn">
                  Volver al Centro de Quests
                </button>
              </div>
            </div>
          </div>
        `;

        container.querySelector('#fail-retry-btn')?.addEventListener('click', () => {
          safePlayEffect('click');
          this.startQuest(this.currentQuest.id);
        });

        container.querySelector('#fail-review-btn')?.addEventListener('click', () => {
          safePlayEffect('click');
          const topicMap = {
            'quest-1': 'hardware',
            'quest-2': 'ciberseguridad',
            'quest-history': 'historia',
            'quest-code': 'programacion'
          };
          safeNavigate('section-course', { topic: topicMap[this.currentQuest.id] || 'historia' });
        });

        container.querySelector('#fail-hub-btn')?.addEventListener('click', () => {
          safePlayEffect('click');
          safeNavigate('section-quests-hub');
          this.renderQuestsHub();
        });
      }
    }
  }

  // Instanciar en el namespace global
  window.TIQuest.quests = new QuestsManager();

})();
