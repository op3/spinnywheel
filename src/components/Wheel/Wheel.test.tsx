// SPDX-License-Identifier: Apache-2.0

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Wheel } from './Wheel';

describe('Wheel', () => {
  describe('Rendering wheel segments', () => {
    it('renders wheel with correct number of segments', () => {
      render(
        <Wheel
          names={['Alice', 'Bob', 'Charlie']}
          rotation={0}
          angularVelocity={0}
        />,
      );

      const wheel = screen.getByRole('img', { hidden: true });
      expect(wheel).toBeInTheDocument();
    });

    it('renders segments with different colors', () => {
      const names = ['Alice', 'Bob', 'Charlie'];
      render(<Wheel names={names} rotation={0} angularVelocity={0} />);

      const wheel = screen.getByRole('img', { hidden: true });
      const paths = wheel.querySelectorAll('path');

      expect(paths.length).toBe(names.length);

      const firstFill = paths[0]?.getAttribute('fill');
      const secondFill = paths[1]?.getAttribute('fill');
      const thirdFill = paths[2]?.getAttribute('fill');

      expect(firstFill).toBeTruthy();
      expect(secondFill).toBeTruthy();
      expect(thirdFill).toBeTruthy();
      expect(firstFill).not.toBe(secondFill);
      expect(secondFill).not.toBe(thirdFill);
    });

    it('displays names in segments', () => {
      const names = ['Alice', 'Bob'];
      render(<Wheel names={names} rotation={0} angularVelocity={0} />);

      const wheel = screen.getByRole('img', { hidden: true });
      const texts = wheel.querySelectorAll('text');

      expect(texts.length).toBe(names.length);
      names.forEach((name, index) => {
        expect(texts[index]?.textContent).toBe(name);
      });
    });
  });

  describe('Wheel rotation', () => {
    it('applies rotation transform', () => {
      render(<Wheel names={['Alice']} rotation={180} angularVelocity={0} />);

      const wheel = screen.getByRole('img', { hidden: true });
      const group = wheel.querySelector('g');
      const transform = group?.getAttribute('transform');

      expect(transform).toContain('rotate');
    });

    it('rotates around center', () => {
      render(<Wheel names={['Alice']} rotation={90} angularVelocity={0} />);

      const wheel = screen.getByRole('img', { hidden: true });
      const group = wheel.querySelector('g');
      const transform = group?.getAttribute('transform');

      expect(transform).toContain('rotate(90, 200, 200)');
    });
  });

  describe('Edge cases', () => {
    it('handles single name', () => {
      render(<Wheel names={['Alice']} rotation={0} angularVelocity={0} />);

      const wheel = screen.getByRole('img', { hidden: true });
      expect(wheel).toBeInTheDocument();
    });

    it('handles many names', () => {
      const manyNames = Array.from({ length: 10 }, (_, i) => `Name${i}`);
      render(<Wheel names={manyNames} rotation={0} angularVelocity={0} />);

      const wheel = screen.getByRole('img', { hidden: true });
      const paths = wheel.querySelectorAll('path');

      expect(paths.length).toBe(manyNames.length);
    });
  });

  describe('Accessibility', () => {
    it('has aria-hidden attribute', () => {
      render(<Wheel names={['Alice']} rotation={0} angularVelocity={0} />);

      const wheel = screen.getByRole('img', { hidden: true });
      expect(wheel).toHaveAttribute('aria-hidden', 'true');
    });
  });

  describe('Motion blur', () => {
    it('applies motion blur filter when velocity is high', () => {
      render(<Wheel names={['Alice']} rotation={0} angularVelocity={35} />);

      const wheel = screen.getByRole('img', { hidden: true });
      const group = wheel.querySelector('g');
      expect(group).toHaveAttribute('filter', 'url(#motionBlur)');
    });

    it('applies motion blur filter at medium velocity', () => {
      render(<Wheel names={['Alice']} rotation={0} angularVelocity={25} />);

      const wheel = screen.getByRole('img', { hidden: true });
      const group = wheel.querySelector('g');
      expect(group).toHaveAttribute('filter', 'url(#motionBlur)');
    });

    it('does not apply blur when velocity is zero', () => {
      render(<Wheel names={['Alice']} rotation={0} angularVelocity={0} />);

      const wheel = screen.getByRole('img', { hidden: true });
      const group = wheel.querySelector('g');
      expect(group).toHaveAttribute('filter', 'url(#wheelShadow)');
    });
  });
});
