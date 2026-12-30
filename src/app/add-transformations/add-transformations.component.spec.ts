import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';

import { AddTransformationsComponent } from './add-transformations.component';

import { describe, beforeEach, it, expect } from 'vitest';

describe('AddTransformationsComponent', () => {
  let component: AddTransformationsComponent;
  let fixture: ComponentFixture<AddTransformationsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ AddTransformationsComponent ],
      providers: [provideZonelessChangeDetection()]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddTransformationsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('opens with a tap and closes after adding or tapping elsewhere', async () => {
    const element: HTMLElement = fixture.nativeElement;
    const added: string[] = [];
    component.addTransformation.subscribe((type) => added.push(type));
    const click = async (target: HTMLElement) => {
      target.click();
      await fixture.whenStable();
    };
    const toggle = element.querySelector<HTMLElement>('.toggle');

    await click(toggle);
    expect(element.classList).toContain('open');
    await click(element.querySelector('[aria-label="Add scaling"]'));
    expect(added).toEqual(['Scaling']);
    expect(element.classList).not.toContain('open');

    await click(toggle);
    await click(document.body);
    expect(element.classList).not.toContain('open');
  });
});
