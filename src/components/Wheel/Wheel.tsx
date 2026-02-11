// SPDX-License-Identifier: Apache-2.0

import { useEffect, useMemo, useState } from 'react';
import './Wheel.less';

export interface WheelProps {
  names: string[];
  rotation: number;
  angularVelocity: number;
}

const COLOR_PALETTE = [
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
  '#3F51B5',
  '#4CAF50',
  '#FF4081',
  '#03A9F4',
  '#795548',
  '#9E9E9E',
  '#607D8B',
  '#F44336',
  '#4CAF50',
  '#FFEB3B',
];

const generateColors = (count: number): string[] => {
  const colors: string[] = [];
  for (let i = 0; i < count; i++) {
    colors.push(COLOR_PALETTE[i % COLOR_PALETTE.length]!);
  }
  return colors;
};

const MAX_VELOCITY = 50;
const MAX_BLUR = 6;

export const Wheel = ({ names, rotation, angularVelocity }: WheelProps) => {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (event: MediaQueryListEvent) =>
      setPrefersReducedMotion(event.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  const blurIntensity = prefersReducedMotion
    ? 0
    : Math.max(0, (Math.abs(angularVelocity) / MAX_VELOCITY) * MAX_BLUR - 2);

  const displayNames =
    names.length > 0 ? names : Array.from({ length: 8 }, () => '');

  const segments = useMemo(() => {
    const count = displayNames.length;
    if (count === 0) return [];

    const anglePerSegment = 360 / count;
    const radius = count === 1 ? 180 : 180;
    const centerX = 200;
    const centerY = 200;

    return displayNames.map((name, index) => {
      const startAngle = index * anglePerSegment;
      const endAngle = (index + 1) * anglePerSegment;

      const startRad = (startAngle * Math.PI) / 180;
      const endRad = (endAngle * Math.PI) / 180;

      const x1 = centerX + radius * Math.cos(startRad);
      const y1 = centerY + radius * Math.sin(startRad);
      const x2 = centerX + radius * Math.cos(endRad);
      const y2 = centerY + radius * Math.sin(endRad);

      const largeArcFlag = anglePerSegment > 180 ? 1 : 0;

      let pathData: string;
      if (count === 1) {
        pathData = `M ${centerX} ${centerY - radius} A ${radius} ${radius} 0 1 1 ${centerX} ${centerY + radius} A ${radius} ${radius} 0 1 1 ${centerX} ${centerY - radius} Z`;
      } else {
        pathData = `M ${centerX} ${centerY} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;
      }

      const textAngle = startAngle + anglePerSegment / 2;
      const textRad = (textAngle * Math.PI) / 180;
      const textRadius = radius * 0.65;
      const textX = centerX + textRadius * Math.cos(textRad);
      const textY = centerY + textRadius * Math.sin(textRad);

      return {
        name,
        pathData,
        textX,
        textY,
        textAngle,
      };
    });
  }, [displayNames]);

  const colors = useMemo(
    () => generateColors(Math.max(displayNames.length, 8)),
    [displayNames.length],
  );

  return (
    <svg
      role="img"
      aria-hidden="true"
      className={'wheel'}
      viewBox="0 0 400 400"
      width="400"
      height="400"
    >
      <defs>
        <filter id="wheelShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="4" stdDeviation="8" floodOpacity="0.4" />
        </filter>
        <filter id="motionBlur">
          <feGaussianBlur
            in="SourceGraphic"
            stdDeviation={blurIntensity.toFixed(2)}
          />
        </filter>
      </defs>
      <g
        transform={`rotate(${rotation}, 200, 200)`}
        filter={blurIntensity > 0 ? 'url(#motionBlur)' : 'url(#wheelShadow)'}
      >
        {segments.map((segment, index) => (
          <g key={`${segment.name}-${index}`}>
            <path
              d={segment.pathData}
              fill={colors[index]}
              stroke="rgba(255, 255, 255, 0.3)"
              strokeWidth="2"
            />
            <text
              x={segment.textX}
              y={segment.textY}
              fill="white"
              fontSize="20"
              fontWeight="700"
              textAnchor="middle"
              dominantBaseline="middle"
              transform={`rotate(${segment.textAngle}, ${segment.textX}, ${segment.textY})`}
              style={{
                filter: blurIntensity > 2 ? 'url(#motionBlur)' : undefined,
                textShadow:
                  '0 2px 4px rgba(0,0,0,0.8), 0 0 2px rgba(0,0,0,0.5)',
              }}
            >
              {segment.name}
            </text>
          </g>
        ))}
      </g>
      <circle
        cx="200"
        cy="200"
        r="40"
        fill="white"
        stroke="rgba(0, 0, 0, 0.1)"
        strokeWidth="2"
        filter="url(#wheelShadow)"
      />
    </svg>
  );
};
