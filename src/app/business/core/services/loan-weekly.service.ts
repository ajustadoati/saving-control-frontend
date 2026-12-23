import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environments';
import { LoanWeeklySummary } from '../../interfaces/loan-weekly-summary';

@Injectable({ providedIn: 'root' })
export class LoanWeeklyService {
  constructor(private http: HttpClient) {}
  summary(userId: number, date: string) {
    return this.http.get<LoanWeeklySummary>(`${environment.baseUrl}/api/loan-weekly/users/${userId}`, {
      params: date ? { date } : {},
    });
  }
}
