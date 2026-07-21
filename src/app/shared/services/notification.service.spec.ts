import { TestBed } from '@angular/core/testing';
import { NotificationService } from './notification.service';

describe('NotificationService', () => {
  let service: NotificationService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(NotificationService);
  });

  afterEach(() => {
    jasmine.clock().uninstall();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should add a notification with show()', () => {
    service.show('Hola', 'info');
    expect(service.notifications().length).toBe(1);
    expect(service.notifications()[0].message).toBe('Hola');
    expect(service.notifications()[0].type).toBe('info');
  });

  it('should default type to info', () => {
    service.show('Mensaje');
    expect(service.notifications()[0].type).toBe('info');
  });

  it('success() should add a success notification', () => {
    service.success('Todo salió bien');
    expect(service.notifications()[0].type).toBe('success');
  });

  it('error() should add an error notification', () => {
    service.error('Algo salió mal');
    expect(service.notifications()[0].type).toBe('error');
  });

  it('info() should add an info notification', () => {
    service.info('Aviso');
    expect(service.notifications()[0].type).toBe('info');
  });

  it('should assign incremental ids to each notification', () => {
    service.show('Uno');
    service.show('Dos');
    const [first, second] = service.notifications();
    expect(second.id).toBeGreaterThan(first.id);
  });

  it('dismiss() should remove the notification with the given id', () => {
    const id = service.show('Para cerrar');
    expect(service.notifications().length).toBe(1);

    service.dismiss(id);
    expect(service.notifications().length).toBe(0);
  });

  it('should auto-dismiss after the given duration', () => {
    jasmine.clock().install();
    service.show('Se autodestruye', 'info', 1000);
    expect(service.notifications().length).toBe(1);

    jasmine.clock().tick(1001);
    expect(service.notifications().length).toBe(0);
  });
});
