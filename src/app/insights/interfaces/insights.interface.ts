export type NoShowRiskLevel = 'HIGH' | 'MEDIUM' | 'LOW' | 'NO_HISTORY';

export interface KpiDelta {
  current: number;
  previous: number;
  deltaPct: number;
}

export interface InsightsKpis {
  total: KpiDelta;
  completedRate: KpiDelta;
  cancelledRate: KpiDelta;
  noShowRate: KpiDelta;
  avgLeadTimeDays: KpiDelta;
}

export interface PeakHourPoint {
  dayOfWeek: number; // 0 = domingo (convención EXTRACT(DOW ...))
  hour: number;
  count: number;
}

export interface DoctorPerformanceRow {
  doctorId: number;
  doctorName: string;
  specialty: string;
  scheduled: number;
  completed: number;
  noShow: number;
  cancelled: number;
  completionRate: number;
  noShowRate: number;
}

export interface NoShowRiskItem {
  appointmentId: number;
  scheduledAt: string;
  specialty: string;
  patient: {
    id: number;
    name: string;
    lastName: string;
  };
  doctor: {
    id: number;
    name: string;
  } | null;
  stats: {
    attended: number;
    noShows: number;
    noShowRate: number | null;
  };
  riskLevel: NoShowRiskLevel;
}

export interface AnalyticsInsights {
  kpis: InsightsKpis;
  peakHours: PeakHourPoint[];
  doctorPerformance: DoctorPerformanceRow[];
  noShowRisk: NoShowRiskItem[];
}
