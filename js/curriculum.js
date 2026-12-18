/**
 * TI QUEST - Motor Curricular Unificado (curriculum.js)
 * 6 áreas temáticas × 4 niveles progresivos (Novato, Intermedio, Avanzado, Experto) = 24 módulos, 72 lecciones.
 * Cumple con Sec 9 (PDF 2): 5 momentos por lección, píldora rápida, diagnóstico por error,
 * distinción entre práctica de refuerzo y evaluación cronometrada, desbloqueo progresivo y sidebar accesible.
 */

(function () {
  'use strict';

  window.TIQuest = window.TIQuest || {};

  const LEVELS = ['Novato', 'Intermedio', 'Avanzado', 'Experto'];

  function makeLesson(id, title, purpose, fundamentals, example, errors, application, pill) {
    return { id, title, purpose, fundamentals, example, errors, application, pill };
  }

  function makeQuestion(prompt, options, correctIndex, lessonRef, diagnostics) {
    return { prompt, options, correctIndex, lessonRef, diagnostics };
  }

  const TOPICS_DATA = [
    {
      id: 'historia',
      name: 'Historia de la computación',
      shortName: 'Historia',
      icon: '⏳',
      frameId: 'frame-linea',
      frameName: 'Línea de tiempo',
      tagline: 'De las máquinas electromecánicas a la convergencia digital actual',
      modules: [
        {
          id: 'historia-novato',
          level: 'Novato',
          title: 'De lo electromecánico a la computadora electrónica',
          objective: 'Reconocer el paso de máquinas electromecánicas a computadoras electrónicas y distinguir hardware, software y red.',
          threshold: 80,
          timeLimitSec: 90,
          practiceTarget: { type: 'minigame', id: 'game-6', label: 'Viajero del Tiempo TI (Ordenar hitos)' },
          lessons: [
            makeLesson(
              'h-n-1',
              'De los engranajes a los tubos de vacío (ENIAC)',
              'Comprender qué cambió al pasar de calcular con piezas mecánicas a usar señales eléctricas.',
              'Las calculadoras mecánicas dependían de engranajes y palancas lentas. En 1945, la ENIAC empleó cerca de 18,000 tubos de vacío para conmutar estados eléctricos (encendido/apagado) miles de veces por segundo.',
              'Para calcular una tabla balística a mano se requerían días; ENIAC realizaba unas 5,000 sumas por segundo reconectando cables y paneles.',
              'Confundir "electrónica" con "portátil": la ENIAC ocupaba una sala completa y consumía 150 kW, pero ya operaba mediante impulsos eléctricos sin engranajes móviles.',
              'Distingue en un equipo actual qué es hardware (circuitos físicos), software (instrucciones) y red (comunicación entre equipos).',
              'Píldora: Electromecánico = piezas móviles; Electrónico = conmutación por impulsos (tubos, transistores).'
            ),
            makeLesson(
              'h-n-2',
              'Hardware, software y primeras redes en línea de tiempo',
              'Interpretar una línea de tiempo tecnológica separando soporte físico, programa lógico y enlace de datos.',
              'La máquina física (hardware) necesita instrucciones almacenadas (arquitectura de Von Neumann, software) para no recablearse en cada tarea. Más tarde, conectar varias máquinas dio origen a las redes.',
              'En 1945 Von Neumann propuso guardar datos e instrucciones en la misma memoria; décadas después, esas computadoras comenzaron a intercambiar mensajes.',
              'Pensar que el software "existe sin soporte": todo programa requiere memoria y procesador físico para ejecutarse.',
              'Al ordenar hitos históricos, verifica primero si el avance describe un componente físico, un lenguaje/sistema o una interconexión.',
              'Píldora: Von Neumann unió datos e instrucciones en memoria para reprogramar sin cambiar cables.'
            ),
            makeLesson(
              'h-n-3',
              'Del ábaco a los primeros algoritmos (Ada Lovelace)',
              'Descubrir que las ideas matemáticas precedieron en siglos a los microchips de silicio.',
              'Mucho antes de existir la electricidad, el ábaco posicional permitió contar rápido, Blaise Pascal creó en 1642 la Pascalina de ruedas dentadas y en el siglo XIX Charles Babbage diseñó la Máquina Analítica programable mediante tarjetas perforadas. Ada Lovelace comprendió que esa máquina podía manipular símbolos más allá de números simples y escribió el primer algoritmo publicado.',
              'Igual que una caja de música lee perforaciones en metal para tocar melodías distintas sin reconstruir el cilindro, las tarjetas perforadas cambiaban la operación matemática.',
              'Creer que la computación nació recién con los smartphones o sin aporte de matemáticos y programadoras del siglo XIX.',
              'Ubica cada hito previo a la electrónica antes de los tubos de vacío en la línea de tiempo.',
              'Píldora: Ábaco (conteo) → Pascalina (engranajes) → Máquina Analítica y algoritmo de Ada Lovelace.'
            )
          ],
          quiz: [
            makeQuestion(
              '¿Qué ventaja clave introdujo la computación electrónica frente a la electromecánica?',
              ['Uso de engranajes de bronce', 'Conmutación veloz sin piezas móviles', 'Conexión Wi-Fi integrada', 'Pantallas táctiles'],
              1, 0,
              [
                'Los engranajes pertenecen a la etapa mecánica.',
                '¡Correcto! La señal eléctrica en tubos de vacío eliminó la inercia mecánica.',
                'El Wi-Fi apareció más de medio siglo después.',
                'Las pantallas táctiles son muy posteriores.'
              ]
            ),
            makeQuestion(
              '¿Qué aportó el modelo de Von Neumann?',
              ['Almacenar instrucciones y datos en memoria', 'Crear el cable RJ45', 'Inventar el navegador web', 'Eliminar el procesador'],
              0, 1,
              [
                '¡Exacto! Permitió cambiar de programa sin recablear físicamente la máquina.',
                'El conector RJ45 es de redes modernas.',
                'La Web surgió en 1989.',
                'El procesador sigue siendo el núcleo del modelo.'
              ]
            ),
            makeQuestion(
              'Si hablas del sistema operativo que gestiona archivos y memoria, ¿a qué categoría pertenece?',
              ['Hardware físico', 'Software de sistema', 'Cableado estructurado', 'Fuente eléctrica'],
              1, 1,
              [
                'El hardware son las piezas tangibles.',
                '¡Correcto! El SO es software base que coordina recursos físicos.',
                'El cableado corresponde al medio físico de red.',
                'La fuente suministra energía eléctrica.'
              ]
            )
          ]
        },
        {
          id: 'historia-intermedio',
          level: 'Intermedio',
          title: 'Transistores, circuitos integrados y computadora personal',
          objective: 'Relacionar transistores, chips y PC con la reducción de tamaño y la aparición de los primeros lenguajes y SO.',
          threshold: 80,
          timeLimitSec: 90,
          practiceTarget: { type: 'minigame', id: 'game-6', label: 'Asociar innovaciones e impacto' },
          lessons: [
            makeLesson(
              'h-i-1',
              'Del transistor al microprocesador',
              'Explicar cómo la miniaturización permitió llevar la informática de universidades a hogares.',
              'En 1947 el transistor reemplazó al frágil tubo de vacío con menor calor y consumo. Luego el circuito integrado (chip) reunió millones de transistores en silicio, culminando en el microprocesador (1971).',
              'El Intel 4004 concentró en una pastilla diminuta la unidad de cálculo que antes llenaba armarios completos.',
              'Creer que "transistor" y "microprocesador" son sinónimos: un microprocesador contiene millones o miles de millones de transistores.',
              'Relaciona cada salto de integración con menor costo, menor consumo energético y mayor accesibilidad.',
              'Píldora: Tubo de vacío → Transistor → Circuito integrado → Microprocesador.'
            ),
            makeLesson(
              'h-i-2',
              'Computadora personal, lenguajes y primeros SO',
              'Identificar por qué surgieron los sistemas operativos de escritorio y lenguajes de alto nivel.',
              'Con el acceso personal (Apple II, IBM PC), los usuarios necesitaban lenguajes legibles (BASIC, C) y sistemas operativos (MS-DOS, Macintosh, Windows) para gestionar discos y ventanas sin programar en binario.',
              'Un usuario doméstico en 1984 podía escribir un texto con interfaz gráfica en lugar de introducir tarjetas perforadas.',
              'Confundir lenguaje de programación con sistema operativo: el lenguaje crea programas; el SO administra la máquina.',
              'Conecta cada innovación con su impacto social y productivo en aula y oficina.',
              'Píldora: Los lenguajes abstraen el binario; los SO ordenan archivos, memoria y periféricos.'
            ),
            makeLesson(
              'h-i-3',
              'Ratón, interfaz gráfica y almacenamiento portátil',
              'Explicar qué transformó las pantallas de solo texto en computadoras intuitivas para cualquier persona.',
              'Douglas Engelbart demostró en 1968 el primer ratón y la edición colaborativa en vivo. Después Xerox PARC y Apple popularizaron ventanas, iconos y menús (GUI), mientras el disquete de 3.5 pulgadas y luego el CD-ROM permitieron llevar programas y documentos de una computadora a otra sin cables.',
              'En lugar de memorizar comandos exactos en consola negra, una estudiante de 1985 podía arrastrar un documento a una carpeta con un clic.',
              'Suponer que las ventanas gráficas y el ratón existieron desde la época de las tarjetas perforadas.',
              'Identifica qué inventos democratizaron el uso de la PC en escuelas, oficinas y hogares.',
              'Píldora: Ratón + Ventanas (GUI) + Disquetes convirtieron la PC en herramienta cotidiana.'
            )
          ],
          quiz: [
            makeQuestion(
              '¿Qué componente sustituyó directamente a los tubos de vacío reduciendo tamaño y calor?',
              ['El transistor', 'El cable coaxial', 'El módem 56K', 'La impresora láser'],
              0, 0,
              [
                '¡Correcto! El transistor de estado sólido hizo viables máquinas más compactas y fiables.',
                'El coaxial es medio de transmisión.',
                'El módem sirve para modular señales telefónicas.',
                'Es un periférico de salida.'
              ]
            ),
            makeQuestion(
              '¿Por qué los microprocesadores impulsaron la computadora personal?',
              ['Integraron la CPU en un solo chip accesible', 'Eliminaron la necesidad de memoria', 'Funcionaban sin electricidad', 'Prohibieron los lenguajes de alto nivel'],
              0, 0,
              [
                '¡Exacto! Un solo chip redujo drásticamente costo y tamaño.',
                'La PC sigue requiriendo memoria principal y almacenamiento.',
                'Son circuitos electrónicos alimentados por energía eléctrica.',
                'Al contrario, facilitaron su difusión.'
              ]
            )
          ]
        },
        {
          id: 'historia-avanzado',
          level: 'Avanzado',
          title: 'ARPANET, TCP/IP e Internet frente a la Web',
          objective: 'Explicar ARPANET, conmutación de paquetes y TCP/IP, diferenciando Internet de la World Wide Web.',
          threshold: 80,
          timeLimitSec: 90,
          practiceTarget: { type: 'minigame', id: 'game-10', label: 'Sonidos y telecomunicaciones históricas' },
          lessons: [
            makeLesson(
              'h-a-1',
              'Conmutación de paquetes y TCP/IP',
              'Comprender cómo las redes toleran fallos dividiendo mensajes en paquetes independientes.',
              'A diferencia de una llamada telefónica con circuito dedicado, ARPANET (1969) aplicó conmutación de paquetes: los datos se fragmentan, viajan por rutas disponibles y se reensamblan gracias a TCP/IP (1983).',
              'Si un enlace intermedio falla, otro router redirige los paquetes restantes sin cortar toda la red.',
              'Pensar que todos los paquetes de una página web viajan pegados por un único cable fijo.',
              'Traza relaciones causales: necesidad de resiliencia → paquetes → protocolo común TCP/IP → Internet global.',
              'Píldora: Conmutación de paquetes = dividir datos, enrutar por nodos y reensamblar en destino.'
            ),
            makeLesson(
              'h-a-2',
              'Internet vs. World Wide Web (1989)',
              'Distinguir la infraestructura de red (Internet) del servicio de hipertexto (Web).',
              'Internet es la red mundial de redes conectadas por TCP/IP. La World Wide Web, propuesta por Tim Berners-Lee en 1989 en el CERN, es un sistema de documentos enlazados (HTML, HTTP, URL) que viaja sobre Internet.',
              'El correo electrónico o las videollamadas usan Internet sin ser necesariamente páginas HTML.',
              'Usar "Internet" y "navegador/Web" como si fueran exactamente lo mismo.',
              'Justifica por qué HTTP depende de TCP/IP para entregar una página web en tu navegador.',
              'Píldora: Internet = carreteras (TCP/IP); Web = servicio de páginas (HTTP/HTML) que circula por ellas.'
            ),
            makeLesson(
              'h-a-3',
              'Expansión de la Web y fibra óptica submarina',
              'Comprender la infraestructura física global que sostiene páginas web, buscadores y video.',
              'En 1993 el navegador gráfico Mosaic abrió la Web al público general mostrando texto e imágenes juntos. Para transportar tráfico entre continentes en milisegundos, telecomunicaciones tendió cables submarinos de fibra óptica capaces de enviar pulsos láser a través de miles de kilómetros bajo el océano.',
              'Más del 95 % del tráfico internacional de Internet viaja hoy por cables submarinos de fibra óptica, no por satélites.',
              'Imaginar que Internet viaja principalmente "por satélite en el espacio" sin infraestructura física en tierra y mar.',
              'Relaciona navegador gráfico, estándares HTTP/HTML abiertos y fibra óptica en el crecimiento exponencial de Internet.',
              'Píldora: Mosaic + Fibra Óptica Submarina = Web multimedia conectada globalmente.'
            )
          ],
          quiz: [
            makeQuestion(
              '¿Cuál es la diferencia correcta entre Internet y la Web?',
              ['Son exactamente iguales', 'Internet es la red de redes (TCP/IP) y la Web es un servicio de hipertexto sobre ella', 'La Web se creó en 1945 y Internet en 2010', 'La Web funciona sin protocolos'],
              1, 1,
              [
                'Existen muchos servicios sobre Internet además de la Web.',
                '¡Correcto! La Web (HTTP/HTML) es una aplicación que corre sobre la infraestructura Internet.',
                'ARPANET inició en 1969 y la Web en 1989.',
                'La Web utiliza HTTP y URL.'
              ]
            ),
            makeQuestion(
              '¿Por qué la conmutación de paquetes mejora la tolerancia a fallos?',
              ['Porque fragmenta los datos y permite rutas alternativas', 'Porque apaga los routers', 'Porque usa tubos de vacío', 'Porque prohíbe el direccionamiento IP'],
              0, 0,
              [
                '¡Exacto! Cada paquete puede encaminarse dinámicamente si un enlace cae.',
                'Los routers son esenciales para reenviar paquetes.',
                'Pertenece a otra capa histórica.',
                'TCP/IP justamente estandarizó las direcciones.'
              ]
            )
          ]
        },
        {
          id: 'historia-experto',
          level: 'Experto',
          title: 'Convergencia tecnológica en servicios digitales',
          objective: 'Analizar cómo convergen hardware, sistemas operativos, lenguajes y redes para sostener un servicio actual.',
          threshold: 90,
          timeLimitSec: 120,
          practiceTarget: { type: 'quest', id: 'quest-history', label: 'Crononauta de la Computación (Misión Historia)' },
          lessons: [
            makeLesson(
              'h-e-1',
              'Caso de convergencia: una plataforma web educativa',
              'Integrar las cuatro dimensiones tecnológicas en un servicio real contemporáneo.',
              'Cuando abres un video educativo en la nube, convergen procesadores multinúcleo (hardware), kernels Linux en centros de datos (SO), protocolos TCP/IP y TLS (redes) y código JavaScript/Python (programación).',
              'Un clic en "Reproducir" dispara resolución DNS, handshake TLS, lectura desde SSD NVMe del servidor y decodificación en GPU local.',
              'Explicar un servicio moderno citando solo "la nube" sin detallar capas físicas, lógicas y de red.',
              'Argumenta qué innovaciones históricas hicieron posible cada capa del servicio.',
              'Píldora: "La nube" es hardware en data centers + SO + redes + software trabajando juntos.'
            ),
            makeLesson(
              'h-e-2',
              'Evaluación crítica del legado tecnológico',
              'Comprobar la trazabilidad histórica desde conceptos fundacionales hasta aplicaciones vigentes.',
              'Estándares abiertos como TCP/IP, UNIX/POSIX y la Web permitieron interoperabilidad entre fabricantes distintos, evitando islas cerradas.',
              'Un móvil ARM, un portátil x86 y un servidor Linux intercambian páginas sin hablar lenguajes propietarios incompatibles.',
              'Ignorar el papel de los estándares abiertos en la expansión de la informática.',
              'Redacta o selecciona explicaciones causales que conecten historia con arquitectura actual.',
              'Píldora: Estándares abiertos = interoperabilidad entre equipos de distintos fabricantes.'
            ),
            makeLesson(
              'h-e-3',
              'Litografía moderna, computación en la nube e IA',
              'Evaluar la transición hacia centros de datos elásticos, aceleradores GPU y modelos de inteligencia artificial.',
              'La fabricación con litografía ultravioleta extrema (EUV) permite integrar decenas de miles de millones de transistores nanométricos en un solo procesador. Combinado con computación en la nube (alquilar cómputo y almacenamiento bajo demanda) y unidades tensor/GPU masivas, hoy entrenamos modelos de lenguaje y visión artificial.',
              'Un teléfono actual multiplica por millones la potencia de cálculo que llevó el módulo Apolo 11 a la Luna.',
              'Tratar la Inteligencia Artificial como magia autónoma sin ver su base en datos, álgebra lineal, GPUs y consumo energético en data centers.',
              'Integra microelectrónica, redes de alta velocidad y software distribuido en tu análisis final.',
              'Píldora: Litografía nanométrica + Data Centers Cloud + GPUs sostienen los servicios modernos de IA.'
            )
          ],
          quiz: [
            makeQuestion(
              'Al reproducir una clase multimedia desde un servidor remoto, ¿qué secuencia refleja la convergencia correcta?',
              ['Solo actúa el monitor del usuario', 'DNS y TCP/IP enrutan la petición al servidor Linux que lee del SSD y el navegador renderiza con CPU/GPU', 'La ENIAC envía paquetes analógicos', 'No interviene ningún sistema operativo'],
              1, 0,
              [
                'El monitor solo muestra la salida final.',
                '¡Correcto! Convergen redes, SO, almacenamiento y procesamiento local.',
                'ENIAC no formaba parte de redes TCP/IP.',
                'Tanto cliente como servidor usan sistemas operativos.'
              ]
            ),
            makeQuestion(
              '¿Qué permitió que equipos de distintos fabricantes se comuniquen en Internet?',
              ['Estándares abiertos como TCP/IP y HTTP', 'Usar cables de distinto voltaje', 'Prohibir los sistemas operativos', 'Ocultar todas las especificaciones'],
              0, 1,
              [
                '¡Exacto! Los protocolos estandarizados garantizan interoperabilidad.',
                'Las diferencias eléctricas sin estándar impedirían la conexión.',
                'Los SO implementan las pilas de red.',
                'La interoperabilidad exige especificaciones públicas.'
              ]
            )
          ]
        }
      ]
    },
    {
      id: 'hardware',
      name: 'Hardware',
      shortName: 'Hardware',
      icon: '⚙️',
      frameId: 'frame-circuitos',
      frameName: 'Circuitos',
      tagline: 'Componentes internos, dependencias, compatibilidad y diagnóstico',
      modules: [
        {
          id: 'hardware-novato',
          level: 'Novato',
          title: 'CPU, RAM, almacenamiento, placa base y fuente',
          objective: 'Identificar los cinco componentes esenciales y diferenciar memoria volátil de almacenamiento persistente.',
          threshold: 80,
          timeLimitSec: 90,
          practiceTarget: { type: 'lab', id: 'lab-hardware', label: 'Taller de Ensamblaje (Novato)' },
          lessons: [
            makeLesson(
              'hw-n-1',
              'Los cinco pilares dentro del gabinete',
              'Distinguir la función exacta de CPU, RAM, almacenamiento, placa base y fuente de poder (PSU).',
              'La CPU ejecuta instrucciones; la RAM guarda los datos activos mientras el PC está encendido; el SSD/HDD conserva archivos al apagar; la placa base interconecta todo; y la PSU convierte corriente alterna en continua regulada.',
              'Al abrir un editor de texto, el programa pasa del SSD (persistente) a la RAM (rápida y volátil) para que la CPU lo procese.',
              'Confundir RAM con capacidad de disco ("tengo 500 GB de RAM"): la RAM es memoria de trabajo temporal (p. ej. 8-32 GB) y el SSD es almacenamiento persistente.',
              'Inspecciona cada pieza en el Taller de Ensamblaje y responde para qué sirve antes de instalarla.',
              'Píldora: RAM = mesa de trabajo (volátil); SSD/HDD = archivador (persistente); CPU = cerebro.'
            ),
            makeLesson(
              'hw-n-2',
              'Memoria volátil frente a memoria persistente',
              'Prevenir la pérdida de datos diferenciando qué sobrevive a un corte eléctrico.',
              'La memoria RAM pierde su contenido cuando se interrumpe la energía (volátil). Los discos SSD NAND o HDD magnéticos retienen los datos sin alimentación eléctrica (no volátil / persistente).',
              'Si se va la luz antes de guardar tu documento, lo que estaba solo en RAM se pierde; lo guardado en el SSD permanece.',
              'Pensar que reiniciar el equipo "borra el disco duro": solo vacía la RAM.',
              'Relaciona velocidad y volatilidad al elegir dónde residen los datos activos vs. los archivos.',
              'Píldora: Sin electricidad, la RAM se borra; el SSD y el HDD conservan tus archivos.'
            ),
            makeLesson(
              'hw-n-3',
              'La fuente de poder (PSU) y el viaje de la electricidad',
              'Comprender por qué la electricidad de pared debe transformarse antes de alimentar chips delicados.',
              'El tomacorriente entrega corriente alterna (AC) de 110V a 240V, capaz de destruir una placa base en milisegundos. La fuente de poder (PSU) rectifica y regula esa energía en líneas estables de corriente continua (DC) de +12V (para CPU y GPU), +5V (USB y unidades SATA) y +3.3V (memoria y lógica).',
              'Las certificaciones 80 PLUS (Bronze, Gold, Platinum) miden cuánta energía se aprovecha sin desperdiciarse en calor, pero las protecciones OVP/SCP salvan los componentes ante picos eléctricos.',
              'Elegir la fuente más barata y sin protecciones reales para alimentar un equipo con tarjeta gráfica potente.',
              'Comprueba siempre voltaje, conectores (24 pines ATX, 8 pines EPS CPU y PCIe GPU) y margen en vatios en el Taller 3D.',
              'Píldora: PSU = convierte AC de pared en +12V, +5V y +3.3V DC estables y protegidos.'
            )
          ],
          quiz: [
            makeQuestion(
              '¿Qué ocurre con los datos en la memoria RAM cuando apagas el computador?',
              ['Se borran porque la RAM es volátil', 'Se duplican en la fuente de poder', 'Se graban automáticamente en el disipador', 'Se transforman en BIOS'],
              0, 1,
              [
                '¡Correcto! La volatilidad implica que requiere energía para retener información.',
                'La PSU solo entrega energía.',
                'El disipador evacúa calor.',
                'El BIOS reside en memoria flash de la placa.'
              ]
            ),
            makeQuestion(
              '¿Qué componente convierte la corriente alterna de la toma eléctrica en corriente continua para las piezas internas?',
              ['Fuente de poder (PSU)', 'Tarjeta de red', 'Memoria caché', 'Ranura PCIe'],
              0, 0,
              [
                '¡Exacto! Regula voltajes de +12V, +5V y +3.3V para placa, CPU y discos.',
                'La NIC gestiona conectividad de red.',
                'La caché es memoria ultrarrápida dentro de la CPU.',
                'PCIe es un bus de expansión.'
              ]
            )
          ]
        },
        {
          id: 'hardware-intermedio',
          level: 'Intermedio',
          title: 'Ranuras, buses, alimentación y precauciones',
          objective: 'Estudiar zócalos, ranuras DIMM/PCIe/M.2 y aplicar precauciones de seguridad antes de manipular piezas.',
          threshold: 80,
          timeLimitSec: 90,
          practiceTarget: { type: 'lab', id: 'lab-hardware', label: 'Taller de Ensamblaje (Intermedio)' },
          lessons: [
            makeLesson(
              'hw-i-1',
              'Conectores, buses y dependencias de montaje',
              'Reconocer por qué cada pieza encaja únicamente en su ranura y requiere orden de instalación.',
              'La CPU encaja en el socket (LGA/AM) con muesca guía; el disipador va encima con pasta térmica; la RAM entra en ranuras DIMM con muesca asimétrica; el SSD NVMe usa M.2; y la GPU va en PCIe x16.',
              'Si montas primero una GPU enorme o un disipador ancho, puedes bloquear el acceso a los seguros de la RAM o cables EPS de 8 pines.',
              'Forzar un módulo DDR4 en una ranura DDR5: aunque se parezcan, su muesca física es incompatible.',
              'Respeta el orden lógico en el taller: Placa → CPU → Pasta/Disipador → RAM → SSD M.2 → PSU/Cables → GPU.',
              'Píldora: Nunca fuerces un conector; cada ranura tiene muesca de polarización.'
            ),
            makeLesson(
              'hw-i-2',
              'Seguridad eléctrica y descarga electrostática (ESD)',
              'Aplicar precauciones físicas esenciales antes de tocar hardware interno.',
              'Antes de retirar una pieza: apaga el equipo, desconecta el cable de AC, descarga energía residual pulsando el botón de encendido y toca una parte metálica conectada a tierra o usa pulsera antiestática.',
              'Un técnico evita apoyar la placa base sobre una alfombra sintética para no dañar chips sensibles por ESD.',
              'Retirar o insertar módulos de RAM con el PC conectado o en suspensión.',
              'Aplica estas reglas en casos de mantenimiento simulado.',
              'Píldora: Desconecta la corriente + descarga estática antes de abrir el gabinete.'
            ),
            makeLesson(
              'hw-i-3',
              'CPU vs. GPU, buses PCIe y puertos modernos',
              'Diferenciar el cómputo secuencial rápido de la CPU frente al cálculo paralelo masivo de la GPU.',
              'La CPU posee pocos núcleos pero muy veloces para decisiones complejas, sistema operativo y lógica paso a paso. La GPU integra miles de núcleos más pequeños ideales para procesar millones de píxeles, modelos 3D o matrices de IA simultáneamente comunicándose vía ranura PCI Express (PCIe x16).',
              'Mientras USB-C con Thunderbolt mueve datos y video externos a alta velocidad, PCIe conecta directamente GPU y SSD NVMe al procesador.',
              'Pensar que cualquier ranura PCIe o puerto USB-C entrega exactamente el mismo ancho de banda o entrega de video.',
              'Verifica generaciones PCIe (4.0/5.0) y carriles disponibles al armar estaciones de trabajo en el taller.',
              'Píldora: CPU = pocos núcleos maestros de baja latencia; GPU = miles de núcleos en paralelo.'
            )
          ],
          quiz: [
            makeQuestion(
              '¿Qué precaución es obligatoria antes de retirar un módulo de RAM del gabinete?',
              ['Apagar, desconectar la alimentación AC y descargar energía estática', 'Subir el brillo del monitor', 'Quitar la pila CMOS con el PC encendido', 'Soplar aire húmedo sobre los contactos'],
              0, 1,
              [
                '¡Correcto! Evitas cortocircuitos y descargas electrostáticas (ESD).',
                'No tiene relación con la seguridad eléctrica interna.',
                'Manipular componentes con energía activa puede dañar la placa.',
                'La humedad provoca corrosión y cortos.'
              ]
            ),
            makeQuestion(
              '¿En qué ranura se instala típicamente una tarjeta gráfica dedicada moderna?',
              ['PCIe x16', 'DIMM', 'SATA de datos', 'RJ45'],
              0, 0,
              [
                '¡Exacto! El bus PCIe x16 ofrece el ancho de banda requerido por la GPU.',
                'DIMM es exclusivo para memoria RAM.',
                'SATA se usa para unidades de almacenamiento.',
                'RJ45 es puerto de red Ethernet.'
              ]
            )
          ]
        },
        {
          id: 'hardware-avanzado',
          level: 'Avanzado',
          title: 'Compatibilidad, capacidad y cuellos de botella',
          objective: 'Comparar compatibilidad entre componentes y detectar cuellos de botella según el escenario de uso.',
          threshold: 80,
          timeLimitSec: 90,
          practiceTarget: { type: 'lab', id: 'lab-hardware', label: 'Taller de Ensamblaje (Avanzado)' },
          lessons: [
            makeLesson(
              'hw-a-1',
              'Compatibilidad física y lógica',
              'Verificar socket, generación de RAM y potencia de fuente antes de adquirir o montar.',
              'Una configuración válida exige que el socket de la placa coincida con la CPU, el tipo de memoria (DDR4 vs DDR5) coincida con la placa, y la PSU entregue los vatios necesarios con conector PCIe adecuado.',
              'Elegir un procesador AM5 con placa LGA1700 impide físicamente el montaje aunque ambos sean recientes.',
              'Evaluar piezas solo por precio o marca sin comprobar su interfaz común.',
              'Armar y desmontar configuraciones en el taller justificando cada elección.',
              'Píldora: Comprueba siempre trío de compatibilidad: Socket CPU + Tipo RAM + Potencia PSU.'
            ),
            makeLesson(
              'hw-a-2',
              'Cuellos de botella equilibrados',
              'Detectar qué componente limita el rendimiento según la carga de trabajo.',
              'Un cuello de botella ocurre cuando un subsistema lento frena al resto: poca RAM obliga a usar almacenamiento lento (paginación), o una CPU antigua satura una GPU potente en juegos.',
              'Para edición 3D o juegos 4K se prioriza GPU y RAM suficiente; para compilación masiva importa más CPU multinúcleo y SSD rápido.',
              'Comprar la GPU más cara dejando 4 GB de RAM y una fuente genérica insuficiente.',
              'Equilibra presupuesto según el propósito real del equipo.',
              'Píldora: El rendimiento real lo marca el eslabón más limitado para esa tarea.'
            ),
            makeLesson(
              'hw-a-3',
              'Memoria caché (L1/L2/L3), Dual Channel y fases VRM',
              'Entender cómo la cercanía física al núcleo elimina esperas y estabiliza el procesador bajo carga.',
              'Incluso la RAM rápida tarda decenas de nanosegundos en responder a la CPU; por eso los procesadores guardan datos frecuentes dentro del silicio en cachés L1 (kb, instantánea), L2 y L3 (MB compartidos). Además, instalar 2 módulos de RAM en ranuras emparejadas activa Dual Channel duplicando el ancho de banda hacia los chips.',
              'Alrededor del socket CPU, los módulos VRM reducen los +12V de la fuente al ~1.2V exacto que exige el procesador con decenas de amperios.',
              'Instalar dos módulos de RAM en ranuras contiguas (ej. A1+A2) dejando el equipo en Single Channel por error de montaje.',
              'Consulta siempre el manual de la placa base para ubicar correctamente el par Dual Channel (usualmente A2 + B2).',
              'Píldora: Caché L1-L3 acelera el núcleo; Dual Channel duplica bus RAM; VRM entrega energía limpia al CPU.'
            )
          ],
          quiz: [
            makeQuestion(
              'Tienes un equipo con GPU de gama alta, 4 GB de RAM y disco mecánico lento donde los programas se congelan al abrir varias pestañas. ¿Dónde está el cuello de botella principal?',
              ['En la escasez de RAM y almacenamiento lento', 'En el color del gabinete', 'En el cable HDMI', 'En la batería CMOS'],
              0, 1,
              [
                '¡Correcto! Al llenarse 4 GB de RAM, el sistema pagina constantemente al disco lento.',
                'La estética no limita el cómputo.',
                'El cable de video no afecta la memoria de trabajo.',
                'La CMOS solo guarda reloj y parámetros BIOS.'
              ]
            ),
            makeQuestion(
              '¿Qué parámetro debes revisar para saber si un procesador encaja en una placa base?',
              ['El socket y compatibilidad de chipset', 'La resolución del monitor', 'El tamaño de la alfombrilla', 'La capacidad de la impresora'],
              0, 0,
              [
                '¡Exacto! Socket y soporte de chipset determinan compatibilidad eléctrica y mecánica.',
                'El monitor se conecta a la salida de video.',
                'Es un accesorio externo.',
                'Es un periférico independiente.'
              ]
            )
          ]
        },
        {
          id: 'hardware-experto',
          level: 'Experto',
          title: 'Diagnóstico de fallos simulados de hardware',
          objective: 'Diagnosticar síntomas de arranque (POST, temperatura, alimentación) y construir una solución coherente.',
          threshold: 90,
          timeLimitSec: 120,
          practiceTarget: { type: 'lab', id: 'lab-hardware', label: 'Diagnóstico Experto en Taller' },
          lessons: [
            makeLesson(
              'hw-e-1',
              'Lectura de síntomas POST y energía',
              'Aislar fallos entre fuente, RAM, CPU y video sin cambiar piezas al azar.',
              'Si no gira ningún ventilador ni enciende LED de placa, revisa interruptor PSU y cable ATX 24 pines. Si encienden ventiladores pero no hay video y el BIOS emite pitidos repetitivos, revisa asiento de RAM o GPU.',
              'Tres pitidos largos en POST suelen apuntar a memoria RAM mal asentada o incompatible.',
              'Culpar inmediatamente al monitor cuando el equipo ni siquiera completa el POST.',
              'Resuelve el caso de fallo simulado en el taller justificando el diagnóstico.',
              'Píldora: Sin energía → PSU/cables; Ventiladores sin video + pitidos → RAM/GPU/EPS.'
            ),
            makeLesson(
              'hw-e-2',
              'Térmica y estabilidad bajo carga',
              'Identificar estrangulamiento térmico (thermal throttling) y apagados de protección.',
              'Si la CPU alcanza 95-100 °C en segundos y se apaga, suele faltar pasta térmica, el disipador quedó flojo o el ventilador no está conectado a CPU_FAN.',
              'Un equipo que funciona en escritorio pero se apaga tras 2 minutos de render indica sobrecalentamiento o fuente al límite.',
              'Olvidar retirar el plástico protector de la base del disipador.',
              'Justifica por qué cada medida corrige el síntoma detectado.',
              'Píldora: Apagado bajo carga = revisar contacto térmico CPU_FAN y margen de potencia PSU.'
            ),
            makeLesson(
              'hw-e-3',
              'Diagnóstico con códigos POST, térmica y equilibrio',
              'Aplicar un flujo profesional para aislar fallos de hardware con mínima intervención.',
              'Al pulsar encendido, el firmware realiza la autocomprobación POST (Power-On Self-Test) y reporta problemas críticos mediante LEDs EZ-Debug (CPU, DRAM, VGA, BOOT), pitidos o un visor hexadecimal. Si el equipo arranca pero cae en rendimiento, la termodinámica y flujo de aire (presión positiva, pasta térmica y disipación) explican si hay estrangulamiento térmico.',
              'Si el LED DRAM queda encendido fijo tras cambiar piezas, prueba primero un solo módulo de RAM en la ranura principal.',
              'Desmontar el procesador o cambiar la PSU completa antes de revisar cables básicos o indicadores EZ-Debug.',
              'Aplica la secuencia Energía → LEDs POST → Térmica en los casos prácticos del taller.',
              'Píldora: LEDs/pitidos POST señalan el subsistema bloqueado antes de reemplazar componentes.'
            )
          ],
          quiz: [
            makeQuestion(
              'Un PC enciende ventiladores, pero no da imagen y emite 3 pitidos cortos de POST. ¿Qué revisión es prioritaria?',
              ['Reasentar o comprobar los módulos de memoria RAM', 'Cambiar el fondo de escritorio', 'Desinstalar el navegador', 'Formatear la impresora'],
              0, 0,
              [
                '¡Correcto! Los códigos de pitidos cortos repetidos suelen indicar fallo de detección/lectura de RAM.',
                'El sistema ni siquiera ha cargado el SO.',
                'El software no corre antes del POST.',
                'No interviene en el arranque.'
              ]
            ),
            makeQuestion(
              'Si el procesador sube a 100 °C justo al iniciar y el equipo se apaga por protección, ¿cuál es la causa más probable?',
              ['Disipador mal fijado, sin pasta térmica o ventilador CPU_FAN desconectado', 'Falta de espacio en la nube', 'Contraseña demasiado corta', 'Cable Ethernet categoría 5'],
              0, 1,
              [
                '¡Exacto! Sin transferencia térmica o flujo de aire la CPU dispara su protección térmica.',
                'El almacenamiento remoto no afecta la temperatura de la CPU.',
                'Es un tema de seguridad lógica.',
                'El cable de red no calienta la CPU.'
              ]
            )
          ]
        }
      ]
    },
    {
      id: 'sistemas-operativos',
      name: 'Sistemas operativos',
      shortName: 'Sistemas Op.',
      icon: '🖥️',
      frameId: 'frame-ventanas',
      frameName: 'Ventanas y terminal',
      tagline: 'Gestión de recursos, procesos, permisos y mantenimiento seguro',
      modules: [
        {
          id: 'so-novato',
          level: 'Novato',
          title: 'Función del SO y familias (Windows, GNU/Linux, macOS)',
          objective: 'Comprender qué hace un sistema operativo y distinguir aplicaciones de recursos físicos.',
          threshold: 80,
          timeLimitSec: 90,
          practiceTarget: { type: 'minigame', id: 'game-1', label: '¿Qué distro es? (Reconocimiento SO)' },
          lessons: [
            makeLesson(
              'so-n-1',
              'El intermediario entre tú y el hardware',
              'Entender el rol del núcleo (kernel) y la interfaz frente a las aplicaciones de usuario.',
              'El sistema operativo coordina procesador, memoria, archivos y periféricos. Una aplicación (navegador, editor) pide recursos al SO en lugar de hablar directamente con cada circuito.',
              'Cuando guardas una imagen, la app solicita "escribir archivo" al SO, y este organiza los bloques en el SSD.',
              'Confundir un navegador web (Chrome/Firefox) o una suite ofimática con el sistema operativo.',
              'Completa el reto visual "¿Qué distro es?" para identificar entornos GNU/Linux y familias de SO.',
              'Píldora: Hardware = cuerpo; SO = coordinador; Aplicaciones = herramientas sobre el SO.'
            ),
            makeLesson(
              'so-n-2',
              'Windows, macOS y el universo GNU/Linux',
              'Reconocer rasgos esenciales y distribuciones más frecuentes.',
              'Windows domina el escritorio general; macOS integra ecosistema Apple sobre base UNIX; GNU/Linux es software libre con múltiples distribuciones adaptadas (Ubuntu, Mint, Fedora, Arch, Kali, CachyOS).',
              'Linux Mint ofrece un escritorio clásico amigable para principiantes, mientras Kali Linux agrupa herramientas de auditoría de seguridad.',
              'Pensar que "Linux" es una sola apariencia única o que solo funciona en modo texto.',
              'Identifica los logos y características en el desafío de reconocimiento visual.',
              'Píldora: Todas las distros comparten el kernel Linux, pero varían en escritorio y gestor de paquetes.'
            ),
            makeLesson(
              'so-n-3',
              'Secuencia de encendido: UEFI, Bootloader y Kernel',
              'Seguir paso a paso qué ocurre desde que oprimes el botón físico hasta ver tu escritorio.',
              'Al encender la computadora, la placa base ejecuta primero el firmware UEFI almacenado en un chip flash para revisar memoria y discos. Luego busca en el almacenamiento el cargador de arranque (Bootloader como Windows Boot Manager o GRUB), carga el núcleo (kernel) en RAM, inicializa los drivers y finalmente muestra tu pantalla de usuario.',
              'Gracias al Bootloader puedes tener Windows y Linux instalados en discos distintos y elegir al arrancar cuál iniciar.',
              'Creer que el sistema operativo ya estaba corriendo dentro de la RAM mientras la computadora estaba totalmente apagada.',
              'Distingue claramente entre un fallo de UEFI (sin logo ni arranque) y un fallo del sistema operativo ya iniciando.',
              'Píldora: Botón → UEFI/POST → Bootloader → Kernel en RAM → Drivers y Escritorio.'
            )
          ],
          quiz: [
            makeQuestion(
              '¿Cuál es la función principal del sistema operativo?',
              ['Administrar hardware y ofrecer servicios a las aplicaciones', 'Fabricar microprocesadores', 'Reemplazar la fuente eléctrica', 'Enviar publicidad'],
              0, 0,
              [
                '¡Correcto! Es la capa que gestiona CPU, RAM, archivos y dispositivos.',
                'Eso es manufactura electrónica.',
                'La PSU es hardware eléctrico.',
                'No es su función esencial.'
              ]
            ),
            makeQuestion(
              '¿Qué comparten distribuciones como Ubuntu, Fedora y Linux Mint?',
              ['El núcleo (kernel) Linux', 'Ser exclusivas de Apple', 'No permitir ventanas gráficas', 'No usar archivos'],
              0, 1,
              [
                '¡Exacto! Todas emplean el kernel Linux con distintos entornos y herramientas.',
                'macOS es de Apple.',
                'Cuentan con escritorios gráficos completos.',
                'Gestionan sistemas de archivos completos.'
              ]
            )
          ]
        },
        {
          id: 'so-intermedio',
          level: 'Intermedio',
          title: 'Procesos, memoria, archivos y cuentas de usuario',
          objective: 'Diferenciar procesos activos, memoria asignada, rutas de archivos y cuentas estándar vs. administrador.',
          threshold: 80,
          timeLimitSec: 90,
          practiceTarget: { type: 'section', id: 'section-gallery', label: 'Museo Visual y Auditivo de SO' },
          lessons: [
            makeLesson(
              'so-i-1',
              'Procesos y gestión de memoria',
              'Interpretar qué ocurre cuando múltiples programas compiten por CPU y RAM.',
              'Un programa en disco es estático; al abrirse se convierte en uno o varios procesos con memoria asignada. El planificador del SO reparte milisegundos de CPU para dar sensación de simultaneidad.',
              'Si una pestaña del navegador se congela, puedes cerrar solo ese proceso desde el Administrador de tareas o Monitor del sistema.',
              'Apagar el PC cortando la corriente cada vez que una sola aplicación no responde.',
              'Elige finalizar el proceso bloqueado o liberar memoria antes de reiniciar todo el equipo.',
              'Píldora: Programa = archivo en disco; Proceso = programa en ejecución.'
            ),
            makeLesson(
              'so-i-2',
              'Cuentas estándar frente a administrador',
              'Aplicar el principio de mínimo privilegio en el uso cotidiano.',
              'La cuenta estándar permite trabajar, navegar y guardar documentos personales. La cuenta administradora (o sudo) solo debe usarse para instalar controladores o cambios de sistema.',
              'En un laboratorio escolar, cada estudiante usa una cuenta estándar para no desconfigurar el equipo compartido.',
              'Usar la sesión de administrador permanentemente "por comodidad", exponiendo todo el sistema ante fallos o malware.',
              'Selecciona la cuenta y procedimiento apropiado en casos cotidianos.',
              'Píldora: Uso diario = cuenta estándar; cambios globales = privilegio temporal de administrador.'
            ),
            makeLesson(
              'so-i-3',
              'Sistemas de archivos: NTFS, ext4 y APFS',
              'Comprender cómo ordena el sistema operativo millones de archivos y carpetas sobre sectores físicos.',
              'Un disco nuevo sin formato es solo espacio en blanco; el sistema operativo organiza directorios, tamaños y permisos mediante un sistema de archivos. Windows emplea NTFS (y exFAT para memorias USB portátiles), GNU/Linux usa principalmente ext4/Btrfs con raíz "/" única, y macOS utiliza APFS con instantáneas rápidas.',
              'En Windows las rutas usan letras de unidad (C:\Usuarios\...) mientras en Linux/macOS todo cuelga de una sola raíz "/".',
              'Formatear un disco externo con FAT32 e intentar copiar un video ISO de 6 GB: fallará porque FAT32 tiene límite de 4 GB por archivo.',
              'Elige exFAT cuando necesites compartir archivos pesados por USB entre Windows, macOS y Linux.',
              'Píldora: El sistema de archivos da estructura, permisos y metadatos al espacio crudo del disco.'
            )
          ],
          quiz: [
            makeQuestion(
              '¿Cuál es la diferencia entre un programa y un proceso?',
              ['El programa está guardado en disco; el proceso es su ejecución activa en memoria', 'No hay ninguna diferencia', 'El proceso es un cable de red', 'El programa no ocupa espacio'],
              0, 0,
              [
                '¡Correcto! Al ejecutarse, el programa pasa a ser un proceso gestionado por el SO.',
                'Uno es estático y otro dinámico.',
                'No pertenece a hardware de red.',
                'Todo binario ocupa almacenamiento.'
              ]
            ),
            makeQuestion(
              '¿Por qué conviene trabajar diariamente con una cuenta estándar en lugar de administrador?',
              ['Limita el impacto de errores accidentales y programas maliciosos', 'Aumenta los GHz de la CPU', 'Duplica la capacidad del SSD', 'Desactiva la pantalla'],
              0, 1,
              [
                '¡Exacto! Es el principio de mínimo privilegio.',
                'Los permisos no alteran la frecuencia física del procesador.',
                'No modifica el almacenamiento físico.',
                'La interfaz gráfica funciona normalmente.'
              ]
            )
          ]
        },
        {
          id: 'so-avanzado',
          level: 'Avanzado',
          title: 'Permisos, software, actualizaciones y diagnóstico',
          objective: 'Analizar permisos de archivos (lectura, escritura, ejecución), paquetería y diagnóstico inicial de recursos.',
          threshold: 80,
          timeLimitSec: 90,
          practiceTarget: { type: 'minigame', id: 'game-5', label: 'Autocompletado de Comandos y Conceptos' },
          lessons: [
            makeLesson(
              'so-a-1',
              'Permisos de archivos y actualizaciones',
              'Comprender lectura (r), escritura (w) y ejecución (x) y la importancia de parches oficiales.',
              'Los permisos definen quién (propietario, grupo, otros) puede leer, modificar o ejecutar un archivo. Las actualizaciones del SO corrigen vulnerabilidades conocidas y errores de controladores.',
              'Un script recién descargado no se ejecuta hasta verificar su origen y conceder permiso de ejecución (x).',
              'Dar permiso total (777) a cualquier carpeta compartida para "que funcione rápido".',
              'Evalúa casos de acceso denegado revisando propietario y permisos mínimos.',
              'Píldora: r = leer, w = escribir, x = ejecutar. Concede solo lo necesario.'
            ),
            makeLesson(
              'so-a-2',
              'Diagnóstico inicial de lentitud sin cambios destructivos',
              'Observar CPU, RAM, disco y arranque antes de reinstalar.',
              'Cuando un equipo va lento, se revisan primero los cuatro indicadores del monitor de recursos: CPU al 100%, RAM saturada, disco al 100% o programas innecesarios en el inicio automático.',
              'Desactivar tres utilidades pesadas del inicio automático puede reducir el arranque de 90 a 20 segundos sin borrar archivos.',
              'Ejecutar scripts desconocidos de "optimización extrema" encontrados en redes sociales.',
              'Identifica qué recurso está saturado antes de proponer una acción.',
              'Píldora: Mide primero (CPU / RAM / Disco) y actúa sobre la causa real.'
            ),
            makeLesson(
              'so-a-3',
              'Memoria virtual, paginación y aislamiento por proceso',
              'Explicar cómo protege el sistema operativo que una app con errores no sobrescriba la memoria de otra.',
              'Cada proceso recibe su propio espacio de direcciones virtuales administrado por el kernel y la MMU del procesador, evitando que un error en el navegador corrompa datos de otro programa. Cuando la RAM física escasea, el SO mueve temporalmente bloques poco usados ("páginas") al archivo de paginación o partición Swap en el SSD.',
              'El famoso "Pantallazo Azul" o "Kernel Panic" sucede precisamente para detener el sistema antes de corromper datos cuando falla el núcleo o un controlador privilegiado.',
              'Desactivar por completo el archivo de paginación pensando que "así no usa disco", provocando cierres abruptos al llenar la RAM.',
              'Supervisa el uso de memoria comprometida y paginación al analizar equipos que rascan disco constantemente.',
              'Píldora: La memoria virtual aísla procesos por seguridad y usa Swap como respaldo de emergencia.'
            )
          ],
          quiz: [
            makeQuestion(
              'Un usuario no puede guardar cambios en un archivo compartido que sí puede abrir. ¿Qué permiso le falta?',
              ['Escritura (w)', 'Lectura (r)', 'Brillo automático', 'Audio estéreo'],
              0, 0,
              [
                '¡Correcto! Tiene lectura (r) para abrirlo, pero carece de escritura (w).',
                'Si puede abrirlo, ya posee lectura.',
                'Es un parámetro de pantalla.',
                'No interviene en archivos.'
              ]
            ),
            makeQuestion(
              '¿Qué paso es recomendable antes de formatear un PC que arranca muy lento?',
              ['Inspeccionar consumo de CPU/RAM/Disco y aplicaciones de inicio automático', 'Borrar la carpeta del sistema al azar', 'Quitar la memoria RAM', 'Desconectar el ventilador'],
              0, 1,
              [
                '¡Exacto! Diagnosticar recursos evita pérdida de datos y resuelve la causa raíz.',
                'Daña gravemente el sistema operativo.',
                'El equipo no arrancará sin RAM.',
                'Provoca sobrecalentamiento.'
              ]
            )
          ]
        },
        {
          id: 'so-experto',
          level: 'Experto',
          title: 'Administración comparada y seguridad básica del SO',
          objective: 'Comparar sistemas según necesidades de uso y justificar medidas de administración, copias y permisos.',
          threshold: 90,
          timeLimitSec: 120,
          practiceTarget: { type: 'quest', id: 'quest-1', label: 'Misión Integrada de Hardware y SO' },
          lessons: [
            makeLesson(
              'so-e-1',
              'Selección justificada de sistema operativo',
              'Elegir entre Windows, Linux o macOS en función de software, hardware y mantenimiento.',
              'Servidores web y contenedores suelen emplear GNU/Linux por estabilidad, automatización CLI y licenciamiento abierto; estaciones de ingeniería o juego específico suelen usar Windows; producción audiovisual integrada suele elegir macOS.',
              'Un servidor de aula de 2 GB de RAM revive con una distro Linux ligera sin entorno pesado, mientras una estación CAD exige compatibilidad con su software.',
              'Afirmar que un único SO es "mejor para todo" sin revisar requisitos.',
              'Justifica la elección combinando requisitos de aplicación, soporte y seguridad.',
              'Píldora: El mejor SO es el que cumple los requisitos de software, hardware y administración del caso.'
            ),
            makeLesson(
              'so-e-2',
              'Respaldo, integridad y cierre ordenado',
              'Proteger la continuidad operativa ante fallos de actualización o disco.',
              'Una estrategia responsable combina copias de respaldo (regla 3-2-1), cuentas separadas, actualizaciones probadas y registro de cambios.',
              'Antes de actualizar un servidor o aula, se respaldan perfiles y configuraciones.',
              'Confiar en un único disco sin copias externas.',
              'Integra configuración, permisos y mantenimiento en el cuestionario final.',
              'Píldora: Actualización segura = respaldo previo + permisos mínimos + verificación.'
            ),
            makeLesson(
              'so-e-3',
              'Terminal CLI, sudo y variables de entorno',
              'Dominar herramientas de consola esenciales para administrar sistemas locales y servidores remotos.',
              'La interfaz de línea de comandos (Bash, Zsh o PowerShell) permite automatizar copias, revisar registros y encadenar comandos mediante tuberías (pipes "|"). Con sudo se elevan privilegios solo para un comando concreto, chmod ajusta permisos rwx y variables como PATH indican dónde buscar ejecutables.',
              'Ejecutar "ls -la | grep error" en segundos filtra miles de líneas sin abrir pesados editores gráficos.',
              'Copiar y pegar comandos desconocidos con "sudo" sin leer qué carpeta o permisos van a modificar.',
              'Utiliza la consola de forma controlada verificando ruta actual (pwd) antes de aplicar cambios.',
              'Píldora: CLI + tuberías + sudo puntual = administración precisa, auditable y automatizable.'
            )
          ],
          quiz: [
            makeQuestion(
              'Para montar un servidor web ligero en hardware modesto con administración remota por terminal, ¿qué opción suele justificarse mejor?',
              ['Una distribución GNU/Linux de servidor', 'Un sistema sin soporte de red', 'Una consola de videojuegos', 'Un editor de texto sin kernel'],
              0, 0,
              [
                '¡Correcto! Ofrece bajo consumo, estabilidad, SSH nativo y amplio ecosistema de servidores.',
                'Un servidor requiere pila de red completa.',
                'No está diseñada para administración de servidores.',
                'Un editor no administra hardware ni red.'
              ]
            ),
            makeQuestion(
              '¿Qué medida protege mejor tus datos antes de aplicar una actualización mayor del sistema?',
              ['Realizar una copia de seguridad verificada', 'Subir el volumen del audio', 'Desactivar todas las contraseñas', 'Borrar la carpeta de documentos'],
              0, 1,
              [
                '¡Exacto! El respaldo permite recuperar el estado previo ante cualquier incidente.',
                'No protege archivos.',
                'Debilita la seguridad.',
                'Provocaría pérdida de datos.'
              ]
            )
          ]
        }
      ]
    },
    {
      id: 'redes',
      name: 'Redes e Internet',
      shortName: 'Redes',
      icon: '🌐',
      frameId: 'frame-trama',
      frameName: 'Trama de enlaces',
      tagline: 'Topologías, IPv4, cableado RJ45 y diagnóstico simulado por capas',
      modules: [
        {
          id: 'redes-novato',
          level: 'Novato',
          title: 'PC, switch, router, medios y enlace físico',
          objective: 'Distinguir dispositivos básicos de red y comprender el enlace físico en una comunicación local.',
          threshold: 80,
          timeLimitSec: 90,
          practiceTarget: { type: 'lab', id: 'lab-cisco', label: 'Mini Simulador Cisco (Conectar 2 PC a Switch)' },
          lessons: [
            makeLesson(
              'red-n-1',
              '¿Qué hace cada equipo en una red?',
              'Separar claramente el rol de PC (host), switch (red local) y router (entre redes).',
              'Una PC origina o recibe datos; el switch interconecta equipos dentro de la misma red local (LAN) usando direcciones MAC; el router conecta redes distintas (por ejemplo tu LAN con Internet) usando direcciones IP.',
              'Dos computadoras conectadas al mismo switch ya forman una LAN aunque no tengan salida a Internet.',
              'Llamar "router" a un switch o creer que el switch da acceso a Internet por sí solo.',
              'En el Mini Simulador Cisco, conecta PC A y PC B a un switch y observa cuándo el enlace pasa a activo.',
              'Píldora: Switch = une equipos en la misma LAN; Router = une redes distintas.'
            ),
            makeLesson(
              'red-n-2',
              'Medios físicos y estado del enlace',
              'Comprobar que sin conexión física activa ningún protocolo superior funciona.',
              'Los datos viajan por par trenzado UTP (conector RJ45), fibra óptica (pulsos de luz) o radiofrecuencia (Wi-Fi). Si un cable está desconectado o una interfaz apagada (administratively down), el enlace está caído.',
              'El LED verde/ámbar del puerto Ethernet confirma enlace eléctrico/físico antes de probar direcciones IP.',
              'Diagnosticar "fallo de Internet" sin verificar primero si el cable o puerto están conectados.',
              'Verifica el estado de enlaces en el simulador antes de lanzar ping.',
              'Píldora: Capa física primero: enlace activo (UP) antes de configurar IP.'
            ),
            makeLesson(
              'red-n-3',
              'Cableado UTP RJ45, Wi-Fi y fibra óptica en el mundo real',
              'Elegir el medio físico apropiado según distancia, velocidad e interferencias electromagnéticas.',
              'El cable de cobre UTP Cat5e/Cat6 trenza pares para cancelar ruido eléctrico hasta unos 100 metros a 1-10 Gbps. El Wi-Fi ofrece movilidad inalámbrica pero comparte el aire y atenúa tras muros; la fibra óptica transmite luz inmune a interferencias cubriendo kilómetros con mínima latencia.',
              'En un laboratorio de cómputo, las computadoras fijas se conectan por UTP RJ45 al switch y el enlace troncal hacia otro edificio viaja por fibra óptica.',
              'Pasar un cable de red UTP pegado a motores eléctricos o lámparas fluorescentes de alto voltaje causando caídas por interferencia.',
              'Combina cableado estable para PCs/servidores y puntos de acceso Wi-Fi bien ubicados para portátiles.',
              'Píldora: UTP = enlace local confiable hasta 100 m; Wi-Fi = movilidad; Fibra = largas distancias y alta capacidad.'
            )
          ],
          quiz: [
            makeQuestion(
              '¿Qué dispositivo interconecta varias PC dentro de una misma red local (LAN) enviando tramas por puerto?',
              ['Switch', 'Fuente de poder', 'Monitor', 'Memoria caché'],
              0, 0,
              [
                '¡Correcto! El switch conmuta tramas dentro de la red local.',
                'La PSU es eléctrica.',
                'El monitor es salida de video.',
                'La caché pertenece a la CPU.'
              ]
            ),
            makeQuestion(
              '¿Qué función cumple principalmente el router?',
              ['Enrutar paquetes entre redes diferentes', 'Enfriar el procesador', 'Formatear discos duros', 'Generar sonidos de Windows'],
              0, 0,
              [
                '¡Exacto! Une subredes distintas y decide hacia dónde reenviar cada paquete IP.',
                'Eso lo hace el disipador.',
                'Es tarea del SO.',
                'Corresponde a multimedia.'
              ]
            )
          ]
        },
        {
          id: 'redes-intermedio',
          level: 'Intermedio',
          title: 'IPv4, máscara de subred, puerta de enlace y ping',
          objective: 'Asignar direcciones IPv4 válidas, reconocer IPs duplicadas y probar conectividad con ping simulado.',
          threshold: 80,
          timeLimitSec: 90,
          practiceTarget: { type: 'lab', id: 'lab-cisco', label: 'Mini Simulador Cisco (IPv4 y Ping)' },
          lessons: [
            makeLesson(
              'red-i-1',
              'Dirección IPv4 y máscara de subred',
              'Entender qué parte de la IP identifica la red y qué parte identifica al equipo.',
              'Una dirección IPv4 tiene 4 octetos entre 0 y 255 (ej. 192.168.1.10). Con máscara 255.255.255.0 (/24), los tres primeros octetos identifican la red (192.168.1) y el último al equipo (.10).',
              '192.168.1.10 y 192.168.1.20 con máscara 255.255.255.0 están en la misma subred y se comunican directo vía switch.',
              'Poner la misma IP a dos PC (conflicto de IP duplicada) o usar números mayores a 255 como 192.168.1.300.',
              'Asigna IPs únicas dentro de la subred en el simulador y comprueba con ping.',
              'Píldora: Misma subred (/24) = primeros 3 números iguales + último número único (1-254).'
            ),
            makeLesson(
              'red-i-2',
              'Puerta de enlace (Gateway) y lectura de ping',
              'Saber cuándo interviene la puerta de enlace y cómo interpretar errores de ping.',
              'La puerta de enlace es la IP del router en tu subred (ej. 192.168.1.1). Se usa cuando el destino está en OTRA subred. El comando ping envía paquetes de prueba y reporta respuesta o fallo específico.',
              'Si PC A (192.168.1.10) hace ping a PC B (192.168.2.10), necesita una puerta de enlace válida que conecte ambas redes.',
              'Escribir como gateway una IP fuera de tu propia subred.',
              'En el simulador, si el ping falla, lee si la causa es IP duplicada, enlace caído o subred distinta.',
              'Píldora: Gateway = puerta de salida hacia otras redes; debe estar en tu misma subred.'
            ),
            makeLesson(
              'red-i-3',
              'Resolución DNS y puertos lógicos (53, 80, 443)',
              'Entender cómo traduce la red un nombre humano en IP y cómo separa distintos servicios en una misma máquina.',
              'El sistema DNS (puerto 53) actúa como guía telefónica traduciendo "tiquest.edu" a su dirección IP numérica. Una vez ubicado el servidor, los puertos lógicos indican qué servicio atiende la petición: HTTP usa puerto 80, HTTPS cifrado usa puerto 443 y SSH remoto usa puerto 22.',
              'Si una web no abre por su nombre pero sí responde al hacer ping directo a su IP pública, el problema suele estar en el servidor DNS, no en tu cable de red.',
              'Confundir dirección IP (identifica el equipo) con puerto lógico (identifica el programa o servicio dentro de ese equipo).',
              'Diagnostica fallos distinguiendo conectividad IP básica frente a errores de resolución DNS.',
              'Píldora: DNS traduce dominio → IP; IP + Puerto (ej. :443) ubican equipo + aplicación exacta.'
            )
          ],
          quiz: [
            makeQuestion(
              'Con máscara 255.255.255.0, ¿cuál de estas direcciones pertenece a la MISMA subred que 192.168.10.15?',
              ['192.168.10.42', '192.168.20.15', '10.0.0.15', '192.168.10.300'],
              0, 0,
              [
                '¡Correcto! Comparte los tres primeros octetos (192.168.10) y su último octeto está entre 1 y 254.',
                'El tercer octeto (20) pertenece a otra subred.',
                'Es una red completamente distinta.',
                '300 excede el máximo de un octeto (255).'
              ]
            ),
            makeQuestion(
              '¿Qué sucede si configuras dos PC en la misma LAN con exactamente la misma dirección IP 192.168.1.10?',
              ['Se produce un conflicto de dirección duplicada y falla la comunicación confiable', 'Se duplica la velocidad de Internet', 'El cable cambia a fibra óptica', 'El router se convierte en switch'],
              0, 0,
              [
                '¡Exacto! Cada interfaz en la misma red debe tener una IP única.',
                'Las colisiones/conflictos degradan o bloquean la conectividad.',
                'Es un fallo lógico, no físico.',
                'No altera el rol del equipo.'
              ]
            )
          ]
        },
        {
          id: 'redes-avanzado',
          level: 'Avanzado',
          title: 'Normas T568A/T568B y cableado RJ45',
          objective: 'Aplicar la secuencia de 8 hilos T568A/T568B para cable directo o cruce didáctico y verificar continuidad.',
          threshold: 80,
          timeLimitSec: 90,
          practiceTarget: { type: 'lab', id: 'lab-rj45', label: 'Taller de Redes RJ45 (8 pines)' },
          lessons: [
            makeLesson(
              'red-a-1',
              'Código de colores T568A y T568B',
              'Memorizar con lógica el orden de los 4 pares trenzados en un conector RJ45.',
              'Un cable UTP tiene 8 hilos en 4 pares. En T568B (más común): 1 Blanco-Naranja, 2 Naranja, 3 Blanco-Verde, 4 Azul, 5 Blanco-Azul, 6 Verde, 7 Blanco-Marrón, 8 Marrón. En T568A se intercambian los pares Verde (1,2) y Naranja (3,6).',
              'Cable directo: ambos extremos iguales (B-B o A-A). Cruce didáctico de dos pares: un extremo A y el otro B (intercambia Tx/Rx en pines 1-2 y 3-6).',
              'Dejar los pares muy destrenzados fuera de la cubierta o invertir azul y blanco-azul (pines 4 y 5).',
              'Prepara ambos extremos en el Taller RJ45 y verifica los 8 LEDs en el tester.',
              'Píldora: T568B inicia con Naranja; T568A inicia con Verde; Azules (4-5) y Marrones (7-8) no cambian.'
            ),
            makeLesson(
              'red-a-2',
              'Corte, ponchado y pruebas de continuidad',
              'Distinguir orden correcto, circuito abierto y cruce mediante tester didáctico.',
              'Si un hilo queda corto y no llega al fondo del conector antes de ponchar, el tester mostrará un "circuito abierto" en ese pin. El tester didáctico verifica correspondencia pin a pin, no certifica categoría eléctrica.',
              'Si el pin 3 no enciende en el remoto del tester, ese hilo quedó mal insertado o cortado.',
              'Creer que si el tester marca continuidad 1-8 el cable automáticamente certifica 10 Gbps reales.',
              'Usa el tester Maestro/Remoto del taller para diagnosticar fallos.',
              'Píldora: Tester mide continuidad pin a pin; no sustituye un certificador de cableado.'
            ),
            makeLesson(
              'red-a-3',
              'Subnetting IPv4, notación CIDR /24 y hosts útiles',
              'Calcular con precisión cuántas direcciones utilizables existen y cuáles están reservadas en una subred.',
              'La notación CIDR /24 equivale a 255.255.255.0 (24 bits fijos de red y 8 bits para equipos = 256 direcciones totales). De ellas, la primera (.0) identifica toda la red y la última (.255) es broadcast para todos a la vez, dejando 254 IPs útiles (.1 a .254) para PCs y router.',
              'En 192.168.50.0/24: red = .0, primer host usable = .1, último host = .254 y broadcast = .255.',
              'Asignar la dirección .0 o .255 como IP de una computadora o puerta de enlace en una red /24.',
              'Verifica siempre el rango usable antes de configurar interfaces en el Mini Simulador Cisco.',
              'Píldora: En una red /24 hay 256 direcciones: 1 de red + 254 útiles + 1 de broadcast.'
            )
          ],
          quiz: [
            makeQuestion(
              '¿Qué combinación de extremos produce un cable UTP directo estándar?',
              ['T568B en un extremo y T568B en el otro (o ambos T568A)', 'T568A en un extremo y T568B en el otro', 'Orden aleatorio mientras tenga 8 hilos', 'Dejar sin conectar los pines 1 y 2'],
              0, 0,
              [
                '¡Correcto! Misma norma en ambos extremos = cable directo.',
                'A en un lado y B en el otro forma un cable cruzado.',
                'El orden de pares trenzados es crucial para evitar interferencias.',
                'Los pines 1, 2, 3 y 6 son esenciales en Ethernet.'
              ]
            ),
            makeQuestion(
              'En el tester RJ45 de 8 pines, si se encienden 1, 2, 4, 5, 6, 7, 8 pero el pin 3 no marca señal, ¿qué indica?',
              ['Circuito abierto en el hilo del pin 3', 'Velocidad certificada de fibra', 'IP duplicada', 'Contraseña débil'],
              0, 1,
              [
                '¡Exacto! El contacto del pin 3 no está haciendo continuidad.',
                'Indica fallo físico de conexión.',
                'La IP es de capa lógica, no física.',
                'Pertenece a seguridad.'
              ]
            )
          ]
        },
        {
          id: 'redes-experto',
          level: 'Experto',
          title: 'Enrutamiento entre subredes y diagnóstico por capas',
          objective: 'Integrar dos subredes mediante un router y localizar fallos de cable, interfaz, IP, máscara o gateway.',
          threshold: 90,
          timeLimitSec: 120,
          practiceTarget: { type: 'lab', id: 'lab-cisco', label: 'Mini Simulador Cisco (2 Subredes + Router)' },
          lessons: [
            makeLesson(
              'red-e-1',
              'Dos subredes unidas por un router',
              'Configurar interfaces de router (ip address + no shutdown) para comunicar redes distintas.',
              'Cada interfaz del router pertenece a una subred distinta: por ejemplo G0/0 en 192.168.1.1/24 y G0/1 en 192.168.2.1/24. Las interfaces de router inician apagadas hasta ejecutar "no shutdown".',
              'En consola simulada: enable → configure terminal → interface g0/0 → ip address 192.168.1.1 255.255.255.0 → no shutdown.',
              'Asignar la IP correcta en el router pero olvidar "no shutdown", dejando la interfaz down.',
              'Configura el escenario multired en el Mini Simulador Cisco.',
              'Píldora: En router siempre revisa: IP + Máscara + no shutdown.'
            ),
            makeLesson(
              'red-e-2',
              'Diagnóstico metódico de abajo hacia arriba',
              'Localizar fallos reales ordenando las comprobaciones por capa.',
              '1) ¿Cable y puerto activos (show ip interface brief)? 2) ¿IP única y máscara correcta? 3) ¿Ping a tu propio gateway? 4) ¿Gateway configurado en ambas PC y ambas interfaces del router activas?',
              'Si PC1 hace ping a su gateway (192.168.1.1) pero no a PC2 (192.168.2.10), revisa la interfaz G0/1 o el gateway de PC2.',
              'Reiniciar todo sin aislar en qué tramo se corta el ping.',
              'Resuelve fallos inyectados en el simulador explicando la causa.',
              'Píldora: Prueba por saltos: Localhost → Propia subred → Gateway → Subred remota.'
            ),
            makeLesson(
              'red-e-3',
              'IPv6, traducción NAT y Calidad de Servicio (QoS)',
              'Analizar cómo superó Internet el agotamiento de IPv4 y cómo prioriza tráfico en tiempo real.',
              'IPv4 de 32 bits ofrecía unos 4.300 millones de direcciones, insuficientes para miles de millones de dispositivos. Por eso se usa NAT (traducir múltiples IPs privadas de tu casa a una sola IP pública) mientras migramos a IPv6 de 128 bits con direcciones prácticamente inagotables. A su vez, QoS prioriza voz y videollamadas frente a descargas pesadas.',
              'Gracias a NAT + IPv4 privada (192.168.x.x), 30 dispositivos en un hogar comparten una única dirección IP pública hacia Internet.',
              'Creer que "192.168.1.5" es única en todo el planeta Internet cuando en realidad es una dirección privada local repetida en millones de redes.',
              'Distingue IPs privadas locales (RFC 1918) de IPs públicas y explica el papel de NAT e IPv6.',
              'Píldora: IPv6 amplía a 128 bits; NAT comparte IPs IPv4 públicas; QoS da prioridad al tráfico crítico.'
            )
          ],
          quiz: [
            makeQuestion(
              'Configuraste la IP en la interfaz G0/0 del router en el simulador, pero "show ip interface brief" muestra estado "administratively down". ¿Qué comando falta?',
              ['no shutdown', 'ipconfig', 'format c:', 'print("up")'],
              0, 0,
              [
                '¡Correcto! "no shutdown" habilita administrativamente la interfaz del router.',
                'ipconfig consulta configuración en PC.',
                'No es un comando de interfaz de red.',
                'Es código Python.'
              ]
            ),
            makeQuestion(
              'PC1 (192.168.1.10) llega por ping a su router (192.168.1.1), pero falla al llegar a PC2 (192.168.2.10). ¿Qué debes verificar primero?',
              ['El estado de la segunda interfaz del router y la IP/gateway de PC2', 'El color del logo de Windows', 'La pasta térmica de PC1', 'El cableado de la impresora USB'],
              0, 1,
              [
                '¡Exacto! El tramo hasta el primer gateway funciona; el fallo está en la otra subred o interfaz.',
                'Irrelevante para conectividad IP.',
                'No explica un corte selectivo en la subred remota.',
                'USB no participa en enrutamiento IP.'
              ]
            )
          ]
        }
      ]
    },
    {
      id: 'programacion',
      name: 'Programación',
      shortName: 'Programación',
      icon: '💻',
      frameId: 'frame-terminal',
      frameName: 'Terminal de código',
      tagline: 'De pseudocódigo PSeInt a Python: lógica, ciclos y depuración',
      modules: [
        {
          id: 'prog-novato',
          level: 'Novato',
          title: 'Secuencia, entrada, salida y variables (PSeInt ↔ Python)',
          objective: 'Trabajar entrada, salida y variables con Escribir/Leer y su equivalencia con print/input.',
          threshold: 80,
          timeLimitSec: 90,
          practiceTarget: { type: 'lab', id: 'lab-code', label: 'Laboratorio PSeInt ↔ Python (Secuencia)' },
          lessons: [
            makeLesson(
              'pr-n-1',
              'Variables, Escribir/print y Leer/input',
              'Relacionar la instrucción en español con la sintaxis Python sin perder el sentido lógico.',
              'Una variable guarda un dato con nombre. En PSeInt mostramos texto con Escribir "Hola" y leemos con Leer nombre. En Python equivalente usamos print("Hola") y nombre = input().',
              'Para sumar dos números ingresados en Python hay que convertir texto a entero con int(input()), evitando concatenar "2" + "3" = "23".',
              'Olvidar int() al leer números y obtener "23" en vez de 5 al sumar.',
              'Completa el reto secuencial en el Laboratorio de Código alternando entre PSeInt y Python.',
              'Píldora: Escribir ↔ print() | Leer ↔ input() | Para operar números usa int().'
            ),
            makeLesson(
              'pr-n-2',
              'Ejecución paso a paso y consola',
              'Observar cómo cambia cada variable línea a línea durante la ejecución.',
              'Los programas ejecutan instrucciones de arriba hacia abajo. Cada asignación (= o <-) reemplaza el valor anterior de esa variable.',
              'Si x = 4 y luego x = x + 2, el nuevo valor en memoria pasa a ser 6.',
              'Pensar que "=" en programación es una ecuación matemática permanente en lugar de una asignación.',
              'Observa la tabla de variables en el laboratorio mientras se ilumina cada línea.',
              'Píldora: En programación, "=" asigna el resultado de la derecha a la variable de la izquierda.'
            ),
            makeLesson(
              'pr-n-3',
              'Tipos de datos básicos: enteros, flotantes, texto y booleanos',
              'Evitar errores aritméticos y de lógica distinguiendo la naturaleza de cada dato en memoria.',
              'Todo lenguaje maneja tipos fundamentales: Entero / int (números sin decimal, ej. 42), Real / float (con decimales, ej. 3.14), Cadena / str (texto entre comillas, ej. "Hola") y Lógico / bool (solo Verdadero/True o Falso/False). Sumar dos textos con "+" los pega ("10"+"5" = "105"), mientras sumar enteros opera matemáticamente (10+5 = 15).',
              'En Python, type("25") es str mientras type(25) es int; convertir explícitamente con int() o float() evita sorpresas.',
              'Comparar la edad como texto ("9" > "10" alfabéticamente es Verdadero porque "9" viene después de "1").',
              'Declara y convierte explícitamente los tipos al resolver retos en el Laboratorio PSeInt ↔ Python.',
              'Píldora: Texto ("25") ≠ Entero (25) ≠ Decimal (25.0) ≠ Booleano (True/False).'
            )
          ],
          quiz: [
            makeQuestion(
              '¿Cuál es la equivalencia correcta en Python de la instrucción PSeInt: Escribir "Bienvenido"?',
              ['print("Bienvenido")', 'input("Bienvenido")', 'if "Bienvenido":', 'while "Bienvenido":'],
              0, 0,
              [
                '¡Correcto! print() muestra mensajes en la consola igual que Escribir.',
                'input() espera que el usuario escriba datos.',
                'if evalúa una condición.',
                'while repite un ciclo.'
              ]
            ),
            makeQuestion(
              'Si ejecutas a = 5; b = 3; a = a + b, ¿qué valor final tiene la variable a?',
              ['8', '5', '3', '53'],
              0, 1,
              [
                '¡Exacto! Toma el valor actual de a (5), suma b (3) y guarda 8 en a.',
                'El valor 5 fue sobrescrito.',
                '3 es el valor de b.',
                'Como son enteros (no cadenas), se suman aritméticamente.'
              ]
            )
          ]
        },
        {
          id: 'prog-intermedio',
          level: 'Intermedio',
          title: 'Decisiones: Si Entonces Sino y Segun (if / elif / else)',
          objective: 'Construir condiciones con operadores lógicos, casos límite y traducción de Segun a if/elif/else.',
          threshold: 80,
          timeLimitSec: 90,
          practiceTarget: { type: 'lab', id: 'lab-code', label: 'Laboratorio PSeInt ↔ Python (Decisiones)' },
          lessons: [
            makeLesson(
              'pr-i-1',
              'Condicionales y casos límite',
              'Elegir operadores de comparación exactos (<, <=, ==) y probar valores frontera.',
              'En PSeInt escribimos Si ping < 60 Entonces ... Sino ...; en Python: if ping < 60: ... else: ... (respetando los dos puntos ":" y la sangría/indentación).',
              'Si el criterio dice "menor o igual a 60 es óptimo", usar "< 60" fallará justo en el caso límite ping = 60; debe ser "<= 60".',
              'Usar "=" (asignación) en vez de "==" (comparación), u olvidar los dos puntos ":" al final del if.',
              'Repara condiciones y supera las pruebas de casos límite en el laboratorio.',
              'Píldora: Prueba siempre el valor frontera (ej. 0, 60, 100); "==" compara, "=" asigna.'
            ),
            makeLesson(
              'pr-i-2',
              'Selección múltiple: Segun ↔ if / elif / else',
              'Traducir menús de opciones discretas de pseudocódigo a Python.',
              'Cuando una variable puede tomar varios valores exactos (ej. opción 1, 2, 3), Segun en PSeInt se traduce didácticamente en Python mediante cadenas if / elif / else.',
              'Si opcion == 1: conectar; elif opcion == 2: diagnosticar; else: opción inválida.',
              'Usar múltiples "if" independientes cuando las ramas deberían ser excluyentes (elif).',
              'Prueba entradas válidas, límite e inválidas en el laboratorio.',
              'Píldora: El bloque else / De Otro Modo captura entradas no previstas.'
            ),
            makeLesson(
              'pr-i-3',
              'Estructuras de datos iniciales: listas y diccionarios',
              'Agrupar colecciones ordenadas y búsquedas por clave en lugar de crear cincuenta variables sueltas.',
              'Una lista (arreglo/array) guarda elementos ordenados por posición empezando en el índice 0: puertos = [22, 80, 443]. Un diccionario asocia clave única con valor: equipo = {"ip": "10.0.0.5", "estado": "UP"}, logrando búsquedas claras por nombre descriptivo.',
              'puertos[0] devuelve 22 (primer elemento) y equipo["estado"] devuelve "UP" al instante.',
              'Intentar leer el último elemento de una lista de 3 ítems usando índice 3 (solo existen índices 0, 1 y 2).',
              'Emplea listas cuando importe el orden/recorrido y diccionarios cuando necesites consultar atributos por clave.',
              'Píldora: Lista = colección indexada desde [0]; Diccionario = pares {clave: valor}.'
            )
          ],
          quiz: [
            makeQuestion(
              'Si una regla aprueba con nota >= 70 y el código escribe "if nota > 70:", ¿qué caso falla?',
              ['Exactamente nota = 70', 'nota = 95', 'nota = 20', 'Ninguno'],
              0, 0,
              [
                '¡Correcto! El caso límite 70 queda rechazado por usar > en lugar de >=.',
                '95 cumple ambas condiciones.',
                '20 reprueba en ambas.',
                'El borde 70 cambia el resultado.'
              ]
            ),
            makeQuestion(
              '¿Qué error sintáctico tiene "if estado == 1" en Python?',
              ['Faltan los dos puntos ":" al final de la línea', 'Sobran las comillas', 'print está mal escrito', 'No se puede comparar con 1'],
              0, 0,
              [
                '¡Exacto! Todo encabezado if/elif/else en Python termina en ":".',
                'No hay cadenas aquí.',
                'No aparece print en esa línea.',
                'Comparar enteros con == es totalmente válido.'
              ]
            )
          ]
        },
        {
          id: 'prog-avanzado',
          level: 'Avanzado',
          title: 'Ciclos Para y Mientras (for / range y while)',
          objective: 'Controlar repeticiones, verificar terminación de ciclos e indentación correcta.',
          threshold: 80,
          timeLimitSec: 90,
          practiceTarget: { type: 'lab', id: 'lab-code', label: 'Laboratorio de Ciclos (CPU y Paquetes)' },
          lessons: [
            makeLesson(
              'pr-a-1',
              'Para (for/range) vs Mientras (while)',
              'Escoger el ciclo adecuado según se conozca o no el número exacto de repeticiones.',
              'Para i <- 1 Hasta 5 (for i in range(1, 6)) se usa cuando conoces cuántas veces repetir. Mientras temp > 65 (while temp > 65:) repite mientras una condición siga siendo verdadera.',
              'range(1, 6) genera 1, 2, 3, 4, 5 (el límite superior es excluyente en Python).',
              'Olvidar actualizar la variable de control dentro de un while (por ejemplo no restar temperatura), causando un ciclo infinito.',
              'Ejecuta el ejercicio de enfriar la CPU y contar paquetes observando el corte de seguridad anti-bucle.',
              'Píldora: Todo while necesita una acción interna que acerque la condición a Falso.'
            ),
            makeLesson(
              'pr-a-2',
              'Indentación y alcance del bloque repetitivo',
              'Distinguir qué líneas se repiten dentro del ciclo y cuáles se ejecutan una sola vez al final.',
              'En Python, las líneas con sangría (4 espacios) pertenecen al cuerpo del ciclo. Una línea sin sangría tras el ciclo se ejecuta solo cuando el ciclo termina.',
              'Si colocas print("Total:", suma) CON sangría dentro del for, imprimirá totales parciales en cada vuelta en vez de solo el final.',
              'Mezclar líneas dentro y fuera del ciclo cambiando el comportamiento esperado.',
              'Corrige ciclos defectuosos en el laboratorio.',
              'Píldora: La sangría en Python define qué está dentro y qué está fuera del bloque.'
            ),
            makeLesson(
              'pr-a-3',
              'Recursividad con caso base y eficiencia algorítmica',
              'Resolver problemas divididos en subproblemas sin caer en llamadas infinitas ni algoritmos lentos.',
              'Una función recursiva se llama a sí misma reduciendo el problema hasta alcanzar un caso base obligatorio donde se detiene (como calcular un factorial o recorrer subcarpetas). Además, la notación Big-O compara cuánto crece el tiempo al aumentar N datos: buscar uno por uno es O(n), mientras dividir a la mitad en listas ordenadas (búsqueda binaria) es O(log n).',
              'En una lista ordenada de 1.000.000 de registros, la búsqueda binaria encuentra el dato en máximo 20 comparaciones en vez de un millón.',
              'Escribir una función recursiva sin caso base claro, agotando rápidamente la pila de llamadas (RecursionError).',
              'Identifica el caso base y evita ciclos innecesariamente lentos cuando trabajes con listas grandes.',
              'Píldora: Toda recursión exige caso base + avance hacia él; mejor algoritmo supera fuerza bruta.'
            )
          ],
          quiz: [
            makeQuestion(
              '¿Qué números produce range(1, 5) en Python?',
              ['1, 2, 3, 4', '1, 2, 3, 4, 5', '0, 1, 2, 3, 4, 5', 'Solo 5'],
              0, 0,
              [
                '¡Correcto! range(inicio, fin) incluye el inicio y excluye el fin.',
                'El 5 no se incluye.',
                'Empieza en 1, no en 0.',
                'Genera una secuencia completa.'
              ]
            ),
            makeQuestion(
              '¿Qué provoca un ciclo while infinito si temp = 80 y la condición es "while temp > 60:"?',
              ['No reducir temp dentro del ciclo', 'Usar print dentro del ciclo', 'Poner dos puntos al final', 'Inicializar temp en 80'],
              0, 0,
              [
                '¡Exacto! Si temp nunca disminuye, 80 > 60 será siempre verdadero.',
                'Imprimir no bloquea la condición.',
                'Los dos puntos son obligatorios.',
                '80 es un valor inicial válido si luego baja.'
              ]
            )
          ]
        },
        {
          id: 'prog-experto',
          level: 'Experto',
          title: 'Funciones, estructuras de datos, validación y Caza de Bugs',
          objective: 'Validar entradas (ej. IPv4), usar funciones/listas y depurar errores de sintaxis y lógica.',
          threshold: 90,
          timeLimitSec: 120,
          practiceTarget: { type: 'lab', id: 'lab-bugs', label: 'Laboratorio Caza de Bugs' },
          lessons: [
            makeLesson(
              'pr-e-1',
              'Funciones, return y validación defensiva',
              'Encapsular reglas reutilizables que devuelvan resultados verificables ante datos inválidos.',
              'Una función def validar_octeto(n): devuelve (return) True o False según si n está entre 0 y 255. Validar primero evita que letras o rangos imposibles corrompan el programa.',
              'Un validador IPv4 debe aceptar 0.0.0.0 y 255.255.255.255, y rechazar "192.168.1", "192.168.1.256" o "192.abc.1.1".',
              'Probar el programa solo con "192.168.1.1" y asumir que ya funciona para cualquier entrada.',
              'Supera todas las pruebas de Caza de Bugs con casos válidos, límite e inválidos.',
              'Píldora: Prueba siempre: caso normal + caso borde (0 y 255) + entrada inválida.'
            ),
            makeLesson(
              'pr-e-2',
              'Estrategia sistemática de depuración',
              'Leer el número de línea, clasificar el defecto y confirmar con pruebas.',
              'Los defectos se dividen en sintaxis (dos puntos faltantes, mala indentación, nombre mal escrito) y lógica (operador inverso, acumulador sin inicializar, actualización ausente).',
              'Si el intérprete marca error de sintaxis en línea 4, revisa también el cierre de la línea 3.',
              'Cambiar líneas al azar sin entender qué caso de prueba falló.',
              'En Caza de Bugs, corrige el defecto y explica por qué fallaba antes.',
              'Píldora: Lee línea + tipo de error + caso de prueba que falla antes de editar.'
            ),
            makeLesson(
              'pr-e-3',
              'Control de versiones con Git y pruebas automáticas',
              'Trabajar ordenadamente guardando historial reversible y verificando automáticamente cada cambio.',
              'Git registra instantáneas (commits) de tu proyecto para volver atrás si algo falla y crear ramas independientes (branches) para probar funciones nuevas sin romper el código principal. Complementado con aserciones automáticas (assert) y pruebas unitarias, cada cambio demuestra con evidencia que casos normales y bordes siguen pasando.',
              'Escribir "assert validar_octeto(256) == False" automatiza en milisegundos lo que a mano olvidarías probar después de editar.',
              'Editar el proyecto principal sin historial previo ni pruebas, sobrescribiendo avances que ya funcionaban.',
              'Aplica nombres claros, funciones cortas y batería de pruebas en Caza de Bugs.',
              'Píldora: Git resguarda tu historial (commits/ramas) y las pruebas assert verifican cada cambio.'
            )
          ],
          quiz: [
            makeQuestion(
              'Un validador de IPv4 devuelve "Válida" para "192.168.1.1" y también para "192.168.1.300". ¿Qué validación falta?',
              ['Comprobar que cada octeto esté en el rango 0..255', 'Convertir la IP a mayúsculas', 'Agregar un sonido de alerta', 'Quitar los puntos'],
              0, 0,
              [
                '¡Correcto! Un octeto de 8 bits solo admite valores de 0 a 255.',
                'Los dígitos no tienen mayúsculas.',
                'No valida el dato.',
                'Los puntos separan los 4 octetos.'
              ]
            ),
            makeQuestion(
              'Si una función calcula un resultado con "print(total)" pero no usa "return total", ¿qué ocurre al asignar x = mi_funcion()?',
              ['x recibe None (sin valor de retorno utilizable)', 'x recibe automáticamente el texto impreso', 'Se borra la consola', 'La función se vuelve infinita'],
              0, 1,
              [
                '¡Exacto! print muestra en pantalla; return entrega el valor al código llamador.',
                'print no devuelve el valor a la variable.',
                'No borra la consola.',
                'No crea un bucle.'
              ]
            )
          ]
        }
      ]
    },
    {
      id: 'ciberseguridad',
      name: 'Ciberseguridad',
      shortName: 'Ciberseguridad',
      icon: '🛡️',
      frameId: 'frame-escudo',
      frameName: 'Escudo binario',
      tagline: 'Prevención de phishing, contraseñas robustas, MFA y supuestos reales',
      modules: [
        {
          id: 'ciber-novato',
          level: 'Novato',
          title: 'Phishing, datos personales y reutilización de claves',
          objective: 'Reconocer mensajes engañosos (phishing) y explicar las señales de riesgo sin usar datos reales.',
          threshold: 80,
          timeLimitSec: 90,
          practiceTarget: { type: 'minigame', id: 'game-7', label: 'Cazador de Phishing (Mensajes ficticios)' },
          lessons: [
            makeLesson(
              'cb-n-1',
              'Señales clásicas de phishing e ingeniería social',
              'Detectar manipulación emocional, urgencia artificial y dominios suplantados.',
              'El phishing imita entidades conocidas para robar credenciales o códigos. Señales clave: falsa urgencia ("tu cuenta cierra en 1 hora"), remitente con dominio alterado (soporte@banc0-seguro.xyz) y solicitud directa de contraseñas o PIN.',
              'Un SMS ficticio dice "Multa pendiente, paga aquí: http://gob-pago-rapido.info". El dominio real nunca usaría ese sufijo ni pediría clave bancaria por enlace.',
              'Fijarse solo en el logotipo del correo sin inspeccionar el dominio real del remitente y del enlace.',
              'Clasifica mensajes ficticios en Cazador de Phishing explicando las señales encontradas.',
              'Píldora: Revisa 3 señales: Urgencia falsa + Dominio sospechoso + Petición de datos sensibles.'
            ),
            makeLesson(
              'cb-n-2',
              'Por qué nunca reutilizar contraseñas',
              'Comprender el riesgo de relleno de credenciales (credential stuffing).',
              'Si usas la misma clave en un foro sencillo y en tu correo principal, una filtración en el foro permite a atacantes probar esa misma combinación en tus cuentas importantes.',
              'Dos cuentas distintas deben tener claves distintas aunque sea incómodo recordarlas sin gestor.',
              'Cambiar solo el último número ("Clave2025", "Clave2026") creyendo que ya es única.',
              'Aplica unicidad por servicio en los ejercicios siguientes.',
              'Píldora: Una contraseña filtrada en un sitio compromete todos los sitios donde la repetiste.'
            ),
            makeLesson(
              'cb-n-3',
              'Navegación segura: HTTPS, dominio auténtico y parches',
              'Verificar antes de iniciar sesión o descargar archivos que realmente hablas con el sitio legítimo.',
              'El candado HTTPS garantiza que los datos entre tu navegador y ese servidor viajan cifrados mediante TLS para que nadie en un Wi-Fi público los lea en claro. Sin embargo, el candado NO significa que el sitio sea bueno: un estafador puede poner HTTPS en "banca-segura-login.xyz". Además, mantener navegador y sistema actualizados cierra fallos ya conocidos.',
              'Antes de escribir tu usuario, revisa siempre el dominio raíz justo a la izquierda de la primera "/" (ej. "banco.gob.ec" y no "banco.gob.ec.alertas-login.com").',
              'Confiar ciegamente solo porque aparece el icono de candado verde/gris sin leer la dirección web completa.',
              'Comprueba dominio auténtico + HTTPS + sistema actualizado antes de ingresar credenciales en cualquier portal.',
              'Píldora: HTTPS cifra la comunicación, pero tú debes verificar siempre el dominio real.'
            )
          ],
          quiz: [
            makeQuestion(
              'Recibes un correo ficticio de "soporte@universidadd-alerta.com" pidiendo tu contraseña en 30 minutos para no perder tu matrícula. ¿Qué debes hacer?',
              ['Desconfiar por urgencia y dominio alterado; verificar por el portal oficial sin abrir el enlace', 'Responder el correo con tu clave', 'Reenviarlo a tus amigos con tu usuario', 'Usar la misma clave en otra cuenta'],
              0, 0,
              [
                '¡Correcto! La doble "d" en el dominio y la urgencia extrema delatan phishing.',
                'Ninguna entidad legítima pide tu clave por correo.',
                'Propagarías la estafa y expondrías datos.',
                'Reutilizar claves multiplica el riesgo.'
              ]
            ),
            makeQuestion(
              '¿Por qué es peligroso reutilizar la misma contraseña en varias plataformas?',
              ['Si una plataforma sufre una filtración, las demás cuentas quedan expuestas', 'Porque ocupa más espacio en el SSD', 'Porque ralentiza el Wi-Fi', 'Porque impide usar HTTPS'],
              0, 1,
              [
                '¡Exacto! Se conoce como credential stuffing.',
                'No afecta el tamaño del disco.',
                'No modifica el ancho de banda.',
                'HTTPS cifra el transporte, no la reutilización.'
              ]
            )
          ]
        },
        {
          id: 'ciber-intermedio',
          level: 'Intermedio',
          title: 'Longitud, frases de paso y rechazo de claves comunes',
          objective: 'Aplicar recomendaciones modernas (NIST SP 800-63B-4 / OWASP) usando ejemplos ficticios.',
          threshold: 80,
          timeLimitSec: 90,
          practiceTarget: { type: 'lab', id: 'lab-security', label: 'Fortaleza Digital (Claves ficticias)' },
          lessons: [
            makeLesson(
              'cb-i-1',
              'Longitud y frases de paso sobre trucos predecibles',
              'Entender por qué "P@ssw0rd1!" es débil frente a una frase de paso larga y única.',
              'Las guías modernas (NIST SP 800-63B-4, OWASP) priorizan longitud (12-16+ caracteres), unicidad y bloqueo contra listas de claves filtradas antes que sustituciones obvias como "@" por "a" o "123" al final.',
              'Una frase ficticia de cuatro palabras no relacionadas ("nube-teclado-rio-farol") es mucho más larga y fácil de recordar que "Admin2026!".',
              'Introducir tu contraseña personal real en simuladores educativos: usa SIEMPRE ejemplos inventados.',
              'Construye claves ficticias en Fortaleza Digital y analiza las alertas de patrones.',
              'Píldora: Longitud + unicidad + sin palabras comunes vencen a sustituciones predecibles.'
            ),
            makeLesson(
              'cb-i-2',
              'Privacidad en herramientas de práctica',
              'Recordar los límites éticos y técnicos al evaluar claves.',
              'En TI Quest nunca introducimos contraseñas personales ni las almacenamos en el perfil; el laboratorio analiza únicamente ejemplos ficticios en memoria temporal.',
              'Al cerrar Fortaleza Digital, el texto escrito se descarta y solo se registra que superaste el objetivo pedagógico.',
              'Usar medidores en línea con tus claves reales.',
              'Verifica el aviso de privacidad dentro del laboratorio.',
              'Píldora: En práctica educativa utiliza únicamente claves inventadas.'
            ),
            makeLesson(
              'cb-i-3',
              'Criptografía práctica: hash SHA-256 y sal (salt)',
              'Distinguir entre cifrado reversible y funciones hash irreversibles usadas para guardar contraseñas.',
              'Un sitio responsable jamás guarda tu contraseña en texto legible ni la cifra para poder descifrarla luego: calcula una huella matemática irreversible (hash) combinada con un valor aleatorio único por usuario llamado sal (salt), empleando funciones lentas diseñadas para claves (Argon2, bcrypt). Así, aunque roben la base de datos, dos claves iguales producen hashes distintos.',
              'Cifrado AES permite recuperar el archivo original con la clave correcta; en cambio, un hash como SHA-256 o Argon2 no se puede "invertir".',
              'Confundir codificación Base64 o MD5 antiguo sin sal con almacenamiento seguro de contraseñas.',
              'Analiza por qué dos usuarios con clave ficticia similar deberían tener resguardos únicos con sal.',
              'Píldora: Cifrado = reversible con llave; Hash + Salt = huella irreversible para verificar claves.'
            )
          ],
          quiz: [
            makeQuestion(
              'Según prácticas recomendadas actuales, ¿qué hace más resistente una contraseña ficticia?',
              ['Mayor longitud, unicidad y evitar patrones o diccionarios comunes', 'Tener 6 caracteres con un signo "!" al final', 'Usar "12345678"', 'Repetirla en todos los sitios'],
              0, 0,
              [
                '¡Correcto! La longitud y ausencia de patrones comunes aumentan el espacio real de búsqueda.',
                '6 caracteres es demasiado corto frente a fuerza bruta moderna.',
                'Es una de las claves más filtradas del mundo.',
                'La reutilización anula la seguridad entre servicios.'
              ]
            ),
            makeQuestion(
              '¿Qué regla ética y de privacidad aplica en el laboratorio Fortaleza Digital?',
              ['Usar exclusivamente ejemplos inventados y no almacenar la clave en el perfil', 'Guardar todas las claves en texto plano en localStorage', 'Probar tu contraseña bancaria real', 'Enviar la clave por correo'],
              0, 1,
              [
                '¡Exacto! Protege al usuario y mantiene fines estrictamente didácticos.',
                'Nunca deben guardarse contraseñas de práctica en texto plano.',
                'Nunca uses claves personales en demostraciones.',
                'Expondría información sensible.'
              ]
            )
          ]
        },
        {
          id: 'ciber-avanzado',
          level: 'Avanzado',
          title: 'Ataques en línea vs. fuera de línea y límites de la entropía',
          objective: 'Diferenciar tasas de intento en línea/fuera de línea y comprender qué mide realmente H = L × log2(N).',
          threshold: 80,
          timeLimitSec: 90,
          practiceTarget: { type: 'lab', id: 'lab-security', label: 'Simulador de Supuestos y Tasa r' },
          lessons: [
            makeLesson(
              'cb-a-1',
              'Ataques en línea vs. fuera de línea (hashes filtrados)',
              'Entender por qué la tasa de intentos r cambia drásticamente de un escenario a otro.',
              'Un ataque en línea contra un formulario web puede limitarse a pocos intentos por segundo o bloquearse tras fallos. En cambio, un ataque fuera de línea sobre una base de hashes filtrada permite probar miles de millones de intentos por segundo con GPUs.',
              'Una clave que parece aguantar un bloqueo web de 5 intentos puede caer en segundos si el atacante obtuvo el hash y usa un diccionario rápido.',
              'Asumir una sola cifra fija de "años para descifrar" sin especificar la tasa de intentos r.',
              'Experimenta cambiando la tasa r en Fortaleza Digital para comparar escenarios.',
              'Píldora: Siempre pregunta: ¿con qué tasa r y qué diccionario se estima la resistencia?'
            ),
            makeLesson(
              'cb-a-2',
              'Alcance ilustrativo de H = L × log₂(N)',
              'Evitar confundir una fórmula de cadenas aleatorias uniformes con una clave humana.',
              'La fórmula H = L × log₂(N) y T = 2^(H-1) / r solo modela secuencias generadas uniformemente al azar. Si una persona elige "Riobamba2026!", aunque L=13, un diccionario con años la adivina muchísimo antes de lo que predice la fórmula.',
              'Por eso los patrones, nombres propios y años deben analizarse aparte del cálculo teórico uniforme.',
              'Etiquetar la fórmula uniforme como "entropía real garantizada de cualquier contraseña".',
              'Observa el rótulo ilustrativo y las advertencias de diccionario en el laboratorio.',
              'Píldora: H = L × log₂(N) solo aplica si todos los caracteres fueron elegidos al azar uniforme.'
            ),
            makeLesson(
              'cb-a-3',
              'Firewall perimetral, VPN y segmentación de red',
              'Controlar qué tráfico puede cruzar entre redes y proteger comunicaciones en redes no confiables.',
              'Un Firewall filtra paquetes de entrada y salida según reglas explícitas de IP, puerto y estado (principio de negar todo lo no autorizado). Una VPN encapsula todo tu tráfico en un túnel cifrado al conectarte desde cafeterías o teletrabajo. Por último, segmentar redes separa invitados o cámaras IoT de los servidores sensibles.',
              'Permitir únicamente HTTPS (443) hacia un servidor web público y bloquear SSH (22) desde Internet reduce drásticamente ataques automatizados.',
              'Creer que usar una VPN oculta tus archivos si descargas malware o entregas tu clave en phishing.',
              'Combina reglas mínimas de firewall, cifrado en tránsito y separación por zonas.',
              'Píldora: Firewall filtra puertos permitidos; VPN cifra el túnel; Segmentación contiene incidentes.'
            )
          ],
          quiz: [
            makeQuestion(
              '¿Por qué un ataque fuera de línea sobre un archivo de hashes filtrado es mucho más rápido que uno en línea?',
              ['No sufre límites de intentos del servidor y puede paralelizarse en hardware local', 'Porque usa menor longitud de clave', 'Porque desactiva el monitor', 'Porque requiere permiso del usuario en cada intento'],
              0, 0,
              [
                '¡Correcto! Sin limitación de red ni bloqueo por cuenta, la tasa r crece exponencialmente.',
                'La longitud del secreto no cambia.',
                'No tiene relación con la pantalla.',
                'No interactúa con el usuario víctima.'
              ]
            ),
            makeQuestion(
              '¿Cuál es la limitación principal de la fórmula H = L × log₂(N)?',
              ['Supone aleatoriedad uniforme y sobreestima claves humanas con palabras o patrones', 'Solo funciona en Windows XP', 'Prohíbe el uso de frases largas', 'Mide la velocidad del cable Ethernet'],
              0, 1,
              [
                '¡Exacto! Las palabras comunes o sustituciones obvias se adivinan mediante diccionarios, no búsqueda uniforme.',
                'Es matemática independiente del SO.',
                'Las frases aleatorias largas son muy fuertes.',
                'No mide ancho de banda.'
              ]
            )
          ]
        },
        {
          id: 'ciber-experto',
          level: 'Experto',
          title: 'Gestores de contraseñas, MFA y estrategia integral',
          objective: 'Justificar una estrategia realista combinando gestor, autenticación multifactor (MFA) y recuperación.',
          threshold: 90,
          timeLimitSec: 120,
          practiceTarget: { type: 'quest', id: 'quest-2', label: 'Misión de Redes y Precaución Digital' },
          lessons: [
            makeLesson(
              'cb-e-1',
              'Gestores de contraseñas y autenticación multifactor (MFA)',
              'Combinar claves únicas aleatorias con un segundo factor independiente.',
              'Un gestor permite generar y recordar una clave larga distinta para cada servicio sin memorizar cien cadenas. El MFA (app autenticadora o llave física) exige un segundo factor además de la contraseña.',
              'Incluso si un sitio filtra tu contraseña, sin el código temporal de tu app autenticadora o llave FIDO el atacante no entra.',
              'Creer que obtener "100% en un juego de contraseñas" vuelve invulnerable una cuenta real sin MFA.',
              'Justifica defensas por capas en la evaluación final.',
              'Píldora: Gestor (claves únicas) + MFA (segundo factor) + respaldo de recuperación.'
            ),
            makeLesson(
              'cb-e-2',
              'Límites de cualquier puntuación educativa',
              'Separar simulación formativa de certificación de seguridad real.',
              'Una puntuación en TI Quest mide tu comprensión de conceptos y criterios del curso; no audita sistemas reales ni certifica que una cuenta externa sea invulnerable.',
              'La seguridad real depende además de actualizaciones del sistema, cuidado contra phishing y configuración de recuperación.',
              'Confundir un medidor educativo con una auditoría profesional.',
              'Completa la evaluación integradora con criterio técnico.',
              'Píldora: Ninguna medida aislada da seguridad absoluta; se requiere defensa en profundidad.'
            ),
            makeLesson(
              'cb-e-3',
              'Resiliencia anti-ransomware: copias 3-2-1 y Passkeys',
              'Garantizar recuperación rápida ante secuestro de archivos y eliminar el robo clásico por phishing.',
              'Ante un ransomware que cifra todos los archivos conectados, ninguna limpieza recupera datos sin copia previa: la regla 3-2-1 indica tener 3 copias de tus datos, en 2 medios distintos y 1 fuera de línea o inmutable fuera de tu alcance diario. A la vez, las Passkeys basadas en criptografía FIDO2 vinculan la autenticación al dominio exacto mediante tu biometría o PIN local, bloqueando phishing.',
              'Un disco USB de respaldo guardado desconectado tras copiar tus proyectos semanales no puede ser cifrado por malware activo en el PC.',
              'Llamar "respaldo" a tener una carpeta sincronizada en la nube que también queda cifrada al instante si se infecta el equipo.',
              'Diseña planes completos de prevención, autenticación sin contraseñas robables y recuperación verificada.',
              'Píldora: Regla 3-2-1 offline protege tus datos ante ransomware; Passkeys FIDO2 frenan el phishing.'
            )
          ],
          quiz: [
            makeQuestion(
              '¿Qué combinación ofrece mejor defensa práctica para cuentas personales?',
              ['Contraseña larga y única guardada en gestor + autenticación multifactor (MFA) + alerta contra phishing', 'La misma contraseña corta con un símbolo especial en todas las cuentas', 'Anotar la clave en una nota pública', 'Confiar únicamente en un test web'],
              0, 0,
              [
                '¡Correcto! Combina unicidad, alta resistencia y segundo factor.',
                'Expone todas las cuentas a filtración cruzada.',
                'Rompe la confidencialidad física/digital.',
                'Los tests no protegen cuentas reales.'
              ]
            ),
            makeQuestion(
              '¿Qué significa obtener 100/100 en el laboratorio Fortaleza Digital?',
              ['Que comprendiste y aplicaste los criterios didácticos del ejercicio, no que una cuenta real sea invulnerable', 'Que nadie podrá hackear jamás ningún equipo tuyo', 'Que puedes reutilizar esa clave en tu banco', 'Que ya no necesitas actualizar el SO'],
              0, 0,
              [
                '¡Exacto! Las simulaciones validan comprensión educativa dentro de sus supuestos.',
                'No existe invulnerabilidad garantizada.',
                'Nunca reutilices claves ni uses ejemplos de clase.',
                'Las actualizaciones siguen siendo indispensables.'
              ]
            )
          ]
        }
      ]
    }
  ];

  class CurriculumManager {
    constructor() {
      this.topics = TOPICS_DATA;
      this.activeTopicId = 'historia';
      this.activeLevel = 'Novato';
      this.activeLessonIdx = 0;
      this.activeViewMode = 'lesson'; // 'lesson' | 'quiz'
      this.quizMode = 'evaluation'; // 'practice' | 'evaluation'
      this.quizTimerId = null;
      this.quizTimeLeft = 0;
      this.quizAnswers = {};
      this.quizSubmitted = false;
      this.mobileDrawerOpen = false;
    }

    getTopics() {
      return this.topics;
    }

    getTopic(topicId) {
      return this.topics.find((t) => t.id === topicId) || this.topics[0];
    }

    getModule(topicId, level) {
      const topic = this.getTopic(topicId);
      return topic.modules.find((m) => m.level === level) || topic.modules[0];
    }

    isLevelUnlocked(topicId, level) {
      const idx = LEVELS.indexOf(level);
      if (idx <= 0) return true;
      const prevLevel = LEVELS[idx - 1];
      const prevMod = this.getModule(topicId, prevLevel);
      const mp = window.TIQuest.gamification.getModuleProgress(prevMod.id);
      return Boolean(mp && mp.status === 'approved');
    }

    getTopicCompletionSummary(profile) {
      const summary = {};
      this.topics.forEach((topic) => {
        let approvedCount = 0;
        topic.modules.forEach((m) => {
          const mp = profile && profile.moduleProgress && profile.moduleProgress[m.id];
          if (mp && mp.status === 'approved') approvedCount++;
        });
        summary[topic.id] = { approvedCount, total: topic.modules.length };
      });
      return summary;
    }

    openTopic(topicId, level = null) {
      this.clearQuizTimer();
      this.activeTopicId = this.getTopic(topicId).id;
      if (level && LEVELS.includes(level) && this.isLevelUnlocked(this.activeTopicId, level)) {
        this.activeLevel = level;
      } else {
        // Abrir el primer nivel disponible o último desbloqueado
        const topic = this.getTopic(this.activeTopicId);
        let chosen = 'Novato';
        for (const m of topic.modules) {
          if (this.isLevelUnlocked(topic.id, m.level)) {
            chosen = m.level;
            const mp = window.TIQuest.gamification.getModuleProgress(m.id);
            if (mp.status !== 'approved') break;
          }
        }
        this.activeLevel = chosen;
      }
      this.activeLessonIdx = 0;
      this.activeViewMode = 'lesson';
      this.quizAnswers = {};
      this.quizSubmitted = false;
      this.render();
    }

    clearQuizTimer() {
      if (this.quizTimerId) {
        clearInterval(this.quizTimerId);
        this.quizTimerId = null;
      }
    }

    _statusLabel(status) {
      switch (status) {
        case 'approved': return { text: 'Aprobado ✓', cls: 'status-approved' };
        case 'pending_eval': return { text: 'Pendiente eval.', cls: 'status-pending_eval' };
        case 'in_progress': return { text: 'En curso', cls: 'status-in_progress' };
        case 'locked': return { text: 'Bloqueado 🔒', cls: 'status-locked' };
        default: return { text: 'Disponible', cls: 'status-available' };
      }
    }

    render() {
      const container = document.getElementById('course-workspace');
      if (!container) return;

      const gam = window.TIQuest.gamification;
      const profile = gam.getProfile();
      const topic = this.getTopic(this.activeTopicId);
      const mod = this.getModule(topic.id, this.activeLevel);
      const mp = gam.getModuleProgress(mod.id);
      const summary = this.getTopicCompletionSummary(profile);
      const frame = gam.getFrameById(topic.frameId);
      const frameUnlocked = (profile.unlockedFrames || []).includes(topic.frameId);

      // Marcar lección actual leída si estamos en vista lección
      const lesson = mod.lessons[this.activeLessonIdx] || mod.lessons[0];
      if (this.activeViewMode === 'lesson' && lesson) {
        gam.markLessonRead(mod.id, lesson.id);
      }
      const updatedMp = gam.getModuleProgress(mod.id);

      // Actualizar breadcrumb del sub-header
      const bc = document.getElementById('header-breadcrumb');
      if (bc) {
        bc.textContent = `· ${topic.shortName} / ${mod.level} / ${this.activeViewMode === 'quiz' ? 'Evaluación' : `Lección ${this.activeLessonIdx + 1}`}`;
      }

      container.innerHTML = `
        <div class="course-shell">
          <div class="course-switcher-strip">
            <span style="font-size:12.5px; font-weight:800; color:var(--text-secondary);">
              ${topic.icon} ${topic.name} · <strong>${mod.level}</strong>
            </span>
            <button type="button" id="btn-mobile-drawer" class="btn btn-cream btn-sm course-switch-btn" aria-expanded="${this.mobileDrawerOpen}">
              <span>📚 Cambiar área</span>
              <span>${this.mobileDrawerOpen ? '▲' : '▾'}</span>
            </button>
          </div>

          <!-- SELECTOR DESPLEGABLE DE ÁREAS (oculto por defecto en todas las pantallas) -->
          <aside class="course-sidebar ${this.mobileDrawerOpen ? 'open-mobile' : ''}" aria-label="Áreas temáticas del currículo">
            <div class="course-sidebar-title">CAMBIAR DE ÁREA TEMÁTICA</div>
            <div class="sidebar-topic-list">
              ${this.topics.map((t) => {
                const s = summary[t.id] || { approvedCount: 0, total: 4 };
                const isActive = t.id === topic.id;
                return `
                  <button type="button" class="sidebar-topic-btn ${isActive ? 'active' : ''}" data-course-topic="${t.id}">
                    <span class="sidebar-topic-left">
                      <span class="sidebar-topic-ico" aria-hidden="true">${t.icon}</span>
                      <span>
                        <span class="sidebar-topic-name">${t.name}</span>
                        <span class="sidebar-topic-prog">${s.approvedCount}/${s.total} niveles</span>
                      </span>
                    </span>
                    <span aria-hidden="true">${isActive ? '✓' : '›'}</span>
                  </button>
                `;
              }).join('')}
            </div>
          </aside>

          <!-- ÁREA PRINCIPAL + PANEL DE PROGRESO DERECHO -->
          <div>
            <!-- Cabecera del Tema -->
            <div class="course-topic-banner">
              <div>
                <span class="module-badge">${topic.icon} ${topic.name.toUpperCase()} · ${mod.level.toUpperCase()}</span>
                <h1 style="font-size:23px; margin-bottom:4px;">${mod.title}</h1>
                <p style="margin:0; font-size:13.5px; color:#2B3E3F;"><strong>Objetivo:</strong> ${mod.objective}</p>
              </div>
              <div style="display:flex; gap:8px; flex-wrap:wrap;">
                <button type="button" class="btn btn-secondary btn-sm" id="btn-course-tts">🔊 Escuchar lección</button>
                <button type="button" class="btn btn-cream btn-sm" id="btn-course-capsule" title="Ver cápsula animada de este tema">🎬 Cápsula del tema</button>
                <button type="button" class="btn btn-cream btn-sm" id="btn-course-export-pdf" title="Exportar este módulo completo a PDF con ilustraciones y bibliografía">📄 Exportar PDF</button>
                <button type="button" class="btn btn-encarta-green btn-sm" id="btn-course-practice-launch">🧪 Ir a práctica: ${mod.practiceTarget.label}</button>
              </div>
            </div>

            <!-- 4 Niveles Progresivos -->
            <div class="level-tabs-bar" role="tablist" aria-label="Niveles progresivos">
              ${topic.modules.map((m) => {
                const unlocked = this.isLevelUnlocked(topic.id, m.level);
                const mProg = gam.getModuleProgress(m.id);
                const effStatus = unlocked ? mProg.status : 'locked';
                const st = this._statusLabel(effStatus);
                const isActive = m.level === this.activeLevel;
                return `
                  <button
                    type="button"
                    class="level-tab-card ${isActive ? 'active' : ''} ${!unlocked ? 'locked' : ''}"
                    data-course-level="${m.level}"
                    ${!unlocked ? 'disabled aria-disabled="true" title="Aprueba el nivel anterior (lecciones + evaluación + práctica) para desbloquear"' : ''}
                  >
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                      <strong style="font-size:14px;">${m.level}</strong>
                      <span style="font-size:11px; color:var(--text-muted);">≥${m.threshold}%</span>
                    </div>
                    <span class="level-status-pill ${st.cls}">${st.text}</span>
                  </button>
                `;
              }).join('')}
            </div>

            <div class="course-main-grid">
              <!-- COLUMNA CENTRAL: LECCIONES O EVALUACIÓN -->
              <div class="lesson-moments-box">
                ${this.activeViewMode === 'lesson' ? this._renderLessonHTML(topic, mod, lesson, updatedMp) : this._renderQuizHTML(mod, updatedMp)}
              </div>

              <!-- COLUMNA DERECHA: PROGRESO DEL MÓDULO (Fig 2) -->
              <aside class="module-progress-aside" aria-label="Progreso del módulo">
                <h2 style="font-size:14px; text-transform:uppercase; letter-spacing:0.6px; margin-bottom:10px;">📊 Progreso del módulo</h2>

                <div class="checklist-item ${updatedMp.lessonsRead.length >= mod.lessons.length ? 'done' : ''}">
                  <span>📖 Lecciones leídas</span>
                  <strong>${updatedMp.lessonsRead.length}/${mod.lessons.length}</strong>
                </div>

                <div class="checklist-item ${updatedMp.quizPassed ? 'done' : ''}">
                  <span>📝 Evaluación (≥${mod.threshold}%)</span>
                  <strong>${updatedMp.quizPassed ? `Aprobada (${updatedMp.quizBestPct}%)` : `${updatedMp.quizBestPct || 0}%`}</strong>
                </div>

                <div class="checklist-item ${updatedMp.practicePassed ? 'done' : ''}">
                  <span>🛠️ Práctica vinculada</span>
                  <strong>${updatedMp.practicePassed ? 'Aprobada ✓' : 'Pendiente'}</strong>
                </div>

                <div style="margin:12px 0; padding:10px; border-radius:10px; background:var(--bg-card-alt); border:1px solid var(--border-light); font-size:12px;">
                  <strong>Condición de avance:</strong><br>
                  Leer las ${mod.lessons.length} lecciones, aprobar la evaluación con al menos <strong>${mod.threshold}%</strong> y completar la práctica vinculada.
                </div>

                <div style="display:flex; flex-direction:column; gap:8px;">
                  ${mod.lessons.map((l, i) => `
                    <button type="button" class="btn ${this.activeViewMode === 'lesson' && this.activeLessonIdx === i ? 'btn-encarta-green' : 'btn-secondary'} btn-sm btn-block" data-select-lesson="${i}">
                      ${updatedMp.lessonsRead.includes(l.id) ? '✓ ' : ''}Lección ${i + 1}: ${l.title.slice(0, 26)}${l.title.length > 26 ? '…' : ''}
                    </button>
                  `).join('')}

                  <button type="button" id="btn-open-quiz-eval" class="btn ${this.activeViewMode === 'quiz' ? 'btn-gold' : 'btn-primary'} btn-sm btn-block">
                    🎯 Ir a Evaluación / Refuerzo
                  </button>

                  ${!updatedMp.practicePassed ? `
                    <button type="button" id="btn-course-practice-aside" class="btn btn-cream btn-sm btn-block">
                      🧪 Abrir Práctica: ${mod.practiceTarget.label}
                    </button>
                  ` : ''}
                </div>

                <div class="aside-frame-compact">
                  ${gam.renderFramedAvatar(profile, 32, frame.id, profile.customAvatarDataUrl)}
                  <div style="min-width:0; flex:1;">
                    <strong style="display:block; font-size:12px; line-height:1.2;">🖼️ ${frame.name}</strong>
                    <span style="font-size:11px; color:${frameUnlocked ? 'var(--encarta-green-dark)' : 'var(--text-muted)'}; font-weight:700;">${frameUnlocked ? 'Marco desbloqueado ✓' : 'Completa el área para desbloquear 🔒'}</span>
                  </div>
                </div>
              </aside>
            </div>
          </div>
        </div>
      `;

      this._attachEvents(container, topic, mod, lesson);
    }

    _formatInlineCode(text) {
      if (!text) return '';
      return String(text).replace(/`([^`]+)`/g, '<code>$1</code>');
    }

    _renderLessonHTML(topic, mod, lesson, mp) {
      const visuals = window.TIQuest.curriculumVisuals;
      const extra = visuals ? visuals.getLessonExtra(lesson.id) : null;
      const media = visuals
        ? (visuals.getLessonMedia ? visuals.getLessonMedia(topic.id, lesson.id) : visuals.getTopicMedia?.(topic.id))
        : null;
      const biblio = visuals ? visuals.getModuleBibliography(mod.id) : [];

      return `
        <header class="lesson-clean-header">
          <div style="flex:1; min-width:220px;">
            <span class="lesson-kicker-line">Lección ${this.activeLessonIdx + 1} de ${mod.lessons.length} · Nivel ${mod.level}</span>
            <h2 style="font-size:24px; margin:3px 0 6px; line-height:1.22;">${lesson.title}</h2>
            <p class="lesson-purpose-lead">${lesson.purpose}</p>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            ${this.activeLessonIdx > 0 ? `<button type="button" class="btn btn-secondary btn-sm" id="btn-prev-lesson">← Anterior</button>` : ''}
            ${this.activeLessonIdx < mod.lessons.length - 1
              ? `<button type="button" class="btn btn-encarta-green btn-sm" id="btn-next-lesson">Siguiente lección →</button>`
              : `<button type="button" class="btn btn-gold btn-sm" id="btn-go-quiz-from-lesson">Ir a Evaluación →</button>`}
          </div>
        </header>

        ${media ? `
          <div class="lesson-showcase-grid lesson-media-clean">
            <figure class="lesson-media-panel">
              <div class="lesson-photo-wrap">
                <img src="${media.image}" alt="${media.imageAlt}" class="lesson-real-img" loading="lazy">
              </div>
              <figcaption class="lesson-photo-cap">${media.imageCaption}</figcaption>
            </figure>

            <div class="lesson-media-panel">
              <div class="lesson-anim-bar">
                <span class="lesson-anim-title-clean">${media.animTitle}</span>
                <button type="button" id="btn-toggle-lesson-anim" class="btn btn-cream btn-sm" style="padding:3px 10px; font-size:11px;">⏸️ Pausar</button>
              </div>
              <div class="lesson-anim-stage">
                <canvas id="lesson-live-anim" width="640" height="256"></canvas>
              </div>
            </div>
          </div>
        ` : ''}

        <div class="lesson-editorial-body">
          ${media ? `
            <section class="lesson-section-block lesson-analogy-clean">
              <h3>💡 En palabras simples</h3>
              <p>${media.beginnerAnalogy}</p>
            </section>
          ` : ''}

          <section class="lesson-section-block">
            <h3>📘 Fundamentos clave</h3>
            <p>${lesson.fundamentals}</p>
            ${extra && extra.extraFundamentals ? `<p class="lesson-sub-note">${this._formatInlineCode(extra.extraFundamentals)}</p>` : ''}
          </section>

          <section class="lesson-section-block lesson-example-clean">
            <h3>🧪 Ejemplo aplicado</h3>
            <p>${lesson.example}</p>
            ${extra && extra.extraExample ? `<p class="lesson-sub-note">${this._formatInlineCode(extra.extraExample)}</p>` : ''}
          </section>

          ${extra ? `
            <section class="lesson-section-block">
              <h3>🎨 ${extra.visualTitle}</h3>
              <div class="lesson-diagram-inline">
                ${extra.svg}
              </div>
              <p class="lesson-diagram-cap">${extra.caption}</p>
              ${extra.keyCards && extra.keyCards.length ? `
                <div class="lesson-key-strip">
                  ${extra.keyCards.map((kc) => `
                    <div class="lesson-key-cell">
                      <span>${kc.label}</span>
                      <strong>${kc.value}</strong>
                    </div>
                  `).join('')}
                </div>
              ` : ''}
            </section>
          ` : ''}

          <section class="lesson-section-block lesson-notes-split">
            <div class="lesson-note-col note-warn">
              <h4>⚠️ Error frecuente a evitar</h4>
              <p>${lesson.errors}</p>
            </div>
            <div class="lesson-note-col note-use">
              <h4>🚀 Para qué sirve hoy</h4>
              <p>${lesson.application}</p>
            </div>
          </section>

          <blockquote class="lesson-key-takeaway">
            <strong>Idea clave:</strong> ${lesson.pill}
          </blockquote>
        </div>

        ${biblio.length ? `
          <aside class="lesson-biblio-subtle" aria-label="Fuentes y bibliografía del módulo">
            <div class="lesson-biblio-head">
              <span>📚 Fuentes y bibliografía de consulta</span>
              <span style="font-size:11px; color:var(--text-muted);">${mod.level}</span>
            </div>
            <ul class="lesson-biblio-list">
              ${biblio.map((b) => `
                <li><strong>${b.author}</strong> — <em>${b.title}</em>. <span>${b.detail}</span></li>
              `).join('')}
            </ul>
          </aside>
        ` : ''}
      `;
    }

    exportModuleToPDF(topic, mod) {
      const sheet = document.getElementById('print-export-sheet');
      if (!sheet) {
        window.print();
        return;
      }

      const visuals = window.TIQuest.curriculumVisuals;
      const biblio = visuals ? visuals.getModuleBibliography(mod.id) : [];
      const todayStr = new Date().toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' });

      sheet.innerHTML = `
        <div class="pdf-doc">
          <header class="pdf-header">
            <div>
              <span class="pdf-brand-pill">TI QUEST · GUÍA DE ESTUDIO</span>
              <h1 class="pdf-title">${topic.icon} ${topic.name} — Nivel ${mod.level}</h1>
              <h2 class="pdf-subtitle">${mod.title}</h2>
              <p class="pdf-objective"><strong>Objetivo de aprendizaje:</strong> ${mod.objective}</p>
            </div>
            <div class="pdf-meta-box">
              <div><strong>Criterio:</strong> ≥${mod.threshold}%</div>
              <div><strong>Práctica:</strong> ${mod.practiceTarget.label}</div>
              <div><strong>Fecha:</strong> ${todayStr}</div>
            </div>
          </header>

          ${mod.lessons.map((l, idx) => {
            const extra = visuals ? visuals.getLessonExtra(l.id) : null;
            return `
              <article class="pdf-lesson">
                <div class="pdf-lesson-kicker">LECCIÓN ${idx + 1} DE ${mod.lessons.length}</div>
                <h3 class="pdf-lesson-title">${l.title}</h3>

                <div class="pdf-moment pdf-moment-purpose">
                  <strong>1. Propósito de aprendizaje:</strong> ${l.purpose}
                </div>

                ${extra ? `
                  <div class="pdf-visual-box">
                    <div class="pdf-visual-label">Esquema ilustrativo · ${extra.visualTitle}</div>
                    <div class="pdf-visual-svg">${extra.svg}</div>
                    <div class="pdf-visual-caption">${extra.caption}</div>
                    ${extra.keyCards && extra.keyCards.length ? `
                      <div class="pdf-key-grid">
                        ${extra.keyCards.map((kc) => `
                          <div class="pdf-key-cell">
                            <span>${kc.label}</span>
                            <strong>${kc.value}</strong>
                          </div>
                        `).join('')}
                      </div>
                    ` : ''}
                  </div>
                ` : ''}

                <div class="pdf-moment">
                  <strong>2. Fundamentos claros:</strong> ${l.fundamentals}
                  ${extra && extra.extraFundamentals ? `<p class="pdf-extra-p">${this._formatInlineCode(extra.extraFundamentals)}</p>` : ''}
                </div>

                <div class="pdf-moment pdf-moment-example">
                  <strong>3. Ejemplo explicado:</strong> ${l.example}
                  ${extra && extra.extraExample ? `<p class="pdf-extra-p">${this._formatInlineCode(extra.extraExample)}</p>` : ''}
                </div>

                <div class="pdf-moment pdf-moment-errors">
                  <strong>4. Errores frecuentes:</strong> ${l.errors}
                </div>

                <div class="pdf-moment">
                  <strong>5. Aplicación y síntesis:</strong> ${l.application}
                </div>

                <div class="pdf-pill">
                  <strong>💊 Píldora de repaso:</strong> ${l.pill}
                </div>
              </article>
            `;
          }).join('')}

          ${biblio.length ? `
            <footer class="pdf-biblio">
              <h4>Fuentes y bibliografía recomendada</h4>
              <ul>
                ${biblio.map((b) => `<li><strong>${b.author}</strong>. <em>${b.title}</em>. ${b.detail}</li>`).join('')}
              </ul>
              <p class="pdf-footer-note">Material educativo generado desde TI Quest · Enciclopedia Interactiva de Tecnología.</p>
            </footer>
          ` : ''}
        </div>
      `;

      const prevTitle = document.title;
      const safeName = `TIQuest-${topic.shortName}-${mod.level}`.replace(/\s+/g, '_');
      document.title = safeName;
      document.body.classList.add('is-printing-module');
      sheet.setAttribute('aria-hidden', 'false');

      const cleanup = () => {
        document.body.classList.remove('is-printing-module');
        sheet.setAttribute('aria-hidden', 'true');
        document.title = prevTitle;
        window.removeEventListener('afterprint', cleanup);
      };

      window.addEventListener('afterprint', cleanup);
      setTimeout(() => {
        window.print();
        // Respaldo por si el navegador no dispara afterprint tras cancelar
        setTimeout(cleanup, 1200);
      }, 60);
    }

    _renderQuizHTML(mod, mp) {
      const isEval = this.quizMode === 'evaluation';
      return `
        <div>
          <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
            <div>
              <h2 style="font-size:20px; margin:0;">${isEval ? '📝 Evaluación Obligatoria' : '🌱 Práctica de Refuerzo (Sin reloj)'}</h2>
              <p style="margin:2px 0 0 0; font-size:13px;">
                ${isEval
                  ? `Criterio de aprobación: <strong>≥${mod.threshold}%</strong> · Tiempo límite: <strong>${mod.timeLimitSec}s</strong>. Si se agota el tiempo, este intento puntúa 0 sin borrar logros previos.`
                  : 'Experimenta sin límite de tiempo y revisa el diagnóstico de cada respuesta.'}
              </p>
            </div>
            <div style="display:flex; gap:6px; align-items:center;">
              <button type="button" class="btn btn-sm ${!isEval ? 'btn-encarta-green' : 'btn-secondary'}" id="btn-mode-practice">Refuerzo</button>
              <button type="button" class="btn btn-sm ${isEval ? 'btn-gold' : 'btn-secondary'}" id="btn-mode-eval">Evaluación (${mod.timeLimitSec}s)</button>
              ${isEval && !this.quizSubmitted ? `<span id="course-quiz-timer" class="game-score">⏱️ ${this.quizTimeLeft}s</span>` : ''}
            </div>
          </div>

          <div id="course-quiz-questions" style="display:flex; flex-direction:column; gap:16px;">
            ${mod.quiz.map((q, qIdx) => {
              const chosen = this.quizAnswers[qIdx];
              const diag = (this.quizSubmitted && chosen !== undefined) ? q.diagnostics[chosen] : '';
              const isCorrect = this.quizSubmitted && chosen === q.correctIndex;
              return `
                <div style="background:var(--bg-card-alt); border:1.5px solid var(--border-color); border-radius:14px; padding:16px;">
                  <p style="font-weight:800; color:var(--text-primary); margin-bottom:10px;">${qIdx + 1}. ${q.prompt}</p>
                  <div class="game-options-grid">
                    ${q.options.map((opt, oIdx) => {
                      let cls = 'game-option';
                      if (this.quizSubmitted) {
                        if (oIdx === q.correctIndex) cls += ' correct';
                        else if (chosen === oIdx) cls += ' wrong';
                      } else if (chosen === oIdx) {
                        cls += ' active';
                      }
                      const selectedStyle = (!this.quizSubmitted && chosen === oIdx) ? 'border-color: var(--encarta-green); background: var(--encarta-green-soft);' : '';
                      return `
                        <button type="button" class="${cls}" style="${selectedStyle}" data-qidx="${qIdx}" data-oidx="${oIdx}" ${this.quizSubmitted ? 'disabled' : ''}>
                          <span>${String.fromCharCode(65 + oIdx)}.</span>
                          <span>${opt}</span>
                        </button>
                      `;
                    }).join('')}
                  </div>
                  ${this.quizSubmitted ? `
                    <div style="margin-top:10px; padding:10px 12px; border-radius:10px; font-size:13px; background:${isCorrect ? '#EBFBEE' : '#FFF0F0'}; border:1px solid ${isCorrect ? '#8CE99A' : '#FCA5A5'};">
                      <strong>${isCorrect ? '✓ Diagnóstico:' : '✕ Diagnóstico del error:'}</strong> ${diag || 'Revisa el ejemplo correspondiente.'}
                      ${!isCorrect ? `<div style="margin-top:6px;"><button type="button" class="btn btn-cream btn-sm" data-back-to-lesson="${q.lessonRef || 0}">↩ Volver al ejemplo de la Lección ${(q.lessonRef || 0) + 1}</button></div>` : ''}
                    </div>
                  ` : ''}
                </div>
              `;
            }).join('')}
          </div>

          <div id="course-quiz-actions" style="margin-top:18px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px;">
            <button type="button" class="btn btn-secondary" id="btn-back-lessons">← Volver a lecciones</button>
            ${!this.quizSubmitted
              ? `<button type="button" class="btn btn-encarta-green btn-lg" id="btn-submit-course-quiz">Comprobar respuestas ✓</button>`
              : `<button type="button" class="btn btn-gold" id="btn-retry-course-quiz">🔄 Reintentar ${isEval ? 'evaluación' : 'refuerzo'}</button>`}
          </div>
        </div>
      `;
    }

    _startQuizTimer(mod) {
      this.clearQuizTimer();
      if (this.quizMode !== 'evaluation' || this.quizSubmitted) return;
      this.quizTimeLeft = mod.timeLimitSec || 90;
      this.quizTimerId = setInterval(() => {
        this.quizTimeLeft--;
        const el = document.getElementById('course-quiz-timer');
        if (el) el.textContent = `⏱️ ${this.quizTimeLeft}s`;
        if (this.quizTimeLeft <= 0) {
          this.clearQuizTimer();
          this._submitQuiz(mod, true);
        }
      }, 1000);
    }

    _submitQuiz(mod, timedOut = false) {
      this.clearQuizTimer();
      this.quizSubmitted = true;

      let correctCount = 0;
      mod.quiz.forEach((q, idx) => {
        if (this.quizAnswers[idx] === q.correctIndex) correctCount++;
      });

      const pct = timedOut ? 0 : Math.round((correctCount / mod.quiz.length) * 100);
      const passed = !timedOut && pct >= mod.threshold;

      window.TIQuest.gamification.recordModuleQuizAttempt(mod.id, {
        pct,
        passed,
        timedOut,
        isPractice: this.quizMode === 'practice',
        threshold: mod.threshold
      });

      if (window.TIQuest.audio?.playEffect) {
        window.TIQuest.audio.playEffect(passed ? 'correct' : 'wrong');
      }

      this.render();

      const actions = document.getElementById('course-quiz-actions');
      if (actions) {
        const banner = document.createElement('div');
        banner.setAttribute('role', 'status');
        banner.style.cssText = `width:100%; padding:14px 16px; border-radius:12px; margin-bottom:10px; font-weight:700; background:${passed ? '#EBFBEE' : '#FFF0F0'}; border:2px solid ${passed ? '#2F9E44' : '#D93838'};`;
        banner.innerHTML = timedOut
          ? '⏱️ <strong>Tiempo agotado:</strong> este intento evaluativo obtiene 0% y no elimina tus logros previos. Puedes volver a intentarlo.'
          : passed
            ? `🎉 <strong>¡${this.quizMode === 'practice' ? 'Refuerzo completado' : 'Evaluación aprobada'} (${pct}%)!</strong> ${this.quizMode === 'evaluation' ? 'Asegúrate de completar también la práctica vinculada para desbloquear el siguiente nivel.' : 'Ahora prueba el modo Evaluación cronometrada para registrar tu aprobación.'}`
            : `📘 <strong>Resultado: ${pct}%</strong> (necesitas ≥${mod.threshold}%). Revisa el diagnóstico de cada error y vuelve al ejemplo correspondiente.`;
        actions.parentNode.insertBefore(banner, actions);
      }
    }

    _launchPractice(mod) {
      this.clearQuizTimer();
      const target = mod.practiceTarget;
      // Contexto activo para que al aprobar el taller/minijuego se vincule al módulo
      window.TIQuest._pendingModulePractice = mod.id;

      if (target.type === 'lab' && window.TIQuest.labs) {
        window.TIQuest.labs.openLab(target.id, mod.level, mod.id);
        window.TIQuest.nav.navigateTo('section-labs');
      } else if (target.type === 'minigame' && window.TIQuest.minigames) {
        window.TIQuest.minigames.startGame(target.id, mod.level);
      } else if (target.type === 'quest' && window.TIQuest.quests) {
        window.TIQuest.quests.startQuest(target.id);
      } else if (target.type === 'section') {
        window.TIQuest.nav.navigateTo(target.id);
        window.TIQuest.gamification.markModulePracticePassed(mod.id, 100);
      }
    }

    _attachEvents(container, topic, mod, lesson) {
      const mobileBtn = container.querySelector('#btn-mobile-drawer');
      if (mobileBtn) {
        mobileBtn.addEventListener('click', () => {
          this.mobileDrawerOpen = !this.mobileDrawerOpen;
          this.render();
        });
      }

      container.querySelectorAll('[data-course-topic]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.mobileDrawerOpen = false;
          this.openTopic(btn.getAttribute('data-course-topic'));
        });
      });

      container.querySelectorAll('[data-course-level]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const lvl = btn.getAttribute('data-course-level');
          if (!this.isLevelUnlocked(topic.id, lvl)) return;
          this.clearQuizTimer();
          this.activeLevel = lvl;
          this.activeLessonIdx = 0;
          this.activeViewMode = 'lesson';
          this.quizAnswers = {};
          this.quizSubmitted = false;
          this.render();
        });
      });

      container.querySelectorAll('[data-select-lesson]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.clearQuizTimer();
          this.activeLessonIdx = parseInt(btn.getAttribute('data-select-lesson'), 10) || 0;
          this.activeViewMode = 'lesson';
          this.render();
        });
      });

      container.querySelector('#btn-course-capsule')?.addEventListener('click', () => {
        this.clearQuizTimer();
        window.TIQuest.nav?.navigateTo('section-capsules', { topic: topic.id, autoplay: false });
      });

      const ttsBtn = container.querySelector('#btn-course-tts');
      if (this._ttsStateHandler) {
        window.removeEventListener('tiquest:tts-state', this._ttsStateHandler);
        this._ttsStateHandler = null;
      }
      if (ttsBtn && lesson) {
        const syncTtsBtn = () => {
          if (!document.body.contains(ttsBtn)) return;
          const speaking = window.TIQuest.tts?.isSpeaking?.();
          ttsBtn.innerHTML = speaking ? '⏹️ Detener lectura' : '🔊 Escuchar lección';
        };
        syncTtsBtn();
        this._ttsStateHandler = syncTtsBtn;
        window.addEventListener('tiquest:tts-state', syncTtsBtn);

        ttsBtn.addEventListener('click', () => {
          const tts = window.TIQuest.tts;
          if (!tts) return;
          if (tts.isSpeaking()) {
            tts.stop();
            syncTtsBtn();
            return;
          }
          const extra = window.TIQuest.curriculumVisuals?.getLessonExtra(lesson.id);
          const pillClean = String(lesson.pill || '').replace(/^Píldora:\s*/i, '');
          const script = [
            `Lección ${this.activeLessonIdx + 1}: ${lesson.title}.`,
            `Propósito de aprendizaje: ${lesson.purpose}`,
            `Fundamentos claros: ${lesson.fundamentals} ${extra?.extraFundamentals || ''}`,
            `Por ejemplo: ${lesson.example} ${extra?.extraExample || ''}`,
            `Ten en cuenta este error frecuente: ${lesson.errors}`,
            `Para aplicarlo en práctica: ${lesson.application}`,
            `Y recuerda esta idea clave: ${pillClean}`
          ].join(' ');
          tts.speak(script);
          syncTtsBtn();
        });
      }

      const pdfBtn = container.querySelector('#btn-course-export-pdf');
      if (pdfBtn) {
        pdfBtn.addEventListener('click', () => this.exportModuleToPDF(topic, mod));
      }

      const animCanvas = container.querySelector('#lesson-live-anim');
      const visuals = window.TIQuest.curriculumVisuals;
      if (animCanvas && visuals?.mountLessonAnimation) {
        const animCtrl = visuals.mountLessonAnimation(animCanvas, topic.id);
        const toggleAnimBtn = container.querySelector('#btn-toggle-lesson-anim');
        if (toggleAnimBtn && animCtrl) {
          toggleAnimBtn.addEventListener('click', () => {
            const nowPaused = animCtrl.toggle();
            toggleAnimBtn.textContent = nowPaused ? '▶️ Reanudar' : '⏸️ Pausar';
          });
        }
      } else {
        visuals?.stopLessonAnimation?.();
      }

      const prevBtn = container.querySelector('#btn-prev-lesson');
      if (prevBtn) {
        prevBtn.addEventListener('click', () => {
          this.activeLessonIdx = Math.max(0, this.activeLessonIdx - 1);
          this.render();
        });
      }

      const nextBtn = container.querySelector('#btn-next-lesson');
      if (nextBtn) {
        nextBtn.addEventListener('click', () => {
          this.activeLessonIdx = Math.min(mod.lessons.length - 1, this.activeLessonIdx + 1);
          this.render();
        });
      }

      const openQuiz = () => {
        this.activeViewMode = 'quiz';
        this.quizSubmitted = false;
        this.quizAnswers = {};
        this.quizTimeLeft = mod.timeLimitSec || 90;
        this.render();
        if (this.quizMode === 'evaluation') this._startQuizTimer(mod);
      };

      const btnOpenQuiz = container.querySelector('#btn-open-quiz-eval');
      if (btnOpenQuiz) btnOpenQuiz.addEventListener('click', openQuiz);
      const btnGoQuiz = container.querySelector('#btn-go-quiz-from-lesson');
      if (btnGoQuiz) btnGoQuiz.addEventListener('click', openQuiz);

      const btnBackLessons = container.querySelector('#btn-back-lessons');
      if (btnBackLessons) {
        btnBackLessons.addEventListener('click', () => {
          this.clearQuizTimer();
          this.activeViewMode = 'lesson';
          this.render();
        });
      }

      const btnModePractice = container.querySelector('#btn-mode-practice');
      if (btnModePractice) {
        btnModePractice.addEventListener('click', () => {
          this.clearQuizTimer();
          this.quizMode = 'practice';
          this.quizSubmitted = false;
          this.quizAnswers = {};
          this.render();
        });
      }

      const btnModeEval = container.querySelector('#btn-mode-eval');
      if (btnModeEval) {
        btnModeEval.addEventListener('click', () => {
          this.quizMode = 'evaluation';
          this.quizSubmitted = false;
          this.quizAnswers = {};
          this.render();
          this._startQuizTimer(mod);
        });
      }

      container.querySelectorAll('[data-qidx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const qIdx = parseInt(btn.getAttribute('data-qidx'), 10);
          const oIdx = parseInt(btn.getAttribute('data-oidx'), 10);
          this.quizAnswers[qIdx] = oIdx;
          this.render();
        });
      });

      const submitBtn = container.querySelector('#btn-submit-course-quiz');
      if (submitBtn) {
        submitBtn.addEventListener('click', () => {
          if (Object.keys(this.quizAnswers).length < mod.quiz.length) {
            alert('Responde todas las preguntas antes de comprobar.');
            return;
          }
          this._submitQuiz(mod, false);
        });
      }

      const retryBtn = container.querySelector('#btn-retry-course-quiz');
      if (retryBtn) {
        retryBtn.addEventListener('click', () => {
          this.quizSubmitted = false;
          this.quizAnswers = {};
          this.render();
          if (this.quizMode === 'evaluation') this._startQuizTimer(mod);
        });
      }

      container.querySelectorAll('[data-back-to-lesson]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.clearQuizTimer();
          this.activeLessonIdx = parseInt(btn.getAttribute('data-back-to-lesson'), 10) || 0;
          this.activeViewMode = 'lesson';
          this.render();
        });
      });

      const launch1 = container.querySelector('#btn-course-practice-launch');
      if (launch1) launch1.addEventListener('click', () => this._launchPractice(mod));
      const launch2 = container.querySelector('#btn-course-practice-aside');
      if (launch2) launch2.addEventListener('click', () => this._launchPractice(mod));
    }
  }

  window.TIQuest.CurriculumManager = CurriculumManager;
  window.TIQuest.curriculum = new CurriculumManager();
})();
