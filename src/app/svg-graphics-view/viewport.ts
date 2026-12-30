export interface Size {
  width: number;
  height: number;
}

/** Where the origin sits on the screen, and how many pixels one unit takes. */
export interface Viewport {
  x: number;
  y: number;
  scale: number;
}

export interface GridLine {
  value: number;
  position: number;
  labelled: boolean;
}

const MAX_SCALE = 80;
const MARGIN = 24;
const MIN_LINE_DISTANCE = 20;
const MIN_LABEL_DISTANCE = 40;
const LABEL_EDGE_DISTANCE = 12;

/** Keeps the origin in the centre and picks a scale at which all points are visible. */
export const createViewport = (
  { width, height }: Size,
  points: { x: number; y: number }[],
): Viewport => {
  const extentX = Math.max(...points.map((p) => Math.abs(p.x)));
  const extentY = Math.max(...points.map((p) => Math.abs(p.y)));
  const fitting = Math.min(
    MAX_SCALE,
    Math.max(width / 2 - MARGIN, 1) / extentX,
    Math.max(height / 2 - MARGIN, 1) / extentY,
  );

  // Zoom in steps. Otherwise the picture would seem to stand still
  // while a slider moves it along the edge.
  const scale = 2 ** (Math.floor(Math.log2(fitting) * 4) / 4);

  return { x: width / 2, y: height / 2, scale };
};

/** The smallest of 1, 2, 5, 10, 20, 50, ... that keeps the lines apart. */
const gridStep = (scale: number) => {
  const minStep = Math.max(1, MIN_LINE_DISTANCE / scale);
  const power = 10 ** Math.floor(Math.log10(minStep));
  return [1, 2, 5, 10].map((n) => n * power).find((step) => step >= minStep);
};

const createLines = (length: number, scale: number): GridLine[] => {
  const step = gridStep(scale);
  const labelEvery = Math.ceil(MIN_LABEL_DISTANCE / (step * scale));
  const count = Math.floor(length / 2 / (step * scale));

  return Array.from({ length: 2 * count + 1 }, (_, index) => {
    const n = index - count;
    const position = length / 2 + n * step * scale;
    return {
      value: n * step,
      position,
      labelled:
        n !== 0 &&
        n % labelEvery === 0 &&
        // No room for a whole label at the very edge
        Math.min(position, length - position) >= LABEL_EDGE_DISTANCE,
    };
  });
};

export const createGrid = ({ width, height }: Size, { scale }: Viewport) => ({
  vertical: createLines(width, scale),
  // y points up
  horizontal: createLines(height, scale).map((line) => ({
    ...line,
    position: height - line.position,
  })),
});
