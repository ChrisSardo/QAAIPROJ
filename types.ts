export interface RegressionModel {
  coeficiente: number;
  intercepto: number;
}

export interface Metrics {
  r2: number;
  rmse: number;
}

export interface SeriesData {
  tempo_s: number[];
  real: number[];
  predito: number[];
  erro: number[];
  future_t: number[];
  future_pred: number[];
}

export interface AnalysisResponse {
  modelo: RegressionModel;
  metricas: Metrics;
  series: SeriesData;
}

export interface ChartDataPoint {
  time: number;
  real?: number;
  predicted?: number;
  error?: number;
  future?: number;
  isFuture: boolean;
}