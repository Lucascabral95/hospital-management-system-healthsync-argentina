import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FilterTableComponentComponent } from './filter-table-component.component';

describe('FilterTableComponentComponent', () => {
  let component: FilterTableComponentComponent;
  let fixture: ComponentFixture<FilterTableComponentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FilterTableComponentComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(FilterTableComponentComponent);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('columnsPatients', []);
    fixture.componentRef.setInput('patients', []);
    fixture.componentRef.setInput('sortOrder', 'asc');

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should accept inputs correctly', () => {
    expect(component.columnsPatients()).toEqual([]);
    expect(component.patients()).toEqual([]);
    expect(component.sortOrder()).toBe('asc');
  });

  it('should have outputs defined', () => {
    expect(component.searchInput).toBeDefined();
    expect(component.filter).toBeDefined();
  });
});
