import { useState, useRef, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useAuthStore } from '../../shared/stores/authStore';
import { Skeleton } from '../../shared/components/Skeleton';
import EmptyState from '../../shared/components/EmptyState';
import { MaterialIcon } from '../../shared/components/MaterialIcon';
import { useWeatherCurrent, useWeatherForecast, useWeatherRiskZones, useWeatherByLocation, useWeatherForecastByLocation, useWeatherStations } from '../../features/weather/api/useWeather';
import WeatherMapSection from '../../features/weather/components/WeatherMapSection';
import type { WeatherStation } from '../../features/weather/constants';
import { WEATHER_STATIONS, toWeatherStation } from '../../features/weather/constants';

const RISK_LEVEL_LABELS: Record<string, string> = {
  HIGH: 'Cao',
  MEDIUM: 'Trung bình',
  LOW: 'Thấp',
};

type BadgeStatus = 'critical' | 'warning' | 'normal'

function spraySuitabilityStatus(current: { rainfall24h: number; windSpeed: number } | undefined): BadgeStatus {
  if (!current) return 'offline' as BadgeStatus
  if (current.rainfall24h > 10 || current.windSpeed > 20) return 'critical'
  if (current.rainfall24h > 5 || current.windSpeed > 15) return 'warning'
  return 'normal'
}

function spraySuitabilityLabel(status: BadgeStatus): string {
  if (status === 'critical') return 'Không phù hợp phun thuốc'
  if (status === 'warning') return 'Thận trọng'
  return 'Phù hợp phun thuốc'
}

// W2: map condition string → Material icon name (supports both Vietnamese and English)
function conditionToIcon(condition: string): string {
  const c = (condition ?? '').toLowerCase()
  if (c.includes('mưa') || c.includes('rain')) return 'rainy'
  if (c.includes('bão') || c.includes('thunder') || c.includes('storm')) return 'thunderstorm'
  if (c.includes('nắng nóng')) return 'wb_sunny'
  if (c.includes('nhiều mây') || (c.includes('cloud') && !c.includes('partly'))) return 'cloudy'
  if (c.includes('ít mây') || c.includes('partly')) return 'partly_cloudy_day'
  if (c.includes('sương') || c.includes('fog') || c.includes('mist')) return 'foggy'
  if (c.includes('nắng') || c.includes('sunny') || c.includes('tốt cho')) return 'wb_sunny'
  return 'partly_cloudy_day'
}

// W2: map condition string → icon color class
function conditionToIconColor(condition: string): string {
  const c = (condition ?? '').toLowerCase()
  if (c.includes('mưa') || c.includes('rain') || c.includes('bão') || c.includes('thunder')) return 'text-[#00677d]'
  if (c.includes('nắng nóng')) return 'text-amber-500'
  if (c.includes('nhiều mây') || c.includes('cloud')) return 'text-[#707973]'
  if (c.includes('nắng') || c.includes('sunny') || c.includes('tốt cho')) return 'text-amber-400'
  return 'text-[#0f5238]'
}

// W5: map condition string → Vietnamese description (pass-through if already Vietnamese)
function conditionToVietnamese(condition: string): string {
  const c = (condition ?? '').toLowerCase()
  // Nếu đã là tiếng Việt (từ BE) — pass-through
  if (c.includes('mưa') || c.includes('nắng') || c.includes('nhiều mây') ||
      c.includes('tốt cho') || c.includes('sương') || c.includes('bão')) return condition
  // Convert từ English (MSW fixture)
  if (c.includes('thunder') || c.includes('storm')) return 'Giông bão'
  if (c.includes('rain')) return 'Có mưa'
  if (c.includes('fog') || c.includes('mist')) return 'Sương mù'
  if (c.includes('partly')) return 'Ít mây'
  if (c.includes('cloud')) return 'Nhiều mây'
  if (c.includes('sunny') || c.includes('sun')) return 'Trời nắng'
  return condition
}

// Derive weather condition text from sensor data
function deriveCondition(humidity: number, rainfall: number, temp: number): string {
  if (rainfall > 10) return 'Mưa rào'
  if (rainfall > 3) return 'Có mưa nhỏ'
  if (temp > 35) return 'Nắng nóng'
  if (humidity > 85) return 'Nhiều mây'
  if (humidity > 70) return 'Ít mây'
  return 'Trời nắng'
}

// W10: derive harvest suitability from temp + humidity
function harvestSuitability(temp: number, humidity: number): number {
  if (temp >= 15 && temp <= 30 && humidity >= 60 && humidity <= 85) return 85
  if (temp >= 10 && temp <= 35) return 55
  return 25
}

// W10: derive fertilizer suitability from rainfall
function fertilizerSuitability(rainfall24h: number): number {
  if (rainfall24h > 10) return 15
  if (rainfall24h > 5) return 40
  return 75
}

export default function WeatherDashboardPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user, hasPermission } = useAuthStore();
  const orgId = user?.orgId;
  const [forecastDays, setForecastDays] = useState<7 | 14>(7);

  const [selectedStation, setSelectedStation] = useState<WeatherStation | null>(null);

  // Đọc ?orgId= từ URL để auto-select station khi navigate từ Dashboard
  const [searchParams] = useSearchParams()
  const urlOrgId = searchParams.get('orgId')

  // Fetch stations động từ API (Nông trường thực từ org tree)
  const { data: apiStations } = useWeatherStations()

  // Convert API stations → WeatherStation[], fallback về WEATHER_STATIONS nếu API chưa trả
  const dynamicStations: WeatherStation[] = (apiStations && apiStations.length > 0)
    ? apiStations.map(toWeatherStation)
    : WEATHER_STATIONS

  // Auto-select station từ URL param ?orgId= (khi navigate từ Dashboard)
  const urlStationHandledRef = useRef(false)
  useEffect(() => {
    if (!urlOrgId || !dynamicStations.length || urlStationHandledRef.current) return
    const station = dynamicStations.find(s => s.id === `org-${urlOrgId}`)
    if (station) {
      setSelectedStation(station)
      urlStationHandledRef.current = true
    }
  }, [urlOrgId, dynamicStations])

  // dùng location-based hook khi có station, fallback về orgId
  const { data: currentByOrg, isLoading: loadingByOrg } = useWeatherCurrent(orgId ?? 0);
  const { data: currentByLocation, isLoading: loadingByLocation } = useWeatherByLocation(
    selectedStation?.lat ?? null,
    selectedStation?.lng ?? null,
  );
  const current = selectedStation ? currentByLocation : currentByOrg;
  const currentLoading = selectedStation ? loadingByLocation : loadingByOrg;

  // Dual forecast: theo orgId (mặc định) hoặc theo tọa độ station (khi chọn)
  const { data: forecastByOrg } = useWeatherForecast(orgId ?? 0, forecastDays);
  const { data: forecastByLocation } = useWeatherForecastByLocation(
    selectedStation?.lat ?? null,
    selectedStation?.lng ?? null,
    forecastDays,
  );
  const forecast = selectedStation ? forecastByLocation : forecastByOrg;

  const { data: riskZones } = useWeatherRiskZones(orgId ?? 0);

  // Fetch weather thật cho 5 trạm song song (Vi khí hậu theo vùng)
  // Dùng dynamicStations — fallback về WEATHER_STATIONS nếu API chưa trả
  // Rules of Hooks: không gọi hook trong loop → giữ 5 hook calls cố định
  const sq0 = useWeatherByLocation(dynamicStations[0]?.lat ?? null, dynamicStations[0]?.lng ?? null)
  const sq1 = useWeatherByLocation(dynamicStations[1]?.lat ?? null, dynamicStations[1]?.lng ?? null)
  const sq2 = useWeatherByLocation(dynamicStations[2]?.lat ?? null, dynamicStations[2]?.lng ?? null)
  const sq3 = useWeatherByLocation(dynamicStations[3]?.lat ?? null, dynamicStations[3]?.lng ?? null)
  const sq4 = useWeatherByLocation(dynamicStations[4]?.lat ?? null, dynamicStations[4]?.lng ?? null)
  const stationWeatherQueries = [sq0, sq1, sq2, sq3, sq4]

  if (!hasPermission('WEATHER_READ') && !hasPermission('ADMIN_ACCESS')) {
    return (
      <div className="p-6">
        <p className="text-red-600 text-sm">{t('error.unauthorized')}</p>
      </div>
    );
  }

  if (!orgId) {
    return (
      <div className="p-6 bg-gray-50 min-h-full">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} width="100%" height={112} borderRadius={12} />
          ))}
        </div>
      </div>
    );
  }

  // Build stationWeatherMap từ dữ liệu thật của các trạm động
  const stationWeatherMap: Record<string, { temp: number; humidity: number; rainfall: number; condition: string }> = {}
  dynamicStations.forEach((s, i) => {
    const w = stationWeatherQueries[i]?.data
    if (w) {
      const temp = Number(w.temperature ?? 0)
      const humidity = Number(w.humidity ?? 0)
      const rainfall = Number(w.rainfall24h ?? 0)
      stationWeatherMap[s.id] = {
        temp,
        humidity,
        rainfall,
        condition: deriveCondition(humidity, rainfall, temp),
      }
    }
  })

  const sprayStatus = spraySuitabilityStatus(current)
  const sprayLabel = spraySuitabilityLabel(sprayStatus)

  // W10: compute farming indices
  const harvestVal = current ? harvestSuitability(current.temperature, current.humidity) : 0
  const fertVal = current ? fertilizerSuitability(current.rainfall24h) : 0

  const harvestBadge = harvestVal >= 70 ? 'TỐT' : harvestVal >= 40 ? 'ĐỦ' : 'KÉM'
  const fertBadge = fertVal < 30 ? 'TRÁNH' : fertVal < 60 ? 'THẬN TRỌNG' : 'TỐT'

  // stationTemps: nhiệt độ thật cho từng trạm để hiển thị trên marker
  const stationTemps: Record<string, number> = {}
  dynamicStations.forEach((s) => {
    const w = stationWeatherMap[s.id]
    if (w) stationTemps[s.id] = Math.round(w.temp)
  })
  // Fallback: nếu chưa load, dùng offset từ current
  if (Object.keys(stationTemps).length === 0 && current?.temperature) {
    const base = Number(current.temperature)
    const offsets = [-1, -4, -8, 2, 1]
    dynamicStations.forEach((s, i) => {
      stationTemps[s.id] = Math.round(base + (offsets[i] ?? 0))
    })
  }

  return (
    <div className="min-h-full bg-[#f6faff]">
      {/* Header */}
      <div className="bg-white border-b border-[#e0e9f2] px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-[#141d23]">{t('weather.dashboard.title')}</h1>
            {current && (
              <p className="text-xs text-[#707973] mt-0.5">
                Cập nhật: {new Date(current.recordedAt).toLocaleString('vi-VN')}
                {current.stationCode ? ` — Trạm: ${current.stationCode}` : ''}
              </p>
            )}
          </div>
          {/* W6: Tab active style fix */}
          <div className="flex items-center gap-1 bg-[#e6eff8] rounded-full p-0.5">
            {([7, 14] as const).map(days => (
              <button
                key={days}
                onClick={() => setForecastDays(days)}
                className={`px-3 py-1.5 text-sm rounded-full transition-all ${
                  forecastDays === days
                    ? 'bg-[#0f5238] text-white font-semibold shadow-sm'
                    : 'text-[#707973] hover:text-[#404943]'
                }`}
              >
                {days} Ngày
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Main 3-col grid */}
        <div className="grid grid-cols-12 gap-5 items-start">

          {/* LEFT: Current weather + alerts + farming indices (3 cols) */}
          <div className="col-span-12 lg:col-span-3 flex flex-col gap-4">
            {/* W13: Current weather card with decorative bg icon */}
            <div className="relative overflow-hidden bg-white rounded-xl border border-[#e0e9f2] p-5 shadow-sm">
              {/* W13: decorative background icon */}
              <div className="absolute -right-4 -top-4 opacity-[0.05] pointer-events-none">
                <MaterialIcon name="cloudy" size={120} className="text-[#0f5238]" />
              </div>

              <div className="flex items-center gap-2 mb-4">
                <MaterialIcon name="location_on" size={16} className="text-[#0f5238]" />
                <span className="text-xs font-semibold text-[#404943] uppercase tracking-wide">
                  {selectedStation
                    ? `${selectedStation.name.toUpperCase()}, ${selectedStation.region.toUpperCase()}`
                    : 'THÁI NGUYÊN, VIỆT NAM'}
                </span>
              </div>
              {currentLoading ? (
                <div className="space-y-2">
                  <Skeleton height={52} width="70%" />
                  <Skeleton height={16} width="50%" />
                </div>
              ) : current ? (
                <>
                  <div className="flex items-end gap-2 mb-1">
                    {/* W4: temperature color fix */}
                    <span className="text-[52px] font-bold text-[#0f5238] leading-none">{current.temperature.toFixed(0)}°</span>
                    <span className="text-lg font-medium text-[#707973] mb-1">C</span>
                  </div>
                  {/* W5: weather condition text */}
                  {forecast?.[0]?.condition && (
                    <p className="text-sm font-medium text-[#404943] mb-1">
                      {conditionToVietnamese(forecast[0].condition)}
                    </p>
                  )}
                  <p className="text-sm text-[#707973] mb-4">Cảm giác như {(current.temperature + 2).toFixed(0)}°C</p>
                  <div className="grid grid-cols-2 gap-3 pt-4 border-t border-[#e0e9f2]">
                    <div>
                      <p className="text-xs text-[#707973]">Độ ẩm</p>
                      <p className="text-sm font-bold text-[#141d23]">{current.humidity.toFixed(0)}%</p>
                    </div>
                    <div>
                      <p className="text-xs text-[#707973]">Sức gió</p>
                      <p className="text-sm font-bold text-[#141d23]">{current.windSpeed.toFixed(1)} km/h</p>
                    </div>
                    <div>
                      <p className="text-xs text-[#707973]">Lượng mưa</p>
                      <p className="text-sm font-bold text-[#141d23]">{current.rainfall24h.toFixed(1)} mm</p>
                    </div>
                    <div>
                      <p className="text-xs text-[#707973]">Phun thuốc</p>
                      <p className={`text-xs font-bold ${sprayStatus === 'critical' ? 'text-[#ba1a1a]' : sprayStatus === 'warning' ? 'text-[#5f4200]' : 'text-[#0f5238]'}`}>
                        {sprayLabel}
                      </p>
                    </div>
                  </div>
                </>
              ) : (
                <p className="text-sm text-[#707973]">Không có dữ liệu</p>
              )}
            </div>

            {/* W9: Quick alerts — đổi title */}
            {riskZones && riskZones.length > 0 && (
              <div className="bg-[#ffdad6]/30 rounded-xl border border-[#ba1a1a]/20 p-4">
                <div className="flex items-center gap-2 mb-3">
                  <MaterialIcon name="warning" size={16} className="text-[#ba1a1a]" />
                  <h3 className="text-xs font-bold text-[#ba1a1a] uppercase tracking-wide">Cảnh báo nhanh</h3>
                </div>
                <div className="space-y-2">
                  {riskZones.slice(0, 3).map(zone => (
                    <div key={zone.plotId} className="bg-white/80 p-2.5 rounded-lg">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-semibold text-[#141d23]">{zone.plotCode}</span>
                        <span className={`text-xs font-bold px-1.5 py-0.5 rounded-full ${
                          zone.riskLevel === 'HIGH' ? 'bg-[#ba1a1a] text-white' : 'bg-[#ffba27] text-[#5f4200]'
                        }`}>{RISK_LEVEL_LABELS[zone.riskLevel] ?? zone.riskLevel}</span>
                      </div>
                      <p className="text-xs text-[#707973]">{zone.riskReason}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* W10: Farming indices — đổi nội dung */}
            <div className="bg-white rounded-xl border border-[#e0e9f2] p-4 shadow-sm">
              <h3 className="text-xs font-bold text-[#707973] uppercase tracking-wide mb-4">Chỉ số canh tác</h3>
              <div className="space-y-4">
                {/* Thu hái */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-[#b1f0ce]/30 flex items-center justify-center">
                        <MaterialIcon name="content_cut" size={16} className="text-[#0f5238]" />
                      </div>
                      <span className="text-xs font-medium text-[#404943]">Thu hái</span>
                    </div>
                    <span className={`text-xs font-bold px-1.5 py-0.5 rounded-full ${
                      harvestBadge === 'TỐT' ? 'bg-[#0f5238]/10 text-[#0f5238]' :
                      harvestBadge === 'KÉM' ? 'bg-[#ba1a1a]/10 text-[#ba1a1a]' :
                      'bg-[#ffba27]/20 text-[#5f4200]'
                    }`}>{harvestBadge}</span>
                  </div>
                  <div className="w-full bg-[#e0e9f2] h-1.5 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#0f5238] rounded-full transition-all"
                      style={{ width: `${harvestVal}%` }}
                    />
                  </div>
                </div>
                {/* Bón phân */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-[#ffdad6]/30 flex items-center justify-center">
                        <MaterialIcon name="water_drop" size={16} className="text-[#ba1a1a]" />
                      </div>
                      <span className="text-xs font-medium text-[#404943]">Bón phân</span>
                    </div>
                    <span className={`text-xs font-bold px-1.5 py-0.5 rounded-full ${
                      fertBadge === 'TỐT' ? 'bg-[#0f5238]/10 text-[#0f5238]' :
                      fertBadge === 'TRÁNH' ? 'bg-[#ba1a1a]/10 text-[#ba1a1a]' :
                      'bg-[#ffba27]/20 text-[#5f4200]'
                    }`}>{fertBadge}</span>
                  </div>
                  <div className="w-full bg-[#e0e9f2] h-1.5 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#ba1a1a] rounded-full transition-all"
                      style={{ width: `${fertVal}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* MIDDLE: Forecast row + Chart (6 cols) */}
          <div className="col-span-12 lg:col-span-6 flex flex-col gap-4">
            {/* W2: 7/14-day forecast row with condition-based icons + rainfall */}
            <div className="bg-white rounded-xl border border-[#e0e9f2] p-4 shadow-sm">
              <h3 className="text-sm font-bold text-[#141d23] mb-4">Dự báo {forecastDays} ngày tới</h3>
              {forecast && forecast.length > 0 ? (
                <div className="flex items-center justify-between gap-2 overflow-x-auto">
                  {forecast.slice(0, forecastDays).map((day, i) => {
                    const iconName = conditionToIcon(day.condition)
                    const iconColor = conditionToIconColor(day.condition)
                    const isToday = i === 0
                    return (
                      <div
                        key={i}
                        className={`flex flex-col items-center gap-1.5 min-w-[60px] border rounded-xl p-3 hover:bg-[#e0e9f2]/30 transition-all cursor-pointer ${
                          isToday
                            ? 'border-[#0f5238] bg-[#b1f0ce]/10 ring-1 ring-[#0f5238]/20'
                            : 'border-[#e0e9f2]'
                        }`}
                      >
                        <span className="text-xs text-[#707973] font-medium">
                          {isToday ? 'Hôm nay' : day.date ? new Date(day.date).toLocaleDateString('vi-VN', { weekday: 'short' }) : `T${i + 2}`}
                        </span>
                        <MaterialIcon name={iconName} size={24} className={iconColor} />
                        <span className="text-sm font-bold text-[#141d23]">{day.tempMax?.toFixed(0) ?? '--'}°</span>
                        <span className="text-xs text-[#707973]">{day.tempMin?.toFixed(0) ?? '--'}°</span>
                        <div className="flex items-center gap-0.5">
                          <MaterialIcon name="water_drop" size={10} className="text-[#00677d]" />
                          <span className="text-[10px] text-[#707973]">{day.rainfall?.toFixed(0) ?? '0'}mm</span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <p className="text-sm text-[#707973] text-center py-4">Không có dữ liệu dự báo</p>
              )}
            </div>

            {/* Chart */}
            <div className="bg-white rounded-xl border border-[#e0e9f2] p-4 shadow-sm flex-1">
              <h3 className="text-sm font-bold text-[#141d23] mb-4">Biểu đồ tổng hợp (Nhiệt độ / Độ ẩm / Mưa)</h3>
              {(() => {
                const visibleForecast = forecast?.slice(0, forecastDays) ?? [];
                return visibleForecast.length > 0 ? (
                  <ResponsiveContainer width="100%" height={220}>
                    <LineChart data={visibleForecast} margin={{ top: 5, right: 16, left: 0, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e0e9f2" />
                      <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#707973' }} />
                      <YAxis tick={{ fontSize: 10, fill: '#707973' }} />
                      <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e0e9f2', fontSize: '12px' }} />
                      <Legend wrapperStyle={{ fontSize: '11px' }} />
                      <Line type="monotone" dataKey="tempMax" name={t('weather.tempMax')} stroke="#ba1a1a" strokeWidth={2} dot={false} />
                      <Line type="monotone" dataKey="tempMin" name={t('weather.tempMin')} stroke="#00677d" strokeWidth={2} dot={false} />
                      <Line type="monotone" dataKey="rainfall" name={t('weather.rainfall')} stroke="#0f5238" strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <EmptyState icon={<span className="text-4xl">☁️</span>} title={t('common.noData')} description="Dữ liệu dự báo thời tiết sẽ hiển thị tại đây" />
                );
              })()}
            </div>
          </div>

          {/* RIGHT: Regional micro-climate (3 cols) */}
          <div className="col-span-12 lg:col-span-3">
            {/* W7: Vi khí hậu theo vùng với green header */}
            <div className="bg-white rounded-xl border border-[#e0e9f2] overflow-hidden shadow-sm">
              <div className="bg-[#0f5238] text-white px-4 py-3 rounded-t-xl flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wide">Vi khí hậu theo vùng</h3>
                <MaterialIcon name="analytics" size={18} className="text-white" />
              </div>
              <div className="p-4">
                {/* Vi khí hậu theo vùng — render từ dynamicStations với data thật */}
                <div className="space-y-0">
                  {dynamicStations.map((station) => {
                    const w = stationWeatherMap[station.id]
                    const isSelected = selectedStation?.id === station.id
                    return (
                      <div
                        key={station.id}
                        className={`flex items-center justify-between py-2.5 px-1 border-b border-[#f0f4f8] last:border-0 cursor-pointer transition-colors rounded-lg ${
                          isSelected ? 'bg-[#b1f0ce]/20' : 'hover:bg-[#f6faff]'
                        }`}
                        onClick={() => setSelectedStation(isSelected ? null : station)}
                      >
                        <div>
                          <p className={`text-sm font-medium ${isSelected ? 'text-[#0f5238] font-semibold' : 'text-[#141d23]'}`}>
                            {station.name}
                          </p>
                          <p className="text-xs text-[#707973]">
                            {w ? w.condition : '—'}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="text-right">
                            <p className={`text-sm font-bold ${isSelected ? 'text-[#0f5238]' : 'text-[#141d23]'}`}>
                              {w ? `${Math.round(w.temp)}°C` : '—'}
                            </p>
                            <p className="text-[10px] text-[#00677d] font-medium">
                              {w
                                ? w.rainfall > 0
                                  ? `R: ${w.rainfall.toFixed(1)}mm`
                                  : `H: ${Math.round(w.humidity)}%`
                                : '—'}
                            </p>
                          </div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              void navigate('/map')
                            }}
                            className="p-1 rounded hover:bg-[#e6eff8] transition-colors flex-shrink-0"
                            title="Xem trên bản đồ"
                          >
                            <MaterialIcon name="open_in_new" size={12} className="text-[#00677d]" />
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* W8: Khuyến nghị canh tác */}
            <div className="bg-[#b1f0ce]/10 border border-[#0f5238]/20 rounded-xl p-4 mt-4">
              <h3 className="text-xs font-bold text-[#0f5238] uppercase tracking-wide mb-3 flex items-center gap-2">
                <MaterialIcon name="psychology" size={14} className="text-[#0f5238]" />
                Khuyến nghị canh tác
              </h3>
              <ul className="space-y-2">
                {[
                  { icon: 'check_circle', color: 'text-[#0f5238]', text: 'Duy trì thu hái chè tôm buổi sáng trước 10h, nhiệt độ thấp có lợi cho chất lượng.' },
                  { icon: 'cancel', color: 'text-[#ba1a1a]', text: 'Không phun thuốc BVTV — dự báo có mưa chiều tối, tránh rửa trôi.' },
                  { icon: 'info', color: 'text-[#00677d]', text: 'Kiểm tra thoát nước tại các lô có độ dốc cao để phòng xói mòn.' },
                ].map((rec, i) => (
                  <li key={i} className="text-xs text-[#404943] flex items-start gap-2">
                    <MaterialIcon name={rec.icon} size={14} className={`${rec.color} mt-0.5 flex-shrink-0`} />
                    {rec.text}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Weather Map */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#707973]">Bản đồ thời tiết theo trạm quan trắc</span>
            <button
              onClick={() => {
                if (selectedStation) {
                  void navigate(`/map?zone=${selectedStation.id.replace('org-', '')}`)
                } else {
                  void navigate('/map')
                }
              }}
              className="text-xs text-[#0f5238] font-medium hover:underline flex items-center gap-1"
            >
              <MaterialIcon name="map" size={14} className="text-[#0f5238]" />
              Xem lô chè vùng này
            </button>
          </div>
          <WeatherMapSection
            stations={dynamicStations}
            selectedStation={selectedStation}
            stationTemps={stationTemps}
            onStationSelect={setSelectedStation}
            lastUpdated={current ? new Date(current.recordedAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + ' | Ngày ' + new Date(current.recordedAt).toLocaleDateString('vi-VN') : undefined}
          />
        </div>
      </div>
    </div>
  );
}
