import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BodyDetailComponentComponent } from './body-detail-component.component';
import ServiceAuth from '../../../../auth/service/auth.service';
import { provideRouter } from '@angular/router';

describe('BodyDetailComponentComponent', () => {
  let component: BodyDetailComponentComponent;
  let fixture: ComponentFixture<BodyDetailComponentComponent>;
  let authServiceSpy: jasmine.SpyObj<ServiceAuth>;

  beforeEach(async () => {
    authServiceSpy = jasmine.createSpyObj('ServiceAuth', ['rolePersonal']);
    authServiceSpy.rolePersonal.and.returnValue('ADMIN');

    await TestBed.configureTestingModule({
      imports: [BodyDetailComponentComponent],
      providers: [
        provideRouter([]),
        { provide: ServiceAuth, useValue: authServiceSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(BodyDetailComponentComponent);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('doctorOrPatient', 'patient');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize rolePersonal signal from authService', () => {
    expect(component.rolePersonal()).toBe('ADMIN');
  });

  it('should emit inputSearch value on search input', () => {
    let emittedValue: string | undefined;
    component.inputSearch.subscribe(val => emittedValue = val);

    const mockEvent = { target: { value: 'test search' } } as unknown as Event;
    component.onSearchInput(mockEvent);

    expect(emittedValue).toBe('test search');
  });

  it('should emit sortedDiagnosis value on change', () => {
    let emittedValue: string | undefined;
    component.sortedDiagnosis.subscribe(val => emittedValue = val);

    const mockEvent = { target: { value: 'asc' } } as unknown as Event;
    component.onChangeDiagnosis(mockEvent);

    expect(emittedValue).toBe('asc');
  });

  describe('formatDiagnosis', () => {
    it('should replace newlines with <br>', () => {
      const input = 'Line 1\nLine 2';
      const expected = 'Line 1<br>Line 2';
      expect(component.formatDiagnosis(input)).toBe(expected);
    });

    it('should collapse multiple newlines into a single <br>', () => {
      const input = 'Line 1\n\n\nLine 2';
      const expected = 'Line 1<br>Line 2';
      expect(component.formatDiagnosis(input)).toBe(expected);
    });

    it('should trim leading and trailing newlines', () => {
      const input = '\nLine 1\n';
      const expected = 'Line 1';
      expect(component.formatDiagnosis(input)).toBe(expected);
    });

    it('should return undefined if text is empty', () => {
      expect(component.formatDiagnosis('')).toBeUndefined();
    });
  });
});
