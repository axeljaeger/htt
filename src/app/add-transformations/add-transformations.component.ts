import { ChangeDetectionStrategy, Component, ElementRef, inject, input, output, signal } from '@angular/core';

export type TransformationType = 'Rotation' | 'Scaling' | 'Shearing' | 'Translation';

@Component({
    selector: 'app-add-transformations',
    templateUrl: './add-transformations.component.html',
    styleUrls: ['./add-transformations.component.css'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
      '[style.--accent]': 'color()',
      '[class.open]': 'open()',
      '(document:click)': 'closeOnOutsideClick($event)'
    }
})
export class AddTransformationsComponent {
  color = input<string>();
  public addTransformation = output<TransformationType>();

  // Touch devices cannot hover, so there the buttons open with a tap.
  protected open = signal(false);
  private element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected add(type: TransformationType) {
    this.open.set(false);
    this.addTransformation.emit(type);
  }

  protected closeOnOutsideClick(event: Event) {
    if (!this.element.contains(event.target as Node)) {
      this.open.set(false);
    }
  }
}
