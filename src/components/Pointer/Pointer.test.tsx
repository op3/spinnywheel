// SPDX-License-Identifier: Apache-2.0

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Pointer } from './Pointer';

describe('Pointer', () => {
  describe('Visibility', () => {
    it('is hidden when not spinning', () => {
      render(<Pointer isVisible={false} />);

      const pointer = screen.queryByRole('img', { name: /pointer/i });
      expect(pointer).not.toBeInTheDocument();
    });

    it('is visible when spinning', () => {
      render(<Pointer isVisible={true} />);

      const pointer = screen.getByRole('img', { name: /pointer/i });
      expect(pointer).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('has appropriate aria-label', () => {
      render(<Pointer isVisible={true} />);

      const pointer = screen.getByRole('img');
      expect(pointer).toHaveAttribute(
        'aria-label',
        'Pointer indicating current selection',
      );
    });
  });

  describe('Rendering', () => {
    it('renders triangle shape', () => {
      render(<Pointer isVisible={true} />);

      const pointer = screen.getByRole('img');
      const polygon = pointer.querySelector('polygon');

      expect(polygon).toBeInTheDocument();
    });
  });
});
