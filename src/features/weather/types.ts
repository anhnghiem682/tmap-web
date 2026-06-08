/**
 * Weather Dashboard types
 * Source: sprint-3-backend-spec → /api/v1/weather/{orgId}/current
 */

export interface WeatherCurrent {
  orgId: number;
  temperature: number;
  humidity: number;
  rainfall24h: number;
  windSpeed: number;
  windDirection: string | null;
  recordedAt: string;
  stationCode: string | null;
}

export interface WeatherForecastDay {
  date: string;
  tempMin: number;
  tempMax: number;
  humidity: number;
  rainfall: number;
  windSpeed: number;
  condition: string;
}

export interface WeatherRiskZone {
  plotId: number;
  plotCode: string;
  plotName: string;
  riskLevel: 'HIGH' | 'MEDIUM' | 'LOW';
  riskReason: string;
}
