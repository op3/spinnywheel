// SPDX-License-Identifier: Apache-2.0

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Confetti } from './Confetti';

describe('Confetti', () => {
  describe('Visibility', () => {
    it('does not render when not showing', () => {
      const { container } = render(<Confetti isShowing={false} />);

      const confetti = container.querySelector('[data-testid="confetti"]');
      expect(confetti).not.toBeInTheDocument();
    });

    it('renders when showing', () => {
      const { container } = render(<Confetti isShowing={true} />);

      const particles = container.querySelectorAll(
        '[data-testid^="confetti-particle-"]',
      );
      expect(particles.length).toBeGreaterThan(0);
    });
  });

  describe('Particle rendering', () => {
    it('renders multiple particles', () => {
      const { container } = render(<Confetti isShowing={true} />);

      const particles = container.querySelectorAll(
        '[data-testid^="confetti-particle-"]',
      );
      expect(particles.length).toBe(320);
    });

    it('particles have different colors', () => {
      const { container } = render(<Confetti isShowing={true} />);

      const particles = container.querySelectorAll(
        '[data-testid^="confetti-particle-"]',
      );
      const colors = new Set();

      particles.forEach((particle) => {
        const element = particle as HTMLElement;
        const color = element.style.backgroundColor;
        if (color) {
          colors.add(color);
        }
      });

      expect(colors.size).toBeGreaterThan(1);
    });
  });

  describe('Accessibility', () => {
    it('is hidden from screen readers', () => {
      render(<Confetti isShowing={true} />);

      const confetti = screen.queryByRole('img', { hidden: true });
      expect(confetti).not.toBeInTheDocument();
    });
  });
});
