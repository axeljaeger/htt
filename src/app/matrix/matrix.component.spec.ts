import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';

import { MatrixComponent } from './matrix.component';
import type { TransformationType } from '../add-transformations/add-transformations.component';

import { describe, beforeEach, it, expect } from 'vitest';

describe('MatrixComponent', () => {
  let component: MatrixComponent;
  let fixture: ComponentFixture<MatrixComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MatrixComponent],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(MatrixComponent);
    component = fixture.componentInstance;
  });

  const setup = async (transformationType: TransformationType, matrix = new DOMMatrix()) => {
    fixture.componentRef.setInput('value', { transformationType, matrix });
    await fixture.whenStable();
  };

  const input = () => (fixture.nativeElement as HTMLElement).querySelector('input');

  const slide = async (value: number) => {
    input().valueAsNumber = value;
    input().dispatchEvent(new Event('input'));
    await fixture.whenStable();
  };

  // a, b, c, d, e, f as in DOMMatrix: b is the lower left cell, c the upper right one
  const values = () => {
    const { a, b, c, d, e, f } = component.value().matrix;
    return [a, b, c, d, e, f];
  };

  it('shears along x with the upper right cell', async () => {
    await setup('Shearing');
    await slide(2);
    expect(values()).toEqual([1, 0, 2, 1, 0, 0]);
    expect(input().valueAsNumber).toBe(2);
  });

  it('shears along y with the lower left cell and keeps x', async () => {
    await setup('Shearing', new DOMMatrix([1, 0, 2, 1, 0, 0]));
    component.clickAffectedDimension('x');
    component.clickAffectedDimension('y');
    await slide(3);
    expect(values()).toEqual([1, 3, 2, 1, 0, 0]);
  });

  it('leaves the matrix alone when a second cell is selected, then changes both', async () => {
    await setup('Scaling', new DOMMatrix([3, 0, 0, 1, 0, 0]));
    component.clickAffectedDimension('y');
    await fixture.whenStable();
    expect(values()).toEqual([3, 0, 0, 1, 0, 0]);
    expect([...fixture.nativeElement.querySelectorAll('.highlight')].map((e) => e.textContent)).toEqual(['3.00', '1.00']);

    await slide(2);
    expect(values()).toEqual([2, 0, 0, 2, 0, 0]);
  });

  it('disables the slider when no cell is selected', async () => {
    await setup('Translation');
    expect(input().disabled).toBe(false);
    component.clickAffectedDimension('x');
    await fixture.whenStable();
    expect(input().disabled).toBe(true);
  });

  it.each([-270, -180, 200, 360])('keeps the slider at %d degrees', async (angle) => {
    await setup('Rotation');
    await slide(angle);
    expect(input().valueAsNumber).toBe(angle);
  });
});
