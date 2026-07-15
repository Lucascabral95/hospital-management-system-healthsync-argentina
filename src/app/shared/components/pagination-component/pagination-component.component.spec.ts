import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PaginationComponentComponent } from './pagination-component.component';
import { Router, provideRouter } from '@angular/router';

describe('PaginationComponentComponent', () => {
  let component: PaginationComponentComponent;
  let fixture: ComponentFixture<PaginationComponentComponent>;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaginationComponentComponent],
      providers: [
        provideRouter([])
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(PaginationComponentComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);

    fixture.componentRef.setInput('quantityPages', 1);
    fixture.componentRef.setInput('currentPage', 1);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('getRoute', () => {
    it('should return /admin/patients when url includes admin', () => {
      Object.defineProperty(router, 'url', { get: () => '/admin/dashboard' });
      expect(component.getRoute()).toBe('/admin/patients');
    });

    it('should return /patients when url does not include admin', () => {
      Object.defineProperty(router, 'url', { get: () => '/home/list' });
      expect(component.getRoute()).toBe('/patients');
    });
  });

  describe('arrayPages', () => {
    it('should generate correct array of pages based on quantityPages input', () => {
      fixture.componentRef.setInput('quantityPages', 5);
      expect(component.arrayPages()).toEqual([1, 2, 3, 4, 5]);
    });

    it('should return empty array if quantityPages is 0', () => {
      fixture.componentRef.setInput('quantityPages', 0);
      expect(component.arrayPages()).toEqual([]);
    });
  });
});
