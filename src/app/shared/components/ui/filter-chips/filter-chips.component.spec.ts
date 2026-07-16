import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UiFilterChipsComponent } from './filter-chips.component';

describe('UiFilterChipsComponent', () => {
  let component: UiFilterChipsComponent;
  let fixture: ComponentFixture<UiFilterChipsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UiFilterChipsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(UiFilterChipsComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('options', [
      { label: 'Todos', value: 'all' },
      { label: 'Pendientes', value: 'pending' },
    ]);
    fixture.componentRef.setInput('value', 'all');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render all chip labels', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Todos');
    expect(el.textContent).toContain('Pendientes');
  });

  it('should update value when select is called', () => {
    component.select('pending');
    expect(component.value()).toBe('pending');
  });

  it('should update value when a chip is clicked', () => {
    const buttons = fixture.nativeElement.querySelectorAll('button');
    buttons[1].click();
    fixture.detectChanges();
    expect(component.value()).toBe('pending');
  });
});
