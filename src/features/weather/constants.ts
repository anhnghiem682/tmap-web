/**
 * Weather feature constants — stations, thresholds
 */

export interface WeatherStation {
  id: string
  name: string
  lat: number
  lng: number
  region: string
}

export const WEATHER_STATIONS: WeatherStation[] = [
  { id: 'tan-cuong', name: 'Tân Cương', lat: 21.654, lng: 105.752, region: 'Thái Nguyên' },
  { id: 'bat-xat',   name: 'Bát Xát',   lat: 22.516, lng: 103.948, region: 'Lào Cai' },
  { id: 'sapa',      name: 'Sa Pa',     lat: 22.337, lng: 103.844, region: 'Lào Cai' },
  { id: 'phu-ho',    name: 'Phú Hộ',   lat: 21.344, lng: 105.196, region: 'Phú Thọ' },
  { id: 'yen-bai',   name: 'Yên Bái',  lat: 21.722, lng: 104.911, region: 'Yên Bái' },
]

/**
 * API format for weather stations from /weather/stations
 * (Nông trường thực từ org tree)
 */
export interface ApiWeatherStation {
  orgId: number
  code: string
  name: string
  parentName: string
  centroidLat: number
  centroidLng: number
}

/**
 * Convert API station format → WeatherStation format dùng trong component
 */
export function toWeatherStation(s: ApiWeatherStation): WeatherStation {
  return {
    id: `org-${s.orgId}`,
    name: s.name,
    lat: s.centroidLat,
    lng: s.centroidLng,
    region: s.parentName,
  }
}
