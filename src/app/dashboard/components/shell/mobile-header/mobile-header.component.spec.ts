import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Location } from '@angular/common';
import { provideRouter } from '@angular/router';
import { MobileHeaderComponent } from './mobile-header.component';
import { NotificationBellComponent } from '../../../../notifications/components/notification-bell/notification-bell.component';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'notification-bell',
  template: '',
})
class NotificationBellStubComponent { }

describe('MobileHeaderComponent', () => {
  let component: MobileHeaderComponent;
  let fixture: ComponentFixture<MobileHeaderComponent>;
  let location: Location;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MobileHeaderComponent],
      providers: [provideRouter([])],
    })
      .overrideComponent(MobileHeaderComponent, {
        remove: { imports: [NotificationBellComponent] },
        add: { imports: [NotificationBellStubComponent] },
      })
      .compileComponents();

    fixture = TestBed.createComponent(MobileHeaderComponent);
    component = fixture.componentInstance;
    location = TestBed.inject(Location);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the brand in top mode by default', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('HealthSync');
  });

  it('should render the title and back button in detail mode', () => {
    fixture.componentRef.setInput('mode', 'detail');
    fixture.componentRef.setInput('title', 'Detalle de paciente');
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Detalle de paciente');
    expect(el.querySelector('[aria-label="Volver"]')).toBeTruthy();
  });

  it('should call location.back when the back button is clicked', () => {
    spyOn(location, 'back');
    fixture.componentRef.setInput('mode', 'detail');
    fixture.detectChanges();
    const btn: HTMLElement = fixture.nativeElement.querySelector('[aria-label="Volver"]');
    btn.click();
    expect(location.back).toHaveBeenCalled();
  });

  it('should emit openSearch when the search button is clicked', () => {
    const spy = jasmine.createSpy('openSearch');
    component.openSearch.subscribe(spy);
    const btn: HTMLElement = fixture.nativeElement.querySelector('[aria-label="Buscar"]');
    btn.click();
    expect(spy).toHaveBeenCalled();
  });

  it('should emit toggleDarkMode when the theme button is clicked', () => {
    const spy = jasmine.createSpy('toggleDarkMode');
    component.toggleDarkMode.subscribe(spy);
    const btn: HTMLElement = fixture.nativeElement.querySelector('[aria-label="Cambiar tema"]');
    btn.click();
    expect(spy).toHaveBeenCalled();
  });
});
