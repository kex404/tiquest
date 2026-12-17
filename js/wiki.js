/**
 * TI Quest - WikiTI: Enciclopedia Libre Offline + Búsqueda Web Integrada Estilo Google
 * Biblioteca enciclopédica de tecnología y cultura general disponible sin internet,
 * integrada con el buscador global y con resultados web estilo Google dentro de la página.
 */

(function () {
  'use strict';

  window.TIQuest = window.TIQuest || {};

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function normalizeText(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  const WIKI_ARTICLES = [
    // =====================================================================
    // COMPUTACIÓN Y HARDWARE
    // =====================================================================
    {
      id: 'historia-computacion',
      title: 'Historia de la computación',
      category: 'Computación',
      icon: '🏛️',
      topicLink: 'historia',
      keywords: 'historia eniac babbage ada lovelace turing transistor microprocesador ley moore',
      summary: 'La historia de la computación abarca desde los instrumentos mecánicos de conteo como el ábaco hasta los microprocesadores modernos de miles de millones de transistores, la Internet global y la inteligencia artificial.',
      infobox: {
        'Período': '2400 a.C. – Actualidad',
        'Pioneros clave': 'Charles Babbage, Ada Lovelace, Alan Turing',
        'Hitos': 'ENIAC (1945), Transistor (1947), Intel 4004 (1971)',
        'Principio rector': 'Ley de Moore y miniaturización'
      },
      sections: [
        {
          heading: 'De los dispositivos mecánicos al diseño programable',
          paragraphs: [
            'Antes de la electricidad, el cálculo dependía de mecanismos físicos como el ábaco, la regla de cálculo y calculadoras de engranajes como la Pascalina (1642). En 1837, Charles Babbage concibió la Máquina Analítica, que ya separaba memoria ("almacén") y unidad de cálculo ("molino").',
            'En 1843, Ada Lovelace publicó un algoritmo detallado para calcular números de Bernoulli en esa máquina, advirtiendo que los computadores podrían manipular símbolos, música y lógica, no solo aritmética.'
          ]
        },
        {
          heading: 'Generaciones electrónicas (válvulas a microchips)',
          paragraphs: [
            'La primera generación usó tubos de vacío (ENIAC, 1945), enormes, calientes y frágiles. La invención del transistor en Bell Labs (1947) inauguró la segunda generación, reduciendo tamaño, calor y fallos.',
            'Con los circuitos integrados (1958) y el primer microprocesador comercial, Intel 4004 (1971), toda la CPU cupo en una uña de silicio. Desde 1965, la Ley de Moore anticipó la duplicación de transistores cada dos años.'
          ]
        },
        {
          heading: 'Computadora personal, Web y era móvil',
          paragraphs: [
            'Entre 1975 y 1995 nacieron la computadora personal con interfaz gráfica de ventanas y ratón, y la World Wide Web (Tim Berners-Lee, 1989). Hoy un teléfono inteligente supera millones de veces la capacidad de cómputo del programa espacial Apolo.'
          ]
        }
      ],
      related: ['cpu', 'codigo-binario', 'redes-internet'],
      references: ['Ceruzzi, P. E. A History of Modern Computing (MIT Press).', 'Swade, D. The Difference Engine.']
    },
    {
      id: 'cpu',
      title: 'Unidad central de procesamiento (CPU)',
      category: 'Computación',
      icon: '🧠',
      topicLink: 'hardware',
      keywords: 'cpu procesador alu uc registros fetch decode execute ghz nucleos hilos cache',
      summary: 'La CPU (Central Processing Unit) es el circuito integrado encargado de interpretar y ejecutar las instrucciones de los programas mediante operaciones aritméticas, lógicas y de control.',
      infobox: {
        'Función': 'Ejecución de instrucciones',
        'Componentes': 'ALU, Unidad de Control, Registros, Caché',
        'Velocidad': 'Gigahercios (GHz)',
        'Arquitecturas': 'x86-64 (PC), ARM (móviles y servidores)'
      },
      sections: [
        {
          heading: 'Ciclo de instrucción: Fetch · Decode · Execute',
          paragraphs: [
            'Cada núcleo de CPU repite miles de millones de veces por segundo tres pasos básicos: Fetch (busca la instrucción desde la memoria o caché), Decode (la Unidad de Control traduce la instrucción binaria) y Execute (la ALU realiza el cálculo o mueve datos).'
          ]
        },
        {
          heading: 'Núcleos, hilos y memoria caché',
          paragraphs: [
            'Los procesadores modernos integran múltiples núcleos físicos en un mismo chip para atender varias tareas en paralelo, y usan memorias caché ultra rápidas (L1, L2 y L3) dentro del silicio para no esperar a la RAM.'
          ]
        }
      ],
      related: ['memoria-ram', 'placa-base', 'gpu'],
      references: ['Patterson, D. A., & Hennessy, J. L. Computer Organization and Design.']
    },
    {
      id: 'memoria-ram',
      title: 'Memoria RAM y jerarquía de almacenamiento',
      category: 'Computación',
      icon: '⚡',
      topicLink: 'hardware',
      keywords: 'ram ddr4 ddr5 dual channel volatil ssd nvme hdd almacenamiento',
      summary: 'La memoria de acceso aleatorio (RAM) almacena de forma temporal y ultrarrápida los programas y datos activos mientras el equipo está encendido, complementando al almacenamiento permanente como SSD y HDD.',
      infobox: {
        'Tipo de memoria': 'Volátil (requiere energía)',
        'Estándares': 'DDR4 y DDR5',
        'Latencia típica': '~50–70 nanosegundos',
        'Almacenamiento fijo': 'SSD NVMe (NAND Flash) y HDD'
      },
      sections: [
        {
          heading: '¿Por qué no basta solo con tener disco o solo RAM?',
          paragraphs: [
            'Un SSD NVMe conserva tus fotos, documentos y sistema operativo incluso sin corriente, alcanzando velocidades de varios gigabytes por segundo. Sin embargo, la RAM es todavía decenas de veces más veloz y admite reescritura instantánea sin desgaste mecánico.',
            'Cuando abres aplicaciones, el sistema operativo las copia del SSD a la RAM; si la RAM se llena, recurre al archivo de paginación en disco y el sistema se vuelve lento.'
          ]
        },
        {
          heading: 'Dual Channel y ancho de banda',
          paragraphs: [
            'Instalar dos módulos idénticos de RAM en las ranuras correctas activa el modo Dual Channel, duplicando los carriles simultáneos entre memoria y procesador.'
          ]
        }
      ],
      related: ['cpu', 'placa-base', 'sistemas-operativos'],
      references: ['Tanenbaum, A. S. Structured Computer Organization.']
    },
    {
      id: 'gpu',
      title: 'Unidad de procesamiento gráfico (GPU)',
      category: 'Computación',
      icon: '🎮',
      topicLink: 'hardware',
      keywords: 'gpu tarjeta grafica vram paralelismo videojuegos ia cuda ray tracing',
      summary: 'La GPU es un procesador especializado en cálculos masivamente paralelos, diseñado originalmente para gráficos 3D en tiempo real y hoy esencial también en edición de video e inteligencia artificial.',
      infobox: {
        'Arquitectura': 'Miles de micro-núcleos paralelos',
        'Memoria propia': 'VRAM (GDDR6 / GDDR7 / HBM)',
        'Interfaz': 'PCI Express x16',
        'Usos clave': '3D, simulación física, entrenamiento IA'
      },
      sections: [
        {
          heading: 'CPU frente a GPU: secuencia vs. paralelismo',
          paragraphs: [
            'Mientras una CPU prioriza pocos núcleos muy rápidos y complejos para lógica secuencial, una GPU agrupa miles de núcleos más simples capaces de calcular millones de píxeles o multiplicaciones de matrices al mismo tiempo.'
          ]
        },
        {
          heading: 'Impacto en ciencia e inteligencia artificial',
          paragraphs: [
            'El entrenamiento de redes neuronales profundas exige millones de operaciones matriciales simultáneas, razón por la cual las GPU y aceleradores de IA dominan los centros de datos científicos modernos.'
          ]
        }
      ],
      related: ['cpu', 'inteligencia-artificial', 'placa-base'],
      references: ['NVIDIA / Khronos Group: Fundamentos de Arquitectura Gráfica Paralela.']
    },
    {
      id: 'placa-base',
      title: 'Placa base (Motherboard), Socket y PSU',
      category: 'Computación',
      icon: '🧩',
      topicLink: 'hardware',
      keywords: 'placa base motherboard socket pcie chipset vrm fuente psu 80 plus',
      summary: 'La placa base es el circuito impreso principal que interconecta CPU, memoria RAM, tarjetas de expansión y almacenamiento, alimentado con voltajes regulados por la fuente de poder (PSU).',
      infobox: {
        'Factores de forma': 'ATX, Micro-ATX, Mini-ITX',
        'Buses': 'PCIe, SATA, USB, M.2 NVMe',
        'Alimentación': 'Fuente PSU 80 Plus (+12V / +5V / +3.3V)',
        'Firmware': 'UEFI con verificación POST'
      },
      sections: [
        {
          heading: 'Compatibilidad física y eléctrica',
          paragraphs: [
            'Un procesador solo encaja en su socket compatible (por ejemplo LGA 1700 o AM5) y requiere un chipset acorde. Las fases VRM reducen los 12V de la fuente hasta ~1.1V–1.3V estables para proteger el silicio.'
          ]
        },
        {
          heading: 'Fuente de alimentación PSU y enfriamiento',
          paragraphs: [
            'La fuente convierte corriente alterna doméstica en corriente continua estabilizada. Una certificación 80 Plus indica alta eficiencia energética y menos calor desperdiciado dentro del chasis.'
          ]
        }
      ],
      related: ['cpu', 'memoria-ram', 'electricidad'],
      references: ['Mueller, S. Upgrading and Repairing PCs.']
    },
    {
      id: 'sistemas-operativos',
      title: 'Sistema operativo y Kernel',
      category: 'Computación',
      icon: '🖥️',
      topicLink: 'sistemas-operativos',
      keywords: 'sistema operativo kernel procesos pid planificador memoria virtual drivers uefi',
      summary: 'El sistema operativo es el software base que gestiona los recursos físicos de una computadora (CPU, memoria, almacenamiento y periféricos) y ofrece un entorno seguro para las aplicaciones.',
      infobox: {
        'Núcleo': 'Kernel (Espacio privilegiado)',
        'Funciones': 'Procesos, memoria, E/S, archivos, seguridad',
        'Ejemplos': 'Linux, Windows, macOS, Android, iOS',
        'Inicio': 'UEFI → Bootloader → Kernel'
      },
      sections: [
        {
          heading: 'Multitarea y memoria virtual',
          paragraphs: [
            'Mediante el planificador (scheduler), el Kernel asigna milisegundos de procesador a cada proceso identificado por su PID. A la vez, la unidad MMU aísla la memoria de cada programa para que un fallo en una app no derribe todo el sistema.'
          ]
        },
        {
          heading: 'Drivers y sistemas de archivos',
          paragraphs: [
            'Los controladores (drivers) traducen peticiones genéricas del software a las señales específicas de cada tarjeta de red, audio o video. Los archivos se organizan jerárquicamente en formatos como NTFS, ext4 o APFS.'
          ]
        }
      ],
      related: ['linux', 'cpu', 'memoria-ram'],
      references: ['Silberschatz, A., Galvin, P., & Gagne, G. Operating System Concepts.']
    },
    {
      id: 'linux',
      title: 'GNU/Linux y Software Libre',
      category: 'Computación',
      icon: '🐧',
      topicLink: 'sistemas-operativos',
      keywords: 'linux gnu kernel linus torvalds ubuntu debian fedora arch terminal bash permisos',
      summary: 'GNU/Linux combina el núcleo Linux creado por Linus Torvalds en 1991 con herramientas libres del proyecto GNU, impulsando la mayoría de servidores de Internet, supercomputadoras y dispositivos Android.',
      infobox: {
        'Creación del Kernel': '1991 (Linus Torvalds)',
        'Licencia': 'GPL (Software Libre / Código Abierto)',
        'Distribuciones': 'Debian, Ubuntu, Fedora, Arch, Mint',
        'Interfaz clave': 'Shell Bash / Zsh y permisos rwx'
      },
      sections: [
        {
          heading: '¿Qué es una distribución Linux?',
          paragraphs: [
            'Una distribución empaqueta el Kernel Linux junto con un gestor de paquetes, librerías, entorno de escritorio (GNOME, KDE, XFCE) y utilidades listas para usar según cada necesidad, desde equipos domésticos hasta auditoría de seguridad o servidores en la nube.'
          ]
        },
        {
          heading: 'Filosofía de permisos y terminal',
          paragraphs: [
            'Cada archivo define permisos de lectura (r), escritura (w) y ejecución (x) para dueño, grupo y otros. El usuario estándar trabaja seguro y solo solicita privilegios administrativos temporales mediante sudo.'
          ]
        }
      ],
      related: ['sistemas-operativos', 'programacion', 'ciberseguridad'],
      references: ['Ward, B. How Linux Works (No Starch Press).']
    },

    // =====================================================================
    // REDES Y WEB
    // =====================================================================
    {
      id: 'redes-internet',
      title: 'Redes de computadoras e Internet',
      category: 'Redes y Web',
      icon: '🌐',
      topicLink: 'redes',
      keywords: 'redes internet tcp ip lan wan switch mac router ipv4 ipv6 fibra rj45',
      summary: 'Una red conecta dos o más dispositivos para intercambiar datos y recursos; Internet es la red global interconectada que enlaza millones de redes autónomas usando la familia de protocolos TCP/IP.',
      infobox: {
        'Protocolo base': 'TCP/IP (v4 y v6)',
        'Equipos clave': 'Switch (capa 2 MAC) y Router (capa 3 IP)',
        'Cableado LAN': 'UTP RJ45 (T568A / T568B)',
        'Medios': 'Cobre, Fibra óptica y Radio Wi-Fi'
      },
      sections: [
        {
          heading: 'Conmutación de paquetes y enrutamiento',
          paragraphs: [
            'En lugar de reservar una línea fija exclusiva como la telefonía antigua, Internet divide los datos en pequeños paquetes independientes (MTU ~1,500 bytes). Si un enlace falla, los routers desvían los paquetes por rutas alternativas.',
            'Dentro de una red local (LAN), el Switch envía tramas por dirección física MAC; entre redes distintas, el Router examina direcciones IP y tablas de enrutamiento.'
          ]
        },
        {
          heading: 'IPv4 frente a IPv6',
          paragraphs: [
            'IPv4 utiliza direcciones de 32 bits (~4.3 mil millones de combinaciones), por lo que Internet migra progresivamente hacia IPv6 de 128 bits, con espacio prácticamente inagotable para miles de millones de dispositivos IoT.'
          ]
        }
      ],
      related: ['http-dns', 'ciberseguridad', 'historia-computacion'],
      references: ['Kurose, J. F., & Ross, K. W. Computer Networking: A Top-Down Approach.']
    },
    {
      id: 'http-dns',
      title: 'World Wide Web, DNS y HTTPS',
      category: 'Redes y Web',
      icon: '🔗',
      topicLink: 'redes',
      keywords: 'www web dns http https tls puerto 80 443 navegador tim berners lee url html',
      summary: 'La World Wide Web es el sistema de documentos hipertexto y aplicaciones que funciona sobre Internet, apoyándose en el sistema DNS para traducir nombres en direcciones IP y en HTTPS para proteger cada conexión.',
      infobox: {
        'Inventor Web': 'Tim Berners-Lee (CERN, 1989)',
        'Resolución': 'DNS (Puerto 53)',
        'Puertos Web': 'HTTP (:80) · HTTPS cifrado (:443)',
        'Estándares': 'HTML, CSS, JavaScript y TLS 1.3'
      },
      sections: [
        {
          heading: 'Internet y la Web no son lo mismo',
          paragraphs: [
            'Internet es la infraestructura física y lógica de carreteras (cables submarinos, routers, TCP/IP). La Web es uno de los servicios que circulan por esas carreteras, junto al correo electrónico, videollamadas o videojuegos en línea.'
          ]
        },
        {
          heading: 'El viaje de una dirección URL',
          paragraphs: [
            'Al teclear un dominio, tu equipo pregunta al servidor DNS por su IP, establece un saludo TCP (SYN · SYN-ACK · ACK), negocia llaves cifradas TLS sobre el puerto 443 y recibe archivos HTML, CSS y JS que el navegador renderiza en pantalla.'
          ]
        }
      ],
      related: ['redes-internet', 'ciberseguridad', 'programacion'],
      references: ['MDN Web Docs: Cómo funciona la Web.', 'W3C & IETF RFC 9110 / RFC 8446.']
    },

    // =====================================================================
    // PROGRAMACIÓN E IA
    // =====================================================================
    {
      id: 'programacion',
      title: 'Programación, algoritmos y estructuras de datos',
      category: 'Programación',
      icon: '💻',
      topicLink: 'programacion',
      keywords: 'algoritmo variables bucles condicionales funciones listas diccionarios git debugging pseint',
      summary: 'La programación consiste en diseñar algoritmos claros y traducirlos a lenguajes comprensibles por la computadora usando variables, estructuras de control, modularidad y estructuras de datos eficientes.',
      infobox: {
        'Pilares': 'Secuencia, selección (if), iteración (bucles)',
        'Estructuras': 'Listas, pilas, colas, árboles, diccionarios',
        'Control versiones': 'Git (commits, ramas, historial)',
        'Calidad': 'Pruebas unitarias y depuración'
      },
      sections: [
        {
          heading: 'Pensamiento algorítmico',
          paragraphs: [
            'Un algoritmo es una receta finita y sin ambigüedades: recibe entradas, las procesa en pasos ordenados y entrega una salida verificable. Antes de codificar en lenguajes formales, pseudocódigos como PSeInt ayudan a validar la lógica.'
          ]
        },
        {
          heading: 'Estructuras de datos y complejidad',
          paragraphs: [
            'Guardar datos en una lista permite recorrerlos por posición índice [0..n], mientras un diccionario o tabla hash localiza claves al instante en tiempo O(1). Elegir la estructura adecuada puede acelerar un programa cientos de veces.'
          ]
        }
      ],
      related: ['python', 'codigo-binario', 'inteligencia-artificial'],
      references: ['Cormen, T. H. et al. Introduction to Algorithms (MIT Press).']
    },
    {
      id: 'python',
      title: 'Python (lenguaje de programación)',
      category: 'Programación',
      icon: '🐍',
      topicLink: 'programacion',
      keywords: 'python guido van rossum sintaxis indentacion ia backend scripting assert',
      summary: 'Python es un lenguaje de programación de alto nivel creado por Guido van Rossum en 1991, célebre por su sintaxis legible basada en indentación y su enorme ecosistema para educación, web, automatización e inteligencia artificial.',
      infobox: {
        'Creador': 'Guido van Rossum (1991)',
        'Paradigma': 'Multiparadigma (imperativo, POO, funcional)',
        'Tipado': 'Dinámico y fuerte',
        'Campos líderes': 'Educación, Ciencia de Datos, IA, Backend'
      },
      sections: [
        {
          heading: 'Legibilidad por diseño',
          paragraphs: [
            'A diferencia de lenguajes que usan llaves para delimitar bloques, Python emplea sangría limpia, reduciendo errores visuales. Un algoritmo aprendido en pseudocódigo en español se traduce casi línea por línea a Python.'
          ]
        },
        {
          heading: 'Baterías incluidas y casos límite',
          paragraphs: [
            'Con librerías estándar y científicas como NumPy o PyTorch, Python impulsa prototipos rápidos y proyectos complejos. Validar funciones con pruebas assert asegura que casos extremos no pasen inadvertidos.'
          ]
        }
      ],
      related: ['programacion', 'inteligencia-artificial', 'linux'],
      references: ['Python Software Foundation: Documentación oficial de Python 3.']
    },
    {
      id: 'inteligencia-artificial',
      title: 'Inteligencia artificial y aprendizaje automático',
      category: 'Programación',
      icon: '🤖',
      topicLink: 'programacion',
      keywords: 'ia inteligencia artificial machine learning redes neuronales llm transformers gpu datos',
      summary: 'La inteligencia artificial estudia cómo construir sistemas capaces de realizar tareas que normalmente requieren inteligencia humana, destacando el aprendizaje automático y las redes neuronales profundas.',
      infobox: {
        'Origen del término': 'Conferencia de Dartmouth (1956)',
        'Subcampos': 'Machine Learning, Deep Learning, PLN, Visión',
        'Hardware clave': 'GPU, TPU y NPU',
        'Desafíos': 'Sesgos de datos, consumo energético, privacidad'
      },
      sections: [
        {
          heading: 'Del software con reglas al aprendizaje con datos',
          paragraphs: [
            'En la programación tradicional el humano escribe reglas explícitas. En Machine Learning, el modelo ajusta millones o miles de millones de parámetros matemáticos a partir de ejemplos hasta reconocer patrones por sí mismo.'
          ]
        },
        {
          heading: 'Modelos de lenguaje y uso responsable',
          paragraphs: [
            'Los transformadores modernos comprenden contexto en texto, imágenes y audio, pero pueden equivocarse ("alucinaciones") si no se verifican fuentes. El criterio humano sigue siendo indispensable.'
          ]
        }
      ],
      related: ['gpu', 'python', 'cerebro-humano'],
      references: ['Russell, S., & Norvig, P. Artificial Intelligence: A Modern Approach.']
    },

    // =====================================================================
    // CIBERSEGURIDAD
    // =====================================================================
    {
      id: 'ciberseguridad',
      title: 'Ciberseguridad y ciberdefensa',
      category: 'Ciberseguridad',
      icon: '🛡️',
      topicLink: 'ciberseguridad',
      keywords: 'ciberseguridad triada cia phishing mfa 2fa firewall vpn ransomware copia 3 2 1',
      summary: 'La ciberseguridad protege sistemas, redes, programas y datos personales frente a accesos no autorizados, robos, sabotajes o extorsiones digitales.',
      infobox: {
        'Modelo central': 'Tríada CIA (Confidencialidad, Integridad, Disponibilidad)',
        'Amenazas comunes': 'Phishing, ransomware, ingeniería social',
        'Defensas base': 'MFA, gestores de claves, copias 3-2-1',
        'Perímetro': 'Firewall y cifrado VPN'
      },
      sections: [
        {
          heading: 'La Tríada CIA e ingeniería social',
          paragraphs: [
            'La mayoría de brechas exitosas no rompen las matemáticas del cifrado sino la confianza humana mediante phishing: correos o mensajes urgentes con dominios imitados para robar credenciales.'
          ]
        },
        {
          heading: 'Capas prácticas de defensa personal',
          paragraphs: [
            'Combinar contraseñas únicas de 14+ caracteres generadas por un gestor, doble factor MFA (o Passkeys), actualizaciones puntuales y copias de seguridad siguiendo la regla 3-2-1 neutraliza la inmensa mayoría de incidentes.'
          ]
        }
      ],
      related: ['criptografia', 'http-dns', 'redes-internet'],
      references: ['NIST Cybersecurity Framework & OWASP Top 10.']
    },
    {
      id: 'criptografia',
      title: 'Criptografía y funciones hash',
      category: 'Ciberseguridad',
      icon: '🔐',
      topicLink: 'ciberseguridad',
      keywords: 'criptografia cifrado aes rsa enigma sha256 hash salt llave publica privada',
      summary: 'La criptografía aplica principios matemáticos para transformar información legible en mensajes cifrados seguros, garantizando privacidad, autenticidad e integridad incluso sobre redes públicas.',
      infobox: {
        'Ramas': 'Cifrado simétrico, asimétrico y hashing',
        'Algoritmos hoy': 'AES-256, RSA, ECC, SHA-256, Argon2',
        'Hito histórico': 'Máquina Enigma y Bletchley Park (Alan Turing)',
        'Aplicación diaria': 'HTTPS, banca, firmas digitales, Passkeys'
      },
      sections: [
        {
          heading: 'Cifrado simétrico vs. llave pública',
          paragraphs: [
            'El cifrado simétrico (AES) usa la misma llave secreta para cerrar y abrir el mensaje a altísima velocidad. El cifrado asimétrico usa una llave pública para cifrar o verificar y una privada que jamás sale del dispositivo.'
          ]
        },
        {
          heading: 'Huellas hash y protección de contraseñas',
          paragraphs: [
            'Una función hash como SHA-256 es un camino de una sola dirección: produce una huella única fija y no permite recuperar la clave original. Añadir un salt aleatorio impide ataques con tablas precalculadas.'
          ]
        }
      ],
      related: ['ciberseguridad', 'codigo-binario', 'http-dns'],
      references: ['Singh, S. The Code Book.', 'Paar, C., & Pelzl, J. Understanding Cryptography.']
    },

    // =====================================================================
    // CIENCIA Y CULTURA GENERAL (BIBLIOTECA OFFLINE MULTITEMA)
    // =====================================================================
    {
      id: 'codigo-binario',
      title: 'Sistema binario y álgebra de Boole',
      category: 'Ciencia y Cultura',
      icon: '0️⃣',
      keywords: 'binario bit byte boole george boole shannon compuertas logicas and or xor hex',
      summary: 'El sistema binario representa toda la información numérica, textual y multimedia usando únicamente dos estados (0 y 1), fundamentado en el álgebra booleana aplicada a circuitos eléctricos.',
      infobox: {
        'Base numérica': 'Base 2 (dígitos 0 y 1)',
        'Unidad mínima': '1 bit · 8 bits = 1 byte',
        'Fundamento lógico': 'George Boole (1854) y Claude Shannon (1937)',
        'Compuertas': 'AND, OR, NOT, NAND, XOR'
      },
      sections: [
        {
          heading: 'Por qué las computadoras prefieren el 0 y el 1',
          paragraphs: [
            'Distinguir con exactitud 10 niveles de voltaje sería frágil ante ruido eléctrico y calor. Distinguir únicamente entre voltaje alto (1) y bajo (0) permite fabricar miles de millones de interruptores microscópicos ultra confiables.'
          ]
        },
        {
          heading: 'De bits a letras, píxeles y sonido',
          paragraphs: [
            'Combinando grupos de 8 bits (1 byte = 256 valores) y códigos como UTF-8 o RGB, el mismo lenguaje de ceros y unos codifica libros enteros, fotografías de alta resolución y música.'
          ]
        }
      ],
      related: ['historia-computacion', 'cpu', 'matematicas-historia'],
      references: ['Petzold, C. Code: The Hidden Language of Computer Hardware and Software.']
    },
    {
      id: 'electricidad',
      title: 'Electricidad, voltaje y electromagnetismo',
      category: 'Ciencia y Cultura',
      icon: '⚡',
      keywords: 'electricidad voltaje amperio ohm corriente continua alterna tesla edison faraday maxwell',
      summary: 'La electricidad es el conjunto de fenómenos físicos asociados al movimiento y presencia de cargas eléctricas; su dominio junto al magnetismo permitió tanto la red eléctrica mundial como toda la electrónica moderna.',
      infobox: {
        'Magnitudes': 'Voltio (V), Amperio (A), Ohmio (Ω), Vatio (W)',
        'Ley clave': 'Ley de Ohm: V = I × R',
        'Corrientes': 'Continua (CC/DC en PC) y Alterna (CA/AC en red)',
        'Pioneros': 'Faraday, Maxwell, Tesla, Edison'
      },
      sections: [
        {
          heading: 'Corriente alterna en casa vs. continua en tus chips',
          paragraphs: [
            'Las centrales eléctricas envían corriente alterna (CA) porque su voltaje se eleva fácilmente con transformadores para viajar cientos de kilómetros con pocas pérdidas. Sin embargo, teléfonos y computadoras requieren corriente continua (CC) estable de pocos voltios.'
          ]
        },
        {
          heading: 'Ondas electromagnéticas y comunicaciones',
          paragraphs: [
            'James Clerk Maxwell demostró que electricidad, magnetismo y luz son facetas de un mismo fenómeno. De allí nacieron la radio, las redes celulares, el Wi-Fi y la comunicación satelital.'
          ]
        }
      ],
      related: ['placa-base', 'energia-renovable', 'redes-internet'],
      references: ['Feynman, R. The Feynman Lectures on Physics, Vol. II.']
    },
    {
      id: 'sistema-solar',
      title: 'El Sistema Solar y los planetas',
      category: 'Ciencia y Cultura',
      icon: '🪐',
      keywords: 'sistema solar planetas sol mercurio venus tierra marte jupiter saturno urano neptuno',
      summary: 'El Sistema Solar es el sistema planetario formado hace ~4,600 millones de años alrededor del Sol, integrado por ocho planetas principales, planetas enanos, centenares de lunas, asteroides y cometas.',
      infobox: {
        'Edad estimada': '~4,600 millones de años',
        'Estrella central': 'El Sol (99.86% de la masa del sistema)',
        'Planetas rocosos': 'Mercurio, Venus, Tierra, Marte',
        'Gigantes': 'Júpiter, Saturno, Urano, Neptuno'
      },
      sections: [
        {
          heading: 'Dos regiones bien diferenciadas',
          paragraphs: [
            'Los cuatro planetas interiores son pequeños y rocosos porque el calor cercano al Sol joven dispersó los gases ligeros. Más allá del cinturón de asteroides orbitan gigantes gaseosos y helados con sistemas de anillos y decenas de satélites naturales.'
          ]
        },
        {
          heading: 'Datos sorprendentes de escala',
          paragraphs: [
            'La luz tarda ~8 minutos y 20 segundos en viajar del Sol a la Tierra. Júpiter es tan masivo que supera dos veces y media la masa de todos los demás planetas juntos, y en Venus un día de rotación dura más que su propio año orbital.'
          ]
        }
      ],
      related: ['exploracion-espacial', 'fisica-cuantica'],
      references: ['NASA Solar System Exploration.', 'Sagan, C. Cosmos.']
    },
    {
      id: 'exploracion-espacial',
      title: 'Exploración espacial y computadoras de vuelo',
      category: 'Ciencia y Cultura',
      icon: '🚀',
      keywords: 'espacio cohetes apolo 11 margaret hamilton nasa voyager james webb gps satelites',
      summary: 'La exploración espacial combina física orbital, cohetería y sistemas embebidos de altísima fiabilidad para lanzar satélites GPS, telescopios y misiones tripuladas fuera de la atmósfera terrestre.',
      infobox: {
        'Inicio espacial': 'Sputnik 1 (1957)',
        'Alunizaje': 'Apolo 11 (20 de julio de 1969)',
        'Software espacial': 'Margaret Hamilton (AGC, detección de errores)',
        'Sonda más lejana': 'Voyager 1 (espacio interestelar)'
      },
      sections: [
        {
          heading: 'Ingeniería de software para llegar a la Luna',
          paragraphs: [
            'La computadora de guiado del Apolo 11 (AGC) tenía apenas ~72 KB de memoria fija y operaba a 2 MHz. Margaret Hamilton y su equipo diseñaron prioridades asincrónicas que reiniciaron tareas no críticas en pleno descenso lunar y salvaron el alunizaje.'
          ]
        },
        {
          heading: 'Satélites cotidianos',
          paragraphs: [
            'Hoy constelaciones como GPS o Galileo utilizan relojes atómicos y correcciones de relatividad de Einstein para calcular tu ubicación en el teléfono con metros de precisión.'
          ]
        }
      ],
      related: ['sistema-solar', 'historia-computacion', 'fisica-cuantica'],
      references: ['Mindell, D. Digital Apollo (MIT Press).']
    },
    {
      id: 'adn-biologia',
      title: 'ADN, código genético y biología molecular',
      category: 'Ciencia y Cultura',
      icon: '🧬',
      keywords: 'adn genetica celula doble helice rosalind franklin watson crick crispr bioinformatica',
      summary: 'El ácido desoxirribonucleico (ADN) es la molécula que almacena las instrucciones hereditarias de los seres vivos usando un alfabeto químico de cuatro bases nitrogenadas.',
      infobox: {
        'Estructura': 'Doble hélice (1953)',
        'Alfabeto químico': 'Adenina (A), Timina (T), Citosina (C), Guanina (G)',
        'Evidencia clave': 'Fotografía 51 (Rosalind Franklin)',
        'Disciplina aliada': 'Bioinformática y edición CRISPR'
      },
      sections: [
        {
          heading: 'El almacenamiento de datos más compacto de la naturaleza',
          paragraphs: [
            'Si comparamos el ADN con la informática, en lugar de usar base 2 (0 y 1), la naturaleza codifica en base 4 (A, T, C, G). Un solo gramo de ADN podría almacenar teóricamente cientos de millones de gigabytes.'
          ]
        },
        {
          heading: 'Bioinformática y medicina moderna',
          paragraphs: [
            'Secuenciar un genoma humano completo tomó más de una década en el año 2003; hoy, gracias a algoritmos de cómputo y sensores rápidos, se logra en cuestión de horas.'
          ]
        }
      ],
      related: ['cerebro-humano', 'programacion', 'metodologia-cientifica'],
      references: ['Watson, J. D. et al. Molecular Biology of the Gene.']
    },
    {
      id: 'cerebro-humano',
      title: 'El cerebro humano frente a la computadora',
      category: 'Ciencia y Cultura',
      icon: '🧬',
      keywords: 'cerebro neuronas sinapsis plasticidad neurociencia memoria vs computadora ia',
      summary: 'El cerebro humano es el órgano central del sistema nervioso: con apenas ~20 vatios de energía coordina sentidos, emociones, lenguaje, creatividad y ~86 mil millones de neuronas.',
      infobox: {
        'Neuronas': '~86,000 millones',
        'Conexiones': 'Cientos de billones de sinapsis',
        'Consumo': '~20 W (menos que un foco antiguo)',
        'Rasgo único': 'Neuroplasticidad continua'
      },
      sections: [
        {
          heading: 'Procesamiento masivamente paralelo y plástico',
          paragraphs: [
            'Mientras un centro de datos de inteligencia artificial requiere megavatios para entrenar un modelo, el cerebro aprende conceptos nuevos con unos pocos ejemplos y reorganiza sus conexiones sinápticas mientras duermes.'
          ]
        },
        {
          heading: 'Diferencias clave con el hardware de silicio',
          paragraphs: [
            'Las computadoras ganan por enorme margen en cálculo aritmético exacto y recuperación literal de archivos; el cerebro sobresale en intuición, contexto cambiante, generalización y ahorro energético.'
          ]
        }
      ],
      related: ['inteligencia-artificial', 'adn-biologia', 'cpu'],
      references: ['Kandel, E. Principles of Neural Science.']
    },
    {
      id: 'matematicas-historia',
      title: 'Historia de las matemáticas y el número cero',
      category: 'Ciencia y Cultura',
      icon: '📐',
      keywords: 'matematicas cero al juarismi algoritmo euclides pitagoras fibonacci calculo',
      summary: 'Las matemáticas constituyen el lenguaje universal de patrones, cantidad, espacio y cambio; la invención del sistema posicional decimal con cero y el concepto de algoritmo sentaron las bases de toda la ciencia.',
      infobox: {
        'Origen de "algoritmo"': 'Al-Juarismi (siglo IX)',
        'Hito clave': 'El cero como cifra posicional (India, siglo V–VII)',
        'Ramas': 'Aritmética, álgebra, geometría, cálculo, lógica',
        'Relación TI': 'Criptografía, gráficos 3D y estadística'
      },
      sections: [
        {
          heading: 'Sin el cero posicional no habría informática',
          paragraphs: [
            'Los números romanos servían para contar en monumentos, pero complicaban enormemente multiplicar o dividir. El sistema posicional indio y árabe convirtió la posición de cada dígito —incluido el vacío representado por el cero— en una potencia exacta.'
          ]
        },
        {
          heading: 'Del papiro al motor gráfico 3D',
          paragraphs: [
            'Matrices, trigonometría y cálculo diferencial permiten hoy desde girar objetos en tres dimensiones en pantalla hasta comprimir audio y calcular rutas óptimas en mapas digitales.'
          ]
        }
      ],
      related: ['codigo-binario', 'programacion', 'imprenta-escritura'],
      references: ['Boyer, C. B. A History of Mathematics.']
    },
    {
      id: 'imprenta-escritura',
      title: 'Historia de la escritura y la imprenta',
      category: 'Ciencia y Cultura',
      icon: '📜',
      keywords: 'escritura imprenta gutenberg libros conocimiento biblioteca enciclopedia digital',
      summary: 'La invención de la escritura hace más de 5,000 años permitió externalizar la memoria humana; la imprenta de tipos móviles de Gutenberg (c. 1440) democratizó los libros e impulsó la Revolución Científica.',
      infobox: {
        'Primeros sistemas': 'Cuneiforme (Mesopotamia) y jeroglíficos',
        'Imprenta móvil': 'Bi Sheng (China, s. XI) y Gutenberg (~1440)',
        'Impacto': 'Alfabetización y ciencia abierta',
        'Evolución': 'Enciclopedias digitales y Web actual'
      },
      sections: [
        {
          heading: 'La primera gran revolución de la información',
          paragraphs: [
            'Antes de la imprenta europea, copiar un libro a mano podía llevar meses de trabajo monástico y costaba una fortuna. Con tipos metálicos reutilizables, Europa pasó de decenas de miles a millones de ejemplares impresos en medio siglo.'
          ]
        },
        {
          heading: 'De la biblioteca de Alejandría a la biblioteca en tu dispositivo',
          paragraphs: [
            'Cada salto en soporte —tablilla, papiro, pergamino, papel impreso y almacenamiento digital— multiplicó quiénes podían aprender y compartir descubrimientos sin límite geográfico.'
          ]
        }
      ],
      related: ['historia-computacion', 'http-dns', 'matematicas-historia'],
      references: ['Eisenstein, E. The Printing Revolution in Early Modern Europe.']
    },
    {
      id: 'fisica-cuantica',
      title: 'Física cuántica y computación cuántica',
      category: 'Ciencia y Cultura',
      icon: '⚛️',
      keywords: 'cuantica cubit superposicion entrelazamiento planck einstein foton computadora cuantica',
      summary: 'La mecánica cuántica describe el comportamiento de la materia y la energía a escala atómica y subatómica, donde partículas como electrones y fotones exhiben propiedades discretas, superposición y entrelazamiento.',
      infobox: {
        'Pioneros': 'Max Planck, Albert Einstein, Niels Bohr, Schrödinger',
        'Aplicaciones hoy': 'Láseres, transistores, resonancia magnética, LED',
        'Unidad cuántica': 'Cúbit (superposición de 0 y 1)',
        'Reto': 'Decoherencia y enfriamiento criogénico'
      },
      sections: [
        {
          heading: 'La física cuántica ya está en tu teléfono',
          paragraphs: [
            'Aunque suene futurista, cada transistor semiconductor, pantalla LED, cámara digital y reloj GPS depende de efectos cuánticos descubiertos en el siglo XX.'
          ]
        },
        {
          heading: 'Bits clásicos frente a cúbits',
          paragraphs: [
            'Una computadora cuántica no acelera todos los programas ni reemplaza tu laptop, pero usando superposición e interferencia promete resolver simulaciones moleculares de fármacos o materiales imposibles para supercomputadoras clásicas.'
          ]
        }
      ],
      related: ['cpu', 'criptografia', 'sistema-solar'],
      references: ['Nielsen, M. A., & Chuang, I. L. Quantum Computation and Quantum Information.']
    },
    {
      id: 'energia-renovable',
      title: 'Energías renovables y almacenamiento eléctrico',
      category: 'Ciencia y Cultura',
      icon: '🌱',
      keywords: 'energia renovable solar eolica hidroelectrica baterias litio sostenibilidad centros datos',
      summary: 'Las energías renovables provienen de fuentes naturales virtualmente inagotables a escala humana —como radiación solar, viento, agua o calor geotérmico— y resultan clave para alimentar una sociedad cada vez más digital.',
      infobox: {
        'Fuentes principales': 'Solar fotovoltaica, eólica, hidráulica, geotérmica',
        'Desafío técnico': 'Intermitencia y almacenamiento en red',
        'Almacenamiento': 'Baterías LFP/ion-litio y bombeo hidráulico',
        'Vínculo TI': 'Centros de datos verdes y redes inteligentes'
      },
      sections: [
        {
          heading: 'Redes eléctricas inteligentes (Smart Grids)',
          paragraphs: [
            'A diferencia de una planta térmica constante, el sol y el viento varían minuto a minuto. Sensores IoT, electrónica de potencia y algoritmos predictivos equilibran generación y consumo en tiempo real.'
          ]
        },
        {
          heading: 'Eficiencia computacional',
          paragraphs: [
            'Optimizar algoritmos y usar procesadores eficientes no solo alarga la batería portátil: reduce drásticamente el agua y electricidad necesarias para enfriar grandes centros de datos en la nube.'
          ]
        }
      ],
      related: ['electricidad', 'inteligencia-artificial', 'placa-base'],
      references: ['International Energy Agency (IEA): Renewables & Data Centres Reports.']
    },
    {
      id: 'sonido-digital',
      title: 'Acústica, audio digital y compresión',
      category: 'Ciencia y Cultura',
      icon: '🎵',
      keywords: 'sonido audio digital frecuencia hz muestreo nyquist mp3 flac pcm microfono',
      summary: 'El audio digital convierte vibraciones continuas de presión en el aire en secuencias numéricas discretas mediante muestreo y cuantización, permitiendo editar, transmitir y comprimir música sin ruido analógico.',
      infobox: {
        'Rango audible humano': '20 Hz – 20,000 Hz',
        'Estándar CD': '44,100 Hz · 16 bits estéreo',
        'Teorema base': 'Nyquist-Shannon',
        'Formatos': 'WAV/FLAC (sin pérdida) · MP3/AAC/Opus'
      },
      sections: [
        {
          heading: '¿Por qué el CD muestrea a 44.1 kHz?',
          paragraphs: [
            'Según el teorema de Nyquist-Shannon, para reconstruir fielmente frecuencias de hasta 20 kHz hace falta tomar más del doble de muestras por segundo (>40 kHz).'
          ]
        },
        {
          heading: 'Compresión psicoacústica',
          paragraphs: [
            'Códecs como MP3 u Opus eliminan frecuencias que el oído humano queda enmascarado de percibir ante sonidos más fuertes cercanos, reduciendo el archivo hasta diez veces.'
          ]
        }
      ],
      related: ['codigo-binario', 'electricidad', 'redes-internet'],
      references: ['Pohlmann, K. C. Principles of Digital Audio.']
    },
    {
      id: 'metodologia-cientifica',
      title: 'Método científico y pensamiento crítico',
      category: 'Ciencia y Cultura',
      icon: '🔬',
      keywords: 'metodo cientifico hipotesis experimento evidencia falsabilidad pensamiento critico',
      summary: 'El método científico es un proceso sistemático de investigación basado en observación, formulación de hipótesis comprobables, experimentación controlada y revisión crítica por pares.',
      infobox: {
        'Fases clave': 'Observación → Hipótesis → Experimento → Conclusión',
        'Criterio central': 'Reproducibilidad y falsabilidad (Karl Popper)',
        'Herramientas': 'Control de variables, estadística, revisión por pares',
        'Aplicación TI': 'Depuración (debugging), pruebas A/B, auditoría'
      },
      sections: [
        {
          heading: 'Correlación no implica causalidad',
          paragraphs: [
            'Que dos fenómenos cambien al mismo tiempo no prueba que uno cause al otro. Diseñar grupos de control y medir variables aisladas evita explicaciones falsas o sesgos de confirmación.'
          ]
        },
        {
          heading: 'El método científico en informática',
          paragraphs: [
            'Cuando un programador investiga un bug o un especialista en seguridad analiza un incidente, aplica exactamente el método científico: observa síntomas, formula hipótesis, cambia una sola variable y verifica resultados.'
          ]
        }
      ],
      related: ['programacion', 'matematicas-historia', 'adn-biologia'],
      references: ['Chalmers, A. F. What Is This Thing Called Science?']
    }
  ];

  const ARTICLE_MAP = new Map(WIKI_ARTICLES.map((a) => [a.id, a]));

  class WikiEngine {
    constructor() {
      this.activeCategory = 'Todas';
      this.currentArticleId = null;
      this.mode = 'home'; // 'home' | 'article' | 'websearch'
      this.lastWebQuery = '';
      this.webState = {
        loading: false,
        offline: false,
        results: [],
        error: ''
      };
    }

    getAllArticles() {
      return WIKI_ARTICLES.slice();
    }

    getArticle(id) {
      return ARTICLE_MAP.get(id) || null;
    }

    getCategories() {
      const cats = new Set(['Todas']);
      WIKI_ARTICLES.forEach((a) => cats.add(a.category));
      return Array.from(cats);
    }

    searchLocal(query) {
      const q = normalizeText(query).trim();
      if (q.length < 2) return [];
      const terms = q.split(/\s+/).filter(Boolean);
      return WIKI_ARTICLES
        .map((art) => {
          const hayTitle = normalizeText(art.title);
          const hayKeys = normalizeText(art.keywords);
          const haySummary = normalizeText(art.summary);
          const hayBody = normalizeText(
            art.sections.map((s) => `${s.heading} ${s.paragraphs.join(' ')}`).join(' ')
          );
          let score = 0;
          if (hayTitle.includes(q)) score += 12;
          if (hayKeys.includes(q)) score += 8;
          if (haySummary.includes(q)) score += 5;
          terms.forEach((t) => {
            if (t.length < 2) return;
            if (hayTitle.includes(t)) score += 4;
            if (hayKeys.includes(t)) score += 3;
            if (haySummary.includes(t)) score += 2;
            if (hayBody.includes(t)) score += 1;
          });
          return { art, score };
        })
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score)
        .map((x) => x.art);
    }

    _searchLocalChispas(query) {
      const q = normalizeText(query).trim();
      if (q.length < 2 || !Array.isArray(window.TIQuest?.chispas)) return [];
      return window.TIQuest.chispas
        .filter((fact) => normalizeText(fact).includes(q))
        .slice(0, 4);
    }

    render(options = {}) {
      const container = document.getElementById('wiki-workspace') || document.querySelector('#section-wiki .wiki-content');
      if (!container) return;

      if (options.webQuery) {
        this.openWebSearch(options.webQuery);
        return;
      }
      if (options.articleId && ARTICLE_MAP.has(options.articleId)) {
        this.currentArticleId = options.articleId;
        this.mode = 'article';
      } else if (options.mode === 'home') {
        this.mode = 'home';
        this.currentArticleId = null;
      }

      this._paint(container);
    }

    openArticle(articleId) {
      if (!ARTICLE_MAP.has(articleId)) return;
      this.currentArticleId = articleId;
      this.mode = 'article';
      const container = document.getElementById('wiki-workspace');
      if (container) this._paint(container);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    openRandomArticle() {
      const pool = WIKI_ARTICLES.filter((a) => a.id !== this.currentArticleId);
      const pick = pool[Math.floor(Math.random() * pool.length)] || WIKI_ARTICLES[0];
      this.openArticle(pick.id);
    }

    async openWebSearch(query) {
      const clean = String(query || '').trim();
      this.lastWebQuery = clean;
      this.mode = 'websearch';
      this.webState = { loading: Boolean(clean), offline: false, results: [], error: '' };
      const container = document.getElementById('wiki-workspace');
      if (container) this._paint(container);

      if (!clean) return;

      try {
        const apiUrl = `https://es.wikipedia.org/w/api.php?action=query&list=search&utf8=1&format=json&origin=*&srlimit=8&srsearch=${encodeURIComponent(clean)}`;
        const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const timer = controller ? setTimeout(() => controller.abort(), 5500) : null;

        const res = await fetch(apiUrl, controller ? { signal: controller.signal } : undefined);
        if (timer) clearTimeout(timer);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const rawList = Array.isArray(data?.query?.search) ? data.query.search : [];

        const stripHtmlTags = (html) => String(html || '').replace(/<[^>]+>/g, '');
        this.webState = {
          loading: false,
          offline: false,
          error: '',
          results: rawList.map((item) => {
            const slug = encodeURIComponent(String(item.title || '').replace(/\s+/g, '_'));
            return {
              title: item.title,
              url: `https://es.wikipedia.org/wiki/${slug}`,
              displayUrl: `es.wikipedia.org › wiki › ${item.title}`,
              snippet: stripHtmlTags(item.snippet),
              words: item.wordcount || 0
            };
          })
        };
      } catch (err) {
        this.webState = {
          loading: false,
          offline: true,
          results: [],
          error: 'Sin conexión directa o red restringida: puedes consultar nuestra biblioteca offline o abrir Google en una pestaña externa.'
        };
      }

      if (this.mode === 'websearch' && this.lastWebQuery === clean) {
        const target = document.getElementById('wiki-workspace');
        if (target) this._paint(target);
      }
    }

    _paint(container) {
      const categories = this.getCategories();
      const filteredArticles = this.activeCategory === 'Todas'
        ? WIKI_ARTICLES
        : WIKI_ARTICLES.filter((a) => a.category === this.activeCategory);

      let bodyHtml = '';
      if (this.mode === 'article' && this.currentArticleId && ARTICLE_MAP.has(this.currentArticleId)) {
        bodyHtml = this._renderArticleView(ARTICLE_MAP.get(this.currentArticleId));
      } else if (this.mode === 'websearch') {
        bodyHtml = this._renderWebSearchView(this.lastWebQuery);
      } else {
        bodyHtml = this._renderHomeView(filteredArticles, categories);
      }

      container.innerHTML = `
        <div class="wiki-shell">
          <div class="wiki-topbar">
            <div class="wiki-brand-wrap">
              <div class="wiki-crest-globe" aria-hidden="true">📚</div>
              <div>
                <h1 class="wiki-brand-title">Biblioteca general y técnica</h1>
                <p class="wiki-brand-sub">${WIKI_ARTICLES.length} fichas de cultura general y tecnología listas para consultar</p>
              </div>
            </div>

            <div class="wiki-topbar-actions">
              <button type="button" class="btn btn-cream btn-sm" id="wiki-btn-home">📚 Portada Biblioteca</button>
              <button type="button" class="btn btn-encarta-green btn-sm" id="wiki-btn-random">🎲 Aleatorio</button>
            </div>
          </div>

          <form id="wiki-search-form" class="wiki-search-strip" role="search">
            <span aria-hidden="true">🔍</span>
            <input
              type="search"
              id="wiki-local-search-input"
              class="wiki-search-input"
              placeholder="Busca en la biblioteca general y técnica o consulta respuestas web..."
              value="${escapeHtml(this.lastWebQuery)}"
              autocomplete="off"
            >
            <button type="submit" class="btn btn-encarta-green btn-sm">Buscar</button>
            <button type="button" class="btn btn-cream btn-sm" id="wiki-btn-google-style">🌐 Buscar estilo Google</button>
          </form>

          ${bodyHtml}
        </div>
      `;

      this._bindEvents(container);
    }

    _renderHomeView(articles, categories) {
      const featured = ARTICLE_MAP.get('historia-computacion') || WIKI_ARTICLES[0];
      return `
        <div class="wiki-category-pills" role="tablist" aria-label="Categorías de WikiTI">
          ${categories.map((cat) => `
            <button type="button" class="wiki-cat-btn ${this.activeCategory === cat ? 'active' : ''}" data-wiki-cat="${escapeHtml(cat)}">${escapeHtml(cat)}</button>
          `).join('')}
        </div>

        <div class="wiki-featured-card">
          <div class="wiki-featured-badge">⭐ Artículo destacado de la biblioteca offline</div>
          <div class="wiki-featured-grid">
            <div>
              <h2>${featured.icon} ${escapeHtml(featured.title)}</h2>
              <p>${escapeHtml(featured.summary)}</p>
              <button type="button" class="btn btn-encarta-green btn-sm" data-open-wiki="${escapeHtml(featured.id)}">Leer artículo completo →</button>
            </div>
            <div class="wiki-stats-mini">
              <div><strong>${WIKI_ARTICLES.length}</strong><small>Artículos enciclopédicos</small></div>
              <div><strong>5</strong><small>Temas visuales adaptados</small></div>
              <div><strong>0 KB</strong><small>Internet requerido (Offline)</small></div>
            </div>
          </div>
        </div>

        <div class="wiki-articles-grid">
          ${articles.map((art) => `
            <article class="wiki-article-card" tabindex="0" role="button" data-open-wiki="${escapeHtml(art.id)}">
              <div class="wiki-card-top">
                <span class="wiki-card-icon">${art.icon}</span>
                <span class="wiki-card-cat">${escapeHtml(art.category)}</span>
              </div>
              <h3>${escapeHtml(art.title)}</h3>
              <p>${escapeHtml(art.summary)}</p>
              <span class="wiki-card-read">Abrir ficha →</span>
            </article>
          `).join('')}
        </div>
      `;
    }

    _renderArticleView(art) {
      const infoboxRows = Object.entries(art.infobox || {});
      const relatedArts = (art.related || []).map((id) => ARTICLE_MAP.get(id)).filter(Boolean);

      return `
        <div class="wiki-article-layout">
          <aside class="wiki-toc-aside">
            <button type="button" class="btn btn-cream btn-sm" id="wiki-back-index" style="width:100%; margin-bottom:10px;">← Índice Biblioteca</button>
            <div class="wiki-toc-box">
              <strong>Contenido</strong>
              <ol>
                <li><a href="#wiki-sec-intro" class="wiki-toc-link" data-scroll-target="wiki-sec-intro">Introducción</a></li>
                ${art.sections.map((s, idx) => `
                  <li><a href="#wiki-sec-${idx}" class="wiki-toc-link" data-scroll-target="wiki-sec-${idx}">${escapeHtml(s.heading)}</a></li>
                `).join('')}
                <li><a href="#wiki-sec-refs" class="wiki-toc-link" data-scroll-target="wiki-sec-refs">Referencias</a></li>
              </ol>
            </div>
            <div class="wiki-tools-stack">
              <button type="button" class="btn btn-encarta-green btn-sm" id="wiki-tts-read">🔊 Escuchar artículo</button>
              <button type="button" class="btn btn-cream btn-sm" id="wiki-print-btn">🖨️ Imprimir / PDF</button>
              ${art.topicLink ? `<button type="button" class="btn btn-cream btn-sm" data-goto-course="${escapeHtml(art.topicLink)}">📖 Ir al curso TI Quest →</button>` : ''}
            </div>
          </aside>

          <article class="wiki-article-paper">
            <div class="wiki-paper-header">
              <span class="wiki-card-cat">${escapeHtml(art.category)} · Biblioteca general y técnica</span>
              <h2>${art.icon} ${escapeHtml(art.title)}</h2>
              <p class="wiki-subtitle-note">De la Biblioteca general y técnica de TI Quest</p>
            </div>

            <aside class="wiki-infobox" aria-label="Ficha técnica">
              <div class="wiki-infobox-head">${art.icon} ${escapeHtml(art.title)}</div>
              <table class="wiki-infobox-table">
                <tbody>
                  ${infoboxRows.map(([k, v]) => `
                    <tr>
                      <th>${escapeHtml(k)}</th>
                      <td>${escapeHtml(v)}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </aside>

            <section id="wiki-sec-intro" class="wiki-section-block">
              <p class="wiki-lead-paragraph">${escapeHtml(art.summary)}</p>
            </section>

            ${art.sections.map((sec, idx) => `
              <section id="wiki-sec-${idx}" class="wiki-section-block">
                <h3>${escapeHtml(sec.heading)}</h3>
                ${sec.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('')}
              </section>
            `).join('')}

            ${relatedArts.length ? `
              <section class="wiki-related-block">
                <h3>Véase también</h3>
                <div class="wiki-related-chips">
                  ${relatedArts.map((rel) => `
                    <button type="button" class="wiki-rel-chip" data-open-wiki="${escapeHtml(rel.id)}">
                      ${rel.icon} ${escapeHtml(rel.title)}
                    </button>
                  `).join('')}
                </div>
              </section>
            ` : ''}

            <section id="wiki-sec-refs" class="wiki-refs-block">
              <h3>Referencias y fuentes</h3>
              <ul>
                ${(art.references || []).map((r) => `<li>${escapeHtml(r)}</li>`).join('')}
              </ul>
            </section>
          </article>
        </div>
      `;
    }

    _renderWebSearchView(query) {
      const localMatches = this.searchLocal(query);
      const chispasMatches = this._searchLocalChispas(query);
      const googleUrl = `https://www.google.com/search?q=${encodeURIComponent(query || '')}`;

      return `
        <div class="wiki-serp-wrap">
          <div class="wiki-serp-header">
            <div class="wiki-serp-meta">
              <span class="wiki-google-wordmark" aria-hidden="true">
                <span class="wg-b">B</span><span class="wg-r">ú</span><span class="wg-y">s</span><span class="wg-b">q</span><span class="wg-g">u</span><span class="wg-r">e</span><span class="wg-y">d</span><span class="wg-g">a</span>
              </span>
              <div>
                <strong>Resultados estilo Google integrados en TI Quest</strong>
                <small>Para "${escapeHtml(query)}" · Haz clic en cualquier respuesta para leerla o abrir su sitio externo.</small>
              </div>
            </div>
            <a class="btn btn-cream btn-sm" href="${googleUrl}" target="_blank" rel="noopener noreferrer">
              🌐 Abrir en Google.com ↗
            </a>
          </div>

          ${localMatches.length || chispasMatches.length ? `
            <div class="wiki-serp-local-box">
              <div class="wiki-serp-box-title">📚 En tu biblioteca general y técnica y Chispas de TI Quest</div>
              ${localMatches.slice(0, 4).map((art) => `
                <div class="wiki-serp-card wiki-serp-local-card">
                  <div class="wiki-serp-crumb">tiquest.local › wiki › ${escapeHtml(art.category)}</div>
                  <button type="button" class="wiki-serp-title-btn" data-open-wiki="${escapeHtml(art.id)}">
                    ${art.icon} ${escapeHtml(art.title)} (Artículo completo sin internet)
                  </button>
                  <p class="wiki-serp-snippet">${escapeHtml(art.summary)}</p>
                </div>
              `).join('')}
              ${chispasMatches.map((ch) => `
                <div class="wiki-serp-chispa">💡 <strong>Dato curioso TI Quest:</strong> ${escapeHtml(ch)}</div>
              `).join('')}
            </div>
          ` : ''}

          <div class="wiki-serp-web-box">
            <div class="wiki-serp-box-title">🌐 Respuestas web en tiempo real (haz clic para visitar la página)</div>
            ${this.webState.loading ? `
              <div class="wiki-serp-loading">
                <div class="wiki-spinner" aria-hidden="true"></div>
                <span>Consultando respuestas web para "${escapeHtml(query)}"...</span>
              </div>
            ` : this.webState.offline ? `
              <div class="wiki-serp-offline-note">
                <p>⚠️ ${escapeHtml(this.webState.error)}</p>
                <a class="btn btn-encarta-green btn-sm" href="${googleUrl}" target="_blank" rel="noopener noreferrer">
                  Ir directamente a Google para "${escapeHtml(query)}" ↗
                </a>
              </div>
            ` : this.webState.results.length === 0 ? `
              <div class="wiki-serp-offline-note">
                <p>No se encontraron páginas web exactas en el índice rápido para "${escapeHtml(query)}".</p>
                <a class="btn btn-encarta-green btn-sm" href="${googleUrl}" target="_blank" rel="noopener noreferrer">
                  Intentar búsqueda completa en Google.com ↗
                </a>
              </div>
            ` : `
              <div class="wiki-serp-results-list">
                ${this.webState.results.map((res) => `
                  <article class="wiki-serp-card">
                    <div class="wiki-serp-crumb">${escapeHtml(res.displayUrl)}</div>
                    <a class="wiki-serp-link" href="${escapeHtml(res.url)}" target="_blank" rel="noopener noreferrer">
                      ${escapeHtml(res.title)} ↗
                    </a>
                    <p class="wiki-serp-snippet">${escapeHtml(res.snippet)}...</p>
                    <div class="wiki-serp-actions">
                      <a class="btn btn-cream btn-sm" href="${escapeHtml(res.url)}" target="_blank" rel="noopener noreferrer">Entrar a esta página ↗</a>
                    </div>
                  </article>
                `).join('')}
              </div>
              <div class="wiki-serp-footer-cta">
                <span>¿Quieres explorar aún más páginas en la web?</span>
                <a class="btn btn-encarta-green btn-sm" href="${googleUrl}" target="_blank" rel="noopener noreferrer">
                  Ver resultados completos en Google.com ↗
                </a>
              </div>
            `}
          </div>
        </div>
      `;
    }

    _bindEvents(container) {
      container.querySelector('#wiki-btn-home')?.addEventListener('click', () => {
        window.TIQuest.audio?.playEffect?.('click');
        this.render({ mode: 'home' });
      });

      container.querySelector('#wiki-btn-random')?.addEventListener('click', () => {
        window.TIQuest.audio?.playEffect?.('select');
        this.openRandomArticle();
      });

      const searchInput = container.querySelector('#wiki-local-search-input');
      container.querySelector('#wiki-search-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const q = searchInput?.value?.trim() || '';
        if (!q) return;
        window.TIQuest.audio?.playEffect?.('click');
        const local = this.searchLocal(q);
        if (local.length > 0 && normalizeText(local[0].title) === normalizeText(q)) {
          this.openArticle(local[0].id);
        } else {
          this.openWebSearch(q);
        }
      });

      container.querySelector('#wiki-btn-google-style')?.addEventListener('click', () => {
        const q = searchInput?.value?.trim() || this.lastWebQuery || '';
        if (!q) {
          searchInput?.focus();
          return;
        }
        window.TIQuest.audio?.playEffect?.('click');
        this.openWebSearch(q);
      });

      container.querySelectorAll('[data-wiki-cat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          window.TIQuest.audio?.playEffect?.('tab');
          this.activeCategory = btn.getAttribute('data-wiki-cat') || 'Todas';
          this.mode = 'home';
          this._paint(container);
        });
      });

      container.querySelectorAll('[data-open-wiki]').forEach((el) => {
        const openIt = () => {
          window.TIQuest.audio?.playEffect?.('click');
          this.openArticle(el.getAttribute('data-open-wiki'));
        };
        el.addEventListener('click', openIt);
        if (el.tagName === 'ARTICLE') {
          el.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openIt();
            }
          });
        }
      });

      container.querySelector('#wiki-back-index')?.addEventListener('click', () => {
        window.TIQuest.audio?.playEffect?.('click');
        this.render({ mode: 'home' });
      });

      container.querySelectorAll('.wiki-toc-link').forEach((link) => {
        link.addEventListener('click', (e) => {
          e.preventDefault();
          const targetId = link.getAttribute('data-scroll-target');
          document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      });

      container.querySelector('#wiki-tts-read')?.addEventListener('click', () => {
        const art = ARTICLE_MAP.get(this.currentArticleId);
        if (!art) return;
        const text = `${art.title}. ${art.summary} ${art.sections.map((s) => `${s.heading}. ${s.paragraphs.join(' ')}`).join(' ')}`;
        window.TIQuest.tts?.speak?.(text);
      });

      container.querySelector('#wiki-print-btn')?.addEventListener('click', () => {
        window.TIQuest.audio?.playEffect?.('click');
        window.print();
      });

      container.querySelectorAll('[data-goto-course]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const topic = btn.getAttribute('data-goto-course');
          window.TIQuest.nav?.navigateTo?.('section-course', { topic });
        });
      });
    }
  }

  window.TIQuest.wiki = new WikiEngine();
})();
