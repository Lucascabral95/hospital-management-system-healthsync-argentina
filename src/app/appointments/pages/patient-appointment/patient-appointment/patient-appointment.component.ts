import { Component, computed, effect, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import ServiceAppointments from '../../../service/appointments-service.service';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { ToastComponentComponent } from "../../../../shared/components/errors/toast-component/toast-component.component";
import { PatientsService } from '../../../../patients/service/patients-service.service';
import { HttpErrorResponse } from '@angular/common/http';
import { GetDataPatientAppointmentDto } from '../../../interfaces/get-patient-appointment.interface';
import { DoctorForSpecialtyDto } from '../../../interfaces/get-appointments.interface';
import { Specialties } from '../../../interfaces/specialties.enum';
import { CreateAppointmentDto } from '../../../interfaces/create-appointment.interface';

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-patient-appointment',
  imports: [ReactiveFormsModule, ToastComponentComponent],
  templateUrl: './patient-appointment.component.html',
})
export default class PatientAppointmentComponent {
  fb = inject(FormBuilder)
  serviceAppoinment = inject(ServiceAppointments)
  servicePatient = inject(PatientsService)

  toastStatusCode = signal<{ message: string; codeStatus: number }>({
    message: '',
    codeStatus: 0,
  });

  loading = signal<boolean>(false);
  dni = signal<string>('');
  errors = signal<HttpErrorResponse | null>(null);
  dataPatient = signal<GetDataPatientAppointmentDto | null>(null)

  myForm = this.fb.group({
    specialty: ['', [Validators.required]],
    // Honeypot anti-bots: campo invisible en el template que sólo completaría un bot.
    website: [''],
  })

  specialty = toSignal(this.myForm.get('specialty')!.valueChanges, { initialValue: '' });

  doctors = signal<DoctorForSpecialtyDto[]>([]);
  loadingDoctors = signal<boolean>(false);
  selectedDoctorId = signal<number | null>(null);

  minDate = todayIsoDate();
  selectedDate = signal<string>('');

  slots = signal<string[]>([]);
  loadingSlots = signal<boolean>(false);
  selectedSlot = signal<string | null>(null);

  referenceCode = signal<string | null>(null);

  // Read every signal unconditionally (not inside a short-circuited &&) so each one
  // is always registered as a dependency — otherwise, once an early check fails,
  // later signals never get tracked and the computed goes stale after they change.
  canSubmit = computed(() => {
    const patientId = this.dataPatient()?.id;
    const doctorId = this.selectedDoctorId();
    const slot = this.selectedSlot();
    return !!patientId && !!doctorId && !!slot && this.myForm.valid;
  });

  constructor() {
    // DNI lookup (debounced): only fires once the user pauses typing, avoids one request per keystroke.
    let dniTimeout: ReturnType<typeof setTimeout> | undefined;
    effect(() => {
      const myDni = this.dni().trim();
      this.errors.set(null);
      this.dataPatient.set(null);

      if (dniTimeout) clearTimeout(dniTimeout);

      if (!myDni) {
        this.loading.set(false);
        return;
      }

      this.loading.set(true);

      dniTimeout = setTimeout(() => {
        this.servicePatient.getDataPatientForAppointment(myDni).subscribe({
          next: (res) => {
            this.dataPatient.set(res);
            this.loading.set(false);
          },
          error: (err: HttpErrorResponse) => {
            this.errors.set(err);
            this.loading.set(false);
          }
        })
      }, 300);
    });

    // Specialty chosen -> fetch doctors for it, reset the rest of the selection.
    effect(() => {
      const specialty = this.specialty();
      this.selectedDoctorId.set(null);
      this.selectedDate.set('');
      this.slots.set([]);
      this.selectedSlot.set(null);
      this.doctors.set([]);

      if (!specialty) return;

      this.loadingDoctors.set(true);
      this.serviceAppoinment.getDoctorsBySpecialty(specialty).subscribe({
        next: (res) => {
          this.doctors.set(res);
          this.loadingDoctors.set(false);
        },
        error: () => {
          this.loadingDoctors.set(false);
        }
      });
    });

    // Doctor + date chosen -> fetch that doctor's free slots for the day.
    effect(() => {
      const doctorId = this.selectedDoctorId();
      const date = this.selectedDate();
      this.slots.set([]);
      this.selectedSlot.set(null);

      if (!doctorId || !date) return;

      this.loadingSlots.set(true);
      this.serviceAppoinment.getAvailableSlots(doctorId, date).subscribe({
        next: (res) => {
          this.slots.set(res);
          this.loadingSlots.set(false);
        },
        error: () => {
          this.loadingSlots.set(false);
        }
      });
    });
  }

  onSelectDoctor(doctorId: string) {
    this.selectedDoctorId.set(doctorId ? Number(doctorId) : null);
  }

  onSelectDate(date: string) {
    this.selectedDate.set(date);
  }

  onSelectSlot(slot: string) {
    this.selectedSlot.set(slot);
  }

  slotLabel(slot: string): string {
    return new Date(slot).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
  }

  private generateReferenceCode(): string {
    return `TURNO-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  }

  onSubmit() {
    this.toastStatusCode.set({ message: '', codeStatus: 0 });
    const timeout = 2500

    // Honeypot: si el campo invisible tiene valor, es un bot — fingimos éxito y no emitimos nada.
    if (this.myForm.value.website) {
      this.toastStatusCode.set({ message: 'Turno solicitado con exito', codeStatus: 200 });
      setTimeout(() => {
        this.loading.set(false);
        this.dni.set('');
        this.myForm.reset();
      }, timeout);
      return;
    }

    if (this.canSubmit()) {
      const createAppointment: CreateAppointmentDto = {
        patientsId: Number(this.dataPatient()!.id),
        specialty: this.myForm.value.specialty as Specialties,
        doctorId: this.selectedDoctorId()!,
        scheduledAt: this.selectedSlot()!,
      }

      // Confirmación real vía ack del socket: si el servidor rechaza el create
      // (rate limit/validación), el ack nunca llega y mostramos error.
      let acknowledged = false;
      this.serviceAppoinment.createAppointment(createAppointment, () => {
        acknowledged = true;
        this.referenceCode.set(this.generateReferenceCode());
        this.toastStatusCode.set({ message: 'Turno solicitado con exito', codeStatus: 200 });
      });

      setTimeout(() => {
        if (!acknowledged) {
          this.toastStatusCode.set({ message: 'No se pudo solicitar el turno. Intentá más tarde.', codeStatus: 500 });
        }
        this.loading.set(false);
        this.dni.set('');
        this.myForm.reset();
      }, timeout);
    } else {
      this.toastStatusCode.set({ message: 'Error al solicitar el turno', codeStatus: 200 });
      alert('Formulario no valido')
      this.myForm.markAllAsTouched()

      setTimeout(() => {
        this.loading.set(false);
        this.dni.set('');
        this.myForm.reset();
      }, timeout);
    }
  }

}
