// SPDX-License-Identifier: Apache-2.0

import './Pointer.less';

export interface PointerProps {
  isVisible?: boolean;
}

export const Pointer = ({ isVisible = true }: PointerProps) => {
  if (!isVisible) return null;

  return (
    <svg
      role="img"
      aria-label="Pointer indicating current selection"
      className={'pointer'}
      viewBox="0 0 60 70"
      width="60"
      height="70"
    >
      <defs>
        <filter id="pointerShadow" x="-50%" y="-50%" width="200%" height="200%">
          <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.5" />
        </filter>
      </defs>
      <polygon
        points="0,0 60,0 30,65"
        fill="#FFD700"
        stroke="#FFA500"
        strokeWidth="3"
        filter="url(#pointerShadow)"
      />
    </svg>
  );
};
