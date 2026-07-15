import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TableDoctorsComponent } from './table-doctors.component';
import { provideRouter } from '@angular/router';
import { Component, Input, Output, EventEmitter } from '@angular/core';

// Stub para componentes hijos complejos para aislar el test de la tabla
@Component({selector: 'modal-patch-doctor-component', template: '', standalone: true})
class ModalCrudStub { @Input() isIDDoctor: any; @Output() close = new EventEmitter(); }

@Component({selector: 'app-modal-create-doctor', template: '', standalone: true})
class ModalCreateStub { @Output() close = new EventEmitter(); }

@Component({selector: 'app-modal-create-profile-doctor-component', template: '', standalone: true})
class ModalProfileStub { @Input() idDoctor: any; @Output() close = new EventEmitter(); }

describe('TableDoctorsComponent', () => {
  let component: TableDoctorsComponent;
  let fixture: ComponentFixture<TableDoctorsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TableDoctorsComponent],
      providers: [provideRouter([])]
    })
    .overrideComponent(TableDoctorsComponent, {
      remove: { imports: [
        // Eliminamos los reales para que no pidan sus dependencias
        // Nota: Si esto falla en compilación, usa NO_ERRORS_SCHEMA en schemas: []
      ]},
      add: { imports: [ModalCrudStub, ModalCreateStub, ModalProfileStub] }
    })
    .compileComponents();

    fixture = TestBed.createComponent(TableDoctorsComponent);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('columsDoctors', []);
    fixture.componentRef.setInput('doctors', []);

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should open update modal with correct ID', () => {
    component.openModalPatch(123);
    expect(component.iDDoctorForUpdate()).toBe(123);
    expect(component.isOpenModal()).toBeTrue();
  });

  it('should emit filter on change', () => {
    let emitted: string | undefined;
    component.filter.subscribe(v => emitted = v);

    const event = { target: { value: 'Dr. House' } } as unknown as Event;
    component.onChange(event);

    expect(emitted).toBe('Dr. House');
  });
});
