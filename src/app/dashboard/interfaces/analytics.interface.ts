export interface AppointmentsByStatusPoint {
  status: string;
  count: number;
}

export interface AppointmentsBySpecialtyPoint {
  specialty: string;
  count: number;
}

export interface TimeSeriesPoint {
  date: string;
  count: number;
}

export interface IntermentOccupancyPoint {
  status: string;
  count: number;
}

export interface TopDiagnosisPoint {
  description: string;
  count: number;
}

export interface AdmissionsVsDischargesPoint {
  date: string;
  admissions: number;
  discharges: number;
}

export interface AnalyticsOverview {
  appointmentsByStatus: AppointmentsByStatusPoint[];
  appointmentsBySpecialty: AppointmentsBySpecialtyPoint[];
  appointmentsTimeSeries: TimeSeriesPoint[];
  intermentOccupancy: IntermentOccupancyPoint[];
  topDiagnoses: TopDiagnosisPoint[];
  admissionsVsDischarges: AdmissionsVsDischargesPoint[];
}
