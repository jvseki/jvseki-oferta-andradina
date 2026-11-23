"use client";

import { useMemo } from "react";
import { buildJMarkGeometry, createChromeMaterial } from "@/lib/jMarkGeometry";

/** Fase do reflexo que corre pela face do J; quem avança é o PointerRig. */
export const chromeSheen = { value: 0 };

/**
 * Fallback quando não existe /models/j-logo.glb: extruda o contorno do J
 * com bevel, reproduzindo o bisel do render original. Cromo em toda a
 * peça — testado com faces de frente/verso em preto piano separado do
 * bisel e ficou lendo como "bloco escuro com borda", não como o logo
 * cromado da referência.
 *
 * Uma face plana reflete uma direção só, por isso lia como chapa cinza.
 * O shader abaixo desenha faixas de aço na frente/verso, em coordenadas
 * de mundo: o reflexo escorre conforme o J gira. Só nas faces — o bisel
 * continua com o reflexo físico do ambiente.
 */
export function ExtrudedJMark() {
  // curveSegments/bevelSegments bem abaixo do padrão (24/8): o contorno
  // vetorizado (potrace) já vem com muitos comandos de curva próprios —
  // cada um subdividido pelo curveSegments — então o mesmo valor usado no
  // J antigo (14) gerava ~20 mil triângulos aqui. 5/3 volta pra ~4.8 mil
  // (o antigo, mais simples, ficava em ~760) sem ficar visivelmente
  // facetado nas curvas.
  const geometry = useMemo(() => buildJMarkGeometry({ curveSegments: 5, bevelSegments: 3 }), []);
  const chrome = useMemo(() => {
    const material = createChromeMaterial();
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uSheen = chromeSheen;
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vJWorld;\nvarying vec3 vJNormal;")
        .replace(
          "#include <project_vertex>",
          "#include <project_vertex>\nvJWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvJNormal = normal;",
        );
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nuniform float uSheen;\nvarying vec3 vJWorld;\nvarying vec3 vJNormal;")
        .replace(
          "#include <opaque_fragment>",
          `float jSweep = (vJWorld.x * 0.72 + vJWorld.y) * 1.5 + uSheen;
          float jBand = smoothstep(0.12, 0.88, 0.5 + 0.5 * sin(jSweep));
          float jGlint = pow(max(0.0, sin(jSweep * 0.5 + 0.7)), 28.0);
          vec3 jSteel = mix(vec3(0.035, 0.038, 0.045), vec3(0.86, 0.87, 0.9), jBand) + jGlint * 0.9;
          outgoingLight = mix(outgoingLight, jSteel, smoothstep(0.8, 0.98, abs(normalize(vJNormal).z)));
          #include <opaque_fragment>`,
        );
    };
    return material;
  }, []);

  return <mesh geometry={geometry} material={chrome} scale={0.024} />;
}
