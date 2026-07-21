import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Observable, tap } from 'rxjs';
import { AllResourceCount } from '../interfaces/all-resources-count.interface';
import { AnalyticsOverview } from '../../dashboard/interfaces/analytics.interface';

const URL = environment.url_project

@Injectable({
  providedIn: 'root'
})
export class ServiceAdminService {
  private http = inject(HttpClient)

  private cache = new Map<string, AllResourceCount>()
  private analyticsCache = new Map<number, AnalyticsOverview>()

  public getAllCountResource(): Observable<AllResourceCount> {
    if (this.cache.has('count')) {
      return new Observable(observer => {
        observer.next(this.cache.get('count')!)
        observer.complete()
      })
    }

    return this.http.get<AllResourceCount>(`${URL}/doctors/dashboard/resources`).pipe(
      tap(res => this.cache.set('count', res))
    )
  }

  public getAnalyticsOverview(days: number): Observable<AnalyticsOverview> {
    if (this.analyticsCache.has(days)) {
      return new Observable(observer => {
        observer.next(this.analyticsCache.get(days)!)
        observer.complete()
      })
    }

    return this.http.get<AnalyticsOverview>(`${URL}/analytics/overview`, { params: { days } }).pipe(
      tap(res => this.analyticsCache.set(days, res))
    )
  }

}
