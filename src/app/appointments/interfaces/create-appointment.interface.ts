import { Specialties } from "./specialties.enum";

export type AppointmentStatus = 'SCHEDULED' | 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';

export interface CreateAppointmentDto {
  patientsId: number;
  doctorId?: number;

  specialty?: Specialties;
  status?: AppointmentStatus;
  scheduledAt?: Date | string;
}

export interface ResponseCreateAppointmentDto {
  id: number;
  patientsId: number;
  specialty: string;
  status: string;
  scheduledAt: Date;
  createdAt: Date;
  updatedAt: Date;
}
