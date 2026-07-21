import { TestBed } from '@angular/core/testing';
import { HttpClient, HttpContext, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { authInterceptor, SKIP_AUTH } from './auth-request.interceptor';
import AuthService from '../../auth/service/auth.service';
import { TokenRefreshService } from '../services/token-refresh.service';

describe('authInterceptor', () => {
  let httpTestingController: HttpTestingController;
  let httpClient: HttpClient;
  let authServiceSpy: jasmine.SpyObj<AuthService>;
  let tokenRefreshSpy: jasmine.SpyObj<TokenRefreshService>;

  beforeEach(() => {
    authServiceSpy = jasmine.createSpyObj('AuthService', ['getTokenJwt']);
    tokenRefreshSpy = jasmine.createSpyObj('TokenRefreshService', ['run']);

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: authServiceSpy },
        { provide: TokenRefreshService, useValue: tokenRefreshSpy },
      ],
    });

    httpTestingController = TestBed.inject(HttpTestingController);
    httpClient = TestBed.inject(HttpClient);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should set the Authorization header with the token from AuthService', () => {
    const mockToken = 'TEST_TOKEN_123';
    authServiceSpy.getTokenJwt.and.returnValue(mockToken);

    httpClient.get('/api/data').subscribe();

    const req = httpTestingController.expectOne('/api/data');
    expect(req.request.headers.has('Authorization')).toBeTrue();
    expect(req.request.headers.get('Authorization')).toBe(`Bearer ${mockToken}`);
  });

  it('should not set the header when there is no token', () => {
    authServiceSpy.getTokenJwt.and.returnValue(null);

    httpClient.get('/api/data').subscribe();

    const req = httpTestingController.expectOne('/api/data');
    expect(req.request.headers.has('Authorization')).toBeFalse();
  });

  it('should refresh and retry once on a 401, then succeed with the new token', (done) => {
    authServiceSpy.getTokenJwt.and.returnValue('OLD_TOKEN');
    tokenRefreshSpy.run.and.returnValue(of('NEW_TOKEN'));

    httpClient.get('/api/data').subscribe({
      next: (res) => {
        expect(res).toEqual({ ok: true });
        done();
      },
    });

    const firstReq = httpTestingController.expectOne('/api/data');
    expect(firstReq.request.headers.get('Authorization')).toBe('Bearer OLD_TOKEN');
    firstReq.flush({ message: 'Unauthorized' }, { status: 401, statusText: 'Unauthorized' });

    const retriedReq = httpTestingController.expectOne('/api/data');
    expect(retriedReq.request.headers.get('Authorization')).toBe('Bearer NEW_TOKEN');
    retriedReq.flush({ ok: true });
  });

  it('should not attempt a refresh when the request opted out with SKIP_AUTH', (done) => {
    authServiceSpy.getTokenJwt.and.returnValue('OLD_TOKEN');

    httpClient
      .post('/api/v1/auth/refresh', {}, { context: new HttpContext().set(SKIP_AUTH, true) })
      .subscribe({
        error: (err) => {
          expect(err.status).toBe(401);
          expect(tokenRefreshSpy.run).not.toHaveBeenCalled();
          done();
        },
      });

    const req = httpTestingController.expectOne('/api/v1/auth/refresh');
    req.flush({ message: 'Unauthorized' }, { status: 401, statusText: 'Unauthorized' });
  });
});
