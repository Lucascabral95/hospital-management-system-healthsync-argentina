import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UiStatusBadgeComponent } from './status-badge.component';

describe('UiStatusBadgeComponent', () => {
  let component: UiStatusBadgeComponent;
  let fixture: ComponentFixture<UiStatusBadgeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UiStatusBadgeComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(UiStatusBadgeComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('status', 'pending');
    fixture.componentRef.setInput('label', 'Pendiente');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the label', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Pendiente');
  });

  it('should map pending to neutral badge', () => {
    expect(component.badgeClass()).toBe('badge-soft badge-neutral');
  });

  it('should map in-progress to warning badge', () => {
    fixture.componentRef.setInput('status', 'in-progress');
    fixture.detectChanges();
    expect(component.badgeClass()).toBe('badge-soft badge-warning');
  });

  it('should map completed to success badge', () => {
    fixture.componentRef.setInput('status', 'completed');
    fixture.detectChanges();
    expect(component.badgeClass()).toBe('badge-soft badge-success');
  });

  it('should map danger to error badge', () => {
    fixture.componentRef.setInput('status', 'danger');
    fixture.detectChanges();
    expect(component.badgeClass()).toBe('badge-soft badge-error');
  });

  it('should map neutral to neutral badge', () => {
    fixture.componentRef.setInput('status', 'neutral');
    fixture.detectChanges();
    expect(component.badgeClass()).toBe('badge-soft badge-neutral');
  });
});
