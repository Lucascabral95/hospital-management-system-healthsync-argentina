import { ComponentFixture, TestBed } from '@angular/core/testing';
import TablePatientsComponent from './table-patients.component';
import { provideRouter } from '@angular/router';

describe('TablePatientsComponent', () => {
  let component: TablePatientsComponent;
  let fixture: ComponentFixture<TablePatientsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TablePatientsComponent],
      providers: [provideRouter([])]
    }).compileComponents();

    fixture = TestBed.createComponent(TablePatientsComponent);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('patients', []);
    fixture.componentRef.setInput('columnsPatients', []);
    fixture.componentRef.setInput('quantityPages', 1);
    fixture.componentRef.setInput('currentPage', 1);

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit filter on change', () => {
    let emittedValue: string | undefined;
    component.filter.subscribe(val => emittedValue = val);

    const mockEvent = { target: { value: 'test' } } as unknown as Event;
    component.onChange(mockEvent);

    expect(emittedValue).toBe('test');
  });
});
