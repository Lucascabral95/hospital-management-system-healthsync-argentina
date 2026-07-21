import { Component, input, ChangeDetectionStrategy } from '@angular/core';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'error-component-medical-records',
  imports: [],
  templateUrl: './error-component-medical-records.component.html',
})
export class ErrorComponentMedicalRecordsComponent {
  medicalErrors = input.required()
  medicalMessage = input.required()
}
