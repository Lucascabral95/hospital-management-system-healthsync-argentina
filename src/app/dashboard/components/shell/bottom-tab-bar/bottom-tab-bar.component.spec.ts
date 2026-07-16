import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BottomTabBarComponent } from './bottom-tab-bar.component';
import { NavItem } from '../nav-config';

describe('BottomTabBarComponent', () => {
  let component: BottomTabBarComponent;
  let fixture: ComponentFixture<BottomTabBarComponent>;

  const items: NavItem[] = [
    { icon: 'fa-solid fa-user-tie', label: 'Admin', route: '/admin', showInBottomTab: true, showInMore: false },
    { icon: 'fa-solid fa-user-injured', label: 'Pacientes', route: '/patients', showInBottomTab: true, showInMore: false },
    { icon: 'fas fa-bed', label: 'Internación', route: '/interments', showInBottomTab: true, showInMore: false },
    { icon: 'fa-solid fa-calendar-check', label: 'Citas Médicas', route: '/appointments', showInBottomTab: true, showInMore: false },
    { icon: 'fa-solid fa-user', label: 'Mi Perfil', route: '/doctors/detail', showInBottomTab: false, showInMore: true },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BottomTabBarComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(BottomTabBarComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('items', items);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should split items between primary (bottom tab) and overflow (more)', () => {
    expect(component.primaryItems().length).toBe(4);
    expect(component.overflowItems().length).toBe(1);
    expect(component.overflowItems()[0].label).toBe('Mi Perfil');
  });

  it('should render primary item labels in the tab bar', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Admin');
    expect(el.textContent).toContain('Pacientes');
    expect(el.textContent).not.toContain('Mi Perfil');
  });

  it('should open the more sheet when the "Más" button is clicked', () => {
    const btn: HTMLElement = fixture.nativeElement.querySelectorAll('button')[0];
    btn.click();
    fixture.detectChanges();
    expect(component.moreOpen()).toBe(true);
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Mi Perfil');
  });

  it('should emit logout and close the sheet when onLogout is called', () => {
    const spy = jasmine.createSpy('logout');
    component.logout.subscribe(spy);
    component.moreOpen.set(true);
    component.onLogout();
    expect(spy).toHaveBeenCalled();
    expect(component.moreOpen()).toBe(false);
  });

  it('should close the sheet when onMoreItemClick is called', () => {
    component.moreOpen.set(true);
    component.onMoreItemClick();
    expect(component.moreOpen()).toBe(false);
  });
});
