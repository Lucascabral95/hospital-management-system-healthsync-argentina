import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UiAvatarComponent } from './avatar.component';

describe('UiAvatarComponent', () => {
  let component: UiAvatarComponent;
  let fixture: ComponentFixture<UiAvatarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UiAvatarComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(UiAvatarComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('initials', 'JP');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the initials', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('JP');
  });

  it('should default to neutral variant and md size', () => {
    expect(component.variantClass()).toContain('bg-neutral-soft');
    expect(component.sizeClass()).toContain('w-10 h-10');
  });

  it('should apply doctor variant classes', () => {
    fixture.componentRef.setInput('variant', 'doctor');
    fixture.detectChanges();
    expect(component.variantClass()).toContain('bg-primary-soft');
  });

  it('should apply solid variant classes', () => {
    fixture.componentRef.setInput('variant', 'solid');
    fixture.detectChanges();
    expect(component.variantClass()).toContain('bg-primary');
  });

  it('should apply sm size classes', () => {
    fixture.componentRef.setInput('size', 'sm');
    fixture.detectChanges();
    expect(component.sizeClass()).toContain('w-8 h-8');
  });

  it('should apply lg size classes', () => {
    fixture.componentRef.setInput('size', 'lg');
    fixture.detectChanges();
    expect(component.sizeClass()).toContain('w-14 h-14');
  });
});
