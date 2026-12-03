// ============================================================
// main.js · Punto de entrada: estado, eventos y ciclo de renderizado
// Óptica Visión 3D — Proyecto Final de Graficación
// ============================================================
import * as THREE from 'three';
import { crearEscena, PRESETS_LUZ } from './escena.js';
import {
  MODELOS, MICAS, crearLentes, liberarLentes, compatibilidad,
  aplicarColorArmazon, aplicarMica, actualizarFotocromatica
} from './lentes.js';
import { TONOS_PIEL, aplicarTonoPiel } from './maniqui.js';
import { RastreadorFacial, calcularPose, medirRostro, clasificarRostro, FORMAS_ROSTRO } from './rastreo.js';
import { Transicion } from './animaciones.js';
import * as UI from './interfaz.js';

// ---------- Estado de la aplicación ----------
const estado = {
  modo: 'inicio',          // 'inicio' | 'ar' | 'tienda'
  modeloIdx: 0,
  colorId: MODELOS[0].colores[0],
  micaId: 'verde',
  talla: 1,                // multiplicador de tamaño
  altura: 0,               // desplazamiento vertical en cm
  luzIdx: 0,
  genero: 'mujer',         // maniquí visible
  tonoIdx: 0,              // tono de piel del maniquí
  tiempoSinRostro: 0,
  analisis: null,          // muestras mientras se escanea el rostro
  desfile: null            // { lista, i, tiempo } para probar recomendados
};
const SUAVIZADO = 18;          // qué tan rápido siguen los lentes a la cabeza
const MUESTRAS_ANALISIS = 40;  // fotogramas que se promedian al escanear
const SEGUNDOS_DESFILE = 2.8;  // tiempo que se muestra cada modelo en el desfile
const VELOCIDAD_GIRO = 0.6;    // radianes por segundo del exhibidor giratorio

// ---------- Inicialización del contexto gráfico ----------
const lienzo = document.getElementById('lienzo3d');
const video = document.getElementById('video');
const contenedor = document.getElementById('escenario');
const E = crearEscena(lienzo);
const rastreador = new RastreadorFacial(video);
const transicion = new Transicion(0.6);
const reloj = new THREE.Clock();

// Jerarquía:  soporte (sigue la cabeza) → ajuste (talla/altura) → animador (transición) → lentes
const soporte = new THREE.Group();
const ajuste = new THREE.Group();
const animador = new THREE.Group();
animador.matrixAutoUpdate = false;       // su matriz la calcula la transición
soporte.add(ajuste);
ajuste.add(animador);

// Oclusor invisible con forma de cabeza: oculta las patillas detrás de la cara real
const oclusor = new THREE.Mesh(
  new THREE.SphereGeometry(1, 48, 32),
  new THREE.MeshBasicMaterial({ colorWrite: false }));   // escribe profundidad pero no color
oclusor.scale.set(7.4, 10, 9.8);
oclusor.position.set(0, -1.5, -10.4);
oclusor.renderOrder = -1;
soporte.add(oclusor);

let lentes = null;
const maniquiActivo = () => E.maniquies[estado.genero];

// ---------- Cambios del producto ----------
function cambiarModelo(indice, desdeDesfile = false) {
  if (!desdeDesfile) estado.desfile = null;     // elegir a mano detiene el desfile
  estado.modeloIdx = indice;
  const modelo = MODELOS[indice];
  if (!modelo.colores.includes(estado.colorId)) estado.colorId = modelo.colores[0];

  if (lentes) { animador.remove(lentes); liberarLentes(lentes); }
  lentes = crearLentes(modelo, estado.colorId, estado.micaId);
  animador.add(lentes);
  transicion.iniciar();

  // Copia para el exhibidor giratorio de la tienda
  E.exhibidor.children.slice().forEach(h => { E.exhibidor.remove(h); liberarLentes(h); });
  E.exhibidor.add(crearLentes(modelo, estado.colorId, estado.micaId));

  UI.marcarCatalogo(indice);
  UI.construirColores(modelo.colores, estado.colorId, cambiarColor);
  UI.actualizarFicha(modelo, estado.colorId, estado.micaId);
}

function cambiarColor(colorId) {
  estado.colorId = colorId;
  aplicarColorArmazon(lentes.userData.matArmazon, colorId);
  E.exhibidor.children.forEach(h => aplicarColorArmazon(h.userData.matArmazon, colorId));
  UI.construirColores(MODELOS[estado.modeloIdx].colores, colorId, cambiarColor);
  UI.actualizarFicha(MODELOS[estado.modeloIdx], colorId, estado.micaId);
}

function cambiarMica(micaId) {
  estado.micaId = micaId;
  aplicarMica(lentes.userData.matMica, micaId);
  E.exhibidor.children.forEach(h => aplicarMica(h.userData.matMica, micaId));
  UI.construirMicas(micaId, cambiarMica);
  UI.actualizarFicha(MODELOS[estado.modeloIdx], estado.colorId, micaId);
}

function cambiarLuz() {
  estado.luzIdx = (estado.luzIdx + 1) % PRESETS_LUZ.length;
  E.aplicarPresetLuz(PRESETS_LUZ[estado.luzIdx]);
  UI.mostrarAjustes(estado.talla, estado.altura, PRESETS_LUZ[estado.luzIdx].nombre);
  UI.aviso(`Iluminación: ${PRESETS_LUZ[estado.luzIdx].nombre}`);
}

function aplicarAjuste() {
  // En la cámara el punto 168 queda arriba de las pupilas: se baja 0.6 cm
  const alturaBase = estado.modo === 'ar' ? -0.6 : 0;
  ajuste.scale.setScalar(estado.talla);
  ajuste.position.set(0, alturaBase + estado.altura, 0);
  UI.mostrarAjustes(estado.talla, estado.altura, PRESETS_LUZ[estado.luzIdx].nombre);
}

// ---------- Maniquí: mujer / hombre y tono de piel ----------
function colocarEnManiqui() {
  const m = maniquiActivo();
  m.ancla.add(soporte);
  soporte.position.set(0, 0, 0);
  soporte.quaternion.identity();
  soporte.scale.setScalar(m.ajusteLentes);    // cada cabeza tiene su talla
  soporte.visible = true;
}

function cambiarGenero(genero) {
  estado.genero = genero;
  E.maniquies.mujer.grupo.visible = genero === 'mujer';
  E.maniquies.hombre.grupo.visible = genero === 'hombre';
  if (estado.modo !== 'ar') colocarEnManiqui();
  transicion.iniciar();
  actualizarPanelManiqui();
}

function cambiarTono(indice) {
  estado.tonoIdx = indice;
  for (const m of Object.values(E.maniquies)) aplicarTonoPiel(m, TONOS_PIEL[indice].hex);
  actualizarPanelManiqui();
}

function actualizarPanelManiqui() {
  UI.construirPanelManiqui(TONOS_PIEL, estado.genero, estado.tonoIdx, cambiarGenero, cambiarTono);
}

// ---------- Modos: cámara (AR) o maniquí ----------
async function activarCamara() {
  try {
    UI.mostrarCarga('Solicitando permiso de cámara…');
    if (!rastreador.camaraLista) await rastreador.iniciarCamara();
    if (!rastreador.detector) {
      UI.mostrarCarga('Cargando detector facial (solo la primera vez)…');
      await rastreador.cargarModelo();
    }
    establecerModo('ar');
    UI.aviso('Mira a la cámara 🙂');
  } catch (error) {
    console.error(error);
    UI.aviso('No se pudo usar la cámara. Te mostramos el maniquí.', 3500);
    establecerModo('tienda');
  } finally {
    UI.ocultarCarga();
  }
}

function establecerModo(modo) {
  estado.modo = modo;
  estado.analisis = null;
  const ar = modo === 'ar';
  contenedor.classList.toggle('espejo', ar);
  video.style.visibility = ar ? 'visible' : 'hidden';
  E.tienda.visible = !ar;
  E.escena.background = ar ? null : E.fondoTienda;
  E.escena.fog = ar ? null : E.niebla;
  E.controles.enabled = !ar;
  oclusor.visible = ar;

  if (ar) {
    E.escena.add(soporte);            // en AR el soporte vive en coordenadas de pantalla
    soporte.visible = false;          // aparece cuando se detecta un rostro
  } else {
    colocarEnManiqui();
  }
  E.configurarLuces(modo);
  aplicarAjuste();
  UI.modoCambiado(modo);
  transicion.iniciar();
}

// ---------- Análisis facial ----------
function analizarRostro() {
  if (estado.modo === 'inicio') return;
  estado.analisis = [];
  estado.desfile = null;
  UI.progresoAnalisis(0);
}

// Cada fotograma agrega una muestra; al juntar suficientes se calcula el resultado
function procesarAnalisis(metricas) {
  estado.analisis.push(metricas);
  const n = estado.analisis.length;
  if (n % 4 === 0) UI.progresoAnalisis(n / MUESTRAS_ANALISIS);
  if (n < MUESTRAS_ANALISIS) return;

  // Promedio de todas las muestras para reducir el ruido
  const prom = { proporcion: 0, mandibula: 0, frente: 0, anchoCm: 0 };
  for (const m of estado.analisis) for (const k in prom) prom[k] += m[k] / n;
  estado.analisis = null;

  const forma = clasificarRostro(prom);
  const ranking = MODELOS
    .map(modelo => ({ modelo, puntaje: compatibilidad(modelo, forma, prom.anchoCm) }))
    .sort((a, b) => b.puntaje - a.puntaje);

  const indiceDe = (id) => MODELOS.findIndex(m => m.id === id);
  UI.mostrarAnalisis(
    { forma: FORMAS_ROSTRO[forma], metricas: prom, ranking },
    (id) => cambiarModelo(indiceDe(id)),
    (ids) => {
      estado.desfile = { lista: ids.map(indiceDe), i: 0, tiempo: 0 };
      cambiarModelo(estado.desfile.lista[0], true);
      UI.aviso(`Recomendación 1 de ${ids.length}`);
    });
  // probar de inmediato el modelo más compatible
  cambiarModelo(indiceDe(ranking[0].modelo.id));
}

// Desfile: cambia de modelo recomendado cada cierto tiempo
function actualizarDesfile(dt) {
  const d = estado.desfile;
  if (!d) return;
  d.tiempo += dt;
  if (d.tiempo < SEGUNDOS_DESFILE) return;
  d.tiempo = 0;
  d.i++;
  if (d.i >= d.lista.length) {
    estado.desfile = null;
    UI.aviso('Fin del desfile: elige tu favorito 😎');
    return;
  }
  cambiarModelo(d.lista[d.i], true);
  UI.aviso(`Recomendación ${d.i + 1} de ${d.lista.length}`);
}

// ---------- Foto ----------
function tomarFoto() {
  if (estado.modo === 'inicio') return;
  E.renderer.render(E.escena, estado.modo === 'ar' ? E.camaraAR : E.camaraTienda);
  const url = UI.componerFoto(lienzo, video, estado.modo === 'ar', MODELOS[estado.modeloIdx]);
  UI.mostrarFoto(url);
}

// ---------- Eventos de entrada ----------
UI.conectarEventos({
  alUsarCamara: activarCamara,
  alUsarManiqui: () => establecerModo('tienda'),
  alCambiarModo: () => (estado.modo === 'ar' ? establecerModo('tienda') : activarCamara()),
  alTomarFoto: tomarFoto,
  alAnalizar: analizarRostro,
  alCambiarLuz: cambiarLuz,
  alCambiarTalla: (v) => { estado.talla = v; aplicarAjuste(); },
  alCambiarAltura: (v) => { estado.altura = v; aplicarAjuste(); }
});

window.addEventListener('keydown', (e) => {
  if (estado.modo === 'inicio') return;
  const modelo = MODELOS[estado.modeloIdx];
  if (/^[0-9]$/.test(e.key)) {                  // 1-9 y 0 (= modelo 10)
    const i = (Number(e.key) + 9) % 10;
    if (i < MODELOS.length) cambiarModelo(i);
    return;
  }
  switch (e.key) {
    case 'ArrowRight':
    case 'ArrowLeft': {
      const dir = e.key === 'ArrowRight' ? 1 : -1;
      const i = modelo.colores.indexOf(estado.colorId);
      cambiarColor(modelo.colores[(i + dir + modelo.colores.length) % modelo.colores.length]);
      break;
    }
    case 'ArrowUp':   estado.altura = Math.min(1.5, estado.altura + 0.1); aplicarAjuste(); break;
    case 'ArrowDown': estado.altura = Math.max(-1.5, estado.altura - 0.1); aplicarAjuste(); break;
    case 'm': case 'M': {
      const i = MICAS.findIndex(m => m.id === estado.micaId);
      cambiarMica(MICAS[(i + 1) % MICAS.length].id);
      break;
    }
    case 'f': case 'F': tomarFoto(); break;
    case 'l': case 'L': cambiarLuz(); break;
    case 'r': case 'R': analizarRostro(); break;
    case 'g': case 'G': cambiarGenero(estado.genero === 'mujer' ? 'hombre' : 'mujer'); break;
    case 't': case 'T': cambiarTono((estado.tonoIdx + 1) % TONOS_PIEL.length); break;
    case ' ':
      e.preventDefault();
      estado.modo === 'ar' ? establecerModo('tienda') : activarCamara();
      break;
  }
});

window.addEventListener('resize', () => {
  E.ajustarTamano();
  E.configurarLuces(estado.modo);
});

// ---------- Ciclo de renderizado ----------
function seguirCabeza(dt) {
  const puntos = rastreador.detectar();
  UI.dibujarRadar(puntos);

  if (!puntos) {
    estado.tiempoSinRostro += dt;
    if (estado.tiempoSinRostro > 0.4) soporte.visible = false;
    return;
  }
  estado.tiempoSinRostro = 0;
  const pose = calcularPose(puntos, window.innerWidth, window.innerHeight, video.videoWidth, video.videoHeight);

  if (!soporte.visible) {
    // primera detección: colocar directo
    soporte.position.copy(pose.posicion);
    soporte.quaternion.copy(pose.rotacion);
    soporte.scale.setScalar(pose.pxPorCm);
    soporte.visible = true;
  } else {
    // INTERPOLACIÓN suave hacia la nueva pose (independiente de los FPS)
    const k = 1 - Math.exp(-dt * SUAVIZADO);
    soporte.position.lerp(pose.posicion, k);
    soporte.quaternion.slerp(pose.rotacion, k);
    soporte.scale.setScalar(THREE.MathUtils.lerp(soporte.scale.x, pose.pxPorCm, k));
  }
  if (estado.analisis) procesarAnalisis(medirRostro(puntos, video.videoWidth, video.videoHeight));
}

function animar() {
  requestAnimationFrame(animar);
  const dt = Math.min(reloj.getDelta(), 0.05);
  const t = reloj.elapsedTime;

  animador.matrix.copy(transicion.actualizar(dt));
  if (lentes) actualizarFotocromatica(lentes.userData.matMica, t, PRESETS_LUZ[estado.luzIdx].sol);
  actualizarDesfile(dt);

  if (estado.modo === 'ar') {
    seguirCabeza(dt);
    E.renderer.render(E.escena, E.camaraAR);
  } else {
    // En el maniquí el "escaneo" usa las medidas conocidas de su cara
    if (estado.analisis) procesarAnalisis(maniquiActivo().metricas);
    E.exhibidor.rotation.y += VELOCIDAD_GIRO * dt;   // ROTACIÓN continua basada en tiempo
    E.controles.update();
    E.renderer.render(E.escena, E.camaraTienda);
  }
}

// ---------- Arranque ----------
UI.construirCatalogo(MODELOS, (i) => cambiarModelo(i));
UI.construirMicas(estado.micaId, cambiarMica);
actualizarPanelManiqui();
cambiarTono(0);
cambiarModelo(0);
aplicarAjuste();
E.aplicarPresetLuz(PRESETS_LUZ[0]);
colocarEnManiqui();
E.configurarLuces('tienda');
animar();
