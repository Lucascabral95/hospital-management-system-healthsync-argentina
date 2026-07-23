import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, skip } from 'rxjs';
import { environment } from '../../../environments/environment';
import { DoctorForSpecialtyDto, GetAppointmentsDto, Patient } from '../interfaces/get-appointments.interface';
import { CreateAppointmentDto, ResponseCreateAppointmentDto } from '../interfaces/create-appointment.interface';
import { io } from 'socket.io-client';
import { PatientsService } from '../../patients/service/patients-service.service';
import { Specialties } from '../interfaces/specialties.enum';
import ServiceAuth from '../../auth/service/auth.service';

const URL = environment.url_project;

@Injectable({ providedIn: 'root' })
export default class ServiceAppointments {
  http = inject(HttpClient)
  private patientsService = inject(PatientsService)
  private authService = inject(ServiceAuth)
  private socket = io(environment.webSocketUrl, {
    withCredentials: true,
    transports: ['websocket'],
    // Callback en vez de un valor estático: socket.io lo reevalúa en cada (re)conexión, así que
    // levanta el token vigente incluso después de que el interceptor lo haya rotado.
    auth: (cb) => cb({ token: this.authService.getTokenJwt() ?? undefined }),
  });

  appointmentsWebSocket = signal<GetAppointmentsDto[]>([])
  newAppointmentPatient = signal<Patient | null>(null)
  socketError = signal<string | null>(null)

  constructor() {
    // skip(1): el primer valor es el token ya usado para conectar; sólo nos interesan las rotaciones.
    this.authService.tokenChanged$.pipe(skip(1)).subscribe(() => {
      this.socket.disconnect();
      this.socket.connect();
    });

    this.socket.on('connect_error', () => {
      this.socketError.set('Error de conexión con el servidor. Intentá más tarde.');
    });

    this.socket.on('disconnect', () => {
      this.socketError.set('Se perdió la conexión con el servidor.');
    });

    this.socket.on('connect', () => {
      this.socketError.set(null);
    });

    // El servidor emite 'exception' cuando un mensaje es rechazado (rate limit, validación, auth).
    this.socket.on('exception', (data: { message?: string }) => {
      this.socketError.set(data?.message ?? 'No se pudo procesar la solicitud. Intentá más tarde.');
    });

    this.socket.on('getAppointments', (data: GetAppointmentsDto[]) => {
      this.appointmentsWebSocket.set(
        data.sort((a, b) => new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime())
      )
    });

    this.socket.on('createdAppointments', (newAppointment: GetAppointmentsDto) => {
      // Anonymous users (public patient page) can't call the protected /patients/:id endpoint.
      if (!localStorage.getItem(environment.localStorage)) return;

      this.patientsService.getPatientsById(newAppointment.patientsId).subscribe({
        next: (res) => {
          this.appointmentsWebSocket.update(appointment => {
            const news = [
              ...appointment,
              {
                id: this.appointmentsWebSocket().length + 1,
                patientsId: newAppointment.patientsId,
                specialty: newAppointment.specialty ?? 'Clinician',
                status: 'PENDING',
                scheduledAt: new Date(),
                createdAt: new Date(),
                updatedAt: new Date(),
                patient: {
                  id: 1,
                  name: res.name,
                  last_name: res.last_name,
                  dni: res.dni,
                  date_born: new Date(),
                  gender: res.gender,
                  phone: res.phone,
                  email: res.email,
                  country: res.country,
                  createdAt: new Date()
                }
              }
            ];
            return news.sort((a, b) => new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime());
          });
        },
      })
    });

    this.socket.on('updatedAppointmentStatusInProgress', (id: number) => {
      this.appointmentsWebSocket.update(appointments => {
        const updateds = appointments.map(app =>
          app.id === id ? { ...app, status: 'IN_PROGRESS', updatedAt: new Date() } : app
        );
        return updateds.sort((a, b) => new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime());
      });
    });

    this.socket.on('updatedAppointmentStatusCompleted', (id: number) => {
      this.appointmentsWebSocket.update(appointments => {
        const updateds = appointments.map(app =>
          app.id === id ? { ...app, status: 'COMPLETED', updatedAt: new Date() } : app
        );
        return updateds.sort((a, b) => new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime());
      });
    });

    this.socket.on('cancelledAppointment', (id: number) => {
      this.appointmentsWebSocket.update(appointments =>
        appointments.map(app => (app.id === id ? { ...app, status: 'CANCELLED', updatedAt: new Date() } : app))
      );
    });

    this.socket.on('rescheduledAppointment', (updated: GetAppointmentsDto) => {
      this.appointmentsWebSocket.update(appointments =>
        appointments.map(app => (app.id === updated.id ? { ...app, ...updated } : app))
      );
    });

    this.socket.emit('getAppointments');
  }

  createAppointment(createAppointment: CreateAppointmentDto, onCreated?: (created: ResponseCreateAppointmentDto) => void) {
    // Con callback, el emit incluye ack: el servidor responde con el turno creado.
    // Si rechaza el mensaje (rate limit/validación) el ack nunca llega y salta 'exception'.
    if (onCreated) {
      this.socket.emit('createAppointment', createAppointment, onCreated);
      return;
    }
    this.socket.emit('createAppointment', createAppointment);
  }

  updateStatusCompleted(id: number) {
    this.socket.emit('updateStatusCompleted', +id);
  }

  updateStatusInProgress(id: number) {
    this.socket.emit('updateStatusInProgress', +id);
  }

  cancelAppointment(id: number) {
    this.socket.emit('cancelAppointment', +id);
  }

  rescheduleAppointment(id: number, scheduledAt: string) {
    this.socket.emit('rescheduleAppointment', { id: +id, scheduledAt });
  }

  getDoctorsBySpecialty(specialty: string): Observable<DoctorForSpecialtyDto[]> {
    return this.http.get<DoctorForSpecialtyDto[]>(`${URL}/appointments/doctors`, {
      params: { specialty },
    });
  }

  getAvailableSlots(doctorId: number, date: string): Observable<string[]> {
    return this.http.get<string[]>(`${URL}/appointments/slots`, {
      params: { doctorId, date },
    });
  }

  specialties = signal<Specialties[]>([
    'Clinician',
    'FamilyMedicine',
    'InternalMedicine',
    'Pediatrics',
    'Surgery',
    'Neurology',
    'Psychiatry',
    'Dermatology',
    'EmergencyMedicine',
    'Cardiology',
  ])
}
