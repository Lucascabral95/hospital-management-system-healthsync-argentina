import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UiDonutChartComponent } from './donut-chart.component';

describe('UiDonutChartComponent', () => {
  let fixture: ComponentFixture<UiDonutChartComponent>;
  let component: UiDonutChartComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UiDonutChartComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(UiDonutChartComponent);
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

  it('should compute the total and per-segment arcs', () => {
    fixture.componentRef.setInput('data', [
      { label: 'Completado', value: 3, color: 'red' },
      { label: 'Pendiente', value: 1, color: 'blue' },
    ]);
    fixture.detectChanges();

    expect(component.total()).toBe(4);
    expect(component.arcs().length).toBe(2);
    expect(component.arcs()[0].percentage).toBe(75);
  });

  it('should show the hovered segment in the center label on hover', () => {
    fixture.componentRef.setInput('data', [
      { label: 'Completado', value: 3, color: 'red' },
      { label: 'Pendiente', value: 1, color: 'blue' },
    ]);
    fixture.detectChanges();

    expect(component.hovered()).toBeNull();

    component.onHover(0);
    fixture.detectChanges();

    expect(component.hovered()?.label).toBe('Completado');

    component.onLeave();
    fixture.detectChanges();

    expect(component.hovered()).toBeNull();
  });
});
