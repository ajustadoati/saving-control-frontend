import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environments';
import { AdministrativeSummary } from '../../interfaces/administrative-summary';

@Injectable({ providedIn: 'root' })
export class AdministrativeService {
  constructor(private http: HttpClient) {}

  summary(userId: number, date: string) {
    return this.http.get<AdministrativeSummary>(`${environment.baseUrl}/api/administrative/users/${userId}`, {
      params: date ? { date } : {},
    });
  }
}
