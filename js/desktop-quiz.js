/* Escritorios de TIQuest. Los créditos y licencias acompañan a las imágenes. */
(() => {
  'use strict';
  const entries = [
  {
    "id": "xp",
    "name": "Windows XP",
    "tier": 0,
    "description": "Colina verde, cielo azul y barra inferior con botón verde.",
    "hint": "El botón Inicio comparte la barra azul con las ventanas abiertas.",
    "photo": "assets/desktops/01.webp",
    "photoDescription": "Hoja de cálculo con un borde de ventana azul brillante y un botón rojo para cerrarla."
  },
  {
    "id": "classic",
    "name": "Windows 95",
    "tier": 0,
    "description": "Ventana gris con bordes en relieve, título azul y fondo verde azulado.",
    "hint": "Esta edición de Microsoft popularizó el botón Inicio.",
    "photo": "assets/desktops/02.webp",
    "isPhotograph": true,
    "photoDescription": "Un monitor de tubo muestra iconos y una ventana rectangular junto a un teclado de sobremesa."
  },
  {
    "id": "mac",
    "name": "macOS",
    "tier": 0,
    "description": "Menús superiores y fila flotante de aplicaciones en la base.",
    "hint": "El escritorio separa los menús del lanzador de aplicaciones.",
    "photo": "assets/desktops/03.webp",
    "photoDescription": "Ventana oscura con controles circulares y un icono en forma de rostro dividido en dos tonos."
  },
  {
    "id": "android",
    "name": "Android",
    "tier": 0,
    "description": "Pantalla táctil con aplicaciones y botones de navegación en la base.",
    "hint": "Su interfaz está pensada para el tacto y dispone de una pantalla de inicio.",
    "photo": "assets/desktops/04.webp",
    "isPhotograph": true,
    "photoDescription": "Pantalla de inicio de una tableta con reloj, accesos a aplicaciones y controles táctiles inferiores."
  },
  {
    "id": "ubuntu",
    "name": "Ubuntu",
    "tier": 0,
    "description": "Panel lateral de aplicaciones sobre un fondo púrpura.",
    "hint": "Canonical desarrolla esta distribución.",
    "photo": "assets/desktops/05.webp"
  },
  {
    "id": "mint",
    "name": "Linux Mint",
    "tier": 0,
    "description": "Emblema verde o metálico y menú en la esquina inferior izquierda.",
    "hint": "Su edición principal utiliza Cinnamon.",
    "photo": "assets/desktops/06.webp"
  },
  {
    "id": "fedora",
    "name": "Fedora",
    "tier": 0,
    "description": "Nubes claras y barra superior negra con reloj centrado.",
    "hint": "Su edición Workstation adopta el escritorio GNOME.",
    "photo": "assets/desktops/07.webp",
    "drawing": "assets/desktops/07-i.webp"
  },
  {
    "id": "debian",
    "name": "Debian",
    "tier": 0,
    "description": "Fondo turquesa, espiral fina en el centro y barra superior oscura.",
    "hint": "Sus versiones estables reciben nombres de personajes de Toy Story.",
    "photo": "assets/desktops/08.webp",
    "drawing": "assets/desktops/08-i.webp"
  },
  {
    "id": "kali",
    "name": "Kali Linux",
    "tier": 1,
    "description": "Silueta negra de dragón sobre un escritorio azul.",
    "hint": "Esta distribución de Offensive Security usa un dragón como emblema.",
    "photo": "assets/desktops/09.webp",
    "drawing": "assets/desktops/09-i.webp"
  },
  {
    "id": "elementary",
    "name": "elementary OS",
    "tier": 1,
    "description": "Valle de montaña, menú superior fino y dock inferior.",
    "hint": "Su escritorio propio se llama Pantheon.",
    "photo": "assets/desktops/10.webp",
    "drawing": "assets/desktops/10-i.webp"
  },
  {
    "id": "raspberry",
    "name": "Raspberry Pi OS",
    "tier": 1,
    "description": "Paisaje naranja y barra superior con menú en su extremo izquierdo.",
    "hint": "Está diseñado para una familia de ordenadores de placa única.",
    "photo": "assets/desktops/11.webp",
    "drawing": "assets/desktops/11-i.webp"
  },
  {
    "id": "chrome",
    "name": "ChromiumOS",
    "tier": 1,
    "description": "Un navegador domina la pantalla sobre una estantería inferior de aplicaciones.",
    "hint": "Es el proyecto abierto en el que se basa el sistema de los Chromebook.",
    "photo": "assets/desktops/12.webp",
    "drawing": "assets/desktops/12-i.webp"
  },
  {
    "id": "zorin",
    "name": "Zorin OS",
    "tier": 1,
    "description": "Menú oscuro en la base de un escritorio con paisaje de montaña.",
    "hint": "Permite cambiar la disposición del escritorio para facilitar la transición desde otros sistemas.",
    "photo": "assets/desktops/13.webp",
    "drawing": "assets/desktops/13-i.webp"
  },
  {
    "id": "reactos",
    "name": "ReactOS",
    "tier": 1,
    "description": "Iconos clásicos alineados a la izquierda sobre un fondo espacial.",
    "hint": "Es un proyecto libre orientado a la compatibilidad con aplicaciones de la familia NT.",
    "photo": "assets/desktops/14.webp",
    "drawing": "assets/desktops/14-i.webp"
  },
  {
    "id": "kubuntu",
    "name": "Kubuntu",
    "tier": 1,
    "description": "Lanzador oscuro en la esquina inferior sobre un fondo de costa.",
    "hint": "Es el sabor de la familia de Canonical con KDE Plasma.",
    "photo": "assets/desktops/15.webp",
    "drawing": "assets/desktops/15-i.webp"
  },
  {
    "id": "manjaro",
    "name": "Manjaro",
    "tier": 1,
    "description": "Franja diagonal verde y oscura y un menú en la esquina del escritorio.",
    "hint": "Esta distribución de actualización continua tiene una edición con Xfce.",
    "photo": "assets/desktops/16.webp",
    "drawing": "assets/desktops/16-i.webp"
  },
  {
    "id": "xubuntu",
    "name": "Xubuntu",
    "tier": 2,
    "description": "Franjas verdes oblicuas y un panel en el borde superior.",
    "hint": "Es el sabor de la familia de Canonical basado en Xfce.",
    "photo": "assets/desktops/17.webp",
    "drawing": "assets/desktops/17-i.webp"
  },
  {
    "id": "mate",
    "name": "Ubuntu MATE",
    "tier": 2,
    "description": "Polígonos verdes con un emblema circular y dos paneles.",
    "hint": "Su entorno conserva el diseño tradicional de GNOME 2.",
    "photo": "assets/desktops/18.webp",
    "drawing": "assets/desktops/18-i.webp"
  },
  {
    "id": "opensuse",
    "name": "openSUSE Leap",
    "tier": 2,
    "description": "Emblema de camaleón en un panel sobre fondo verde.",
    "hint": "Esta edición del camaleón usa lanzamientos periódicos.",
    "photo": "assets/desktops/19.webp",
    "drawing": "assets/desktops/19-i.webp"
  },
  {
    "id": "mx",
    "name": "MX Linux",
    "tier": 2,
    "description": "Camino curvo iluminado y reloj vertical a la derecha.",
    "hint": "Las comunidades de antiX y MEPIS colaboraron en su origen.",
    "photo": "assets/desktops/20.webp",
    "drawing": "assets/desktops/20-i.webp"
  },
  {
    "id": "deepin",
    "name": "Deepin",
    "tier": 2,
    "description": "Pliegues azules y panel inferior de aplicaciones.",
    "hint": "Su entorno de escritorio se conoce por las siglas DDE.",
    "photo": "assets/desktops/21.webp",
    "drawing": "assets/desktops/21-i.webp"
  },
  {
    "id": "solus",
    "name": "Solus",
    "tier": 2,
    "description": "Ondas azules y un panel lateral de calendario y notificaciones.",
    "hint": "Su edición Budgie incluye el panel lateral Raven.",
    "photo": "assets/desktops/22.webp",
    "drawing": "assets/desktops/22-i.webp"
  },
  {
    "id": "tails",
    "name": "Tails",
    "tier": 2,
    "description": "Navegador con una página púrpura bajo una barra oscura.",
    "hint": "Arranca desde una memoria USB y dirige sus conexiones por Tor.",
    "photo": "assets/desktops/23.webp",
    "drawing": "assets/desktops/23-i.webp"
  },
  {
    "id": "haiku",
    "name": "Haiku",
    "tier": 3,
    "description": "Ventana de archivos con pestaña amarilla sobre fondo azul.",
    "hint": "Este sistema libre continúa el diseño de BeOS.",
    "photo": "assets/desktops/24.webp",
    "drawing": "assets/desktops/24-i.webp"
  },
  {
    "id": "free",
    "name": "FreeDOS",
    "tier": 3,
    "description": "Editor de texto con fondo azul y cuadros de diálogo dibujados con caracteres.",
    "hint": "Puede ejecutar programas clásicos para entornos DOS.",
    "photo": "assets/desktops/25.webp",
    "drawing": "assets/desktops/25-i.webp"
  },
  {
    "id": "bsd",
    "name": "GhostBSD",
    "tier": 3,
    "description": "Menú tradicional y paisaje costero al atardecer.",
    "hint": "Esta variante de escritorio pertenece a la familia de FreeBSD.",
    "photo": "assets/desktops/26.webp",
    "drawing": "assets/desktops/26-i.webp"
  },
  {
    "id": "puppy",
    "name": "Puppy Linux",
    "tier": 3,
    "description": "Iconos de utilidades sobre un planeta y un horizonte oscuro.",
    "hint": "Esta distribución ligera puede cargarse en memoria RAM.",
    "photo": "assets/desktops/27.webp",
    "drawing": "assets/desktops/27-i.webp"
  },
  {
    "id": "pepper",
    "name": "Peppermint OS",
    "tier": 3,
    "description": "Zorro sobre un fondo de bosque y menú de dos columnas.",
    "hint": "Su nombre en inglés corresponde a una planta aromática.",
    "photo": "assets/desktops/28.webp",
    "drawing": "assets/desktops/28-i.webp"
  },
  {
    "id": "studio",
    "name": "Ubuntu Studio",
    "tier": 3,
    "description": "Nebulosa azul grisácea y barra superior de aplicaciones.",
    "hint": "Esta edición agrupa herramientas de producción musical, vídeo y gráficos.",
    "photo": "assets/desktops/29.webp",
    "drawing": "assets/desktops/29-i.webp"
  },
  {
    "id": "q4os",
    "name": "Q4OS",
    "tier": 3,
    "description": "Menú clásico en dos columnas y ventanas claras sobre fondo azul grisáceo.",
    "hint": "Ofrece una edición con Trinity, un escritorio derivado de KDE 3.",
    "photo": "assets/desktops/30.webp",
    "drawing": "assets/desktops/30-i.webp"
  }
];
  const originalArt = {
    xp: () => `<div style="width: 100%; height: 210px; background: linear-gradient(180deg, #1e70e9 0%, #4da5fb 50%, #87ceeb 65%, #3cb043 66%, #1b8a24 100%); border-radius: 14px; position: relative; overflow: hidden; box-shadow: inset 0 2px 8px rgba(0,0,0,0.2);">
              <!-- Nubes estilizadas -->
              <div style="position: absolute; top: 20px; left: 40px; width: 80px; height: 30px; background: rgba(255,255,255,0.85); border-radius: 50px;"></div>
              <div style="position: absolute; top: 12px; left: 65px; width: 45px; height: 40px; background: rgba(255,255,255,0.85); border-radius: 50%;"></div>
              <div style="position: absolute; top: 40px; right: 80px; width: 100px; height: 26px; background: rgba(255,255,255,0.7); border-radius: 50px;"></div>
              <!-- Colina verde Bliss -->
              <svg viewBox="0 0 500 200" preserveAspectRatio="none" style="position: absolute; bottom: 30px; left: 0; width: 100%; height: 110px;">
                <path d="M0,120 Q150,40 320,90 T500,60 L500,200 L0,200 Z" fill="#2e7d32" opacity="0.9" />
                <path d="M0,150 Q180,70 380,110 T500,90 L500,200 L0,200 Z" fill="#388e3c" />
              </svg>
              <!-- Barra de tareas clásica azul y botón verde Inicio -->
              <div style="position: absolute; bottom: 0; left: 0; right: 0; height: 32px; background: linear-gradient(180deg, #245edb 0%, #1941a5 100%); display: flex; align-items: center; padding: 0 8px; justify-content: space-between;">
                <div style="background: linear-gradient(180deg, #44b93b 0%, #2f8e28 100%); color: white; font-weight: bold; font-style: italic; font-size: 0.85rem; padding: 3px 12px; border-radius: 0 10px 10px 0; display: flex; align-items: center; gap: 4px; box-shadow: 1px 1px 3px rgba(0,0,0,0.4);">
                  <span style="font-size: 0.9rem;">⊞</span> inicio
                </div>
                <div style="background: #0f2c79; color: #fff; font-size: 0.75rem; padding: 2px 8px; border-radius: 4px;">12:00 PM</div>
              </div>
            </div>`,
    mint: () => `<div style="width: 100%; height: 210px; background: radial-gradient(circle at center, #2e4a38 0%, #152219 100%); border-radius: 14px; position: relative; overflow: hidden; display: flex; align-items: center; justify-content: center; box-shadow: inset 0 2px 8px rgba(0,0,0,0.4);">
              <div style="width: 100px; height: 100px; border-radius: 20px; background: #87cf3e; display: flex; align-items: center; justify-content: center; box-shadow: 0 10px 25px rgba(0,0,0,0.5); border: 4px solid #ffffff;">
                <span style="font-family: monospace; font-size: 3rem; font-weight: 900; color: #1e3a1e;">LM</span>
              </div>
              <div style="position: absolute; bottom: 0; left: 0; right: 0; height: 32px; background: #222222; border-top: 2px solid #87cf3e; display: flex; align-items: center; padding: 0 10px;">
                <span style="background: #87cf3e; color: #111; font-weight: bold; font-size: 0.75rem; padding: 2px 8px; border-radius: 4px;">Menú</span>
              </div>
            </div>`,
    ubuntu: () => `<div style="width: 100%; height: 210px; background: linear-gradient(135deg, #77216F 0%, #5E2750 40%, #E95420 100%); border-radius: 14px; position: relative; overflow: hidden; display: flex; align-items: center; justify-content: center; box-shadow: inset 0 2px 8px rgba(0,0,0,0.3);">
              <!-- Logo Círculo de Amigos de Ubuntu -->
              <svg width="110" height="110" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="42" fill="none" stroke="#ffffff" stroke-width="8" opacity="0.9" />
                <circle cx="50" cy="16" r="8" fill="#E95420" stroke="#fff" stroke-width="2" />
                <circle cx="20" cy="67" r="8" fill="#E95420" stroke="#fff" stroke-width="2" />
                <circle cx="80" cy="67" r="8" fill="#E95420" stroke="#fff" stroke-width="2" />
              </svg>
              <!-- Dock lateral estilo Unity/GNOME -->
              <div style="position: absolute; left: 0; top: 0; bottom: 0; width: 36px; background: rgba(0,0,0,0.45); display: flex; flex-direction: column; align-items: center; padding-top: 10px; gap: 8px;">
                <div style="width: 22px; height: 22px; border-radius: 6px; background: #E95420;"></div>
                <div style="width: 22px; height: 22px; border-radius: 6px; background: #38bdf8;"></div>
                <div style="width: 22px; height: 22px; border-radius: 6px; background: #e2e8f0;"></div>
              </div>
            </div>`,
    mac: () => `<div style="width: 100%; height: 210px; background: linear-gradient(180deg, #f97316 0%, #ec4899 50%, #3b82f6 100%); border-radius: 14px; position: relative; overflow: hidden; box-shadow: inset 0 2px 8px rgba(0,0,0,0.3);">
              <!-- Barra superior de menús Apple -->
              <div style="height: 24px; background: rgba(255,255,255,0.7); backdrop-filter: blur(8px); display: flex; align-items: center; padding: 0 12px; gap: 12px; font-size: 0.75rem; font-weight: 600; color: #1e293b;">
                <span style="font-size: 0.95rem;"></span>
                <span>Finder</span>
                <span>Archivo</span>
                <span>Edición</span>
                <span>Visualización</span>
              </div>
              <!-- Dock flotante característico de macOS -->
              <div style="position: absolute; bottom: 10px; left: 50%; transform: translateX(-50%); background: rgba(255,255,255,0.4); backdrop-filter: blur(12px); border: 1px solid rgba(255,255,255,0.6); padding: 6px 14px; border-radius: 16px; display: flex; gap: 8px; box-shadow: 0 10px 25px rgba(0,0,0,0.3);">
                <div style="width: 28px; height: 28px; border-radius: 8px; background: #3b82f6; display: flex; align-items: center; justify-content: center; font-size: 0.8rem;">📂</div>
                <div style="width: 28px; height: 28px; border-radius: 8px; background: #06b6d4; display: flex; align-items: center; justify-content: center; font-size: 0.8rem;">🧭</div>
                <div style="width: 28px; height: 28px; border-radius: 8px; background: #22c55e; display: flex; align-items: center; justify-content: center; font-size: 0.8rem;">💬</div>
                <div style="width: 28px; height: 28px; border-radius: 8px; background: #f43f5e; display: flex; align-items: center; justify-content: center; font-size: 0.8rem;">🎵</div>
              </div>
            </div>`,
    android: () => `<div style="width: 100%; height: 210px; background: #0d1b2a; border-radius: 14px; position: relative; overflow: hidden; display: flex; flex-direction: column; align-items: center; justify-content: center; box-shadow: inset 0 2px 8px rgba(0,0,0,0.5);">
              <!-- Mascota Bugdroid de Android en SVG -->
              <svg width="100" height="90" viewBox="0 0 100 90">
                <!-- Antenas -->
                <line x1="35" y1="20" x2="25" y2="5" stroke="#3DDC84" stroke-width="4" stroke-linecap="round"/>
                <line x1="65" y1="20" x2="75" y2="5" stroke="#3DDC84" stroke-width="4" stroke-linecap="round"/>
                <!-- Cabeza semicircular -->
                <path d="M 20 40 A 30 30 0 0 1 80 40 Z" fill="#3DDC84" />
                <!-- Ojos -->
                <circle cx="38" cy="28" r="3.5" fill="#ffffff"/>
                <circle cx="62" cy="28" r="3.5" fill="#ffffff"/>
                <!-- Cuerpo -->
                <rect x="22" y="44" width="56" height="38" rx="8" fill="#3DDC84"/>
              </svg>
              <!-- Barra de navegación inferior móvil -->
              <div style="position: absolute; bottom: 8px; display: flex; gap: 40px; color: #94a3b8; font-size: 0.9rem;">
                <span>◀</span>
                <span>●</span>
                <span>■</span>
              </div>
            </div>`,
    classic: () => `<div style="width: 100%; height: 210px; background: #008080; border-radius: 14px; position: relative; overflow: hidden; box-shadow: inset 0 2px 8px rgba(0,0,0,0.3);">
              <!-- Ventana clásica gris 3D -->
              <div style="position: absolute; top: 25px; left: 50%; transform: translateX(-50%); width: 240px; background: #c0c0c0; border: 2px solid #ffffff; border-right-color: #000; border-bottom-color: #000; box-shadow: 2px 2px 6px rgba(0,0,0,0.4);">
                <div style="background: #000080; color: #fff; padding: 3px 6px; font-size: 0.75rem; font-weight: bold; display: flex; justify-content: space-between;">
                  <span>Mi PC</span>
                  <div style="background: #c0c0c0; color: #000; width: 14px; height: 12px; text-align: center; font-size: 0.65rem; border: 1px solid #fff; border-right-color: #000; border-bottom-color: #000;">✕</div>
                </div>
                <div style="padding: 10px; font-size: 0.75rem; color: #000;">
                  💾 Disco local (C:)<br>
                  💿 Unidad de CD-ROM (D:)
                </div>
              </div>
              <!-- Barra de tareas retro Windows 95 -->
              <div style="position: absolute; bottom: 0; left: 0; right: 0; height: 32px; background: #c0c0c0; border-top: 2px solid #ffffff; display: flex; align-items: center; padding: 0 6px; justify-content: space-between;">
                <div style="background: #c0c0c0; border: 2px solid #ffffff; border-right-color: #000; border-bottom-color: #000; padding: 2px 8px; font-weight: bold; font-size: 0.8rem; display: flex; align-items: center; gap: 4px;">
                  <span style="color: #c00;">⊞</span> Inicio
                </div>
                <div style="border: 2px solid #808080; border-right-color: #fff; border-bottom-color: #fff; padding: 2px 6px; font-size: 0.75rem;">12:00</div>
              </div>
            </div>`
  };
  const levels = {
    Novato:     {seconds: 35, fraction: .28, hint: true,  counts: [6,0,0,0], icon:'🌱', xpCap:150},
    Intermedio: {seconds: 28, fraction: .45, hint: true,  counts: [2,6,0,0], icon:'💎', xpCap:165},
    Avanzado:   {seconds: 22, fraction: .63, hint: false, counts: [0,3,7,0], icon:'✦', xpCap:185},
    Experto:    {seconds: 18, fraction: .78, hint: false, counts: [0,1,4,7], icon:'👑', xpCap:210}
  };
  function shuffle(items) {
    const list = [...items];
    for (let end = list.length-1; end>0; end--) {
      const pick = Math.floor(Math.random()*(end+1));
      [list[pick],list[end]] = [list[end],list[pick]];
    }
    return list;
  }
  function deal(level) {
    const deck = shuffle(levels[level].counts.flatMap((count,tier) =>
      shuffle(entries.filter(row => row.tier === tier)).slice(0,count)));
    // Reserva una captura para cada ronda par. Los clásicos ilustrados ocupan las impares.
    const photos = deck.filter(entry => entry.photo).slice(0, Math.floor(deck.length/2));
    const drawings = shuffle(deck.filter(entry => !photos.includes(entry)));
    return deck.map((_,i) => i%2 ? photos.shift() : drawings.shift());
  }
  function mask(name,fraction) {
    const letters = [...name].map((c,i) => /[A-Z0-9]/.test(c) ? i : -1).filter(i=>i>=0);
    const count = Math.min(letters.length-1, Math.max(1,Math.round(letters.length*fraction)));
    return new Set(shuffle(letters).slice(0,count));
  }
  function illustrate(entry) {
    return originalArt[entry.id] ? originalArt[entry.id]() : '<img src="'+entry.drawing+'" alt="">';
  }
  window.TIQuest.desktopQuiz = {levels,deal,mask,illustrate};
})();
