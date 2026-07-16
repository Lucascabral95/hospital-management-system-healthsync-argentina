import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UiSegmentedControlComponent } from './segmented-control.component';

describe('UiSegmentedControlComponent', () => {
  let component: UiSegmentedControlComponent;
  let fixture: ComponentFixture<UiSegmentedControlComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UiSegmentedControlComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(UiSegmentedControlComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('options', [
      { label: 'Resumen', value: 'summary' },
      { label: 'Historial', value: 'history' },
    ]);
    fixture.componentRef.setInput('value', 'summary');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render all option labels', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Resumen');
    expect(el.textContent).toContain('Historial');
  });

  it('should update value when select is called', () => {
    component.select('history');
    expect(component.value()).toBe('history');
  });

  it('should update value when a button is clicked', () => {
    const buttons = fixture.nativeElement.querySelectorAll('button');
    buttons[1].click();
    fixture.detectChanges();
    expect(component.value()).toBe('history');
  });
});
