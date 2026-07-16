import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UiFabComponent } from './fab.component';

describe('UiFabComponent', () => {
  let component: UiFabComponent;
  let fixture: ComponentFixture<UiFabComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UiFabComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(UiFabComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the default plus icon', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.fa-plus')).toBeTruthy();
  });

  it('should emit clicked when the button is pressed', () => {
    const spy = jasmine.createSpy('clicked');
    component.clicked.subscribe(spy);
    fixture.nativeElement.querySelector('button').click();
    expect(spy).toHaveBeenCalled();
  });
});
