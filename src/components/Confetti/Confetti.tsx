// SPDX-License-Identifier: Apache-2.0

import { useEffect, useMemo, useState } from 'react';
import './Confetti.less';

export interface ConfettiProps {
  isShowing: boolean;
}

const PARTICLE_COUNT = 320;
const COLORS = [
  '#FF2D55',
  '#00E676',
  '#2196F3',
  '#FFC107',
  '#9C27B0',
  '#FF5722',
  '#00BCD4',
  '#E91E63',
  '#8BC34A',
  '#FF9800',
];

const pseudoRandom = (index: number): number => {
  const x = Math.sin(index * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

const seededRandomRange = (min: number, max: number, seed: number): number => {
  return pseudoRandom(seed) * (max - min) + min;
};

interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rotation: number;
  rotationSpeed: number;
  color: string;
  size: number;
  opacity: number;
}

const createParticles = (showingCount: number): Particle[] => {
  return Array.from({ length: PARTICLE_COUNT }, (_, i) => {
    const seedBase = showingCount * 1000;
    const angle = seededRandomRange(0, Math.PI * 2, seedBase + i * 3);
    const speed = seededRandomRange(8, 25, seedBase + i * 3 + 1);
    const vx = Math.cos(angle) * speed;
    const vy =
      Math.sin(angle) * speed - seededRandomRange(20, 40, seedBase + i * 3 + 2);

    return {
      id: i,
      x: 0,
      y: 0,
      vx,
      vy,
      rotation: 0,
      rotationSpeed: seededRandomRange(-15, 15, seedBase + i * 3 + 3),
      color:
        COLORS[
          Math.floor(seededRandomRange(0, COLORS.length, seedBase + i * 3 + 4))
        ]!,
      size: seededRandomRange(6, 14, seedBase + i * 3 + 5),
      opacity: 1,
    };
  });
};

export const Confetti = ({ isShowing }: ConfettiProps) => {
  const [particles, setParticles] = useState<Particle[]>([]);
  const [showingCount, setShowCount] = useState(0);
  const [wasShowing, setWasShowing] = useState(false);
  const [firstUseParticles, setFirstUseParticles] = useState(true);

  const isFirstShow = isShowing && !wasShowing;
  const isHide = !isShowing && wasShowing;

  if (isFirstShow) {
    setShowCount((prev) => prev + 1);
    setParticles([]);
    setFirstUseParticles(true);
    setWasShowing(true);
  }
  if (isHide) {
    setWasShowing(false);
  }

  const initialParticles = useMemo(() => {
    if (firstUseParticles && isShowing) {
      return createParticles(showingCount);
    }
    return [];
  }, [firstUseParticles, isShowing, showingCount]);

  useEffect(() => {
    if (!isShowing) {
      return;
    }

    let animationFrameId: number;
    let startTimestamp: number | null = null;

    const animate = (timestamp: number) => {
      if (!startTimestamp) {
        startTimestamp = timestamp;
      }

      const gravity = 0.5;
      const airResistance = 0.995;
      const elapsedTime = (timestamp - startTimestamp) / 1000;

      setParticles((prev) => {
        if (prev.length === 0 && firstUseParticles) {
          setFirstUseParticles(false);
          return initialParticles;
        }
        return prev
          .map((p) => ({
            ...p,
            x: p.x + p.vx,
            y: p.y + p.vy,
            vx: p.vx * airResistance,
            vy: p.vy * airResistance + gravity,
            rotation: p.rotation + p.rotationSpeed,
            opacity: Math.max(0, 1 - elapsedTime * 0.35),
          }))
          .filter((p) => p.opacity > 0 && p.y < 1000 && Math.abs(p.x) < 1000);
      });

      if (elapsedTime < 3) {
        animationFrameId = requestAnimationFrame(animate);
      }
    };

    animationFrameId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [isShowing, initialParticles, firstUseParticles]);

  const displayParticles =
    particles.length === 0 ? initialParticles : particles;

  if (!isShowing) return null;

  return (
    <div className={'confetti'} data-testid="confetti" aria-hidden="true">
      {displayParticles.map((particle) => (
        <div
          key={particle.id}
          data-testid={`confetti-particle-${particle.id}`}
          className={'confetti__particle'}
          style={{
            transform: `translate(${particle.x}px, ${particle.y}px) rotate(${particle.rotation}deg)`,
            opacity: particle.opacity,
            width: `${particle.size}px`,
            height: `${particle.size}px`,
            backgroundColor: particle.color,
          }}
        />
      ))}
    </div>
  );
};
