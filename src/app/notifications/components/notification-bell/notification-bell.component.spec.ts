import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { NotificationBellComponent } from './notification-bell.component';
import { AppNotificationsService } from '../../service/notifications.service';
import { AppNotificationDto } from '../../interfaces/notification.interface';

describe('NotificationBellComponent', () => {
  let component: NotificationBellComponent;
  let fixture: ComponentFixture<NotificationBellComponent>;

  const mockNotifications = signal<AppNotificationDto[]>([]);
  const mockUnreadCount = signal<number>(0);

  const mockNotificationsService = {
    notifications: mockNotifications,
    unreadCount: mockUnreadCount,
    markRead: jasmine.createSpy('markRead'),
    markAllRead: jasmine.createSpy('markAllRead'),
  };

  beforeEach(async () => {
    mockNotifications.set([]);
    mockUnreadCount.set(0);
    mockNotificationsService.markRead.calls.reset();
    mockNotificationsService.markAllRead.calls.reset();

    await TestBed.configureTestingModule({
      imports: [NotificationBellComponent],
      providers: [{ provide: AppNotificationsService, useValue: mockNotificationsService }],
    }).compileComponents();

    fixture = TestBed.createComponent(NotificationBellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not show the unread badge when there are no unread notifications', () => {
    expect(fixture.nativeElement.querySelector('.badge-error')).toBeNull();
  });

  it('should show the unread count badge', () => {
    mockUnreadCount.set(3);
    fixture.detectChanges();

    const badge: HTMLElement = fixture.nativeElement.querySelector('.badge-error');
    expect(badge.textContent?.trim()).toBe('3');
  });

  it('should cap the badge at "9+"', () => {
    mockUnreadCount.set(15);
    fixture.detectChanges();

    const badge: HTMLElement = fixture.nativeElement.querySelector('.badge-error');
    expect(badge.textContent?.trim()).toBe('9+');
  });

  it('should toggle the panel open and closed', () => {
    expect(component.isOpen()).toBeFalse();
    component.toggle();
    expect(component.isOpen()).toBeTrue();
    component.close();
    expect(component.isOpen()).toBeFalse();
  });

  it('should render notifications when the panel is open', () => {
    mockNotifications.set([
      { id: 1, recipientAuthId: 1, type: 'APPOINTMENT', title: 'Nuevo turno', body: 'Detalle', read: false, createdAt: new Date() },
    ]);
    component.toggle();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Nuevo turno');
  });

  it('should call markRead when a notification is clicked', () => {
    mockNotifications.set([
      { id: 1, recipientAuthId: 1, type: 'APPOINTMENT', title: 'Nuevo turno', body: 'Detalle', read: false, createdAt: new Date() },
    ]);
    component.toggle();
    fixture.detectChanges();

    fixture.nativeElement.querySelector('li').click();
    expect(mockNotificationsService.markRead).toHaveBeenCalledWith(1);
  });

  it('should call markAllRead when the mark-all button is clicked', () => {
    mockUnreadCount.set(2);
    component.toggle();
    fixture.detectChanges();

    const button: HTMLElement = Array.from(fixture.nativeElement.querySelectorAll('button'))
      .find((b) => (b as HTMLElement).textContent?.includes('Marcar todas')) as HTMLElement;
    button.click();

    expect(mockNotificationsService.markAllRead).toHaveBeenCalled();
  });
});
