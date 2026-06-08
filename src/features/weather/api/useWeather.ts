import { useQuery } from '@tanstack/react-query';
import apiClient from '../../../shared/lib/api';
import type { WeatherCurrent, WeatherForecastDay, WeatherRiskZone } from '../types';
import type { ApiWeatherStation } from '../constants';


const weatherApi = {
  getCurrent: async (orgId: number) => {
    const res = await apiClient.get<WeatherCurrent>(`/weather/${orgId}/current`);
    return res.data;
  },
  getForecast: async (orgId: number, days: number = 7) => {
    const res = await apiClient.get<WeatherForecastDay[]>(`/weather/${orgId}/forecast?days=${days}`);
    return res.data;
  },
  getRiskZones: async (orgId: number) => {
    const res = await apiClient.get<WeatherRiskZone[]>(`/weather/${orgId}/risk-zones`);
    return res.data;
  },
};

export const useWeatherCurrent = (orgId: number) =>
  useQuery({
    queryKey: ['weather', 'current', orgId],
    queryFn: () => weatherApi.getCurrent(orgId),
    enabled: orgId > 0,
    refetchInterval: 60_000,
  });

export const useWeatherForecast = (orgId: number, days: number = 7) =>
  useQuery({
    queryKey: ['weather', 'forecast', orgId, days],
    queryFn: () => weatherApi.getForecast(orgId, days),
    enabled: orgId > 0,
  });

export const useWeatherRiskZones = (orgId: number) =>
  useQuery({
    queryKey: ['weather', 'risk-zones', orgId],
    queryFn: () => weatherApi.getRiskZones(orgId),
    enabled: orgId > 0,
  });

export const useWeatherByLocation = (lat: number | null, lng: number | null) =>
  useQuery({
    queryKey: ['weather', 'location', lat, lng],
    queryFn: async () => {
      const res = await apiClient.get<WeatherCurrent>(`/weather/location/current?lat=${lat}&lng=${lng}`)
      return res.data
    },
    enabled: lat !== null && lng !== null,
    staleTime: 5 * 60 * 1000, // 5 phút
  })

export const useWeatherStations = () =>
  useQuery({
    queryKey: ['weather', 'stations'],
    queryFn: async () => {
      const res = await apiClient.get<ApiWeatherStation[]>('/weather/stations')
      return res.data
    },
    staleTime: 10 * 60 * 1000, // 10 phút — org tree ít thay đổi
  })

export const useWeatherForecastByLocation = (
  lat: number | null,
  lng: number | null,
  days: number = 7,
) =>
  useQuery({
    queryKey: ['weather', 'location', 'forecast', lat, lng, days],
    queryFn: async () => {
      const res = await apiClient.get<WeatherForecastDay[]>(
        `/weather/location/forecast?lat=${lat}&lng=${lng}&days=${days}`,
      )
      return res.data
    },
    enabled: lat !== null && lng !== null,
    staleTime: 5 * 60 * 1000,
  })
