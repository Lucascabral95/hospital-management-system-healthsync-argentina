import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UiLineChartComponent } from './line-chart.component';

describe('UiLineChartComponent', () => {
  let fixture: ComponentFixture<UiLineChartComponent>;
  let component: UiLineChartComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UiLineChartComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(UiLineChartComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should show the empty message when there are no categories', () => {
    fixture.componentRef.setInput('categories', []);
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Sin datos todavía.');
  });

  it('should compute a valid SVG path for a series', () => {
    fixture.componentRef.setInput('categories', ['01/01', '02/01', '03/01']);
    fixture.componentRef.setInput('series', [{ label: 'Turnos', color: 'teal', points: [2, 5, 3] }]);
    fixture.detectChanges();

    const path = component.linePath({ label: 'Turnos', color: 'teal', points: [2, 5, 3] });
    expect(path.startsWith('M')).toBe(true);
    expect(path).toContain('L');
    expect(component.maxValue()).toBe(5);
  });

  it('should close the area path back to the baseline', () => {
    const series = { label: 'Turnos', color: 'teal', points: [2, 5, 3], fillArea: true };
    fixture.componentRef.setInput('categories', ['01/01', '02/01', '03/01']);
    fixture.componentRef.setInput('series', [series]);
    fixture.detectChanges();

    const area = component.areaPath(series);
    expect(area.trim().endsWith('Z')).toBe(true);
  });

  it('should update hoveredIndex on mouse move based on cursor position', () => {
    fixture.componentRef.setInput('categories', ['01/01', '02/01', '03/01']);
    fixture.componentRef.setInput('series', [{ label: 'Turnos', color: 'teal', points: [2, 5, 3] }]);
    fixture.detectChanges();

    const fakeSvg = {
      getBoundingClientRect: () => ({ left: 0, width: 600 }) as DOMRect,
    };

    component.onMove({ clientX: 600, currentTarget: fakeSvg } as unknown as MouseEvent);
    expect(component.hoveredIndex()).toBe(2);

    component.onMove({ clientX: 0, currentTarget: fakeSvg } as unknown as MouseEvent);
    expect(component.hoveredIndex()).toBe(0);

    component.onLeave();
    expect(component.hoveredIndex()).toBeNull();
  });

  it('should ignore mouse move when there are no categories', () => {
    fixture.componentRef.setInput('categories', []);
    fixture.detectChanges();

    const fakeSvg = {
      getBoundingClientRect: () => ({ left: 0, width: 600 }) as DOMRect,
    };

    component.onMove({ clientX: 300, currentTarget: fakeSvg } as unknown as MouseEvent);
    expect(component.hoveredIndex()).toBeNull();
  });
});
