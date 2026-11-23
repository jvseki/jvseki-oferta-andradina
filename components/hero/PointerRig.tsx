"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import type { Group, PointLight } from "three";
import { MathUtils } from "three";
import type { MotionValue } from "framer-motion";
import type { PointerRigState } from "@/lib/usePointerRig";
import { chromeSheen } from "./ExtrudedJMark";
import { JMark } from "./JMark";

const MAX_Y_DEG = 20;
const MAX_X_DEG = 12;

// Pose de repouso: de frente é o ângulo que menos mostra o bisel. Girado,
// várias faces pegam luz ao mesmo tempo.
const REST_Y_DEG = 18;
const REST_X_DEG = 5;

// Giro extra ao longo da rolagem do hero — dá vida no mobile sem toque.
const SCROLL_ROTATION_DEG = 70;

// Mola levemente subamortecida: passa um tiquinho do alvo e volta, com peso.
const SPRING_K = 42;
const SPRING_C = 8.5;

const ENTRANCE_SECONDS = 1.55;
const TAU = Math.PI * 2;

const outExpo = (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
const outBack = (x: number) => 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2);

type IntroWindow = Window & { __jvIntroHold?: boolean };

type PointerRigProps = {
  pointerState: React.MutableRefObject<PointerRigState>;
  reduceMotion: boolean;
  scrollYProgress: MotionValue<number>;
};

/**
 * Movimento do J: entrada girando quando a abertura libera, flutuação
 * contínua, mola seguindo o ponteiro e inércia no clique/toque (gira e
 * assenta na volta inteira mais próxima). A luz orbita e o reflexo da
 * face acompanha a rotação. Sob reduced-motion, pose fixa.
 */
export function PointerRig({ pointerState, reduceMotion, scrollYProgress }: PointerRigProps) {
  const group = useRef<Group>(null);
  const light = useRef<PointLight>(null);
  const invalidate = useThree((s) => s.invalidate);
  const motion = useRef({ x: 0, y: 0, vx: 0, vy: 0, spin: 0, spinV: 0, time: 0, entrance: -1, held: false });

  useEffect(() => {
    motion.current.held = !reduceMotion && (window as IntroWindow).__jvIntroHold === true;
  }, [reduceMotion]);

  useFrame((_, rawDelta) => {
    const g = group.current;
    const l = light.current;
    if (!g || !l) return;
    const m = motion.current;

    if (reduceMotion) {
      g.rotation.set(MathUtils.degToRad(REST_X_DEG), MathUtils.degToRad(REST_Y_DEG), 0);
      g.position.y = 0;
      g.scale.setScalar(1);
      chromeSheen.value = 1.2;
      return;
    }

    const dt = Math.min(rawDelta, 0.05);
    m.time += dt;

    // Enquanto a abertura cobre a tela o J espera; quando ela libera, entra.
    if (m.held && (window as IntroWindow).__jvIntroHold !== true) {
      m.held = false;
      m.entrance = 0;
    }
    if (m.held) {
      g.scale.setScalar(0.001);
      return;
    }

    const { nx, ny, isTouch, dragging, kicks } = pointerState.current;
    if (kicks > 0) {
      m.spinV += 8.5 * kicks;
      pointerState.current.kicks = 0;
    }
    const active = isTouch ? dragging : true;
    const tx = active ? nx : 0;
    const ty = active ? ny : 0;

    const idleY = Math.sin(m.time * 0.55) * 0.17;
    const idleX = Math.sin(m.time * 0.8 + 1) * 0.055;
    const scrollDeg = scrollYProgress.get() * SCROLL_ROTATION_DEG;
    const targetY = MathUtils.degToRad(REST_Y_DEG + tx * MAX_Y_DEG + scrollDeg) + idleY;
    const targetX = MathUtils.degToRad(REST_X_DEG - ty * MAX_X_DEG) + idleX;

    m.vy += (SPRING_K * (targetY - m.y) - SPRING_C * m.vy) * dt;
    m.vx += (SPRING_K * (targetX - m.x) - SPRING_C * m.vx) * dt;
    m.y += m.vy * dt;
    m.x += m.vx * dt;

    // Inércia do giro: perde força e assenta numa volta inteira.
    m.spin += m.spinV * dt;
    const nearest = Math.round(m.spin / TAU) * TAU;
    m.spinV += (nearest - m.spin) * 9 * dt;
    m.spinV *= Math.exp(-dt * 2.4);

    let entranceSpin = 0;
    let scale = 1;
    if (m.entrance >= 0) {
      m.entrance += dt / ENTRANCE_SECONDS;
      const e = Math.min(1, m.entrance);
      entranceSpin = -(1 - outExpo(e)) * TAU * 1.15;
      scale = 0.68 + 0.32 * outBack(e);
      if (e >= 1) m.entrance = -1;
    }

    g.rotation.y = m.y + m.spin + entranceSpin;
    g.rotation.x = m.x;
    g.rotation.z = Math.sin(m.time * 0.42) * 0.028;
    g.position.y = Math.sin(m.time * 0.9) * 0.075;
    g.scale.setScalar(scale);

    const orbit = m.time * 0.7;
    l.position.x = MathUtils.damp(l.position.x, tx * 5 + Math.cos(orbit) * 3, 5, dt);
    l.position.y = MathUtils.damp(l.position.y, -ty * 5 + 2 + Math.sin(orbit) * 1.6, 5, dt);
    chromeSheen.value = m.time * 0.36 + g.rotation.y * 1.7 + tx * 0.7;

    invalidate();
  });

  return (
    <>
      <pointLight ref={light} position={[0, 2, 4]} intensity={10} color="#ffffff" />
      <JMark ref={group} />
    </>
  );
}
