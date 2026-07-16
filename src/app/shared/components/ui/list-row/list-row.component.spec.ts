import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UiListRowComponent } from './list-row.component';

describe('UiListRowComponent', () => {
  let component: UiListRowComponent;
  let fixture: ComponentFixture<UiListRowComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UiListRowComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(UiListRowComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('title', 'Juan Perez');
    fixture.componentRef.setInput('subtitle', 'DNI 30111222');
    fixture.componentRef.setInput('initials', 'JP');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render title and subtitle', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Juan Perez');
    expect(el.textContent).toContain('DNI 30111222');
  });

  it('should render a chevron by default', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.fa-chevron-right')).toBeTruthy();
  });

  it('should render a status badge when trailingType is badge', () => {
    fixture.componentRef.setInput('trailingType', 'badge');
    fixture.componentRef.setInput('badgeStatus', 'completed');
    fixture.componentRef.setInput('badgeLabel', 'Completado');
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Completado');
    expect(el.querySelector('.fa-chevron-right')).toBeFalsy();
  });

  it('should emit rowClick when clicked', () => {
    const spy = jasmine.createSpy('rowClick');
    component.rowClick.subscribe(spy);
    fixture.nativeElement.querySelector('button').click();
    expect(spy).toHaveBeenCalled();
  });
});
