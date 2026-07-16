import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SidebarNavComponent } from './sidebar-nav.component';

describe('SidebarNavComponent', () => {
  let component: SidebarNavComponent;
  let fixture: ComponentFixture<SidebarNavComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SidebarNavComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(SidebarNavComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('items', [
      { icon: 'fa-solid fa-user', label: 'Pacientes', route: '/patients', showInBottomTab: true, showInMore: false },
    ]);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render nav item labels', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Pacientes');
  });

  it('should emit toggleDarkMode when the theme button is clicked', () => {
    const spy = jasmine.createSpy('toggleDarkMode');
    component.toggleDarkMode.subscribe(spy);
    const btn: HTMLElement = fixture.nativeElement.querySelector('[aria-label="Cambiar tema"]');
    btn.click();
    expect(spy).toHaveBeenCalled();
  });

  it('should emit logout when the logout button is clicked', () => {
    const spy = jasmine.createSpy('logout');
    component.logout.subscribe(spy);
    const buttons: HTMLElement[] = Array.from(fixture.nativeElement.querySelectorAll('button'));
    const logoutBtn = buttons.find((b) => b.textContent?.includes('Salir'));
    logoutBtn?.click();
    expect(spy).toHaveBeenCalled();
  });

  it('should show the moon icon when darkMode is false', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.fa-moon')).toBeTruthy();
  });

  it('should show the sun icon when darkMode is true', () => {
    fixture.componentRef.setInput('darkMode', true);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.fa-sun')).toBeTruthy();
  });
});
