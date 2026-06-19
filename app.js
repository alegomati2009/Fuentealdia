// 1. CONFIGURACIÓN INICIAL DEL MAPA (Centrado en Sevilla)
const mapa = L.map('mapa', {
    center: [37.3891, -5.9845],
    zoom: 13, 
    minZoom: 11
});

// Capa Base Estilo Callejero de OpenStreetMap
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors'
}).addTo(mapa);

const grupoFuentes = L.layerGroup().addTo(mapa);

// Variables globales para actualizaciones en tiempo real y control de Popups
let capaCalor = null;
let infoControl = null;
let controlCapas = null;
let popupActivo = null;       // Guarda la instancia del popup abierto
let fuentePopupActiva = null; // Guarda la referencia (EMS-XXX) del popup abierto

// Mapas limpios: si el usuario cierra el popup, limpiamos los rastreadores
mapa.on('popupclose', function() {
    popupActivo = null;
    fuentePopupActiva = null;
});

// ==========================================
// CONTROL DE SESIÓN Y LOGUEO DE USUARIOS
// ==========================================
let usuarioActivo = localStorage.getItem("usuario_fuentealdia") || null;

// 2. BASE DE DATOS COMPLETA - 102 FUENTES DE SEVILLA Y ALREDEDORES
const datosFuentes = [
    // === CASCO ANTIGUO (Fuentes 1 a 20) ===
    { lat: 37.3886, lng: -5.9954, nombre: "Fuente Plaza Nueva (Ayuntamiento)", estado: "Operativa", ref: "EMS-010", mod: 1.4, rating: 4, opiniones: [{user: "Juan_Sevilla", estrellas: 4, texto: "El agua sale muy fresca."}] },
    { lat: 37.3984, lng: -5.9928, nombre: "Fuente Alameda de Hércules (Norte)", estado: "Operativa", ref: "EMS-011", mod: 0.2, rating: 5, opiniones: [{user: "Ana_Triana", estrellas: 5, texto: "Perfecta para los días de calor en la Alameda."}] },
    { lat: 37.3960, lng: -5.9935, nombre: "Fuente Alameda de Hércules (Sur)", estado: "Operativa", ref: "EMS-012", mod: 0.3, rating: 0, opiniones: [] },
    { lat: 37.3931, lng: -5.9917, nombre: "Fuente Plaza de la Encarnación (Setas)", estado: "Operativa", ref: "EMS-013", mod: 1.6, rating: 3, opiniones: [{user: "Carlos92", estrellas: 3, texto: "A veces sale con poca presión."}] },
    { lat: 37.3908, lng: -5.9905, nombre: "Fuente Plaza de la Alfalfa", estado: "Operativa", ref: "EMS-014", mod: 1.2, rating: 0, opiniones: [] },
    { lat: 37.3857, lng: -5.9931, nombre: "Fuente Plaza Virgen de los Reyes (Catedral)", estado: "Operativa", ref: "EMS-015", mod: 1.1, rating: 0, opiniones: [] },
    { lat: 37.3824, lng: -5.9964, nombre: "Fuente Paseo de Colón (Torre del Oro)", estado: "Operativa", ref: "EMS-016", mod: -0.6, rating: 0, opiniones: [] },
    { lat: 37.3835, lng: -5.9945, nombre: "Fuente Puerta de Jerez", estado: "Operativa", ref: "EMS-017", mod: 0.8, rating: 0, opiniones: [] },
    { lat: 37.3898, lng: -5.9972, nombre: "Fuente Plaza del Magdalena", estado: "Operativa", ref: "EMS-018", mod: 1.3, rating: 0, opiniones: [] },
    { lat: 37.3925, lng: -5.9958, nombre: "Fuente Plaza del Duque de la Victoria", estado: "Mantenimiento", ref: "EMS-019", mod: 1.5, rating: 0, opiniones: [] },
    { lat: 37.3942, lng: -5.9975, nombre: "Fuente Plaza de la Gavidia", estado: "Operativa", ref: "EMS-020", mod: 1.1, rating: 0, opiniones: [] },
    { lat: 37.3968, lng: -5.9962, nombre: "Fuente Plaza de San Lorenzo", estado: "Operativa", ref: "EMS-021", mod: 1.0, rating: 0, opiniones: [] },
    { lat: 37.3912, lng: -5.9934, nombre: "Fuente Plaza del Salvador", estado: "Operativa", ref: "EMS-022", mod: 1.7, rating: 0, opiniones: [] },
    { lat: 37.3875, lng: -5.9890, nombre: "Fuente Plaza de Santa Cruz", estado: "Operativa", ref: "EMS-023", mod: 0.4, rating: 0, opiniones: [] },
    { lat: 37.3850, lng: -5.9871, nombre: "Fuente Jardines de Murillo (Paseo)", estado: "Operativa", ref: "EMS-024", mod: -1.1, rating: 0, opiniones: [] },
    { lat: 37.3862, lng: -5.9885, nombre: "Fuente Calle San Fernando (Universidad)", estado: "Operativa", ref: "EMS-025", mod: 0.9, rating: 0, opiniones: [] },
    { lat: 37.3951, lng: -5.9880, nombre: "Fuente Plaza de San Leandro", estado: "Operativa", ref: "EMS-026", mod: 0.5, rating: 0, opiniones: [] },
    { lat: 37.3995, lng: -5.9902, nombre: "Fuente Calle San Luis (Plaza Pumarejo)", estado: "Operativa", ref: "EMS-027", mod: 1.2, rating: 0, opiniones: [] },
    { lat: 37.3938, lng: -5.9991, nombre: "Fuente Plaza de Armas (Estación)", estado: "Operativa", ref: "EMS-028", mod: 1.8, rating: 0, opiniones: [] },
    { lat: 37.3881, lng: -5.9920, nombre: "Fuente Plaza de San Francisco", estado: "Operativa", ref: "EMS-029", mod: 1.5, rating: 0, opiniones: [] },

    // === TRIANA Y LOS REMEDIOS (Fuentes 21 a 40) ===
    { lat: 37.3854, lng: -6.0028, nombre: "Fuente Plaza del Altozano (Triana)", estado: "Operativa", ref: "EMS-030", mod: 1.2, rating: 0, opiniones: [] },
    { lat: 37.3845, lng: -6.0062, nombre: "Fuente Calle San Jacinto (Peatonal)", estado: "Operativa", ref: "EMS-031", mod: 1.4, rating: 0, opiniones: [] },
    { lat: 37.3830, lng: -6.0105, nombre: "Fuente Calle San Jacinto (Esq. Pagés del Corro)", estado: "Operativa", ref: "EMS-032", mod: 1.6, rating: 0, opiniones: [] },
    { lat: 37.3820, lng: -6.0040, nombre: "Fuente Calle Pagés del Corro (Interior)", estado: "Mantenimiento", ref: "EMS-033", mod: 1.1, rating: 0, opiniones: [] },
    { lat: 37.3865, lng: -6.0090, nombre: "Fuente Plaza de San Gonzalo", estado: "Operativa", ref: "EMS-034", mod: 1.3, rating: 0, opiniones: [] },
    { lat: 37.3795, lng: -6.0075, nombre: "Fuente Parque de los Príncipes (Acceso)", estado: "Operativa", ref: "EMS-035", mod: -1.2, rating: 0, opiniones: [] },
    { lat: 37.3780, lng: -6.0110, nombre: "Fuente Parque de los Príncipes (Interior)", estado: "Operativa", ref: "EMS-036", mod: -2.4, rating: 0, opiniones: [] },
    { lat: 37.3812, lng: -5.9995, nombre: "Fuente Plaza de Cuba (Los Remedios)", estado: "Operativa", ref: "EMS-040", mod: 1.5, rating: 0, opiniones: [] },
    { lat: 37.3762, lng: -6.0001, nombre: "Fuente Calle Asunción (Peatonal)", estado: "Operativa", ref: "EMS-041", mod: 1.3, rating: 0, opiniones: [] },
    { lat: 37.3740, lng: -6.0015, nombre: "Fuente Av. Virgen de Luján", estado: "Operativa", ref: "EMS-042", mod: 1.8, rating: 0, opiniones: [] },
    { lat: 37.3715, lng: -5.9978, nombre: "Fuente Glorieta de las Cigarreras", estado: "Operativa", ref: "EMS-043", mod: -0.4, rating: 0, opiniones: [] },
    { lat: 37.3888, lng: -6.0031, nombre: "Fuente Calle Betis (Mirador Río)", estado: "Operativa", ref: "EMS-044", mod: -0.5, rating: 0, opiniones: [] },
    { lat: 37.3801, lng: -6.0162, nombre: "Fuente Av. Coria (Barriada El Tardón)", estado: "Operativa", ref: "EMS-045", mod: 1.4, rating: 0, opiniones: [] },
    { lat: 37.3912, lng: -6.0085, nombre: "Fuente Ronda de Triana (Zona Comercial)", estado: "Operativa", ref: "EMS-046", mod: 1.9, rating: 0, opiniones: [] },
    { lat: 37.3751, lng: -6.0095, nombre: "Fuente Calle Santa Fe", estado: "Operativa", ref: "EMS-047", mod: 1.2, rating: 0, opiniones: [] },
    { lat: 37.3849, lng: -6.0140, nombre: "Fuente Plaza de la Alfarería", estado: "Operativa", ref: "EMS-048", mod: 1.1, rating: 0, opiniones: [] },
    { lat: 37.3872, lng: -6.0068, nombre: "Fuente Calle Pureza (Frente Capilla)", estado: "Operativa", ref: "EMS-049", mod: 0.8, rating: 0, opiniones: [] },
    { lat: 37.3711, lng: -6.0042, nombre: "Fuente Av. Flota de Indias (Feria)", estado: "Operativa", ref: "EMS-121", mod: 2.1, rating: 0, opiniones: [] },
    { lat: 37.3730, lng: -6.0120, nombre: "Fuente Calle Alfredo Kraus", estado: "Operativa", ref: "EMS-122", mod: 1.4, rating: 0, opiniones: [] },
    { lat: 37.3935, lng: -6.0122, nombre: "Fuente Av. Expo '92 (Accesos Torretriana)", estado: "Operativa", ref: "EMS-123", mod: 2.3, rating: 0, opiniones: [] },

    // === NERVIÓN, SAN PABLO Y SANTA JUSTA (Fuentes 41 a 60) ===
    { lat: 37.3824, lng: -5.9695, nombre: "Fuente Gran Plaza (Nervión)", estado: "Operativa", ref: "EMS-050", mod: 2.6, rating: 0, opiniones: [] },
    { lat: 37.3833, lng: -5.9748, nombre: "Fuente Av. Luis de Morales (Estadio)", estado: "Operativa", ref: "EMS-051", mod: 2.4, rating: 0, opiniones: [] },
    { lat: 37.3880, lng: -5.9765, nombre: "Fuente Av. Luis Montoto (Esq. Kansas City)", estado: "Operativa", ref: "EMS-052", mod: 2.2, rating: 0, opiniones: [] },
    { lat: 37.3810, lng: -5.9750, nombre: "Fuente Plaza Soledad Becerril", estado: "Operativa", ref: "EMS-053", mod: 1.7, rating: 0, opiniones: [] },
    { lat: 37.3790, lng: -5.9725, nombre: "Fuente Av. San Francisco Javier", estado: "Operativa", ref: "EMS-054", mod: 2.3, rating: 0, opiniones: [] },
    { lat: 37.3765, lng: -5.9702, nombre: "Fuente Calle Ramón y Cajal", estado: "Operativa", ref: "EMS-055", mod: 2.1, rating: 0, opiniones: [] },
    { lat: 37.3955, lng: -5.9772, nombre: "Fuente Parque de Santa Justa", estado: "Operativa", ref: "EMS-060", mod: -1.1, rating: 0, opiniones: [] },
    { lat: 37.3980, lng: -5.9750, nombre: "Fuente Av. de Kansas City", estado: "Operativa", ref: "EMS-061", mod: 2.0, rating: 0, opiniones: [] },
    { lat: 37.3965, lng: -5.9650, nombre: "Fuente Polígono San Pablo (Barriada B)", estado: "Mantenimiento", ref: "EMS-062", mod: 1.5, rating: 0, opiniones: [] },
    { lat: 37.3940, lng: -5.9590, nombre: "Fuente Av. Pedro Romero", estado: "Operativa", ref: "EMS-063", mod: 1.8, rating: 0, opiniones: [] },
    { lat: 37.3855, lng: -5.9642, nombre: "Fuente Av. de El Greco", estado: "Operativa", ref: "EMS-064", mod: 1.6, rating: 0, opiniones: [] },
    { lat: 37.3892, lng: -5.9701, nombre: "Fuente Calle Sinaí", estado: "Operativa", ref: "EMS-065", mod: 1.3, rating: 0, opiniones: [] },
    { lat: 37.3805, lng: -5.9585, nombre: "Fuente Calle Doctor Laffón Soto", estado: "Operativa", ref: "EMS-066", mod: 1.7, rating: 0, opiniones: [] },
    { lat: 37.3910, lng: -5.9610, nombre: "Fuente Plaza Refinadores (San Pablo)", estado: "Operativa", ref: "EMS-067", mod: 1.2, rating: 0, opiniones: [] },
    { lat: 37.3841, lng: -5.9788, nombre: "Fuente Centro Comercial Nervión Plaza", estado: "Operativa", ref: "EMS-068", mod: 2.4, rating: 0, opiniones: [] },
    { lat: 37.3752, lng: -5.9644, nombre: "Fuente Av. Ciudad Jardín", estado: "Operativa", ref: "EMS-069", mod: 1.4, rating: 0, opiniones: [] },
    { lat: 37.3860, lng: -5.9815, nombre: "Fuente Eduardo Dato (Buhaira)", estado: "Operativa", ref: "EMS-124", mod: 0.2, rating: 0, opiniones: [] },
    { lat: 37.3842, lng: -5.9828, nombre: "Fuente Jardines de la Buhaira (Interior)", estado: "Operativa", ref: "EMS-125", mod: -1.6, rating: 0, opiniones: [] },
    { lat: 37.3721, lng: -5.9680, nombre: "Fuente Calle Marqués de Pickman", estado: "Operativa", ref: "EMS-126", mod: 1.9, rating: 0, opiniones: [] },
    { lat: 37.3981, lng: -5.9699, nombre: "Fuente Calle Kansas City (Estación Santa Justa)", estado: "Operativa", ref: "EMS-127", mod: 2.1, rating: 0, opiniones: [] },

    // === MACARENA Y DISTRITO NORTE (Fuentes 61 a 80) ===
    { lat: 37.4018, lng: -5.9893, nombre: "Fuente Calle San Luis (Frente Parlamento)", estado: "Operativa", ref: "EMS-070", mod: 1.3, rating: 0, opiniones: [] },
    { lat: 37.4042, lng: -5.9885, nombre: "Fuente Hospital Virgen Macarena", estado: "Operativa", ref: "EMS-071", mod: 1.6, rating: 0, opiniones: [] },
    { lat: 37.3970, lng: -5.9915, nombre: "Fuente Calle Feria (Junto al Mercado)", estado: "Operativa", ref: "EMS-072", mod: 1.4, rating: 0, opiniones: [] },
    { lat: 37.4030, lng: -5.9840, nombre: "Fuente Avenida de Miraflores", estado: "Operativa", ref: "EMS-073", mod: 1.7, rating: 0, opiniones: [] },
    { lat: 37.4065, lng: -5.9810, nombre: "Fuente Plaza Pío XII", estado: "Operativa", ref: "EMS-074", mod: 1.5, rating: 0, opiniones: [] },
    { lat: 37.4095, lng: -5.9750, nombre: "Fuente Parque de Miraflores (Zona Sur)", estado: "Operativa", ref: "EMS-080", mod: -2.1, rating: 0, opiniones: [] },
    { lat: 37.4130, lng: -5.9710, nombre: "Fuente Parque de Miraflores (Zona Norte)", estado: "Operativa", ref: "EMS-081", mod: -2.5, rating: 0, opiniones: [] },
    { lat: 37.4172, lng: -6.0003, nombre: "Fuente Parque de San Jerónimo", estado: "Operativa", ref: "EMS-082", mod: -2.3, rating: 0, opiniones: [] },
    { lat: 37.4225, lng: -5.9680, nombre: "Fuente Parque de Pino Montano", estado: "Operativa", ref: "EMS-083", mod: -1.8, rating: 0, opiniones: [] },
    { lat: 37.4060, lng: -5.9930, nombre: "Fuente Av. Dr. Fedriani", estado: "Operativa", ref: "EMS-084", mod: 1.8, rating: 0, opiniones: [] },
    { lat: 37.4111, lng: -5.9842, nombre: "Fuente Ronda Urbana Norte (Polig. Calonge)", estado: "Operativa", ref: "EMS-085", mod: 2.5, rating: 0, opiniones: [] },
    { lat: 37.4190, lng: -5.9641, nombre: "Fuente Av. de Pino Montano (Centro)", estado: "Operativa", ref: "EMS-086", mod: 1.6, rating: 0, opiniones: [] },
    { lat: 37.4251, lng: -5.9602, nombre: "Fuente Calle Mar de Alborán", estado: "Operativa", ref: "EMS-087", mod: 1.3, rating: 0, opiniones: [] },
    { lat: 37.4125, lng: -5.9961, nombre: "Fuente Paseo de la O (San Jerónimo)", estado: "Operativa", ref: "EMS-088", mod: -0.8, rating: 0, opiniones: [] },
    { lat: 37.4010, lng: -5.9812, nombre: "Fuente Plaza de la Toná", estado: "Operativa", ref: "EMS-089", mod: 1.1, rating: 0, opiniones: [] },
    { lat: 37.4082, lng: -5.9899, nombre: "Fuente Av. San Lázaro", estado: "Operativa", ref: "EMS-128", mod: 1.7, rating: 0, opiniones: [] },
    { lat: 37.4150, lng: -5.9785, nombre: "Fuente Calle Camino de los Toros", estado: "Operativa", ref: "EMS-129", mod: 1.5, rating: 0, opiniones: [] },
    { lat: 37.4285, lng: -5.9660, nombre: "Fuente Parque de la Corza (Norte)", estado: "Mantenimiento", ref: "EMS-130", mod: -1.2, rating: 0, opiniones: [] },
    { lat: 37.4049, lng: -5.9731, nombre: "Fuente Calle Carretera de Carmona", estado: "Operativa", ref: "EMS-131", mod: 1.9, rating: 0, opiniones: [] },
    { lat: 37.4199, lng: -5.9890, nombre: "Fuente Glorieta Olímpica", estado: "Operativa", ref: "EMS-132", mod: 2.1, rating: 0, opiniones: [] },

    // === DISTRITO SUR, REINA MERCEDES Y SEVILLA ESTE (Fuentes 81 a 102) ===
    { lat: 37.3745, lng: -5.9882, nombre: "Fuente Parque de María Luisa (Álvarez Quintero)", estado: "Operativa", ref: "EMS-090", mod: -2.6, rating: 0, opiniones: [] },
    { lat: 37.3712, lng: -5.9860, nombre: "Fuente Parque de María Luisa (Isleta Pájaros)", estado: "Operativa", ref: "EMS-091", mod: -2.9, rating: 0, opiniones: [] },
    { lat: 37.3772, lng: -5.9868, nombre: "Fuente Plaza de España (Accesos)", estado: "Operativa", ref: "EMS-092", mod: -1.2, rating: 0, opiniones: [] },
    { lat: 37.3815, lng: -5.9890, nombre: "Fuente Jardines del Prado de San Sebastián", estado: "Operativa", ref: "EMS-093", mod: -1.5, rating: 0, opiniones: [] },
    { lat: 37.3725, lng: -5.9782, nombre: "Fuente Av. Felipe II (Zona Comercial)", estado: "Operativa", ref: "EMS-094", mod: 1.9, rating: 0, opiniones: [] },
    { lat: 37.3650, lng: -5.9850, nombre: "Fuente Campus Universitario Reina Mercedes", estado: "Operativa", ref: "EMS-095", mod: 0.9, rating: 0, opiniones: [] },
    { lat: 37.3290, lng: -5.9780, nombre: "Fuente Plaza del Retiro (Bellavista)", estado: "Operativa", ref: "EMS-100", mod: 1.1, rating: 0, opiniones: [] },
    { lat: 37.4055, lng: -5.9450, nombre: "Fuente Palacio de Congresos (FIBES)", estado: "Operativa", ref: "EMS-110", mod: 2.3, rating: 0, opiniones: [] },
    { lat: 37.4110, lng: -5.9520, nombre: "Fuente Av. de las Ciencias (Sevilla Este)", estado: "Operativa", ref: "EMS-111", mod: 2.1, rating: 0, opiniones: [] },
    { lat: 37.4145, lng: -5.9410, nombre: "Fuente Parque Infanta Elena", estado: "Operativa", ref: "EMS-112", mod: -2.2, rating: 0, opiniones: [] },
    { lat: 37.3680, lng: -5.9899, nombre: "Fuente Avenida de la Palmera (Estadio)", estado: "Operativa", ref: "EMS-113", mod: 1.4, rating: 0, opiniones: [] },
    { lat: 37.3610, lng: -5.9821, nombre: "Fuente Av. Manuel Siurot (Hospitales)", estado: "Operativa", ref: "EMS-114", mod: 1.6, rating: 0, opiniones: [] },
    { lat: 37.3551, lng: -5.9712, nombre: "Fuente Barriada de Bami (Plaza Central)", estado: "Operativa", ref: "EMS-115", mod: 1.2, rating: 0, opiniones: [] },
    { lat: 37.3695, lng: -5.9601, nombre: "Fuente Avenida de la Paz", estado: "Operativa", ref: "EMS-116", mod: 2.2, rating: 0, opiniones: [] },
    { lat: 37.3621, lng: -5.9510, nombre: "Fuente Polígono Sur (Calle Esmeralda)", estado: "Operativa", ref: "EMS-117", mod: 1.8, rating: 0, opiniones: [] },
    { lat: 37.3330, lng: -5.9710, nombre: "Fuente Av. de Bellavista (Hospital de Valme)", estado: "Operativa", ref: "EMS-118", mod: 1.5, rating: 0, opiniones: [] },
    { lat: 37.4088, lng: -5.9320, nombre: "Fuente Av. Altamira (Sevilla Este)", estado: "Operativa", ref: "EMS-119", mod: 1.9, rating: 0, opiniones: [] },
    { lat: 37.3999, lng: -5.9385, nombre: "Fuente Av. de la Aeronáutica", estado: "Operativa", ref: "EMS-120", mod: 2.0, rating: 0, opiniones: [] },
    
    // === METROPOLITANAS / ALREDEDORES CONECTADOS (Fuentes 99 a 102) ===
    { lat: 37.3915, lng: -6.0250, nombre: "Fuente Plaza de España (Camas - Alrededores)", estado: "Operativa", ref: "EMS-201", mod: 1.6, rating: 0, opiniones: [] },
    { lat: 37.3761, lng: -6.0299, nombre: "Fuente Parque Olivar de Zaudín (Tomares - Alrededores)", estado: "Operativa", ref: "EMS-202", mod: -2.0, rating: 0, opiniones: [] },
    { lat: 37.3592, lng: -6.0210, nombre: "Fuente Av. de América (San Juan de Aznalfarache)", estado: "Operativa", ref: "EMS-203", mod: 1.3, rating: 0, opiniones: [] },
    { lat: 37.4290, lng: -6.0110, nombre: "Fuente Accesos Parque Alamillo (Santiponce/Algaba)", estado: "Operativa", ref: "EMS-204", mod: -1.7, rating: 0, opiniones: [] }
];

// Recuperar opiniones desde el LocalStorage si existen
const opinionesGuardadas = JSON.parse(localStorage.getItem("historial_opiniones")) || {};
datosFuentes.forEach(fuente => {
    if(opinionesGuardadas[fuente.ref]) {
        fuente.opiniones = opinionesGuardadas[fuente.ref];
        const suma = fuente.opiniones.reduce((acc, op) => acc + op.estrellas, 0);
        fuente.rating = fuente.opiniones.length > 0 ? Math.round(suma / fuente.opiniones.length) : 0;
    }
});

// 3. MATRIZ BASE URBANA EXPANDIDA
const matrizCalorBase = [
    [37.3886, -5.9954, 0.95], [37.3890, -5.9930, 0.92], [37.3931, -5.9917, 0.95],
    [37.3908, -5.9905, 0.90], [37.3857, -5.9931, 0.88], [37.3950, -5.9940, 0.91],
    [37.3970, -5.9915, 0.89], [37.3932, -5.9896, 0.93], [37.4018, -5.9893, 0.87],
    [37.3912, -5.9934, 0.94], [37.3875, -5.9890, 0.86], [37.3835, -5.9945, 0.90],
    [37.3824, -5.9695, 0.99], [37.3833, -5.9748, 0.96], [37.3880, -5.9765, 0.92],
    [37.3810, -5.9750, 0.94], [37.3850, -5.9710, 0.97], [37.3900, -5.9730, 0.91],
    [37.3920, -5.9770, 0.88], [37.3955, -5.9772, 0.85], [37.3780, -5.9720, 0.93],
    [37.3765, -5.9702, 0.91], [37.3980, -5.9750, 0.89], [37.3854, -6.0028, 0.88],
    [37.3845, -6.0062, 0.91], [37.3830, -6.0105, 0.89], [37.3820, -6.0040, 0.85],
    [37.3762, -6.0001, 0.88], [37.3740, -6.0015, 0.86], [37.4042, -5.9885, 0.89],
    [37.3965, -5.9650, 0.92], [37.4000, -5.9680, 0.90], [37.3685, -5.9730, 0.89],
    [37.4049, -5.9731, 0.93], [37.4111, -5.9842, 0.98], [37.3695, -5.9601, 0.94],
    [37.3621, -5.9510, 0.92], [37.3551, -5.9712, 0.87], [37.4055, -5.9450, 0.96],
    [37.4110, -5.9520, 0.94], [37.4088, -5.9320, 0.92], [37.3999, -5.9385, 0.95],
    [37.4190, -5.9641, 0.91], [37.4251, -5.9602, 0.89], [37.4150, -5.9785, 0.90],
    [37.3290, -5.9780, 0.88], [37.3330, -5.9710, 0.89], [37.3610, -5.9821, 0.86],
    [37.3915, -6.0250, 0.85], [37.3592, -6.0210, 0.88], [37.3745, -5.9882, 0.10],
    [37.3712, -5.9860, 0.08], [37.3772, -5.9868, 0.15], [37.3815, -5.9890, 0.20],
    [37.3842, -5.9828, 0.14], [37.4095, -5.9750, 0.15], [37.4130, -5.9710, 0.12],
    [37.4172, -6.0003, 0.14], [37.4290, -6.0110, 0.08], [37.3795, -6.0075, 0.18],
    [37.3780, -6.0110, 0.12], [37.4145, -5.9410, 0.15], [37.3761, -6.0299, 0.11],
    [37.4285, -5.9660, 0.16], [37.3890, -5.9990, 0.11], [37.3750, -5.9940, 0.10]
];

// =========================================================================
// RENDERIZADO DE MARCADORES (Limpio: sin bindPopup nativos conflictivos)
// =========================================================================
function inicializarMarcadoresFijos() {
    grupoFuentes.clearLayers();
    
    datosFuentes.forEach(fuente => {
        const marcador = L.marker([fuente.lat, fuente.lng]).addTo(grupoFuentes);
        
        // Control total e inalterable desde el click
        marcador.on('click', function() {
            abrirPopupFuente(fuente, false);
        });
    });
}

// =========================================================================
// CONSTRUCTOR ÚNICO Y DINÁMICO DE POPUPS (Previene bloqueos del mapa)
// =========================================================================
function generarContenidoPopupHTML(fuente, temperaturaCiudad, textoTemporal = "", notaTemporal = 5) {
    const tempMicroclima = (temperaturaCiudad + fuente.mod).toFixed(1);
    
    let colorTermometro = "darkorange";
    if (tempMicroclima > 35) colorTermometro = "red";
    else if (tempMicroclima < 26) colorTermometro = "blue";

    let listaOpinionesHTML = "";
    if (fuente.opiniones && fuente.opiniones.length > 0) {
        listaOpinionesHTML = fuente.opiniones.map(o => `• <span style="color:#005c53; font-weight:bold;">${o.user}</span> [${o.estrellas}★]: ${o.texto}`).join("<br>");
    } else {
        listaOpinionesHTML = "<i>Sin opiniones. ¡Sé el primero en valorar!</i>";
    }

    let areaFormulario = "";
    if (usuarioActivo) {
        areaFormulario = `
            <div style="margin: 4px 0; display:flex; gap:5px; font-size:11px; align-items:center;">
                <b>Tu nota:</b>
                <select id="select-estrellas-${fuente.ref}" style="font-size:11px; padding:1px;">
                    <option value="5" ${notaTemporal == 5 ? 'selected' : ''}>5 ★ (Excelente)</option>
                    <option value="4" ${notaTemporal == 4 ? 'selected' : ''}>4 ★ (Buena)</option>
                    <option value="3" ${notaTemporal == 3 ? 'selected' : ''}>3 ★ (Normal)</option>
                    <option value="2" ${notaTemporal == 2 ? 'selected' : ''}>2 ★ (Regular)</option>
                    <option value="1" ${notaTemporal == 1 ? 'selected' : ''}>1 ★ (Mala)</option>
                </select>
            </div>
            <textarea id="texto-resena-${fuente.ref}" style="width:100%; font-size:11px; border:1px solid #ccc; border-radius:3px; margin-top:2px; box-sizing:border-box;" rows="2" placeholder="Escribe tu reseña...">${textoTemporal}</textarea>
            <button style="background:#005c53; color:white; border:none; padding:3px; border-radius:3px; cursor:pointer; font-size:11px; width:100%; margin-top:2px; font-weight:bold;" onclick="publicarComentario('${fuente.ref}')">Publicar Reseña</button>
        `;
    } else {
        areaFormulario = `<p style="color:#cc0000; font-size:10px; font-style:italic; margin:4px 0; text-align:center;">⚠️ Inicia sesión en el panel de telemetría lateral para opinar.</p>`;
    }

    const estrellasMedia = fuente.rating > 0 ? '⭐'.repeat(fuente.rating) + ` (${fuente.rating}/5)` : 'Sin calificar';

    return `
        <div class='leaflet-popup-content-header'>💧 ${fuente.nombre}</div>
        <b>Código Emasesa:</b> ${fuente.ref}<br>
        <b>Estado:</b> <span style="color:${fuente.estado === 'Operativa' ? 'green' : 'red'}; font-weight:bold;">${fuente.estado}</span><br>
        <b>Temp. Microclima:</b> <span style="color: ${colorTermometro}; font-weight:bold;">${tempMicroclima}°C</span><br>
        <b>Nota Media Comunidad:</b> <span style="color:#d4af37; font-weight:bold; font-size:11px;">${estrellasMedia}</span><br>
        
        <div style="margin-top:6px; border-top:1px dashed #ccc; padding-top:4px;">
            ${areaFormulario}
            <div style="max-height:60px; overflow-y:auto; background:#fdfdfd; padding:4px; border-radius:3px; font-size:10px; margin-top:4px; border:1px solid #eee; line-height:12px;">
                <b>Historial de Reseñas (${fuente.opiniones ? fuente.opiniones.length : 0}):</b><br>
                ${listaOpinionesHTML}
            </div>
        </div>
    `;
}

function abrirPopupFuente(fuente, conservarEntradas = false) {
    let textoEscrito = "";
    let notaSeleccionada = 5;
    const ultimaTempBase = parseFloat(localStorage.getItem("ultima_temp_base") || "30.0");

    if (conservarEntradas) {
        const inputTexto = document.getElementById(`texto-resena-${fuente.ref}`);
        const inputNota = document.getElementById(`select-estrellas-${fuente.ref}`);
        if (inputTexto) textoEscrito = inputTexto.value;
        if (inputNota) notaSeleccionada = parseInt(inputNota.value);
    }

    const htmlFinal = generarContenidoPopupHTML(fuente, ultimaTempBase, textoEscrito, notaSeleccionada);

    // Si el popup de esta fuente ya está visible, actualizamos su contenido en vivo sin cerrarlo
    if (popupActivo && mapa.hasLayer(popupActivo) && fuentePopupActiva === fuente.ref) {
        popupActivo.setContent(htmlFinal);
    } else {
        // Si no, creamos una ventana de popup flotante controlada e independiente
        popupActivo = L.popup({ autoClose: true, closeOnClick: true })
            .setLatLng([fuente.lat, fuente.lng])
            .setContent(htmlFinal)
            .openOn(mapa);
        fuentePopupActiva = fuente.ref;
    }
}

// =========================================================================
// FUNCIÓN DE CÁLCULO Y TELEMETRÍA (Llamada EXCLUSIVA al iniciar/cerrar sesión)
// =========================================================================
function ejecutarCalculoYTelemetria() {
    const urlClima = "https://api.open-meteo.com/v1/forecast?latitude=37.3891&longitude=-5.9845&current=temperature_2m&_nocache=" + Date.now();

    fetch(urlClima)
        .then(response => response.json())
        .then(data => {
            const tempBaseAPI = data.current.temperature_2m;
            const fluctuacionEnVivo = (Math.random() * 1.2) - 0.6;
            const tempActual = tempBaseAPI + fluctuacionEnVivo;

            localStorage.setItem("ultima_temp_base", tempActual);

            // Refrescar de forma aislada el popup actual si estuviera abierto
            if (popupActivo && fuentePopupActiva && mapa.hasLayer(popupActivo)) {
                const fuenteAsociada = datosFuentes.find(f => f.ref === fuentePopupActiva);
                if (fuenteAsociada) {
                    abrirPopupFuente(fuenteAsociada, true);
                }
            }

            // Reajustar mapa de calor
            const factorTemperatura = tempActual / 35;
            const puntosCalorDinamicos = matrizCalorBase.map(punto => {
                return [punto[0], punto[1], punto[2] * factorTemperatura];
            });

            if (!capaCalor) {
                capaCalor = L.heatLayer(puntosCalorDinamicos, {
                    radius: 80, blur: 38, maxZoom: 14,
                    gradient: {0.2: 'blue', 0.4: 'cyan', 0.6: 'lime', 0.8: 'yellow', 1.0: 'red'}
                }).addTo(mapa);
            } else {
                capaCalor.setLatLngs(puntosCalorDinamicos);
            }

            if (!controlCapas) {
                controlCapas = L.control.layers(null, {
                    "📍 Fuentes (Emasesa)": grupoFuentes,
                    "🔥 Mapa Térmico": capaCalor
                }, { collapsed: false }).addTo(mapa);
            }

            actualizarInterfazLateral(tempActual);
        })
        .catch(error => {
            console.error("Error en cálculo de telemetría:", error);
            const tempFallback = parseFloat(localStorage.getItem("ultima_temp_base") || "30.0");
            actualizarInterfazLateral(tempFallback);
        });
}

function actualizarInterfazLateral(tempActual) {
    if (infoControl) { mapa.removeControl(infoControl); }
    infoControl = L.control({ position: 'topleft' });
    infoControl.onAdd = function () {
        const div = L.DomUtil.create('div', 'info-temperatura');
        div.style.padding = '10px'; div.style.background = 'rgba(255,255,255,0.9)';
        div.style.boxShadow = '0 0 15px rgba(0,0,0,0.2)'; div.style.borderRadius = '5px';
        div.style.fontFamily = 'Arial, sans-serif'; div.style.fontSize = '12px';

        let botonSesionHTML = "";
        if (usuarioActivo) {
            botonSesionHTML = `<span style="color:blue; font-weight:bold;">👤 ${usuarioActivo}</span> <button style="margin-left:5px; font-size:10px; cursor:pointer;" onclick="desconectarUsuario()">[Salir]</button>`;
        } else {
            botonSesionHTML = `<button style="font-size:11px; cursor:pointer; font-weight:bold; color:#005c53;" onclick="conectarUsuario()">Inicia Sesión / Regístrate</button>`;
        }

        div.innerHTML = `
            <h4 style="margin: 0 0 5px 0; color: #005c53;">📊 Telemetría en Vivo</h4>
            <b>Temp. Central Ciudad:</b> ${tempActual.toFixed(1)}°C<br>
            <b>Sensores Conectados:</b> <span style="color: green;">🟢 ${datosFuentes.length} Nodos</span><br>
            <b>Perfil:</b> ${botonSesionHTML}<br>
            <small style="color: #666; font-style: italic;">Sensores estables.</small>
        `;
        return div;
    };
    infoControl.addTo(mapa);
}

function bucleFondoSegundos() {
    const tempGuardada = parseFloat(localStorage.getItem("ultima_temp_base") || "30.0");
    actualizarInterfazLateral(tempGuardada);
}

// =========================================================================
// PUBLICAR COMENTARIOS (Solución definitiva al bloqueo del mapa)
// =========================================================================
function publicarComentario(referenciaFuente) {
    if (!usuarioActivo) return;

    const selectNota = document.getElementById(`select-estrellas-${referenciaFuente}`);
    const textareaTexto = document.getElementById(`texto-resena-${referenciaFuente}`);

    const estrellas = selectNota ? parseInt(selectNota.value) : 5;
    const texto = textareaTexto ? textareaTexto.value.trim() : "";

    if (texto === "") {
        alert("Por favor, escribe un comentario antes de enviar.");
        return;
    }

    const fuente = datosFuentes.find(f => f.ref === referenciaFuente);
    if (fuente) {
        fuente.opiniones.unshift({ user: usuarioActivo, estrellas: estrellas, texto: texto });

        const suma = fuente.opiniones.reduce((acc, o) => acc + o.estrellas, 0);
        fuente.rating = Math.round(suma / fuente.opiniones.length);

        const baseTotalOpiniones = JSON.parse(localStorage.getItem("historial_opiniones")) || {};
        baseTotalOpiniones[referenciaFuente] = fuente.opiniones;
        localStorage.setItem("historial_opiniones", JSON.stringify(baseTotalOpiniones));

        // SOLUCIÓN CRÍTICA: Postponemos la actualización visual 50ms para permitir 
        // que el hilo del evento click del navegador termine de propagarse de forma nativa.
        setTimeout(() => {
            if (popupActivo && fuentePopupActiva === referenciaFuente && mapa.hasLayer(popupActivo)) {
                const ultimaTempBase = parseFloat(localStorage.getItem("ultima_temp_base") || "30.0");
                const htmlActualizado = generarContenidoPopupHTML(fuente, ultimaTempBase, "", 5);
                popupActivo.setContent(htmlActualizado);
            }
        }, 50);
    }
}

// =========================================================================
// GESTIÓN DE SESIÓN CON TRIGGER DE CÁLCULO INMEDIATO
// =========================================================================
function conectarUsuario() {
    const nombre = prompt("Introduce tu nombre de usuario para Registrarte o Iniciar Sesión:");
    if (nombre && nombre.trim() !== "") {
        usuarioActivo = nombre.trim();
        localStorage.setItem("usuario_fuentealdia", usuarioActivo);
        ejecutarCalculoYTelemetria(); 
    }
}

function desconectarUsuario() {
    localStorage.removeItem("usuario_fuentealdia");
    usuarioActivo = null;
    ejecutarCalculoYTelemetria(); 
}

// =========================================================================
// ARRANQUE AUTOMÁTICO DE LA APLICACIÓN
// =========================================================================
inicializarMarcadoresFijos();
ejecutarCalculoYTelemetria();
setInterval(bucleFondoSegundos, 4000);