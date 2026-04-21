import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { ApiResponse, StockItem } from '../models/stock.interface';
import { environment } from '@environment';

@Injectable({ providedIn: 'root' })
export class StockService {
  private readonly apiUrl = environment.apiUrl;

  private readonly http = inject(HttpClient);

  getStocks(): Observable<ApiResponse<StockItem[]>> {
    return this.http.get<ApiResponse<StockItem[]>>(`${this.apiUrl}/get_data`);
  }

  getStocks_error(): Observable<ApiResponse<StockItem[]>> {
    return this.http.get<ApiResponse<StockItem[]>>(`${this.apiUrl}/get_data_2`);
  }

  saveStock(data: { name: string; shares: number }): Observable<ApiResponse<StockItem>> {
    return this.http.post<ApiResponse<StockItem>>(`${this.apiUrl}/save_data`, data);
  }
}
