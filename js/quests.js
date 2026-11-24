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
    // Guardar en localStorage como respaldo permanente
    try {
      localStorage.setItem('tiquest_quest_completed_' + questId, 'true');
    } catch (e) {}
  }

  function isQuestCompleted(questId) {
    try {
      if (window.TIQuest.gamification && typeof window.TIQuest.gamification.getProfile === 'function') {
        const prof = window.TIQuest.gamification.getProfile();
        if (prof && prof.completedQuests && prof.completedQuests.includes(questId)) {
          return true;
        }
      }
      return localStorage.getItem('tiquest_quest_completed_' + questId) === 'true';
    } catch (e) {
      return false;
    }
  }

  function safeShowHint(context) {
    if (window.TIQuest.tutor && typeof window.TIQuest.tutor.showHint === 'function') {
      window.TIQuest.tutor.showHint(context);
    } else {
      alert("🤖 Pista del Tutor IA:\n\n" + context);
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
    }
  };

  class QuestsManager {
    constructor() {
      this.currentQuest = null;
      this.currentPhaseIndex = 0;
      this.selectedVariants = [];
      this.userAnswers = []; // { phaseNum, isCorrect, chosenText, correctText, explanation }
    }

    getCurrentQuest() {
      return this.currentQuest;
    }

    // =========================================================================
    // RENDER: HUB DE SELECCIÓN DE QUESTS
    // =========================================================================
    renderQuestsHub() {
      const container = document.getElementById('section-quests-hub');
      if (!container) return;

      const q1Done = isQuestCompleted('quest-1');
      const q2Done = isQuestCompleted('quest-2');

      container.innerHTML = `
        <div class="quests-hub-container">
          <div class="quests-hub-header">
            <span class="hub-pill">Centro de Desafíos Supremos</span>
            <h1 class="hub-title">Quests de Certificación TI Quest</h1>
            <p class="hub-subtitle">
              Demuestra que dominas la teoría, el diagnóstico práctico y la ciberdefensa.
              Cada Quest consta de <b>6 fases críticas</b>. Necesitas al menos <b>5 aciertos (83%)</b> para graduarte y obtener tu insignia dorada oficial y <b>+500 XP</b>.
            </p>
          </div>

          <div class="quests-cards-grid">
            <!-- Tarjeta Quest 1 -->
            <div class="quest-card ${q1Done ? 'quest-card-done' : ''}" id="hub-card-quest-1">
              <div class="quest-card-top">
                <div class="quest-icon-shield">🏆</div>
                <div class="quest-status-badge">
                  ${q1Done ? '✅ Completada con Éxito' : '⭐ Lista para Iniciar'}
                </div>
              </div>
              <div class="quest-card-body">
                <span class="quest-subtag">Módulo 1: Hardware & SO</span>
                <h3 class="quest-card-title">Maestro del Hardware y los Sistemas Operativos</h3>
                <p class="quest-card-desc">
                  Enfréntate a 6 fases intensivas: identifica sonidos de arranque históricos, reconoce interfaces visuales, soluciona fallos en el laboratorio de diagnóstico y resuelve enigmas de hardware.
                </p>
                <div class="quest-card-reqs">
                  <span>📌 <b>Requisito:</b> Conocimientos de Módulo 1</span>
                  <span>🎖️ <b>Recompensa:</b> 500 XP + Insignia 'Maestro del Hardware'</span>
                </div>
              </div>
              <div class="quest-card-footer">
                <button class="tq-btn tq-btn-primary quest-start-btn" data-quest="quest-1">
                  ${q1Done ? '🔄 Repetir Quest 1' : '⚔️ Iniciar Quest 1'}
                </button>
              </div>
            </div>

            <!-- Tarjeta Quest 2 -->
            <div class="quest-card ${q2Done ? 'quest-card-done' : ''}" id="hub-card-quest-2">
              <div class="quest-card-top">
                <div class="quest-icon-shield">🛡️</div>
                <div class="quest-status-badge">
                  ${q2Done ? '✅ Completada con Éxito' : '⭐ Lista para Iniciar'}
                </div>
              </div>
              <div class="quest-card-body">
                <span class="quest-subtag">Módulo 2: Redes & Seguridad</span>
                <h3 class="quest-card-title">Guardián de las Redes y la Ciberseguridad</h3>
                <p class="quest-card-desc">
                  Pon a prueba tu instinto de defensa: reconoce señales acústicas de data centers, analiza correos fraudulentos en tiempo real, identifica dispositivos de red y frena ciberataques.
                </p>
                <div class="quest-card-reqs">
                  <span>📌 <b>Requisito:</b> Conocimientos de Módulo 2</span>
                  <span>🎖️ <b>Recompensa:</b> 500 XP + Insignia 'Guardián Digital'</span>
                </div>
              </div>
              <div class="quest-card-footer">
                <button class="tq-btn tq-btn-primary quest-start-btn" data-quest="quest-2">
                  ${q2Done ? '🔄 Repetir Quest 2' : '⚔️ Iniciar Quest 2'}
                </button>
              </div>
            </div>
          </div>
        </div>
      `;

      // Eventos para iniciar quest
      container.querySelectorAll('.quest-start-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const qId = btn.getAttribute('data-quest');
          safePlayEffect('click');
          this.startQuest(qId);
        });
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
      safeNavigate('quest-play');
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
          if (confirm('¿Deseas salir de la Quest? Tu progreso actual no se guardará.')) {
            safePlayEffect('click');
            safeNavigate('quests-hub');
            this.renderQuestsHub();
          }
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
          safeShowHint(`Pista para ${currentPhase.title}:\n\n${hintText}`);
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
        // --- QUEST APROBADA (5 o 6 aciertos) ---
        safePlayEffect('quest-complete');
        safeAddXP(this.currentQuest.xpReward, `Superó la ${this.currentQuest.title}`);
        safeAwardBadge(this.currentQuest.badgeId);
        safeMarkQuestCompleted(this.currentQuest.id);

        container.innerHTML = `
          <div class="quest-result-container">
            <canvas id="confetti-canvas" class="confetti-canvas"></canvas>
            
            <div class="certificate-modal">
              <div class="cert-gold-border">
                <div class="cert-inner">
                  <div class="cert-header">
                    <span class="cert-seal">🏅</span>
                    <h2 class="cert-main-title">Certificado de Excelencia Técnica</h2>
                    <span class="cert-sub">TI Quest Educational Academy</span>
                  </div>

                  <div class="cert-body">
                    <p class="cert-intro">Se certifica formalmente que el estudiante ha superado con éxito las 6 fases de evaluación de:</p>
                    <h3 class="cert-quest-name">${this.currentQuest.title}</h3>
                    <p class="cert-score-line">
                      Calificación Final: <b>${correctCount} / ${totalPhases} Acertadas</b> (${Math.round((correctCount/totalPhases)*100)}%)
                    </p>
                    <div class="cert-reward-pills">
                      <span class="pill-xp">⚡ +${this.currentQuest.xpReward} XP Obtenidos</span>
                      <span class="pill-badge">🎖️ Insignia Otorgada: ${this.currentQuest.badgeId}</span>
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
          safeNavigate('ranked');
        });

        container.querySelector('#cert-goto-hub')?.addEventListener('click', () => {
          safePlayEffect('click');
          safeNavigate('quests-hub');
          this.renderQuestsHub();
        });

      } else {
        // --- QUEST NO SUPERADA (< 5 aciertos) ---
        safePlayEffect('error');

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
          if (this.currentQuest.id === 'quest-1') {
            safeNavigate('module1');
          } else {
            safeNavigate('module2');
          }
        });

        container.querySelector('#fail-hub-btn')?.addEventListener('click', () => {
          safePlayEffect('click');
          safeNavigate('quests-hub');
          this.renderQuestsHub();
        });
      }
    }
  }

  // Instanciar en el namespace global
  window.TIQuest.quests = new QuestsManager();

})();
