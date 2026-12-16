
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// ==================== 1. ESCENA, CÁMARA Y RENDERIZADOR ====================

const canvas = document.querySelector('#canvas');

if (!canvas) {
  throw new Error('No se encontró el elemento canvas en index.html');
}

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x88b7ab);
scene.fog = new THREE.FogExp2(0x88b7ab, 0.0085);

const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  260
);

camera.position.set(0, 6.5, 25);

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;

const controls = new OrbitControls(camera, renderer.domElement);

controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.maxPolarAngle = Math.PI / 2 - 0.03;
controls.minDistance = 2.5;
controls.maxDistance = 75;
controls.target.set(0, 2.5, 14);

// ==================== 2. ILUMINACIÓN ====================

const luzHemi = new THREE.HemisphereLight(
  0xe0f7ff,
  0x3a4d32,
  0.85
);

scene.add(luzHemi);

const luzSol = new THREE.DirectionalLight(0xfff1d6, 1.55);

luzSol.position.set(30, 45, 24);
luzSol.castShadow = true;
luzSol.shadow.mapSize.width = 2048;
luzSol.shadow.mapSize.height = 2048;

const dShadow = 42;

luzSol.shadow.camera.left = -dShadow;
luzSol.shadow.camera.right = dShadow;
luzSol.shadow.camera.top = dShadow;
luzSol.shadow.camera.bottom = -dShadow;
luzSol.shadow.bias = -0.0008;

scene.add(luzSol);

const focoKukulkan = new THREE.SpotLight(
  0xffb74d,
  48,
  32,
  Math.PI / 5,
  0.45,
  1.2
);

focoKukulkan.position.set(0, 18, -12);
focoKukulkan.target.position.set(0, 8, -18);

scene.add(focoKukulkan, focoKukulkan.target);

const focoJuegoPelota = new THREE.SpotLight(
  0x7ee8fa,
  38,
  26,
  Math.PI / 4,
  0.5,
  1.2
);

focoJuegoPelota.position.set(-19, 12, 5);
focoJuegoPelota.target.position.set(-19, 2.5, 0);

scene.add(focoJuegoPelota, focoJuegoPelota.target);

const focoCaracol = new THREE.PointLight(0x34d399, 20, 20, 1.35);

focoCaracol.position.set(19, 6.5, 0);
scene.add(focoCaracol);

// ==================== 3. TEXTURAS PROCEDURALES ====================

function crearTexturaPiedraCaliza() {
  const c = document.createElement('canvas');

  c.width = 512;
  c.height = 512;

  const ctx = c.getContext('2d');

  ctx.fillStyle = '#c4b89f';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 8500; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = Math.random() * 3 + 0.5;
    const tono = Math.random();

    if (tono < 0.45) {
      ctx.fillStyle = 'rgba(98, 89, 71, 0.25)';
    } else if (tono < 0.85) {
      ctx.fillStyle = 'rgba(235, 226, 206, 0.28)';
    } else {
      ctx.fillStyle = 'rgba(79, 104, 66, 0.18)';
    }

    ctx.fillRect(x, y, r, r);
  }

  ctx.strokeStyle = 'rgba(75, 67, 52, 0.42)';
  ctx.lineWidth = 3;

  const filas = 8;
  const altoFila = 512 / filas;

  for (let f = 0; f < filas; f++) {
    const y = f * altoFila;

    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();

    const offset = (f % 2) * 64;

    for (let x = offset; x < 512; x += 128) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + altoFila);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(c);

  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;

  return tex;
}

function crearTexturaSueloChichen() {
  const c = document.createElement('canvas');

  c.width = 512;
  c.height = 512;

  const ctx = c.getContext('2d');

  ctx.fillStyle = '#536843';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 10000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const w = Math.random() * 4 + 1;
    const p = Math.random();

    if (p < 0.42) {
      ctx.fillStyle = 'rgba(62, 82, 46, 0.35)';
    } else if (p < 0.78) {
      ctx.fillStyle = 'rgba(122, 109, 80, 0.28)';
    } else {
      ctx.fillStyle = 'rgba(142, 162, 102, 0.24)';
    }

    ctx.fillRect(x, y, w, w);
  }

  const tex = new THREE.CanvasTexture(c);

  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(18, 18);
  tex.colorSpace = THREE.SRGBColorSpace;

  return tex;
}

const texPiedra = crearTexturaPiedraCaliza();
const texSuelo = crearTexturaSueloChichen();

const matPiedra = new THREE.MeshStandardMaterial({
  map: texPiedra,
  bumpMap: texPiedra,
  bumpScale: 0.08,
  roughness: 0.84,
  metalness: 0.05
});

const matOroSolar = new THREE.MeshStandardMaterial({
  color: 0xf59e0b,
  roughness: 0.24,
  metalness: 0.88,
  emissive: 0x78350f,
  emissiveIntensity: 0.35
});

const matJade = new THREE.MeshStandardMaterial({
  color: 0x10b981,
  roughness: 0.2,
  metalness: 0.3,
  emissive: 0x065f46,
  emissiveIntensity: 0.45
});

const matObsidiana = new THREE.MeshStandardMaterial({
  color: 0x1f2937,
  roughness: 0.22,
  metalness: 0.75
});

// ==================== 4. GRAN PLAZA Y ANDADORES ====================

const piso = new THREE.Mesh(
  new THREE.PlaneGeometry(150, 150),
  new THREE.MeshStandardMaterial({
    map: texSuelo,
    roughness: 0.95
  })
);

piso.rotation.x = -Math.PI / 2;
piso.receiveShadow = true;
scene.add(piso);

const granPlaza = new THREE.Mesh(
  new THREE.BoxGeometry(22, 0.14, 18),
  matPiedra
);

granPlaza.position.set(0, 0.07, -3);
granPlaza.receiveShadow = true;
scene.add(granPlaza);

function crearAndador(x, z, ancho, largo) {
  const camino = new THREE.Mesh(
    new THREE.BoxGeometry(ancho, 0.12, largo),
    matPiedra
  );

  camino.position.set(x, 0.06, z);
  camino.receiveShadow = true;

  scene.add(camino);
}

crearAndador(0, 9, 4.4, 14);
crearAndador(0, 0, 42, 3.8);

// ==================== 5. TÓTEM INSTITUCIONAL ====================

const grupoTotem = new THREE.Group();

grupoTotem.position.set(0, 0, 15);
scene.add(grupoTotem);

const baseTotem = new THREE.Mesh(
  new THREE.BoxGeometry(6.2, 0.7, 1.5),
  matPiedra
);

baseTotem.position.y = 0.35;
baseTotem.castShadow = true;
baseTotem.receiveShadow = true;

grupoTotem.add(baseTotem);

const marcoTotem = new THREE.Mesh(
  new THREE.BoxGeometry(5.8, 3.7, 0.45),
  matPiedra
);

marcoTotem.position.y = 2.5;
marcoTotem.castShadow = true;

grupoTotem.add(marcoTotem);

const canvasFicha = document.createElement('canvas');

canvasFicha.width = 1024;
canvasFicha.height = 640;

const ctxF = canvasFicha.getContext('2d');

const texturaFicha = new THREE.CanvasTexture(canvasFicha);

texturaFicha.colorSpace = THREE.SRGBColorSpace;
texturaFicha.anisotropy = 4;

const imgInstitucion = new Image();
const imgCarrera = new Image();

// ==================== 6. CÉDULA INSTITUCIONAL ====================

function dibujarFichaTecnica() {
  const grad = ctxF.createLinearGradient(0, 0, 1024, 640);

  grad.addColorStop(0, '#0f241d');
  grad.addColorStop(1, '#19382d');

  ctxF.fillStyle = grad;
  ctxF.fillRect(0, 0, 1024, 640);

  ctxF.strokeStyle = '#eab308';
  ctxF.lineWidth = 10;

  ctxF.strokeRect(18, 18, 988, 604);

  ctxF.fillStyle = '#ffffff';
  ctxF.fillRect(36, 34, 952, 138);

  if (imgInstitucion.complete && imgInstitucion.naturalWidth > 0) {
    ctxF.drawImage(imgInstitucion, 54, 42, 165, 120);
  } else {
    ctxF.strokeStyle = '#15803d';
    ctxF.lineWidth = 3;
    ctxF.strokeRect(54, 42, 165, 120);

    ctxF.fillStyle = '#0f291e';
    ctxF.font = 'bold 16px Segoe UI, Arial';
    ctxF.textAlign = 'center';
    ctxF.fillText('LOGO ITFCP', 136, 108);
  }

  if (imgCarrera.complete && imgCarrera.naturalWidth > 0) {
    ctxF.drawImage(imgCarrera, 845, 40, 124, 124);
  } else {
    ctxF.strokeStyle = '#15803d';
    ctxF.lineWidth = 3;
    ctxF.strokeRect(845, 40, 124, 124);

    ctxF.fillStyle = '#0f291e';
    ctxF.font = 'bold 16px Segoe UI, Arial';
    ctxF.textAlign = 'center';
    ctxF.fillText('LOGO ISC', 907, 108);
  }

  ctxF.fillStyle = '#0f291e';
  ctxF.font = 'bold 23px Segoe UI, Arial';
  ctxF.textAlign = 'center';

  ctxF.fillText(
    'INSTITUTO TECNOLÓGICO SUPERIOR',
    525,
    82
  );

  ctxF.fillText(
    'DE FELIPE CARRILLO PUERTO',
    525,
    114
  );

  ctxF.font = '600 18px Segoe UI, Arial';
  ctxF.fillStyle = '#15803d';

  ctxF.fillText(
    'Ingeniería en Sistemas Computacionales',
    525,
    148
  );

  ctxF.fillStyle = '#fde047';
  ctxF.font = 'bold 27px Segoe UI, Arial';

  ctxF.fillText(
    'PROYECTO DE ASIGNATURA: ENTORNO VIRTUAL INTERACTIVO 3D',
    512,
    224
  );

  ctxF.fillStyle = '#86efac';
  ctxF.font = '600 22px Segoe UI, Arial';

  ctxF.fillText(
    'Zona Arqueológica de Chichén Itzá — Patrimonio Maya',
    512,
    260
  );

  ctxF.textAlign = 'left';
  ctxF.fillStyle = '#ffffff';
  ctxF.font = '23px Segoe UI, Arial';

  const datos = [
    'Alumna: Daniela Guadalupe Salazar Suaste   |   Matrícula: 251k0031',
    'Asignatura: Graficación',
    'Semestre y Grupo: 3er Semestre — Grupo 3B',
    'Carrera: Ingeniería en Sistemas Computacionales',
    'Docente: MTI. Paloma Gongora Sabido'
  ];

  datos.forEach((linea, idx) => {
    ctxF.fillText(linea, 72, 325 + idx * 52);
  });

  texturaFicha.needsUpdate = true;
}

// ==================== 7. CARGA DE LOGOTIPOS PARA GITHUB PAGES ====================

// Vite utiliza BASE_URL para que las imágenes funcionen tanto
// localmente como en GitHub Pages.

function cargarImagen(imgElement, ruta) {
  imgElement.onload = () => {
    dibujarFichaTecnica();
  };

  imgElement.onerror = () => {
    console.error('No se pudo cargar el logotipo:', ruta);
    dibujarFichaTecnica();
  };

  imgElement.src = ruta;
}

cargarImagen(
  imgInstitucion,
  `${import.meta.env.BASE_URL}logo_itfcp.jpeg`
);

cargarImagen(
  imgCarrera,
  `${import.meta.env.BASE_URL}logo_isc.jpeg`
);

dibujarFichaTecnica();

const placaFicha = new THREE.Mesh(
  new THREE.PlaneGeometry(5.4, 3.35),
  new THREE.MeshStandardMaterial({
    map: texturaFicha,
    roughness: 0.45
  })
);

placaFicha.position.set(0, 2.5, 0.24);
grupoTotem.add(placaFicha);

// ==================== 8. OBJETOS INTERACTIVOS ====================

const objetosInteractivos = [];

function registrarInteractivo(mesh, info) {
  mesh.userData = info;
  objetosInteractivos.push(mesh);
}

// ==================== ESTACIÓN 1: TEMPLO DE KUKULKÁN ====================

const grupoKukulkan = new THREE.Group();

grupoKukulkan.position.set(0, 0, -18);
scene.add(grupoKukulkan);

const cuerpos = 9;
const altoCuerpo = 0.92;

for (let i = 0; i < cuerpos; i++) {
  const ancho = 16.5 - i * 1.15;

  const nivel = new THREE.Mesh(
    new THREE.BoxGeometry(ancho, altoCuerpo, ancho),
    matPiedra
  );

  nivel.position.y = i * altoCuerpo + altoCuerpo / 2;
  nivel.castShadow = true;
  nivel.receiveShadow = true;

  grupoKukulkan.add(nivel);

  if (i === 0) {
    registrarInteractivo(nivel, {
      etiqueta: 'ESTACIÓN 1 • EL CASTILLO (CHICHÉN ITZÁ)',
      titulo: 'Templo de Kukulkán',
      descripcion:
        'Basamento piramidal de nueve cuerpos escalonados, cuatro escalinatas y simbolismo calendárico vinculado a los equinoccios y al descenso de la serpiente emplumada.',
      dato:
        'Arquitectura 3D: 9 niveles escalonados, alfardas y santuario superior en piedra caliza.'
    });
  }
}

for (let e = 0; e < 18; e++) {
  const escalon = new THREE.Mesh(
    new THREE.BoxGeometry(3.6, 0.46, 0.55),
    matPiedra
  );

  escalon.position.set(0, e * 0.46 + 0.23, 8.5 - e * 0.36);
  escalon.castShadow = true;
  escalon.receiveShadow = true;

  grupoKukulkan.add(escalon);
}

[-1.95, 1.95].forEach((ax) => {
  const alfarda = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 8.8, 0.7),
    matPiedra
  );

  alfarda.position.set(ax, 4.1, 5.4);
  alfarda.rotation.x = -0.78;
  alfarda.castShadow = true;

  grupoKukulkan.add(alfarda);
});

const santuarioKukulkan = new THREE.Mesh(
  new THREE.BoxGeometry(4.4, 2.3, 4.0),
  matPiedra
);

santuarioKukulkan.position.set(
  0,
  cuerpos * altoCuerpo + 1.15,
  0
);

santuarioKukulkan.castShadow = true;
grupoKukulkan.add(santuarioKukulkan);

const emblemaKukulkan = new THREE.Mesh(
  new THREE.TorusKnotGeometry(0.8, 0.2, 80, 12),
  matOroSolar
);

emblemaKukulkan.position.set(
  0,
  cuerpos * altoCuerpo + 3.6,
  0
);

emblemaKukulkan.castShadow = true;
grupoKukulkan.add(emblemaKukulkan);

registrarInteractivo(emblemaKukulkan, {
  etiqueta: 'ESTACIÓN 1 • SIMBOLISMO SOLAR',
  titulo: 'Emblema de Kukulkán y Equinoccio',
  descripcion:
    'Representación simbólica del movimiento solar y el vínculo astronómico de El Castillo con los ciclos estacionales en Chichén Itzá.',
  dato:
    'Animación matemática: Rotación continua y oscilación senoidal en altura.'
});

// ==================== ESTACIÓN 2: GRAN JUEGO DE PELOTA ====================

const grupoJuegoPelota = new THREE.Group();

grupoJuegoPelota.position.set(-20, 0, 0);
scene.add(grupoJuegoPelota);

const cancha = new THREE.Mesh(
  new THREE.BoxGeometry(10, 0.16, 15),
  matPiedra
);

cancha.position.y = 0.08;
cancha.receiveShadow = true;
grupoJuegoPelota.add(cancha);

[-4.4, 4.4].forEach((mx) => {
  const muro = new THREE.Mesh(
    new THREE.BoxGeometry(1.3, 4.2, 13.5),
    matPiedra
  );

  muro.position.set(mx, 2.1, 0);
  muro.castShadow = true;
  muro.receiveShadow = true;

  grupoJuegoPelota.add(muro);
});

const aroJuego = new THREE.Mesh(
  new THREE.TorusGeometry(0.62, 0.16, 16, 32),
  matJade
);

aroJuego.position.set(-3.65, 3.2, 0);
aroJuego.rotation.y = Math.PI / 2;
aroJuego.castShadow = true;

grupoJuegoPelota.add(aroJuego);

registrarInteractivo(aroJuego, {
  etiqueta: 'ESTACIÓN 2 • GRAN JUEGO DE PELOTA',
  titulo: 'Aro Ceremonial del Juego de Pelota',
  descripcion:
    'Chichén Itzá alberga el Juego de Pelota más grande de Mesoamérica. Los aros de piedra labrada se colocaban en lo alto de los muros paralelos.',
  dato:
    'Geometría 3D: Toroide esculpido con acabado de jadeíta y sombras proyectadas.'
});

const pelotaJuego = new THREE.Mesh(
  new THREE.SphereGeometry(0.45, 24, 24),
  matObsidiana
);

pelotaJuego.position.set(0, 2.6, 0);
pelotaJuego.castShadow = true;

grupoJuegoPelota.add(pelotaJuego);

registrarInteractivo(pelotaJuego, {
  etiqueta: 'ESTACIÓN 2 • DINÁMICA RITUAL',
  titulo: 'Pelota Ritual del Juego',
  descripcion:
    'Elemento simbólico del juego ceremonial maya, con acústica notable en los muros paralelos de la cancha.',
  dato:
    'Animación matemática: Trayectoria armónica con funciones trigonométricas sin(t) y cos(t).'
});

// ==================== ESTACIÓN 3: EL CARACOL ====================

const grupoCaracol = new THREE.Group();

grupoCaracol.position.set(20, 0, 0);
scene.add(grupoCaracol);

const granPlataforma = new THREE.Mesh(
  new THREE.BoxGeometry(11.5, 0.9, 11.5),
  matPiedra
);

granPlataforma.position.y = 0.45;
granPlataforma.castShadow = true;
granPlataforma.receiveShadow = true;

grupoCaracol.add(granPlataforma);

const tamborObservatorio = new THREE.Mesh(
  new THREE.CylinderGeometry(3.2, 3.4, 3.4, 28),
  matPiedra
);

tamborObservatorio.position.y = 2.6;
tamborObservatorio.castShadow = true;
tamborObservatorio.receiveShadow = true;

grupoCaracol.add(tamborObservatorio);

const cupulaCaracol = new THREE.Mesh(
  new THREE.SphereGeometry(
    3.2,
    28,
    18,
    0,
    Math.PI * 2,
    0,
    Math.PI / 2
  ),
  matPiedra
);

cupulaCaracol.position.y = 4.3;
cupulaCaracol.castShadow = true;

grupoCaracol.add(cupulaCaracol);

registrarInteractivo(tamborObservatorio, {
  etiqueta: 'ESTACIÓN 3 • OBSERVATORIO ASTRONÓMICO',
  titulo: 'El Caracol de Chichén Itzá',
  descripcion:
    'Edificio circular con torre superior y aberturas orientadas a fenómenos astronómicos como los movimientos de Venus, el sol y la luna.',
  dato:
    'Modelado 3D: Cilindro y semiesfera con textura de piedra caliza y luz puntual.'
});

const orbeAstronomico = new THREE.Mesh(
  new THREE.OctahedronGeometry(0.75, 1),
  matOroSolar
);

orbeAstronomico.position.set(0, 8.4, 0);
orbeAstronomico.castShadow = true;

grupoCaracol.add(orbeAstronomico);

registrarInteractivo(orbeAstronomico, {
  etiqueta: 'ESTACIÓN 3 • ASTRONOMÍA MAYA',
  titulo: 'Indicador Celeste del Observatorio',
  descripcion:
    'Representación visual de la observación astronómica practicada desde El Caracol para elaborar calendarios y predicciones estacionales.',
  dato:
    'Animación matemática: Rotación continua y flotación armónica sobre la cúpula.'
});

// ==================== 9. VEGETACIÓN DE LA SELVA YUCATECA ====================

const matTronco = new THREE.MeshStandardMaterial({
  color: 0x5c4033,
  roughness: 0.9
});

const matCopa = new THREE.MeshStandardMaterial({
  color: 0x2d5a27,
  roughness: 0.85
});

const posicionesArboles = [
  [-13, 15],
  [13, 15],
  [-28, -15],
  [28, -15],
  [-30, 12],
  [30, 12],
  [-15, -28],
  [15, -28],
  [0, -34],
  [-34, 0],
  [34, 0]
];

posicionesArboles.forEach(([ax, az]) => {
  const arbol = new THREE.Group();

  const tronco = new THREE.Mesh(
    new THREE.CylinderGeometry(0.35, 0.55, 3.6, 8),
    matTronco
  );

  tronco.position.y = 1.8;
  tronco.castShadow = true;

  const copa = new THREE.Mesh(
    new THREE.DodecahedronGeometry(2.3, 1),
    matCopa
  );

  copa.position.y = 4.6;
  copa.castShadow = true;

  arbol.add(tronco, copa);
  arbol.position.set(ax, 0, az);

  scene.add(arbol);
});

// ==================== 10. NAVEGACIÓN DUAL ====================

const puntosCamara = {
  totem: {
    pos: new THREE.Vector3(0, 3.3, 21.5),
    target: new THREE.Vector3(0, 2.4, 15)
  },

  estacion1: {
    pos: new THREE.Vector3(0, 9.2, -1.5),
    target: new THREE.Vector3(0, 5.5, -18)
  },

  estacion2: {
    pos: new THREE.Vector3(-20, 5.4, 10.5),
    target: new THREE.Vector3(-20, 2.2, 0)
  },

  estacion3: {
    pos: new THREE.Vector3(20, 6.2, 11.5),
    target: new THREE.Vector3(20, 3.5, 0)
  }
};

let modoGuiado = false;
let destinoPos = null;
let destinoTarget = null;

let tourAutomatico = false;

const secuenciaTour = [
  'totem',
  'estacion1',
  'estacion2',
  'estacion3'
];

let indiceTour = 0;
let temporizadorTour = 0;

const modoTexto = document.getElementById('modo-texto');

function irADestino(clave) {
  const punto = puntosCamara[clave];

  if (!punto) return;

  modoGuiado = true;

  destinoPos = punto.pos.clone();
  destinoTarget = punto.target.clone();

  if (modoTexto) {
    modoTexto.innerHTML =
      'Modo: <strong>Recorrido Guiado</strong> (transición suave)';
  }
}

function activarModoLibre() {
  modoGuiado = false;
  tourAutomatico = false;

  if (modoTexto) {
    modoTexto.innerHTML =
      'Modo: <strong>Exploración Libre</strong> (WASD / Flechas + Ratón)';
  }
}

document.querySelectorAll('.btn-nav').forEach((btn) => {
  btn.addEventListener('click', () => {
    tourAutomatico = false;
    irADestino(btn.dataset.destino);
  });
});

const btnTour = document.getElementById('btn-tour');

if (btnTour) {
  btnTour.addEventListener('click', () => {
    tourAutomatico = true;
    indiceTour = 0;
    temporizadorTour = 0;

    irADestino(secuenciaTour[indiceTour]);

    if (modoTexto) {
      modoTexto.innerHTML =
        'Modo: <strong>Tour Automático</strong> por Chichén Itzá';
    }
  });
}

const btnLibre = document.getElementById('btn-libre');

if (btnLibre) {
  btnLibre.addEventListener('click', activarModoLibre);
}

// ==================== 11. CONTROLES DE TECLADO ====================

const teclas = {};

window.addEventListener('keydown', (e) => {
  teclas[e.code] = true;

  if (
    [
      'KeyW',
      'KeyA',
      'KeyS',
      'KeyD',
      'ArrowUp',
      'ArrowDown',
      'ArrowLeft',
      'ArrowRight'
    ].includes(e.code)
  ) {
    activarModoLibre();
  }
});

window.addEventListener('keyup', (e) => {
  teclas[e.code] = false;
});

function actualizarMovimientoTeclado(delta) {
  const velocidad = 11.5 * delta;

  const adelante = new THREE.Vector3();

  camera.getWorldDirection(adelante);

  adelante.y = 0;
  adelante.normalize();

  const derecha = new THREE.Vector3();

  derecha.crossVectors(adelante, camera.up).normalize();

  const desplazamiento = new THREE.Vector3();

  if (teclas['KeyW'] || teclas['ArrowUp']) {
    desplazamiento.add(adelante);
  }

  if (teclas['KeyS'] || teclas['ArrowDown']) {
    desplazamiento.sub(adelante);
  }

  if (teclas['KeyD'] || teclas['ArrowRight']) {
    desplazamiento.add(derecha);
  }

  if (teclas['KeyA'] || teclas['ArrowLeft']) {
    desplazamiento.sub(derecha);
  }

  if (desplazamiento.lengthSq() > 0) {
    desplazamiento.normalize().multiplyScalar(velocidad);

    camera.position.add(desplazamiento);
    controls.target.add(desplazamiento);
  }
}

// ==================== 12. RAYCASTING Y CÉDULAS ====================

const raycaster = new THREE.Raycaster();
const puntero = new THREE.Vector2();

const cedulaPanel = document.getElementById('cedula-panel');
const cedulaEtiqueta = document.getElementById('cedula-etiqueta');
const cedulaTitulo = document.getElementById('cedula-titulo');
const cedulaDescripcion = document.getElementById('cedula-descripcion');
const cedulaDato = document.getElementById('cedula-dato');

const btnCerrarCedula = document.getElementById('cerrar-cedula');

if (btnCerrarCedula && cedulaPanel) {
  btnCerrarCedula.addEventListener('click', () => {
    cedulaPanel.classList.add('oculto');
  });
}

window.addEventListener('pointermove', (e) => {
  puntero.x = (e.clientX / window.innerWidth) * 2 - 1;
  puntero.y = -(e.clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(puntero, camera);

  const hits = raycaster.intersectObjects(objetosInteractivos);

  document.body.style.cursor =
    hits.length > 0 ? 'pointer' : 'default';
});

window.addEventListener('click', (e) => {
  if (
    e.target.closest('.hud-top-left') ||
    e.target.closest('.cedula-panel')
  ) {
    return;
  }

  puntero.x = (e.clientX / window.innerWidth) * 2 - 1;
  puntero.y = -(e.clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(puntero, camera);

  const hits = raycaster.intersectObjects(objetosInteractivos);

  if (hits.length > 0) {
    const info = hits[0].object.userData;

    if (
      cedulaPanel &&
      cedulaEtiqueta &&
      cedulaTitulo &&
      cedulaDescripcion &&
      cedulaDato
    ) {
      cedulaEtiqueta.textContent = info.etiqueta;
      cedulaTitulo.textContent = info.titulo;
      cedulaDescripcion.textContent = info.descripcion;
      cedulaDato.textContent = info.dato;

      cedulaPanel.classList.remove('oculto');
    }
  }
});

// ==================== 13. ANIMACIÓN MATEMÁTICA ====================

const reloj = new THREE.Clock();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;

  camera.updateProjectionMatrix();

  renderer.setSize(window.innerWidth, window.innerHeight);

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
  );
});

function animar() {
  const delta = reloj.getDelta();
  const t = reloj.getElapsedTime();

  // Emblema de Kukulkán
  emblemaKukulkan.rotation.y = t * 1.1;

  emblemaKukulkan.rotation.z =
    Math.sin(t * 1.5) * 0.25;

  emblemaKukulkan.position.y =
    cuerpos * altoCuerpo +
    3.6 +
    Math.sin(t * 2.2) * 0.28;

  // Pelota del Juego de Pelota
  pelotaJuego.position.x = Math.sin(t * 1.5) * 2.4;
  pelotaJuego.position.z = Math.cos(t * 1.2) * 3.2;

  pelotaJuego.position.y =
    2.2 + Math.abs(Math.sin(t * 2.8)) * 1.5;

  // Orbe astronómico de El Caracol
  orbeAstronomico.rotation.y = t * 1.6;

  orbeAstronomico.rotation.x =
    Math.cos(t * 1.2) * 0.35;

  orbeAstronomico.position.y =
    8.4 + Math.sin(t * 2.1) * 0.32;

  // Recorrido guiado
  if (modoGuiado && destinoPos && destinoTarget) {
    camera.position.lerp(destinoPos, 0.045);

    controls.target.lerp(destinoTarget, 0.055);

    if (tourAutomatico) {
      temporizadorTour += delta;

      if (temporizadorTour >= 5.5) {
        temporizadorTour = 0;

        indiceTour =
          (indiceTour + 1) % secuenciaTour.length;

        irADestino(secuenciaTour[indiceTour]);

        if (modoTexto) {
          modoTexto.innerHTML =
            'Modo: <strong>Tour Automático</strong> por Chichén Itzá';
        }
      }
    }
  } else {
    actualizarMovimientoTeclado(delta);
  }

  controls.update();

  renderer.render(scene, camera);
}

renderer.setAnimationLoop(animar);
