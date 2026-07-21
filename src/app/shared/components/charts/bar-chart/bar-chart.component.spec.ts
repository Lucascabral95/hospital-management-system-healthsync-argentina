import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UiBarChartComponent } from './bar-chart.component';

describe('UiBarChartComponent', () => {
  let fixture: ComponentFixture<UiBarChartComponent>;
  let component: UiBarChartComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UiBarChartComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(UiBarChartComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should show the empty message when there is no data', () => {
    fixture.componentRef.setInput('data', []);
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Sin datos todavía.');
  });

  it('should scale bar widths relative to the max value', () => {
    fixture.componentRef.setInput('data', [
      { label: 'Cardiology', value: 10, color: 'red' },
      { label: 'Pediatrics', value: 5, color: 'blue' },
    ]);
    fixture.detectChanges();

    expect(component.maxValue()).toBe(10);
    expect(component.widthFor(10)).toBe(100);
    expect(component.widthFor(5)).toBe(50);
  });

  it('should default maxValue to 1 to avoid division by zero', () => {
    fixture.componentRef.setInput('data', [{ label: 'Empty', value: 0, color: 'red' }]);
    fixture.detectChanges();

    expect(component.maxValue()).toBe(1);
    expect(component.widthFor(0)).toBe(0);
  });
});
