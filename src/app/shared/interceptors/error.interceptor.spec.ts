import { TestBed } from '@angular/core/testing';
import { HttpClient, HttpContext, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { errorInterceptor, SKIP_ERROR_NOTIFICATION } from './error.interceptor';
import { NotificationService } from '../services/notification.service';

describe('errorInterceptor', () => {
  let httpTestingController: HttpTestingController;
  let httpClient: HttpClient;
  let notificationServiceSpy: jasmine.SpyObj<NotificationService>;

  beforeEach(() => {
    notificationServiceSpy = jasmine.createSpyObj('NotificationService', ['error']);

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([errorInterceptor])),
        provideHttpClientTesting(),
        { provide: NotificationService, useValue: notificationServiceSpy },
      ],
    });

    httpTestingController = TestBed.inject(HttpTestingController);
    httpClient = TestBed.inject(HttpClient);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should show a notification with the backend message on error', () => {
    httpClient.get('/api/data').subscribe({ error: () => { } });

    const req = httpTestingController.expectOne('/api/data');
    req.flush({ message: 'Recurso no encontrado' }, { status: 404, statusText: 'Not Found' });

    expect(notificationServiceSpy.error).toHaveBeenCalledWith('Recurso no encontrado');
  });

  it('should join array backend messages with a comma', () => {
    httpClient.get('/api/data').subscribe({ error: () => { } });

    const req = httpTestingController.expectOne('/api/data');
    req.flush({ message: ['Campo requerido', 'Email inválido'] }, { status: 400, statusText: 'Bad Request' });

    expect(notificationServiceSpy.error).toHaveBeenCalledWith('Campo requerido, Email inválido');
  });

  it('should fall back to a default message when the backend sends none', () => {
    httpClient.get('/api/data').subscribe({ error: () => { } });

    const req = httpTestingController.expectOne('/api/data');
    req.flush(null, { status: 500, statusText: 'Internal Server Error' });

    expect(notificationServiceSpy.error).toHaveBeenCalledWith('Ocurrió un error inesperado. Intentá nuevamente.');
  });

  it('should not show a notification when SKIP_ERROR_NOTIFICATION is set', () => {
    httpClient
      .get('/api/data', { context: new HttpContext().set(SKIP_ERROR_NOTIFICATION, true) })
      .subscribe({ error: () => { } });

    const req = httpTestingController.expectOne('/api/data');
    req.flush({ message: 'Credenciales inválidas' }, { status: 401, statusText: 'Unauthorized' });

    expect(notificationServiceSpy.error).not.toHaveBeenCalled();
  });

  it('should re-throw the error so callers can still handle it', () => {
    let caughtStatus: number | undefined;

    httpClient.get('/api/data').subscribe({
      error: (err) => { caughtStatus = err.status; },
    });

    const req = httpTestingController.expectOne('/api/data');
    req.flush(null, { status: 500, statusText: 'Internal Server Error' });

    expect(caughtStatus).toBe(500);
  });
});
