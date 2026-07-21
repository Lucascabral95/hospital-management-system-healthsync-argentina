import { ComponentFixture, TestBed } from '@angular/core/testing';
import { KpiDeltaCardComponent } from './kpi-delta-card.component';

describe('KpiDeltaCardComponent', () => {
  let component: KpiDeltaCardComponent;
  let fixture: ComponentFixture<KpiDeltaCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [KpiDeltaCardComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(KpiDeltaCardComponent);
    component = fixture.componentInstance;
  });

  function setInputs(inputs: { value: number; deltaPct: number; invert?: boolean; suffix?: string }) {
    fixture.componentRef.setInput('label', 'Turnos');
    fixture.componentRef.setInput('value', inputs.value);
    fixture.componentRef.setInput('deltaPct', inputs.deltaPct);
    if (inputs.invert !== undefined) fixture.componentRef.setInput('invert', inputs.invert);
    if (inputs.suffix !== undefined) fixture.componentRef.setInput('suffix', inputs.suffix);
    fixture.detectChanges();
  }

  it('should create and render label, value and suffix', () => {
    setInputs({ value: 12, deltaPct: 20, suffix: '%' });

    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Turnos');
    expect(text).toContain('12%');
    expect(text).toContain('+20%');
    expect(component.trend()).toBe('up');
  });

  it('should treat an upward delta as positive when not inverted', () => {
    setInputs({ value: 80, deltaPct: 14.3 });

    expect(component.trend()).toBe('up');
    expect(component.isPositive()).toBeTrue();
    expect(component.trendClass()).toBe('text-success');
    expect(component.trendIcon()).toBe('fa-solid fa-arrow-trend-up');
  });

  it('should treat an upward delta as negative when inverted', () => {
    setInputs({ value: 15, deltaPct: 50, invert: true });

    expect(component.trend()).toBe('up');
    expect(component.isPositive()).toBeFalse();
    expect(component.trendClass()).toBe('text-error');
  });

  it('should treat a downward delta as positive when inverted', () => {
    setInputs({ value: 5, deltaPct: -50, invert: true });

    expect(component.trend()).toBe('down');
    expect(component.isPositive()).toBeTrue();
    expect(component.trendClass()).toBe('text-success');
    expect(component.trendIcon()).toBe('fa-solid fa-arrow-trend-down');
  });

  it('should treat a downward delta as negative when not inverted', () => {
    setInputs({ value: 5, deltaPct: -50 });

    expect(component.trend()).toBe('down');
    expect(component.isPositive()).toBeFalse();
    expect(component.trendClass()).toBe('text-error');
  });

  it('should treat a zero delta as flat and neutral', () => {
    setInputs({ value: 10, deltaPct: 0 });

    expect(component.trend()).toBe('flat');
    expect(component.trendClass()).toBe('text-muted');
    expect(component.trendIcon()).toBe('fa-solid fa-minus');
  });
});
