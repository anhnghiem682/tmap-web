/**
 * WeatherMapSection — Bản đồ thời tiết thực tế dùng Mapbox GL JS.
 * Hiển thị 5 weather station markers. Click marker → onStationSelect callback.
 */

import { useCallback, useEffect, useRef, useState } from 'react'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import { MaterialIcon } from '../../../shared/components/MaterialIcon'
import type { WeatherStation } from '../constants'
import { WEATHER_STATIONS } from '../constants'

const MAPBOX_TOKEN = (import.meta.env['VITE_MAPBOX_TOKEN'] as string | undefined) ?? ''

// Center: Tân Cương, Thái Nguyên
const MAP_CENTER: [number, number] = [105.3, 21.8]
const MAP_ZOOM = 7

export type { WeatherStation }
export { WEATHER_STATIONS }

interface WeatherMapSectionProps {
  /** Danh sách stations động từ API (fallback về WEATHER_STATIONS nếu không truyền) */
  stations?: WeatherStation[]
  /** Station đang được chọn (null = default — dùng orgId) */
  selectedStation: WeatherStation | null
  /** Nhiệt độ cho từng station (key = station.id) để hiển thị trên marker */
  stationTemps?: Record<string, number>
  onStationSelect: (station: WeatherStation | null) => void
  /** Thời gian cập nhật gần nhất */
  lastUpdated?: string
}

export default function WeatherMapSection({
  stations,
  selectedStation,
  stationTemps = {},
  onStationSelect,
  lastUpdated,
}: WeatherMapSectionProps) {
  // Fallback về WEATHER_STATIONS nếu prop rỗng
  const effectiveStations = (stations && stations.length > 0) ? stations : WEATHER_STATIONS
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<mapboxgl.Map | null>(null)
  const markersRef = useRef<mapboxgl.Marker[]>([])
  const [mapReady, setMapReady] = useState(false)

  // Build marker HTML element
  const buildMarkerEl = useCallback(
    (station: WeatherStation, isSelected: boolean): HTMLElement => {
      const el = document.createElement('div')
      el.style.cursor = 'pointer'

      const temp = stationTemps[station.id]
      const tempStr = temp !== undefined ? `${Math.round(temp)}°C` : '—'

      el.innerHTML = `
        <div style="
          background: white;
          border: 2px solid ${isSelected ? '#0f5238' : '#e0e9f2'};
          border-radius: 12px;
          padding: 6px 10px;
          box-shadow: ${isSelected ? '0 4px 16px rgba(15,82,56,0.3)' : '0 2px 8px rgba(0,0,0,0.15)'};
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 2px;
          min-width: 72px;
          transform: ${isSelected ? 'scale(1.1)' : 'scale(1)'};
          transition: all 0.2s;
          position: relative;
        ">
          ${isSelected ? '<div style="position:absolute;top:-2px;right:-2px;width:8px;height:8px;background:#0f5238;border-radius:50%;border:2px solid white;"></div>' : ''}
          <span class="material-symbols-outlined" style="
            font-size: 20px;
            color: ${isSelected ? '#0f5238' : '#707973'};
            font-variation-settings: 'FILL' 1, 'wght' 400;
          ">location_on</span>
          <span style="font-size:11px;font-weight:700;color:${isSelected ? '#0f5238' : '#141d23'};white-space:nowrap;">${station.name}</span>
          <span style="font-size:13px;font-weight:800;color:${isSelected ? '#0f5238' : '#404943'};">${tempStr}</span>
        </div>
        <div style="width:2px;height:8px;background:${isSelected ? '#0f5238' : '#e0e9f2'};margin:0 auto;"></div>
        <div style="width:6px;height:6px;background:${isSelected ? '#0f5238' : '#e0e9f2'};border-radius:50%;margin:0 auto;border:1px solid white;box-shadow:0 1px 3px rgba(0,0,0,0.2);"></div>
      `
      return el
    },
    [stationTemps],
  )

  // Init map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current || !MAPBOX_TOKEN) return

    mapboxgl.accessToken = MAPBOX_TOKEN
    const map = new mapboxgl.Map({
      container: containerRef.current,
      style: 'mapbox://styles/mapbox/satellite-streets-v12',
      center: MAP_CENTER,
      zoom: MAP_ZOOM,
    })

    map.on('load', () => {
      mapRef.current = map
      setMapReady(true)
    })

    return () => {
      markersRef.current.forEach(m => m.remove())
      markersRef.current = []
      map.remove()
      mapRef.current = null
    }
  }, [])

  // Add/update markers khi map ready hoặc selection/temps thay đổi
  useEffect(() => {
    if (!mapReady || !mapRef.current) return
    const map = mapRef.current

    // Remove existing markers
    markersRef.current.forEach(m => m.remove())
    markersRef.current = []

    // Add fresh markers
    effectiveStations.forEach(station => {
      const isSelected = selectedStation?.id === station.id
      const el = buildMarkerEl(station, isSelected)

      el.addEventListener('click', () => {
        if (isSelected) {
          onStationSelect(null) // deselect
        } else {
          onStationSelect(station)
          map.flyTo({ center: [station.lng, station.lat], zoom: 10, duration: 800 })
        }
      })

      const marker = new mapboxgl.Marker({ element: el, anchor: 'bottom' })
        .setLngLat([station.lng, station.lat])
        .addTo(map)

      markersRef.current.push(marker)
    })
  }, [mapReady, selectedStation, buildMarkerEl, onStationSelect, effectiveStations])

  if (!MAPBOX_TOKEN) {
    return (
      <div className="bg-white rounded-xl border border-[#e0e9f2] overflow-hidden shadow-sm">
        <div className="h-[460px] flex flex-col items-center justify-center gap-3 bg-gray-50">
          <MaterialIcon name="map" size={48} className="text-gray-300" />
          <p className="text-sm text-gray-500">Cần cấu hình VITE_MAPBOX_TOKEN để hiển thị bản đồ</p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl border border-[#e0e9f2] overflow-hidden shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-[#e0e9f2]">
        <div>
          <h3 className="text-base font-bold text-[#0f5238] uppercase tracking-tight">
            BẢN ĐỒ THỜI TIẾT – VÙNG NGUYÊN LIỆU
          </h3>
          {lastUpdated && (
            <p className="text-xs text-[#707973] mt-0.5">
              Cập nhật lúc: {lastUpdated}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          {selectedStation && (
            <button
              onClick={() => onStationSelect(null)}
              className="text-xs text-[#0f5238] font-medium px-3 py-1.5 bg-[#b1f0ce]/30 rounded-lg hover:bg-[#b1f0ce]/50 transition-colors flex items-center gap-1"
            >
              <MaterialIcon name="close" size={14} className="text-[#0f5238]" />
              Xem toàn bộ
            </button>
          )}
          {selectedStation && (
            <span className="text-xs bg-[#0f5238] text-white px-2.5 py-1 rounded-full font-medium">
              {selectedStation.name}
            </span>
          )}
        </div>
      </div>

      {/* Map */}
      <div className="relative h-[460px]">
        <div ref={containerRef} className="w-full h-full" />

        {/* Instruction hint */}
        {!selectedStation && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 bg-black/60 backdrop-blur-sm text-white text-xs px-3 py-1.5 rounded-full pointer-events-none flex items-center gap-1.5">
            <MaterialIcon name="touch_app" size={14} className="text-white" />
            Click vào trạm để xem thời tiết chi tiết
          </div>
        )}
      </div>
    </div>
  )
}
