export interface DoctorAvailabilityDto {
  id: number;
  doctorId: number;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
}

export interface CreateAvailabilityDto {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
}
