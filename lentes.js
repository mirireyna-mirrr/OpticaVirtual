// ============================================================
// lentes.js · Catálogo y construcción procedural de los lentes 3D
// Unidades: centímetros. Origen = centro del puente (entre los ojos).
// Ejes: +X hacia la derecha de la imagen, +Y arriba, +Z hacia la cámara.
// ============================================================
import * as THREE from 'three';

// Tipos de armazón:
//  'metal'    → aro de alambre completo
//  'acetato'  → aro grueso de plástico extruido
//  'browline' → ceja de acetato arriba + alambre metálico abajo (Clubmaster)
//  'sinAro'   → solo micas, puente y patillas (al aire)
//
// idealPara: compatibilidad (0-100) con cada forma de rostro.

// ---------- Catálogo de armazones ----------
export const MODELOS = [
  {
    id: 'aviador', nombre: 'Aviador Clásico', precio: 1850,
    tipo: 'metal', forma: 'aviador', a: 2.85, b: 2.4, puenteAncho: 1.7, grosor: 0.1,
    colores: ['oro', 'plata', 'negroMate'],
    descripcion: 'Metal ligero, doble puente y plaquetas de silicón',
    idealPara: { ovalado: 90, redondo: 70, cuadrado: 85, alargado: 75, corazon: 95 }
  },
  {
    id: 'redondo', nombre: 'Redondo Vintage', precio: 1490,
    tipo: 'metal', forma: 'redondo', a: 2.3, b: 2.3, puenteAncho: 1.9, grosor: 0.12,
    colores: ['oroRosa', 'oro', 'negroMate', 'plata'],
    descripcion: 'Estilo retro con puente tipo ojo de cerradura',
    idealPara: { ovalado: 85, redondo: 35, cuadrado: 95, alargado: 70, corazon: 80 }
  },
  {
    id: 'wayfarer', nombre: 'Wayfarer Urbano', precio: 1290,
    tipo: 'acetato', forma: 'wayfarer', a: 2.65, b: 2.05, puenteAncho: 1.8, grosor: 0.42, cejaGruesa: true,
    colores: ['negro', 'carey', 'azulMarino', 'cristal'],
    descripcion: 'Acetato grueso, ideal para uso diario',
    idealPara: { ovalado: 90, redondo: 95, cuadrado: 55, alargado: 85, corazon: 70 }
  },
  {
    id: 'gatito', nombre: 'Cat Eye Glam', precio: 1690,
    tipo: 'acetato', forma: 'gatito', a: 2.7, b: 1.95, puenteAncho: 1.8, grosor: 0.4, cejaGruesa: true,
    colores: ['vino', 'negro', 'carey', 'cristal'],
    descripcion: 'Esquinas elevadas con un toque elegante',
    idealPara: { ovalado: 90, redondo: 80, cuadrado: 85, alargado: 65, corazon: 90 }
  },
  {
    id: 'rectangular', nombre: 'Rectangular Ejecutivo', precio: 1590,
    tipo: 'acetato', forma: 'rectangular', a: 2.75, b: 1.6, puenteAncho: 1.8, grosor: 0.3,
    colores: ['azulMarino', 'negro', 'carey', 'cristal'],
    descripcion: 'Líneas rectas para un look profesional',
    idealPara: { ovalado: 85, redondo: 95, cuadrado: 45, alargado: 60, corazon: 75 }
  },
  {
    id: 'clubmaster', nombre: 'Clubmaster Retro', precio: 1790,
    tipo: 'browline', forma: 'clubmaster', a: 2.6, b: 2.0, puenteAncho: 1.8, grosor: 0.36,
    colores: ['negro', 'carey', 'vino'],
    descripcion: 'Ceja de acetato con aro inferior dorado',
    idealPara: { ovalado: 90, redondo: 85, cuadrado: 60, alargado: 75, corazon: 90 }
  },
  {
    id: 'hexagonal', nombre: 'Hexagonal Geométrico', precio: 1650,
    tipo: 'metal', forma: 'hexagonal', a: 2.6, b: 2.35, puenteAncho: 1.8, grosor: 0.11,
    colores: ['oro', 'plata', 'negroMate', 'oroRosa'],
    descripcion: 'Forma de seis lados, moderna y ligera',
    idealPara: { ovalado: 85, redondo: 80, cuadrado: 75, alargado: 70, corazon: 70 }
  },
  {
    id: 'oversize', nombre: 'Oversize Diva', precio: 1950,
    tipo: 'acetato', forma: 'oversize', a: 3.15, b: 2.85, puenteAncho: 1.6, grosor: 0.45, cejaGruesa: true,
    colores: ['negro', 'carey', 'rosaHumo', 'blanco'],
    descripcion: 'Micas grandes que cubren y protegen del sol',
    idealPara: { ovalado: 80, redondo: 60, cuadrado: 70, alargado: 95, corazon: 75 }
  },
  {
    id: 'deportivo', nombre: 'Deportivo Envolvente', precio: 2190,
    tipo: 'acetato', forma: 'deportivo', a: 3.25, b: 2.15, puenteAncho: 1.4, grosor: 0.32, curvatura: 0.24,
    colores: ['negroMateAc', 'rojo', 'blanco', 'azulMarino'],
    descripcion: 'Curvatura alta para correr o andar en bici',
    idealPara: { ovalado: 75, redondo: 70, cuadrado: 70, alargado: 80, corazon: 60 }
  },
  {
    id: 'alaire', nombre: 'Al Aire Minimal', precio: 2390,
    tipo: 'sinAro', forma: 'ovalado', a: 2.55, b: 1.75, puenteAncho: 1.9, grosor: 0.08,
    colores: ['plata', 'oro', 'oroRosa'],
    descripcion: 'Sin aro: micas perforadas, casi invisibles',
    idealPara: { ovalado: 90, redondo: 70, cuadrado: 80, alargado: 70, corazon: 95 }
  }
];

// ---------- Colores / materiales del armazón ----------
export const COLORES = {
  oro:         { nombre: 'Oro',             hex: '#d6b25e', metal: true,  rugosidad: 0.22 },
  plata:       { nombre: 'Plata',           hex: '#d7dade', metal: true,  rugosidad: 0.18 },
  negroMate:   { nombre: 'Negro mate',      hex: '#2b2b2d', metal: true,  rugosidad: 0.55 },
  oroRosa:     { nombre: 'Oro rosa',        hex: '#d9a38f', metal: true,  rugosidad: 0.22 },
  negro:       { nombre: 'Negro brillante', hex: '#0e0e10', metal: false, rugosidad: 0.18 },
  negroMateAc: { nombre: 'Negro mate',      hex: '#1a1a1c', metal: false, rugosidad: 0.6, mate: true },
  carey:       { nombre: 'Carey',           hex: '#6b3a17', metal: false, rugosidad: 0.15, textura: true },
  vino:        { nombre: 'Vino',            hex: '#5a0f22', metal: false, rugosidad: 0.2 },
  azulMarino:  { nombre: 'Azul marino',     hex: '#1c2b4d', metal: false, rugosidad: 0.2 },
  rojo:        { nombre: 'Rojo',            hex: '#a3141c', metal: false, rugosidad: 0.25 },
  blanco:      { nombre: 'Blanco',          hex: '#ecebe6', metal: false, rugosidad: 0.3 },
  cristal:     { nombre: 'Cristal',         hex: '#dfe8ee', metal: false, rugosidad: 0.05, transparente: true },
  rosaHumo:    { nombre: 'Rosa humo',       hex: '#d9a1a8', metal: false, rugosidad: 0.08, transparente: true }
};

// ---------- Tipos de mica ----------
export const MICAS = [
  { id: 'transparente', nombre: 'Transparente',     color: '#ffffff', opacidad: 0.12, muestra: '#e9f3f7' },
  { id: 'gris',         nombre: 'Sol gris',         color: '#16191c', opacidad: 0.8,  muestra: '#2a2e33' },
  { id: 'verde',        nombre: 'Sol verde G-15',   color: '#24331f', opacidad: 0.82, muestra: '#3b4d33' },
  { id: 'degradado',    nombre: 'Degradado café',   color: '#ffffff', opacidad: 1,    muestra: 'linear-gradient(#4a2a15, #c9a07c)' },
  { id: 'espejo',       nombre: 'Espejo azul',      color: '#3a7bff', opacidad: 0.92, muestra: 'linear-gradient(135deg, #2b5fd9, #9be7ff, #c86bff)' },
  { id: 'foto',         nombre: 'Fotocromática',    color: '#1b1d20', opacidad: 0.15, muestra: 'linear-gradient(90deg, #e9f3f7, #2a2e33)' }
];

// ============================================================
// Contorno 2D de la mica (lado derecho, centrado en su propio centro)
// El punto i = 0 está en el borde exterior (+X) y se avanza en sentido
// antihorario: arriba → borde nasal (-X) → abajo.
// ============================================================
const potenciaConSigno = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);

export function contornoMica(modelo, n = 72) {
  const { a, b, forma } = modelo;
  const puntos = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    const c = Math.cos(t), s = Math.sin(t);
    let x, y;
    switch (forma) {
      case 'redondo':
        x = a * c; y = b * s;
        break;
      case 'aviador': // gota: arriba plano, abajo cae hacia la nariz
        x = a * c; y = b * s;
        if (s > 0) y *= 0.82;
        else y *= 1.08 + 0.28 * Math.max(0, -c);
        break;
      case 'wayfarer': // trapecio redondeado (superelipse n = 5)
        x = a * potenciaConSigno(c, 2 / 5);
        y = b * potenciaConSigno(s, 2 / 5);
        x *= 1 + 0.07 * s;
        if (c > 0 && s > 0) y += 0.25 * c * s;
        break;
      case 'gatito': // esquina exterior elevada
        x = a * potenciaConSigno(c, 2 / 3);
        y = b * potenciaConSigno(s, 2 / 3);
        if (c > 0 && s > 0) y += 0.85 * c * c * s;
        if (s < 0) x *= 1 - 0.12 * (-s);
        break;
      case 'clubmaster':
        x = a * potenciaConSigno(c, 2 / 3.2);
        y = b * potenciaConSigno(s, 2 / 3.2);
        if (s > 0) y *= 0.85;
        if (s < 0) x *= 1 - 0.1 * (-s);
        break;
      case 'hexagonal': { // hexágono regular con lados arriba y abajo
        const sector = Math.PI / 3;
        const r = Math.cos(sector / 2) / Math.cos(((t % sector) + sector) % sector - sector / 2);
        x = a * r * c; y = b * r * s;
        break;
      }
      case 'oversize':
        x = a * potenciaConSigno(c, 2 / 3.5);
        y = b * potenciaConSigno(s, 2 / 3.5);
        if (c > 0 && s > 0) y += 0.3 * c * s;
        if (s < 0) x *= 1 - 0.08 * (-s);
        break;
      case 'deportivo': // el borde exterior inferior baja para cubrir el costado
        x = a * potenciaConSigno(c, 2 / 3);
        y = b * potenciaConSigno(s, 2 / 3);
        if (s > 0) y *= 0.9;
        if (s < 0 && c > 0) y *= 1 + 0.25 * c;
        break;
      case 'ovalado':
        x = a * potenciaConSigno(c, 2 / 2.6);
        y = b * potenciaConSigno(s, 2 / 2.6);
        break;
      default: // rectangular (superelipse n = 6)
        x = a * potenciaConSigno(c, 2 / 6);
        y = b * potenciaConSigno(s, 2 / 6);
    }
    puntos.push(new THREE.Vector2(x, y));
  }
  return puntos;
}

// Ancho total del armazón en cm (de bisagra a bisagra)
export function anchoLentes(modelo) {
  const xMax = Math.max(...contornoMica(modelo).map(p => p.x));
  return 2 * (modelo.a + modelo.puenteAncho / 2 + 2 * modelo.grosor + xMax);
}

// Compatibilidad 0-100: 80 % por forma del rostro + 20 % por talla
export function compatibilidad(modelo, forma, anchoCaraCm) {
  const base = modelo.idealPara[forma];
  const anchoIdeal = anchoCaraCm * 0.95;          // el armazón debe medir casi lo mismo que la cara
  const diferencia = Math.abs(anchoLentes(modelo) - anchoIdeal);
  const talla = Math.max(0, 1 - diferencia / 3);
  return Math.round(base * 0.8 + 20 * talla);
}

// ============================================================
// Texturas procedurales (se dibujan en un canvas 2D)
// ============================================================
let texturaCareyCache = null;
function texturaCarey() {
  if (texturaCareyCache) return texturaCareyCache;
  const lienzo = document.createElement('canvas');
  lienzo.width = lienzo.height = 512;
  const ctx = lienzo.getContext('2d');
  ctx.fillStyle = '#2a1205';
  ctx.fillRect(0, 0, 512, 512);
  // generador pseudoaleatorio con semilla: el patrón siempre sale igual
  let semilla = 7;
  const azar = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 260; i++) {
    const x = azar() * 512, y = azar() * 512, r = 10 + azar() * 46;
    const claro = azar() > 0.35;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, claro ? 'rgba(196,118,38,0.55)' : 'rgba(18,7,2,0.6)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * (0.4 + azar() * 0.5), azar() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(lienzo);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(0.18, 0.18);
  texturaCareyCache = tex;
  return tex;
}

let texturaDegradadoCache = null;
function texturaDegradado() {
  if (texturaDegradadoCache) return texturaDegradadoCache;
  const lienzo = document.createElement('canvas');
  lienzo.width = 32; lienzo.height = 256;
  const ctx = lienzo.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, 'rgba(60,32,16,0.93)');
  g.addColorStop(0.45, 'rgba(90,54,30,0.6)');
  g.addColorStop(1, 'rgba(140,96,60,0.08)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 32, 256);
  const tex = new THREE.CanvasTexture(lienzo);
  tex.colorSpace = THREE.SRGBColorSpace;
  texturaDegradadoCache = tex;
  return tex;
}

// ============================================================
// Materiales: se modifican en vivo sin reconstruir la geometría
// ============================================================
export function aplicarColorArmazon(material, colorId) {
  const c = COLORES[colorId];
  material.map = c.textura ? texturaCarey() : null;
  material.color.set(c.textura ? '#ffffff' : c.hex);
  material.metalness = c.metal ? 1 : 0;
  material.roughness = c.rugosidad;
  material.clearcoat = c.metal ? 0 : (c.mate ? 0.1 : 1);   // barniz del acetato
  material.clearcoatRoughness = 0.08;
  material.transparent = !!c.transparente;
  material.opacity = c.transparente ? 0.55 : 1;
  material.envMapIntensity = c.metal ? 1.3 : 1;
  material.needsUpdate = true;
}

export function aplicarMica(material, micaId) {
  const m = MICAS.find(x => x.id === micaId) || MICAS[0];
  material.map = null;
  material.metalness = 0;
  material.iridescence = 0;
  material.roughness = 0.03;
  material.clearcoat = 1;
  material.clearcoatRoughness = 0.02;
  material.envMapIntensity = 1.6;
  material.color.set(m.color);
  material.opacity = m.opacidad;
  if (m.id === 'degradado') {
    material.map = texturaDegradado();
  }
  if (m.id === 'espejo') {
    material.metalness = 0.85;
    material.roughness = 0.06;
    material.iridescence = 1;             // reflejo tornasol
    material.iridescenceIOR = 1.6;
    material.iridescenceThicknessRange = [250, 650];
  }
  material.userData.micaId = m.id;
  material.needsUpdate = true;
}

// Mica fotocromática: se oscurece y aclara con el tiempo (animación por tiempo)
export function actualizarFotocromatica(material, tiempo, sol) {
  if (material.userData.micaId !== 'foto') return;
  const nivel = 0.5 + 0.5 * Math.sin(tiempo * 0.7);   // 0 → claro, 1 → oscuro
  material.opacity = 0.12 + 0.7 * nivel * sol;
}

// Ajusta las coordenadas UV de la mica al rango 0..1 (para el degradado)
function normalizarUV(geometria) {
  geometria.computeBoundingBox();
  const { min, max } = geometria.boundingBox;
  const pos = geometria.attributes.position;
  const uv = geometria.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i,
      (pos.getX(i) - min.x) / (max.x - min.x),
      (pos.getY(i) - min.y) / (max.y - min.y));
  }
  uv.needsUpdate = true;
}

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const tubo = (puntos, segmentos, radio, cerrado, material) => new THREE.Mesh(
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(puntos, cerrado), segmentos, radio, 10, cerrado), material);

// Aro de acetato: figura con hueco, extruida y biselada
function extruirAro(formaExterior, huecos, material) {
  const forma = new THREE.Shape(formaExterior);
  huecos.forEach(h => forma.holes.push(new THREE.Path(h)));
  const geo = new THREE.ExtrudeGeometry(forma, {
    depth: 0.42, bevelEnabled: true, bevelThickness: 0.07,
    bevelSize: 0.06, bevelSegments: 3, curveSegments: 4
  });
  geo.translate(0, 0, -0.21);
  return new THREE.Mesh(geo, material);
}

// ============================================================
// Construye un par de lentes 3D completo
// ============================================================
export function crearLentes(modelo, colorId, micaId) {
  const tipo = modelo.tipo;
  const esMetalico = tipo === 'metal' || tipo === 'sinAro';
  const llevaPlaquetas = esMetalico || tipo === 'browline';
  const { a, b, puenteAncho, grosor } = modelo;
  const curvatura = modelo.curvatura ?? 0.08;      // envolvente de la cara (radianes)

  // --- Materiales (iluminación PBR: difusa + especular + reflejos del entorno) ---
  const matArmazon = new THREE.MeshPhysicalMaterial();
  aplicarColorArmazon(matArmazon, colorId);

  const matMica = new THREE.MeshPhysicalMaterial({
    transparent: true, side: THREE.DoubleSide, depthWrite: false
  });
  aplicarMica(matMica, micaId);

  // Detalle: bisagras plateadas, terminales negras o alambre dorado (browline)
  const matDetalle = new THREE.MeshStandardMaterial(
    tipo === 'browline' ? { color: 0xd6b25e, metalness: 1, roughness: 0.22 }
      : esMetalico ? { color: 0x121212, metalness: 0, roughness: 0.4 }
      : { color: 0xc9ccd1, metalness: 1, roughness: 0.25 });
  const matSilicon = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, transparent: true, opacity: 0.55, roughness: 0.25, clearcoat: 1
  });

  // --- Medidas a partir del contorno ---
  const contorno = contornoMica(modelo);
  const xs = contorno.map(p => p.x), ys = contorno.map(p => p.y);
  const xMax = Math.max(...xs), xMin = Math.min(...xs), yMax = Math.max(...ys);
  const cx = a + puenteAncho / 2 + grosor;    // centro de la mica derecha

  // ================= LADO DERECHO =================
  const lado = new THREE.Group();
  lado.name = 'ladoDerecho';

  const frente = new THREE.Group();
  frente.position.set(cx, 0, 0);
  frente.rotation.y = curvatura;               // ROTACIÓN: el aro sigue la curva de la cara
  lado.add(frente);

  // Mica
  const geoMica = new THREE.ShapeGeometry(new THREE.Shape(contorno), 12);
  normalizarUV(geoMica);
  const mica = new THREE.Mesh(geoMica, matMica);
  mica.renderOrder = 2;
  frente.add(mica);

  // Aro según el tipo de armazón
  const contorno3D = contorno.map(p => V(p.x, p.y, 0));
  if (tipo === 'metal') {
    frente.add(tubo(contorno3D, 180, grosor, true, matArmazon));
  } else if (tipo === 'acetato') {
    const exterior = contorno.map(p => {
      const extra = modelo.cejaGruesa ? 1 + 0.9 * Math.max(0, p.y / b) : 1;
      return p.clone().multiplyScalar(1 + (grosor * extra) / p.length());
    });
    frente.add(extruirAro(exterior, [contorno], matArmazon));
  } else if (tipo === 'browline') {
    // Ceja de acetato: solo el arco superior (de i = 0 a la mitad)
    const mitad = Math.floor(contorno.length / 2);
    const interior = contorno.slice(0, mitad + 1);
    const exterior = interior.map(p =>
      p.clone().multiplyScalar(1 + grosor * (1 + 1.4 * Math.max(0, p.y / b)) / p.length()));
    frente.add(extruirAro([...exterior, ...interior.slice().reverse()], [], matArmazon));
    // Alambre metálico inferior
    frente.add(tubo([...contorno3D.slice(mitad), contorno3D[0]], 100, 0.08, false, matDetalle));
  } else {
    // Sin aro: solo un canto de vidrio pulido para que se note el borde
    const matCanto = new THREE.MeshPhysicalMaterial({
      color: 0xffffff, transparent: true, opacity: 0.35, roughness: 0.05, clearcoat: 1
    });
    frente.add(tubo(contorno3D, 160, 0.05, true, matCanto));
  }

  // Bisagra
  const xh = cx + xMax + (esMetalico ? grosor * 0.5 : grosor) - 0.05;
  const yh = yMax * (esMetalico ? 0.55 : 0.5);
  const zh = -0.35 - curvatura * xMax;
  const bisagra = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, esMetalico ? 0.35 : 0.6, 0.8),
    esMetalico ? matArmazon : matDetalle);
  bisagra.position.set(xh, yh, zh);
  lado.add(bisagra);

  // Patilla (brazo que va hacia la oreja)
  const puntosPatilla = [
    V(xh + 0.05, yh, zh - 0.2),
    V(xh + 0.3, yh, zh - 3),
    V(xh + 0.55, yh - 0.1, zh - 8.5),
    V(xh + 0.6, yh - 0.7, zh - 11.3),
    V(xh + 0.45, yh - 2.0, zh - 12.8),
    V(xh + 0.25, yh - 3.3, zh - 13.4)
  ];
  const radioPatilla = esMetalico ? 0.085 : (modelo.id === 'deportivo' ? 0.24 : 0.19);
  lado.add(tubo(puntosPatilla, 80, radioPatilla, false, matArmazon));

  if (esMetalico) {
    // Terminal de plástico en la punta de la patilla
    lado.add(tubo(puntosPatilla.slice(2), 40, 0.16, false, matDetalle));
  }

  if (llevaPlaquetas) {
    // Plaqueta nasal de silicón + su brazo
    const posPlaqueta = V(cx + xMin + 0.4, -b * 0.45, -0.75);
    const plaqueta = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), matSilicon);
    plaqueta.scale.set(0.35, 1, 0.7);          // ESCALADO no uniforme: aplana la esfera
    plaqueta.rotation.y = 0.5;
    plaqueta.position.copy(posPlaqueta);
    lado.add(plaqueta);

    const brazo = new THREE.Mesh(new THREE.TubeGeometry(
      new THREE.QuadraticBezierCurve3(V(cx + xMin + 0.05, -b * 0.1, 0.1), V(cx + xMin + 0.1, -b * 0.35, -0.4), posPlaqueta),
      20, 0.04, 6, false), tipo === 'browline' ? matDetalle : matArmazon);
    lado.add(brazo);
  }

  // ================= LADO IZQUIERDO = ESPEJO del derecho =================
  const ladoIzq = lado.clone();
  ladoIzq.name = 'ladoIzquierdo';
  ladoIzq.scale.x = -1;                         // TRANSFORMACIÓN ESPEJO en X

  // ================= PUENTE (centro) =================
  const grupo = new THREE.Group();
  grupo.name = modelo.id;
  grupo.add(lado, ladoIzq);

  const xi = cx + xMin + (esMetalico || tipo === 'browline' ? 0.02 : -0.15);   // borde interno de la mica
  const yP = b * (esMetalico ? 0.3 : 0.35);
  const alturaArco = modelo.forma === 'redondo' ? 1.0 : 0.55;
  const radioPuente = esMetalico ? grosor * 0.95 : (tipo === 'browline' ? 0.08 : 0.3);
  grupo.add(new THREE.Mesh(new THREE.TubeGeometry(
    new THREE.QuadraticBezierCurve3(V(-xi, yP, 0.1), V(0, yP + alturaArco, 0.35), V(xi, yP, 0.1)),
    40, radioPuente, 10, false), tipo === 'browline' ? matDetalle : matArmazon));

  if (modelo.forma === 'aviador') {
    // Doble puente superior
    const xs2 = cx - a * 0.45;
    grupo.add(new THREE.Mesh(new THREE.TubeGeometry(
      new THREE.QuadraticBezierCurve3(V(-xs2, yMax * 0.92, 0.05), V(0, yMax * 0.92 + 0.15, 0.25), V(xs2, yMax * 0.92, 0.05)),
      40, 0.08, 8, false), matArmazon));
  }
  if (tipo === 'browline') {
    // Barra de acetato que une las dos cejas
    const xc = cx - a * 0.7, yc = b * 0.62 + grosor * 0.8;
    grupo.add(new THREE.Mesh(new THREE.TubeGeometry(
      new THREE.QuadraticBezierCurve3(V(-xc, yc, 0.05), V(0, yc - 0.1, 0.3), V(xc, yc, 0.05)),
      30, 0.22, 10, false), matArmazon));
  }

  grupo.traverse(o => { if (o.isMesh) o.castShadow = true; });
  grupo.userData = { matArmazon, matMica, matDetalle, matSilicon, modelo };
  return grupo;
}

// Libera la memoria de GPU de unos lentes que ya no se usan
export function liberarLentes(grupo) {
  grupo.traverse(o => {
    if (o.isMesh) {
      o.geometry.dispose();
      if (o.material !== grupo.userData.matArmazon) o.material.dispose();
    }
  });
  grupo.userData.matArmazon.dispose();
}
