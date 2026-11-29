// Lugares reales de Cuernavaca y alrededores, descargados de OpenStreetMap
// (© colaboradores de OpenStreetMap, licencia ODbL) el 2026-11-29.
// Salud: solo servicios PÚBLICOS. "acceso" indica quién puede atenderse:
//   gratuito          → toda la población, sin seguro (Servicios de Salud / IMSS-Bienestar)
//   cruzroja          → urgencias para toda la población (puede pedir cuota de recuperación)
//   derechohabientes  → afiliados a IMSS, ISSSTE o SEDENA (en urgencia grave atienden a cualquiera)
// Los hospitales y clínicas privados se excluyeron a propósito.
const LUGARES_BASE = [
 {
  "nombre": "CAPASITS Cuernavaca",
  "tipo": "clinic",
  "acceso": "gratuito",
  "lat": 18.935514,
  "lng": -99.232827,
  "sub": "VIH e ITS",
  "tel": "+52 777 311 7057"
 },
 {
  "nombre": "Centro de Salud \"Lázaro Cárdenas\"",
  "tipo": "clinic",
  "acceso": "gratuito",
  "lat": 18.841036,
  "lng": -99.241541
 },
 {
  "nombre": "Centro de Salud Chamilpa",
  "tipo": "clinic",
  "acceso": "gratuito",
  "lat": 18.976376,
  "lng": -99.239771,
  "direccion": "Avenida Defensa Nacional, Cuernavaca",
  "tel": "+52 777 102 3924"
 },
 {
  "nombre": "Centro de Salud La Joya",
  "tipo": "clinic",
  "acceso": "gratuito",
  "lat": 18.888362,
  "lng": -99.121875
 },
 {
  "nombre": "Centro de Salud La Nopalera",
  "tipo": "clinic",
  "acceso": "gratuito",
  "lat": 18.828484,
  "lng": -99.244976,
  "direccion": "Insurgentes, Rubén Jaramillo"
 },
 {
  "nombre": "Centro de Salud Plan de Ayala",
  "tipo": "clinic",
  "acceso": "gratuito",
  "lat": 18.931355,
  "lng": -99.253927
 },
 {
  "nombre": "Centro de Salud Tejalpa, Modulo 9.",
  "tipo": "clinic",
  "acceso": "gratuito",
  "lat": 18.899196,
  "lng": -99.16444
 },
 {
  "nombre": "Centro de Salud Tlaltenango",
  "tipo": "clinic",
  "acceso": "gratuito",
  "lat": 18.941808,
  "lng": -99.241419,
  "urgencias": true
 },
 {
  "nombre": "Centro de atención primaria en Adicciones",
  "tipo": "clinic",
  "acceso": "gratuito",
  "lat": 18.899534,
  "lng": -99.164474,
  "sub": "Adicciones"
 },
 {
  "nombre": "Centro de salud Tetlama",
  "tipo": "clinic",
  "acceso": "gratuito",
  "lat": 18.828371,
  "lng": -99.284568
 },
 {
  "nombre": "Unidad Medica Familiar 23 IMSS",
  "tipo": "clinic",
  "acceso": "derechohabientes",
  "lat": 18.920128,
  "lng": -99.163583,
  "inst": "IMSS"
 },
 {
  "nombre": "Unidad Médica SSM",
  "tipo": "clinic",
  "acceso": "gratuito",
  "lat": 18.847845,
  "lng": -99.260964
 },
 {
  "nombre": "Unidad de Medicina Familiar No. 20",
  "tipo": "clinic",
  "acceso": "derechohabientes",
  "lat": 18.91807,
  "lng": -99.23395,
  "inst": "IMSS",
  "direccion": "Boulevard Licenciado Benito Juárez 18, Cuernavaca",
  "tel": "+52 777 312 3018"
 },
 {
  "nombre": "Unidad de Medicina Familiar No.3",
  "tipo": "clinic",
  "acceso": "derechohabientes",
  "lat": 18.882411,
  "lng": -99.177125,
  "inst": "IMSS"
 },
 {
  "nombre": "Bomberos Civac",
  "tipo": "fire_station",
  "sub": "Bomberos",
  "lat": 18.910925,
  "lng": -99.180756
 },
 {
  "nombre": "Estación de Bomberos",
  "tipo": "fire_station",
  "sub": "Bomberos",
  "lat": 18.933516,
  "lng": -99.195496
 },
 {
  "nombre": "Estación de Bomberos de Cuernavaca",
  "tipo": "fire_station",
  "sub": "Bomberos",
  "lat": 18.953839,
  "lng": -99.2454
 },
 {
  "nombre": "Cruz Roja Cuernavaca",
  "tipo": "hospital",
  "acceso": "cruzroja",
  "lat": 18.930638,
  "lng": -99.210642,
  "sub": "Urgencias y ambulancias"
 },
 {
  "nombre": "Hospital Comunitario de Temixco",
  "tipo": "hospital",
  "acceso": "gratuito",
  "lat": 18.837067,
  "lng": -99.239298,
  "urgencias": true
 },
 {
  "nombre": "Hospital Dr. Carlos Calero Elourdy",
  "tipo": "hospital",
  "acceso": "derechohabientes",
  "lat": 18.929453,
  "lng": -99.240833,
  "inst": "ISSSTE",
  "urgencias": true
 },
 {
  "nombre": "Hospital General de Cuernavaca \"Dr. José G. Parres\"",
  "tipo": "hospital",
  "acceso": "gratuito",
  "lat": 18.935901,
  "lng": -99.233074,
  "direccion": "Avenida Domingo Diez, Cuernavaca",
  "urgencias": true
 },
 {
  "nombre": "Hospital Militar de Zona",
  "tipo": "hospital",
  "acceso": "derechohabientes",
  "lat": 18.961769,
  "lng": -99.238961,
  "inst": "SEDENA",
  "direccion": "Avenida Domingo Diez, Cuernavaca"
 },
 {
  "nombre": "Hospital de Alta Especialidad \"Centenario de la Revolución\" ISSSTE",
  "tipo": "hospital",
  "acceso": "derechohabientes",
  "lat": 18.847425,
  "lng": -99.197693,
  "inst": "ISSSTE"
 },
 {
  "nombre": "Hospital del Niño y Adolescente Morelense",
  "tipo": "hospital",
  "acceso": "gratuito",
  "lat": 18.844253,
  "lng": -99.202422,
  "sub": "Pediatría"
 },
 {
  "nombre": "IMSS Hospital General Regional 1",
  "tipo": "hospital",
  "acceso": "derechohabientes",
  "lat": 18.922501,
  "lng": -99.205462,
  "inst": "IMSS",
  "direccion": "Plan de Ayala 1201, Cuernavaca",
  "tel": "+52 777 315 5000",
  "urgencias": true
 },
 {
  "nombre": "Centro de Desarrollo Infantil Palacio de Justicia",
  "tipo": "justicia",
  "sub": "Juzgados",
  "lat": 18.920896,
  "lng": -99.2314
 },
 {
  "nombre": "Centro de Justicia Para Las Mujeres",
  "tipo": "justicia",
  "sub": "Atención a mujeres",
  "lat": 18.900503,
  "lng": -99.231091
 },
 {
  "nombre": "Fiscalía General del Estado",
  "tipo": "justicia",
  "sub": "Fiscalía",
  "lat": 18.92161,
  "lng": -99.201043
 },
 {
  "nombre": "Fiscalía General del Estado de Morelos",
  "tipo": "justicia",
  "sub": "Fiscalía",
  "lat": 18.954831,
  "lng": -99.245946,
  "direccion": "Blv. Gral. Emilio Zapata 803, Cuernavaca"
 },
 {
  "nombre": "Palacio de justicia",
  "tipo": "justicia",
  "sub": "Juzgados",
  "lat": 18.921097,
  "lng": -99.232564
 },
 {
  "nombre": "C5 MORELOS",
  "tipo": "police",
  "sub": "Centro de mando C5",
  "lat": 18.84224,
  "lng": -99.199447
 },
 {
  "nombre": "Comandancia Emiliano Zapata",
  "tipo": "police",
  "sub": "Policía",
  "lat": 18.806115,
  "lng": -99.195488
 },
 {
  "nombre": "Delegación Miguel Hidalgo",
  "tipo": "police",
  "sub": "Policía",
  "lat": 18.928688,
  "lng": -99.191056
 },
 {
  "nombre": "Módulo de Atención Ciudadana Policía Turística",
  "tipo": "police",
  "sub": "Policía",
  "lat": 18.921637,
  "lng": -99.233832
 },
 {
  "nombre": "Policía Emiliano Zapata",
  "tipo": "police",
  "sub": "Policía",
  "lat": 18.866563,
  "lng": -99.209595
 },
 {
  "nombre": "Policía Federal",
  "tipo": "police",
  "sub": "Policía",
  "lat": 18.921937,
  "lng": -99.202001
 },
 {
  "nombre": "Proteccion Civil Jiutepec",
  "tipo": "police",
  "sub": "Protección Civil",
  "lat": 18.879985,
  "lng": -99.167087,
  "direccion": "Par Vial Lázaro Cárdenas 154, Jiutepec",
  "tel": "+52 777 321 4985"
 },
 {
  "nombre": "Protección Civil Temixco",
  "tipo": "police",
  "sub": "Protección Civil",
  "lat": 18.82992,
  "lng": -99.239416,
  "direccion": "Calle Leyes de Reforma, Ruben Jaramillo"
 },
 {
  "nombre": "Secretaría de Seguridad Pública (Zona Centro Norte)",
  "tipo": "police",
  "sub": "Policía",
  "lat": 18.884615,
  "lng": -99.123335
 },
 {
  "nombre": "Secretraria Ejecutiva, Administrativa y de Proteccion Ciudadana de Temixco",
  "tipo": "police",
  "sub": "Policía",
  "lat": 18.836375,
  "lng": -99.228836,
  "direccion": "Nicolás Bravo 22, Temixco"
 },
 {
  "nombre": "Sector Del. Civac",
  "tipo": "police",
  "sub": "Policía",
  "lat": 18.915276,
  "lng": -99.164967
 },
 {
  "nombre": "Seguridad Publica Temixco",
  "tipo": "police",
  "sub": "Policía",
  "lat": 18.835942,
  "lng": -99.228706,
  "direccion": "Calle El Rayo 320c, Temixco"
 },
 {
  "nombre": "Transito de Cuernavaca",
  "tipo": "police",
  "sub": "Tránsito",
  "lat": 18.966407,
  "lng": -99.245471
 },
 {
  "nombre": "DIF Cuernavaca",
  "tipo": "social",
  "sub": "Apoyo familiar",
  "lat": 18.953733,
  "lng": -99.243571
 }
];

// Espacios comunitarios públicos (bibliotecas, centros culturales,
// centros de desarrollo comunitario y deportivos) para "Comunidad".
const ESPACIOS_COMUNIDAD = [
 {
  "nombre": "Amoxcalco",
  "tipo": "biblioteca",
  "lat": 18.979975,
  "lng": -99.236472
 },
 {
  "nombre": "Biblioteca",
  "tipo": "biblioteca",
  "lat": 18.850619,
  "lng": -99.200687
 },
 {
  "nombre": "Biblioteca 17 de Abril",
  "tipo": "biblioteca",
  "lat": 18.918122,
  "lng": -99.191989
 },
 {
  "nombre": "Biblioteca Central",
  "tipo": "biblioteca",
  "lat": 18.983648,
  "lng": -99.239361,
  "direccion": "Avenida Universidad 1001, Cuernavaca",
  "tel": "+52 777 329 7000"
 },
 {
  "nombre": "Biblioteca Infantil",
  "tipo": "biblioteca",
  "lat": 18.918342,
  "lng": -99.193393
 },
 {
  "nombre": "Biblioteca Pública Municipal Dr. José Félix Frías Sánchez",
  "tipo": "biblioteca",
  "lat": 18.929587,
  "lng": -99.231966,
  "tel": "+52 777 314 0829"
 },
 {
  "nombre": "Biblioteca Pública Municipal Eliseo Aragón Benítez",
  "tipo": "biblioteca",
  "lat": 18.848933,
  "lng": -99.224627,
  "direccion": "Venustiano Carranza S/N, Temixco",
  "tel": "+52 777 325 3472"
 },
 {
  "nombre": "Biblioteca Pública Municipal Ing. Juan Dubernard Ch.",
  "tipo": "biblioteca",
  "lat": 18.926596,
  "lng": -99.217558,
  "direccion": "Parque del Venado S/N, Cuernavaca",
  "tel": "+52 777 316 0417"
 },
 {
  "nombre": "Centro de Desarrollo Comunitario los Chocolates",
  "tipo": "comunitario",
  "lat": 18.932893,
  "lng": -99.242813
 },
 {
  "nombre": "DIF Cuernavaca",
  "tipo": "comunitario",
  "lat": 18.953733,
  "lng": -99.243571
 },
 {
  "nombre": "Casa de cultura",
  "tipo": "cultura",
  "lat": 18.895191,
  "lng": -99.174833
 },
 {
  "nombre": "Casa del Pueblo",
  "tipo": "cultura",
  "lat": 18.923857,
  "lng": -99.235906,
  "direccion": "Calle Mariano Matamoros 10"
 },
 {
  "nombre": "Centro Cultural Comunitario La Estación",
  "tipo": "cultura",
  "lat": 18.930962,
  "lng": -99.227637
 },
 {
  "nombre": "Centro Cultural Teopanzolco",
  "tipo": "cultura",
  "lat": 18.930521,
  "lng": -99.223406,
  "direccion": "Calle Río Balsas 22, Cuernavaca",
  "tel": "+52 777 454 5944"
 },
 {
  "nombre": "Alberca semiolímpica",
  "tipo": "deporte",
  "lat": 18.851593,
  "lng": -99.20221
 },
 {
  "nombre": "Campos deportivos los Pericos",
  "tipo": "deporte",
  "lat": 18.897209,
  "lng": -99.15988,
  "direccion": "Real de Yautepec esq. Av. Deportista s/n"
 },
 {
  "nombre": "Canchas de usos multiples",
  "tipo": "deporte",
  "lat": 18.924775,
  "lng": -99.248474,
  "direccion": "Avenida de Paraíso, Alta Vista"
 },
 {
  "nombre": "Centro Acuático Emiliano Zapata",
  "tipo": "deporte",
  "lat": 18.810673,
  "lng": -99.197646
 },
 {
  "nombre": "Centro deportivo Ciudad Chapultepec",
  "tipo": "deporte",
  "lat": 18.92256,
  "lng": -99.185748
 },
 {
  "nombre": "Complejo deportivo",
  "tipo": "deporte",
  "lat": 18.850589,
  "lng": -99.202167
 },
 {
  "nombre": "POLIDEPORTIVO 1",
  "tipo": "deporte",
  "lat": 18.978997,
  "lng": -99.237176
 },
 {
  "nombre": "Polideportivo 2",
  "tipo": "deporte",
  "lat": 18.985283,
  "lng": -99.237727
 },
 {
  "nombre": "Unidad Deportiva Campestre",
  "tipo": "deporte",
  "lat": 18.893046,
  "lng": -99.17858
 },
 {
  "nombre": "Unidad Deportiva Miraval",
  "tipo": "deporte",
  "lat": 18.936594,
  "lng": -99.237442
 }
];
