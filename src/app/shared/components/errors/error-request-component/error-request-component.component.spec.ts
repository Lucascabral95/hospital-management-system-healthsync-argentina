import { ComponentFixture, TestBed } from '@angular/core/testing';
import ErrorRequestComponentComponent from './error-request-component.component';
import { provideRouter } from '@angular/router';
import { environment } from '../../../../../environments/environment.development';

describe('ErrorRequestComponentComponent', () => {
  let component: ErrorRequestComponentComponent;
  let fixture: ComponentFixture<ErrorRequestComponentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ErrorRequestComponentComponent],
      providers: [provideRouter([])]
    }).compileComponents();

    fixture = TestBed.createComponent(ErrorRequestComponentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should return correct email from emailMine function', () => {
    expect(component.emailMine()).toBe(environment.emailMine);
  });

  it('should accept optional inputs', () => {
    fixture.componentRef.setInput('message', 'Custom Message');
    fixture.componentRef.setInput('messageErrorRequest', '404 Not Found');
    fixture.componentRef.setInput('messageInterno', true);

    expect(component.message()).toBe('Custom Message');
    expect(component.messageErrorRequest()).toBe('404 Not Found');
    expect(component.messageInterno()).toBeTrue();
  });
});
