import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UiHeatmapChartComponent } from './heatmap-chart.component';

describe('UiHeatmapChartComponent', () => {
  let component: UiHeatmapChartComponent;
  let fixture: ComponentFixture<UiHeatmapChartComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UiHeatmapChartComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(UiHeatmapChartComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should show the empty message when there are no cells', () => {
    fixture.componentRef.setInput('cells', []);
    fixture.componentRef.setInput('emptyMessage', 'Sin turnos.');
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Sin turnos.');
  });

  it('should render the grid with a template column per label', () => {
    fixture.componentRef.setInput('cells', [{ row: 0, col: 1, value: 3 }]);
    fixture.componentRef.setInput('rowLabels', ['Lun', 'Mar']);
    fixture.componentRef.setInput('colLabels', ['8h', '9h', '10h']);
    fixture.detectChanges();

    expect(component.gridTemplateColumns()).toBe('auto repeat(3, minmax(1.25rem, 1fr))');
    expect(fixture.nativeElement.textContent).toContain('Lun');
    expect(fixture.nativeElement.textContent).toContain('9h');
  });

  it('should compute maxValue with a minimum of 1', () => {
    fixture.componentRef.setInput('cells', []);
    expect(component.maxValue()).toBe(1);

    fixture.componentRef.setInput('cells', [{ row: 0, col: 0, value: 8 }]);
    expect(component.maxValue()).toBe(8);
  });

  it('should look up cell values and default to 0', () => {
    fixture.componentRef.setInput('cells', [{ row: 1, col: 2, value: 5 }]);
    expect(component.valueAt(1, 2)).toBe(5);
    expect(component.valueAt(0, 0)).toBe(0);
  });

  it('should map values to intensity classes', () => {
    fixture.componentRef.setInput('cells', [{ row: 0, col: 0, value: 10 }]);

    expect(component.cellClass(0)).toBe('bg-neutral-soft');
    expect(component.cellClass(10)).toBe('bg-primary');
    expect(component.cellClass(1)).toBe('bg-primary/15');
    expect(component.cellClass(5)).toBe('bg-primary/50');
  });

  it('should build a tooltip with labels, value and unit', () => {
    fixture.componentRef.setInput('cells', [{ row: 0, col: 1, value: 4 }]);
    fixture.componentRef.setInput('rowLabels', ['Lun']);
    fixture.componentRef.setInput('colLabels', ['8h', '9h']);

    expect(component.cellTitle(0, 1)).toBe('Lun 9h · 4 turnos');
    expect(component.cellTitle(0, 0)).toBe('Lun 8h · 0 turnos');
  });
});
