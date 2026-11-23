import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { J_PATH_D } from "./jMarkPath";

export type JMarkGeometryOptions = {
  depth?: number;
  bevelThickness?: number;
  bevelSize?: number;
  bevelSegments?: number;
  curveSegments?: number;
};

// Contorno do J (vetorizado de public/logo/j-novo.jpeg via potrace,
// normalizado pro viewBox 0 0 100 140 — mesmo sistema de coordenadas de
// public/logo/j-mark.svg, que guarda a mesma forma como referência
// visual). fill-rule evenodd é o que faz a fenda do topo e o furo do
// gancho virarem buracos de verdade, não preenchidos.
// SVGLoader.parse() é síncrono — só faz parsing de uma string, sem fetch
// nenhum. É a mesma garantia que a versão anterior (Shape construído à
// mão) já tinha, só que agora a forma vem do path vetorizado real.
const J_SVG_MARKUP = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 140"><path d="${J_PATH_D}" fill="#ffffff" fill-rule="evenodd"/></svg>`;

/**
 * Contorno do J. SVGLoader.parse(string) — não SVGLoader.createShapes(),
 * que está deprecated na versão instalada do three e emite warning no
 * console; path.toShapes() é o substituto direto indicado pela própria
 * lib, com o mesmo resultado (fill-rule evenodd → subpaths internos
 * viram shape.holes automaticamente, sem mapeamento manual).
 */
export function buildJMarkGeometry(opts: JMarkGeometryOptions = {}) {
  const data = new SVGLoader().parse(J_SVG_MARKUP);
  const path = data.paths[0];
  const shapes = path.toShapes();

  const geo = new THREE.ExtrudeGeometry(shapes, {
    depth: opts.depth ?? 22,
    bevelEnabled: true,
    // A silhueta vetorizada tem pontas finas (o bico do topo, a cauda
    // inferior) e canais estreitos nos buracos internos — o bisel 2.2 da
    // forma antiga (desenhada mais "gorda" à mão) auto-intersectava
    // nesses trechos finos, gerando geometria degenerada/artefatos
    // visíveis no bico. 0.9 é o maior valor que ainda fica limpo nas
    // pontas mais finas, testado visualmente.
    bevelThickness: opts.bevelThickness ?? 0.9,
    bevelSize: opts.bevelSize ?? 0.9,
    bevelSegments: opts.bevelSegments ?? 8,
    curveSegments: opts.curveSegments ?? 24,
  });

  // O contorno é Y-pra-baixo (convenção de tela); centraliza e corrige a
  // orientação pra ficar de pé no espaço 3D.
  geo.center();
  geo.rotateZ(Math.PI);
  geo.rotateY(Math.PI);
  geo.computeVertexNormals();
  return geo;
}

/** Cromo em toda a peça — ver nota em ExtrudedJMark sobre por que não
 * separar face preta do bisel. */
export function createChromeMaterial() {
  return new THREE.MeshPhysicalMaterial({
    color: "#ffffff",
    metalness: 1,
    // 0.05 (quase espelho perfeito) refletindo um ambiente Lightformer de
    // resolução baixa (64) lia como manchas chapadas em vez de gradiente
    // metálico — um pouco mais de rugosidade borra o suficiente pra
    // parecer superfície polida de verdade, não plástico liso.
    roughness: 0.16,
    envMapIntensity: 0.85,
    clearcoat: 0.4,
  });
}
