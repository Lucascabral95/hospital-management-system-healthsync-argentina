import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import ModalSearchComponentComponent from './modal-search-component.component';
import { PatientsService } from '../../../../patients/service/patients-service.service';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';

describe('ModalSearchComponentComponent', () => {
  let component: ModalSearchComponentComponent;
  let fixture: ComponentFixture<ModalSearchComponentComponent>;
  let patientsServiceSpy: jasmine.SpyObj<PatientsService>;

  beforeEach(async () => {
    patientsServiceSpy = jasmine.createSpyObj('PatientsService', ['searchPatientsByNameOrLastName']);
    patientsServiceSpy.searchPatientsByNameOrLastName.and.returnValue(of([]));

    await TestBed.configureTestingModule({
      imports: [ModalSearchComponentComponent],
      providers: [
        provideRouter([]),
        { provide: PatientsService, useValue: patientsServiceSpy }
      ]
    }).compileComponents();
  });

  // Component creation subscribes to a debounced (300ms) search pipeline; creating it inside
  // fakeAsync and flushing that initial debounce here keeps every real timer inside the fake
  // clock, so individual `it(fakeAsync(...))` blocks below start from a clean slate.
  beforeEach(fakeAsync(() => {
    fixture = TestBed.createComponent(ModalSearchComponentComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
    tick(300);
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit true when closeModal is called', () => {
    let emittedValue: boolean | undefined;
    component.searchModal.subscribe((val) => {
      emittedValue = val;
    });

    component.closeModal(true);
    expect(emittedValue).toBeTrue();
  });

  it('should update searchPatients signal when onSearch is called', () => {
    component.onSearch('Test');
    expect(component.searchPatients()).toBe('Test');
  });

  it('should call service and update arrayPatients when signal changes', fakeAsync(() => {
    const mockData = [{ id: 1, name: 'Juan', lastName: 'Perez' }];
    patientsServiceSpy.searchPatientsByNameOrLastName.and.returnValue(of(mockData as any));

    component.onSearch('Juan');
    fixture.detectChanges();
    tick(300);

    expect(patientsServiceSpy.searchPatientsByNameOrLastName).toHaveBeenCalledWith('Juan');
    expect(component.arrayPatients()).toEqual(mockData as any);
    expect(component.loadingArray()).toBeFalse();
  }));

  it('should set empty array if search term is empty', fakeAsync(() => {
    component.onSearch('');
    fixture.detectChanges();
    tick(300);

    expect(patientsServiceSpy.searchPatientsByNameOrLastName).not.toHaveBeenCalledWith('');
    expect(component.arrayPatients().length).toBe(0);
  }));

  it('should handle service error correctly', fakeAsync(() => {
    patientsServiceSpy.searchPatientsByNameOrLastName.and.returnValue(
      throwError(() => new HttpErrorResponse({ status: 500 }))
    );

    component.onSearch('ErrorUser');
    fixture.detectChanges();
    tick(300);

    expect(component.arrayPatients().length).toBe(0);
    expect(component.loadingArray()).toBeFalse();
  }));
});
