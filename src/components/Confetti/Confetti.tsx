import { useEffect, useRef, useState } from 'react';
import styles from './Confetti.module.less';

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

function randomRange(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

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

export function Confetti({ isShowing }: ConfettiProps) {
  const [particles, setParticles] = useState<Particle[]>([]);
  const animationRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isShowing) {
      setParticles([]);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      startTimeRef.current = null;
      return;
    }

    const newParticles: Particle[] = Array.from({ length: PARTICLE_COUNT }, (_, i) => {
      const angle = randomRange(0, Math.PI * 2);
      const speed = randomRange(8, 25);
      const vx = Math.cos(angle) * speed;
      const vy = Math.sin(angle) * speed - randomRange(20, 40);

      return {
        id: i,
        x: 0,
        y: 0,
        vx,
        vy,
        rotation: 0,
        rotationSpeed: randomRange(-15, 15),
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        size: randomRange(6, 14),
        opacity: 1,
      };
    });

    setParticles(newParticles);

    const animate = (timestamp: number) => {
      if (!startTimeRef.current) {
        startTimeRef.current = timestamp;
      }

      const gravity = 0.5;
      const airResistance = 0.995;
      const elapsedTime = (timestamp - startTimeRef.current) / 1000;

      setParticles((prevParticles) =>
        prevParticles
          .map((p) => ({
            ...p,
            x: p.x + p.vx,
            y: p.y + p.vy,
            vx: p.vx * airResistance,
            vy: p.vy * airResistance + gravity,
            rotation: p.rotation + p.rotationSpeed,
            opacity: Math.max(0, 1 - elapsedTime * 0.35),
          }))
          .filter((p) => p.opacity > 0 && p.y < 1000 && Math.abs(p.x) < 1000)
      );

      if (elapsedTime < 3) {
        animationRef.current = requestAnimationFrame(animate);
      }
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isShowing]);

  if (!isShowing) return null;

  return (
    <div className={styles.confetti} data-testid="confetti" aria-hidden="true">
      {particles.map((particle) => (
        <div
          key={particle.id}
          data-testid={`confetti-particle-${particle.id}`}
          className={styles.particle}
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
}
