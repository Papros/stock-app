import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { ApiResponse, StockItem } from '../models/stock.interface';
import { environment } from '@environment';

@Injectable({ providedIn: 'root' })
export class StockService {
  private readonly apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getStocks(): Observable<ApiResponse<StockItem[]>> {
    return this.http.get<ApiResponse<StockItem[]>>(`${this.apiUrl}/get_data`);
  }

  saveStock(data: { companyName: string; shares: number }): Observable<ApiResponse<StockItem>> {
    return this.http.post<ApiResponse<StockItem>>(`${this.apiUrl}/save_data`, data);
  }
}
