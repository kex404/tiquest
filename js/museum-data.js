// museum-data.js — Catálogo HD de Museo Interactivo TI Quest y Visor con Zoom / Ampliación
// Cubre las 6 áreas del temario: SO, Hardware HD, Historia, Redes, Programación y Ciberseguridad.

(function () {
  'use strict';

  window.TIQuest = window.TIQuest || {};

  const MUSEUM_CATEGORIES = [
    {
      id: 'os',
      icon: '🖥️',
      label: 'Sistemas Operativos',
      badge: 'Windows · Linux · Otros',
      accent: '#2563EB',
      intro: 'Catálogo completo de Windows, distribuciones Linux y otros sistemas con sus logotipos y escritorios reales. Ideal para estudiar antes de jugar "¿Qué distro es?" y "SO por Escritorio".'
    },
    {
      id: 'hardware',
      icon: '⚙️',
      label: 'Hardware Interno',
      badge: '6 componentes',
      accent: '#059669',
      intro: 'Fotografías reales macro de componentes internos. Haz clic sobre cualquier pieza para inspeccionar pines del socket, chips NAND, fases VRM y conectores.'
    },
    {
      id: 'historia',
      icon: '⏳',
      label: 'Historia y Reliquias',
      badge: '7 reliquias',
      accent: '#D97706',
      intro: 'Piezas reales de museos de informática y ciencia: desde el ábaco y la Pascalina de 1642 hasta la ENIAC, el primer ratón de madera, el Apple II y los disquetes magnéticos.'
    },
    {
      id: 'redes',
      icon: '🌐',
      label: 'Redes e Internet',
      badge: '5 exhibiciones',
      accent: '#0284C7',
      intro: 'La infraestructura física que conecta al planeta: módems telefónicos 56k, conectores RJ45, switches de rack empresariales, fibra óptica y centros de datos del CERN.'
    },
    {
      id: 'programacion',
      icon: '💻',
      label: 'Programación y Código',
      badge: '5 exhibiciones',
      accent: '#7C3AED',
      intro: 'Cómo evolucionó el arte de programar: tarjetas perforadas de 80 columnas, compiladores COBOL, terminales UNIX originales de Thompson y Ritchie, Python y editores modernos.'
    },
    {
      id: 'ciberseguridad',
      icon: '🛡️',
      label: 'Ciberseguridad',
      badge: '4 exhibiciones',
      accent: '#DC2626',
      intro: 'De las máquinas de rotores criptográficos a los firewalls modernos, Centros de Operaciones de Seguridad (SOC) y llaves físicas FIDO2 anti-phishing.'
    }
  ];

  // Exhibiciones del Museo de Sistemas Operativos (Windows, Linux y Otros con logos y escritorios reales)
  const OS_EXHIBITS = [
    // --- FAMILIA WINDOWS ---
    {
      id: 'os-win1',
      category: 'os',
      osFamily: 'windows',
      name: 'Windows 1.0',
      year: '1985',
      tag: 'Origen Gráfico MS-DOS',
      image: 'assets/museum/desk-win1.png',
      logo: '<img src="assets/windows/win1.svg" alt="" width="36" height="36" style="border-radius:8px;">',
      desc: 'Primera interfaz gráfica de 16 bits de Microsoft sobre MS-DOS con ventanas en mosaico, Calculadora, Paint y Bloc de notas.',
      inspectTips: 'Observa las ventanas en mosaico que no se superponían libremente y el Bloc de notas clásico.'
    },
    {
      id: 'os-win31',
      category: 'os',
      osFamily: 'windows',
      name: 'Windows 3.1',
      year: '1992',
      tag: 'Salto Multimedia 16-bit',
      soundId: 'win31',
      image: 'assets/museum/os-win31.png',
      logo: '<img src="assets/windows/win31.svg" alt="" width="36" height="36" style="border-radius:8px;">',
      desc: 'Popularizó el escritorio gráfico sobre MS-DOS con el Administrador de Programas, fuentes TrueType y audio digital Wave ("Tada.wav").',
      inspectTips: 'Observa las ventanas clásicas de grupos de iconos ("Main", "Accessories", "Games") sin botón Inicio todavía.'
    },
    {
      id: 'os-win95',
      category: 'os',
      osFamily: 'windows',
      name: 'Windows 95',
      year: '1995',
      tag: 'Revolución del Botón Inicio',
      soundId: 'win95',
      image: 'assets/museum/os-win95.png',
      logo: '<img src="assets/windows/win95.svg" alt="" width="36" height="36" style="border-radius:8px;">',
      desc: 'Introdujo la arquitectura de 32 bits, el botón "Inicio", la barra de tareas y Plug and Play. Sonido compuesto por Brian Eno.',
      inspectTips: 'Fíjate en la esquina inferior izquierda con el primer botón "Inicio / Start" y la ventana gris con barra azul.'
    },
    {
      id: 'os-win98',
      category: 'os',
      osFamily: 'windows',
      name: 'Windows 98',
      year: '1998',
      tag: 'Era USB y Web Integrada',
      soundId: 'win98',
      image: 'assets/museum/os-win98.png',
      logo: '<img src="assets/windows/win98.svg" alt="" width="36" height="36" style="border-radius:8px;">',
      desc: 'Consolidó el soporte nativo para puertos USB, discos grandes FAT32, soporte multimonitor e Internet Explorer integrado.',
      inspectTips: 'Distingue la barra de Inicio Rápido junto al botón Inicio y los degradados en las barras de título.'
    },
    {
      id: 'os-winxp',
      category: 'os',
      osFamily: 'windows',
      name: 'Windows XP',
      year: '2001',
      tag: 'Estética Luna & Núcleo NT',
      soundId: 'winxp',
      image: 'assets/museum/os-winxp.png',
      logo: '<img src="assets/windows/winxp.svg" alt="" width="36" height="36" style="border-radius:8px;">',
      desc: 'Unificó la estabilidad del kernel NT con el vibrante tema "Luna" (botón verde + barra azul) y la colina "Bliss".',
      inspectTips: 'Observa la icónica pradera verde con cielo azul y el menú Inicio de dos columnas.'
    },
    {
      id: 'os-winvista',
      category: 'os',
      osFamily: 'windows',
      name: 'Windows Vista',
      year: '2006',
      tag: 'Cristal Aero y Seguridad UAC',
      soundId: 'winvista',
      image: 'assets/museum/os-winvista.png',
      logo: '<img src="assets/windows/winvista.svg" alt="" width="36" height="36" style="border-radius:8px;">',
      desc: 'Estrenó transparencias 3D Aero Glass, orbe circular de Inicio, búsqueda instantánea y Control de Cuentas de Usuario (UAC).',
      inspectTips: 'Distingue los bordes translúcidos Aero Glass, los gadgets laterales y el orbe redondo de Inicio.'
    },
    {
      id: 'os-win7',
      category: 'os',
      osFamily: 'windows',
      name: 'Windows 7',
      year: '2009',
      tag: 'Superbar y Fluidez Clásica',
      soundId: 'win7',
      image: 'assets/museum/os-win7.png',
      logo: '<img src="assets/windows/win7.svg" alt="" width="36" height="36" style="border-radius:8px;">',
      desc: 'Refinó Vista añadiendo la Superbar con iconos anclables, vistas previas dinámicas, Aero Snap y bibliotecas.',
      inspectTips: 'Observa la barra inferior con botones cuadrados grandes agrupados y transparencias suaves.'
    },
    {
      id: 'os-win8',
      category: 'os',
      osFamily: 'windows',
      name: 'Windows 8 / 8.1',
      year: '2012',
      tag: 'Diseño Táctil Metro',
      image: 'assets/museum/desk-win8.png',
      logo: '<img src="assets/windows/win8.svg" alt="" width="36" height="36" style="border-radius:8px;">',
      desc: 'Apostó por interfaz táctil Metro y escritorio plano sin transparencias Aero Glass ni el botón Inicio clásico en Windows 8.',
      inspectTips: 'Distingue la barra de tareas plana sin brillo Aero y el estilo minimalista heredado en Windows 10.'
    },
    {
      id: 'os-win10',
      category: 'os',
      osFamily: 'windows',
      name: 'Windows 10',
      year: '2015',
      tag: 'Menú Híbrido y Fluent Design',
      soundId: 'win10',
      image: 'assets/museum/os-win10.png',
      logo: '<img src="assets/windows/win10.svg" alt="" width="36" height="36" style="border-radius:8px;">',
      desc: 'Combinó el menú Inicio clásico con Live Tiles, escritorios virtuales, DirectX 12 y subsistema Linux (WSL).',
      inspectTips: 'Observa el estilo plano moderno, cuadro de búsqueda inferior y centro de notificaciones.'
    },
    {
      id: 'os-win11',
      category: 'os',
      osFamily: 'windows',
      name: 'Windows 11',
      year: '2021',
      tag: 'Mica & Seguridad TPM 2.0',
      soundId: 'win11',
      image: 'assets/museum/os-win11.png',
      logo: '<img src="assets/windows/win11.svg" alt="" width="36" height="36" style="border-radius:8px;">',
      desc: 'Centró la barra de tareas con material translúcido Mica, esquinas redondeadas, Snap Layouts y chip de seguridad TPM 2.0.',
      inspectTips: 'Distingue el menú flotante centrado y la bandera azul simétrica de cuatro cuadrados.'
    },

    // --- FAMILIA LINUX (ESCRITORIOS + LOGOS DE DISTROS) ---
    {
      id: 'os-ubuntu',
      category: 'os',
      osFamily: 'linux',
      name: 'Ubuntu',
      year: '2004+',
      tag: 'Canonical · GNOME · Base Debian',
      soundId: 'ubuntu-classic',
      image: 'assets/museum/os-ubuntu.png',
      logo: '<img src="assets/os-logos/ubuntu.svg" alt="" width="36" height="36" style="border-radius:8px; background:#FFF1EC; padding:4px;">',
      desc: 'Una de las distribuciones más populares en escritorio, nube y servidores con lanzamientos LTS cada dos años.',
      inspectTips: 'Fíjate en el panel lateral izquierdo de aplicaciones, barra superior y su emblema naranja circular.'
    },
    {
      id: 'os-mint',
      category: 'os',
      osFamily: 'linux',
      name: 'Linux Mint',
      year: '2006+',
      tag: 'Escritorio Cinnamon · Base Ubuntu',
      soundId: 'linux-mint',
      image: 'assets/museum/os-mint.png',
      logo: '<img src="assets/os-logos/mint.svg" alt="" width="36" height="36" style="border-radius:8px; background:#EAF8DF; padding:4px;">',
      desc: 'Conocida por su facilidad de uso, diseño tradicional familiar y su icónico logotipo verde menta.',
      inspectTips: 'Observa el panel inferior tradicional y menú en la esquina izquierda ideal para quienes llegan desde Windows.'
    },
    {
      id: 'os-fedora',
      category: 'os',
      osFamily: 'linux',
      name: 'Fedora',
      year: '2003+',
      tag: 'Comunidad Red Hat · GNOME Puro',
      image: 'assets/desktops/07.webp',
      logo: '<img src="assets/os-logos/fedora.svg" alt="" width="36" height="36" style="border-radius:8px; background:#EFF6FF; padding:4px;">',
      desc: 'Integra tecnologías punteras como Wayland, PipeWire y escritorio GNOME limpio sin modificaciones pesadas.',
      inspectTips: 'Escritorio limpio con reloj superior centrado y logo azul con la "f" infinita.'
    },
    {
      id: 'os-debian',
      category: 'os',
      osFamily: 'linux',
      name: 'Debian',
      year: '1993+',
      tag: 'El Sistema Universal · APT',
      image: 'assets/desktops/08.webp',
      logo: '<img src="assets/os-logos/debian.svg" alt="" width="36" height="36" style="border-radius:8px; background:#FFF1F2; padding:4px;">',
      desc: 'Proyecto comunitario célebre por su estabilidad extrema; es la base de Ubuntu, Kali, MX Linux y muchas otras.',
      inspectTips: 'Distingue su inconfundible espiral roja y el fondo azul turquesa de sus ediciones estables.'
    },
    {
      id: 'os-kali',
      category: 'os',
      osFamily: 'linux',
      name: 'Kali Linux',
      year: '2013+',
      tag: 'Ciberseguridad & Pentesting',
      image: 'assets/desktops/09.webp',
      logo: '<img src="assets/os-logos/kali.svg" alt="" width="36" height="36" style="border-radius:8px; background:#EFF6FF; padding:4px;">',
      desc: 'Especializada en auditoría de seguridad ofensiva, análisis forense y pruebas de penetración con cientos de herramientas.',
      inspectTips: 'Reconocerás al instante la silueta de dragón sobre fondo azul profundo.'
    },
    {
      id: 'os-arch',
      category: 'os',
      osFamily: 'linux',
      name: 'Arch Linux',
      year: '2002+',
      tag: 'Rolling Release · Pacman · KISS',
      image: 'assets/museum/desk-arch.png',
      logo: '<img src="assets/os-logos/arch.svg" alt="" width="36" height="36" style="border-radius:8px; background:#ECFEFF; padding:4px;">',
      desc: 'Distribución minimalista de actualización continua donde el usuario construye su sistema desde terminal con Pacman y Arch Wiki.',
      inspectTips: 'Observa la terminal con fastfetch mostrando el ASCII de Arch Linux junto al entorno KDE Plasma.'
    },
    {
      id: 'os-manjaro',
      category: 'os',
      osFamily: 'linux',
      name: 'Manjaro',
      year: '2011+',
      tag: 'Base Arch · Xfce / KDE / GNOME',
      image: 'assets/desktops/16.webp',
      logo: '<img src="assets/os-logos/manjaro.svg" alt="" width="36" height="36" style="border-radius:8px; background:#ECFDF5; padding:4px;">',
      desc: 'Acerca la potencia Rolling Release de Arch Linux con instalador gráfico amigable y gestores de controladores.',
      inspectTips: 'Fíjate en la franja diagonal verde y oscura en el escritorio y el logotipo geométrico M.'
    },
    {
      id: 'os-cachy',
      category: 'os',
      osFamily: 'linux',
      name: 'CachyOS',
      year: '2022+',
      tag: 'Base Arch · Optimizada CPU',
      image: 'assets/museum/desk-cachy.png',
      logo: '<img src="assets/os-logos/cachy.svg" alt="" width="36" height="36" style="border-radius:8px; background:#F0FDFA; padding:4px;">',
      desc: 'Compila paquetes y kernel optimizados para procesadores modernos x86-64-v3/v4 logrando gran fluidez.',
      inspectTips: 'Observa su escritorio oscuro pulido con paleta verde turquesa.'
    },
    {
      id: 'os-popos',
      category: 'os',
      osFamily: 'linux',
      name: 'Pop!_OS',
      year: '2017+',
      tag: 'System76 · IA & Mosaico Automático',
      image: 'assets/museum/desk-popos.png',
      logo: '<img src="assets/os-logos/popos.svg" alt="" width="36" height="36" style="border-radius:8px; background:#ECFEFF; padding:4px;">',
      desc: 'Creada por System76 pensando en ingeniería, ciencia de datos y gaming con organización automática de ventanas en mosaico.',
      inspectTips: 'Escritorio con panel superior oscuro, dock lateral y el emblema turquesa P! de fondo.'
    },
    {
      id: 'os-elementary',
      category: 'os',
      osFamily: 'linux',
      name: 'elementary OS',
      year: '2011+',
      tag: 'Escritorio Pantheon · Minimalista',
      image: 'assets/desktops/10.webp',
      logo: '<img src="assets/os-logos/elementary.svg" alt="" width="36" height="36" style="border-radius:8px; background:#EFF6FF; padding:4px;">',
      desc: 'Cuida al detalle la coherencia estética con su entorno propio Pantheon, dock inferior y barra superior fina.',
      inspectTips: 'Barra superior delgada sobre valle montañoso y dock inferior centrado.'
    },
    {
      id: 'os-raspberry',
      category: 'os',
      osFamily: 'linux',
      name: 'Raspberry Pi OS',
      year: '2012+',
      tag: 'ARM SBC · Base Debian',
      image: 'assets/desktops/11.webp',
      logo: '<img src="assets/os-logos/raspberry.svg" alt="" width="36" height="36" style="border-radius:8px; background:#FFF1F2; padding:4px;">',
      desc: 'Sistema oficial ligero diseñado para placas educativas Raspberry Pi en arquitectura ARM y proyectos de electrónica.',
      inspectTips: 'Menú superior izquierdo con el icono de frambuesa roja sobre escritorio ligero.'
    },
    {
      id: 'os-zorin',
      category: 'os',
      osFamily: 'linux',
      name: 'Zorin OS',
      year: '2009+',
      tag: 'Transición Visual Windows / Mac',
      image: 'assets/desktops/13.webp',
      logo: '<img src="assets/os-logos/zorin.svg" alt="" width="36" height="36" style="border-radius:8px; background:#EFF6FF; padding:4px;">',
      desc: 'Permite cambiar la disposición del escritorio con un clic para que usuarios nuevos se sientan como en casa.',
      inspectTips: 'Menú oscuro inferior sobre montañas y su emblemático hexágono Z azul.'
    },
    {
      id: 'os-kubuntu',
      category: 'os',
      osFamily: 'linux',
      name: 'Kubuntu',
      year: '2005+',
      tag: 'Ubuntu + KDE Plasma',
      image: 'assets/desktops/15.webp',
      logo: '<img src="assets/os-logos/kubuntu.svg" alt="" width="36" height="36" style="border-radius:8px; background:#EFF6FF; padding:4px;">',
      desc: 'Combina la base estable de Ubuntu con el entorno altamente personalizable KDE Plasma y aplicaciones Qt.',
      inspectTips: 'Lanzador inferior estilo tradicional con logo azul de engranaje y tres puntos.'
    },
    {
      id: 'os-xubuntu',
      category: 'os',
      osFamily: 'linux',
      name: 'Xubuntu',
      year: '2006+',
      tag: 'Ubuntu + Xfce Ligero',
      image: 'assets/desktops/17.webp',
      logo: '<img src="assets/os-logos/xubuntu.svg" alt="" width="36" height="36" style="border-radius:8px; background:#EFF6FF; padding:4px;">',
      desc: 'Sabor oficial con el veloz entorno Xfce pensado para rendir fluido incluso en equipos con poca RAM.',
      inspectTips: 'Panel superior limpio, franjas oblicuas y el característico emblema del ratón azul.'
    },
    {
      id: 'os-mate',
      category: 'os',
      osFamily: 'linux',
      name: 'Ubuntu MATE',
      year: '2014+',
      tag: 'Ubuntu + Escritorio Clásico GNOME 2',
      image: 'assets/desktops/18.webp',
      logo: '<img src="assets/os-logos/ubuntu.svg" alt="" width="36" height="36" style="border-radius:8px; background:#ECFDF5; padding:4px;">',
      desc: 'Conserva la ergonomía clásica de dos paneles superior e inferior con bajo consumo de recursos.',
      inspectTips: 'Polígonos verdes en el fondo, emblema circular verde y barras superior e inferior.'
    },
    {
      id: 'os-opensuse',
      category: 'os',
      osFamily: 'linux',
      name: 'openSUSE Leap',
      year: '2005+',
      tag: 'Alemania · Camaleón Geeko · YaST',
      image: 'assets/desktops/19.webp',
      logo: '<img src="assets/os-logos/opensuse.svg" alt="" width="36" height="36" style="border-radius:8px; background:#ECFDF5; padding:4px;">',
      desc: 'Famosa por su mascota camaleón Geeko, la herramienta administrativa YaST y snapshots automáticos Btrfs.',
      inspectTips: 'Fíjate en el panel con el icono del camaleón verde y el fondo geométrico verde.'
    },
    {
      id: 'os-mxlinux',
      category: 'os',
      osFamily: 'linux',
      name: 'MX Linux',
      year: '2014+',
      tag: 'Base Debian + antiX · Ligera',
      image: 'assets/desktops/20.webp',
      logo: '<img src="assets/os-logos/mxlinux.svg" alt="" width="36" height="36" style="border-radius:8px; background:#F8FAFC; padding:4px;">',
      desc: 'Surgida de antiX y MEPIS, combina gran velocidad con las prácticas utilidades gráficas MX Tools.',
      inspectTips: 'Reconocible por el panel lateral/reloj vertical a la derecha y logo de pirámides.'
    },
    {
      id: 'os-deepin',
      category: 'os',
      osFamily: 'linux',
      name: 'Deepin',
      year: '2004+',
      tag: 'Base Debian · Escritorio DDE',
      image: 'assets/desktops/21.webp',
      logo: '<img src="assets/os-logos/deepin.svg" alt="" width="36" height="36" style="border-radius:8px; background:#EFF6FF; padding:4px;">',
      desc: 'Reconocida internacionalmente por el pulido visual de su Deepin Desktop Environment (DDE) y dock elegante.',
      inspectTips: 'Pliegues azules y barra dock inferior translúcida centrada.'
    },
    {
      id: 'os-solus',
      category: 'os',
      osFamily: 'linux',
      name: 'Solus',
      year: '2015+',
      tag: 'Independiente · Budgie + Raven',
      image: 'assets/desktops/22.webp',
      logo: '<img src="assets/os-logos/solus.svg" alt="" width="36" height="36" style="border-radius:8px; background:#EFF6FF; padding:4px;">',
      desc: 'Distribución independiente creadora del escritorio Budgie con su panel lateral Raven para calendario y audio.',
      inspectTips: 'Panel lateral de calendario y notificaciones a la derecha sobre ondas azules.'
    },
    {
      id: 'os-tails',
      category: 'os',
      osFamily: 'linux',
      name: 'Tails',
      year: '2009+',
      tag: 'Amnésica · USB Live · Red Tor',
      image: 'assets/desktops/23.webp',
      logo: '<img src="assets/os-logos/tails.svg" alt="" width="36" height="36" style="border-radius:8px; background:#F5F3FF; padding:4px;">',
      desc: 'Arranca desde memoria USB sin dejar rastro en disco y dirige todo el tráfico de red a través de Tor.',
      inspectTips: 'Navegador Tor con pantalla púrpura bajo barra superior oscura.'
    },
    {
      id: 'os-puppy',
      category: 'os',
      osFamily: 'linux',
      name: 'Puppy Linux',
      year: '2003+',
      tag: 'Ultraligera · Carga en RAM',
      image: 'assets/desktops/27.webp',
      logo: '<span style="font-size:24px;">🐶</span>',
      desc: 'Tan liviana que se carga por completo en la memoria RAM para revivir computadoras antiguas a toda velocidad.',
      inspectTips: 'Iconos de utilidades en cuadrícula clásica en la parte superior del escritorio.'
    },
    {
      id: 'os-pepper',
      category: 'os',
      osFamily: 'linux',
      name: 'Peppermint OS',
      year: '2010+',
      tag: 'Ligera · Aplicaciones Web + Locales',
      image: 'assets/desktops/28.webp',
      logo: '<span style="font-size:24px;">🍃</span>',
      desc: 'Diseñada para ser rápida y combinar aplicaciones nativas livianas con accesos directos web ICE.',
      inspectTips: 'Menú clásico de dos columnas en la esquina inferior izquierda.'
    },
    {
      id: 'os-ubuntustudio',
      category: 'os',
      osFamily: 'linux',
      name: 'Ubuntu Studio',
      year: '2007+',
      tag: 'Creación Multimedia · Audio y Video',
      image: 'assets/desktops/29.webp',
      logo: '<img src="assets/os-logos/ubuntu.svg" alt="" width="36" height="36" style="border-radius:8px; background:#EFF6FF; padding:4px;">',
      desc: 'Preconfigurada con kernel de baja latencia y herramientas libres para producción musical, gráficos y edición.',
      inspectTips: 'Nebulosa azul grisácea y barra superior de aplicaciones creativas.'
    },
    {
      id: 'os-q4os',
      category: 'os',
      osFamily: 'linux',
      name: 'Q4OS',
      year: '2013+',
      tag: 'Base Debian · Escritorio Trinity',
      image: 'assets/desktops/30.webp',
      logo: '<span style="font-size:24px;">💠</span>',
      desc: 'Famosa por su edición Trinity derivada de KDE 3, capaz de funcionar con fluidez en hardware veterano.',
      inspectTips: 'Ventanas claras tradicionales y menú clásico de dos columnas sobre azul grisáceo.'
    },
    {
      id: 'os-redhat',
      category: 'os',
      osFamily: 'linux',
      name: 'Red Hat (RHEL)',
      year: '2000+',
      tag: 'Empresarial · RPM · Servidores',
      image: 'assets/museum/desk-redhat.png',
      logo: '<img src="assets/os-logos/redhat.svg" alt="" width="36" height="36" style="border-radius:8px; background:#FEF2F2; padding:4px;">',
      desc: 'Estándar corporativo mundial en centros de datos críticos con soporte empresarial y certificación comercial.',
      inspectTips: 'Escritorio Workstation limpio orientado a servidores y estaciones corporativas.'
    },
    {
      id: 'os-rocky',
      category: 'os',
      osFamily: 'linux',
      name: 'Rocky Linux',
      year: '2021+',
      tag: 'Servidor · 1:1 Compatible RHEL',
      image: 'assets/museum/desk-rocky.png',
      logo: '<img src="assets/os-logos/rocky.svg" alt="" width="36" height="36" style="border-radius:8px; background:#ECFDF5; padding:4px;">',
      desc: 'Creada por el fundador original de CentOS para mantener compatibilidad binaria gratuita con Red Hat Enterprise.',
      inspectTips: 'Interfaz GNOME empresarial con el emblema de montaña geométrica verde.'
    },
    {
      id: 'os-alma',
      category: 'os',
      osFamily: 'linux',
      name: 'AlmaLinux',
      year: '2021+',
      tag: 'Servidor Empresarial Comunitario',
      image: 'assets/museum/desk-alma.png',
      logo: '<img src="assets/os-logos/alma.svg" alt="" width="36" height="36" style="border-radius:8px; background:#EFF6FF; padding:4px;">',
      desc: 'Distribución comunitaria 1:1 compatible con RHEL muy extendida en alojamiento web y nubes.',
      inspectTips: 'Escritorio Workstation moderno sobre base empresarial comunitaria.'
    },
    {
      id: 'os-garuda',
      category: 'os',
      osFamily: 'linux',
      name: 'Garuda Linux',
      year: '2020+',
      tag: 'Base Arch · Gaming & Btrfs',
      image: 'assets/museum/desk-garuda.png',
      logo: '<img src="assets/os-logos/garuda.svg" alt="" width="36" height="36" style="border-radius:8px; background:#F5F3FF; padding:4px;">',
      desc: 'Optimizada para gaming y rendimiento gráfico con instantáneas automáticas Btrfs para revertir cambios.',
      inspectTips: 'Inconfundible estilo neón Dragonized con dock inferior y colores vibrantes.'
    },
    {
      id: 'os-steamos',
      category: 'os',
      osFamily: 'linux',
      name: 'SteamOS',
      year: '2013+',
      tag: 'Valve · Arch + Capa Proton',
      image: 'assets/museum/desk-steamos.png',
      logo: '<img src="assets/os-logos/steamos.svg" alt="" width="36" height="36" style="border-radius:8px; background:#EFF6FF; padding:4px;">',
      desc: 'Sistema que impulsa la consola Steam Deck traduciendo juegos de Windows a Linux al instante con Proton.',
      inspectTips: 'Entorno de escritorio KDE Plasma usado en modo PC en SteamOS.'
    },
    {
      id: 'os-nixos',
      category: 'os',
      osFamily: 'linux',
      name: 'NixOS',
      year: '2003+',
      tag: 'Declarativa e Inmutable',
      image: 'assets/museum/desk-nixos.png',
      logo: '<img src="assets/os-logos/nixos.svg" alt="" width="36" height="36" style="border-radius:8px; background:#EFF6FF; padding:4px;">',
      desc: 'Todo el sistema se describe en un archivo de configuración reproducible, permitiendo retroceder al instante.',
      inspectTips: 'Instalador gráfico Calamares / escritorio Plasma de NixOS.'
    },
    {
      id: 'os-alpine',
      category: 'os',
      osFamily: 'linux',
      name: 'Alpine Linux',
      year: '2005+',
      tag: 'Contenedores Docker · ~5 MB',
      image: 'assets/museum/desk-alpine.png',
      logo: '<img src="assets/os-logos/alpine.svg" alt="" width="36" height="36" style="border-radius:8px; background:#EFF6FF; padding:4px;">',
      desc: 'Minimalista y segura con musl libc y BusyBox; imagen base favorita para contenedores en la nube.',
      inspectTips: 'Escritorio Xfce ligero funcionando sobre Alpine Linux.'
    },
    {
      id: 'os-gentoo',
      category: 'os',
      osFamily: 'linux',
      name: 'Gentoo Linux',
      year: '2000+',
      tag: 'Compilación desde Fuente · Portage',
      image: 'assets/museum/desk-gentoo.png',
      logo: '<img src="assets/os-logos/gentoo.svg" alt="" width="36" height="36" style="border-radius:8px; background:#F5F3FF; padding:4px;">',
      desc: 'Permite compilar prácticamente todo el software a medida mediante banderas USE según tu procesador.',
      inspectTips: 'Sesión Live GUI de Gentoo con KDE Plasma y su emblema en Información del sistema.'
    },
    {
      id: 'os-endeavour',
      category: 'os',
      osFamily: 'linux',
      name: 'EndeavourOS',
      year: '2019+',
      tag: 'Base Arch · Fiel a Terminal',
      image: 'assets/museum/desk-endeavour.png',
      logo: '<img src="assets/os-logos/endeavour.svg" alt="" width="36" height="36" style="border-radius:8px; background:#FAF5FF; padding:4px;">',
      desc: 'Sucesora espiritual de Antergos que ofrece una instalación rápida manteniendo casi intacta la experiencia Arch.',
      inspectTips: 'Escritorio espacial púrpura característico con ventana de bienvenida.'
    },
    {
      id: 'os-parrot',
      category: 'os',
      osFamily: 'linux',
      name: 'Parrot Security',
      year: '2013+',
      tag: 'Auditoría, Forense y Privacidad',
      image: 'assets/museum/desk-parrot.png',
      logo: '<img src="assets/os-logos/parrot.svg" alt="" width="36" height="36" style="border-radius:8px; background:#ECFEFF; padding:4px;">',
      desc: 'Suite ligera basada en Debian enfocada en pruebas de penetración, desarrollo seguro y privacidad.',
      inspectTips: 'Escritorio MATE oscuro con su fondo cian geométrico y herramientas de seguridad.'
    },
    {
      id: 'os-lubuntu',
      category: 'os',
      osFamily: 'linux',
      name: 'Lubuntu',
      year: '2009+',
      tag: 'Ubuntu + LXQt Ultraligero',
      image: 'assets/museum/desk-lubuntu.jpg',
      logo: '<img src="assets/os-logos/lubuntu.svg" alt="" width="36" height="36" style="border-radius:8px; background:#EFF6FF; padding:4px;">',
      desc: 'Diseñada para consumir poquísima memoria RAM y dar segunda vida a laptops modestas.',
      inspectTips: 'Panel limpio del entorno LXQt con muy bajo consumo de memoria.'
    },

    // --- OTROS SISTEMAS (APPLE, MÓVILES, BSD Y ALTERNATIVOS) ---
    {
      id: 'os-macos',
      category: 'os',
      osFamily: 'otros',
      name: 'macOS (Apple OS X)',
      year: '2001+',
      tag: 'Arquitectura UNIX & Dock Aqua',
      soundId: 'mac-chime',
      image: 'assets/museum/os-macos.png',
      logo: '<img src="assets/os-logos/macos.svg" alt="" width="36" height="36" style="border-radius:8px; background:#F1F5F9; padding:4px;">',
      desc: 'Construido sobre núcleo Darwin/BSD certificado UNIX con barra global superior, Dock inferior y controles semáforo.',
      inspectTips: 'Observa los tres círculos rojo/amarillo/verde arriba a la izquierda de cada ventana y el Dock inferior.'
    },
    {
      id: 'os-android',
      category: 'os',
      osFamily: 'otros',
      name: 'Android (AOSP / Google)',
      year: '2008+',
      tag: 'Plataforma Móvil sobre Linux',
      soundId: 'android',
      image: 'assets/museum/os-android.png',
      logo: '<img src="assets/os-logos/android.svg" alt="" width="36" height="36" style="border-radius:8px; background:#DCFCE7; padding:4px;">',
      desc: 'Sistema operativo móvil de núcleo Linux presente en miles de millones de teléfonos, tabletas y televisores.',
      inspectTips: 'Distingue su interfaz táctil con widgets, cuadrícula adaptable y botones de navegación.'
    },
    {
      id: 'os-ios',
      category: 'os',
      osFamily: 'otros',
      name: 'iOS (Apple iPhone)',
      year: '2007+',
      tag: 'Ecosistema Móvil Táctil y Seguro',
      soundId: 'mac-chime',
      image: 'assets/museum/os-ios.png',
      logo: '<svg width="36" height="36" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="9" fill="#E0F2FE"/><rect x="13" y="7" width="14" height="26" rx="3.5" fill="#1E3538"/><rect x="15" y="10" width="10" height="19" rx="1.5" fill="#38BDF8"/><circle cx="20" cy="31" r="1" fill="#FFF"/></svg>',
      desc: 'Derivado de macOS optimizado para pantallas multitáctiles y chips Apple Silicon ARM con aislamiento estricto entre apps.',
      inspectTips: 'Analiza sus controles encapsulados, dock inferior redondeado y aislamiento de seguridad por app.'
    },
    {
      id: 'os-chromium',
      category: 'os',
      osFamily: 'otros',
      name: 'ChromiumOS',
      year: '2009+',
      tag: 'Base Abierta de ChromeOS',
      image: 'assets/desktops/12.webp',
      logo: '<span style="font-size:24px;">🌐</span>',
      desc: 'Sistema centrado en el navegador web y aplicaciones en la nube sobre el que se construyen los Chromebook.',
      inspectTips: 'Un navegador domina la pantalla sobre la estantería inferior minimalista de accesos.'
    },
    {
      id: 'os-reactos',
      category: 'os',
      osFamily: 'otros',
      name: 'ReactOS',
      year: '1998+',
      tag: 'Clon Libre Compatible NT',
      image: 'assets/desktops/14.webp',
      logo: '<span style="font-size:24px;">⚛️</span>',
      desc: 'Proyecto de código abierto escrito desde cero para ejecutar programas y controladores clásicos de Windows NT.',
      inspectTips: 'Iconos clásicos alineados a la izquierda y barra tradicional sobre fondo espacial.'
    },
    {
      id: 'os-haiku',
      category: 'os',
      osFamily: 'otros',
      name: 'Haiku',
      year: '2001+',
      tag: 'Inspirado en BeOS',
      image: 'assets/desktops/24.webp',
      logo: '<span style="font-size:24px;">🍃</span>',
      desc: 'Sistema operativo libre rápido y ligero diseñado para computación personal siguiendo el legado del mítico BeOS.',
      inspectTips: 'Inconfundibles ventanas de archivos con pestaña superior amarilla y barra vertical Deskbar.'
    },
    {
      id: 'os-freedos',
      category: 'os',
      osFamily: 'otros',
      name: 'FreeDOS',
      year: '1994+',
      tag: 'Compatible Clásico MS-DOS',
      image: 'assets/desktops/25.webp',
      logo: '<span style="font-size:24px;">💾</span>',
      desc: 'Implementación libre completa de DOS usada para ejecutar software heredado, actualizaciones de BIOS y juegos retro.',
      inspectTips: 'Editor de texto azul clásico con menús dibujados mediante caracteres ASCII.'
    },
    {
      id: 'os-ghostbsd',
      category: 'os',
      osFamily: 'otros',
      name: 'GhostBSD',
      year: '2009+',
      tag: 'Familia FreeBSD · Escritorio',
      image: 'assets/desktops/26.webp',
      logo: '<img src="assets/os-logos/freebsd.svg" alt="" width="36" height="36" style="border-radius:8px; background:#FEF2F2; padding:4px;">',
      desc: 'Variante amigable basada en FreeBSD que ofrece escritorio MATE listo para usar con el avanzado sistema de archivos ZFS.',
      inspectTips: 'Menú tradicional y paisaje costero al atardecer.'
    },
    {
      id: 'os-freebsd',
      category: 'os',
      osFamily: 'otros',
      name: 'FreeBSD',
      year: '1993+',
      tag: 'UNIX BSD · ZFS & Jails',
      image: 'assets/museum/desk-freebsd.png',
      logo: '<img src="assets/os-logos/freebsd.svg" alt="" width="36" height="36" style="border-radius:8px; background:#FEF2F2; padding:4px;">',
      desc: 'Sistema UNIX libre célebre por su altísimo rendimiento de red, sistema ZFS y base de plataformas como PlayStation o Netflix.',
      inspectTips: 'Pantalla clásica de consola/arranque Beastie de FreeBSD.'
    },
    {
      id: 'os-openbsd',
      category: 'os',
      osFamily: 'otros',
      name: 'OpenBSD',
      year: '1995+',
      tag: 'Seguridad Proactiva · OpenSSH',
      image: 'assets/museum/desk-openbsd.png',
      logo: '<img src="assets/os-logos/openbsd.svg" alt="" width="36" height="36" style="border-radius:8px; background:#FEF9C3; padding:4px;">',
      desc: 'Cuna de OpenSSH y LibreSSL, famosa mundialmente por su auditoría continua de código enfocada en cero vulnerabilidades.',
      inspectTips: 'Escritorio clásico FVWM con xterm, top y glxgears característico de OpenBSD.'
    },
    {
      id: 'os-netbsd',
      category: 'os',
      osFamily: 'otros',
      name: 'NetBSD',
      year: '1993+',
      tag: 'Multi-arquitectura · Portable',
      image: 'assets/museum/desk-netbsd.png',
      logo: '<img src="assets/os-logos/netbsd.svg" alt="" width="36" height="36" style="border-radius:8px; background:#FFF7ED; padding:4px;">',
      desc: 'Famosa por su lema "Of course it runs NetBSD", funciona en decenas de arquitecturas distintas de procesador.',
      inspectTips: 'Entorno X11 clásico sobre arquitectura sparc64 ejecutando utilidades UNIX.'
    },
    {
      id: 'os-templeos',
      category: 'os',
      osFamily: 'otros',
      name: 'TempleOS',
      year: '2013',
      tag: 'HolyC · 64-bit Ring 0 · VGA 16 Colores',
      image: 'assets/museum/desk-templeos.png',
      logoImage: 'assets/museum/logo-templeos.jpg',
      logo: '<img src="assets/museum/logo-templeos.jpg" alt="" width="36" height="36" style="border-radius:8px; object-fit:cover;">',
      desc: 'Sistema operativo único creado íntegramente por Terry A. Davis en lenguaje propio HolyC, operando sin memoria virtual en VGA 640×480.',
      inspectTips: 'Inconfundible interfaz retro blanca y azul con bordes rojos, documentos DolDoc con sprites 2D incrustados y autocompletado.'
    }
  ];

  // Colecciones Temáticas Nuevas (Historia, Redes, Programación, Ciberseguridad)
  const ARCHIVE_EXHIBITS = [
    // --- HISTORIA ---
    {
      id: 'hist-abacus',
      category: 'historia',
      name: 'Ábaco Chino (Suanpan)',
      year: '~190 d.C.',
      tag: 'Cálculo Mecánico Manual',
      image: 'assets/museum/hist-abacus.jpg',
      desc: 'Instrumento posicional milenario de cuentas móviles en varillas que permitía sumar, restar, multiplicar y dividir mucho antes de la electrónica.',
      highlights: ['2 cuentas superiores (valor 5) y 5 inferiores (valor 1)', 'Representación física de sistema decimal / hexadecimal', 'Base conceptual del almacenamiento de estados discretos'],
      inspectTips: 'Amplía las varillas para observar el marco divisorio central que separa las cuentas de valor 5 arriba y 1 abajo.'
    },
    {
      id: 'hist-pascal',
      category: 'historia',
      name: 'La Pascalina (Blaise Pascal)',
      year: '1642',
      tag: 'Museo CNAM · París',
      image: 'assets/museum/hist-pascal.jpg',
      desc: 'Una de las primeras calculadoras mecánicas de la historia. Usaba ruedas dentadas de bronce para automatizar el acarreo decimal al sumar.',
      highlights: ['Mecanismo de engranes y gravedad (sautoir) para acarreo', 'Dial giratorio de entrada de dígitos 0–9', 'Construida originalmente para calcular impuestos en Ruán'],
      inspectTips: 'Al ampliar se ven las ventanillas superiores donde aparecen los totales y los diales metálicos numerados.'
    },
    {
      id: 'hist-eniac',
      category: 'historia',
      name: 'ENIAC (18,000 Tubos de Vacío)',
      year: '1945',
      tag: 'Computación Electrónica Turing-Completa',
      soundId: 'bios-ok',
      image: 'assets/museum/hist-eniac.jpg',
      desc: 'Pesaba 27 toneladas y ocupaba toda una sala en Pensilvania. Realizaba 5,000 sumas por segundo mediante tubos de vacío sin partes mecánicas móviles.',
      highlights: ['Programada manualmente reconectando paneles de cables y switches', 'Pioneras programadoras: Jean Bartik, Kay McNulty, Betty Holberton y más', 'Consumo eléctrico aproximado de 150 kilovatios'],
      inspectTips: 'Haz zoom en los tableros de cables cruzados y los bancos de tubos de vacío junto a los operadores.'
    },
    {
      id: 'hist-mouse',
      category: 'historia',
      name: 'Primer Ratón de Madera (Engelbart)',
      year: '1968',
      tag: 'Computer History Museum',
      image: 'assets/museum/hist-mouse.jpg',
      desc: 'Prototipo artesanal ideado por Douglas Engelbart y Bill English con carcasa de madera y dos ruedas metálicas perpendiculares para ejes X e Y.',
      highlights: ['Presentado en "The Mother of All Demos" (1968)', 'Un solo botón rojo superior y cable saliendo hacia arriba inicialmente', 'Inspiró toda la navegación gráfica moderna'],
      inspectTips: 'Al ampliar distingue la veta de la carcasa de madera tallada a mano y el botón rojo mecánico.'
    },
    {
      id: 'hist-apple2',
      category: 'historia',
      name: 'Apple II (Computador Personal)',
      year: '1977',
      tag: 'Auge del PC Doméstico',
      image: 'assets/museum/hist-apple2.jpg',
      desc: 'Diseñado por Steve Wozniak con gráficos a color, 8 ranuras de expansión y lenguaje BASIC integrado, convirtió la informática en un producto familiar.',
      highlights: ['Microprocesador MOS 6502 a 1.023 MHz', 'Unidades externas Disk II de disquetes de 5.25"', 'Impulsó la primera hoja de cálculo VisiCalc'],
      inspectTips: 'Inspecciona el teclado integrado en chasis beige, las lectoras Disk II superiores y el monitor retro.'
    },
    {
      id: 'hist-ibm5150',
      category: 'historia',
      name: 'IBM PC 5150 (Arquitectura Abierta)',
      year: '1981',
      tag: 'Estándar x86 y Compatible PC',
      soundId: 'floppy',
      image: 'assets/museum/hist-ibm5150.jpg',
      desc: 'Estableció la arquitectura modular compatible PC con procesador Intel 8088, sistema MS-DOS y bus abierto que permitió clonar y expandir PCs en todo el mundo.',
      highlights: ['CPU Intel 8088 a 4.77 MHz con 16 a 256 KB de RAM', 'Chasis metálico con doble disquetera de 5.25"', 'Teclado IBM Model F táctil legendario'],
      inspectTips: 'Amplía la unidad frontal para distinguir las palancas de bloqueo de los dos lectores de disquete.'
    },
    {
      id: 'hist-floppy',
      category: 'historia',
      name: 'Disquetes Históricos (8", 5.25" y 3.5")',
      year: '1971–1998',
      tag: 'Almacenamiento Magnético Portátil',
      image: 'assets/museum/hist-floppy.jpg',
      desc: 'Soportes magnéticos flexibles donde se distribuían sistemas operativos y tareas escolares. Un disquete de 3.5" almacenaba apenas 1.44 Megabytes.',
      highlights: ['Obturador metálico deslizante en el modelo 3.5"', 'Muesca física lateral de protección contra escritura', 'Origen universal del icono moderno de "Guardar"'],
      inspectTips: 'Haz zoom en el protector metálico corredizo y las etiquetas descriptivas de capacidad.'
    },

    // --- REDES E INTERNET ---
    {
      id: 'net-modem',
      category: 'redes',
      name: 'Módem Telefónico Serial 33.6k / 56k',
      year: '1990s',
      tag: 'Acceso Dial-Up por Línea Telefónica',
      soundId: 'dialup',
      image: 'assets/museum/net-modem.jpg',
      desc: 'Modulaba datos binarios en tonos audibles sobre líneas de cobre analógicas. Requería esperar el característico chillido de negociación ("handshake") para entrar a Internet.',
      highlights: ['Velocidad máxima teórica: 56 kbps (¡1000 veces menor que la fibra actual!)', 'LEDs frontales indicadores: TX, RX, Carrier Detect y Terminal Ready', 'Conectado por puerto serie RS-232 al computador'],
      inspectTips: 'Amplía el panel frontal para leer cada luz LED indicadora del tráfico de señal.'
    },
    {
      id: 'net-rj45',
      category: 'redes',
      name: 'Conector Ethernet RJ45 (8P8C)',
      year: 'Estándar IEEE 802.3',
      tag: 'Cableado Estructurado T568A / T568B',
      image: 'assets/museum/net-rj45.jpg',
      desc: 'Interfaz modular de 8 pines dorados crimpada sobre cables UTP de 4 pares trenzados para evitar interferencias electromagnéticas hasta 10 Gbps.',
      highlights: ['4 pares trenzados de colores: Naranja, Verde, Azul y Marrón', 'Pines dorados que muerden cada hilo al ponchar con crimpeadora', 'Compatibilidad directa con el Taller de Ponchado RJ45 de TI Quest'],
      inspectTips: 'Haz zoom para comparar los pines paralelos y la pestaña plástica de retención.'
    },
    {
      id: 'net-switch',
      category: 'redes',
      name: 'Switch de Red en Rack 19"',
      year: 'Capa 2 / Capa 3 OSI',
      image: 'assets/museum/net-switch.jpg',
      desc: 'Conmutador empresarial que interconecta decenas de equipos en una LAN leyendo direcciones MAC de destino para enviar tramas sin colisiones.',
      highlights: ['24 a 48 puertos Gigabit Ethernet + enlaces SFP de fibra', 'Paneles de parcheo (Patch Panels) ordenados por código de color', 'Soporte de VLANs para segmentar tráfico por departamentos'],
      inspectTips: 'Amplía los puertos para ver el cableado trenzado ordenado y los indicadores LED de enlace y velocidad.'
    },
    {
      id: 'net-fiber',
      category: 'redes',
      name: 'Cable de Fibra Óptica',
      year: 'Infraestructura Troncal Global',
      image: 'assets/museum/net-fiber.jpg',
      desc: 'Transporta pulsos de luz láser a través de hilos de vidrio tan finos como un cabello mediante reflexión interna total, inmune a interferencias eléctricas.',
      highlights: ['Fibra Monomodo (amarilla, largas distancias km) vs Multimodo', 'Ancho de banda en Terabits por segundo', 'Base de todos los cables submarinos intercontinentales'],
      inspectTips: 'Haz zoom en los extremos iluminados donde la luz viaja confinada dentro del núcleo de vidrio.'
    },
    {
      id: 'net-datacenter',
      category: 'redes',
      name: 'Centro de Datos del CERN',
      year: 'Era Cloud & Web',
      image: 'assets/museum/net-datacenter.jpg',
      desc: 'Pasillos refrigerados de servidores rack que alojan aplicaciones en la nube, bases de datos y la infraestructura científica donde nació la World Wide Web.',
      highlights: ['Energía redundante UPS + generadores de respaldo', 'Refrigeración de precisión por pasillos fríos y calientes', 'Conectividad troncal de múltiples operadores'],
      inspectTips: 'Observa las filas simétricas de bastidores y los indicadores de estado de almacenamiento masivo.'
    },

    // --- PROGRAMACIÓN Y CÓDIGO ---
    {
      id: 'code-punchcard',
      category: 'programacion',
      name: 'Tarjetas Perforadas de 80 Columnas',
      year: '1928–1975',
      tag: 'Programación sin Pantalla',
      image: 'assets/museum/code-punchcard.jpg',
      desc: 'Cada columna vertical codificaba un carácter mediante perforaciones rectangulares. Un programa complejo requería cargar cajas enteras de cientos de tarjetas en orden exacto.',
      highlights: ['80 columnas por tarjeta (origen del ancho estándar de 80 caracteres en consola)', 'Esquina biselada para detectar al tacto si una tarjeta iba al revés', 'Si se te caía el mazo de cartas al suelo perdías el orden del código'],
      inspectTips: 'Amplía las perforaciones para leer cómo la posición vertical codifica números y letras.'
    },
    {
      id: 'code-cobol',
      category: 'programacion',
      name: 'Mazo de Programa COBOL (NYU 1979)',
      year: '1979',
      tag: 'Legado de Grace Hopper',
      image: 'assets/museum/code-cobol.jpg',
      desc: 'Colección real de tarjetas perforadas etiquetadas para un compilador COBOL universitario. Grace Hopper impulsó la idea revolucionaria de escribir código legible por humanos.',
      highlights: ['Trazos de marcador diagonal para poder reordenar el mazo si caía', 'Separadores marcados por bloques de subrutinas', 'COBOL aún procesa gran parte de la banca mundial'],
      inspectTips: 'Haz zoom en las líneas marcadas en el canto superior del mazo de cartas.'
    },
    {
      id: 'code-unix',
      category: 'programacion',
      name: 'Terminal UNIX V5 (PDP-11)',
      year: '1974',
      tag: 'Cuna del Lenguaje C y Linux',
      image: 'assets/museum/code-unix.png',
      desc: 'Captura auténtica de UNIX Versión 5 listando los directorios personales `ken` (Ken Thompson) y `dmr` (Dennis Ritchie) junto a los archivos del kernel en C.',
      highlights: ['Permisos POSIX (`-rw-r--r--`), comando `ls -l /unix`', 'Arquitectura jerárquica de archivos raíz `/`', 'Base directa de Linux, macOS, Android e Internet moderno'],
      inspectTips: 'Amplía el texto para leer archivos reales históricos como `file.h`, `proc.h`, `ken` y `dmr`.'
    },
    {
      id: 'code-guido',
      category: 'programacion',
      name: 'Guido van Rossum (Creador de Python)',
      year: '1991–Hoy',
      tag: 'Simplicidad y Ciencia de Datos',
      image: 'assets/museum/code-guido.jpg',
      desc: 'Creó Python en Navidad de 1989 priorizando la legibilidad humana mediante indentación clara, convirtiéndolo en el lenguaje líder en educación, web e IA.',
      highlights: ['Filosofía "Zen de Python": lo explícito es mejor que lo implícito', 'Puente natural desde pseudocódigo PSeInt hacia programación profesional', 'Practicable directamente en el Laboratorio PSeInt ↔ Python de TI Quest'],
      inspectTips: 'Amplía la fotografía documental capturada en PyCon US.'
    },
    {
      id: 'code-vscode',
      category: 'programacion',
      name: 'Entorno de Desarrollo Moderno (IDE)',
      year: '2015–Hoy',
      tag: 'Edición, Depuración y Git Integrado',
      image: 'assets/museum/code-vscode.png',
      desc: 'Los editores contemporáneos combinan resaltado sintáctico inteligente, autocompletado, control de versiones Git y terminal integrada en una sola ventana.',
      highlights: ['Explorador de árbol de archivos y pestañas divididas', 'Terminal interactiva embebida y depurador paso a paso', 'Extensiones para Python, JavaScript, C++, HTML y 3D'],
      inspectTips: 'Haz zoom en el panel de código y árbol de proyecto para distinguir las herramientas modernas.'
    },

    // --- CIBERSEGURIDAD ---
    {
      id: 'sec-enigma',
      category: 'ciberseguridad',
      name: 'Máquina Cifradora Enigma',
      year: '1920s–1945',
      tag: 'Criptografía Electromecánica',
      image: 'assets/museum/sec-enigma.jpg',
      desc: 'Dispositivo portátil de rotores giratorios intercambiables y tablero de clavijas que creaba millones de trillones de combinaciones de sustitución diaria.',
      highlights: ['Cada pulsación giraba los rotores cambiando la letra cifrada', 'Descifrada en Bletchley Park por Alan Turing, Marian Rejewski y su equipo', 'Origen histórico de la criptoanálisis moderna y las computadoras Colossus'],
      inspectTips: 'Amplía los rotores metálicos numerados, el teclado mecánico y las bombillas del panel superior.'
    },
    {
      id: 'sec-firewall',
      category: 'ciberseguridad',
      name: 'Arquitectura de Firewall Perimetral',
      year: 'Seguridad de Red',
      image: 'assets/museum/sec-firewall.png',
      desc: 'Barrera lógica y física ubicada entre la red interna confiable e Internet, encargada de inspeccionar paquetes IP/TCP y bloquear puertos o conexiones sospechosas.',
      highlights: ['Inspección por IP origen, puerto destino y protocolo (Stateful Inspection)', 'Separación entre LAN interna, DMZ (servidores públicos) y WAN externa', 'Complementario al antivirus del endpoint y contraseñas fuertes'],
      inspectTips: 'Haz zoom en el flujo de paquetes permitidos versus rechazados en la frontera de red.'
    },
    {
      id: 'sec-nsoc',
      category: 'ciberseguridad',
      name: 'Centro de Operaciones de Seguridad (NSOC)',
      year: 'Defensa Activa 24/7',
      image: 'assets/museum/sec-nsoc.jpg',
      desc: 'Sala de comando especializada donde analistas de ciberseguridad monitorean telemetría global, detectan intrusiones en tiempo real y responden a incidentes.',
      highlights: ['Pantallas de correlación SIEM y mapas de amenazas en tiempo real', 'Equipos Blue Team (defensa) vs Red Team (auditoría ética)', 'Respuesta coordinada ante ransomware, DDoS y phishing'],
      inspectTips: 'Amplía los monitores múltiples del centro para observar cómo se organizan las alertas.'
    },
    {
      id: 'sec-yubikey',
      category: 'ciberseguridad',
      name: 'Llave Física de Seguridad FIDO2 (YubiKey)',
      year: 'Autenticación Anti-Phishing',
      image: 'assets/museum/sec-yubikey.jpg',
      desc: 'Token criptográfico USB-C/NFC que protege tus cuentas con autenticación multifactor resistente a phishing: exige posesión física y toque táctil.',
      highlights: ['Firma criptográfica asimétrica vinculada al dominio web real', 'Resiste robos de códigos SMS o sitios clones falsos', 'Estándar moderno WebAuthn / Passkeys'],
      inspectTips: 'Al ampliar verás el sensor dorado capacitivo de contacto táctil y el conector USB-C.'
    }
  ];

  // Exhibiciones HD de Hardware (enlazadas también con Taller 3D)
  const HARDWARE_EXHIBITS = [
    {
      id: 'motherboard',
      category: 'hardware',
      name: 'Placa Base (Motherboard)',
      year: 'ATX / mATX / ITX',
      subtitle: 'La columna vertebral y sistema circulatorio del computador',
      image: 'assets/museum/hw-motherboard.jpg',
      overview: 'El circuito impreso multicapa (PCB) principal que interconecta eléctrica y lógicamente cada componente del computador. Contiene los buses de datos, líneas de alimentación y el firmware UEFI/BIOS.',
      specs: [
        '<strong>Factores de Forma:</strong> ATX (305×244 mm), Micro-ATX (244×244 mm), Mini-ITX (170×170 mm).',
        '<strong>Sockets Populares:</strong> AMD AM4/AM5 (LGA 1718), Intel LGA 1700 / LGA 1851.',
        '<strong>Chipsets:</strong> Controlan líneas PCIe auxiliares, SATA y USB (Ej. AMD B650/X670, Intel B760/Z790).',
        '<strong>VRM (Voltage Regulator Module):</strong> Fases de poder encargadas de entregar voltaje limpio de ~1.2V a la CPU.'
      ],
      trivia: 'Las placas madre modernas tienen entre 6 y 12 capas internas de cobre laminado para transportar miles de trazas microscópicas sin interferencia cruzada (crosstalk).',
      tips: 'Utiliza siempre los separadores dorados (standoffs) entre el gabinete y la placa para evitar cortocircuitos al encender.',
      inspectTips: 'Al ampliar observa el socket metálico central, los 4 zócalos de RAM a la derecha, los disipadores VRM y la ranura PCIe x16 reforzada en acero.'
    },
    {
      id: 'cpu',
      category: 'hardware',
      name: 'Procesador (CPU)',
      year: 'Intel® Core™ · Microarquitectura',
      subtitle: 'La Unidad Central de Procesamiento: cerebro lógico y aritmético',
      image: 'assets/museum/hw-cpu.jpg',
      overview: 'Ejecuta miles de millones de instrucciones por segundo mediante el ciclo fundamental: Búsqueda (Fetch), Decodificación (Decode) y Ejecución (Execute).',
      specs: [
        '<strong>Frecuencia de Reloj:</strong> Medida en Gigahertz (GHz). Frecuencia base vs Turbo Boost dinámico.',
        '<strong>Núcleos e Hilos:</strong> Núcleos físicos (Cores) y lógicos mediante SMT/Hyper-Threading.',
        '<strong>Memoria Caché:</strong> Almacenamiento ultrarrápido on-die (L1, L2 y L3 compartida).',
        '<strong>TDP (Thermal Design Power):</strong> Consumo térmico de diseño típico (65W – 250W+).'
      ],
      trivia: 'Un procesador moderno de 3 nanómetros integra más de 15,000 millones de transistores en un área menor al tamaño de una moneda.',
      tips: 'Aplica pasta térmica en el centro del IHS metálico antes de montar el disipador y alinea el triángulo dorado de la esquina con el socket.',
      inspectTips: 'Haz zoom sobre la superficie niquelada (IHS) para leer el modelo exacto grabado por láser y ubicar el triángulo de alineación en la esquina inferior izquierda.'
    },
    {
      id: 'ram',
      category: 'hardware',
      name: 'Memoria RAM (DDR4 / DDR5)',
      year: 'Acceso Aleatorio Volátil',
      subtitle: 'Almacén temporal ultrarrápido para programas abiertos',
      image: 'assets/museum/hw-ram.jpg',
      overview: 'Almacenamiento volátil donde el procesador carga el kernel del sistema operativo y las aplicaciones en uso inmediato. Pierde los datos al apagar el equipo.',
      specs: [
        '<strong>Estándares Actuales:</strong> DDR4 (2133–3600 MT/s) y DDR5 (4800–7200+ MT/s).',
        '<strong>Latencias (CAS / CL):</strong> Ciclos de espera antes de entregar datos (ej. CL16 en DDR4, CL30 en DDR5).',
        '<strong>Dual-Channel:</strong> Duplica el ancho de banda efectivo de 64 bits a 128 bits usando parejas en ranuras A2/B2.',
        '<strong>Capacidades Estándar:</strong> 16 GB uso general, 32 GB multitarea/gaming, 64+ GB edición 4K/3D.'
      ],
      trivia: 'Las muescas inferiores cambian de posición entre DDR3, DDR4 y DDR5 para impedir físicamente insertar un módulo incompatible.',
      tips: 'Activa el perfil XMP o EXPO en la UEFI/BIOS para aprovechar la frecuencia anunciada real de tus módulos.',
      inspectTips: 'Amplía los bordes inferiores dorados para observar los microcontactos, condensadores SMD y la muesca física anti-error.'
    },
    {
      id: 'storage',
      category: 'hardware',
      name: 'Almacenamiento (HDD, SSD SATA y NVMe)',
      year: 'Persistencia Magnética vs Flash',
      subtitle: 'De platos mecánicos giratorios a chips sólidos PCIe ultrarrápidos',
      image: 'assets/museum/hw-storage.jpg',
      extraImage: 'assets/museum/hw-nvme.jpg',
      overview: 'Almacenamiento no volátil donde viven de forma permanente el sistema operativo, documentos y videojuegos. Ha migrado de platos magnéticos mecánicos a memoria Flash NAND.',
      specs: [
        '<strong>HDD Mecánico:</strong> Platos giratorios a 5400/7200 RPM (~150 MB/s). Económico para archivos masivos.',
        '<strong>SSD SATA 2.5":</strong> Memoria NAND sin partes móviles (~550 MB/s).',
        '<strong>SSD NVMe M.2:</strong> Conexión directa por bus PCIe (Gen 3: ~3,500 MB/s, Gen 4: ~7,500 MB/s, Gen 5: ~14,000 MB/s).',
        '<strong>TBW:</strong> Terabytes escritos garantizados durante la vida útil de las celdas Flash.'
      ],
      trivia: 'El cabezal lector de un HDD vuela sobre el plato a unos 3 nanómetros de altura: ¡casi 100 veces menos que una partícula de humo!',
      tips: 'Instala siempre el sistema operativo en un SSD NVMe y deja los HDD tradicionales únicamente para copias de seguridad o biblioteca multimedia.',
      inspectTips: 'Amplía los discos mecánicos abiertos para ver el espejo brillante de los platos magnéticos y los brazos actuadores de lectura/escritura.'
    },
    {
      id: 'psu',
      category: 'hardware',
      name: 'Fuente de Alimentación (PSU)',
      year: 'Conversión AC → DC Regulada',
      subtitle: 'La central eléctrica interna con protecciones activas',
      image: 'assets/museum/hw-psu.jpg',
      overview: 'Transforma corriente alterna de pared (AC 110V/220V) en corrientes continuas limpias (+12V, +5V y +3.3V) indispensables para la placa, CPU y tarjeta gráfica.',
      specs: [
        '<strong>Potencia Nominal:</strong> 500W–650W para equipos cotidianos, 750W–1200W para estaciones con GPU dedicada.',
        '<strong>Eficiencia 80 PLUS:</strong> White, Bronze, Silver, Gold, Platinum y Titanium.',
        '<strong>Cableado:</strong> Fijo, Semi-modular o Full Modular para mantener flujo de aire limpio.',
        '<strong>Protecciones:</strong> OVP, UVP, OCP y SCP cortan la energía en milisegundos ante picos o cortos.'
      ],
      trivia: 'Dentro de la fuente conviven el lado primario de alto voltaje con grandes condensadores electrolíticos y disipadores de aluminio antes del transformador aislante.',
      tips: 'Nunca escatimes en la calidad de la PSU ni mezcles cables modulares entre marcas distintas.',
      inspectTips: 'Al ampliar esta fuente abierta distinguirás los transformadores amarillos, bobinas de cobre toroidal y grandes capacitores de filtrado.'
    },
    {
      id: 'gpu-nic',
      category: 'hardware',
      name: 'Tarjeta Gráfica (GPU) y Red (NIC)',
      year: 'Expansión PCI Express',
      subtitle: 'Miles de núcleos gráficos en paralelo y puertos de alta velocidad',
      image: 'assets/museum/hw-gpu-nic.jpg',
      overview: 'La GPU acelera renderizado 3D, edición de video e Inteligencia Artificial en paralelo; la NIC agrega puertos Ethernet Gigabit/10G o Wi-Fi dedicados.',
      specs: [
        '<strong>Núcleos GPU:</strong> CUDA Cores (NVIDIA) o Stream Processors (AMD) más unidades Ray Tracing y Tensor.',
        '<strong>Memoria VRAM:</strong> GDDR6 / GDDR6X ultrarrápida para texturas y modelos 3D.',
        '<strong>Interfaz PCIe x16:</strong> Canal de alta velocidad reforzado en placa madre.',
        '<strong>NIC Ethernet:</strong> Puertos RJ45 1G/2.5G/10G con LEDs de enlace y actividad.'
      ],
      trivia: 'Una GPU moderna ejecuta decenas de miles de operaciones matemáticas simples simultáneamente, exactamente lo que requieren las redes neuronales de IA.',
      tips: 'Limpia los ventiladores y radiadores de la GPU cada 6 meses con aire seco para evitar sobrecalentamiento.',
      inspectTips: 'Amplía para detallar los dos ventiladores de flujo axial, los heatpipes metálicos y los conectores PCIe dorados.'
    }
  ];

  function getAllExhibits() {
    return [...OS_EXHIBITS, ...HARDWARE_EXHIBITS, ...ARCHIVE_EXHIBITS];
  }

  function getExhibitsByCategory(catId) {
    if (catId === 'os') return OS_EXHIBITS;
    if (catId === 'hardware') return HARDWARE_EXHIBITS;
    return ARCHIVE_EXHIBITS.filter((x) => x.category === catId);
  }

  function findExhibit(id) {
    return getAllExhibits().find((x) => x.id === id) || null;
  }

  function safeSpeak(text) {
    window.TIQuest?.tts?.speak?.(text);
  }

  function safePlaySound(id) {
    if (window.TIQuest?.audio?.playSound) {
      window.TIQuest.audio.playSound(id);
    }
  }

  function safePlayEffect(fx) {
    window.TIQuest?.audio?.playEffect?.(fx);
  }

  class MuseumController {
    constructor() {
      this.zoomScale = 1;
      this.currentExhibitId = null;
      this.currentListIds = [];
      this._lightboxBound = false;
    }

    getCategories() {
      return MUSEUM_CATEGORIES;
    }

    getAllExhibits() {
      return getAllExhibits();
    }

    getExhibitsByCategory(catId) {
      return getExhibitsByCategory(catId);
    }

    renderPassportBanner(activeCategory = 'os') {
      const gam = window.TIQuest?.gamification;
      const total = getAllExhibits().length;
      const visited = gam?.getExploredCount ? gam.getExploredCount('museum') : 0;
      const pct = total > 0 ? Math.round((visited / total) * 100) : 0;
      const cat = MUSEUM_CATEGORIES.find((c) => c.id === activeCategory) || MUSEUM_CATEGORIES[0];

      return `
        <div class="museum-passport-bar">
          <div class="museum-passport-info">
            <span class="museum-passport-kicker">🏛️ PASAPORTE DEL MUSEO TI QUEST</span>
            <p style="margin:2px 0 0; font-size:13px; color:var(--text-secondary);">
              ${cat.intro}
            </p>
          </div>
          <div class="museum-passport-stats">
            <div class="museum-passport-pill">
              <strong>🔍 ${visited} / ${total}</strong>
              <small>Piezas exploradas (${pct}%)</small>
            </div>
            <div class="museum-passport-bar-track" aria-hidden="true">
              <div class="museum-passport-bar-fill" style="width:${Math.max(4, pct)}%;"></div>
            </div>
            <small style="font-size:11px; color:var(--encarta-green-dark); font-weight:800;">
              +10 pts por cada pieza nueva explorada · 8 piezas = 🏅 Curador
            </small>
          </div>
        </div>
      `;
    }

    renderOSMuseumGrid() {
      const gam = window.TIQuest?.gamification;
      const winCount = OS_EXHIBITS.filter((x) => x.osFamily === 'windows').length;
      const linCount = OS_EXHIBITS.filter((x) => x.osFamily === 'linux').length;
      const otherCount = OS_EXHIBITS.filter((x) => x.osFamily === 'otros').length;
      const curFam = this.activeOSFamily || 'all';

      return `
        ${this.renderPassportBanner('os')}
        <div class="os-museum-toolbar">
          <div class="os-family-pills" role="tablist" aria-label="Filtrar sistemas operativos por familia">
            <button type="button" class="os-family-pill ${curFam === 'all' ? 'active' : ''}" data-os-family="all">🖥️ Todos (${OS_EXHIBITS.length})</button>
            <button type="button" class="os-family-pill ${curFam === 'windows' ? 'active' : ''}" data-os-family="windows">🪟 Windows (${winCount})</button>
            <button type="button" class="os-family-pill ${curFam === 'linux' ? 'active' : ''}" data-os-family="linux">🐧 Linux (${linCount})</button>
            <button type="button" class="os-family-pill ${curFam === 'otros' ? 'active' : ''}" data-os-family="otros">🧩 Otros · macOS / Móvil / BSD (${otherCount})</button>
          </div>
          <div class="os-museum-tools-right">
            <input type="search" id="os-museum-search" class="os-museum-search" placeholder="Filtrar sistema o distro..." autocomplete="off">
            <button type="button" class="tq-btn tq-btn-sm tq-btn-sound" data-start-os-game="game-distro">🎮 Practicar ¿Qué distro es?</button>
            <button type="button" class="tq-btn tq-btn-sm tq-btn-outline" data-start-os-game="game-1">🖥️ Practicar SO por Escritorio</button>
          </div>
        </div>

        <div class="os-grid os-grid-hd" id="os-museum-grid">
          ${OS_EXHIBITS.map((os) => {
            const inspected = gam?.isExplored?.('museum', os.id);
            const isHidden = curFam !== 'all' && os.osFamily !== curFam;
            const famLabel = os.osFamily === 'windows' ? 'Windows' : os.osFamily === 'linux' ? 'Linux' : 'Otros SO';
            return `
              <article class="os-card os-card-hd ${isHidden ? 'hidden' : ''}" id="os-${os.id}" data-os-family="${os.osFamily}" data-os-search="${(os.name + ' ' + os.tag + ' ' + os.desc).toLowerCase()}">
                <div class="os-card-header" style="display:flex; align-items:center; justify-content:space-between; gap:10px; margin-bottom:10px;">
                  <div style="display:flex; align-items:center; gap:10px;">
                    <button type="button" class="os-logo-zoom-btn" data-zoom-logo="${os.id}" title="Ver logotipo de ${os.name} en grande" aria-label="Ver logotipo de ${os.name} en pantalla">
                      ${os.logo || ''}
                    </button>
                    <div>
                      <h3 class="os-title">${os.name}</h3>
                      <span class="os-year">${os.year} · ${os.tag}</span>
                    </div>
                  </div>
                  <div style="display:flex; flex-direction:column; align-items:flex-end; gap:4px;">
                    <span class="os-family-tag fam-${os.osFamily}">${famLabel}</span>
                    ${inspected ? '<span class="museum-seen-badge" title="Explorado">✓ Visto</span>' : ''}
                  </div>
                </div>

                <div class="museum-hd-thumb-wrap" data-zoom-exhibit="${os.id}" data-zoom-cat="os" role="button" tabindex="0" aria-label="Inspeccionar ${os.name}">
                  <img src="${os.image}" alt="Escritorio de ${os.name}" class="museum-hd-thumb" loading="lazy">
                </div>

                <div class="os-card-body">
                  <p class="os-desc">${os.desc}</p>
                </div>

                <div class="os-card-footer">
                  ${os.soundId ? `
                    <button type="button" class="tq-btn tq-btn-sm tq-btn-sound os-play-sound-btn" data-sound="${os.soundId}">
                      🔊 Sonido Real
                    </button>
                  ` : ''}
                  <button type="button" class="tq-btn tq-btn-sm tq-btn-outline" data-zoom-exhibit="${os.id}" data-zoom-cat="os">
                    🔍 Ver detalle
                  </button>
                  <button type="button" class="tq-btn tq-btn-sm tq-btn-ghost os-tts-btn" data-tts="${os.name}, año ${os.year}. ${os.desc}">
                    🗣️ Narrar
                  </button>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      `;
    }

    renderHardwareGrid() {
      const gam = window.TIQuest?.gamification;
      return `
        ${this.renderPassportBanner('hardware')}
        <div class="hardware-grid">
          ${HARDWARE_EXHIBITS.map((comp) => {
            const inspected = gam?.isExplored?.('museum', comp.id);
            return `
              <article class="hw-card hw-card-hd" id="hw-card-${comp.id}">
                <div class="hw-card-top hw-card-top-hd">
                  <div class="museum-hd-thumb-wrap hw-hd-thumb-wrap" data-zoom-exhibit="${comp.id}" data-zoom-cat="hardware" role="button" tabindex="0" aria-label="Inspeccionar ${comp.name}">
                    <img src="${comp.image}" alt="Fotografía macro de ${comp.name}" class="museum-hd-thumb hw-hd-img" loading="lazy">
                    ${inspected ? '<span class="museum-seen-floating">✓ Visto</span>' : ''}
                  </div>
                  <div class="hw-header-info">
                    <h3 class="hw-title">${comp.name}</h3>
                    <p class="hw-subtitle">${comp.subtitle}</p>
                    <p class="hw-overview">${comp.overview}</p>
                  </div>
                </div>

                <div class="hw-subnav">
                  <button type="button" class="hw-subnav-btn active" data-hwtab="specs">📋 Especificaciones</button>
                  <button type="button" class="hw-subnav-btn" data-hwtab="trivia">💡 Curiosidades</button>
                  <button type="button" class="hw-subnav-btn" data-hwtab="tips">🛠️ Consejos Técnicos</button>
                </div>

                <div class="hw-tab-bodies">
                  <div class="hw-tab-pane active" data-pane="specs">
                    <ul class="hw-specs-list">
                      ${comp.specs.map((s) => `<li>${s}</li>`).join('')}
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

                <div class="hw-card-actions" style="display:flex; gap:8px; flex-wrap:wrap;">
                  <button type="button" class="tq-btn tq-btn-sm tq-btn-sound" data-zoom-exhibit="${comp.id}" data-zoom-cat="hardware">
                    🔍 Inspeccionar pieza
                  </button>
                  <button type="button" class="tq-btn tq-btn-sm tq-btn-outline hw-tts-btn" data-tts="${comp.name}. ${comp.overview}">
                    🔊 Escuchar Resumen
                  </button>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      `;
    }

    renderArchiveCategoryGrid(catId) {
      const items = getExhibitsByCategory(catId);
      const cat = MUSEUM_CATEGORIES.find((c) => c.id === catId) || MUSEUM_CATEGORIES[2];
      const gam = window.TIQuest?.gamification;

      return `
        ${this.renderPassportBanner(catId)}
        <div class="museum-collection-grid">
          ${items.map((item) => {
            const inspected = gam?.isExplored?.('museum', item.id);
            return `
              <article class="museum-exhibit-card" id="exhibit-${item.id}">
                <div class="museum-hd-thumb-wrap museum-collection-thumb" data-zoom-exhibit="${item.id}" data-zoom-cat="${catId}" role="button" tabindex="0" aria-label="Inspeccionar ${item.name}">
                  <img src="${item.image}" alt="${item.name}" class="museum-hd-thumb" loading="lazy">
                  <span class="museum-era-badge" style="background:${cat.accent};">${item.year}</span>
                  ${inspected ? '<span class="museum-seen-floating">✓ Colección</span>' : ''}
                </div>

                <div class="museum-exhibit-body">
                  <span class="museum-tag-kicker" style="color:${cat.accent};">${cat.icon} ${item.tag}</span>
                  <h3 class="museum-exhibit-title">${item.name}</h3>
                  <p class="museum-exhibit-desc">${item.desc}</p>
                  ${Array.isArray(item.highlights) ? `
                    <ul class="museum-highlights-list">
                      ${item.highlights.map((h) => `<li>${h}</li>`).join('')}
                    </ul>
                  ` : ''}
                </div>

                <div class="museum-exhibit-foot">
                  <button type="button" class="tq-btn tq-btn-sm tq-btn-sound" data-zoom-exhibit="${item.id}" data-zoom-cat="${catId}">
                    🔍 Inspeccionar
                  </button>
                  ${item.soundId ? `
                    <button type="button" class="tq-btn tq-btn-sm tq-btn-outline os-play-sound-btn" data-sound="${item.soundId}">
                      🔊 Audio
                    </button>
                  ` : ''}
                  <button type="button" class="tq-btn tq-btn-sm tq-btn-ghost os-tts-btn" data-tts="${item.name}, ${item.year}. ${item.desc}">
                    🗣️ Narrar
                  </button>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      `;
    }

    bindContainerZoomEvents(container) {
      if (!container) return;

      const applyOSFilter = () => {
        const fam = this.activeOSFamily || 'all';
        const q = (container.querySelector('#os-museum-search')?.value || '').trim().toLowerCase();
        container.querySelectorAll('#os-museum-grid .os-card').forEach((card) => {
          const cardFam = card.getAttribute('data-os-family');
          const hay = card.getAttribute('data-os-search') || '';
          const matchFam = fam === 'all' || cardFam === fam;
          const matchText = !q || hay.includes(q);
          card.classList.toggle('hidden', !(matchFam && matchText));
        });
      };

      container.querySelectorAll('[data-os-family]').forEach((btn) => {
        btn.addEventListener('click', () => {
          safePlayEffect('tab');
          this.activeOSFamily = btn.getAttribute('data-os-family') || 'all';
          container.querySelectorAll('[data-os-family]').forEach((b) => {
            b.classList.toggle('active', b === btn);
          });
          applyOSFilter();
        });
      });

      container.querySelector('#os-museum-search')?.addEventListener('input', applyOSFilter);

      container.querySelectorAll('[data-start-os-game]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const gid = btn.getAttribute('data-start-os-game');
          safePlayEffect('click');
          window.TIQuest?.minigames?.startGame?.(gid);
        });
      });

      container.querySelectorAll('[data-zoom-logo]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          const id = btn.getAttribute('data-zoom-logo');
          this.openZoomModal(id, 'os', { logoOnly: true });
        });
      });

      container.querySelectorAll('[data-zoom-exhibit]').forEach((el) => {
        const trigger = (e) => {
          // Evitar conflicto si se hizo clic en otro botón interno
          if (e.target.closest('button') && !e.target.closest('[data-zoom-exhibit]')?.isSameNode(el)) return;
          const id = el.getAttribute('data-zoom-exhibit');
          const cat = el.getAttribute('data-zoom-cat') || null;
          this.openZoomModal(id, cat);
        };
        el.addEventListener('click', trigger);
        el.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            trigger(e);
          }
        });
      });
    }

    _resolveLogoSrc(exhibit) {
      if (exhibit.logoImage) return exhibit.logoImage;
      const html = String(exhibit.logo || '');
      const m = html.match(/src=["']([^"']+)["']/i);
      if (m && m[1]) return m[1];
      if (html.includes('<svg')) {
        return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(html)}`;
      }
      const emoji = html.replace(/<[^>]+>/g, '').trim() || '🖥️';
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><rect width="240" height="240" rx="36" fill="#0F172A"/><text x="120" y="138" text-anchor="middle" font-size="110">${emoji}</text></svg>`;
      return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    }

    openZoomModal(exhibitId, categoryId = null, opts = {}) {
      const exhibit = findExhibit(exhibitId);
      if (!exhibit) return;

      const catKey = categoryId || exhibit.category;
      const list = getExhibitsByCategory(catKey);
      this.currentListIds = list.map((x) => x.id);
      this.currentExhibitId = exhibit.id;
      this.zoomScale = 1;
      this.currentZoomOptions = opts || {};

      const gam = window.TIQuest?.gamification;
      const wasNew = gam?.markExplored ? gam.markExplored('museum', exhibit.id) : false;
      if (wasNew && window.TIQuest?.app?.showToastNotification) {
        window.TIQuest.app.showToastNotification(`🏛️ Nueva pieza descubierta: ${exhibit.name} (+10 pts)`);
      }

      // Actualizar indicador visual "Visto/HD" en la tarjeta visible si existe
      const cardEl = document.getElementById(`os-${exhibit.id}`) || document.getElementById(`hw-card-${exhibit.id}`) || document.getElementById(`exhibit-${exhibit.id}`);
      if (cardEl && !cardEl.querySelector('.museum-seen-badge, .museum-seen-floating')) {
        const wrap = cardEl.querySelector('.museum-hd-thumb-wrap');
        if (wrap) {
          const badge = document.createElement('span');
          badge.className = 'museum-seen-floating';
          badge.textContent = '✓ Visto';
          wrap.appendChild(badge);
        }
      }

      // Refrescar pasaporte en todas las pestañas visibles u ocultas
      if (gam) {
        const visited = gam.getExploredCount('museum');
        const total = getAllExhibits().length;
        const pct = total > 0 ? Math.round((visited / total) * 100) : 0;
        document.querySelectorAll('.museum-passport-bar').forEach((passportTrack) => {
          const strongEl = passportTrack.querySelector('.museum-passport-pill strong');
          const smallEl = passportTrack.querySelector('.museum-passport-pill small');
          const fillEl = passportTrack.querySelector('.museum-passport-bar-fill');
          if (strongEl) strongEl.textContent = `🔍 ${visited} / ${total}`;
          if (smallEl) smallEl.textContent = `Piezas exploradas (${pct}%)`;
          if (fillEl) fillEl.style.width = `${Math.max(4, pct)}%`;
        });
      }

      safePlayEffect('modal-open');
      this._renderLightbox(exhibit, this.currentZoomOptions);
    }

    _ensureLightboxEl() {
      let box = document.getElementById('museum-hd-lightbox');
      if (!box) {
        box = document.createElement('div');
        box.id = 'museum-hd-lightbox';
        box.className = 'museum-lightbox hidden';
        box.setAttribute('role', 'dialog');
        box.setAttribute('aria-modal', 'true');
        box.setAttribute('aria-label', 'Visor de Alta Definición del Museo TI Quest');
        document.body.appendChild(box);
      }
      if (!this._lightboxBound) {
        this._lightboxBound = true;
        window.addEventListener('keydown', (e) => {
          const el = document.getElementById('museum-hd-lightbox');
          if (!el || el.classList.contains('hidden')) return;
          if (e.key === 'Escape') this.closeZoomModal();
          else if (e.key === 'ArrowRight') this._stepExhibit(1);
          else if (e.key === 'ArrowLeft') this._stepExhibit(-1);
          else if (e.key === '+' || e.key === '=') this._setZoom(this.zoomScale + 0.5);
          else if (e.key === '-') this._setZoom(this.zoomScale - 0.5);
        });
      }
      return box;
    }

    _stepExhibit(delta) {
      if (!this.currentListIds.length) return;
      const idx = this.currentListIds.indexOf(this.currentExhibitId);
      if (idx === -1) return;
      const nextIdx = (idx + delta + this.currentListIds.length) % this.currentListIds.length;
      this.openZoomModal(this.currentListIds[nextIdx], null, this.currentZoomOptions || {});
    }

    _setZoom(val) {
      const clamped = Math.max(1, Math.min(3, Math.round(val * 4) / 4));
      this.zoomScale = clamped;
      const img = document.getElementById('museum-zoom-img');
      const badge = document.getElementById('museum-zoom-badge');
      const stage = document.getElementById('museum-zoom-stage');
      if (img) {
        img.style.width = `${Math.round(clamped * 100)}%`;
        img.style.maxWidth = clamped === 1 ? '100%' : 'none';
        img.style.maxHeight = clamped === 1 ? '100%' : 'none';
        img.style.cursor = clamped >= 3 ? 'zoom-out' : 'zoom-in';
      }
      if (stage) {
        stage.classList.toggle('is-zoomed', clamped > 1);
      }
      if (badge) {
        badge.textContent = `${Math.round(clamped * 100)}%`;
      }
      document.querySelectorAll('[data-zoom-preset]').forEach((b) => {
        const p = parseFloat(b.getAttribute('data-zoom-preset'));
        b.classList.toggle('active', Math.abs(p - clamped) < 0.05);
      });
    }

    _renderLightbox(exhibit, opts = {}) {
      const box = this._ensureLightboxEl();
      const cat = MUSEUM_CATEGORIES.find((c) => c.id === exhibit.category) || MUSEUM_CATEGORIES[0];
      const bodyText = exhibit.desc || exhibit.overview || '';
      const idx = Math.max(0, this.currentListIds.indexOf(exhibit.id));
      const isLogoMode = Boolean(opts.logoOnly && exhibit.category === 'os');
      const displaySrc = isLogoMode ? this._resolveLogoSrc(exhibit) : exhibit.image;

      box.innerHTML = `
        <div class="museum-lb-backdrop" data-lb-close="1"></div>
        <div class="museum-lb-dialog">
          <header class="museum-lb-topbar">
            <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
              <span class="museum-lb-cat" style="background:${cat.accent};">${cat.icon} ${cat.label}</span>
              <span class="museum-lb-year">${exhibit.year || ''}</span>
              <span class="museum-lb-counter">Pieza ${idx + 1} de ${this.currentListIds.length}</span>
            </div>
            <div class="museum-lb-zoom-tools">
              <button type="button" class="museum-tool-btn" id="lb-zoom-out" title="Alejar (-)">➖</button>
              <button type="button" class="museum-tool-btn active" data-zoom-preset="1">100%</button>
              <button type="button" class="museum-tool-btn" data-zoom-preset="1.75">175%</button>
              <button type="button" class="museum-tool-btn" data-zoom-preset="2.5">250%</button>
              <button type="button" class="museum-tool-btn" id="lb-zoom-in" title="Ampliar (+)">➕</button>
              <span id="museum-zoom-badge" class="museum-zoom-readout">100%</span>
              <button type="button" class="museum-lb-close" id="lb-close-btn" aria-label="Cerrar visor HD">&times;</button>
            </div>
          </header>

          <div class="museum-lb-body">
            <div class="museum-zoom-stage ${isLogoMode ? 'is-logo-zoom-stage' : ''}" id="museum-zoom-stage">
              <img id="museum-zoom-img" src="${displaySrc}" alt="${isLogoMode ? 'Logotipo de ' : ''}${exhibit.name}" class="museum-zoom-img ${isLogoMode ? 'is-logo-zoom-img' : ''}">
            </div>

            <aside class="museum-lb-curator">
              <div style="font-size:11px; font-weight:900; text-transform:uppercase; letter-spacing:0.7px; color:${cat.accent};">
                ${isLogoMode ? `Logotipo oficial · ${exhibit.tag || cat.label}` : (exhibit.tag || exhibit.subtitle || 'Colección')}
              </div>
              <h2 style="margin:4px 0 8px; font-size:22px; line-height:1.2;">${exhibit.name}</h2>
              <p style="font-size:14px; line-height:1.58; color:var(--text-primary); margin:0 0 12px;">${bodyText}</p>

              ${exhibit.inspectTips ? `
                <div class="museum-lb-tip">
                  <strong>🔬 Qué observar al ampliar:</strong>
                  <p style="margin:4px 0 0; font-size:13px;">${exhibit.inspectTips}</p>
                </div>
              ` : ''}

              ${Array.isArray(exhibit.highlights) ? `
                <ul class="museum-lb-list">
                  ${exhibit.highlights.map((h) => `<li>${h}</li>`).join('')}
                </ul>
              ` : ''}

              ${Array.isArray(exhibit.specs) ? `
                <ul class="museum-lb-list">
                  ${exhibit.specs.map((s) => `<li>${s}</li>`).join('')}
                </ul>
              ` : ''}

              ${exhibit.trivia ? `
                <div class="museum-lb-trivia">
                  <strong>💡 Dato curioso:</strong> ${exhibit.trivia}
                </div>
              ` : ''}

              ${exhibit.extraImage ? `
                <div style="margin-top:10px;">
                  <button type="button" class="btn btn-cream btn-sm btn-block" id="lb-swap-extra">
                    🔄 Alternar foto: Disco mecánico / SSD NVMe M.2
                  </button>
                </div>
              ` : ''}

              <div class="museum-lb-actions">
                ${exhibit.soundId ? `
                  <button type="button" class="btn btn-encarta-green btn-sm" id="lb-play-sound">🔊 Escuchar sonido real</button>
                ` : ''}
                <button type="button" class="btn btn-gold btn-sm" id="lb-narrate">🗣️ Narrar ficha</button>
              </div>

              <div class="museum-lb-nav-foot">
                <button type="button" class="btn btn-secondary btn-sm" id="lb-prev-btn">◀ Pieza anterior</button>
                <button type="button" class="btn btn-secondary btn-sm" id="lb-next-btn">Siguiente pieza ▶</button>
              </div>
            </aside>
          </div>
        </div>
      `;

      box.classList.remove('hidden');

      box.querySelector('#lb-close-btn')?.addEventListener('click', () => this.closeZoomModal());
      box.querySelector('[data-lb-close]')?.addEventListener('click', () => this.closeZoomModal());
      box.querySelector('#lb-prev-btn')?.addEventListener('click', () => this._stepExhibit(-1));
      box.querySelector('#lb-next-btn')?.addEventListener('click', () => this._stepExhibit(1));

      box.querySelector('#lb-zoom-in')?.addEventListener('click', () => this._setZoom(this.zoomScale + 0.5));
      box.querySelector('#lb-zoom-out')?.addEventListener('click', () => this._setZoom(this.zoomScale - 0.5));
      box.querySelectorAll('[data-zoom-preset]').forEach((b) => {
        b.addEventListener('click', () => this._setZoom(parseFloat(b.getAttribute('data-zoom-preset'))));
      });

      const img = box.querySelector('#museum-zoom-img');
      img?.addEventListener('click', () => {
        this._setZoom(this.zoomScale >= 2.25 ? 1 : this.zoomScale + 0.75);
      });

      const stage = box.querySelector('#museum-zoom-stage');
      stage?.addEventListener('wheel', (e) => {
        if (e.ctrlKey || Math.abs(e.deltaY) > 0) {
          e.preventDefault();
          const delta = e.deltaY < 0 ? 0.25 : -0.25;
          this._setZoom(this.zoomScale + delta);
        }
      }, { passive: false });

      let showingExtra = false;
      box.querySelector('#lb-swap-extra')?.addEventListener('click', () => {
        showingExtra = !showingExtra;
        if (img) img.src = showingExtra ? exhibit.extraImage : exhibit.image;
        this._setZoom(1);
      });

      box.querySelector('#lb-play-sound')?.addEventListener('click', () => {
        safePlaySound(exhibit.soundId);
      });

      box.querySelector('#lb-narrate')?.addEventListener('click', () => {
        safeSpeak(`${exhibit.name}, ${exhibit.year || ''}. ${bodyText} ${exhibit.inspectTips || ''}`);
      });
    }

    closeZoomModal() {
      const box = document.getElementById('museum-hd-lightbox');
      if (box) box.classList.add('hidden');
    }
  }

  window.TIQuest.museum = new MuseumController();
})();
