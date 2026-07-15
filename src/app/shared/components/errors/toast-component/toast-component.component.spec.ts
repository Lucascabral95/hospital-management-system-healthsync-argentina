import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ToastComponentComponent } from './toast-component.component';

describe('ToastComponentComponent', () => {
  let component: ToastComponentComponent;
  let fixture: ComponentFixture<ToastComponentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ToastComponentComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(ToastComponentComponent);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('toast', { message: 'Success!', codeStatus: 200 });
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should correctly receive toast input', () => {
    const testData = { message: 'Error', codeStatus: 500 };
    fixture.componentRef.setInput('toast', testData);
    expect(component.toast()).toEqual(testData);
  });
});
