import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UiSheetModalComponent } from './sheet-modal.component';

describe('UiSheetModalComponent', () => {
  let component: UiSheetModalComponent;
  let fixture: ComponentFixture<UiSheetModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UiSheetModalComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(UiSheetModalComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('open', false);
    fixture.componentRef.setInput('title', 'Nuevo paciente');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not render content when closed', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.fixed')).toBeFalsy();
  });

  it('should render title and content when open', () => {
    fixture.componentRef.setInput('open', true);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Nuevo paciente');
    expect(el.querySelector('.fixed')).toBeTruthy();
  });

  it('should set open to false when close is called', () => {
    fixture.componentRef.setInput('open', true);
    fixture.detectChanges();
    component.close();
    expect(component.open()).toBe(false);
  });

  it('should close when the backdrop is clicked', () => {
    fixture.componentRef.setInput('open', true);
    fixture.detectChanges();
    const backdrop: HTMLElement = fixture.nativeElement.querySelector('.absolute.inset-0');
    backdrop.click();
    expect(component.open()).toBe(false);
  });

  it('should close when the close button is clicked', () => {
    fixture.componentRef.setInput('open', true);
    fixture.detectChanges();
    const closeBtn: HTMLElement = fixture.nativeElement.querySelector('button[aria-label="Cerrar"]');
    closeBtn.click();
    expect(component.open()).toBe(false);
  });
});
