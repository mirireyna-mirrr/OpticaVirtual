// ============================================================
// maniqui.js · Bustos procedurales de mujer y de hombre
// La cabeza parte de una esfera: sus vértices se deforman con
// funciones gaussianas para esculpir nariz, cejas, pómulos, labios
// y mandíbula. Los colores (labios, cejas, rubor) se pintan por
// vértice. Unidades: centímetros.
// ============================================================
import * as THREE from 'three';

// Rasgos de cada maniquí
const PERFILES = {
  mujer: {
    escala: [7.0, 10.0, 8.9],
    mandibula: 0.34, menton: 0.3,
    nariz: { alto: 2.1, ancho: 0.62, punta: -4.3 },
    arcoCiliar: 0.15, labios: 0.62,
    pomulos: { alto: 0.55, y: -1.8 },
    cejas: { grosor: 0.26, arco: 0.6, color: [0.32, 0.2, 0.14] },
    colorLabios: [0.78, 0.42, 0.45], rubor: 0.18,
    cuello: [3.4, 3.9, 11], busto: [13.5, 7.5, 8], colorRopa: 0x6b1f33,
    cabello: { color: 0x3b2416, fin: 2.3, volumen: 1.12, chongo: true },
    ajusteLentes: 0.98,
    // medidas que usaría el análisis facial (rostro ovalado)
    metricas: { proporcion: 1.33, frente: 0.86, mandibula: 0.74, anchoCm: 13.9 }
  },
  hombre: {
    escala: [7.45, 10.6, 9.3],
    mandibula: 0.16, menton: 0.1,
    nariz: { alto: 2.7, ancho: 0.85, punta: -4.7 },
    arcoCiliar: 0.55, labios: 0.35,
    pomulos: { alto: 0.35, y: -2.3 },
    cejas: { grosor: 0.4, arco: 0.25, color: [0.22, 0.16, 0.12] },
    colorLabios: [0.7, 0.5, 0.48], rubor: 0,
    cuello: [4.3, 4.9, 9.5], busto: [17, 8.5, 9], colorRopa: 0x1f2b44,
    cabello: { color: 0x211a16, fin: 1.55, volumen: 1.07, chongo: false },
    ajusteLentes: 1.05, nuez: true,
    // rostro cuadrado
    metricas: { proporcion: 1.25, frente: 0.88, mandibula: 0.9, anchoCm: 14.9 }
  }
};

export const TONOS_PIEL = [
  { nombre: 'Clara',   hex: '#f1d3bd' },
  { nombre: 'Media',   hex: '#d4a27f' },
  { nombre: 'Morena',  hex: '#a8704b' },
  { nombre: 'Oscura',  hex: '#6e4430' },
  { nombre: 'Maniquí', hex: '#f1ede6' }
];

const gauss = (d2, sigma) => Math.exp(-d2 / (2 * sigma * sigma));
const mezclar = (c, destino, k) => {
  for (let j = 0; j < 3; j++) c[j] += (destino[j] - c[j]) * k;
};

// ---------- Esculpe la cabeza ----------
function crearGeometriaCabeza(p) {
  const geo = new THREE.SphereGeometry(1, 160, 160);
  const pos = geo.attributes.position;
  const colores = new Float32Array(pos.count * 3);
  const v = new THREE.Vector3();
  const [sx, sy, sz] = p.escala;

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    let x = v.x * sx, y = v.y * sy, z = v.z * sz;      // ESCALADO a elipsoide
    const color = [1, 1, 1];

    // Mandíbula y mentón: más angostos hacia abajo
    if (v.y < -0.1) {
      const k = (-v.y - 0.1) / 0.9;
      x *= 1 - p.mandibula * k * k - p.menton * k * k * k;
      z *= 1 - 0.12 * k;
    }

    if (v.z > 0) {
      const f = v.z;                        // los rasgos solo afectan la cara
      const ax = Math.abs(x);

      // Nariz: crece de arriba hacia la punta + aletas
      const punta = p.nariz.punta;
      let perfil = 0;
      if (y < 1.6 && y > punta) perfil = (1.6 - y) / (1.6 - punta);
      else if (y <= punta) perfil = gauss((y - punta) ** 2, 0.35);
      z += p.nariz.alto * gauss(x * x, p.nariz.ancho) * perfil * f;
      z += 0.45 * gauss((ax - 0.75) ** 2 + (y - punta - 0.2) ** 2, 0.4) * f;

      // Arco de las cejas (más marcado en el hombre)
      z += p.arcoCiliar * gauss((y - 1.9) ** 2, 0.6) * gauss(x * x, 3.5) * f;

      // Cuencas de los ojos y pómulos
      for (const s of [-1, 1]) {
        const cuenca = gauss((x - s * 3.1) ** 2 + (y - 0.4) ** 2, 1.2);
        z -= 0.9 * cuenca * f;
        mezclar(color, [0.86, 0.8, 0.8], 0.25 * cuenca);        // sombra natural
        const pomulo = gauss((x - s * 4.2) ** 2 + (y - p.pomulos.y) ** 2, 1.5);
        z += p.pomulos.alto * pomulo * f;
        mezclar(color, [1, 0.78, 0.78], p.rubor * pomulo);       // rubor
      }

      // Labios: superior, inferior y la línea de la boca
      const labioSup = gauss(x * x, 1.5) * gauss((y + 6.25) ** 2, 0.28);
      const labioInf = gauss(x * x, 1.3) * gauss((y + 6.95) ** 2, 0.32);
      z += p.labios * (labioSup + 1.1 * labioInf) * f;
      z -= 0.15 * gauss(x * x, 1.6) * gauss((y + 6.6) ** 2, 0.08) * f;
      mezclar(color, p.colorLabios, Math.min(1, (labioSup + labioInf) * 1.5));

      // Mentón
      z += 0.35 * gauss(x * x, 1.2) * gauss((y + 8.6) ** 2, 0.8) * f;

      // Cejas pintadas: arco entre |x| = 1.2 y 5.2
      if (ax > 1.0 && ax < 5.4) {
        const u = (ax - 1.2) / 4.0;
        const yCeja = 1.95 + p.cejas.arco * Math.sin(Math.PI * Math.min(1, Math.max(0, u)) * 0.85);
        const grosor = p.cejas.grosor * (1 - 0.5 * Math.max(0, u));
        const borde = Math.min(1, (ax - 1.0) / 0.4) * Math.min(1, (5.4 - ax) / 0.6);
        mezclar(color, p.cejas.color, 0.9 * borde * gauss((y - yCeja) ** 2, grosor));
      }
    }
    pos.setXYZ(i, x, y, z);
    colores.set(color, i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colores, 3));
  geo.computeVertexNormals();
  return geo;
}

// Busca la profundidad (z) de la superficie más cercana a un punto (x, y)
function profundidadEn(geo, x, y) {
  const pos = geo.attributes.position;
  let mejor = Infinity, z = 0;
  for (let i = 0; i < pos.count; i++) {
    if (pos.getZ(i) <= 0) continue;
    const d = (pos.getX(i) - x) ** 2 + (pos.getY(i) - y) ** 2;
    if (d < mejor) { mejor = d; z = pos.getZ(i); }
  }
  return z;
}

// Textura del ojo (esclerótica + iris + pupila), proyección equirectangular
function texturaOjo() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f4efe9';
  ctx.fillRect(0, 0, 512, 256);
  const cx = 128, cy = 128;                 // frente de la esfera: u = 0.25
  const iris = ctx.createRadialGradient(cx, cy, 6, cx, cy, 40);
  iris.addColorStop(0, '#2b1a0e');
  iris.addColorStop(0.45, '#6b4423');
  iris.addColorStop(0.85, '#4a2e17');
  iris.addColorStop(1, '#1c120a');
  ctx.fillStyle = iris;
  ctx.beginPath(); ctx.arc(cx, cy, 40, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(200,150,90,0.35)';
  for (let k = 0; k < 60; k++) {           // fibras del iris
    const ang = (k / 60) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * 14, cy + Math.sin(ang) * 14);
    ctx.lineTo(cx + Math.cos(ang) * 37, cy + Math.sin(ang) * 37);
    ctx.stroke();
  }
  ctx.fillStyle = '#050505';
  ctx.beginPath(); ctx.arc(cx, cy, 14, 0, Math.PI * 2); ctx.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ============================================================
// Crea un maniquí completo: 'mujer' u 'hombre'
// ============================================================
export function crearManiqui(genero) {
  const p = PERFILES[genero];
  const grupo = new THREE.Group();
  grupo.name = 'maniqui-' + genero;

  const matPiel = new THREE.MeshPhysicalMaterial({
    color: TONOS_PIEL[0].hex, vertexColors: true, roughness: 0.5,
    sheen: 0.4, sheenColor: new THREE.Color('#ffd9cc'), sheenRoughness: 0.6
  });
  const matPielLisa = matPiel.clone();      // sin colores por vértice (cuello, orejas, párpados)
  matPielLisa.vertexColors = false;

  // ---------- Cabeza ----------
  const geoCabeza = crearGeometriaCabeza(p);
  const cabeza = new THREE.Mesh(geoCabeza, matPiel);
  cabeza.castShadow = cabeza.receiveShadow = true;
  grupo.add(cabeza);

  // ---------- Ojos con párpado superior ----------
  const matOjo = new THREE.MeshPhysicalMaterial({ map: texturaOjo(), roughness: 0.1, clearcoat: 1 });
  for (const s of [-1, 1]) {
    const zCuenca = profundidadEn(geoCabeza, s * 3.1, 0.4);
    const ojo = new THREE.Mesh(new THREE.SphereGeometry(1.15, 32, 24), matOjo);
    ojo.position.set(s * 3.1, 0.4, zCuenca - 0.55);
    ojo.rotation.y = s * 0.08;              // la mirada converge un poco
    grupo.add(ojo);

    const parpado = new THREE.Mesh(
      new THREE.SphereGeometry(1.24, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), matPielLisa);
    parpado.position.copy(ojo.position);
    parpado.rotation.x = 0.55;              // inclinado hacia adelante: cubre la parte alta del ojo
    grupo.add(parpado);
  }

  // ---------- Orejas ----------
  for (const s of [-1, 1]) {
    const oreja = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), matPielLisa);
    oreja.scale.set(0.7, 2.4, 1.5);
    oreja.position.set(s * (p.escala[0] - 0.2), -1.0, -0.8);
    oreja.castShadow = true;
    grupo.add(oreja);
  }

  // ---------- Cabello esculpido ----------
  const matCabello = new THREE.MeshPhysicalMaterial({
    color: p.cabello.color, roughness: 0.55,
    sheen: 1, sheenColor: new THREE.Color(p.cabello.color).offsetHSL(0, 0, 0.25), sheenRoughness: 0.35
  });
  const [sx, sy, sz] = p.escala;
  const vol = p.cabello.volumen;
  // Coronilla: casquete hasta la línea del cabello en la frente
  const coronilla = new THREE.Mesh(
    new THREE.SphereGeometry(1, 64, 32, 0, Math.PI * 2, 0, 0.86), matCabello);
  coronilla.scale.set(sx * 1.05, sy * 1.04, sz * 1.06);
  coronilla.position.set(0, 0.3, -0.3);
  // Nuca y costados: todo menos el frente (+Z)
  const nuca = new THREE.Mesh(
    new THREE.SphereGeometry(1, 64, 32, Math.PI / 2 + 0.9, Math.PI * 2 - 1.8, 0.75, p.cabello.fin - 0.75), matCabello);
  nuca.scale.set(sx * vol, sy * 1.04, sz * vol);
  nuca.position.set(0, 0.3, -0.4);
  grupo.add(coronilla, nuca);
  if (p.cabello.chongo) {
    const chongo = new THREE.Mesh(new THREE.SphereGeometry(3, 32, 24), matCabello);
    chongo.scale.set(1, 0.85, 0.9);
    chongo.position.set(0, 5.5, -9);
    grupo.add(chongo);
  }
  grupo.traverse(o => { if (o.isMesh && o.material === matCabello) o.castShadow = true; });

  // ---------- Cuello, nuez, busto con ropa y base ----------
  const [rArriba, rAbajo, altoCuello] = p.cuello;
  const cuello = new THREE.Mesh(new THREE.CylinderGeometry(rArriba, rAbajo, altoCuello, 48), matPielLisa);
  cuello.position.set(0, -8 - altoCuello / 2, -1.5);
  cuello.castShadow = true;
  grupo.add(cuello);

  if (p.nuez) {
    const nuez = new THREE.Mesh(new THREE.SphereGeometry(0.7, 16, 12), matPielLisa);
    nuez.scale.set(1, 1.4, 0.8);
    nuez.position.set(0, -12.5, -1.5 + rArriba + 0.1);
    grupo.add(nuez);
  }

  const [bx, by, bz] = p.busto;
  const busto = new THREE.Mesh(
    new THREE.SphereGeometry(1, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshPhysicalMaterial({ color: p.colorRopa, roughness: 0.8, sheen: 1, sheenColor: new THREE.Color(0x888888) }));
  busto.scale.set(bx, by, bz);
  busto.position.set(0, -22, -1.5);
  busto.castShadow = true;
  grupo.add(busto);

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(6, 7, 2, 48),
    new THREE.MeshStandardMaterial({ color: 0x1e1e22, metalness: 0.6, roughness: 0.3 }));
  base.position.set(0, -23, -1.5);
  base.castShadow = base.receiveShadow = true;
  grupo.add(base);

  // ---------- Ancla: punto entre los ojos donde van los lentes ----------
  const ancla = new THREE.Object3D();
  ancla.name = 'anclaLentes';
  ancla.position.set(0, 0.4, profundidadEn(geoCabeza, 0, 0.4) + 0.35);
  grupo.add(ancla);

  return {
    grupo, ancla,
    materialesPiel: [matPiel, matPielLisa],
    ajusteLentes: p.ajusteLentes,
    metricas: p.metricas
  };
}

export function aplicarTonoPiel(maniqui, hex) {
  maniqui.materialesPiel.forEach(m => m.color.set(hex));
}
