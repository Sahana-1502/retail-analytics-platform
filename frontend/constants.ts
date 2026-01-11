
import { RetailTransaction, ClusterData, ForecastPoint } from './types';

export const MOCK_TRANSACTIONS: RetailTransaction[] = [
  { InvoiceDate: '2023-10-01', StockCode: '85123A', Description: 'Hedge Trimmer', Quantity: 2, Price: 89.99, CustomerID: '12345', Country: 'Canada', TotalSales: 179.98, Category: 'Seasonal' },
  { InvoiceDate: '2023-10-02', StockCode: '22423', Description: 'Winter Tires (Set)', Quantity: 1, Price: 599.00, CustomerID: '67890', Country: 'Canada', TotalSales: 599.00, Category: 'Automotive' },
  { InvoiceDate: '2023-11-05', StockCode: '15056', Description: 'Ice Melt 10kg', Quantity: 10, Price: 12.50, CustomerID: '12345', Country: 'Canada', TotalSales: 125.00, Category: 'Seasonal' },
  { InvoiceDate: '2023-12-10', StockCode: '21730', Description: 'LED Christmas Lights', Quantity: 5, Price: 24.99, CustomerID: '11223', Country: 'Canada', TotalSales: 124.95, Category: 'Seasonal' },
  { InvoiceDate: '2023-12-15', StockCode: 'DOT-4', Description: 'Brake Fluid', Quantity: 2, Price: 15.00, CustomerID: '44556', Country: 'Canada', TotalSales: 30.00, Category: 'Automotive' },
];

export const MOCK_CLUSTERS: ClusterData[] = Array.from({ length: 50 }, (_, i) => ({
  customerID: `CUST-${1000 + i}`,
  recency: Math.floor(Math.random() * 120),
  frequency: Math.floor(Math.random() * 20) + 1,
  monetary: Math.floor(Math.random() * 5000) + 100,
  cluster: Math.floor(Math.random() * 3)
}));

export const MOCK_FORECAST: ForecastPoint[] = Array.from({ length: 60 }, (_, i) => {
  const date = new Date('2024-01-01');
  date.setDate(date.getDate() + i);
  return {
    date: date.toISOString().split('T')[0],
    sales: 1000 + (Math.sin(i / 5) * 400) + (i > 30 ? 500 : 0) + Math.random() * 200,
    isForecast: i > 30
  };
});

export const PYSPARK_CODE = `
# Part 1: Data Engineering Pipeline (PySpark)
from pyspark.sql import SparkSession
from pyspark.sql.functions import col, to_date, sum as _sum

spark = SparkSession.builder.appName("Retail_Data_Pipeline").getOrCreate()

def process_retail_data(file_path):
    # Load raw transaction data
    df = spark.read.csv(file_path, header=True, inferSchema=True)
    
    # Cleaning: Ensure data integrity for customer tracking
    df_clean = df.filter(col("CustomerID").isNotNull())
    
    # Feature Engineering: Core financial metrics
    df_clean = df_clean.withColumn("TotalSales", col("Quantity") * col("Price"))
    
    # Date Standardization
    df_clean = df_clean.withColumn("Date", to_date(col("InvoiceDate")))
    
    # Aggregation for downstream Time-Series tasks
    daily_agg = df_clean.groupBy("Date", "Category") \\
        .agg(_sum("TotalSales").alias("DailySales"), _sum("Quantity").alias("DailyVolume")) \\
        .orderBy("Date")
        
    return daily_agg, df_clean
`;

export const ML_CLASS_CODE = `
# Part 2: Predictive Modeling Class
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler
from prophet import Prophet

class RetailModeler:
    def __init__(self):
        self.scaler = StandardScaler()
        self.kmeans = KMeans(n_clusters=4, random_state=42)

    def segment_customers(self, df):
        """
        RFM Analysis for Customer Lifecycle Management
        - Recency: Days since last transaction
        - Frequency: Volume of transactions
        - Monetary: Total customer lifetime value
        """
        snapshot_date = df['InvoiceDate'].max() + pd.Timedelta(days=1)
        rfm = df.groupby('CustomerID').agg({
            'InvoiceDate': lambda x: (snapshot_date - x.max()).days,
            'InvoiceNo': 'count',
            'TotalSales': 'sum'
        }).rename(columns={'InvoiceDate': 'Recency', 'InvoiceNo': 'Frequency', 'TotalSales': 'Monetary'})
        
        scaled_features = self.scaler.fit_transform(rfm)
        rfm['Cluster'] = self.kmeans.fit_predict(scaled_features)
        return rfm

    def forecast_sales(self, df):
        """
        Time-Series Forecasting using Prophet
        Captures seasonality, holidays, and growth trends for inventory optimization.
        """
        model = Prophet(yearly_seasonality=True, weekly_seasonality=True)
        prophet_df = df.rename(columns={'Date': 'ds', 'DailySales': 'y'})
        model.fit(prophet_df)
        
        future = model.make_future_dataframe(periods=30)
        forecast = model.predict(future)
        return forecast[['ds', 'yhat', 'yhat_lower', 'yhat_upper']]
`;

export const SQL_QUERIES = [
  {
    title: "Year-over-Year (YoY) Sales Growth",
    description: "Evaluates category health by comparing current performance to historical benchmarks.",
    query: `
WITH MonthlySales AS (
  SELECT 
    strftime('%Y-%m', InvoiceDate) as Month,
    Category,
    SUM(Quantity * Price) as Revenue
  FROM transactions
  GROUP BY 1, 2
)
SELECT 
  curr.Month,
  curr.Category,
  curr.Revenue as CurrentRevenue,
  prev.Revenue as LastYearRevenue,
  ((curr.Revenue - prev.Revenue) / prev.Revenue) * 100 as YoY_Growth
FROM MonthlySales curr
JOIN MonthlySales prev ON curr.Category = prev.Category 
  AND date(curr.Month || '-01', '-1 year') = date(prev.Month || '-01')
ORDER BY curr.Month DESC;
    `
  },
  {
    title: "Customer Churn Risk Identification",
    description: "Identifies lapsing high-value customers for proactive retention marketing.",
    query: `
SELECT 
  CustomerID,
  MAX(InvoiceDate) as LastPurchaseDate,
  SUM(Quantity * Price) as LifetimeValue,
  julianday('now') - julianday(MAX(InvoiceDate)) as DaysInactive
FROM transactions
GROUP BY CustomerID
HAVING DaysInactive > 90
ORDER BY LifetimeValue DESC;
    `
  },
  {
    title: "Market Basket Analysis",
    description: "Analyzes product co-occurrence to optimize cross-selling and shelf layout.",
    query: `
SELECT 
  a.Description as ProductA,
  b.Description as ProductB,
  COUNT(*) as CoOccurrenceCount
FROM transactions a
JOIN transactions b ON a.InvoiceID = b.InvoiceID AND a.StockCode < b.StockCode
GROUP BY a.Description, b.Description
ORDER BY CoOccurrenceCount DESC
LIMIT 10;
    `
  }
];
