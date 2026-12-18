/**
 * TI QUEST - Constructor Arquitectónico HD del Campus FIE (Estilo Fortnite/GTA Ligero en Babylon.js PBR)
 * - Exterior estilizado: calzada con paso peatonal, jardineras con bordillos, faroles curvos con aro LED,
 *   árboles multicapa redondeados, monumento FIE escalonado y fachada de ladrillo con pórtico crema y torre de cristal.
 * - Interior detallado sin recargar FPS (freezeWorldMatrix en arquitectura): zócalos, paneles LED de techo,
 *   sillas ergonómicas giratorias, mesas biseladas, macetas y modelos HD interactivos en las 6 aulas.
 * - PB-02 Hardware: PC Gaming ATX con cristal panorámico, etiquetas 3D flotantes por componente,
 *   despiece (Vista Explosiva), flujo energía/datos y pruebas de falla POST.
 */

(function () {
  'use strict';

  window.TIQuest = window.TIQuest || {};

  const CLASSROOMS_META = [
    {
      id: 'historia',
      code: 'PB-01',
      floor: 0,
      floorLabel: 'Planta Baja',
      name: 'Aula Museo · Historia de la Computación',
      shortName: 'PB-01 Historia',
      icon: '⏳',
      accent: '#E11D48',
      doorPos: [-20.0, 0, -2.6],
      roomCenter: [-20.1, 0, -9.2],
      teleportPos: [-20.0, 0, -5.0],
      teleportYaw: 0,
      topicId: 'historia',
      labId: null,
      extraSection: 'section-arcade',
      extraLabel: '🕹️ Jugar Viajero del Tiempo TI',
      propTitle: 'Ábaco Clásico, ENIAC (1945) con Diales VU & Tubos de Vacío y CPU 1971',
      propSummary: 'Compara el cálculo mecánico con los 17,468 tubos de vacío de la ENIAC (con voltímetros analógicos y cables patch) y los primeros microprocesadores en silicio.',
      pcTitle: 'Terminal Histórica · Archivo de Generaciones',
      pcSummary: 'Consulta las 4 generaciones de computadoras, ejecuta cálculos históricos en vivo o pon a prueba tu dominio histórico.',
      components: [
        { id: 'abaco', icon: '🧮', label: 'Ábaco Mecánico', role: 'Cálculo posicional manual mediante cuentas deslizables en varillas.', spec: '~2400 a.C. · Unidades, decenas y centenas' },
        { id: 'eniac', icon: '💡', label: 'ENIAC (Tubos + VU)', role: 'Conmutación electrónica mediante filamentos incandescentes y medición analógica.', spec: '1945 · 17,468 válvulas · 5,000 sumas/s · 150 kW' },
        { id: 'chip1971', icon: '🔲', label: 'Microprocesador 4004', role: 'Miles de transistores integrados en una oblea de silicio con pines dorados.', spec: '1971 · 2,300 transistores · 740 kHz' },
        { id: 'mural', icon: '🖼️', label: 'Mural Cronológico HD', role: 'Línea de tiempo evolutiva desde la mecánica hasta el silicio moderno.', spec: '4 Generaciones de la Computación' }
      ],
      simActions: [
        { id: 'hist-calc', label: '⚡ Ejecutar Suma 3 + 5 en Vivo', primary: true },
        { id: 'hist-mode-abaco', label: '🧮 Reiniciar Cuentas Ábaco' }
      ],
      quiz: {
        q: '¿Qué componente electrónico permitió a la ENIAC (1945) superar por miles de veces la velocidad de los relés electromecánicos?',
        options: [
          { text: 'Los tubos de vacío, que conmutaban señales eléctricas sin piezas mecánicas móviles.', ok: true },
          { text: 'Los procesadores multinúcleo ARM de 5 nanómetros enfriados por nitrógeno.', ok: false },
          { text: 'Las tarjetas gráficas PCIe con memoria GDDR6.', ok: false }
        ]
      }
    },
    {
      id: 'hardware',
      code: 'PB-02',
      floor: 0,
      floorLabel: 'Planta Baja',
      name: 'Laboratorio HD · Arquitectura y Hardware',
      shortName: 'PB-02 Hardware',
      icon: '🖥️',
      accent: '#0D9488',
      doorPos: [-6.8, 0, -2.6],
      roomCenter: [-6.8, 0, -9.2],
      teleportPos: [-6.8, 0, -5.0],
      teleportYaw: 0,
      topicId: 'hardware',
      labId: 'lab-hardware',
      labLabel: '🔧 Abrir Taller de Ensamblaje 3D (220 modelos)',
      propTitle: 'Estación Showcase PC Gaming ATX HD + Etiquetas y Despiece 3D',
      propSummary: 'Haz clic en cualquier pieza dentro de la PC abierta (Placa Base, CPU con 4 heatpipes, 4x RAM DDR5, GPU RTX Triple-Fan, SSD M.2 NVMe y Fuente 80+ Gold) o usa Vista Explosiva para separar todo con etiquetas.',
      pcTitle: 'Monitor Curvo de Diagnóstico POST y Sensores',
      pcSummary: 'Supervisa el arranque BIOS POST, el flujo de datos NVMe → RAM → CPU → GPU y simula fallos reales de hardware.',
      components: [
        { id: 'mb', icon: '🟩', label: 'Placa Base ATX', role: 'Conecta e interconecta todos los componentes mediante buses, VRM y chipset.', spec: 'ATX · Zócalo LGA/AM5 · PCIe x16 · 4x DIMM' },
        { id: 'cpu', icon: '🧠', label: 'CPU + Cooler Cobre', role: 'Ejecuta instrucciones y cálculos; sus 4 heatpipes transfieren calor al disipador.', spec: 'Multinúcleo · IHS Niquelado · Fan RGB PWM' },
        { id: 'ram', icon: '⚡', label: 'RAM DDR5 (4x Módulos)', role: 'Memoria volátil ultrarrápida donde viven el SO y programas activos.', spec: '4x16 GB DDR5-6000 · RGB Sync' },
        { id: 'gpu', icon: '🎮', label: 'GPU RTX Triple-Fan', role: 'Procesa gráficos 3D e IA en paralelo con miles de núcleos y VRAM.', spec: 'PCIe 5.0 x16 · 3 Ventiladores · 12VHPWR' },
        { id: 'nvme', icon: '💾', label: 'SSD M.2 NVMe', role: 'Almacenamiento no volátil de alta velocidad conectado directo al bus PCIe.', spec: 'M.2 2280 · Hasta 7,400 MB/s' },
        { id: 'psu', icon: '🔌', label: 'Fuente 750W 80+ Gold', role: 'Convierte AC en corriente DC regulada (12V, 5V, 3.3V) hacia Placa y GPU.', spec: 'Full Modular · 24-pin ATX + 12VHPWR' },
        { id: 'glass', icon: '🪟', label: 'Cristal Templado y Fans', role: 'Protege los componentes y canaliza el flujo de aire frío frontal-trasero.', spec: 'Flujo positivo · 4 Ventiladores ARGB' }
      ],
      simActions: [
        { id: 'hw-explode', label: '🔍 Vista Explosiva (Despiece 3D)', primary: true },
        { id: 'hw-power', label: '⚡ Encender / Flujo Energía y Datos' },
        { id: 'hw-fault-ram', label: '⚠️ Probar Falla: Quitar RAM (POST)' }
      ],
      quiz: {
        q: 'Al ensamblar una PC desde cero, ¿qué ocurre si intentas instalar un procesador AMD Ryzen AM5 en una placa base con socket Intel LGA1700?',
        options: [
          { text: 'Son físicamente y eléctricamente incompatibles; cada arquitectura exige su socket y chipset correspondiente.', ok: true },
          { text: 'Funciona igual si se gira el procesador 90 grados y se aplica más pasta térmica.', ok: false },
          { text: 'Se adapta automáticamente mediante el cable SATA de la fuente.', ok: false }
        ]
      }
    },
    {
      id: 'sistemas-operativos',
      code: 'PB-03',
      floor: 0,
      floorLabel: 'Planta Baja',
      name: 'Laboratorio · Sistemas Operativos y Kernel',
      shortName: 'PB-03 Sist. Operativos',
      icon: '💻',
      accent: '#7C3AED',
      doorPos: [-17.4, 0, 2.6],
      roomCenter: [-17.4, 0, 6.8],
      teleportPos: [-17.4, 0, 4.6],
      teleportYaw: Math.PI,
      topicId: 'sistemas-operativos',
      labId: null,
      extraSection: 'section-gallery',
      extraLabel: '🏛️ Visitar Museo Interactivo de SO',
      propTitle: 'Reactor Planificador del Kernel & Estaciones Dual-Boot HD',
      propSummary: 'Observa en vivo cómo el Kernel asigna turnos de CPU a cada proceso (Listo → Ejecución → Bloqueado) en el reactor cilíndrico 3D y administra bloques de RAM.',
      pcTitle: 'Estaciones Dual-Boot GNU/Linux & Windows 11',
      pcSummary: 'Lanza procesos nuevos, simula esperas de disco E/S o libera carga para ver reaccionar al planificador en tiempo real.',
      components: [
        { id: 'scheduler', icon: '⚙️', label: 'Reactor Planificador Kernel', role: 'Asigna micro-turnos (Round Robin) entre núcleos de CPU y procesos activos.', spec: 'Estados: Listo / Ejecución / Bloqueado' },
        { id: 'linuxpc', icon: '🐧', label: 'Estación GNU/Linux Bash', role: 'Terminal htop con árbol de procesos, PIDs, permisos root y consumo real.', spec: 'Kernel Linux · Shell Bash' },
        { id: 'winpc', icon: '🪟', label: 'Estación Windows TaskMgr', role: 'Administrador gráfico de procesos, servicios e hilos en tiempo real.', spec: 'Kernel NT · Interfaz Gráfica' }
      ],
      simActions: [
        { id: 'so-spawn', label: '➕ Lanzar Nuevo Proceso (+Carga)', primary: true },
        { id: 'so-io', label: '⏳ Simular Espera de Disco (Bloqueo)' },
        { id: 'so-clear', label: '🧹 Liberar Procesos' }
      ],
      quiz: {
        q: '¿Cuál es la función principal del Kernel (núcleo) dentro de un Sistema Operativo moderno?',
        options: [
          { text: 'Actuar como puente seguro entre el software y el hardware, administrando CPU, memoria RAM y dispositivos E/S.', ok: true },
          { text: 'Servir únicamente como protector de pantalla decorativo cuando el monitor se apaga.', ok: false },
          { text: 'Aumentar físicamente los gigabytes soldados en los módulos DDR5.', ok: false }
        ]
      }
    },
    {
      id: 'redes',
      code: 'PA-01',
      floor: 1,
      floorLabel: 'Planta Alta',
      name: 'Aula Cisco & Cableado · Redes e Internet',
      shortName: 'PA-01 Redes',
      icon: '🌐',
      accent: '#2563EB',
      doorPos: [-20.0, 4.5, -2.6],
      roomCenter: [-20.1, 4.5, -9.2],
      teleportPos: [-20.0, 4.5, -5.0],
      teleportYaw: 0,
      topicId: 'redes',
      labId: 'lab-rj45',
      labLabel: '🔌 Abrir Taller 3D de Ponchado RJ45',
      secondLabId: 'lab-cisco',
      secondLabLabel: '🌐 Cómo Funciona una Red',
      propTitle: 'Racks 42U con Fibra, Switch Luminoso, Router Wi-Fi y Tester RJ45',
      propSummary: 'Sigue el viaje de un paquete de datos desde la PC de mesa al Router Wi-Fi, cruza la fibra óptica hasta los Racks Switch Core y verifica los 8 hilos T568B en el Tester LED.',
      pcTitle: 'Consola de Enrutamiento IPv4 y Diagnóstico Ping',
      pcSummary: 'Envía paquetes animados por el cableado real del aula y prueba continuidad pin a pin en el conector transparente RJ45.',
      components: [
        { id: 'rack', icon: '🗄️', label: 'Racks 42U + Switch 24P', role: 'Conmuta tramas Ethernet dentro de la red local LAN usando direcciones MAC.', spec: '24 puertos GbE + Uplink Fibra Óptica' },
        { id: 'router', icon: '📡', label: 'Router WAN (4 Antenas)', role: 'Enruta paquetes entre tu red local e Internet eligiendo el mejor camino IP.', spec: 'Gateway · NAT · Wi-Fi Dual-Band' },
        { id: 'rj45', icon: '🔌', label: 'Cable UTP T568B + Tester 8 LED', role: 'Los 8 hilos trenzados evitan interferencia y transmiten datos sin pérdida.', spec: 'Norma T568B · Pines 1 al 8 verificados' }
      ],
      simActions: [
        { id: 'net-packet', label: '📡 Enviar Paquete PC → Switch → Router', primary: true },
        { id: 'net-tester', label: '🧪 Probar 8 Pines RJ45 (Tester LED)' }
      ],
      quiz: {
        q: 'En un cable de red directo (straight-through) bajo norma T568B para conectar una PC a un Switch, ¿cómo deben crimparse ambos extremos?',
        options: [
          { text: 'Ambos extremos con el mismo orden de colores T568B (pines 1 al 8 idénticos y verificados con tester).', ok: true },
          { text: 'Solo se conectan 2 hilos cualesquiera y los otros 6 se cortan antes del conector RJ45.', ok: false },
          { text: 'En orden aleatorio, porque el plástico RJ45 reordena los colores por wifi.', ok: false }
        ]
      }
    },
    {
      id: 'programacion',
      code: 'PA-02',
      floor: 1,
      floorLabel: 'Planta Alta',
      name: 'Laboratorio · Programación y Algoritmos',
      shortName: 'PA-02 Programación',
      icon: '🧩',
      accent: '#16A34A',
      doorPos: [-6.8, 4.5, -2.6],
      roomCenter: [-6.8, 4.5, -9.2],
      teleportPos: [-6.8, 4.5, -5.0],
      teleportYaw: 0,
      topicId: 'programacion',
      labId: 'lab-bugs',
      labLabel: '🐞 Abrir Laboratorio Caza de Bugs',
      secondLabId: 'lab-code',
      secondLabLabel: '🐍 Abrir Equivalencias PSeInt ↔ Python',
      propTitle: 'Proyector Holográfico 3D de Diagrama de Flujo e IDE Curvo',
      propSummary: 'Observa el recorrido físico de un algoritmo paso a paso por el Óvalo de Inicio, la Entrada de datos, el Rombo condicional (x > 10?) y sus ramas Verdadera o Falsa.',
      pcTitle: 'Estación IDE PSeInt / Python con Traza en Vivo',
      pcSummary: 'Ejecuta el algoritmo con distintos valores de entrada y verifica qué rama lógica ilumina el proyector 3D.',
      components: [
        { id: 'flow', icon: '🔷', label: 'Diagrama 3D (Inicio → Rombo → Fin)', role: 'El Rombo evalúa una condición lógica y decide entre rama Verdadera o Falsa.', spec: 'Condicional Si / Sino' },
        { id: 'ide', icon: '💻', label: 'Pantallas Dual IDE (PSeInt/Python)', role: 'Muestran la traducción exacta del diagrama a código estructurado y su consola.', spec: 'if x > 10: / FinSi' }
      ],
      simActions: [
        { id: 'prog-true', label: '▶️ Ejecutar con x = 15 (Rama SÍ)', primary: true },
        { id: 'prog-false', label: '🔁 Ejecutar con x = 4 (Rama NO)' }
      ],
      quiz: {
        q: '¿Qué símbolo estándar representa una decisión o condición lógica (Verdadero / Falso) en un diagrama de flujo?',
        options: [
          { text: 'Un rombo del cual salen ramas según se cumpla o no la condición evaluada.', ok: true },
          { text: 'Un cable coaxial conectado al ventilador de la fuente.', ok: false },
          { text: 'Un círculo sin entradas ni salidas que borra el disco duro.', ok: false }
        ]
      }
    },
    {
      id: 'ciberseguridad',
      code: 'PA-03',
      floor: 1,
      floorLabel: 'Planta Alta',
      name: 'Centro SOC · Ciberseguridad y Fortaleza Digital',
      shortName: 'PA-03 Ciberseguridad',
      icon: '🛡️',
      accent: '#D97706',
      doorPos: [-17.4, 4.5, 2.6],
      roomCenter: [-17.4, 4.5, 6.8],
      teleportPos: [-17.4, 4.5, 4.6],
      teleportYaw: Math.PI,
      topicId: 'ciberseguridad',
      labId: 'lab-security',
      labLabel: '🔐 Abrir Laboratorio Fortaleza Digital',
      propTitle: 'Puente de Mando SOC Triple Monitor, Arco Firewall Hexagonal y Bóveda AES-256',
      propSummary: 'Activa o desactiva el escudo del Arco Firewall y lanza tráfico real: observa cómo el firewall deja pasar tráfico seguro HTTPS (verde) y bloquea ataques de fuerza bruta (rojo).',
      pcTitle: 'Consola SIEM de Monitoreo y Reglas de Firewall',
      pcSummary: 'Verifica alertas en tiempo real, activa MFA y comprueba la protección de la bóveda criptográfica.',
      components: [
        { id: 'soc', icon: '📺', label: 'Consola SOC Triple Monitor', role: 'Panel SIEM que correlaciona intentos de acceso, puertos y alertas en tiempo real.', spec: 'SOC 24/7 · Telemetría en vivo' },
        { id: 'firewall', icon: '🛡️', label: 'Arco Firewall Láser', role: 'Filtra paquetes entrantes según reglas de seguridad y puertos autorizados.', spec: 'Permitir 443 HTTPS · Bloquear intrusos' },
        { id: 'vault', icon: '🔐', label: 'Bóveda Criptográfica AES-256', role: 'Resguarda credenciales cifradas con autenticación multifactor (MFA).', spec: 'AES-256 + MFA Activo' }
      ],
      simActions: [
        { id: 'sec-attack', label: '🚨 Simular Tráfico vs Ataque', primary: true },
        { id: 'sec-toggle-fw', label: '🛡️ Alternar Escudo Firewall ON/OFF' }
      ],
      quiz: {
        q: '¿Qué combinación ofrece la defensa más sólida frente al robo de contraseñas y ataques de diccionario?',
        options: [
          { text: 'Frases de paso largas y únicas por servicio junto con Autenticación Multifactor (MFA).', ok: true },
          { text: 'Usar "123456" o tu fecha de nacimiento en todas tus cuentas para no olvidarla.', ok: false },
          { text: 'Compartir tu clave por correo cuando un mensaje urgente con enlace sospechoso lo pida.', ok: false }
        ]
      }
    }
  ];

  // =========================================================================
  // GENERADORES DE TEXTURAS HD PROCEDURALES (DynamicTexture + PBR)
  // =========================================================================
  function createBrickTexture(BABYLON, scene) {
    const tex = new BABYLON.DynamicTexture('brickTexHD', { width: 512, height: 512 }, scene, true);
    const ctx = tex.getContext();
    ctx.fillStyle = '#5B2418';
    ctx.fillRect(0, 0, 512, 512);
    const rows = 12;
    const cols = 6;
    const bh = 512 / rows;
    const bw = 512 / cols;
    const tones = ['#A2402A', '#B54A31', '#8E3521', '#BD5338', '#963A25', '#7F2E1C'];
    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (bw * 0.5);
      for (let col = -1; col <= cols; col++) {
        ctx.fillStyle = tones[(r * 3 + col + 7) % tones.length];
        ctx.fillRect(col * bw + offset + 3, r * bh + 3, bw - 6, bh - 6);
        ctx.fillStyle = 'rgba(255,230,205,0.14)';
        ctx.fillRect(col * bw + offset + 3, r * bh + 3, bw - 6, 4);
        ctx.fillStyle = 'rgba(25,8,4,0.22)';
        ctx.fillRect(col * bw + offset + 3, (r + 1) * bh - 6, bw - 6, 3);
      }
    }
    tex.update();
    tex.wrapU = BABYLON.Texture.WRAP_ADDRESSMODE;
    tex.wrapV = BABYLON.Texture.WRAP_ADDRESSMODE;
    tex.uScale = 5;
    tex.vScale = 2.5;
    return tex;
  }

  function createTileFloorTexture(BABYLON, scene, name, bgHex, lineHex, repeatU = 12, repeatV = 12) {
    const tex = new BABYLON.DynamicTexture(name, { width: 256, height: 256 }, scene, true);
    const ctx = tex.getContext();
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = lineHex;
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, 252, 252);
    ctx.fillStyle = 'rgba(255,255,255,0.11)';
    ctx.fillRect(10, 10, 108, 108);
    ctx.fillStyle = 'rgba(15,23,42,0.04)';
    ctx.fillRect(136, 136, 108, 108);
    tex.update();
    tex.wrapU = BABYLON.Texture.WRAP_ADDRESSMODE;
    tex.wrapV = BABYLON.Texture.WRAP_ADDRESSMODE;
    tex.uScale = repeatU;
    tex.vScale = repeatV;
    return tex;
  }

  function createPlazaCobbleTexture(BABYLON, scene) {
    const tex = new BABYLON.DynamicTexture('plazaCobbleHD', { width: 512, height: 512 }, scene, true);
    const ctx = tex.getContext();
    ctx.fillStyle = '#7E8E9E';
    ctx.fillRect(0, 0, 512, 512);
    const size = 64;
    const cols = ['#8E9EAE', '#98A8B8', '#8393A3', '#A1B0BF'];
    for (let y = 0; y < 512; y += size) {
      for (let x = 0; x < 512; x += size) {
        const shift = ((y / size) % 2) * 32;
        ctx.fillStyle = cols[((x + y) / size) % cols.length | 0];
        ctx.fillRect((x + shift) % 512 + 3, y + 3, size - 6, size - 6);
        ctx.fillStyle = 'rgba(255,255,255,0.12)';
        ctx.fillRect((x + shift) % 512 + 3, y + 3, size - 6, 4);
      }
    }
    tex.update();
    tex.wrapU = BABYLON.Texture.WRAP_ADDRESSMODE;
    tex.wrapV = BABYLON.Texture.WRAP_ADDRESSMODE;
    tex.uScale = 14;
    tex.vScale = 8;
    return tex;
  }

  function createMotherboardTexture(BABYLON, scene) {
    const tex = new BABYLON.DynamicTexture('mbPcbTexHD', { width: 512, height: 512 }, scene, true);
    const ctx = tex.getContext();
    ctx.fillStyle = '#071412';
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = 'rgba(45, 212, 191, 0.45)';
    ctx.lineWidth = 2.2;
    for (let i = 20; i < 495; i += 14) {
      ctx.beginPath();
      ctx.moveTo(16, i);
      ctx.lineTo(180, i);
      ctx.lineTo(240, i + 18);
      ctx.lineTo(492, i + 18);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)';
    ctx.lineWidth = 3;
    for (let j = 74; j <= 425; j += 68) {
      ctx.strokeRect(j, 36, 44, 122);
    }
    ctx.fillStyle = '#99F6E4';
    ctx.font = '900 26px Segoe UI, sans-serif';
    ctx.fillText('TI-PRO Z790 AORUS HD', 24, 482);
    ctx.fillStyle = '#FDE047';
    ctx.font = 'bold 17px monospace';
    ctx.fillText('PCIe 5.0 · DDR5', 320, 482);
    tex.update();
    return tex;
  }

  function paintSignCanvas(ctx, w, h, opts) {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = opts.bg || '#F8FAFC';
    ctx.fillRect(0, 0, w, h);

    if (opts.border) {
      ctx.strokeStyle = opts.border;
      ctx.lineWidth = opts.borderWidth || 12;
      ctx.strokeRect(6, 6, w - 12, h - 12);
    }
    if (opts.accentBar) {
      ctx.fillStyle = opts.accentBar;
      ctx.fillRect(0, 0, Math.round(w * 0.03), h);
    }
    if (opts.crest) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(w * 0.085, h * 0.5, h * 0.24, 0, Math.PI * 2);
      ctx.fillStyle = '#92400E';
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#F59E0B';
      ctx.stroke();
      ctx.fillStyle = '#FEF3C7';
      ctx.font = `900 ${Math.round(h * 0.14)}px "Segoe UI", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('FIE', w * 0.085, h * 0.5);
      ctx.restore();

      ctx.fillStyle = '#1E3A8A';
      ctx.font = `italic 900 ${Math.round(h * 0.26)}px "Segoe UI", sans-serif`;
      ctx.textAlign = 'right';
      ctx.fillText('FIE', w - 34, h * 0.5 + 16);
    }

    ctx.textAlign = opts.align || 'center';
    const tx = opts.align === 'left' ? 42 : w * 0.5;
    if (opts.eyebrow) {
      ctx.fillStyle = opts.eyebrowColor || '#475569';
      ctx.font = `800 ${opts.eyebrowSize || 26}px "Segoe UI", sans-serif`;
      ctx.fillText(opts.eyebrow, tx, opts.eyebrowY || h * 0.22);
    }
    ctx.fillStyle = opts.color || '#0F172A';
    ctx.font = `900 ${opts.fontSize || 46}px "Segoe UI", sans-serif`;
    ctx.fillText(opts.title || '', tx, opts.titleY || (opts.subtitle ? h * 0.52 : h * 0.58));
    if (opts.subtitle) {
      ctx.fillStyle = opts.subColor || '#334155';
      ctx.font = `700 ${opts.subSize || 28}px "Segoe UI", sans-serif`;
      ctx.fillText(opts.subtitle, tx, opts.subY || h * 0.79);
    }
  }

  function createSignTexture(BABYLON, scene, name, opts) {
    const w = opts.width || 1024;
    const h = opts.height || 320;
    const tex = new BABYLON.DynamicTexture(name, { width: w, height: h }, scene, true);
    paintSignCanvas(tex.getContext(), w, h, opts);
    tex.update();
    return tex;
  }

  function createScreenDynamicTex(BABYLON, scene, name, w = 512, h = 320) {
    return new BABYLON.DynamicTexture(name, { width: w, height: h }, scene, true);
  }

  function makeTagBillboard(BABYLON, scene, text, accentHex, pos, parent) {
    const tex = new BABYLON.DynamicTexture(`tagTex_${Math.random().toString(36).slice(2, 6)}`, { width: 256, height: 64 }, scene, true);
    const ctx = tex.getContext();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.beginPath();
    ctx.roundRect(6, 6, 244, 52, 16);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = accentHex;
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 22px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 128, 32);
    tex.update();

    const mat = new BABYLON.StandardMaterial(`tagMat_${Math.random().toString(36).slice(2, 6)}`, scene);
    mat.diffuseTexture = tex;
    mat.emissiveTexture = tex;
    mat.opacityTexture = tex;
    mat.useAlphaFromDiffuseTexture = true;
    mat.disableLighting = true;
    mat.backFaceCulling = false;

    const p = BABYLON.MeshBuilder.CreatePlane(`tagP_${Math.random().toString(36).slice(2, 6)}`, { width: 0.42, height: 0.11 }, scene);
    p.material = mat;
    p.position.set(pos[0], pos[1], pos[2]);
    p.billboardMode = BABYLON.Mesh.BILLBOARDMODE_ALL;
    p.isPickable = false;
    p.parent = parent;
    return p;
  }

  // =========================================================================
  // CONSTRUCTOR COMPLETO DEL MUNDO CAMPUS FIE HD (FORTNITE/GTA STYLIZED)
  // =========================================================================
  function buildCampusFIEWorld(BABYLON, scene, engineCtx, quality = 'high') {
    const worldRoot = new BABYLON.TransformNode('campusFIEWorld', scene);
    const colliders = [];
    const doors = [];
    const stations = [];
    const animatables = [];
    const nightLights = [];
    const inspectables = [];
    const simControllers = {};
    const staticMeshes = [];

    const { shadowGenerator, glowLayer } = engineCtx || {};
    const castShadow = quality !== 'low' && Boolean(shadowGenerator);

    function makePBR(name, opts) {
      const m = new BABYLON.PBRMaterial(name, scene);
      m.albedoColor = opts.color ? BABYLON.Color3.FromHexString(opts.color) : new BABYLON.Color3(1, 1, 1);
      m.metallic = opts.metallic ?? 0.06;
      m.roughness = opts.roughness ?? 0.65;
      if (opts.tex) m.albedoTexture = opts.tex;
      if (opts.emissive) {
        m.emissiveColor = BABYLON.Color3.FromHexString(opts.emissive);
        if (opts.emissiveInt !== undefined) m.emissiveIntensity = opts.emissiveInt;
      }
      if (opts.alpha !== undefined && opts.alpha < 1) {
        m.alpha = opts.alpha;
        m.transparencyMode = BABYLON.PBRMaterial.PBRMATERIAL_ALPHABLEND;
      }
      if (opts.doubleSided) m.backFaceCulling = false;
      return m;
    }

    function makeSignMat(name, tex, emissiveStrength = 0.14) {
      const m = new BABYLON.StandardMaterial(name, scene);
      m.diffuseTexture = tex;
      m.emissiveTexture = tex;
      m.emissiveColor = new BABYLON.Color3(emissiveStrength, emissiveStrength, emissiveStrength);
      m.specularColor = new BABYLON.Color3(0.08, 0.08, 0.08);
      m.backFaceCulling = false;
      return m;
    }

    const brickTex = createBrickTexture(BABYLON, scene);
    const corridorFloorTex = createTileFloorTexture(BABYLON, scene, 'corridorFloorTex', '#EDE7D6', '#CEC3A8', 16, 7);
    const roomFloorTex = createTileFloorTexture(BABYLON, scene, 'roomFloorTex', '#E1E9F2', '#BAC7D6', 8, 8);
    const plazaTex = createPlazaCobbleTexture(BABYLON, scene);
    const mbPcbTex = createMotherboardTexture(BABYLON, scene);

    const createRobloxStudTex = (name, baseHex, studHex, uScale, vScale) => {
      const tex = new BABYLON.DynamicTexture(name, { width: 128, height: 128 }, scene, true);
      const ctx = tex.getContext();
      ctx.fillStyle = baseHex;
      ctx.fillRect(0, 0, 128, 128);
      ctx.strokeStyle = 'rgba(0,0,0,0.12)';
      ctx.lineWidth = 3;
      ctx.strokeRect(2, 2, 124, 124);
      ctx.fillStyle = studHex;
      ctx.fillRect(38, 38, 52, 52);
      ctx.strokeStyle = 'rgba(255,255,255,0.18)';
      ctx.lineWidth = 2;
      ctx.strokeRect(38, 38, 52, 52);
      tex.update();
      tex.wrapU = BABYLON.Texture.WRAP_ADDRESSMODE;
      tex.wrapV = BABYLON.Texture.WRAP_ADDRESSMODE;
      tex.uScale = uScale;
      tex.vScale = vScale;
      return tex;
    };
    const grassStudTex = createRobloxStudTex('grassStudTex', '#45A829', '#3D9624', 72, 62);
    const grassLushStudTex = createRobloxStudTex('grassLushStudTex', '#58C434', '#4EB22D', 10, 6);

    const mats = {
      brick: makePBR('matBrick', { tex: brickTex, metallic: 0.02, roughness: 0.86 }),
      cream: makePBR('matCream', { color: '#F2ECD9', metallic: 0.03, roughness: 0.72 }),
      creamWallInt: makePBR('matCreamInt', { color: '#F9F6EE', metallic: 0.02, roughness: 0.76 }),
      trimDark: makePBR('matTrimDark', { color: '#334155', metallic: 0.28, roughness: 0.48 }),
      darkFrame: makePBR('matDarkFrame', { color: '#1E293B', metallic: 0.5, roughness: 0.38 }),
      anodizedBlack: makePBR('matAnodized', { color: '#0F172A', metallic: 0.78, roughness: 0.25 }),
      roofDark: makePBR('matRoofDark', { color: '#263238', metallic: 0.2, roughness: 0.6 }),
      glass: makePBR('matGlass', { color: '#7DD3FC', metallic: 0.18, roughness: 0.06, alpha: 0.34 }),
      glassCurtain: makePBR('matGlassCurtain', { color: '#93C5FD', metallic: 0.26, roughness: 0.05, alpha: 0.4 }),
      temperedGlass: makePBR('matTempered', { color: '#38BDF8', metallic: 0.22, roughness: 0.04, alpha: 0.26 }),
      louver: makePBR('matLouver', { color: '#CBD5E1', metallic: 0.86, roughness: 0.22 }),
      steel: makePBR('matSteel', { color: '#64748B', metallic: 0.82, roughness: 0.26 }),
      chrome: makePBR('matChrome', { color: '#E2E8F0', metallic: 0.95, roughness: 0.14 }),
      copper: makePBR('matCopper', { color: '#D97706', metallic: 0.92, roughness: 0.2 }),
      gold: makePBR('matGold', { color: '#FACC15', metallic: 0.96, roughness: 0.18 }),
      mbPcb: makePBR('matMbPcb', { tex: mbPcbTex, metallic: 0.22, roughness: 0.42 }),
      grass: makePBR('matGrass', { tex: grassStudTex, metallic: 0.0, roughness: 0.88 }),
      grassLush: makePBR('matGrassLush', { tex: grassLushStudTex, metallic: 0.0, roughness: 0.85 }),
      plaza: makePBR('matPlaza', { tex: plazaTex, metallic: 0.04, roughness: 0.76 }),
      asphalt: makePBR('matAsphalt', { color: '#3B4252', metallic: 0.04, roughness: 0.88 }),
      corridorFloor: makePBR('matCorridor', { tex: corridorFloorTex, metallic: 0.1, roughness: 0.44 }),
      roomFloor: makePBR('matRoomFloor', { tex: roomFloorTex, metallic: 0.12, roughness: 0.42 }),
      wood: makePBR('matWood', { color: '#8B5A2B', metallic: 0.06, roughness: 0.62 }),
      woodLight: makePBR('matWoodLight', { color: '#D2A878', metallic: 0.05, roughness: 0.58 }),
      chairCloth: makePBR('matChairCloth', { color: '#1E3A8A', metallic: 0.05, roughness: 0.72 }),
      stoneMonument: makePBR('matStone', { color: '#6E7B87', metallic: 0.06, roughness: 0.76 }),
      trunk: makePBR('matTrunk', { color: '#6B4423', metallic: 0.0, roughness: 0.9 }),
      foliage: makePBR('matFoliage', { color: '#288C34', metallic: 0.0, roughness: 0.82 }),
      foliageBright: makePBR('matFoliageBright', { color: '#48B844', metallic: 0.0, roughness: 0.8 }),
      ceilingLed: makePBR('matCeilLed', { color: '#F0F9FF', emissive: '#BAE6FD', emissiveInt: 0.95 })
    };

    function addCollider(minX, maxX, minZ, maxZ, minY = 0, maxY = 4.3, tag = 'wall') {
      const col = { minX, maxX, minZ, maxZ, minY, maxY, tag, active: true };
      colliders.push(col);
      return col;
    }

    function registerStatic(mesh, shadows = true) {
      if (castShadow && shadows && shadowGenerator) {
        shadowGenerator.addShadowCaster(mesh);
      }
      mesh.receiveShadows = true;
      staticMeshes.push(mesh);
    }

    let meshSeq = 0;
    function addBox(w, h, d, x, y, z, mat, collide = false, parent = worldRoot, shadows = true, isDynamic = false) {
      const mesh = BABYLON.MeshBuilder.CreateBox(`b_${++meshSeq}`, { width: w, height: h, depth: d }, scene);
      mesh.material = mat;
      mesh.position.set(x, y + h * 0.5, z);
      mesh.parent = parent;
      if (!isDynamic && parent === worldRoot) registerStatic(mesh, shadows);
      else mesh.receiveShadows = true;
      if (collide) addCollider(x - w * 0.5, x + w * 0.5, z - d * 0.5, z + d * 0.5, y, y + h);
      return mesh;
    }

    function addCylinder(diam, height, x, y, z, mat, parent = worldRoot, tess = 14, rot = null, isDynamic = false) {
      const mesh = BABYLON.MeshBuilder.CreateCylinder(`c_${++meshSeq}`, { diameter: diam, height, tessellation: tess }, scene);
      mesh.material = mat;
      mesh.position.set(x, y, z);
      if (rot) mesh.rotation.set(rot[0], rot[1], rot[2]);
      mesh.parent = parent;
      if (!isDynamic && parent === worldRoot) registerStatic(mesh, false);
      return mesh;
    }

    function addSphere(diam, x, y, z, mat, parent = worldRoot, seg = 12, isDynamic = false) {
      const mesh = BABYLON.MeshBuilder.CreateSphere(`s_${++meshSeq}`, { diameter: diam, segments: seg }, scene);
      mesh.material = mat;
      mesh.position.set(x, y, z);
      mesh.parent = parent;
      if (!isDynamic && parent === worldRoot) registerStatic(mesh, false);
      return mesh;
    }

    function addTorus(diam, thick, x, y, z, mat, parent = worldRoot, tess = 16, rot = null, isDynamic = false) {
      const mesh = BABYLON.MeshBuilder.CreateTorus(`t_${++meshSeq}`, { diameter: diam, thickness: thick, tessellation: tess }, scene);
      mesh.material = mat;
      mesh.position.set(x, y, z);
      if (rot) mesh.rotation.set(rot[0], rot[1], rot[2]);
      mesh.parent = parent;
      if (!isDynamic && parent === worldRoot) registerStatic(mesh, false);
      return mesh;
    }

    function addPlane(w, h, x, y, z, mat, parent = worldRoot, rotY = 0) {
      const mesh = BABYLON.MeshBuilder.CreatePlane(`p_${++meshSeq}`, {
        width: w,
        height: h,
        sideOrientation: BABYLON.Mesh.DOUBLESIDE
      }, scene);
      mesh.material = mat;
      mesh.position.set(x, y, z);
      mesh.rotation.y = rotY;
      mesh.parent = parent;
      if (parent === worldRoot) registerStatic(mesh, false);
      return mesh;
    }

    function addTube(pointsArr, radius, mat, parent = worldRoot, isDynamic = false) {
      const vecs = pointsArr.map((p) => new BABYLON.Vector3(p[0], p[1], p[2]));
      const mesh = BABYLON.MeshBuilder.CreateTube(`tb_${++meshSeq}`, {
        path: vecs,
        radius,
        tessellation: 8,
        cap: BABYLON.Mesh.CAP_ALL
      }, scene);
      mesh.material = mat;
      mesh.parent = parent;
      if (!isDynamic && parent === worldRoot) registerStatic(mesh, false);
      return mesh;
    }

    function bindInspectable(meshes, info) {
      const list = Array.isArray(meshes) ? meshes : [meshes];
      list.forEach((m) => {
        if (!m) return;
        m.isPickable = true;
        m.metadata = Object.assign({}, m.metadata, {
          inspectId: info.id,
          classroomId: info.classroomId,
          stationId: info.stationId,
          label: info.label
        });
      });
      inspectables.push({
        id: info.id,
        classroomId: info.classroomId,
        stationId: info.stationId,
        label: info.label,
        role: info.role,
        spec: info.spec,
        focusPos: info.focusPos,
        meshes: list
      });
    }

    /**
     * Carga asíncrona de modelos .GLB optimizados (requiere babylonjs.loaders.min.js)
     * conservando colisiones AABB independientes y fallback procedural instantáneo.
     */
    function loadGlbProp(opts) {
      if (!BABYLON.SceneLoader || typeof BABYLON.SceneLoader.ImportMeshAsync !== 'function') return;
      if (typeof location !== 'undefined' && location.protocol === 'file:') return;
      const folder = opts.folder || 'assets/inspection/';
      const file = opts.file;
      if (!file) return;

      BABYLON.SceneLoader.ImportMeshAsync('', folder, file, scene)
        .then((result) => {
          if (!scene || scene.isDisposed) return;
          const root = result.meshes[0];
          if (!root) return;
          root.parent = opts.parent || worldRoot;
          if (opts.position) root.position.set(opts.position[0], opts.position[1], opts.position[2]);
          if (opts.rotation) {
            root.rotationQuaternion = null;
            root.rotation.set(opts.rotation[0], opts.rotation[1], opts.rotation[2]);
          }
          const s = typeof opts.scale === 'number' ? [opts.scale, opts.scale, opts.scale] : (opts.scale || [1, 1, 1]);
          root.scaling.set(s[0], s[1], s[2]);

          const pickMeshes = [];
          result.meshes.forEach((m) => {
            if (m.getTotalVertices && m.getTotalVertices() > 0) {
              if (castShadow && shadowGenerator) shadowGenerator.addShadowCaster(m);
              m.receiveShadows = true;
              pickMeshes.push(m);
            }
          });

          if (opts.inspectInfo && pickMeshes.length) {
            bindInspectable(pickMeshes, opts.inspectInfo);
          }
          if (Array.isArray(opts.hideFallbackMeshes)) {
            opts.hideFallbackMeshes.forEach((fm) => {
              if (fm) {
                fm.isVisible = false;
                fm.isPickable = false;
              }
            });
          }
          if (typeof opts.onLoaded === 'function') opts.onLoaded(root, pickMeshes);
        })
        .catch(() => {
          // Conserva silenciosamente el prop procedural si no hay red o el .glb no está presente
        });
    }

    // Mobiliario cuadrado estilo Roblox (Silla cuadrada + Maceta cúbica voxel)
    function addSwivelChair(x, y, z, facingYaw = 0) {
      addBox(0.50, 0.05, 0.50, x, y + 0.02, z, mats.chrome, false, worldRoot, false);
      addBox(0.09, 0.38, 0.09, x, y + 0.07, z, mats.darkFrame, false, worldRoot, false);
      const seat = BABYLON.MeshBuilder.CreateBox(`seat_${++meshSeq}`, { width: 0.48, height: 0.09, depth: 0.48 }, scene);
      seat.material = mats.chairCloth;
      seat.position.set(x, y + 0.46, z);
      seat.rotation.y = facingYaw;
      seat.parent = worldRoot;
      registerStatic(seat, false);
      const back = BABYLON.MeshBuilder.CreateBox(`cback_${++meshSeq}`, { width: 0.46, height: 0.46, depth: 0.09 }, scene);
      back.material = mats.chairCloth;
      back.position.set(x - Math.sin(facingYaw) * 0.21, y + 0.72, z - Math.cos(facingYaw) * 0.21);
      back.rotation.y = facingYaw;
      back.parent = worldRoot;
      registerStatic(back, false);
    }

    function addIndoorPlant(x, y, z) {
      addBox(0.46, 0.46, 0.46, x, y, z, mats.cream, false, worldRoot, false);
      addBox(0.10, 0.24, 0.10, x, y + 0.46, z, mats.trunk, false, worldRoot, false);
      addBox(0.54, 0.44, 0.54, x, y + 0.58, z, mats.foliage, false, worldRoot, false);
      addBox(0.36, 0.30, 0.36, x, y + 0.98, z, mats.foliageBright, false, worldRoot, false);
    }

    function addWallXWithDoor(x1, x2, z, y, h, thickness, doorCenterX, doorWidth, mat) {
      const leftEnd = doorCenterX - doorWidth * 0.5;
      const rightStart = doorCenterX + doorWidth * 0.5;
      if (leftEnd > x1 + 0.05) {
        addBox(leftEnd - x1, h, thickness, (x1 + leftEnd) * 0.5, y, z, mat, true);
        addBox(leftEnd - x1, 0.12, thickness + 0.05, (x1 + leftEnd) * 0.5, y, z, mats.trimDark, false);
      }
      if (x2 > rightStart + 0.05) {
        addBox(x2 - rightStart, h, thickness, (rightStart + x2) * 0.5, y, z, mat, true);
        addBox(x2 - rightStart, 0.12, thickness + 0.05, (rightStart + x2) * 0.5, y, z, mats.trimDark, false);
      }
      const doorH = 2.85;
      if (h > doorH + 0.05) {
        addBox(doorWidth, h - doorH, thickness, doorCenterX, y + doorH, z, mat, false);
      }
    }

    // =======================================================================
    // 1. EXTERIOR ESTILIZADO FORTNITE/GTA (EXPLANADA, CALLE, PARQUES Y FAROLES)
    // =======================================================================
    addBox(98, 0.3, 84, 0, -0.3, 8, mats.grass, false, worldRoot, false);
    addBox(70, 0.06, 26, 3, -0.04, 23.0, mats.plaza, false, worldRoot, false);

    // Avenida frontal con paso peatonal blanco estilo GTA
    addBox(96, 0.05, 8.0, 0, -0.04, 34.5, mats.asphalt, false, worldRoot, false);
    for (let cx = -16; cx <= 24; cx += 2.6) {
      addBox(1.3, 0.02, 4.8, cx, 0.0, 34.5, mats.cream, false, worldRoot, false);
    }

    // Jardineras geométricas con borde redondeado y arbustos suaves
    [
      [-21, 16.5, 9.5, 5.2], [-21, 24.0, 9.5, 5.8],
      [-9.0, 16.5, 9.5, 5.2], [-9.0, 24.0, 9.5, 5.8],
      [3.5, 16.5, 9.5, 5.2], [3.5, 24.0, 9.5, 5.8]
    ].forEach(([gx, gz, gw, gd]) => {
      addBox(gw, 0.16, gd, gx, 0, gz, mats.grassLush, false, worldRoot, false);
      addBox(gw + 0.28, 0.18, 0.2, gx, 0, gz - gd * 0.5, mats.cream, false);
      addBox(gw + 0.28, 0.18, 0.2, gx, 0, gz + gd * 0.5, mats.cream, false);
    });

    // Monumento FIE esculpido con pedestal escalonado de granito y marco cromado
    addBox(4.9, 0.22, 1.8, -4.6, 0.0, 19.8, mats.trimDark, true);
    addBox(4.4, 0.24, 1.35, -4.6, 0.22, 19.8, mats.cream, true);
    addBox(3.95, 1.88, 0.68, -4.6, 0.44, 19.8, mats.stoneMonument, true);
    const monumentTex = createSignTexture(BABYLON, scene, 'monumentTex', {
      width: 768,
      height: 340,
      bg: '#475569',
      border: '#E2E8F0',
      borderWidth: 12,
      eyebrow: 'ESPOCH · FACULTAD DE',
      eyebrowColor: '#F8FAFC',
      eyebrowSize: 32,
      eyebrowY: 82,
      title: 'INFORMÁTICA',
      color: '#FFFFFF',
      fontSize: 64,
      titleY: 175,
      subtitle: 'Y ELECTRÓNICA',
      subColor: '#FACC15',
      subSize: 54,
      subY: 262
    });
    addPlane(3.65, 1.62, -4.6, 1.38, 20.16, makeSignMat('monumentMat', monumentTex, 0.18));

    // Árboles cuadrados estilo Roblox / Voxel (macetero cuadrado + tronco cúbico + copa escalonada en bloques)
    function addBlockyTree(tx, tz, scale = 1.0) {
      addBox(1.25 * scale, 0.24, 1.25 * scale, tx, 0, tz, mats.cream, false, worldRoot, false);
      addBox(0.46 * scale, 2.05 * scale, 0.46 * scale, tx, 0.22, tz, mats.trunk, false, worldRoot, true);
      addCollider(tx - 0.35, tx + 0.35, tz - 0.35, tz + 0.35, 0, 2.5 * scale, 'tree');

      addBox(2.35 * scale, 1.15 * scale, 2.35 * scale, tx, 1.95 * scale, tz, mats.foliage, false, worldRoot, true);
      addBox(1.75 * scale, 0.95 * scale, 1.75 * scale, tx, 2.95 * scale, tz, mats.foliageBright, false, worldRoot, true);
      addBox(1.05 * scale, 0.55 * scale, 1.05 * scale, tx, 3.78 * scale, tz, mats.foliageBright, false, worldRoot, false);
    }

    addBlockyTree(-24.2, 16.4, 1.15);
    addBlockyTree(-15.5, 16.6, 0.95);
    addBlockyTree(-11.8, 24.5, 0.88);
    addBlockyTree(7.4, 24.2, 0.92);

    [[-22, 23.5], [-18.5, 25.0], [-7.5, 16.5], [-1.8, 23.8], [1.5, 16.6], [6.2, 16.4]].forEach(([bx, bz]) => {
      addBox(1.06, 0.82, 1.06, bx, 0.08, bz, mats.foliage, false, worldRoot, false);
      addBox(0.72, 0.32, 0.72, bx, 0.88, bz, mats.foliageBright, false, worldRoot, false);
    });

    // Faroles cuadrados estilo campus Roblox
    const lampBulbMat = makePBR('lampBulbMat', {
      color: '#FEF08A',
      emissive: '#FACC15',
      emissiveInt: 0.45,
      metallic: 0.1,
      roughness: 0.2
    });
    nightLights.push({ mat: lampBulbMat, dayEmissive: 0.35, nightEmissive: 2.3 });

    [[-13.8, 20.4], [-0.4, 20.4], [13.2, 19.5], [23.8, 19.5]].forEach(([lx, lz]) => {
      addBox(0.38, 0.42, 0.38, lx, 0, lz, mats.darkFrame, false, worldRoot, false);
      addBox(0.16, 4.15, 0.16, lx, 0.40, lz, mats.steel, false, worldRoot, true);
      addCollider(lx - 0.2, lx + 0.2, lz - 0.2, lz + 0.2, 0, 4.3, 'lamp');
      addBox(0.16, 0.14, 0.82, lx, 4.44, lz + 0.34, mats.steel, false, worldRoot, false);
      addBox(0.46, 0.10, 0.46, lx, 4.46, lz + 0.70, mats.darkFrame, false, worldRoot, false);
      addBox(0.36, 0.36, 0.36, lx, 4.10, lz + 0.70, lampBulbMat, false, worldRoot, false);
    });

    // Bancas modernas exteriores
    [[11.5, 23.0], [24.2, 23.0]].forEach(([bx, bz]) => {
      addBox(2.4, 0.42, 0.68, bx, 0, bz, mats.wood, true);
      addBox(0.14, 0.44, 0.72, bx - 1.05, 0, bz, mats.darkFrame, false);
      addBox(0.14, 0.44, 0.72, bx + 1.05, 0, bz, mats.darkFrame, false);
      addBox(2.4, 0.48, 0.1, bx, 0.48, bz + 0.29, mats.wood, false);
    });

    // =======================================================================
    // 2. ARQUITECTURA DEL EDIFICIO FIE + PANELES LED DE TECHO INTERIOR
    // =======================================================================
    addBox(52.4, 0.12, 27.0, -0.8, -0.05, -2.3, mats.corridorFloor, false, worldRoot, false);
    addBox(40.0, 0.26, 26.8, -7.0, 4.37, -2.4, mats.cream, false);
    addBox(12.0, 0.26, 10.6, 19.0, 4.37, -10.5, mats.cream, false);
    addBox(5.2, 0.26, 7.8, 15.6, 4.37, -1.3, mats.cream, false);
    addBox(40.4, 0.32, 27.2, -7.0, 8.95, -2.4, mats.cream, false);

    // Tiras LED empotradas en techos de Planta Baja y Planta Alta para que el interior brille HD
    [4.28, 8.85].forEach((cy) => {
      [-20, -7, 4].forEach((lx) => {
        addBox(3.4, 0.08, 0.65, lx, cy, 0, mats.ceilingLed, false, worldRoot, false);
      });
      [-20.1, -6.8].forEach((lx) => {
        addBox(3.8, 0.08, 0.75, lx, cy, -9.2, mats.ceilingLed, false, worldRoot, false);
      });
      addBox(3.8, 0.08, 0.75, -17.4, cy, 6.8, mats.ceilingLed, false, worldRoot, false);
    });

    for (let bay = 0; bay < 5; bay++) {
      const bx = -24.0 + bay * 5.2;
      addBox(4.4, 1.15, 0.36, bx, 0, 11.0, mats.brick, true);
      addBox(4.4, 1.35, 0.36, bx, 3.35, 11.0, mats.brick, false);
      addBox(4.4, 1.15, 0.36, bx, 4.5, 11.0, mats.brick, true);
      addBox(4.4, 1.15, 0.36, bx, 7.85, 11.0, mats.brick, false);
      addBox(4.3, 2.2, 0.08, bx, 1.15, 11.0, mats.glass, true, worldRoot, false);
      addBox(4.3, 2.2, 0.08, bx, 5.65, 11.0, mats.glass, true, worldRoot, false);
      addBox(0.09, 2.2, 0.14, bx - 1.1, 1.15, 11.0, mats.darkFrame, false);
      addBox(0.09, 2.2, 0.14, bx + 1.1, 1.15, 11.0, mats.darkFrame, false);
      addBox(0.09, 2.2, 0.14, bx - 1.1, 5.65, 11.0, mats.darkFrame, false);
      addBox(0.09, 2.2, 0.14, bx + 1.1, 5.65, 11.0, mats.darkFrame, false);
    }

    for (let p = 0; p <= 5; p++) {
      const px = -26.6 + p * 5.2;
      addBox(0.95, 8.95, 0.72, px, 0, 11.22, mats.cream, true);
    }
    addBox(28.2, 1.15, 0.8, -13.5, 8.15, 11.26, mats.cream, false);
    addBox(4.5, 8.95, 3.0, -29.2, 0, 9.8, mats.cream, true);
    addBox(27.5, 2.3, 5.5, -12.8, 9.1, 7.6, mats.brick, false);
    for (let w = 0; w < 5; w++) {
      addBox(3.8, 1.05, 0.2, -23.2 + w * 5.1, 9.65, 10.38, mats.glassCurtain, false, worldRoot, false);
    }

    // Torre central acristalada con quiebravistas cromados + Letrero Azotea
    addBox(12.6, 0.85, 0.75, 6.75, 0, 11.45, mats.cream, true);
    addBox(0.85, 11.6, 0.8, 0.85, 0, 11.45, mats.brick, true);
    addBox(0.85, 11.6, 0.8, 12.65, 0, 11.45, mats.brick, true);
    addBox(12.6, 0.9, 0.8, 6.75, 10.85, 11.45, mats.brick, false);
    addBox(11.0, 10.0, 0.12, 6.75, 0.85, 11.45, mats.glassCurtain, true, worldRoot, false);
    for (let mx = 3.5; mx <= 10.2; mx += 3.25) {
      addBox(0.16, 10.0, 0.28, mx, 0.85, 11.52, mats.darkFrame, false);
    }
    for (let ly = 1.6; ly <= 10.3; ly += 0.65) {
      addBox(11.1, 0.07, 0.24, 6.75, ly, 11.6, mats.louver, false);
    }

    const roofBannerTex = createSignTexture(BABYLON, scene, 'roofBannerTex', {
      width: 1024,
      height: 240,
      bg: '#F8FAFC',
      border: '#CBD5E1',
      borderWidth: 10,
      crest: true,
      eyebrow: 'ESCUELA SUPERIOR POLITÉCNICA DE CHIMBORAZO',
      eyebrowColor: '#475569',
      eyebrowSize: 24,
      eyebrowY: 54,
      title: 'FACULTAD DE INFORMÁTICA',
      color: '#0F172A',
      fontSize: 44,
      titleY: 128,
      subtitle: 'Y ELECTRÓNICA',
      subColor: '#1E3A8A',
      subSize: 40,
      subY: 192
    });
    addBox(10.6, 1.85, 0.45, 6.75, 11.75, 11.4, mats.cream, false);
    addPlane(10.2, 1.68, 6.75, 12.68, 11.65, makeSignMat('roofBannerMat', roofBannerTex, 0.18));

    // Atrio entrada principal + Letrero FIE
    addBox(3.8, 8.8, 0.16, 15.1, 0, 11.0, mats.glassCurtain, true, worldRoot, false);
    addBox(3.8, 8.8, 0.16, 22.9, 0, 11.0, mats.glassCurtain, true, worldRoot, false);
    addBox(4.0, 5.2, 0.16, 19.0, 3.6, 11.0, mats.glassCurtain, false, worldRoot, false);
    addBox(11.6, 0.42, 1.6, 19.0, 3.35, 11.45, mats.cream, false);

    const fieLogoTex = createSignTexture(BABYLON, scene, 'fieLogoTex', {
      width: 768,
      height: 280,
      bg: '#FFFFFF',
      border: '#1E3A8A',
      borderWidth: 14,
      title: 'FIE',
      color: '#1D4ED8',
      fontSize: 135,
      titleY: 162,
      subtitle: 'CAMPUS VIRTUAL HD · BABYLON.JS',
      subColor: '#334155',
      subSize: 28,
      subY: 236
    });
    addBox(4.5, 1.65, 0.25, 19.0, 4.35, 11.25, mats.cream, false);
    addPlane(4.35, 1.52, 19.0, 5.18, 11.4, makeSignMat('fieSignMat', fieLogoTex, 0.2));

    const slopedRoof = BABYLON.MeshBuilder.CreateBox('slopedRoof', { width: 13.4, height: 0.38, depth: 27.4 }, scene);
    slopedRoof.material = mats.roofDark;
    slopedRoof.position.set(19.2, 9.75, -2.3);
    slopedRoof.rotation.z = -0.17;
    slopedRoof.parent = worldRoot;
    registerStatic(slopedRoof, false);

    for (let px = 26.5; px <= 32.5; px += 3.0) {
      addBox(0.55, 3.5, 0.55, px, 0, 13.5, mats.brick, true);
      addBox(0.55, 3.5, 0.55, px, 0, 17.0, mats.brick, true);
    }
    addBox(7.2, 0.35, 4.2, 29.5, 3.5, 15.25, mats.brick, false);
    addBox(7.5, 6.8, 8.0, 29.0, 0, 6.8, mats.cream, true);

    addBox(52.4, 9.2, 0.45, -0.8, 0, -15.8, mats.brick, true);
    addBox(0.45, 9.2, 27.0, -27.0, 0, -2.3, mats.cream, true);
    addBox(0.45, 9.2, 27.0, 25.2, 0, -2.3, mats.brick, true);

    // =======================================================================
    // 3. PUERTAS, RECEPCIÓN HOLOGRÁFICA Y ESCALERA IMPERIAL
    // =======================================================================
    function createInteractiveDoor({ id, label, x, y, z, width = 2.3, height = 2.85, isDouble = false, accent = '#0EA5E9', topicCode = '' }) {
      const doorNode = new BABYLON.TransformNode(`door_${id}`, scene);
      doorNode.position.set(x, y, z);
      doorNode.parent = worldRoot;

      addBox(0.16, height, 0.36, -width * 0.5, 0, 0, mats.darkFrame, false, doorNode, false, true);
      addBox(0.16, height, 0.36, width * 0.5, 0, 0, mats.darkFrame, false, doorNode, false, true);
      addBox(width + 0.22, 0.16, 0.38, 0, height, 0, mats.darkFrame, false, doorNode, false, true);

      const leafMat = isDouble
        ? mats.glassCurtain
        : makePBR(`doorWood_${id}`, { color: '#9A5B2F', metallic: 0.08, roughness: 0.48 });

      const leftPivot = new BABYLON.TransformNode(`doorL_${id}`, scene);
      leftPivot.position.set(-width * 0.5 + 0.08, 0, 0);
      leftPivot.parent = doorNode;

      let rightPivot = null;
      if (isDouble) {
        const lw = width * 0.5 - 0.08;
        addBox(lw, height - 0.06, 0.1, lw * 0.5, 0.03, 0, leafMat, false, leftPivot, false, true);
        addCylinder(0.06, 0.62, lw - 0.18, 1.35, 0, mats.chrome, leftPivot, 10, null, true);

        rightPivot = new BABYLON.TransformNode(`doorR_${id}`, scene);
        rightPivot.position.set(width * 0.5 - 0.08, 0, 0);
        rightPivot.parent = doorNode;
        addBox(lw, height - 0.06, 0.1, -lw * 0.5, 0.03, 0, leafMat, false, rightPivot, false, true);
        addCylinder(0.06, 0.62, -lw + 0.18, 1.35, 0, mats.chrome, rightPivot, 10, null, true);
      } else {
        const lw = width - 0.16;
        addBox(lw, height - 0.06, 0.11, lw * 0.5, 0.03, 0, leafMat, false, leftPivot, false, true);
        addBox(0.45, 0.85, 0.14, lw * 0.5, 1.55, 0, mats.glass, false, leftPivot, false, true);
        addCylinder(0.06, 0.24, lw - 0.22, 1.24, 0, mats.chrome, leftPivot, 10, [Math.PI * 0.5, 0, 0], true);
      }

      if (topicCode) {
        const plaqueTex = createSignTexture(BABYLON, scene, `plaque_${id}`, {
          width: 768,
          height: 180,
          bg: '#0F172A',
          border: accent,
          borderWidth: 12,
          accentBar: accent,
          title: label,
          color: '#FFFFFF',
          fontSize: 44,
          titleY: 84,
          subtitle: `${topicCode} · PULSA [E] PARA ABRIR`,
          subColor: '#A7F3D0',
          subSize: 28,
          subY: 140
        });
        const pMat = makeSignMat(`plaqueMat_${id}`, plaqueTex, 0.32);
        addPlane(2.35, 0.55, 0, height + 0.45, 0.22, pMat, doorNode, 0);
        addPlane(2.35, 0.55, 0, height + 0.45, -0.22, pMat, doorNode, Math.PI);
      }

      const collider = addCollider(x - width * 0.5, x + width * 0.5, z - 0.24, z + 0.24, y, y + height, 'door');
      const doorObj = {
        id,
        label,
        x,
        y,
        z,
        width,
        isDouble,
        isOpen: isDouble,
        angle: isDouble ? 1.35 : 0,
        targetAngle: isDouble ? 1.35 : 0,
        leftPivot,
        rightPivot,
        collider
      };
      collider.active = !doorObj.isOpen;
      leftPivot.rotation.y = -doorObj.angle;
      if (rightPivot) rightPivot.rotation.y = doorObj.angle;
      doors.push(doorObj);
      return doorObj;
    }

    createInteractiveDoor({
      id: 'door-main-fie',
      label: 'Entrada Principal FIE',
      x: 19.0,
      y: 0,
      z: 11.0,
      width: 3.6,
      height: 3.25,
      isDouble: true,
      accent: '#2563EB'
    });

    // Mostrador curvo de recepción FIE + Plantas ornamentales + Holograma
    addBox(3.1, 1.08, 1.15, 15.6, 0, 5.6, mats.wood, true);
    addBox(3.25, 0.12, 1.3, 15.6, 1.08, 5.6, mats.cream, false);
    addIndoorPlant(13.8, 0, 5.6);
    addIndoorPlant(17.4, 0, 5.6);
    const holoScreenMat = makePBR('holoDirMat', {
      color: '#38BDF8',
      emissive: '#0EA5E9',
      emissiveInt: 1.1,
      alpha: 0.85,
      metallic: 0.1,
      roughness: 0.1
    });
    const holoScreen = addBox(2.2, 1.25, 0.08, 15.6, 1.4, 5.6, holoScreenMat, false, worldRoot, false, true);
    animatables.push((t) => {
      holoScreen.position.y = 2.02 + Math.sin(t * 2.2) * 0.06;
    });

    stations.push({
      id: 'station-recepcion-fie',
      classroomId: null,
      kind: 'directory',
      x: 15.6,
      y: 0,
      z: 6.4,
      radius: 2.9,
      prompt: 'Directorio del Campus FIE HD',
      tag: 'HALL PRINCIPAL · ATRIO FIE',
      title: 'Bienvenido al Campus FIE 3D (Babylon.js HD)',
      summary: 'Recorre las 6 aulas temáticas con modelos HD estilizados: haz clic directamente sobre cualquier pieza (PC Gaming ATX, CPU, GPU RTX, Switch, ENIAC, Flujo 3D o Firewall) para inspeccionarla y verificar cómo funciona todo.'
    });
    bindInspectable([holoScreen], {
      id: 'directorio-holo',
      classroomId: null,
      stationId: 'station-recepcion-fie',
      label: 'Directorio Holográfico FIE',
      role: 'Mapa interactivo para saltar a cualquiera de las 6 aulas HD.',
      spec: 'Planta Baja & Planta Alta',
      focusPos: [15.6, 1.8, 5.6]
    });

    // Escalera Imperial 20 peldaños
    const stairSteps = 20;
    const stairZStart = 4.5;
    const stairZEnd = -5.5;
    const stairRun = stairZStart - stairZEnd;
    const stepD = stairRun / stairSteps;
    const stepH = 4.5 / stairSteps;
    for (let s = 0; s < stairSteps; s++) {
      const sy = (s + 1) * stepH;
      const sz = stairZStart - (s + 0.5) * stepD;
      addBox(4.8, sy, stepD + 0.04, 21.9, 0, sz, s % 2 === 0 ? mats.cream : mats.woodLight, false);
    }
    addBox(0.18, 5.6, 10.2, 19.35, 0, -0.5, mats.steel, true);
    addBox(0.18, 5.6, 10.2, 24.45, 0, -0.5, mats.steel, false);
    addBox(0.16, 1.15, 7.8, 18.2, 4.5, -1.3, mats.glassCurtain, true, worldRoot, false);
    addBox(5.2, 1.15, 0.16, 15.6, 4.5, 2.55, mats.glassCurtain, true, worldRoot, false);
    addBox(1.15, 1.15, 0.16, 18.78, 4.5, -5.2, mats.glassCurtain, true, worldRoot, false);

    const stairZone = { minX: 19.3, maxX: 24.6, zBottom: stairZStart, zTop: stairZEnd, height: 4.5 };

    // =======================================================================
    // 4. PASILLOS Y TABIQUES DE LAS 6 AULAS CON ZÓCALOS
    // =======================================================================
    [0, 4.5].forEach((fy, floorIdx) => {
      const northRooms = CLASSROOMS_META.filter((r) => r.floor === floorIdx && r.doorPos[2] < 0);
      const southRoom = CLASSROOMS_META.find((r) => r.floor === floorIdx && r.doorPos[2] > 0);

      addWallXWithDoor(-26.9, -13.5, -2.6, fy, 4.35, 0.28, -20.0, 2.3, mats.creamWallInt);
      addWallXWithDoor(-13.5, -0.2, -2.6, fy, 4.35, 0.28, -6.8, 2.3, mats.creamWallInt);
      addBox(13.2, 1.2, 0.28, 6.4, fy, -2.6, mats.creamWallInt, true);
      addBox(13.2, 2.1, 0.1, 6.4, fy + 1.2, -2.6, mats.glass, true, worldRoot, false);
      addBox(13.2, 1.05, 0.28, 6.4, fy + 3.3, -2.6, mats.creamWallInt, false);

      addBox(0.28, 4.35, 13.0, -13.5, fy, -9.1, mats.creamWallInt, true);
      addBox(0.28, 4.35, 13.0, -0.2, fy, -9.1, mats.creamWallInt, true);

      addWallXWithDoor(-26.9, -8.0, 2.6, fy, 4.35, 0.28, -17.4, 2.3, mats.creamWallInt);
      addBox(8.5, 4.35, 0.28, -3.75, fy, 2.6, mats.creamWallInt, true);
      addBox(0.28, 4.35, 8.4, -8.0, fy, 6.8, mats.creamWallInt, true);

      for (let lx = -25.0; lx <= -22.6; lx += 0.8) {
        addBox(0.72, 2.1, 0.55, lx, fy, 2.2, mats.steel, true);
      }
      addBox(2.6, 0.46, 0.65, -2.8, fy, 1.95, mats.woodLight, true);

      [...northRooms, southRoom].filter(Boolean).forEach((rm) => {
        createInteractiveDoor({
          id: `door-${rm.id}`,
          label: rm.shortName,
          x: rm.doorPos[0],
          y: fy,
          z: rm.doorPos[2],
          width: 2.3,
          height: 2.85,
          isDouble: false,
          accent: rm.accent,
          topicCode: rm.code
        });
      });
    });

    // =======================================================================
    // 5. EQUIPAMIENTO HD ESTILIZADO EN LAS 6 AULAS
    // =======================================================================
    function addSmartboardAndTeacherDesk(rm, wallZ, facingDir) {
      const fy = rm.floor === 0 ? 0 : 4.5;
      const cx = rm.roomCenter[0];

      // Franja de color de acento en la pared frontal del aula + Pizarra HD + Maceta
      const accentMat = makePBR(`accentBand_${rm.id}`, { color: rm.accent, metallic: 0.15, roughness: 0.45 });
      addBox(12.2, 0.16, 0.08, cx, fy + 0.12, wallZ + facingDir * 0.22, accentMat, false);
      addIndoorPlant(cx - 4.6, fy, wallZ + facingDir * 0.75);

      const boardTex = createSignTexture(BABYLON, scene, `board_${rm.id}`, {
        width: 1024,
        height: 440,
        bg: '#091820',
        border: rm.accent,
        borderWidth: 16,
        eyebrow: `FACULTAD DE INFORMÁTICA Y ELECTRÓNICA · AULA ${rm.code}`,
        eyebrowColor: '#9EE35B',
        eyebrowSize: 28,
        eyebrowY: 74,
        title: `${rm.icon} ${rm.name.replace(/^.*·\s*/, '')}`,
        color: '#FFFFFF',
        fontSize: 52,
        titleY: 205,
        subtitle: 'Haz clic en cualquier modelo HD o pulsa [E] para probar en vivo',
        subColor: '#BAE6FD',
        subSize: 28,
        subY: 335
      });
      const rotY = facingDir < 0 ? Math.PI : 0;
      addPlane(5.2, 2.15, cx, fy + 2.25, wallZ + facingDir * 0.28, makeSignMat(`boardMat_${rm.id}`, boardTex, 0.35), worldRoot, rotY);

      const deskZ = wallZ + facingDir * 2.1;
      addBox(2.4, 0.08, 0.95, cx + 3.2, fy + 0.74, deskZ, mats.woodLight, true);
      addCylinder(0.08, 0.74, cx + 2.1, fy + 0.37, deskZ - 0.35, mats.darkFrame, worldRoot, 8);
      addCylinder(0.08, 0.74, cx + 4.3, fy + 0.37, deskZ - 0.35, mats.darkFrame, worldRoot, 8);
      addCylinder(0.08, 0.74, cx + 2.1, fy + 0.37, deskZ + 0.35, mats.darkFrame, worldRoot, 8);
      addCylinder(0.08, 0.74, cx + 4.3, fy + 0.37, deskZ + 0.35, mats.darkFrame, worldRoot, 8);
      addSwivelChair(cx + 3.2, fy, deskZ - facingDir * 0.85, facingDir > 0 ? 0 : Math.PI);

      const pcScreenTex = createScreenDynamicTex(BABYLON, scene, `pcDoc_${rm.id}`, 512, 300);
      const ctx = pcScreenTex.getContext();
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(0, 0, 512, 300);
      ctx.strokeStyle = rm.accent;
      ctx.lineWidth = 10;
      ctx.strokeRect(6, 6, 500, 288);
      ctx.fillStyle = '#E2E8F0';
      ctx.font = '900 28px Segoe UI, sans-serif';
      ctx.fillText(`${rm.icon} ESTACIÓN ${rm.code}`, 28, 66);
      ctx.fillStyle = '#94A3B8';
      ctx.font = '700 20px monospace';
      ctx.fillText('> Estado: Sistema HD Activo', 28, 125);
      ctx.fillStyle = '#34D399';
      ctx.fillText('> Pulsa [E] o clic para verificar', 28, 175);
      pcScreenTex.update();

      const monMat = makeSignMat(`monMat_${rm.id}`, pcScreenTex, 0.55);
      const monMesh = addBox(0.95, 0.56, 0.06, cx + 3.2, fy + 0.9, deskZ, mats.anodizedBlack, false);
      addPlane(0.88, 0.5, cx + 3.2, fy + 1.18, deskZ + facingDir * 0.036, monMat, worldRoot, rotY);
      addCylinder(0.12, 0.14, cx + 3.2, fy + 0.86, deskZ, mats.chrome, worldRoot, 10);

      const stId = `pc-${rm.id}`;
      stations.push({
        id: stId,
        classroomId: rm.id,
        kind: 'computer',
        x: cx + 3.2,
        y: fy,
        z: deskZ + facingDir * 0.95,
        radius: 2.5,
        prompt: `Operar Estación · ${rm.shortName}`,
        tag: `${rm.code} · ESTACIÓN INTERACTIVA HD`,
        title: rm.pcTitle,
        summary: rm.pcSummary,
        room: rm
      });
      bindInspectable([monMesh], {
        id: `${rm.id}-docpc`,
        classroomId: rm.id,
        stationId: stId,
        label: `Monitor ${rm.code}`,
        role: rm.pcSummary,
        spec: 'Estación de Verificación y Reto del Aula',
        focusPos: [cx + 3.2, fy + 1.15, deskZ]
      });
    }

    // -----------------------------------------------------------------------
    // AULA 1 (PB-01): HISTORIA (Ábaco + ENIAC con diales VU y tubos + CPU 1971)
    // -----------------------------------------------------------------------
    {
      const rm = CLASSROOMS_META[0];
      addSmartboardAndTeacherDesk(rm, -15.5, 1);

      const stId = 'prop-historia-eniac';
      const abX = -24.1;
      const abZ = -9.5;
      const abBase = addBox(0.65, 0.18, 3.05, abX, 0, abZ, mats.wood, true);
      const abFrameL = addCylinder(0.14, 2.2, abX, 1.1, abZ - 1.38, mats.wood, worldRoot, 10);
      const abFrameR = addCylinder(0.14, 2.2, abX, 1.1, abZ + 1.38, mats.wood, worldRoot, 10);
      const beadColors = ['#EF4444', '#F59E0B', '#10B981', '#3B82F6'];
      const abBeads = [];
      for (let r = 0; r < 4; r++) {
        const ry = 0.65 + r * 0.36;
        addCylinder(0.05, 2.65, abX + 0.08, ry, abZ, mats.chrome, worldRoot, 10, [Math.PI * 0.5, 0, 0]);
        const bMat = makePBR(`abBeadMat_${r}`, { color: beadColors[r], metallic: 0.14, roughness: 0.3 });
        for (let b = 0; b < 6; b++) {
          const baseZ = abZ - 1.05 + b * 0.25;
          const bead = addTorus(0.24, 0.095, abX + 0.08, ry, baseZ, bMat, worldRoot, 14, [0, 0, Math.PI * 0.5], true);
          abBeads.push({ mesh: bead, row: r, idx: b, baseZ, targetZ: baseZ });
        }
      }
      bindInspectable([abBase, abFrameL, abFrameR, ...abBeads.map((b) => b.mesh)], {
        id: 'abaco',
        classroomId: 'historia',
        stationId: stId,
        label: rm.components[0].label,
        role: rm.components[0].role,
        spec: rm.components[0].spec,
        focusPos: [abX + 0.2, 1.3, abZ]
      });

      const enX = -20.2;
      const enZ = -12.3;
      const enCab = addBox(4.0, 2.65, 1.0, enX, 0, enZ, mats.anodizedBlack, true);
      const vuTex = createSignTexture(BABYLON, scene, 'eniacVuTex', {
        width: 256,
        height: 160,
        bg: '#FEF3C7',
        border: '#475569',
        borderWidth: 10,
        eyebrow: 'ENIAC 150 kW',
        eyebrowSize: 20,
        title: 'VOLTS · 240V',
        fontSize: 30
      });
      addPlane(0.65, 0.4, enX - 1.35, 2.28, enZ + 0.52, makeSignMat('vuMat1', vuTex, 0.25));
      addPlane(0.65, 0.4, enX + 1.35, 2.28, enZ + 0.52, makeSignMat('vuMat2', vuTex, 0.25));

      const tubeGlassMat = makePBR('eniacTubeGlass', { color: '#BAE6FD', metallic: 0.1, roughness: 0.05, alpha: 0.42 });
      const filamentMats = [];
      const eniacMeshes = [enCab];
      for (let c = 0; c < 6; c++) {
        const tx = enX - 1.45 + c * 0.58;
        for (let row = 0; row < 3; row++) {
          const ty = 0.75 + row * 0.52;
          const fMat = makePBR(`eniacFil_${c}_${row}`, {
            color: '#FDBA74',
            emissive: '#EA580C',
            emissiveInt: 1.1,
            metallic: 0.2,
            roughness: 0.2
          });
          filamentMats.push(fMat);
          const core = addCylinder(0.08, 0.26, tx, ty, enZ + 0.56, fMat, worldRoot, 10, null, true);
          const bulb = addCylinder(0.18, 0.36, tx, ty, enZ + 0.56, tubeGlassMat, worldRoot, 12, null, true);
          addCylinder(0.2, 0.08, tx, ty - 0.19, enZ + 0.56, mats.chrome, worldRoot, 12);
          eniacMeshes.push(core, bulb);
        }
      }
      const patchMat = makePBR('patchCordMat', { color: '#EF4444', metallic: 0.1, roughness: 0.45 });
      eniacMeshes.push(addTube([[enX - 1.2, 0.45, enZ + 0.52], [enX - 0.5, 0.18, enZ + 0.72], [enX + 0.4, 0.48, enZ + 0.52]], 0.032, patchMat));
      bindInspectable(eniacMeshes, {
        id: 'eniac',
        classroomId: 'historia',
        stationId: stId,
        label: rm.components[1].label,
        role: rm.components[1].role,
        spec: rm.components[1].spec,
        focusPos: [enX, 1.4, enZ + 0.4]
      });

      const chX = -16.8;
      const chZ = -10.8;
      addCylinder(0.95, 0.96, chX, 0.48, chZ, mats.steel, worldRoot, 16);
      addCollider(chX - 0.5, chX + 0.5, chZ - 0.5, chZ + 0.5, 0, 1.2, 'pedestal');
      addCylinder(0.82, 0.75, chX, 1.34, chZ, mats.temperedGlass, worldRoot, 16);
      const chipBody = addBox(0.46, 0.1, 0.22, chX, 1.22, chZ, mats.anodizedBlack, false, worldRoot, false, true);
      const chipGoldDie = addBox(0.18, 0.035, 0.14, chX, 1.32, chZ, mats.gold, false, worldRoot, false, true);
      const chipMeshes = [chipBody, chipGoldDie];
      for (let p = -3; p <= 3; p++) {
        chipMeshes.push(addBox(0.025, 0.08, 0.05, chX + p * 0.055, 1.15, chZ + 0.13, mats.gold, false));
        chipMeshes.push(addBox(0.025, 0.08, 0.05, chX + p * 0.055, 1.15, chZ - 0.13, mats.gold, false));
      }
      bindInspectable(chipMeshes, {
        id: 'chip1971',
        classroomId: 'historia',
        stationId: stId,
        label: rm.components[2].label,
        role: rm.components[2].role,
        spec: rm.components[2].spec,
        focusPos: [chX, 1.25, chZ]
      });

      const muralTex = createSignTexture(BABYLON, scene, 'muralHistTex', {
        width: 1024,
        height: 360,
        bg: '#FFFBEB',
        border: '#E11D48',
        borderWidth: 14,
        eyebrow: 'MURAL INTERACTIVO · EVOLUCIÓN DEL CÁLCULO',
        eyebrowColor: '#BE123C',
        eyebrowSize: 28,
        title: 'Ábaco → 1837 Babbage → 1945 ENIAC → 1971 CPU',
        color: '#0F172A',
        fontSize: 42,
        subtitle: 'Estado listo: haz clic en cualquier pieza o prueba "Sumar 3 + 5"',
        subColor: '#334155',
        subSize: 28
      });
      const muralMesh = addPlane(5.4, 1.85, -13.7, 2.1, -9.0, makeSignMat('muralHistMat', muralTex, 0.15), worldRoot, -Math.PI * 0.5);
      bindInspectable([muralMesh], {
        id: 'mural',
        classroomId: 'historia',
        stationId: stId,
        label: rm.components[3].label,
        role: rm.components[3].role,
        spec: rm.components[3].spec,
        focusPos: [-14.0, 2.1, -9.0]
      });

      let histCalcTimer = 0;
      simControllers.historia = (actionId) => {
        if (actionId === 'hist-calc') {
          histCalcTimer = 4.0;
          abBeads.forEach((b) => {
            const count = b.row === 0 ? 3 : b.row === 1 ? 5 : 2;
            b.targetZ = b.idx < count ? b.baseZ + 0.78 : b.baseZ;
          });
          paintSignCanvas(muralTex.getContext(), 1024, 360, {
            bg: '#FEF2F2',
            border: '#E11D48',
            borderWidth: 14,
            eyebrow: '⚡ VERIFICACIÓN EN VIVO · CÁLCULO 3 + 5 = 8',
            eyebrowColor: '#BE123C',
            eyebrowSize: 28,
            title: 'Ábaco: cuentas movidas | ENIAC: 1000₂ (tubo #4 ON)',
            color: '#0F172A',
            fontSize: 36,
            subtitle: 'ENIAC consumía 150 kW para lograr lo que un chip 1971 integra en milímetros',
            subColor: '#0F766E',
            subSize: 25
          });
          muralTex.update();
          return '⚡ Ejecutando suma 3 + 5 = 8 en el Ábaco (cuentas deslizadas) y codificación binaria 1000₂ en los tubos de vacío del ENIAC.';
        }
        abBeads.forEach((b) => { b.targetZ = b.baseZ; });
        return '🧮 Cuentas del ábaco reiniciadas a cero.';
      };

      animatables.push((t, dt) => {
        if (histCalcTimer > 0) histCalcTimer = Math.max(0, histCalcTimer - dt);
        abBeads.forEach((b) => {
          b.mesh.position.z += (b.targetZ - b.mesh.position.z) * Math.min(1, dt * 8);
        });
        filamentMats.forEach((fm, idx) => {
          fm.emissiveIntensity = histCalcTimer > 0 ? (idx % 4 === 0 ? 2.6 : 0.35) : 0.9 + Math.sin(t * 3.5 + idx * 0.4) * 0.35;
        });
        chipGoldDie.rotation.y = t * 0.8;
      });

      stations.push({
        id: stId,
        classroomId: 'historia',
        kind: 'artifact',
        x: enX,
        y: 0,
        z: enZ + 1.35,
        radius: 3.1,
        prompt: 'Inspeccionar Ábaco, ENIAC y CPU 1971 · Historia',
        tag: 'PB-01 · MUSEO HD DE LA COMPUTACIÓN',
        title: rm.propTitle,
        summary: rm.propSummary,
        room: rm
      });
    }

    // -----------------------------------------------------------------------
    // AULA 2 (PB-02): HARDWARE (PC GAMING SHOWCASE HD + ETIQUETAS 3D + DESPIECE)
    // -----------------------------------------------------------------------
    {
      const rm = CLASSROOMS_META[1];
      addSmartboardAndTeacherDesk(rm, -15.5, 1);
      const stId = 'prop-hardware-bench';

      const benchX = -9.2;
      const benchZ = -9.2;
      // Mesón técnico estilizado con patas metálicas + alfombrilla RGB
      addBox(4.0, 0.1, 1.55, benchX, 0.82, benchZ, mats.woodLight, true);
      addBox(3.75, 0.02, 1.28, benchX, 0.92, benchZ, mats.anodizedBlack, false);
      addCylinder(0.09, 0.82, benchX - 1.8, 0.41, benchZ - 0.62, mats.darkFrame, worldRoot, 8);
      addCylinder(0.09, 0.82, benchX + 1.8, 0.41, benchZ - 0.62, mats.darkFrame, worldRoot, 8);
      addCylinder(0.09, 0.82, benchX - 1.8, 0.41, benchZ + 0.62, mats.darkFrame, worldRoot, 8);
      addCylinder(0.09, 0.82, benchX + 1.8, 0.41, benchZ + 0.62, mats.darkFrame, worldRoot, 8);

      const pcX = benchX - 0.65;
      const pcY = 0.94;
      const pcZ = benchZ;
      const pcRoot = new BABYLON.TransformNode('hdTowerRoot', scene);
      pcRoot.position.set(pcX, pcY, pcZ);
      pcRoot.parent = worldRoot;

      // Chasis Torre Gaming Showcase (base con patas cromadas, techo perforado, respaldo anodizado)
      addBox(1.06, 0.055, 0.62, 0, 0.04, 0, mats.anodizedBlack, false, pcRoot, false, true);
      addBox(1.06, 0.055, 0.62, 0, 1.04, 0, mats.anodizedBlack, false, pcRoot, false, true);
      addBox(0.055, 1.0, 0.62, 0.50, 0.04, 0, mats.anodizedBlack, false, pcRoot, false, true);
      addBox(1.06, 1.0, 0.04, 0, 0.04, -0.29, mats.anodizedBlack, false, pcRoot, false, true);
      [-0.44, 0.44].forEach((fx) => [-0.24, 0.24].forEach((fz) => addCylinder(0.08, 0.05, fx, 0.025, fz, mats.chrome, pcRoot, 10, null, true)));

      const rgbCyanMat = makePBR('hwRgbCyan', { color: '#22D3EE', emissive: '#06B6D4', emissiveInt: 1.35, metallic: 0.2, roughness: 0.2 });
      const rgbVioletMat = makePBR('hwRgbViolet', { color: '#C084FC', emissive: '#9333EA', emissiveInt: 1.25, metallic: 0.2, roughness: 0.2 });
      const rgbGreenMat = makePBR('hwRgbGreen', { color: '#4ADE80', emissive: '#16A34A', emissiveInt: 1.3, metallic: 0.2, roughness: 0.2 });
      const hwFans = [];

      function addSpinningFan(fx, fy, fz, radius, rotY = 0, ringMat = rgbCyanMat, parentNode = pcRoot) {
        const ring = addTorus(radius * 2, 0.026, fx, fy, fz, ringMat, parentNode, 16, [Math.PI * 0.5, rotY, 0], true);
        const hub = new BABYLON.TransformNode(`fanHub_${++meshSeq}`, scene);
        hub.position.set(fx, fy, fz);
        hub.rotation.y = rotY;
        hub.parent = parentNode;
        addCylinder(radius * 0.46, 0.032, 0, 0, 0, mats.anodizedBlack, hub, 10, [Math.PI * 0.5, 0, 0], true);
        for (let b = 0; b < 5; b++) {
          const ang = (b * Math.PI * 2) / 5;
          const blade = BABYLON.MeshBuilder.CreateBox(`blade_${++meshSeq}`, { width: radius * 0.82, height: 0.048, depth: 0.015 }, scene);
          blade.material = mats.chrome;
          blade.position.set(Math.cos(ang) * radius * 0.46, Math.sin(ang) * radius * 0.46, 0);
          blade.rotation.z = ang + 0.35;
          blade.rotation.x = 0.4;
          blade.parent = hub;
        }
        hwFans.push(hub);
        return [ring, hub];
      }

      addSpinningFan(-0.50, 0.82, 0, 0.115, Math.PI * 0.5, rgbCyanMat);
      addSpinningFan(-0.50, 0.55, 0, 0.115, Math.PI * 0.5, rgbCyanMat);
      addSpinningFan(-0.50, 0.28, 0, 0.115, Math.PI * 0.5, rgbCyanMat);

      // 1) PLACA BASE ATX + Etiqueta 3D
      const mbNode = new BABYLON.TransformNode('hwMbNode', scene);
      mbNode.position.set(0.02, 0.58, -0.24);
      mbNode.parent = pcRoot;
      const mbBoard = addBox(0.72, 0.78, 0.03, 0, -0.39, 0, mats.mbPcb, false, mbNode, false, true);
      const vrmTop = addBox(0.28, 0.085, 0.065, -0.04, 0.27, 0.03, mats.chrome, false, mbNode, false, true);
      const vrmLeft = addBox(0.09, 0.24, 0.065, 0.26, 0.09, 0.03, mats.chrome, false, mbNode, false, true);
      const chipset = addBox(0.16, 0.16, 0.04, -0.2, -0.24, 0.03, mats.steel, false, mbNode, false, true);
      const cmosBatt = addCylinder(0.065, 0.02, 0.05, -0.19, 0.03, mats.chrome, mbNode, 14, [Math.PI * 0.5, 0, 0], true);
      const pcieSlot = addBox(0.36, 0.038, 0.05, 0.06, -0.11, 0.03, mats.chrome, false, mbNode, false, true);
      const atx24Pin = addBox(0.04, 0.15, 0.042, -0.3, 0.08, 0.032, mats.gold, false, mbNode, false, true);
      bindInspectable([mbBoard, vrmTop, vrmLeft, chipset, cmosBatt, pcieSlot, atx24Pin], {
        id: 'mb',
        classroomId: 'hardware',
        stationId: stId,
        label: rm.components[0].label,
        role: rm.components[0].role,
        spec: rm.components[0].spec,
        focusPos: [pcX, pcY + 0.6, pcZ - 0.12]
      });

      // 2) PROCESADOR CPU + 4 HEATPIPES DE COBRE + COOLER RGB + ETIQUETA
      const cpuNode = new BABYLON.TransformNode('hwCpuNode', scene);
      cpuNode.position.set(0.06, 0.72, -0.17);
      cpuNode.parent = pcRoot;
      const cpuSub = addBox(0.15, 0.15, 0.022, 0, -0.075, 0, mats.gold, false, cpuNode, false, true);
      const cpuIhs = addBox(0.12, 0.12, 0.026, 0, -0.06, 0.016, mats.chrome, false, cpuNode, false, true);
      const coolerStack = addBox(0.20, 0.22, 0.15, 0, -0.11, 0.095, mats.steel, false, cpuNode, false, true);
      const hp1 = addCylinder(0.022, 0.26, -0.055, 0, 0.095, mats.copper, cpuNode, 10, null, true);
      const hp2 = addCylinder(0.022, 0.26, 0.055, 0, 0.095, mats.copper, cpuNode, 10, null, true);
      const cpuFanMeshes = addSpinningFan(0, 0, 0.18, 0.09, 0, rgbCyanMat, cpuNode);
      const tagCpu = makeTagBillboard(BABYLON, scene, '🧠 CPU + Cooler', '#22D3EE', [0, 0.24, 0.12], cpuNode);
      bindInspectable([cpuSub, cpuIhs, coolerStack, hp1, hp2, ...cpuFanMeshes], {
        id: 'cpu',
        classroomId: 'hardware',
        stationId: stId,
        label: rm.components[1].label,
        role: rm.components[1].role,
        spec: rm.components[1].spec,
        focusPos: [pcX + 0.06, pcY + 0.72, pcZ]
      });

      // 3) 4x MEMORIA RAM DDR5 RGB + ETIQUETA
      const ramNode = new BABYLON.TransformNode('hwRamNode', scene);
      ramNode.position.set(-0.16, 0.71, -0.15);
      ramNode.parent = pcRoot;
      const ramMeshes = [];
      [-0.045, -0.015, 0.015, 0.045].forEach((rx) => {
        ramMeshes.push(addBox(0.02, 0.28, 0.085, rx, -0.14, 0, mats.anodizedBlack, false, ramNode, false, true));
        ramMeshes.push(addBox(0.018, 0.27, 0.016, rx, -0.135, 0.046, rgbVioletMat, false, ramNode, false, true));
        ramMeshes.push(addBox(0.018, 0.02, 0.082, rx, -0.15, -0.008, mats.gold, false, ramNode, false, true));
      });
      const tagRam = makeTagBillboard(BABYLON, scene, '⚡ RAM DDR5', '#C084FC', [0, 0.22, 0.05], ramNode);
      bindInspectable(ramMeshes, {
        id: 'ram',
        classroomId: 'hardware',
        stationId: stId,
        label: rm.components[2].label,
        role: rm.components[2].role,
        spec: rm.components[2].spec,
        focusPos: [pcX - 0.16, pcY + 0.71, pcZ]
      });

      // 4) TARJETA GRÁFICA GPU RTX TRIPLE-FAN + ETIQUETA
      const gpuNode = new BABYLON.TransformNode('hwGpuNode', scene);
      gpuNode.position.set(0.02, 0.44, -0.06);
      gpuNode.parent = pcRoot;
      const gpuShroud = addBox(0.58, 0.105, 0.26, 0, -0.052, 0, mats.anodizedBlack, false, gpuNode, false, true);
      const gpuBackplate = addBox(0.58, 0.016, 0.26, 0, 0.052, 0, mats.chrome, false, gpuNode, false, true);
      const gpuRtxGlow = addBox(0.26, 0.026, 0.018, -0.06, -0.013, 0.132, rgbGreenMat, false, gpuNode, false, true);
      const gpuPcieFinger = addBox(0.20, 0.014, 0.032, 0.05, 0, -0.14, mats.gold, false, gpuNode, false, true);
      const gpuMeshes = [gpuShroud, gpuBackplate, gpuRtxGlow, gpuPcieFinger];
      [-0.18, 0, 0.18].forEach((gx) => {
        const f = addSpinningFan(gx, -0.058, 0, 0.078, 0, rgbCyanMat, gpuNode);
        f[0].rotation.set(0, 0, 0);
        f[1].rotation.set(Math.PI * 0.5, 0, 0);
        gpuMeshes.push(...f);
      });
      const tagGpu = makeTagBillboard(BABYLON, scene, '🎮 GPU RTX', '#4ADE80', [0.06, 0.14, 0.12], gpuNode);
      bindInspectable(gpuMeshes, {
        id: 'gpu',
        classroomId: 'hardware',
        stationId: stId,
        label: rm.components[3].label,
        role: rm.components[3].role,
        spec: rm.components[3].spec,
        focusPos: [pcX + 0.02, pcY + 0.44, pcZ + 0.08]
      });

      // 5) SSD M.2 NVMe GEN4 + ETIQUETA
      const nvmeNode = new BABYLON.TransformNode('hwNvmeNode', scene);
      nvmeNode.position.set(0.05, 0.56, -0.20);
      nvmeNode.parent = pcRoot;
      const nvmePlate = addBox(0.22, 0.058, 0.02, 0, -0.029, 0, mats.steel, false, nvmeNode, false, true);
      const nvmeLabel = addBox(0.13, 0.04, 0.01, -0.02, -0.02, 0.012, mats.copper, false, nvmeNode, false, true);
      const tagNvme = makeTagBillboard(BABYLON, scene, '💾 SSD NVMe', '#F59E0B', [0, 0.08, 0.06], nvmeNode);
      bindInspectable([nvmePlate, nvmeLabel], {
        id: 'nvme',
        classroomId: 'hardware',
        stationId: stId,
        label: rm.components[4].label,
        role: rm.components[4].role,
        spec: rm.components[4].spec,
        focusPos: [pcX + 0.05, pcY + 0.56, pcZ - 0.16]
      });

      // 6) FUENTE DE PODER 750W 80+ GOLD + CABLES TRENZADOS + ETIQUETA
      const psuNode = new BABYLON.TransformNode('hwPsuNode', scene);
      psuNode.position.set(0.26, 0.16, -0.04);
      psuNode.parent = pcRoot;
      const psuBox = addBox(0.35, 0.19, 0.3, 0, -0.095, 0, mats.anodizedBlack, false, psuNode, false, true);
      const psuDecal = addBox(0.25, 0.095, 0.014, 0, -0.048, 0.154, mats.gold, false, psuNode, false, true);
      const cableBlackMat = makePBR('hwCableMat', { color: '#334155', metallic: 0.22, roughness: 0.5 });
      const c24 = addTube([[0.12, 0.21, -0.04], [-0.28, 0.36, 0.04], [-0.28, 0.62, -0.18]], 0.019, cableBlackMat, pcRoot, true);
      const cGpu = addTube([[0.12, 0.21, 0.03], [-0.06, 0.31, 0.15], [-0.06, 0.43, 0.06]], 0.015, mats.gold, pcRoot, true);
      const tagPsu = makeTagBillboard(BABYLON, scene, '🔌 PSU 750W', '#FACC15', [0.04, 0.16, 0.14], psuNode);
      bindInspectable([psuBox, psuDecal, c24, cGpu], {
        id: 'psu',
        classroomId: 'hardware',
        stationId: stId,
        label: rm.components[5].label,
        role: rm.components[5].role,
        spec: rm.components[5].spec,
        focusPos: [pcX + 0.26, pcY + 0.18, pcZ]
      });

      // 7) CRISTAL TEMPLADO FRONTAL
      const glassNode = new BABYLON.TransformNode('hwGlassNode', scene);
      glassNode.position.set(0, 0.54, 0.29);
      glassNode.parent = pcRoot;
      const glassPanel = addBox(0.98, 0.94, 0.025, 0, -0.47, 0, mats.temperedGlass, false, glassNode, false, true);
      bindInspectable([glassPanel], {
        id: 'glass',
        classroomId: 'hardware',
        stationId: stId,
        label: rm.components[6].label,
        role: rm.components[6].role,
        spec: rm.components[6].spec,
        focusPos: [pcX, pcY + 0.54, pcZ + 0.28]
      });

      // Monitor Diagnóstico POST junto a la Torre
      const diagMonX = benchX + 1.1;
      const diagTex = createScreenDynamicTex(BABYLON, scene, 'hwDiagTex', 512, 340);
      addBox(1.22, 0.74, 0.06, diagMonX, pcY + 0.12, benchZ, mats.anodizedBlack, false);
      addCylinder(0.14, 0.16, diagMonX, pcY + 0.06, benchZ, mats.chrome, worldRoot, 10);
      addPlane(1.12, 0.64, diagMonX, pcY + 0.49, benchZ + 0.038, makeSignMat('hwDiagMat', diagTex, 0.72), worldRoot, 0);

      const pulsePowerOrb = addSphere(0.065, pcX, pcY + 0.2, pcZ, makePBR('hwPwrOrb', { color: '#FDE047', emissive: '#EAB308', emissiveInt: 2.2 }), worldRoot, 10, true);
      const pulseDataOrb = addSphere(0.065, pcX, pcY + 0.5, pcZ, makePBR('hwDatOrb', { color: '#38BDF8', emissive: '#0284C7', emissiveInt: 2.2 }), worldRoot, 10, true);
      pulsePowerOrb.isVisible = false;
      pulseDataOrb.isVisible = false;

      // Pedestal giratorio Placa Base ATX ampliada (con modelo HD placa-atx.glb + fallback procedural + colisión AABB)
      addCylinder(1.3, 0.92, -6.8, 0.46, -12.4, mats.steel, worldRoot, 16);
      addCollider(-7.5, -6.1, -13.1, -11.7, 0, 1.3, 'pedestal');
      const demoMbHolder = new BABYLON.TransformNode('demoMbHolder', scene);
      demoMbHolder.position.set(-6.8, 1.04, -12.4);
      demoMbHolder.parent = worldRoot;
      const demoMb = addBox(1.75, 1.48, 0.12, 0, 0, 0, mats.mbPcb, false, demoMbHolder, false, true);
      const demoRing = addTorus(1.15, 0.04, -6.8, 1.78, -12.4, rgbCyanMat, worldRoot, 20, null, true);
      loadGlbProp({
        file: 'placa-atx.glb',
        parent: demoMbHolder,
        position: [0, 0.42, 0],
        rotation: [Math.PI * 0.36, 0, 0],
        scale: 4.4,
        hideFallbackMeshes: [demoMb],
        inspectInfo: {
          id: 'mb',
          classroomId: 'hardware',
          stationId: stId,
          label: rm.components[0].label,
          role: rm.components[0].role,
          spec: rm.components[0].spec,
          focusPos: [-6.8, 1.35, -12.2]
        }
      });
      // Prop HD adicional en el mesón técnico: Tarjeta Gráfica GPU .GLB a escala de exposición
      loadGlbProp({
        file: 'tarjeta-grafica-gpu.glb',
        parent: worldRoot,
        position: [benchX + 1.1, pcY + 0.01, benchZ + 0.42],
        rotation: [0, 0.18, 0],
        scale: 1.9,
        inspectInfo: {
          id: 'gpu',
          classroomId: 'hardware',
          stationId: stId,
          label: rm.components[3].label,
          role: rm.components[3].role,
          spec: rm.components[3].spec,
          focusPos: [benchX + 1.1, pcY + 0.15, benchZ + 0.42]
        }
      });

      let hwExploded = false;
      let hwPowered = true;
      let hwRamRemoved = false;

      const baseOffsets = {
        glass: [0, 0.54, 0.29],
        gpu: [0.02, 0.44, -0.06],
        cpu: [0.06, 0.72, -0.17],
        ram: [-0.16, 0.71, -0.15],
        nvme: [0.05, 0.56, -0.20],
        psu: [0.26, 0.16, -0.04]
      };

      const tagsList = [tagCpu, tagRam, tagGpu, tagNvme, tagPsu];
      tagsList.forEach((tg) => { tg.isVisible = false; });

      function refreshHwScreen() {
        const ctx = diagTex.getContext();
        ctx.fillStyle = hwRamRemoved ? '#2B0909' : '#061B1A';
        ctx.fillRect(0, 0, 512, 340);
        ctx.strokeStyle = hwRamRemoved ? '#EF4444' : hwPowered ? '#10B981' : '#64748B';
        ctx.lineWidth = 10;
        ctx.strokeRect(5, 5, 502, 330);

        ctx.fillStyle = hwRamRemoved ? '#FCA5A5' : '#6EE7B7';
        ctx.font = '900 28px Segoe UI, sans-serif';
        ctx.fillText(hwRamRemoved ? '⚠️ ERROR BIOS POST: SIN RAM' : hwPowered ? '✅ BIOS POST 100% OK' : '⏸️ PC EN REPOSO', 24, 52);

        ctx.fillStyle = '#F8FAFC';
        ctx.font = '700 21px monospace';
        if (hwRamRemoved) {
          ctx.fillText('>> CÓDIGO: 3 PITIDOS CORTOS', 24, 118);
          ctx.fillText('>> FALLA: Módulos DDR5 ausentes', 24, 158);
          ctx.fillText('>> La CPU no puede iniciar sin RAM.', 24, 198);
          ctx.fillStyle = '#FDE047';
          ctx.fillText('Pulsa "Probar Falla" para reinstalar.', 24, 255);
        } else {
          ctx.fillText(`• CPU: 42°C | Cooler: ${hwPowered ? '1,850 RPM' : '0 RPM'}`, 24, 110);
          ctx.fillText(`• GPU RTX: 39°C | Triple-Fan ${hwPowered ? 'ON' : 'OFF'}`, 24, 148);
          ctx.fillText('• RAM DDR5: 64 GB Quad-Stick OK', 24, 186);
          ctx.fillText('• NVMe M.2: 7,400 MB/s | PSU: +12.0V', 24, 224);
          ctx.fillStyle = '#38BDF8';
          ctx.fillText(hwExploded ? '🔍 DESPIECE 3D ACTIVO (VER ETIQUETAS)' : '⚡ FLUJO: PSU → MB | NVMe → RAM → CPU → GPU', 24, 282);
        }
        diagTex.update();
      }
      refreshHwScreen();

      simControllers.hardware = (actionId) => {
        if (actionId === 'hw-explode') {
          hwExploded = !hwExploded;
          tagsList.forEach((tg) => { tg.isVisible = hwExploded; });
          refreshHwScreen();
          return hwExploded
            ? '🔍 Vista Explosiva activada: el cristal templado, GPU, CPU Cooler, RAM, NVMe y PSU se separan con etiquetas flotantes 3D.'
            : '🔧 Vista ensamblada: todas las piezas regresan a sus zócalos en la Placa Base.';
        }
        if (actionId === 'hw-power') {
          hwPowered = !hwPowered;
          refreshHwScreen();
          return hwPowered
            ? '⚡ PC encendida: ventiladores girando, energía 12V fluyendo desde la Fuente 80+ Gold y datos viajando NVMe → RAM → CPU → GPU.'
            : '⏸️ PC apagada: se detienen ventiladores y flujos de datos.';
        }
        if (actionId === 'hw-fault-ram') {
          hwRamRemoved = !hwRamRemoved;
          refreshHwScreen();
          return hwRamRemoved
            ? '⚠️ Falla simulada: los módulos RAM DDR5 salieron de su ranura. El monitor marca error POST (sin RAM no arranca el sistema).'
            : '✅ RAM DDR5 reinstalada correctamente en la Placa Base. POST OK.';
        }
        return '';
      };

      animatables.push((t, dt) => {
        const tgt = {
          glass: hwExploded ? [0, 0.54, 0.98] : baseOffsets.glass,
          gpu: hwExploded ? [0.02, 0.36, 0.48] : baseOffsets.gpu,
          cpu: hwExploded ? [0.06, 0.78, 0.38] : baseOffsets.cpu,
          ram: hwRamRemoved ? [-0.16, 1.12, 0.25] : hwExploded ? [-0.30, 0.80, 0.36] : baseOffsets.ram,
          nvme: hwExploded ? [0.05, 0.56, 0.18] : baseOffsets.nvme,
          psu: hwExploded ? [0.74, 0.16, 0.2] : baseOffsets.psu
        };
        const lerpNode = (node, arr) => {
          node.position.x += (arr[0] - node.position.x) * Math.min(1, dt * 6);
          node.position.y += (arr[1] - node.position.y) * Math.min(1, dt * 6);
          node.position.z += (arr[2] - node.position.z) * Math.min(1, dt * 6);
        };
        lerpNode(glassNode, tgt.glass);
        lerpNode(gpuNode, tgt.gpu);
        lerpNode(cpuNode, tgt.cpu);
        lerpNode(ramNode, tgt.ram);
        lerpNode(nvmeNode, tgt.nvme);
        lerpNode(psuNode, tgt.psu);

        if (hwPowered) {
          hwFans.forEach((f) => { f.rotation.z += dt * 11; });
          const phase = (t * 0.85) % 1;
          pulsePowerOrb.isVisible = true;
          pulsePowerOrb.position.set(
            pcX + 0.2 - phase * 0.46,
            pcY + 0.2 + Math.sin(phase * Math.PI) * 0.44,
            pcZ - phase * 0.14
          );
          if (!hwRamRemoved) {
            pulseDataOrb.isVisible = true;
            const seg = phase * 3;
            if (seg < 1) {
              pulseDataOrb.position.set(pcX + 0.05 - seg * 0.21, pcY + 0.56 + seg * 0.15, pcZ - 0.17);
            } else if (seg < 2) {
              const s = seg - 1;
              pulseDataOrb.position.set(pcX - 0.16 + s * 0.22, pcY + 0.71, pcZ - 0.16);
            } else {
              const s = seg - 2;
              pulseDataOrb.position.set(pcX + 0.06 - s * 0.04, pcY + 0.71 - s * 0.27, pcZ - 0.15 + s * 0.22);
            }
          } else {
            pulseDataOrb.isVisible = false;
          }
        } else {
          pulsePowerOrb.isVisible = false;
          pulseDataOrb.isVisible = false;
        }

        demoMbHolder.rotation.y = Math.sin(t * 0.7) * 0.32;
        demoRing.rotation.z = t * 0.9;
      });

      stations.push({
        id: stId,
        classroomId: 'hardware',
        kind: 'artifact',
        x: benchX + 0.1,
        y: 0,
        z: benchZ + 1.45,
        radius: 3.1,
        prompt: 'Inspeccionar Torre HD Abierta y Probar Flujo · Hardware',
        tag: 'PB-02 · ARQUITECTURA DE PC EN ALTA DEFINICIÓN',
        title: rm.propTitle,
        summary: rm.propSummary,
        room: rm
      });
    }

    // -----------------------------------------------------------------------
    // AULA 3 (PB-03): SISTEMAS OPERATIVOS (Reactor Planificador + Dual-Boot)
    // -----------------------------------------------------------------------
    {
      const rm = CLASSROOMS_META[2];
      addSmartboardAndTeacherDesk(rm, 10.6, -1);
      const stId = 'prop-so-terminals';

      const linuxTex = createSignTexture(BABYLON, scene, 'linuxDeskTex', {
        width: 512,
        height: 300,
        bg: '#0B1120',
        border: '#38BDF8',
        borderWidth: 10,
        eyebrow: 'bash$ htop · KERNEL LINUX',
        eyebrowColor: '#38BDF8',
        eyebrowSize: 24,
        title: 'PID 1024 · python3 · CPU 28%',
        color: '#4ADE80',
        fontSize: 30,
        subtitle: 'PID 2048 · nginx · Mem 14% · Estado: RUN',
        subColor: '#CBD5E1',
        subSize: 22
      });
      const winTex = createSignTexture(BABYLON, scene, 'winDeskTex', {
        width: 512,
        height: 300,
        bg: '#1E1B4B',
        border: '#A78BFA',
        borderWidth: 10,
        eyebrow: 'WINDOWS 11 · ADMINISTRADOR',
        eyebrowColor: '#C4B5FD',
        eyebrowSize: 24,
        title: 'CPU 34% · RAM 8.2 / 16 GB',
        color: '#FFFFFF',
        fontSize: 30,
        subtitle: 'Subprocesos activos: 142 · Prioridad Normal',
        subColor: '#DDD6FE',
        subSize: 22
      });
      const linuxMat = makeSignMat('linuxScrMat', linuxTex, 0.55);
      const winMat = makeSignMat('winScrMat', winTex, 0.55);

      [-22.6, -17.6].forEach((dx, idx) => {
        addBox(3.4, 0.08, 1.15, dx, 0.74, 6.8, mats.woodLight, true);
        addCylinder(0.08, 0.74, dx - 1.55, 0.37, 6.4, mats.darkFrame, worldRoot, 8);
        addCylinder(0.08, 0.74, dx + 1.55, 0.37, 6.4, mats.darkFrame, worldRoot, 8);
        addSwivelChair(dx - 0.8, 0, 5.9, Math.PI);
        addSwivelChair(dx + 0.8, 0, 5.9, Math.PI);

        const lMon = addBox(0.95, 0.55, 0.06, dx - 0.8, 0.88, 6.8, mats.anodizedBlack, false);
        addPlane(0.88, 0.49, dx - 0.8, 1.15, 6.76, linuxMat, worldRoot, Math.PI);
        const wMon = addBox(0.95, 0.55, 0.06, dx + 0.8, 0.88, 6.8, mats.anodizedBlack, false);
        addPlane(0.88, 0.49, dx + 0.8, 1.15, 6.76, winMat, worldRoot, Math.PI);
        if (idx === 0) {
          bindInspectable([lMon], { id: 'linuxpc', classroomId: 'sistemas-operativos', stationId: stId, label: rm.components[1].label, role: rm.components[1].role, spec: rm.components[1].spec, focusPos: [dx - 0.8, 1.15, 6.8] });
          bindInspectable([wMon], { id: 'winpc', classroomId: 'sistemas-operativos', stationId: stId, label: rm.components[2].label, role: rm.components[2].role, spec: rm.components[2].spec, focusPos: [dx + 0.8, 1.15, 6.8] });
        }
      });

      const totX = -26.0;
      const totZ = 6.8;
      const totBase = addCylinder(1.15, 0.45, totX + 0.4, 0.22, totZ, mats.anodizedBlack, worldRoot, 16);
      const totCol = addBox(0.42, 2.5, 3.6, totX, 0.2, totZ, mats.anodizedBlack, true);
      const kernelBars = [];
      const ramOrbs = [];
      for (let b = 0; b < 5; b++) {
        const barMat = makePBR(`kBar_${b}`, {
          color: b % 2 === 0 ? '#34D399' : '#38BDF8',
          emissive: b % 2 === 0 ? '#10B981' : '#0284C7',
          emissiveInt: 1.05
        });
        const bar = addCylinder(0.28, 1.3, totX + 0.36, 1.4, totZ - 1.2 + b * 0.6, barMat, worldRoot, 14, null, true);
        kernelBars.push({ mesh: bar, mat: barMat });

        const orb = addSphere(0.24, totX + 0.36, 2.35, totZ - 1.2 + b * 0.6, makePBR(`kOrb_${b}`, { color: '#FDE047', emissive: '#D97706', emissiveInt: 1.1 }), worldRoot, 10, true);
        ramOrbs.push(orb);
      }
      bindInspectable([totBase, totCol, ...kernelBars.map((k) => k.mesh), ...ramOrbs], {
        id: 'scheduler',
        classroomId: 'sistemas-operativos',
        stationId: stId,
        label: rm.components[0].label,
        role: rm.components[0].role,
        spec: rm.components[0].spec,
        focusPos: [totX + 0.36, 1.5, totZ]
      });

      let soLoad = 2;
      let soBlocked = false;
      simControllers['sistemas-operativos'] = (actionId) => {
        if (actionId === 'so-spawn') {
          soLoad = Math.min(5, soLoad + 1);
          soBlocked = false;
          return `➕ Nuevo proceso creado (${soLoad}/5 núcleos con carga activa en el Planificador del Kernel).`;
        }
        if (actionId === 'so-io') {
          soBlocked = !soBlocked;
          return soBlocked
            ? '⏳ Proceso esperando Disco (Estado: BLOQUEADO, color ámbar) mientras otros siguen en CPU.'
            : '⚡ Disco respondió: procesos vuelven a cola LISTO / EJECUCIÓN.';
        }
        if (actionId === 'so-clear') {
          soLoad = 1;
          soBlocked = false;
          return '🧹 Procesos secundarios cerrados y bloques de memoria RAM liberados.';
        }
        return '';
      };

      animatables.push((t) => {
        kernelBars.forEach((kb, idx) => {
          const active = idx < soLoad;
          const s = active ? (0.45 + 0.65 * Math.abs(Math.sin(t * 2.8 + idx * 0.8))) : 0.18;
          kb.mesh.scaling.y = s;
          kb.mat.emissiveColor = BABYLON.Color3.FromHexString(soBlocked && idx === soLoad - 1 ? '#F59E0B' : active ? '#10B981' : '#334155');
          ramOrbs[idx].isVisible = active;
          ramOrbs[idx].position.y = 2.3 + Math.sin(t * 3 + idx) * 0.1;
        });
      });

      stations.push({
        id: stId,
        classroomId: 'sistemas-operativos',
        kind: 'artifact',
        x: -19.5,
        y: 0,
        z: 5.5,
        radius: 3.1,
        prompt: 'Probar Planificador del Kernel y SO · Sist. Operativos',
        tag: 'PB-03 · KERNEL Y TERMINALES DUAL-BOOT',
        title: rm.propTitle,
        summary: rm.propSummary,
        room: rm
      });
    }

    // -----------------------------------------------------------------------
    // AULA 4 (PA-01): REDES (Racks 42U, Fibra, Router y Conector RJ45 T568B)
    // -----------------------------------------------------------------------
    {
      const rm = CLASSROOMS_META[3];
      const fy = 4.5;
      addSmartboardAndTeacherDesk(rm, -15.5, 1);
      const stId = 'prop-redes-rj45';

      const ledGreenMat = makePBR('netLedG', { color: '#4ADE80', emissive: '#22C55E', emissiveInt: 1.3 });
      const ledCyanMat = makePBR('netLedC', { color: '#38BDF8', emissive: '#0284C7', emissiveInt: 1.2 });
      const fiberMat = makePBR('netFiber', { color: '#FACC15', emissive: '#CA8A04', emissiveInt: 0.45 });

      const rackMeshes = [];
      [-24.6, -22.8, -21.0].forEach((rx) => {
        rackMeshes.push(addBox(1.3, 2.75, 1.15, rx, fy, -12.6, mats.anodizedBlack, true));
        rackMeshes.push(addBox(1.16, 2.45, 0.04, rx, fy + 0.15, -12.0, mats.temperedGlass, false, worldRoot, false));
        for (let u = 0; u < 6; u++) {
          rackMeshes.push(addBox(1.04, 0.1, 0.06, rx, fy + 0.55 + u * 0.36, -12.02, u % 2 === 0 ? ledGreenMat : ledCyanMat, false));
        }
      });
      rackMeshes.push(addBox(5.6, 0.12, 0.45, -22.8, fy + 2.9, -12.6, fiberMat, false));
      rackMeshes.push(addTube([[-21.0, fy + 2.8, -12.3], [-19.5, fy + 2.6, -10.5], [-18.2, fy + 0.95, -8.8]], 0.035, fiberMat));

      bindInspectable(rackMeshes, {
        id: 'rack',
        classroomId: 'redes',
        stationId: stId,
        label: rm.components[0].label,
        role: rm.components[0].role,
        spec: rm.components[0].spec,
        focusPos: [-22.8, fy + 1.5, -12.2]
      });

      addBox(3.8, 0.1, 1.35, -17.1, fy + 0.78, -8.8, mats.woodLight, true);
      addCylinder(0.08, 0.78, -18.8, fy + 0.39, -8.2, mats.darkFrame, worldRoot, 8);
      addCylinder(0.08, 0.78, -15.4, fy + 0.39, -8.2, mats.darkFrame, worldRoot, 8);
      addSwivelChair(-16.8, fy, -7.8, 0);

      const routerBody = addCylinder(0.75, 0.18, -18.2, fy + 0.97, -8.8, mats.anodizedBlack, worldRoot, 16);
      const routerLed = addTorus(0.62, 0.03, -18.2, fy + 1.07, -8.8, ledCyanMat, worldRoot, 18);
      const routerMeshes = [routerBody, routerLed];
      [-0.3, -0.1, 0.1, 0.3].forEach((ax) => {
        routerMeshes.push(addCylinder(0.045, 0.52, -18.2 + ax, fy + 1.28, -9.05, mats.darkFrame, worldRoot, 8));
      });
      bindInspectable(routerMeshes, {
        id: 'router',
        classroomId: 'redes',
        stationId: stId,
        label: rm.components[1].label,
        role: rm.components[1].role,
        spec: rm.components[1].spec,
        focusPos: [-18.2, fy + 1.0, -8.8]
      });
      // Sustituir cilindro procedural por modelo 3D real router.glb + servidor-2u.glb sobre la mesa conservando colisiones AABB
      loadGlbProp({
        file: 'router.glb',
        parent: worldRoot,
        position: [-18.2, fy + 0.88, -8.8],
        rotation: [0, 0, 0],
        scale: 3.1,
        hideFallbackMeshes: routerMeshes,
        inspectInfo: {
          id: 'router',
          classroomId: 'redes',
          stationId: stId,
          label: rm.components[1].label,
          role: rm.components[1].role,
          spec: rm.components[1].spec,
          focusPos: [-18.2, fy + 1.05, -8.8]
        }
      });
      loadGlbProp({
        file: 'servidor-2u.glb',
        parent: worldRoot,
        position: [-19.6, fy + 0.85, -11.4],
        rotation: [0, 0.25, 0],
        scale: 1.9,
        inspectInfo: {
          id: 'rack',
          classroomId: 'redes',
          stationId: stId,
          label: rm.components[0].label,
          role: rm.components[0].role,
          spec: rm.components[0].spec,
          focusPos: [-19.6, fy + 1.0, -11.4]
        }
      });

      const t568b = ['#FB923C', '#EA580C', '#86EFAC', '#2563EB', '#93C5FD', '#16A34A', '#D97706', '#78350F'];
      const rj45Body = addBox(0.65, 0.18, 0.45, -16.6, fy + 0.88, -8.7, mats.temperedGlass, false, worldRoot, false);
      const rj45Meshes = [rj45Body];
      const testerLeds = [];
      t568b.forEach((col, i) => {
        const wireMat = makePBR(`t568Wire_${i}`, { color: col, metallic: 0.1, roughness: 0.4 });
        rj45Meshes.push(addCylinder(0.036, 0.55, -16.82 + i * 0.065, fy + 0.97, -8.45, wireMat, worldRoot, 8, [Math.PI * 0.5, 0, 0]));
        const ledM = makePBR(`tLedMat_${i}`, { color: '#334155', emissive: '#064E3B', emissiveInt: 0.15 });
        addSphere(0.06, -15.8 + i * 0.095, fy + 1.08, -8.7, ledM, worldRoot, 10, true);
        testerLeds.push({ mat: ledM });
      });
      rj45Meshes.push(addBox(0.92, 0.16, 0.42, -15.48, fy + 0.88, -8.7, mats.steel, false));

      bindInspectable(rj45Meshes, {
        id: 'rj45',
        classroomId: 'redes',
        stationId: stId,
        label: rm.components[2].label,
        role: rm.components[2].role,
        spec: rm.components[2].spec,
        focusPos: [-16.3, fy + 1.0, -8.7]
      });

      const netOrb = addSphere(0.26, -16.5, fy + 1.1, -8.7, makePBR('netOrbMat', { color: '#38BDF8', emissive: '#0EA5E9', emissiveInt: 2.2 }), worldRoot, 10, true);
      netOrb.isVisible = false;

      let netPacketTimer = -1;
      let testerTimer = -1;
      simControllers.redes = (actionId) => {
        if (actionId === 'net-packet') {
          netPacketTimer = 0;
          return '📡 Paquete enviado: viaja desde la estación RJ45 → Router WAN → Fibra Óptica amarilla → Switch Core en Rack 42U.';
        }
        if (actionId === 'net-tester') {
          testerTimer = 0;
          return '🧪 Tester RJ45 activo: iluminando los 8 pines T568B en secuencia (1→8) para verificar continuidad sin cruces.';
        }
        return '';
      };

      animatables.push((t, dt) => {
        ledGreenMat.emissiveIntensity = 0.65 + 0.75 * Math.abs(Math.sin(t * 6.5));
        if (netPacketTimer >= 0) {
          netPacketTimer += dt * 0.65;
          netOrb.isVisible = true;
          if (netPacketTimer < 0.5) {
            const p = netPacketTimer * 2;
            netOrb.position.set(-16.5 - p * 1.7, fy + 1.1, -8.7);
          } else if (netPacketTimer <= 1.15) {
            const p = (netPacketTimer - 0.5) / 0.65;
            netOrb.position.set(-18.2 - p * 2.8, fy + 1.1 + Math.sin(p * Math.PI) * 1.65, -8.8 - p * 3.5);
          } else {
            netPacketTimer = -1;
            netOrb.isVisible = false;
          }
        }
        if (testerTimer >= 0) {
          testerTimer += dt * 4.5;
          const activeIdx = Math.floor(testerTimer);
          testerLeds.forEach((tl, idx) => {
            const on = idx === activeIdx;
            tl.mat.emissiveColor = BABYLON.Color3.FromHexString(on ? '#22C55E' : '#064E3B');
            tl.mat.emissiveIntensity = on ? 2.4 : 0.2;
          });
          if (activeIdx >= 9) testerTimer = -1;
        }
      });

      stations.push({
        id: stId,
        classroomId: 'redes',
        kind: 'artifact',
        x: -17.1,
        y: fy,
        z: -7.2,
        radius: 3.1,
        prompt: 'Inspeccionar Racks 42U, Router y Tester RJ45 · Redes',
        tag: 'PA-01 · TELECOMUNICACIONES HD',
        title: rm.propTitle,
        summary: rm.propSummary,
        room: rm
      });
    }

    // -----------------------------------------------------------------------
    // AULA 5 (PA-02): PROGRAMACIÓN (IDE Dual + Proyector Diagrama Flujo 3D)
    // -----------------------------------------------------------------------
    {
      const rm = CLASSROOMS_META[4];
      const fy = 4.5;
      addSmartboardAndTeacherDesk(rm, -15.5, 1);
      const stId = 'prop-prog-bugs';

      const ideTex = createScreenDynamicTex(BABYLON, scene, 'progIdeTex', 512, 320);
      function paintIde(xVal) {
        const ctx = ideTex.getContext();
        ctx.fillStyle = '#052E16';
        ctx.fillRect(0, 0, 512, 320);
        ctx.strokeStyle = '#4ADE80';
        ctx.lineWidth = 8;
        ctx.strokeRect(4, 4, 504, 312);
        ctx.fillStyle = '#86EFAC';
        ctx.font = 'bold 24px monospace';
        ctx.fillText(`x = ${xVal}`, 26, 56);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText('if x > 10:', 26, 102);
        ctx.fillStyle = xVal > 10 ? '#FDE047' : '#94A3B8';
        ctx.fillText('    print("Rama VERDADERO")', 26, 148);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText('else:', 26, 194);
        ctx.fillStyle = xVal <= 10 ? '#FDE047' : '#94A3B8';
        ctx.fillText('    print("Rama FALSO")', 26, 240);
        ctx.fillStyle = '#38BDF8';
        ctx.fillText(`>> Salida: ${xVal > 10 ? 'VERDADERO ✅' : 'FALSO 🟠'}`, 26, 292);
        ideTex.update();
      }
      paintIde(15);
      const ideMat = makeSignMat('progIdeMat', ideTex, 0.55);

      const ideMeshes = [];
      [-10.2, -5.2].forEach((px) => {
        addBox(3.0, 0.08, 1.1, px, fy + 0.74, -8.8, mats.wood, true);
        addCylinder(0.08, 0.74, px - 1.35, fy + 0.37, -8.35, mats.darkFrame, worldRoot, 8);
        addCylinder(0.08, 0.74, px + 1.35, fy + 0.37, -8.35, mats.darkFrame, worldRoot, 8);
        addSwivelChair(px, fy, -7.8, 0);

        const m1 = addBox(1.18, 0.65, 0.06, px - 0.68, fy + 0.88, -8.8, mats.anodizedBlack, false);
        addPlane(1.1, 0.58, px - 0.68, fy + 1.2, -8.76, ideMat, worldRoot, 0);
        const m2 = addBox(1.18, 0.65, 0.06, px + 0.68, fy + 0.88, -8.8, mats.anodizedBlack, false);
        addPlane(1.1, 0.58, px + 0.68, fy + 1.2, -8.76, ideMat, worldRoot, 0);
        ideMeshes.push(m1, m2);
      });
      bindInspectable(ideMeshes, {
        id: 'ide',
        classroomId: 'programacion',
        stationId: stId,
        label: rm.components[1].label,
        role: rm.components[1].role,
        spec: rm.components[1].spec,
        focusPos: [-7.6, fy + 1.15, -8.8]
      });

      const flX = -7.6;
      const flZ = -12.2;
      addCylinder(1.2, 0.85, flX, fy + 0.42, flZ, mats.anodizedBlack, worldRoot, 16);
      addCollider(flX - 0.7, flX + 0.7, flZ - 0.7, flZ + 0.7, fy, fy + 1.4, 'pedestal');

      const nodeStartMat = makePBR('fnStart', { color: '#4ADE80', emissive: '#16A34A', emissiveInt: 0.9 });
      const nodeCondMat = makePBR('fnCond', { color: '#38BDF8', emissive: '#0284C7', emissiveInt: 0.9 });
      const nodeTrueMat = makePBR('fnTrue', { color: '#22C55E', emissive: '#15803D', emissiveInt: 0.6 });
      const nodeFalseMat = makePBR('fnFalse', { color: '#FBBF24', emissive: '#D97706', emissiveInt: 0.6 });

      const nStart = addCylinder(0.5, 0.22, flX, fy + 2.45, flZ, nodeStartMat, worldRoot, 16);
      const nCond = BABYLON.MeshBuilder.CreateBox('flowDiamond', { size: 0.5 }, scene);
      nCond.material = nodeCondMat;
      nCond.position.set(flX, fy + 1.85, flZ);
      nCond.rotation.z = Math.PI * 0.25;
      nCond.parent = worldRoot;
      const nTrue = addBox(0.55, 0.25, 0.22, flX - 0.65, fy + 1.25, flZ, nodeTrueMat, false);
      const nFalse = addBox(0.55, 0.25, 0.22, flX + 0.65, fy + 1.25, flZ, nodeFalseMat, false);
      const flowCursor = addSphere(0.24, flX, fy + 2.45, flZ + 0.28, makePBR('flowCur', { color: '#FFFFFF', emissive: '#FDE047', emissiveInt: 2.2 }), worldRoot, 10, true);

      bindInspectable([nStart, nCond, nTrue, nFalse, flowCursor], {
        id: 'flow',
        classroomId: 'programacion',
        stationId: stId,
        label: rm.components[0].label,
        role: rm.components[0].role,
        spec: rm.components[0].spec,
        focusPos: [flX, fy + 1.85, flZ]
      });

      let runTrueBranch = true;
      let flowStepT = 0;
      simControllers.programacion = (actionId) => {
        if (actionId === 'prog-true') {
          runTrueBranch = true;
          flowStepT = 0;
          paintIde(15);
          return '▶️ Ejecutando x = 15: 15 > 10 es Verdadero ✅. El Rombo desvía el flujo hacia la rama verde izquierda.';
        }
        if (actionId === 'prog-false') {
          runTrueBranch = false;
          flowStepT = 0;
          paintIde(4);
          return '🔁 Ejecutando x = 4: 4 > 10 es Falso 🟠. El Rombo desvía el flujo hacia la rama ámbar derecha.';
        }
        return '';
      };

      animatables.push((t, dt) => {
        nCond.rotation.y = Math.sin(t * 1.1) * 0.35;
        flowStepT = (flowStepT + dt * 0.45) % 1;
        if (flowStepT < 0.35) {
          const p = flowStepT / 0.35;
          flowCursor.position.set(flX, fy + 2.45 - p * 0.6, flZ + 0.3);
        } else {
          const p = (flowStepT - 0.35) / 0.65;
          const dir = runTrueBranch ? -1 : 1;
          flowCursor.position.set(flX + dir * 0.65 * p, fy + 1.85 - p * 0.5, flZ + 0.3);
        }
      });

      stations.push({
        id: stId,
        classroomId: 'programacion',
        kind: 'artifact',
        x: flX,
        y: fy,
        z: flZ + 1.7,
        radius: 3.1,
        prompt: 'Probar Diagrama de Flujo 3D e IDE · Programación',
        tag: 'PA-02 · ALGORITMOS EN VIVO',
        title: rm.propTitle,
        summary: rm.propSummary,
        room: rm
      });
    }

    // -----------------------------------------------------------------------
    // AULA 6 (PA-03): CIBERSEGURIDAD (Puente SOC + Arco Firewall + Bóveda)
    // -----------------------------------------------------------------------
    {
      const rm = CLASSROOMS_META[5];
      const fy = 4.5;
      addSmartboardAndTeacherDesk(rm, 10.6, -1);
      const stId = 'prop-ciber-soc';

      const socTex = createScreenDynamicTex(BABYLON, scene, 'socSiemTex', 512, 300);
      let fwActive = true;
      function paintSoc(statusLine = 'Tráfico HTTPS 443 PERMITIDO · Amenazas bloqueadas: 100%') {
        const ctx = socTex.getContext();
        ctx.fillStyle = fwActive ? '#0F172A' : '#3B0A0A';
        ctx.fillRect(0, 0, 512, 300);
        ctx.strokeStyle = fwActive ? '#F59E0B' : '#EF4444';
        ctx.lineWidth = 10;
        ctx.strokeRect(5, 5, 502, 290);
        ctx.fillStyle = fwActive ? '#FDE047' : '#FCA5A5';
        ctx.font = '900 26px Segoe UI, sans-serif';
        ctx.fillText(fwActive ? '🛡️ SIEM · FIREWALL + MFA ACTIVO' : '🚨 ALERTA SOC · FIREWALL APAGADO', 24, 56);
        ctx.fillStyle = '#E2E8F0';
        ctx.font = '700 19px monospace';
        ctx.fillText(statusLine.slice(0, 40), 24, 128);
        ctx.fillText('Bóveda AES-256: ' + (fwActive ? 'PROTEGIDA ✅' : 'EXPUESTA ⚠️'), 24, 178);
        socTex.update();
      }
      paintSoc();
      const socMat = makeSignMat('socScreenMat', socTex, 0.65);

      addBox(5.2, 0.82, 1.2, -19.5, fy, 7.2, mats.anodizedBlack, true);
      addSwivelChair(-19.5, fy, 6.0, Math.PI);
      const socScreens = [];
      [-21.2, -19.5, -17.8].forEach((mx) => {
        socScreens.push(addBox(1.48, 0.88, 0.07, mx, fy + 0.95, 7.35, mats.darkFrame, false));
        addPlane(1.38, 0.78, mx, fy + 1.38, 7.3, socMat, worldRoot, Math.PI);
      });
      bindInspectable(socScreens, {
        id: 'soc',
        classroomId: 'ciberseguridad',
        stationId: stId,
        label: rm.components[0].label,
        role: rm.components[0].role,
        spec: rm.components[0].spec,
        focusPos: [-19.5, fy + 1.2, 7.2]
      });

      const fwX = -11.5;
      const fwZ = 6.8;
      const fwColL = addCylinder(0.32, 2.7, fwX - 1.3, fy + 1.35, fwZ, mats.darkFrame, worldRoot, 10);
      const fwColR = addCylinder(0.32, 2.7, fwX + 1.3, fy + 1.35, fwZ, mats.darkFrame, worldRoot, 10);
      addCollider(fwX - 1.5, fwX - 1.1, fwZ - 0.2, fwZ + 0.2, fy, fy + 2.7, 'fwcol');
      addCollider(fwX + 1.1, fwX + 1.5, fwZ - 0.2, fwZ + 0.2, fy, fy + 2.7, 'fwcol');
      const firewallLaserMat = makePBR('fwLaserMat', { color: '#38BDF8', emissive: '#0284C7', emissiveInt: 1.0, alpha: 0.42 });
      const fwBeam = addBox(2.4, 2.4, 0.12, fwX, fy + 0.2, fwZ, firewallLaserMat, false, worldRoot, false, true);
      const fwHeader = addBox(2.9, 0.26, 0.32, fwX, fy + 2.65, fwZ, mats.gold, false);
      bindInspectable([fwColL, fwColR, fwBeam, fwHeader], {
        id: 'firewall',
        classroomId: 'ciberseguridad',
        stationId: stId,
        label: rm.components[1].label,
        role: rm.components[1].role,
        spec: rm.components[1].spec,
        focusPos: [fwX, fy + 1.4, fwZ]
      });

      const vX = -11.5;
      const vZ = 8.6;
      const vaultPed = addCylinder(1.25, 0.95, vX, fy + 0.48, vZ, mats.steel, worldRoot, 16);
      addCollider(vX - 0.65, vX + 0.65, vZ - 0.65, vZ + 0.65, fy, fy + 1.3, 'vault');
      const lockCrystal = BABYLON.MeshBuilder.CreatePolyhedron('lockShield', { type: 1, size: 0.48 }, scene);
      lockCrystal.material = mats.gold;
      lockCrystal.position.set(vX, fy + 1.68, vZ);
      lockCrystal.parent = worldRoot;
      const vaultRing = addTorus(1.15, 0.04, vX, fy + 1.68, vZ, firewallLaserMat, worldRoot, 20, [Math.PI * 0.5, 0, 0], true);
      bindInspectable([vaultPed, lockCrystal, vaultRing], {
        id: 'vault',
        classroomId: 'ciberseguridad',
        stationId: stId,
        label: rm.components[2].label,
        role: rm.components[2].role,
        spec: rm.components[2].spec,
        focusPos: [vX, fy + 1.6, vZ]
      });

      const greenPacket = addSphere(0.24, fwX - 0.5, fy + 1.35, fwZ - 1.5, makePBR('secPktOk', { color: '#4ADE80', emissive: '#16A34A', emissiveInt: 2.0 }), worldRoot, 10, true);
      const redPacket = addSphere(0.26, fwX + 0.5, fy + 1.35, fwZ - 1.5, makePBR('secPktAtk', { color: '#F87171', emissive: '#DC2626', emissiveInt: 2.2 }), worldRoot, 10, true);
      greenPacket.isVisible = false;
      redPacket.isVisible = false;

      let attackSimT = -1;
      simControllers.ciberseguridad = (actionId) => {
        if (actionId === 'sec-toggle-fw') {
          fwActive = !fwActive;
          fwBeam.isVisible = fwActive;
          paintSoc(fwActive ? 'Escudo Firewall ACTIVO · Reglas estrictas' : 'PELIGRO: Escudo desactivado manualmente');
          return fwActive
            ? '🛡️ Firewall + MFA activados: las amenazas quedan bloqueadas en el arco láser.'
            : '🔓 Firewall desactivado: observa cómo un ataque llega hasta la bóveda.';
        }
        if (actionId === 'sec-attack') {
          attackSimT = 0;
          paintSoc(fwActive ? 'HTTPS (Verde) pasa · Ataque (Rojo) BLOQUEADO' : 'ALERTA: Paquete malicioso alcanzó Bóveda!');
          return fwActive
            ? '🚨 Simulación: el paquete verde (HTTPS) cruza limpio; el rojo (Fuerza Bruta) rebota contra el Escudo Firewall.'
            : '🚨 Simulación SIN firewall: ¡el paquete rojo atraviesa sin filtro y golpea la bóveda!';
        }
        return '';
      };

      animatables.push((t, dt) => {
        lockCrystal.rotation.y = -t * 1.2;
        vaultRing.rotation.z = t * 0.9;
        if (attackSimT >= 0) {
          attackSimT += dt * 0.7;
          greenPacket.isVisible = true;
          redPacket.isVisible = true;
          greenPacket.position.set(fwX - 0.45, fy + 1.35, 5.2 + Math.min(1, attackSimT) * 3.3);
          if (fwActive) {
            const zAtk = attackSimT < 0.45 ? 5.2 + (attackSimT / 0.45) * 1.45 : 6.65 - ((attackSimT - 0.45) / 0.55) * 2.1;
            redPacket.position.set(fwX + 0.45, fy + 1.35, zAtk);
          } else {
            redPacket.position.set(fwX + 0.45, fy + 1.35, 5.2 + Math.min(1, attackSimT) * 3.3);
          }
          if (attackSimT >= 1.1) {
            attackSimT = -1;
            greenPacket.isVisible = false;
            redPacket.isVisible = false;
          }
        }
      });

      stations.push({
        id: stId,
        classroomId: 'ciberseguridad',
        kind: 'artifact',
        x: -17.5,
        y: fy,
        z: 5.7,
        radius: 3.1,
        prompt: 'Operar SOC y Probar Escudo Firewall · Ciberseguridad',
        tag: 'PA-03 · SOC Y FORTALEZA DIGITAL HD',
        title: rm.propTitle,
        summary: rm.propSummary,
        room: rm
      });
    }

    // Límites perimetrales
    addCollider(-37.5, 37.5, 37.2, 38.2, -1, 15, 'boundary');
    addCollider(-37.5, 37.5, -18.5, -17.5, -1, 15, 'boundary');
    addCollider(-38.2, -37.2, -18.5, 38.2, -1, 15, 'boundary');
    addCollider(36.5, 37.5, -18.5, 38.2, -1, 15, 'boundary');

    // Congelar matrices del entorno estático para acelerar FPS notablemente ("gráficos HD pero ligeros")
    staticMeshes.forEach((m) => {
      try {
        m.computeWorldMatrix(true);
        m.freezeWorldMatrix();
      } catch (e) {}
    });

    function detectZone(x, y, z) {
      if (z > 11.4) {
        return {
          id: 'exterior',
          eyebrow: 'EXTERIOR · BABYLON.JS HD',
          name: 'Fachada Facultad de Informática y Electrónica (FIE)',
          sub: 'Entra por el Atrio de vidrio "FIE" a la derecha'
        };
      }
      if (x > 13.0) {
        return {
          id: 'atrio',
          eyebrow: y >= 2.3 ? 'PLANTA ALTA · BALCÓN Y ESCALERA' : 'PLANTA BAJA · HALL PRINCIPAL',
          name: 'Atrio Acristalado y Recepción FIE',
          sub: y >= 2.3 ? 'Camina al pasillo oeste hacia Redes, Programación y SOC' : 'Sube la escalera o avanza al pasillo de aulas PB'
        };
      }
      const floorIdx = y >= 2.3 ? 1 : 0;
      for (const rm of CLASSROOMS_META) {
        if (rm.floor !== floorIdx) continue;
        if (rm.doorPos[2] < 0 && z < -2.6) {
          if (rm.code.endsWith('01') && x < -13.5) {
            return { id: rm.id, eyebrow: `${rm.floorLabel.toUpperCase()} · AULA ${rm.code}`, name: rm.name, sub: 'Haz clic en cualquier modelo 3D o pulsa [E]' };
          }
          if (rm.code.endsWith('02') && x >= -13.5 && x <= -0.2) {
            return { id: rm.id, eyebrow: `${rm.floorLabel.toUpperCase()} · AULA ${rm.code}`, name: rm.name, sub: 'Haz clic en cualquier modelo 3D o pulsa [E]' };
          }
        }
        if (rm.doorPos[2] > 0 && z > 2.6 && x < -8.0) {
          return { id: rm.id, eyebrow: `${rm.floorLabel.toUpperCase()} · AULA ${rm.code}`, name: rm.name, sub: 'Haz clic en cualquier modelo 3D o pulsa [E]' };
        }
      }
      if (z > 2.6 && x >= -0.2) {
        return {
          id: 'mirador',
          eyebrow: floorIdx === 1 ? 'PLANTA ALTA · MIRADOR FIE' : 'PLANTA BAJA · GALERÍA ACRISTALADA',
          name: 'Torre de Cristal con Quiebravistas FIE',
          sub: 'Vista panorámica hacia los jardines y el monumento FIE'
        };
      }
      return {
        id: floorIdx === 1 ? 'pasillo-pa' : 'pasillo-pb',
        eyebrow: floorIdx === 1 ? 'PLANTA ALTA · PASILLO CENTRAL' : 'PLANTA BAJA · PASILLO CENTRAL',
        name: floorIdx === 1 ? 'Corredor de Redes, Programación y Ciberseguridad' : 'Corredor de Historia, Hardware y Sistemas Operativos',
        sub: 'Abre cualquier puerta con [E] y haz clic sobre los modelos HD'
      };
    }

    function getFloorHeightAt(x, z, currentY) {
      if (x >= stairZone.minX && x <= stairZone.maxX && z <= stairZone.zBottom + 0.35 && z >= stairZone.zTop - 0.35) {
        const t = Math.max(0, Math.min(1, (stairZone.zBottom - z) / (stairZone.zBottom - stairZone.zTop)));
        const rampY = t * stairZone.height;
        if (Math.abs(currentY - rampY) < 1.85 || currentY >= rampY - 0.4) {
          return rampY;
        }
      }
      const onMainUpperSlab = x >= -27.0 && x <= 13.05 && z >= -15.8 && z <= 11.0;
      const onAtriumLanding = x >= 13.0 && x <= 25.0 && z >= -15.8 && z <= -5.15;
      const onAtriumBridge = x >= 13.0 && x <= 18.25 && z >= -5.2 && z <= 2.6;
      if ((onMainUpperSlab || onAtriumLanding || onAtriumBridge) && currentY >= 3.45) {
        return 4.5;
      }
      return 0.0;
    }

    function disposeWorld() {
      try {
        worldRoot.dispose(false, true);
      } catch (e) {}
    }

    const teleports = [
      { id: 'exterior', label: '🌳 Exterior FIE', pos: [6.5, 0, 29.5], yaw: 0.14 },
      { id: 'atrio', label: '🏛️ Hall & Escalera', pos: [17.8, 0, 7.8], yaw: 0.35 },
      ...CLASSROOMS_META.map((r) => ({
        id: r.id,
        topicId: r.topicId,
        label: `${r.icon} ${r.shortName}`,
        pos: r.teleportPos,
        yaw: r.teleportYaw
      }))
    ];

    return {
      worldRoot,
      classrooms: CLASSROOMS_META,
      colliders,
      doors,
      stations,
      inspectables,
      simControllers,
      animatables,
      nightLights,
      teleports,
      stairZone,
      detectZone,
      getFloorHeightAt,
      disposeWorld
    };
  }

  window.TIQuest.CampusFIEWorld = {
    CLASSROOMS_META,
    buildCampusFIEWorld
  };
})();
