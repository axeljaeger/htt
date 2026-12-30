import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import type { CdkDragDrop } from '@angular/cdk/drag-drop';

import { AppComponent } from './app.component';

import { describe, beforeEach, it, expect } from 'vitest';

describe('AppComponent', () => {
  let fixture: ComponentFixture<AppComponent>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(AppComponent);
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  const matrixElements = () => [...element.querySelectorAll('app-matrix')];

  // The numbers of every matrix as the user reads them, row by row.
  const shownMatrices = () =>
    matrixElements().map((matrix) =>
      [...matrix.querySelectorAll('mn')].map((n) => Number(n.textContent)),
    );

  // The same matrices, taken from the values the picture is drawn with.
  const modelMatrices = () =>
    fixture.componentInstance['matrices']().map((m) =>
      [m.a, m.c, m.e, m.b, m.d, m.f, 0, 0, 1].map((n) => Number(n.toFixed(2))),
    );

  const expectShownToMatchModel = () => {
    // toBeCloseTo treats 0 and -0 as equal
    const shown = shownMatrices().flat();
    const model = modelMatrices().flat();
    expect(shown.length).toBe(model.length);
    shown.forEach((n, i) => expect(n).toBeCloseTo(model[i], 5));
  };

  const slider = (index: number) =>
    matrixElements()[index].querySelector<HTMLInputElement>('input[type=range]');

  const slide = async (index: number, value: number) => {
    slider(index).valueAsNumber = value;
    slider(index).dispatchEvent(new Event('input'));
    await fixture.whenStable();
  };

  // Adds to the far left of the equation.
  const add = async (name: string) => {
    element.querySelector<HTMLElement>(`button[aria-label="Add ${name}"]`).click();
    await fixture.whenStable();
  };

  const clickCell = async (index: number, cell: number) => {
    matrixElements()[index]
      .querySelectorAll('.highlight')
      [cell].querySelector('mn')
      .dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await fixture.whenStable();
  };

  const move = async (previousIndex: number, currentIndex: number) => {
    fixture.componentInstance['drop']({
      previousIndex,
      currentIndex,
    } as CdkDragDrop<any>);
    await fixture.whenStable();
  };

  const remove = async (index: number) => {
    matrixElements()[index].querySelector<HTMLElement>('.deleteIcon').click();
    await fixture.whenStable();
  };

  // Where the last picture puts the point (0, 0).
  const finalOrigin = () => {
    const pictures = element.querySelectorAll('use[transform]');
    const m = new DOMMatrix(pictures[pictures.length - 1].getAttribute('transform'));
    return [m.e, m.f];
  };

  // Where a point of the last picture ends up on the screen.
  const onScreen = (x: number, y: number) => {
    const pictures = element.querySelectorAll<SVGGraphicsElement>('use[transform]');
    return new DOMPoint(x, y).matrixTransform(pictures[pictures.length - 1].getScreenCTM());
  };

  it('draws the y axis pointing up', () => {
    expect(onScreen(0, 1).y).toBeLessThan(onScreen(0, 0).y);
  });

  it('leans the picture to the right for a positive shear along x', async () => {
    await add('shear');
    expect(onScreen(0, 1).x).toBeGreaterThan(onScreen(0, 0).x);
    expect(onScreen(0, 1).y).toBeLessThan(onScreen(0, 0).y);
  });

  it('turns the picture counterclockwise for a positive angle', async () => {
    await add('rotation');
    // At 90 degrees, the x axis points up.
    expect(onScreen(1, 0).y).toBeLessThan(onScreen(0, 0).y);
    expect(onScreen(1, 0).x).toBeCloseTo(onScreen(0, 0).x);
  });

  it('starts with a translation', () => {
    expect(shownMatrices()).toEqual([[1, 0, 5, 0, 1, 0, 0, 0, 1]]);
  });

  it('applies the matrices from right to left, as the equation reads', async () => {
    await add('rotation');
    // x' = R(90) * T(5, 0) * x
    let [x, y] = finalOrigin();
    expect(x).toBeCloseTo(0);
    expect(y).toBeCloseTo(5);

    await move(0, 1);
    // x' = T(5, 0) * R(90) * x
    [x, y] = finalOrigin();
    expect(x).toBeCloseTo(5);
    expect(y).toBeCloseTo(0);
  });

  it.each(['rotation', 'translation', 'scaling', 'shear'])(
    'shows the values of an added %s that the picture uses',
    async (name) => {
      await add(name);
      expectShownToMatchModel();
      await slide(0, 3);
      expectShownToMatchModel();
    },
  );

  it('sets the slider of an added rotation to 90 degrees', async () => {
    await add('rotation');
    expect(slider(0).valueAsNumber).toBe(90);
    expect(slider(1).valueAsNumber).toBe(5);
  });

  it('keeps the values of each matrix when matrices are reordered', async () => {
    await add('translation');
    await clickCell(0, 0);
    await clickCell(0, 1);
    await slide(0, 3);
    const [first, second] = shownMatrices();

    await move(0, 1);

    expect(shownMatrices()).toEqual([second, first]);
    expectShownToMatchModel();
    // The selected cell moves along with its matrix.
    expect(slider(1).valueAsNumber).toBe(3);
  });

  it('keeps the remaining matrix when another one is deleted', async () => {
    await add('rotation');
    await remove(0);
    expect(shownMatrices()).toEqual([[1, 0, 5, 0, 1, 0, 0, 0, 1]]);
    expectShownToMatchModel();
  });

  it('can add a transformation after the last one was deleted', async () => {
    await remove(0);
    expect(matrixElements().length).toBe(0);
    await add('scaling');
    expect(matrixElements().length).toBe(1);
    expectShownToMatchModel();
  });
});
