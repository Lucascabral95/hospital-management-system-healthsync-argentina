import { Specialties } from "./specialties.enum";

// No incluye `status`: el backend siempre crea el turno como PENDING — el cliente
// nunca puede elegirlo (el DTO del gateway lo rechaza con forbidNonWhitelisted).
export interface CreateAppointmentDto {
  patientsId: number;
  doctorId?: number;

  specialty?: Specialties;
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
