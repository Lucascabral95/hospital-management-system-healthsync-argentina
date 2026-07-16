import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UiCardComponent } from './card.component';

describe('UiCardComponent', () => {
  let component: UiCardComponent;
  let fixture: ComponentFixture<UiCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UiCardComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(UiCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should default to md padding', () => {
    expect(component.paddingClass()).toBe('p-4');
  });

  it('should apply sm padding', () => {
    fixture.componentRef.setInput('padding', 'sm');
    fixture.detectChanges();
    expect(component.paddingClass()).toBe('p-3');
  });

  it('should apply lg padding', () => {
    fixture.componentRef.setInput('padding', 'lg');
    fixture.detectChanges();
    expect(component.paddingClass()).toBe('p-6');
  });

  it('should return no accent style when leftAccent is not set', () => {
    expect(component.accentStyle()).toEqual({});
  });

  it('should return accent style when leftAccent is set', () => {
    fixture.componentRef.setInput('leftAccent', '#0E6B6B');
    fixture.detectChanges();
    expect(component.accentStyle()).toEqual({
      'border-left-color': '#0E6B6B',
      'border-left-width': '3px',
    });
  });
});
