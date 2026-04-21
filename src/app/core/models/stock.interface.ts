export interface StockItem {
  id: number;
  name: string;
  shares: number;
  price_net: number;
  price_gross?: number;
}

export interface WsMessage<T> {
  type: 'price_update' | 'error';
  data: T[];
}

export type WsState = 'connecting' | 'connected' | 'disconnected' | 'error';

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
}

export const VAT_RATE = 0.23;
export const calcNetto = (gross: number) => gross / (1 + VAT_RATE);
