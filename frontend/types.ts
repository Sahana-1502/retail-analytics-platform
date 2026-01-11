
export interface RetailTransaction {
  InvoiceDate: string;
  StockCode: string;
  Description: string;
  Quantity: number;
  Price: number;
  CustomerID: string;
  Country: string;
  TotalSales: number;
  Category: string;
}

export interface KPIStats {
  totalRevenue: number;
  activeCustomers: number;
  avgBasketValue: number;
  churnRate: number;
}

export interface ClusterData {
  customerID: string;
  recency: number;
  frequency: number;
  monetary: number;
  cluster: number;
}

export interface ForecastPoint {
  date: string;
  sales: number;
  isForecast: boolean;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface DataState {
  transactions: RetailTransaction[];
  clusters: ClusterData[];
  forecast: ForecastPoint[];
  isMock: boolean;
  fileName?: string;
}
