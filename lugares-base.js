// Lugares reales de Cuernavaca y alrededores, descargados de OpenStreetMap
// (© colaboradores de OpenStreetMap, licencia ODbL) el 2026-11-29.
// Se muestran al instante y sin internet; si hay conexión, la app intenta
// actualizarlos en vivo. Para regenerar: consultar Overpass API con
// amenity=police|hospital|clinic|fire_station|courthouse en la zona.
const LUGARES_BASE = [
 {
  "nombre": "C5 MORELOS",
  "tipo": "c5",
  "lat": 18.84224,
  "lng": -99.199447
 },
 {
  "nombre": "CAPASITS Cuernavaca",
  "tipo": "clinic",
  "lat": 18.935514,
  "lng": -99.232827,
  "tel": "+52 777 311 7057; +52 777 311 6219"
 },
 {
  "nombre": "CROM Centro Radiológico Oral y Maxilofacial",
  "tipo": "clinic",
  "lat": 18.938755,
  "lng": -99.222798,
  "direccion": "Avenida Teopanzolco 408"
 },
 {
  "nombre": "Centro de Salud Chamilpa",
  "tipo": "clinic",
  "lat": 18.976376,
  "lng": -99.239771,
  "direccion": "Avenida Defensa Nacional",
  "tel": "+52 777 102 3924"
 },
 {
  "nombre": "Centro de Salud Plan de Ayala",
  "tipo": "clinic",
  "lat": 18.931355,
  "lng": -99.253927
 },
 {
  "nombre": "Centro de Salud Tejalpa, Modulo 9.",
  "tipo": "clinic",
  "lat": 18.899196,
  "lng": -99.16444
 },
 {
  "nombre": "Centro de atención primaria en Adicciones",
  "tipo": "clinic",
  "lat": 18.899534,
  "lng": -99.164474
 },
 {
  "nombre": "Dispensario Médico Nuestra Señora de Guadalupe",
  "tipo": "clinic",
  "lat": 18.931113,
  "lng": -99.253328
 },
 {
  "nombre": "Sanatorio Hidalgo",
  "tipo": "clinic",
  "lat": 18.920858,
  "lng": -99.235427
 },
 {
  "nombre": "Unidad Médica SSM",
  "tipo": "clinic",
  "lat": 18.847845,
  "lng": -99.260964
 },
 {
  "nombre": "Unidad de Medicina Familiar No. 20",
  "tipo": "clinic",
  "lat": 18.91807,
  "lng": -99.23395,
  "direccion": "Boulevard Licenciado Benito Juárez 18",
  "tel": "+52 777 312 3018"
 },
 {
  "nombre": "Vista Hermosa",
  "tipo": "clinic",
  "lat": 18.932154,
  "lng": -99.221206
 },
 {
  "nombre": "Bomberos Civac",
  "tipo": "fire_station",
  "lat": 18.910925,
  "lng": -99.180756
 },
 {
  "nombre": "Estación de Bomberos",
  "tipo": "fire_station",
  "lat": 18.933516,
  "lng": -99.195496
 },
 {
  "nombre": "Estación de Bomberos de Cuernavaca",
  "tipo": "fire_station",
  "lat": 18.953839,
  "lng": -99.2454
 },
 {
  "nombre": "Bellavista",
  "tipo": "hospital",
  "lat": 18.955728,
  "lng": -99.241854
 },
 {
  "nombre": "Centro de Salud \"Lázaro Cárdenas\"",
  "tipo": "hospital",
  "lat": 18.841036,
  "lng": -99.241541
 },
 {
  "nombre": "Centro de Salud Tlaltenango",
  "tipo": "hospital",
  "lat": 18.941808,
  "lng": -99.241419,
  "horario": "24 horas"
 },
 {
  "nombre": "Centro médico",
  "tipo": "hospital",
  "lat": 18.921077,
  "lng": -99.182614
 },
 {
  "nombre": "Clinica San Diego",
  "tipo": "hospital",
  "lat": 18.942769,
  "lng": -99.210016
 },
 {
  "nombre": "Cruz Roja Cuernavaca",
  "tipo": "hospital",
  "lat": 18.930638,
  "lng": -99.210642
 },
 {
  "nombre": "Cuernavaca Medical Clinic",
  "tipo": "hospital",
  "lat": 18.917192,
  "lng": -99.219669,
  "direccion": "Avenida Gustavo Díaz Ordaz 21"
 },
 {
  "nombre": "Henry Dunant",
  "tipo": "hospital",
  "lat": 18.929925,
  "lng": -99.210894
 },
 {
  "nombre": "Hospital Dr. Carlos Calero Elourdy",
  "tipo": "hospital",
  "lat": 18.929453,
  "lng": -99.240833
 },
 {
  "nombre": "Hospital General de Cuernavaca \"Dr. José G. Parres\"",
  "tipo": "hospital",
  "lat": 18.935901,
  "lng": -99.233074,
  "direccion": "Avenida Domingo Diez"
 },
 {
  "nombre": "Hospital Militar de Zona",
  "tipo": "hospital",
  "lat": 18.961769,
  "lng": -99.238961,
  "direccion": "Avenida Domingo Diez"
 },
 {
  "nombre": "Hospital Morelos",
  "tipo": "hospital",
  "lat": 18.917383,
  "lng": -99.210775
 },
 {
  "nombre": "Hospital de Alta Especialidad \"Centenario de la Revolución\" ISSSTE",
  "tipo": "hospital",
  "lat": 18.847425,
  "lng": -99.197693
 },
 {
  "nombre": "Hospital del Niño y Adolescente Morelense",
  "tipo": "hospital",
  "lat": 18.844253,
  "lng": -99.202422
 },
 {
  "nombre": "IMSS Hospital General Regional 1",
  "tipo": "hospital",
  "lat": 18.922501,
  "lng": -99.205462,
  "direccion": "Plan de Ayala 1201",
  "tel": "+52 777 315 5000"
 },
 {
  "nombre": "Inovamed",
  "tipo": "hospital",
  "lat": 18.940143,
  "lng": -99.236966
 },
 {
  "nombre": "Unidad Medica Familiar 23 IMSS",
  "tipo": "hospital",
  "lat": 18.920128,
  "lng": -99.163583
 },
 {
  "nombre": "Unidad de Medicina Familiar No.3",
  "tipo": "hospital",
  "lat": 18.882411,
  "lng": -99.177125
 },
 {
  "nombre": "Centro de Justicia Para Las Mujeres",
  "tipo": "justicia",
  "lat": 18.900503,
  "lng": -99.231091
 },
 {
  "nombre": "Fiscalía General del Estado",
  "tipo": "justicia",
  "lat": 18.92161,
  "lng": -99.201043
 },
 {
  "nombre": "Fiscalía General del Estado de Morelos",
  "tipo": "justicia",
  "lat": 18.954831,
  "lng": -99.245946,
  "direccion": "Blv. Gral. Emilio Zapata 803"
 },
 {
  "nombre": "Palacio de justicia",
  "tipo": "justicia",
  "lat": 18.921097,
  "lng": -99.232564
 },
 {
  "nombre": "Poder Judicial de la Federación",
  "tipo": "justicia",
  "lat": 18.932873,
  "lng": -99.193396
 },
 {
  "nombre": "Delegación Miguel Hidalgo",
  "tipo": "police",
  "lat": 18.928688,
  "lng": -99.191056
 },
 {
  "nombre": "Módulo de Atención Ciudadana Policía Turística",
  "tipo": "police",
  "lat": 18.921637,
  "lng": -99.233832
 },
 {
  "nombre": "Policía Emiliano Zapata",
  "tipo": "police",
  "lat": 18.866563,
  "lng": -99.209595
 },
 {
  "nombre": "Policía Federal",
  "tipo": "police",
  "lat": 18.921937,
  "lng": -99.202001
 },
 {
  "nombre": "Proteccion Civil Jiutepec",
  "tipo": "police",
  "lat": 18.879985,
  "lng": -99.167087,
  "direccion": "Par Vial Lázaro Cárdenas 154",
  "tel": "+52 777 321 4985"
 },
 {
  "nombre": "Sector Del. Civac",
  "tipo": "police",
  "lat": 18.915276,
  "lng": -99.164967
 },
 {
  "nombre": "Transito de Cuernavaca",
  "tipo": "police",
  "lat": 18.966407,
  "lng": -99.245471
 },
 {
  "nombre": "BAMX",
  "tipo": "social",
  "lat": 18.957908,
  "lng": -99.245946
 },
 {
  "nombre": "DIF Cuernavaca",
  "tipo": "social",
  "lat": 18.953733,
  "lng": -99.243571
 }
];
