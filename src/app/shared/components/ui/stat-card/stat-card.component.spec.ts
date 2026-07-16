import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UiStatCardComponent } from './stat-card.component';

describe('UiStatCardComponent', () => {
  let component: UiStatCardComponent;
  let fixture: ComponentFixture<UiStatCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UiStatCardComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(UiStatCardComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('label', 'Pacientes activos');
    fixture.componentRef.setInput('value', 128);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render label and value', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Pacientes activos');
    expect(el.textContent).toContain('128');
  });

  it('should not render delta when deltaLabel is not set', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.stat-delta')).toBeFalsy();
  });

  it('should render delta label when set', () => {
    fixture.componentRef.setInput('deltaLabel', '+12% este mes');
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('+12% este mes');
  });

  it('should apply up tone class', () => {
    fixture.componentRef.setInput('deltaTone', 'up');
    fixture.detectChanges();
    expect(component.deltaClass()).toBe('text-success');
  });

  it('should apply down tone class', () => {
    fixture.componentRef.setInput('deltaTone', 'down');
    fixture.detectChanges();
    expect(component.deltaClass()).toBe('text-error');
  });

  it('should apply neutral tone class by default', () => {
    expect(component.deltaClass()).toBe('text-muted');
  });
});
