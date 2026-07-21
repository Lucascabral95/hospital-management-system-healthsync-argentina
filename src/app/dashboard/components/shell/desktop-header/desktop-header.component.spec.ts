import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DesktopHeaderComponent } from './desktop-header.component';
import { NotificationBellComponent } from '../../../../notifications/components/notification-bell/notification-bell.component';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'notification-bell',
  template: '',
})
class NotificationBellStubComponent { }

describe('DesktopHeaderComponent', () => {
  let component: DesktopHeaderComponent;
  let fixture: ComponentFixture<DesktopHeaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DesktopHeaderComponent],
    })
      .overrideComponent(DesktopHeaderComponent, {
        remove: { imports: [NotificationBellComponent] },
        add: { imports: [NotificationBellStubComponent] },
      })
      .compileComponents();

    fixture = TestBed.createComponent(DesktopHeaderComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('title', 'Pacientes');
    fixture.componentRef.setInput('role', 'ADMIN');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the title and role', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Pacientes');
    expect(el.textContent).toContain('ADMIN');
  });

  it('should emit openSearch when the search button is clicked', () => {
    const spy = jasmine.createSpy('openSearch');
    component.openSearch.subscribe(spy);
    fixture.nativeElement.querySelector('button').click();
    expect(spy).toHaveBeenCalled();
  });
});
