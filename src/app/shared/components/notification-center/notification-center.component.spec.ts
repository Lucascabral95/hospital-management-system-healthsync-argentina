import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NotificationCenterComponent } from './notification-center.component';
import { NotificationService } from '../../services/notification.service';

describe('NotificationCenterComponent', () => {
  let component: NotificationCenterComponent;
  let fixture: ComponentFixture<NotificationCenterComponent>;
  let notificationService: NotificationService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NotificationCenterComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(NotificationCenterComponent);
    component = fixture.componentInstance;
    notificationService = TestBed.inject(NotificationService);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render nothing when there are no notifications', () => {
    expect(fixture.nativeElement.querySelector('.toast')).toBeNull();
  });

  it('should render a notification pushed to the service', () => {
    notificationService.success('Guardado correctamente');
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Guardado correctamente');
  });

  it('should dismiss a notification when its close button is clicked', () => {
    notificationService.error('Algo falló');
    fixture.detectChanges();

    const id = component.notifications()[0].id;
    component.dismiss(id);
    fixture.detectChanges();

    expect(component.notifications().length).toBe(0);
    expect(fixture.nativeElement.querySelector('.toast')).toBeNull();
  });
});
