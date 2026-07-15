import { ComponentFixture, TestBed } from '@angular/core/testing';
import SearchTableComponentComponent from './search-table-component.component';

describe('SearchTableComponentComponent', () => {
  let component: SearchTableComponentComponent;
  let fixture: ComponentFixture<SearchTableComponentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SearchTableComponentComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(SearchTableComponentComponent);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('sortOrder', 'desc');

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should accept sortOrder input', () => {
    expect(component.sortOrder()).toBe('desc');
  });

  it('should have outputs defined', () => {
    expect(component.searchInput).toBeDefined();
    expect(component.filter).toBeDefined();
  });
});
