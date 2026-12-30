import { describe, it, expect } from 'vitest';

import { createGrid, createViewport } from './viewport';

describe('viewport', () => {
  const size = { width: 400, height: 600 };

  it.each([
    [1, 1.5],
    [6, 1.5],
    [-15, 4],
    [2, -300],
    [0, 0],
  ])('shows the point (%d, %d)', (x, y) => {
    const viewport = createViewport(size, [{ x, y }]);
    const screenX = viewport.x + x * viewport.scale;
    const screenY = viewport.y - y * viewport.scale;
    expect(screenX).toBeGreaterThanOrEqual(0);
    expect(screenX).toBeLessThanOrEqual(size.width);
    expect(screenY).toBeGreaterThanOrEqual(0);
    expect(screenY).toBeLessThanOrEqual(size.height);
  });

  it('keeps its scale while a point moves a little', () => {
    const scale = (x: number) => createViewport(size, [{ x, y: 0 }]).scale;
    expect(scale(6.1)).toBe(scale(6));
  });

  it.each([80, 27, 3, 0.4])('keeps the grid readable at %d pixels per unit', (scale) => {
    const { vertical } = createGrid(size, { x: 200, y: 300, scale });
    expect(vertical[1].position - vertical[0].position).toBeGreaterThanOrEqual(20);
    const labels = vertical.filter((line) => line.labelled && line.value > 0);
    expect(labels.length).toBeGreaterThan(0);
    expect(labels[1].position - labels[0].position).toBeGreaterThanOrEqual(40);
  });

  it('places the grid lines where the drawing puts their values', () => {
    const { vertical, horizontal } = createGrid(size, { x: 200, y: 300, scale: 50 });
    expect(vertical.find((line) => line.value === 2).position).toBe(300);
    expect(horizontal.find((line) => line.value === 2).position).toBe(200);
  });
});
