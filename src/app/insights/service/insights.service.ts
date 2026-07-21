import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AnalyticsInsights, NoShowRiskItem } from '../interfaces/insights.interface';

const URL = environment.url_project;

@Injectable({
  providedIn: 'root',
})
export class InsightsService {
  private http = inject(HttpClient);

  private insightsCache = new Map<number, AnalyticsInsights>();
  private noShowRiskCache: NoShowRiskItem[] | null = null;

  public getInsights(days: number): Observable<AnalyticsInsights> {
    if (this.insightsCache.has(days)) {
      return new Observable((observer) => {
        observer.next(this.insightsCache.get(days)!);
        observer.complete();
      });
    }

    return this.http.get<AnalyticsInsights>(`${URL}/analytics/insights`, { params: { days } }).pipe(
      tap((res) => this.insightsCache.set(days, res)),
    );
  }

  public getNoShowRisk(): Observable<NoShowRiskItem[]> {
    if (this.noShowRiskCache) {
      return new Observable((observer) => {
        observer.next(this.noShowRiskCache!);
        observer.complete();
      });
    }

    return this.http.get<NoShowRiskItem[]>(`${URL}/analytics/no-show-risk`).pipe(
      tap((res) => (this.noShowRiskCache = res)),
    );
  }
}
