import { Component, effect, inject, input, signal, ChangeDetectionStrategy } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ServiceDoctor } from '../../service/service-doctor.service';
import { DoctorAvailabilityDto } from '../../interfaces/doctor-availability.interface';
import { NotificationService } from '../../../shared/services/notification.service';

const DAY_LABELS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'availability-editor',
  imports: [ReactiveFormsModule],
  templateUrl: './availability-editor.component.html',
})
export class AvailabilityEditorComponent {
  doctorId = input.required<number>();

  private doctorService = inject(ServiceDoctor);
  private notificationService = inject(NotificationService);
  private fb = inject(FormBuilder);

  dayLabels = DAY_LABELS;
  availability = signal<DoctorAvailabilityDto[]>([]);
  loading = signal<boolean>(true);

  myForm = this.fb.group({
    dayOfWeek: ['1', [Validators.required]],
    startTime: ['09:00', [Validators.required]],
    endTime: ['17:00', [Validators.required]],
  });

  constructor() {
    effect(() => {
      const id = this.doctorId();
      if (!id) return;

      this.loading.set(true);
      this.doctorService.getAvailability(id).subscribe({
        next: (res) => {
          this.availability.set(res);
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
    });
  }

  addAvailability() {
    if (this.myForm.invalid) {
      this.myForm.markAllAsTouched();
      return;
    }

    const dto = {
      dayOfWeek: Number(this.myForm.value.dayOfWeek),
      startTime: this.myForm.value.startTime!,
      endTime: this.myForm.value.endTime!,
    };

    this.doctorService.addAvailability(this.doctorId(), dto).subscribe({
      next: (created) => {
        this.availability.update(list => [...list, created]);
        this.notificationService.success('Disponibilidad agregada');
      },
    });
  }

  removeAvailability(availabilityId: number) {
    this.doctorService.removeAvailability(this.doctorId(), availabilityId).subscribe({
      next: () => {
        this.availability.update(list => list.filter(a => a.id !== availabilityId));
        this.notificationService.success('Disponibilidad eliminada');
      },
    });
  }
}
