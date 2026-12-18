/* Inspección de hardware, anotaciones y realidad aumentada de TIQuest. */
(function () {
  'use strict';

  window.TIQuest = window.TIQuest || {};

  class ARModule {
    constructor() {
      this.initialized = false;
      this.activeModel = 'model1';
      this.pendingModelKey = null;
      this.qrPanelOpen = false;
      this.localModels = new Map();
      this.modelsData = {
        model1: {
          id: 'model-1',
          tabLabel: '1. Placa Base ATX',
          icon: '🟩',
          name: 'Placa Base Equipada (Motherboard ATX)',
          subtitle: 'Arquitectura interna de un computador, sockets, ranuras de expansión y buses',
          file: 'placa-atx',
          shortName: 'la placa base',
          cameraOrbit: '24deg 43deg 83%',
          hotspots: [
            {
              id: 'model-1-hotspot-1',
              slot: 'hotspot-1',
              num: 1,
              title: 'CPU y Disipador Térmico',
              position: '-0.040 0.031 -0.037',
              orbit: '22deg 39deg 0.19m',
              normal: '0 1 0',
              info: 'El procesador es el cerebro del computador. El disipador evacúa el calor generado mediante aletas de aluminio y ventilador. Precaución: Nunca enciendas un PC sin disipador o el CPU puede dañarse en segundos.',
              precaution: '¡Peligro térmico! Nunca retires el disipador con el equipo energizado.'
            },
            {
              id: 'model-1-hotspot-2',
              slot: 'hotspot-2',
              num: 2,
              title: 'Módulos de Memoria RAM DDR',
              position: '0.053 0.033 -0.047',
              orbit: '48deg 64deg 0.19m',
              normal: '0 1 0',
              info: 'La memoria RAM almacena datos e instrucciones temporales de alta velocidad para el procesador. Precaución: Toca una superficie metálica antes de manipular RAM para descargar estática (ESD).',
              precaution: 'Descarga estática previa requerida. Manipula los módulos únicamente por los bordes.'
            },
            {
              id: 'model-1-hotspot-3',
              slot: 'hotspot-3',
              num: 3,
              title: 'Ranura PCIe x16 (GPU)',
              position: '-0.049 0.009 0.027',
              orbit: '17deg 35deg 0.20m',
              normal: '0 1 0',
              info: 'Aquí se instala la tarjeta gráfica de alto rendimiento (GPU) o tarjetas de expansión de máxima velocidad. Precaución: Desbloquea siempre la pestaña de retención plástica antes de extraer la tarjeta.',
              precaution: 'Desbloquea la pestaña de retención plástica trasera antes de halar la tarjeta.'
            },
            {
              id: 'model-1-hotspot-4',
              slot: 'hotspot-4',
              num: 4,
              title: 'Batería CMOS (CR2032)',
              position: '0.111 0.011 0.073',
              orbit: '32deg 32deg 0.11m',
              normal: '0 1 0',
              info: 'Mantiene la hora del sistema y la configuración volátil del chip BIOS/UEFI cuando el PC está desenchufado. Si el PC pierde la hora al apagarse, esta pila necesita reemplazo. Tipo: CR2032 de 3V.',
              precaution: 'Usa una herramienta de plástico no conductora para extraer la pila sin rayar la placa.'
            },
            {
              id: 'model-1-hotspot-5',
              slot: 'hotspot-5',
              num: 5,
              title: 'Panel de Puertos Traseros I/O',
              position: '-0.059 0.016 -0.123',
              orbit: '165deg 77deg 0.21m',
              normal: '0 0 -1',
              info: 'Agrupa conectores para periféricos externos: puertos USB 3.0/Type-C, Audio multicanal Jack 3.5mm, Ethernet Gigabit RJ45 y salidas de video HDMI/DisplayPort. Precaución: No fuerces los conectores, cada uno tiene una orientación específica.',
              precaution: 'No fuerces conectores al revés; verifica guías y pestañas de alineación.'
            }
          ]
        },
        model2: {
          id: 'model-2',
          tabLabel: '2. Router WiFi',
          icon: '📡',
          name: 'Router Inalámbrico Empresarial',
          subtitle: 'Dispositivo de borde de red, conmutación LAN, routing WAN y radiofrecuencia WiFi',
          file: 'router',
          shortName: 'el router',
          cameraOrbit: '32deg 67deg 87%',
          hotspots: [
            {
              id: 'model-2-hotspot-1',
              slot: 'hotspot-1',
              num: 1,
              title: 'Antenas MIMO Omnidireccionales',
              position: '-0.101 0.125 -0.068',
              orbit: '26deg 66deg 0.26m',
              normal: '0 1 0',
              info: 'Las antenas emiten señal WiFi en bandas de 2.4 GHz (mayor alcance y penetración de muros) y 5 GHz (mayor velocidad y menor latencia). Orientar verticalmente para mejor cobertura toroidal.',
              precaution: 'Evita colocar el router cerca de hornos microondas o teléfonos inalámbricos de 2.4 GHz.'
            },
            {
              id: 'model-2-hotspot-2',
              slot: 'hotspot-2',
              num: 2,
              title: 'Puerto WAN (Enlace a Internet)',
              position: '-0.049 0.016 -0.073',
              orbit: '170deg 81deg 0.13m',
              normal: '0 0 -1',
              info: 'Conecta al módem del proveedor de internet (ISP) o terminación de fibra óptica (ONT). Es la puerta de entrada a la red WAN. Se distingue por su color amarillo para evitar confusiones.',
              precaution: 'Nunca conectes un cable de la red interna (LAN) al puerto WAN salvo configuraciones especiales.'
            },
            {
              id: 'model-2-hotspot-3',
              slot: 'hotspot-3',
              num: 3,
              title: 'Puertos LAN Gigabit Ethernet',
              position: '0.017 0.016 -0.073',
              orbit: '196deg 80deg 0.19m',
              normal: '0 0 -1',
              info: '4 puertos Gigabit Ethernet (1000 Mbps) para conexión cableada de alta estabilidad. Mucho más fiable y seguro que WiFi para computadores de escritorio, consolas y servidores de red local.',
              precaution: 'Usa cable UTP Cat5e o Cat6 con conectores RJ45 sin patillas de traba rotas.'
            },
            {
              id: 'model-2-hotspot-4',
              slot: 'hotspot-4',
              num: 4,
              title: 'Panel Frontal de LEDs de Estado',
              position: '0 0.019 0.071',
              orbit: '3deg 77deg 0.20m',
              normal: '0 0 1',
              info: 'Indican visualmente el estado del equipo: Encendido (verde fijo), Actividad WAN/Internet (parpadeo verde), Radio WiFi activo (azul) y Tráfico LAN (ámbar). Son esenciales para diagnóstico rápido de conectividad.',
              precaution: 'Un LED de internet en rojo o apagado indica corte en el enlace del proveedor (ISP).'
            }
          ]
        },
        model3: {
          id: 'model-3',
          tabLabel: '3. Servidor Rack 2U',
          icon: '🖧',
          name: 'Gabinete de Servidor Rack 2U',
          subtitle: 'Unidad de cómputo para centro de datos con alta disponibilidad y mantenimiento en caliente',
          file: 'servidor-2u',
          shortName: 'el servidor',
          cameraOrbit: '29deg 53deg 85%',
          hotspots: [
            {
              id: 'model-3-hotspot-1',
              slot: 'hotspot-1',
              num: 1,
              title: 'Bahías de Discos Hot-Swap',
              position: '-0.069 0.042 0.260',
              orbit: '12deg 76deg 0.39m',
              normal: '0 0 1',
              info: 'Bahías de intercambio en caliente (Hot-Swap) que permiten extraer y sustituir discos rígidos o SSDs dañados sin apagar el servidor. Operan con arreglos RAID para tolerancia total a fallos de almacenamiento.',
              precaution: 'Espera a que el LED de actividad se detenga antes de liberar la palanca de extracción.'
            },
            {
              id: 'model-3-hotspot-2',
              slot: 'hotspot-2',
              num: 2,
              title: 'LEDs de Diagnóstico y Telemetría',
              position: '0.182 0.048 0.257',
              orbit: '13deg 78deg 0.22m',
              normal: '0 0 1',
              info: 'Verde: operación nominal normal. Ámbar: advertencia térmica o disco degradado. Azul: botón identificador UID para localizar el equipo en racks repletos de servidores.',
              precaution: 'El LED de salud en ámbar requiere inspección inmediata en la consola iDRAC/iLO.'
            },
            {
              id: 'model-3-hotspot-3',
              slot: 'hotspot-3',
              num: 3,
              title: 'Fuentes de Alimentación Redundantes (PSU)',
              position: '-0.111 0.030 -0.259',
              orbit: '169deg 78deg 0.36m',
              normal: '0 0 -1',
              info: 'Dos fuentes de alimentación idénticas conectadas a circuitos eléctricos independientes (UPS A y UPS B). Si una falla o se desconecta, la otra absorbe la carga instantáneamente sin interrupción (disponibilidad 24/7).',
              precaution: 'Verifica que la palanca verde de seguridad esté trabada antes de conectar la energía.'
            },
            {
              id: 'model-3-hotspot-4',
              slot: 'hotspot-4',
              num: 4,
              title: 'Sistema de Ventilación de Alto Flujo',
              position: '-0.008 0.040 0.073',
              orbit: '18deg 62deg 0.37m',
              normal: '0 1 0',
              info: 'Batería de ventiladores internos de alta presión estática que impulsan aire frío desde el pasillo frontal (cold aisle) y lo expulsan a alta temperatura por la parte posterior (hot aisle).',
              precaution: 'Mantén despejadas las rejillas delanteras y traseras para evitar sobrecalentamiento crítico.'
            }
          ]
        },
        model4: {
          id: 'model-4',
          tabLabel: '4. Procesador CPU',
          icon: '🧠',
          name: 'Procesador Multinúcleo (CPU LGA)',
          subtitle: 'Unidad central de procesamiento con difusor térmico IHS niquelado, sustrato multicapa y matriz LGA',
          file: 'cpu-procesador',
          shortName: 'el procesador CPU',
          cameraOrbit: '28deg 48deg 82%',
          hotspots: [
            {
              id: 'model-4-hotspot-1',
              slot: 'hotspot-1',
              num: 1,
              title: 'Difusor Térmico Integrado (IHS)',
              position: '0.000 0.012 0.000',
              orbit: '18deg 42deg 0.13m',
              normal: '0 1 0',
              info: 'Cubierta de cobre recubierta en níquel que protege el chip de silicio interno (die) y distribuye uniformemente el calor hacia la pasta térmica y el disipador.',
              precaution: 'Limpia siempre el IHS con alcohol isopropílico (>90%) y aplica pasta térmica antes de montar el cooler.'
            },
            {
              id: 'model-4-hotspot-2',
              slot: 'hotspot-2',
              num: 2,
              title: 'Triángulo Dorado de Alineación (Pin 1)',
              position: '-0.031 0.006 0.031',
              orbit: '-35deg 52deg 0.12m',
              normal: '0 1 0',
              info: 'Indicador físico obligatorio en una esquina del sustrato para alinear exactamente el procesador con la marca correspondiente del zócalo de la placa base (Zero Insertion Force).',
              precaution: 'Jamás presiones la palanca de retención si el triángulo dorado no coincide con la esquina guía del socket.'
            },
            {
              id: 'model-4-hotspot-3',
              slot: 'hotspot-3',
              num: 3,
              title: 'Sustrato PCB Multicapa y Capacitores SMD',
              position: '0.031 0.006 0.000',
              orbit: '72deg 56deg 0.12m',
              normal: '0 1 0',
              info: 'Placa de fibra de alta densidad que interconecta las pistas nanométricas del silicio con los más de 1,700 contactos inferiores, filtrando micro-fluctuaciones de voltaje.',
              precaution: 'Sujeta el procesador únicamente por los cantos laterales sin golpear los microcomponentes superficiales.'
            },
            {
              id: 'model-4-hotspot-4',
              slot: 'hotspot-4',
              num: 4,
              title: 'Matriz Inferior de Contactos Dorados (LGA)',
              position: '0.000 0.002 0.028',
              orbit: '8deg 112deg 0.13m',
              normal: '0 -1 0',
              info: 'En empaquetados LGA (Land Grid Array), el procesador posee almohadillas planas bañadas en oro que hacen contacto con pines elásticos alojados en la placa base.',
              precaution: 'No toques los contactos dorados con los dedos: la grasa natural de la piel aumenta la resistencia eléctrica.'
            }
          ]
        },
        model5: {
          id: 'model-5',
          tabLabel: '5. Memoria RAM DDR5',
          icon: '⚡',
          name: 'Módulo de Memoria RAM DDR5',
          subtitle: 'Memoria principal volátil de acceso aleatorio con regulación PMIC integrada y disipador de aluminio',
          file: 'memoria-ram-ddr5',
          shortName: 'la memoria RAM DDR5',
          cameraOrbit: '20deg 68deg 86%',
          hotspots: [
            {
              id: 'model-5-hotspot-1',
              slot: 'hotspot-1',
              num: 1,
              title: 'Peine de 288 Pines y Muesca Asimétrica DDR5',
              position: '-0.005 0.006 0.002',
              orbit: '6deg 80deg 0.14m',
              normal: '0 0 1',
              info: 'Sus 288 contactos dorados transmiten dos subcanales independientes de 32 bits por módulo. La muesca desplazada impide insertar físicamente DDR5 en ranuras DDR4 o al revés.',
              precaution: 'Alinea la muesca central antes de empujar verticalmente hasta escuchar el clic de los seguros laterales.'
            },
            {
              id: 'model-5-hotspot-2',
              slot: 'hotspot-2',
              num: 2,
              title: 'Circuito PMIC (Regulador de Energía en Módulo)',
              position: '0.000 0.017 0.003',
              orbit: '0deg 75deg 0.12m',
              normal: '0 0 1',
              info: 'A diferencia de DDR4, la arquitectura DDR5 incorpora un chip PMIC propio que regula directamente los 1.1V de operación con menor ruido eléctrico y mayor estabilidad.',
              precaution: 'Activa perfiles XMP / EXPO en BIOS/UEFI únicamente dentro de voltajes certificados por el fabricante.'
            },
            {
              id: 'model-5-hotspot-3',
              slot: 'hotspot-3',
              num: 3,
              title: 'Chips DRAM Síncronos con On-Die ECC',
              position: '0.037 0.018 0.003',
              orbit: '24deg 75deg 0.13m',
              normal: '0 0 1',
              info: 'Almacenan datos e instrucciones de programas en ejecución con latencia de nanosegundos. Pierden su contenido al apagar el equipo (memoria volátil).',
              precaution: 'Instala pares idénticos en las ranuras A2 y B2 de la placa base para aprovechar el ancho de banda Dual-Channel.'
            },
            {
              id: 'model-5-hotspot-4',
              slot: 'hotspot-4',
              num: 4,
              title: 'Disipador Anodizado y Difusor Superior',
              position: '-0.030 0.041 0.000',
              orbit: '-20deg 56deg 0.15m',
              normal: '0 1 0',
              info: 'Las láminas laterales de aluminio evacúan el calor de los chips DRAM y del PMIC cuando operan a frecuencias altas (5600–6400 MT/s).',
              precaution: 'Verifica la altura total del módulo RAM si utilizas un disipador de CPU por aire de doble torre.'
            }
          ]
        },
        model6: {
          id: 'model-6',
          tabLabel: '6. Tarjeta Gráfica GPU',
          icon: '🎮',
          name: 'Tarjeta Gráfica Dedicada (GPU Triple-Fan)',
          subtitle: 'Aceleradora paralela PCIe x16 para gráficos 3D, cómputo matricial, IA y codificación de video',
          file: 'tarjeta-grafica-gpu',
          shortName: 'la tarjeta gráfica GPU',
          cameraOrbit: '28deg 52deg 85%',
          hotspots: [
            {
              id: 'model-6-hotspot-1',
              slot: 'hotspot-1',
              num: 1,
              title: 'Triple Ventilador Axial y Heatpipes de Cobre',
              position: '0.000 0.042 0.000',
              orbit: '15deg 45deg 0.28m',
              normal: '0 1 0',
              info: 'Tres ventiladores impulsan aire a través de un radiador de aluminio atravesado por tubos de calor (heatpipes) de cobre en contacto directo con el chip GPU y los módulos VRAM GDDR6.',
              precaution: 'Asegura buen flujo de aire en el gabinete y evita obstruir los ventiladores con cables sueltos.'
            },
            {
              id: 'model-6-hotspot-2',
              slot: 'hotspot-2',
              num: 2,
              title: 'Conector de Bus PCIe x16',
              position: '-0.046 0.009 0.060',
              orbit: '-12deg 74deg 0.24m',
              normal: '0 0 1',
              info: 'Interfaz de 16 carriles de alta velocidad que comunica directamente la tarjeta gráfica con el procesador (hasta ~64 GB/s bidireccionales en PCIe 4.0/5.0) y suministra hasta 75W iniciales.',
              precaution: 'Instálala siempre en la primera ranura PCIEX16 superior cercana al CPU para obtener los 16 carriles completos.'
            },
            {
              id: 'model-6-hotspot-3',
              slot: 'hotspot-3',
              num: 3,
              title: 'Conector de Alimentación Dedicado 12VHPWR',
              position: '0.092 0.016 -0.056',
              orbit: '158deg 68deg 0.22m',
              normal: '0 0 -1',
              info: 'Proporciona energía directa de +12V desde la fuente de poder (PSU) para cubrir consumos de 200W a 450W+ que superan el límite de la placa base.',
              precaution: 'Inserta el conector a fondo hasta que trabe sin dejar holgura ni doblar el cable bruscamente junto al enchufe.'
            },
            {
              id: 'model-6-hotspot-4',
              slot: 'hotspot-4',
              num: 4,
              title: 'Salidas de Video HDMI 2.1 y DisplayPort',
              position: '-0.143 0.024 -0.015',
              orbit: '-92deg 74deg 0.23m',
              normal: '-1 0 0',
              info: 'Puertos digitales para conectar monitores de alta resolución y alta tasa de refresco (144 Hz / 240 Hz / 4K).',
              precaution: 'Conecta el cable del monitor directamente a estos puertos de la GPU dedicada, no al HDMI de la placa base.'
            }
          ]
        },
        model7: {
          id: 'model-7',
          tabLabel: '7. SSD M.2 NVMe',
          icon: '💾',
          name: 'Unidad de Estado Sólido SSD M.2 NVMe (2280)',
          subtitle: 'Almacenamiento persistente ultrarrápido conectado directamente a líneas PCI Express sin cables',
          file: 'ssd-m2-nvme',
          shortName: 'la unidad SSD M.2 NVMe',
          cameraOrbit: '24deg 44deg 84%',
          hotspots: [
            {
              id: 'model-7-hotspot-1',
              slot: 'hotspot-1',
              num: 1,
              title: 'Conector M.2 Clave M (M-Key PCIe x4)',
              position: '-0.048 0.005 0.005',
              orbit: '-65deg 52deg 0.11m',
              normal: '0 1 0',
              info: 'Utiliza 4 carriles PCIe directos para alcanzar lecturas de 3,500 a 7,400+ MB/s, superando más de 10 veces el límite de 600 MB/s de los discos SATA tradicionales.',
              precaution: 'Inserta la unidad inclinada a ~30 grados en el zócalo M.2 antes de bajarla suavemente hacia el espaciador.'
            },
            {
              id: 'model-7-hotspot-2',
              slot: 'hotspot-2',
              num: 2,
              title: 'Controladora NVMe Multi-Canal y Caché DRAM',
              position: '-0.024 0.007 0.000',
              orbit: '10deg 46deg 0.11m',
              normal: '0 1 0',
              info: 'Microprocesador especializado que gestiona colas paralelas NVMe, nivelación de desgaste (wear leveling), corrección de errores LDPC y mapeo lógico en la caché DRAM.',
              precaution: 'Coloca el disipador térmico M.2 de la placa base (retirando el plástico protector del pad) para evitar thermal throttling.'
            },
            {
              id: 'model-7-hotspot-3',
              slot: 'hotspot-3',
              num: 3,
              title: 'Memorias 3D NAND Flash No Volátiles',
              position: '0.023 0.007 0.000',
              orbit: '25deg 48deg 0.11m',
              normal: '0 1 0',
              info: 'Celdas de memoria apiladas verticalmente en más de 170 capas donde persisten el sistema operativo, aplicaciones y archivos sin piezas mecánicas móviles.',
              precaution: 'Mantén al menos un 10-15% de espacio libre en el SSD para optimizar su rendimiento y vida útil (TBW).'
            },
            {
              id: 'model-7-hotspot-4',
              slot: 'hotspot-4',
              num: 4,
              title: 'Muesca Semicircular y Tornillo de Fijación (80 mm)',
              position: '0.048 0.006 0.000',
              orbit: '68deg 52deg 0.10m',
              normal: '0 1 0',
              info: 'El formato "2280" significa 22 mm de ancho por 80 mm de largo. Este anillo metálico sujeta la unidad horizontalmente sobre el poste separador (standoff) de la placa.',
              precaution: 'Nunca atornilles el SSD directo contra la placa sin el poste separador intermedio o doblarás el PCB.'
            }
          ]
        },
        model8: {
          id: 'model-8',
          tabLabel: '8. Fuente PSU 80+ Gold',
          icon: '🔌',
          name: 'Fuente de Poder Modular ATX (750W 80+ Gold)',
          subtitle: 'Conversión y regulación eléctrica AC a DC (+12V, +5V, +3.3V) con protecciones OVP/OCP/SCP',
          file: 'fuente-poder-psu',
          shortName: 'la fuente de poder PSU',
          cameraOrbit: '34deg 56deg 86%',
          hotspots: [
            {
              id: 'model-8-hotspot-1',
              slot: 'hotspot-1',
              num: 1,
              title: 'Ventilador Térmico de 135 mm',
              position: '0.000 0.087 0.000',
              orbit: '20deg 38deg 0.22m',
              normal: '0 1 0',
              info: 'Aspira aire fresco para refrigerar transformadores, MOSFETs y capacitores primarios. Muchos modelos 80+ Gold apagan el ventilador en cargas bajas (modo Zero-RPM).',
              precaution: 'En gabinetes con rejilla inferior, orienta este ventilador hacia abajo para que tome aire frío del exterior.'
            },
            {
              id: 'model-8-hotspot-2',
              slot: 'hotspot-2',
              num: 2,
              title: 'Entrada AC C14 e Interruptor Maestro (I/O)',
              position: '-0.025 0.042 -0.077',
              orbit: '168deg 75deg 0.21m',
              normal: '0 0 -1',
              info: 'Recibe corriente alterna de la red eléctrica (100–240V AC con PFC Activo). El interruptor basculante corta físicamente la energía antes de realizar mantenimiento interno.',
              precaution: 'Pon siempre el interruptor en "O" y desconecta el cable antes de manipular cualquier componente del PC.'
            },
            {
              id: 'model-8-hotspot-3',
              slot: 'hotspot-3',
              num: 3,
              title: 'Panel de Salidas DC Full Modular',
              position: '0.008 0.046 0.077',
              orbit: '12deg 74deg 0.22m',
              normal: '0 0 1',
              info: 'Permite conectar únicamente los cables requeridos (ATX 24 pines para placa, EPS 8 pines para CPU, 12VHPWR/PCIe para GPU y SATA), mejorando el orden y flujo de aire.',
              precaution: '¡Peligro crítico! NUNCA mezcles cables modulares de otra marca o modelo de fuente: el pinout interno varía y quema discos o GPU.'
            },
            {
              id: 'model-8-hotspot-4',
              slot: 'hotspot-4',
              num: 4,
              title: 'Riel +12V y Certificación 80 PLUS Gold',
              position: '0.081 0.052 0.000',
              orbit: '88deg 72deg 0.21m',
              normal: '1 0 0',
              info: 'Garantiza hasta un 90-92% de eficiencia energética, desperdiciando menos electricidad en forma de calor. El riel de +12V alimenta los dos componentes más exigentes: CPU y GPU.',
              precaution: 'JAMÁS abras la carcasa de una fuente de poder: sus capacitores retienen voltajes letales incluso desenchufada.'
            }
          ]
        },
        model9: {
          id: 'model-9',
          tabLabel: '9. Gabinete / Case ATX',
          icon: '🖥️',
          name: 'Gabinete Mid-Tower ATX (Flujo de Aire)',
          subtitle: 'Chasis estructural con flujo de presión positiva, bandeja con espaciadores y túnel térmico PSU',
          file: 'gabinete-atx',
          shortName: 'el gabinete ATX',
          cameraOrbit: '-34deg 68deg 88%',
          hotspots: [
            {
              id: 'model-9-hotspot-1',
              slot: 'hotspot-1',
              num: 1,
              title: 'Panel Frontal Mesh con 3 Ventiladores Intake',
              position: '0.000 0.212 0.198',
              orbit: '-16deg 76deg 0.52m',
              normal: '0 0 1',
              info: 'El frente mallado (Mesh) permite que los tres ventiladores de 120 mm introduzcan gran volumen de aire fresco hacia la GPU y el disipador del procesador.',
              precaution: 'Limpia periódicamente el filtro frontal antipolvo para que no caiga el caudal de refrigeración.'
            },
            {
              id: 'model-9-hotspot-2',
              slot: 'hotspot-2',
              num: 2,
              title: 'Bandeja ATX, Espaciadores (Standoffs) y Pasacables',
              position: '0.070 0.270 -0.010',
              orbit: '-68deg 72deg 0.48m',
              normal: '-1 0 0',
              info: 'Los postes dorados (standoffs) mantienen la placa base separada unos milímetros del metal del gabinete, mientras los ojales de goma permiten ocultar el cableado por detrás.',
              precaution: 'Verifica que los espaciadores coincidan exactamente con los agujeros ATX/mATX; uno sobrante debajo puede causar cortocircuito.'
            },
            {
              id: 'model-9-hotspot-3',
              slot: 'hotspot-3',
              num: 3,
              title: 'Túnel Inferior Aislado (PSU Shroud)',
              position: '-0.015 0.105 -0.030',
              orbit: '-46deg 62deg 0.46m',
              normal: '0 1 0',
              info: 'Separa térmicamente el circuito de aire de la fuente de poder y oculta el excedente de cables para que la cámara principal tenga flujo limpio sin turbulencias.',
              precaution: 'Organiza los cables con cintillos sin tensar en exceso los conectores de placa o discos.'
            },
            {
              id: 'model-9-hotspot-4',
              slot: 'hotspot-4',
              num: 4,
              title: 'Extractor Trasero y 7 Bahías de Expansión PCIe',
              position: '-0.018 0.326 -0.198',
              orbit: '-152deg 74deg 0.50m',
              normal: '0 0 -1',
              info: 'El ventilador superior trasero expulsa el aire caliente acumulado (exhaust), completando el túnel térmico frontal-trasero junto a la abertura del escudo I/O y ranuras PCIe.',
              precaution: 'Instala el escudo trasero I/O (I/O Shield) en el gabinete ANTES de atornillar la placa base.'
            }
          ]
        }
      };
    }

    getModelKeyFromLocation() {
      try {
        const hash = String(window.location.hash || '').replace(/^#/, '');
        if (hash) {
          const parts = hash.split('&');
          for (const part of parts) {
            const [k, v] = part.split('=');
            if (k === 'model' && v && this.modelsData[v]) return v;
          }
        }
        const searchModel = new URLSearchParams(window.location.search).get('model');
        if (searchModel && this.modelsData[searchModel]) return searchModel;
      } catch (_) {}
      return null;
    }

    getMobileArShareUrl(modelKey = this.activeModel) {
      const key = this.modelsData[modelKey] ? modelKey : 'model1';
      const isPublicHttps = location.protocol === 'https:' && !/^(localhost|127\.0\.0\.1)$/i.test(location.hostname);
      const base = isPublicHttps
        ? `${location.origin}${location.pathname}`
        : 'https://tiquest.vercel.app/';
      return `${base}#section-ar&model=${encodeURIComponent(key)}`;
    }

    updateQrPanel() {
      const box = document.getElementById('ar-mobile-qr-panel');
      if (!box) return;
      if (!this.qrPanelOpen) {
        box.classList.add('hidden');
        return;
      }
      box.classList.remove('hidden');
      const data = this.modelsData[this.activeModel] || this.modelsData.model1;
      const targetUrl = this.getMobileArShareUrl(this.activeModel);
      const qrDataUrl = window.TIQuest?.qr?.toDataURL ? window.TIQuest.qr.toDataURL(targetUrl, 176) : '';
      box.innerHTML = `
        <div style="display:flex; align-items:center; gap:16px; flex-wrap:wrap; justify-content:space-between;">
          <div style="display:flex; align-items:center; gap:14px; flex-wrap:wrap; flex:1; min-width:260px;">
            ${qrDataUrl ? `<img src="${qrDataUrl}" alt="Código QR para abrir ${data.name} en RA móvil" width="144" height="144" style="border-radius:12px; border:2px solid #1E3538; background:#FFF; padding:6px;">` : ''}
            <div style="flex:1; min-width:220px;">
              <div style="font-size:11.5px; font-weight:900; color:#15803D; text-transform:uppercase; letter-spacing:0.4px;">📱 Detección de Superficie en Celular (WebXR / ARCore / Quick Look)</div>
              <h4 style="margin:4px 0 6px; font-size:1.05rem;">Coloca «${data.name}» sobre tu escritorio</h4>
              <ol style="margin:0 0 8px; padding-left:18px; font-size:12.5px; line-height:1.5;">
                <li>Escanea el código QR con la cámara de tu teléfono (abre por <strong>HTTPS</strong> directo en este componente).</li>
                <li>Toca el botón <strong>«Ver en mi espacio»</strong> abajo a la izquierda del visor 3D.</li>
                <li>Apunta a una mesa o piso iluminado y mueve despacio el celular para detectar el plano y posar la pieza a escala real.</li>
              </ol>
              <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
                <code style="font-size:11px; padding:4px 8px; border-radius:6px; background:#FFFFFF; border:1px solid #CBD5E1; word-break:break-all;">${targetUrl}</code>
                <button type="button" id="ar-btn-copy-url" class="btn btn-cream btn-sm">📋 Copiar enlace</button>
              </div>
            </div>
          </div>
          <button type="button" id="ar-btn-close-qr" class="btn btn-secondary btn-sm">Cerrar QR ✕</button>
        </div>
      `;
      box.querySelector('#ar-btn-close-qr')?.addEventListener('click', () => {
        this.qrPanelOpen = false;
        this.updateQrPanel();
      });
      box.querySelector('#ar-btn-copy-url')?.addEventListener('click', (e) => {
        navigator.clipboard?.writeText?.(targetUrl);
        e.currentTarget.textContent = '✓ Enlace copiado';
      });
    }

    /**
     * Renderiza la vista de Realidad Aumentada en #section-ar
     */
    render(initialModelKey = null) {
      const container = document.getElementById('section-ar');
      if (!container) return;

      const requestedKey = initialModelKey || this.pendingModelKey || this.getModelKeyFromLocation();
      this.pendingModelKey = null;
      this.activeModel = (requestedKey && this.modelsData[requestedKey]) ? requestedKey : 'model1';

      const modelEntries = Object.entries(this.modelsData);
      const totalModels = modelEntries.length;
      const totalHotspots = modelEntries.reduce((acc, [, m]) => acc + (m.hotspots?.length || 0), 0);

      container.innerHTML = `
        <div class="ar-module-wrapper fade-in" style="max-width:1160px; margin:0 auto;">
          <div class="fie-mode-switcher">
            <div class="fie-mode-tabs">
              <button type="button" class="fie-mode-tab" id="ar-goto-fie-campus">
                🏛️ Campus FIE 3D (6 Aulas · 1ª/3ª Persona)
              </button>
              <button type="button" class="fie-mode-tab" id="ar-goto-vr-dc">
                🖧 Centro de Datos 360° (RV)
              </button>
              <button type="button" class="fie-mode-tab active">
                📱 Inspección RA (${totalModels} Modelos 3D)
              </button>
            </div>
            <span class="level-status-pill status-available">RA Móvil + Componentes PC</span>
          </div>
          <div class="encarta-card mb-3">
            <div class="encarta-card-header gold">
              <div>
                <h1 style="margin: 0; font-size: 1.5rem;">
                  📱 Inspección 3D y Realidad Aumentada (RA) · Componentes PC y Redes
                </h1>
              </div>
              <div class="flex flex-center" style="gap: 10px; flex-wrap:wrap;">
                <div style="background: #FFFFFF; padding: 5px 12px; border-radius: 999px; border: 1.5px solid #D5CCA7;">
                  <strong>Explorados:</strong>
                  <span id="ar-explored-counter" style="font-weight: 900; margin-left: 4px;">0 / ${totalHotspots}</span>
                </div>
              </div>
            </div>

            <div class="encarta-card-body">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:12px;">
                <p style="margin: 0; font-size: 13.5px; max-width: 640px;">
                  Elige cualquier componente de PC o infraestructura para girarlo en 3D, inspeccionar sus puntos clave o proyectarlo con cámara sobre tu mesa en celular.
                </p>
                <div style="display:flex; gap:8px; flex-wrap:wrap;">
                  <button type="button" id="ar-btn-open-qr" class="btn btn-gold btn-sm">📱 Abrir RA en mi celular (QR)</button>
                  <button type="button" id="ar-btn-mode-3d" class="btn btn-encarta-green btn-sm">🧊 Visor 3D / RA</button>
                  <button type="button" id="ar-btn-mode-2d" class="btn btn-secondary btn-sm">📋 Alternativa 2D Accesible</button>
                </div>
              </div>

              <!-- Panel QR para saltar directo desde PC al componente RA en el celular por HTTPS -->
              <div id="ar-mobile-qr-panel" class="hidden" style="background:linear-gradient(135deg, #F0FDF4, #FFFBEB); border:2px solid #86EFAC; border-radius:14px; padding:14px 16px; margin-bottom:14px;"></div>

              <!-- Selector Dinámico de los 9 Modelos (Equipos + Piezas Individuales de PC) -->
              <div class="ar-tabs" style="display:grid; grid-template-columns:repeat(auto-fill, minmax(175px, 1fr)); gap: 8px; margin-bottom: 16px;">
                ${modelEntries.map(([key, item]) => {
                  const isAct = key === this.activeModel;
                  return `
                    <button type="button" id="ar-tab-${key}" data-ar-model-key="${key}" class="btn ${isAct ? 'btn-primary active' : 'btn-secondary'} ar-tab-btn" style="justify-content:flex-start; text-align:left; padding:8px 11px; font-size:12.5px;">
                      <span>${item.icon || '🧊'} ${item.tabLabel || item.name}</span>
                    </button>
                  `;
                }).join('')}
              </div>

              <!-- Contenedor del Visor 3D Activo -->
              <div id="ar-viewer-area">
                <div class="ar-stage">
                  <div id="ar-model-mount"></div>
                  <div id="ar-load-status" role="status">Cargando modelo…</div>
                </div>
                <fieldset id="ar-inspect-tools" disabled aria-label="Controles de inspección">
                  <label class="ar-piece">Inspeccionar pieza <select id="ar-part"></select></label>
                  <div class="ar-camera-tools">
                    <button type="button" data-ar-zoom="0.78" aria-label="Acercar modelo" title="Acercar">+</button>
                    <button type="button" data-ar-zoom="1.28" aria-label="Alejar modelo" title="Alejar">−</button>
                    <button type="button" id="ar-reset">Vista inicial</button>
                  </div>
                  <label class="ar-pins"><input type="checkbox" id="ar-markers" checked> Etiquetas</label>
                </fieldset>
                <div class="ar-instructions">
                  <p>Arrastra para girar. Usa la rueda o dos dedos para acercarte.</p>
                  <p id="ar-device-note" role="status"></p>
                </div>
              </div>

              <!-- Alternativa 2D / Lista de Etiquetas Accesible (siempre disponible) -->
              <div id="ar-2d-fallback-panel" class="hidden" style="background: var(--bg-card-alt); border: 2px solid var(--border-color); border-radius: 14px; padding: 18px;"></div>

              <!-- Tarjeta de Información del Hotspot Activo -->
              <div id="ar-hotspot-info-card" class="encarta-card mt-2 hidden" style="border: 2px solid var(--encarta-green); background: #F5FBEA;">
                <div class="encarta-card-body flex" style="justify-content: space-between; align-items: flex-start; gap: 16px; flex-wrap: wrap;">
                  <div style="flex: 1; min-width: 260px;">
                    <div class="flex" style="align-items: center; gap: 10px; margin-bottom: 8px;">
                      <span id="ar-card-badge" style="background: var(--sun-yellow); color: #1E3538; font-weight: 900; border-radius: 50%; width: 28px; height: 28px; display: inline-flex; align-items: center; justify-content: center; border:1.5px solid #1E3538;">1</span>
                      <h4 id="ar-card-title" style="margin: 0; font-size: 1.15rem;">Título del Componente</h4>
                    </div>
                    <p id="ar-card-desc" style="line-height: 1.5; margin-bottom: 10px; color:var(--text-primary);"></p>
                    <div id="ar-card-precaution-box" style="background: #FFF0F0; border: 1px solid #FCA5A5; border-radius: 8px; padding: 8px 12px; color: #991B1B; font-size: 0.85rem;">
                      <strong>⚠️ Precaución Técnica:</strong> <span id="ar-card-precaution"></span>
                    </div>
                  </div>
                  <div class="flex" style="flex-direction: column; gap: 8px; min-width: 150px;">
                    <button type="button" id="ar-btn-tts" class="btn btn-secondary btn-sm">🔊 Escuchar Ficha</button>
                    <button type="button" id="ar-btn-close-card" class="btn btn-encarta-green btn-sm">Cerrar Ficha</button>
                  </div>
                </div>
              </div>

              <!-- Pregunta Breve de Refuerzo Contextual (Sec 11) -->
              <div id="ar-model-quiz-box" style="margin-top: 16px; background: #FFFBEB; border: 2px solid #F1D97A; border-radius: 14px; padding: 16px;"></div>

            </div>
          </div>
        </div>
      `;

      container.querySelector('#ar-goto-fie-campus')?.addEventListener('click', () => {
        window.TIQuest.nav?.navigateTo('section-vr', { mode: 'campus' });
      });
      container.querySelector('#ar-goto-vr-dc')?.addEventListener('click', () => {
        window.TIQuest.nav?.navigateTo('section-vr', { mode: 'datacenter' });
      });

      this.bindTabEvents();
      this.updateExploredCounter();
      this.updateQrPanel();
      this.render2DFallback(this.activeModel);
      this.renderModelQuiz(this.activeModel);
      this.loadModel(this.activeModel);
      this.initialized = true;
    }

    render2DFallback(modelKey) {
      const panel = document.getElementById('ar-2d-fallback-panel');
      const data = this.modelsData[modelKey];
      if (!panel || !data) return;

      panel.innerHTML = `
        <h3 style="margin-bottom:6px;">📋 Vista Alternativa 2D — ${data.name}</h3>
        <p style="font-size:13px; margin-bottom:12px;">${data.subtitle} · Pulsa cada etiqueta para inspeccionar su ficha y registrar exploración sin depender de cámara ni WebGL.</p>
        <div class="grid-2">
          ${data.hotspots.map((hs) => {
            const done = window.TIQuest?.gamification?.isExplored('ar', hs.id);
            return `
              <button type="button" class="btn ${done ? 'btn-encarta-green' : 'btn-secondary'}" style="justify-content:flex-start; text-align:left;" data-ar-2d-hs="${hs.id}">
                <span><strong>${hs.num}.</strong> ${hs.title}</span>
              </button>
            `;
          }).join('')}
        </div>
      `;

      panel.querySelectorAll('[data-ar-2d-hs]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const hid = btn.getAttribute('data-ar-2d-hs');
          const hs = data.hotspots.find((h) => h.id === hid);
          if (hs) {
            this.onHotspotClick(hs, modelKey, null);
            this.render2DFallback(modelKey);
          }
        });
      });
    }

    renderModelQuiz(modelKey) {
      const box = document.getElementById('ar-model-quiz-box');
      if (!box) return;
      const questions = {
        model1: {
          q: 'Observando la Placa Base: ¿Qué conector o ranura admite directamente la tarjeta gráfica dedicada?',
          opts: ['Ranura PCIe x16', 'Zócalo del disipador', 'Conector RJ45'],
          ok: 0
        },
        model2: {
          q: 'Observando el Router: ¿Qué puerto conecta el router hacia tu módem/proveedor de Internet frente a los puertos de red local?',
          opts: ['Puerto WAN para salida externa y puertos LAN para equipos internos', 'Ranura M.2 NVMe', 'Pila CMOS'],
          ok: 0
        },
        model3: {
          q: 'Observando el Servidor en Rack: ¿Para qué incluye fuentes de poder redundantes (PSU A y B)?',
          opts: ['Para mantener continuidad eléctrica si una fuente o circuito falla', 'Para aumentar la resolución de pantalla', 'Para reemplazar el switch'],
          ok: 0
        },
        model4: {
          q: 'Observando el Procesador CPU: ¿Para qué sirve el triángulo dorado en una de las esquinas del sustrato?',
          opts: ['Alinear el Pin 1 exactamente con el zócalo de la placa base sin doblar contactos', 'Conectar el cable Ethernet RJ45', 'Medir la velocidad del ventilador trasero'],
          ok: 0
        },
        model5: {
          q: 'Observando el módulo de Memoria RAM DDR5: ¿Qué novedad incorpora el chip central PMIC respecto a generaciones previas?',
          opts: ['Regula el voltaje de 1.1V directamente dentro del propio módulo de RAM', 'Almacena archivos permanentemente sin electricidad', 'Convierte corriente alterna de 220V'],
          ok: 0
        },
        model6: {
          q: 'Observando la Tarjeta Gráfica GPU: ¿Dónde debe conectarse el cable HDMI/DisplayPort del monitor cuando usas gráficos dedicados?',
          opts: ['Directamente en las salidas traseras del bracket de la GPU dedicada', 'En el puerto RJ45 amarillo del router', 'En la fuente de poder modular'],
          ok: 0
        },
        model7: {
          q: 'Observando la unidad SSD M.2 NVMe: ¿Por qué supera ampliamente los 600 MB/s de un SSD SATA tradicional?',
          opts: ['Porque se comunica directo por 4 carriles PCI Express (PCIe x4) de alta velocidad', 'Porque utiliza platos magnéticos giratorios a 7200 RPM', 'Porque requiere cable coaxial externo'],
          ok: 0
        },
        model8: {
          q: 'Observando la Fuente de Poder Modular 80+ Gold: ¿Qué precaución es crítica con los cables modulares DC?',
          opts: ['Usar exclusivamente los cables originales incluidos con esa fuente exacta', 'Intercambiar cables de cualquier otra marca libremente', 'Abrir la fuente con destornillador metálico'],
          ok: 0
        },
        model9: {
          q: 'Observando el Gabinete Mid-Tower ATX: ¿Cuál es la función de los espaciadores dorados (standoffs) en la bandeja interna?',
          opts: ['Separar la placa base del chasis metálico para evitar cortocircuitos traseros', 'Bloquear la entrada de aire de los ventiladores frontales', 'Sustituir la pasta térmica del CPU'],
          ok: 0
        }
      };
      const item = questions[modelKey] || questions.model1;
      box.innerHTML = `
        <h3 style="font-size:15px; margin-bottom:6px;">🎯 Comprobación breve de lo observado (${this.modelsData[modelKey]?.name || ''})</h3>
        <p style="font-size:13.5px; margin-bottom:10px;">${item.q}</p>
        <div class="game-options-grid">
          ${item.opts.map((o, i) => `<button type="button" class="game-option" data-ar-q-idx="${i}">${o}</button>`).join('')}
        </div>
        <div id="ar-q-fb" style="margin-top:8px; font-weight:800; font-size:13px;"></div>
      `;
      box.querySelectorAll('[data-ar-q-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = parseInt(btn.getAttribute('data-ar-q-idx'), 10);
          const fb = box.querySelector('#ar-q-fb');
          if (idx === item.ok) {
            btn.classList.add('correct');
            window.TIQuest?.gamification?.recordActivityResult({
              id: `ar-quiz-${modelKey}`,
              type: 'ar-quiz',
              score: 30,
              maxScore: 30,
              xpCap: 30,
              passed: true,
              title: `Observación RA (${modelKey})`
            });
            if (fb) fb.textContent = '✅ ¡Correcto! Has vinculado la pieza observada con su función técnica.';
          } else {
            btn.classList.add('wrong');
            if (fb) fb.textContent = '❌ Revisa los puntos numerados del modelo e inténtalo de nuevo.';
          }
        });
      });
    }

    selectModel(key) {
      if (!this.modelsData[key]) return;
      document.querySelectorAll('.ar-tab-btn').forEach((b) => {
        const isMatch = b.getAttribute('data-ar-model-key') === key;
        b.classList.toggle('btn-primary', isMatch);
        b.classList.toggle('active', isMatch);
        b.classList.toggle('btn-secondary', !isMatch);
      });
      this.activeModel = key;
      try {
        if (window.TIQuest?.nav?.currentSection === 'section-ar') {
          history.replaceState(null, '', `#section-ar&model=${encodeURIComponent(key)}`);
        }
      } catch (_) {}
      this.updateQrPanel();
      this.render2DFallback(key);
      this.renderModelQuiz(key);
      this.loadModel(key);
    }

    /**
     * Configura eventos dinámicos de pestañas para alternar entre todos los modelos RA
     */
    bindTabEvents() {
      Object.keys(this.modelsData).forEach((key) => {
        const btn = document.getElementById(`ar-tab-${key}`);
        if (btn) {
          btn.addEventListener('click', () => {
            if (this.activeModel === key) return;
            this.selectModel(key);
            if (window.TIQuest && window.TIQuest.audio) {
              window.TIQuest.audio.playEffect('click');
            }
          });
        }
      });

      const qrBtn = document.getElementById('ar-btn-open-qr');
      if (qrBtn) {
        qrBtn.addEventListener('click', () => {
          this.qrPanelOpen = !this.qrPanelOpen;
          this.updateQrPanel();
          window.TIQuest?.audio?.playEffect?.('select');
        });
      }

      const btn3d = document.getElementById('ar-btn-mode-3d');
      const btn2d = document.getElementById('ar-btn-mode-2d');
      const viewer = document.getElementById('ar-viewer-area');
      const panel2d = document.getElementById('ar-2d-fallback-panel');
      if (btn3d && btn2d && viewer && panel2d) {
        btn3d.addEventListener('click', () => {
          viewer.classList.remove('hidden');
          panel2d.classList.add('hidden');
          btn3d.className = 'btn btn-encarta-green btn-sm';
          btn2d.className = 'btn btn-secondary btn-sm';
        });
        btn2d.addEventListener('click', () => {
          viewer.classList.add('hidden');
          panel2d.classList.remove('hidden');
          btn2d.className = 'btn btn-encarta-green btn-sm';
          btn3d.className = 'btn btn-secondary btn-sm';
        });
      }

      const closeBtn = document.getElementById('ar-btn-close-card');
      if (closeBtn) {
        closeBtn.addEventListener('click', () => {
          const card = document.getElementById('ar-hotspot-info-card');
          if (card) card.classList.add('hidden');
        });
      }
    }

    isMobile() {
      return Boolean(navigator.userAgentData?.mobile || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
    }

    async loadModel(key) {
      const data = this.modelsData[key];
      const area = document.getElementById('ar-viewer-area');
      const mount = area.querySelector('#ar-model-mount');
      const notice = area.querySelector('#ar-load-status');
      const tools = area.querySelector('#ar-inspect-tools');
      const parts = area.querySelector('#ar-part');
      const markers = area.querySelector('#ar-markers');
      const arNote = area.querySelector('#ar-device-note');
      document.getElementById('ar-hotspot-info-card').classList.add('hidden');
      this.cancelLoad?.();
      let current = true;
      let watchdog;
      this.cancelLoad = () => { current = false; clearTimeout(watchdog); };
      mount.replaceChildren();
      tools.disabled = true;
      parts.replaceChildren(new Option('Equipo completo', ''));
      data.hotspots.forEach(h => parts.add(new Option(h.num + '. ' + h.title, h.id)));
      markers.checked = true;
      notice.textContent = 'Cargando ' + data.shortName + '…';
      notice.hidden = false;
      const mobile = this.isMobile();
      const mobileAR = mobile && location.protocol === 'https:' && window.isSecureContext;
      arNote.textContent = mobileAR ? 'Comprobando la realidad aumentada de este dispositivo…'
        : mobile ? 'Abre TIQuest mediante HTTPS para colocar el modelo con la cámara.'
        : 'Para colocarlo sobre tu mesa, abre TIQuest en tu dispositivo móvil.';
      const fail = () => {
        if (!current) return;
        this.cancelLoad();
        mount.replaceChildren();
        tools.disabled = true;
        arNote.textContent = mobile ? 'Puedes explorar las mismas piezas en la alternativa 2D.' : arNote.textContent;
        notice.hidden = false;
        notice.innerHTML = '<span>No se pudo cargar el visor 3D.</span> <button type="button" class="btn btn-secondary btn-sm">Reintentar</button> <button type="button" class="btn btn-encarta-green btn-sm">Abrir vista 2D</button>';
        const [retry, fallback] = notice.querySelectorAll('button');
        retry.onclick = () => this.loadModel(key);
        fallback.onclick = () => document.getElementById('ar-btn-mode-2d').click();
      };
      watchdog = setTimeout(fail, 25000);
      try {
        await customElements.whenDefined('model-viewer');
        if (!current) return;
        let src = 'assets/inspection/' + data.file + '.glb';
        const getProceduralBlobUrl = async () => {
          if (!this.localModels.has(key)) {
            this.localModels.set(key, window.TIQuest.buildInspectionGLB(key)
              .then(bytes => URL.createObjectURL(new Blob([bytes], { type: 'model/gltf-binary' })))
              .catch(error => { this.localModels.delete(key); throw error; }));
          }
          return this.localModels.get(key);
        };
        if (location.protocol === 'file:') {
          // El navegador restringe fetch(file://). El GLB temporal conserva la apertura por doble clic.
          src = await getProceduralBlobUrl();
          if (!current) return;
        }
        const viewer = document.createElement('model-viewer');
        viewer.id = data.id;
        viewer.setAttribute('alt', data.name);
        viewer.setAttribute('camera-controls', '');
        viewer.setAttribute('touch-action', 'pan-y');
        viewer.setAttribute('shadow-intensity', '0.85');
        viewer.setAttribute('shadow-softness', '0.85');
        viewer.setAttribute('environment-image', 'neutral');
        viewer.setAttribute('min-camera-orbit', 'auto 0deg 8%');
        viewer.setAttribute('max-camera-orbit', 'auto 180deg 250%');
        viewer.setAttribute('camera-orbit', data.cameraOrbit);
        viewer.setAttribute('field-of-view', '30deg');
        viewer.setAttribute('loading', 'eager');
        if (mobileAR) {
          viewer.setAttribute('ar', '');
          viewer.setAttribute('ar-modes', 'webxr scene-viewer quick-look');
          viewer.setAttribute('ar-scale', 'auto');
          viewer.setAttribute('ar-placement', 'floor');
          const launch = document.createElement('button');
          launch.type = 'button'; launch.slot = 'ar-button'; launch.className = 'ar-place';
          launch.textContent = '📷 Ver en mi espacio (RA)';
          viewer.append(launch);
          const guide = document.createElement('span');
          guide.className = 'ar-scan-guide';
          guide.textContent = 'Mueve el celular despacio apuntando a tu mesa o piso iluminado para detectar la superficie.';
          viewer.append(guide);
          viewer.addEventListener('ar-status', event => {
            if (event.detail.status === 'failed') {
              arNote.textContent = 'No se pudo iniciar la RA. Revisa el permiso de cámara y abre el enlace en Safari o Chrome del celular.';
            }
          });
        }
        const reset = () => {
          viewer.cameraTarget = 'auto auto auto';
          viewer.cameraOrbit = data.cameraOrbit;
          viewer.fieldOfView = '30deg';
          parts.value = '';
          document.getElementById('ar-hotspot-info-card').classList.add('hidden');
        };
        const inspect = hs => {
          parts.value = hs.id;
          viewer.cameraTarget = hs.position.split(' ').map(v => v + 'm').join(' ');
          viewer.cameraOrbit = hs.orbit;
          this.onHotspotClick(hs, key, viewer.querySelector('[slot="' + hs.slot + '"]'));
        };
        for (const hs of data.hotspots) {
          const marker = document.createElement('button');
          marker.type = 'button';
          marker.slot = hs.slot;
          marker.dataset.position = hs.position;
          marker.dataset.normal = hs.normal;
          marker.dataset.visibilityAttribute = 'visible';
          marker.className = 'ar-hotspot-annotation';
          marker.classList.toggle('explored', !!window.TIQuest.gamification?.isExplored('ar', hs.id));
          marker.textContent = hs.num;
          marker.title = hs.title;
          marker.setAttribute('aria-label', hs.num + '. ' + hs.title);
          marker.onclick = e => { e.stopPropagation(); inspect(hs); };
          viewer.append(marker);
        }
        parts.onchange = () => {
          const hs = data.hotspots.find(h => h.id === parts.value);
          if (hs) inspect(hs); else reset();
        };
        markers.onchange = () => viewer.classList.toggle('ar-hide-markers', !markers.checked);
        area.querySelector('#ar-reset').onclick = reset;
        for (const button of area.querySelectorAll('[data-ar-zoom]')) {
          button.onclick = () => {
            const orbit = viewer.getCameraOrbit();
            const factor = Number(button.dataset.arZoom);
            viewer.cameraOrbit = orbit.theta + 'rad ' + orbit.phi + 'rad ' + orbit.radius * factor + 'm';
          };
        }
        let triedProceduralFallback = location.protocol === 'file:';
        viewer.addEventListener('error', async () => {
          if (!triedProceduralFallback && typeof window.TIQuest.buildInspectionGLB === 'function') {
            triedProceduralFallback = true;
            try {
              const fallbackBlob = await getProceduralBlobUrl();
              if (current) viewer.src = fallbackBlob;
              return;
            } catch (_) {}
          }
          fail();
        });
        viewer.addEventListener('load', () => {
          if (!current) return;
          clearTimeout(watchdog);
          tools.disabled = false;
          notice.hidden = true;
          if (mobileAR) {
            arNote.textContent = viewer.canActivateAR
              ? 'Pulsa «Ver en mi espacio», permite la cámara y mueve el celular despacio sobre una mesa iluminada.'
              : 'Este navegador no ofrece RA. Prueba Safari en iPhone o Chrome en un Android compatible con ARCore.';
          }
        }, { once: true });
        viewer.src = src;
        mount.append(viewer);
      } catch (error) {
        console.warn('Inspección 3D', error);
        fail();
      }
    }


    /**
     * Maneja el clic sobre un hotspot de anotación
     */
    onHotspotClick(hs, modelKey, btnEl) {
      const card = document.getElementById('ar-hotspot-info-card');
      const badge = document.getElementById('ar-card-badge');
      const title = document.getElementById('ar-card-title');
      const desc = document.getElementById('ar-card-desc');
      const precaution = document.getElementById('ar-card-precaution');
      const ttsBtn = document.getElementById('ar-btn-tts');

      if (badge) badge.textContent = hs.num;
      if (title) title.textContent = hs.title;
      if (desc) desc.textContent = hs.info;
      if (precaution) precaution.textContent = hs.precaution;

      if (ttsBtn) {
        ttsBtn.onclick = () => {
          if (window.TIQuest && window.TIQuest.tts && typeof window.TIQuest.tts.speak === 'function') {
            window.TIQuest.tts.speak(`${hs.title}. ${hs.info} ${hs.precaution}`);
          }
        };
      }

      if (card) {
        card.classList.remove('hidden');
        if (!btnEl) card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }

      // Marcar explorado y otorgar XP
      const TQ = window.TIQuest;
      let wasExplored = false;
      if (TQ && TQ.gamification) {
        if (typeof TQ.gamification.isExplored === 'function') {
          wasExplored = TQ.gamification.isExplored('ar', hs.id);
        }
        if (typeof TQ.gamification.markExplored === 'function') {
          TQ.gamification.markExplored('ar', hs.id);
        }
        if (!wasExplored && typeof TQ.gamification.addXP === 'function') {
          TQ.gamification.addXP(15, `Exploración RA: ${hs.title}`);
        }
      }

      const marker = btnEl || document.querySelector('#ar-model-mount [slot="' + hs.slot + '"]');
      marker?.classList.add('explored');
      if (btnEl) this.render2DFallback(modelKey);

      if (TQ && TQ.audio) {
        TQ.audio.playEffect(!wasExplored ? 'xp' : 'click');
      }

      this.updateExploredCounter();
      this.checkAllExplored();
    }

    /**
     * Actualiza el indicador numérico de hotspots explorados
     */
    updateExploredCounter() {
      const counterEl = document.getElementById('ar-explored-counter');
      if (!counterEl) return;

      let exploredCount = 0;
      let total = 0;

      const TQ = window.TIQuest;
      Object.keys(this.modelsData).forEach((key) => {
        this.modelsData[key].hotspots.forEach((hs) => {
          total++;
          if (
            TQ &&
            TQ.gamification &&
            typeof TQ.gamification.isExplored === 'function' &&
            TQ.gamification.isExplored('ar', hs.id)
          ) {
            exploredCount++;
          }
        });
      });

      counterEl.textContent = `${exploredCount} / ${total}`;
    }

    /**
     * Verifica si se exploraron todos los 13 hotspots para otorgar la insignia
     */
    checkAllExplored() {
      const TQ = window.TIQuest;
      if (!TQ || !TQ.gamification) return;

      let allExplored = true;
      Object.keys(this.modelsData).forEach((key) => {
        this.modelsData[key].hotspots.forEach((hs) => {
          if (
            typeof TQ.gamification.isExplored === 'function' &&
            !TQ.gamification.isExplored('ar', hs.id)
          ) {
            allExplored = false;
          }
        });
      });

      if (allExplored && typeof TQ.gamification.awardBadge === 'function') {
        TQ.gamification.awardBadge('ar-architect');
      }
    }

  }

  // Instanciar en el espacio global de TIQuest
  window.TIQuest.ar = new ARModule();
})();
