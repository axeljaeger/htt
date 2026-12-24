import { ChangeDetectionStrategy, Component, computed, input, linkedSignal, model, output, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { CdkDrag, CdkDragHandle } from '@angular/cdk/drag-drop';

import { TransformationEntry } from '../app.component';
import { FormValueControl } from '@angular/forms/signals';

export type MatrixElement = 'a11' | 'a21' | 'a12' | 'a22';
export type Dimension = 'x' | 'y';

const isSameAngle = (a: number, b: number) => (a - b) % 360 === 0;

@Component({
    selector: 'app-matrix',
    hostDirectives: [CdkDrag],
    imports: [DecimalPipe, CdkDragHandle],
    templateUrl: './matrix.component.html',
    styleUrls: ['./matrix.component.css'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
      '[style.--accent]': 'color()'
    }
})
export class MatrixComponent implements FormValueControl<TransformationEntry> {
  value = model<TransformationEntry>();
  color = input<string>();
  deleteMatrix = output<void>();

  affectedDimensions = signal<Dimension[]>(['x']);

  formConstraints = computed(() => this.value().transformationType === 'Rotation' ? {
    min: -360,
    max: 360,
    step: 1
  } : {
    min: -10,
    max: 10,
    step: 0.1
  });

  matrixValue = computed(() => this.value().matrix);

  sliderDisabled = computed(() =>
    this.value().transformationType !== 'Rotation' && this.affectedDimensions().length === 0);

  // The slider follows the matrix. Angles that differ by a full turn give the
  // same matrix, so keep the slider where it is when it already fits.
  sliderModel = linkedSignal<number, number>({
    source: () => this.readSliderValue(),
    computation: (next, previous) =>
      previous !== undefined
        && this.value().transformationType === 'Rotation'
        && isSameAngle(next, previous.value)
        ? previous.value
        : next,
  });

  updateValueFromSlider(val: number) {
    this.sliderModel.set(val);
    this.value.update(entry => ({
      ...entry,
      matrix: this.createMatrix(entry, val)
    }));
  }

  clickAffectedDimension(dimension: Dimension) {
    const affectedDimensions = this.affectedDimensions();
    if (affectedDimensions.includes(dimension)) {
      this.affectedDimensions.set(affectedDimensions.filter(d => d !== dimension));
    } else {
      this.affectedDimensions.set([...affectedDimensions, dimension]);
    }
  }

  private readSliderValue(): number {
    const { transformationType, matrix } = this.value();
    const useY = this.affectedDimensions()[0] === 'y';

    switch (transformationType) {
      case 'Rotation':
        return Math.round(180 * Math.atan2(matrix.m12, matrix.m11) / Math.PI);
      case 'Scaling':
        return useY ? matrix.m22 : matrix.m11;
      case 'Translation':
        return useY ? matrix.m42 : matrix.m41;
      case 'Shearing':
        return useY ? matrix.m12 : matrix.m21;
    }
  }

  private createMatrix({ transformationType, matrix }: TransformationEntry, slider: number): DOMMatrix {
    const dimensions = this.affectedDimensions();
    const x = (current: number) => dimensions.includes('x') ? slider : current;
    const y = (current: number) => dimensions.includes('y') ? slider : current;

    switch (transformationType) {
      case 'Rotation':
        return new DOMMatrix().rotateSelf(0, 0, slider);
      case 'Scaling':
        return new DOMMatrix([x(matrix.m11), 0, 0, y(matrix.m22), 0, 0]);
      case 'Translation':
        return new DOMMatrix([1, 0, 0, 1, x(matrix.m41), y(matrix.m42)]);
      case 'Shearing':
        return new DOMMatrix([1, y(matrix.m12), x(matrix.m21), 1, 0, 0]);
    }
  }
}
