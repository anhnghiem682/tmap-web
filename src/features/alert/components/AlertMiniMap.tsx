import { useEffect, useRef } from 'react'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import type { AlertSummary } from '../types'
import { ALERT_SEVERITY_COLORS } from '../constants/alertConfig'

const MAPBOX_TOKEN = (import.meta.env['VITE_MAPBOX_TOKEN'] as string | undefined) ?? ''

// Default center: Thái Nguyên / vùng chè Vinatea
const DEFAULT_CENTER: [number, number] = [105.845, 21.594]
const DEFAULT_ZOOM = 10

interface AlertMiniMapProps {
  alerts: AlertSummary[]
}

export function AlertMiniMap({ alerts }: AlertMiniMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<mapboxgl.Map | null>(null)
  const markersRef = useRef<mapboxgl.Marker[]>([])

  // Init map once
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current || !MAPBOX_TOKEN) return

    mapboxgl.accessToken = MAPBOX_TOKEN

    const map = new mapboxgl.Map({
      container: mapContainerRef.current,
      style: 'mapbox://styles/mapbox/light-v11',
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
      interactive: true,
    })

    map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), 'top-right')
    mapRef.current = map

    return () => {
      markersRef.current.forEach((m) => m.remove())
      markersRef.current = []
      map.remove()
      mapRef.current = null
    }
  }, [])

  // Update markers whenever alerts change
  useEffect(() => {
    const map = mapRef.current
    if (!map) return

    // Remove old markers
    markersRef.current.forEach((m) => m.remove())
    markersRef.current = []

    // Add markers for alerts that have coordinates
    // AlertSummary doesn't carry lat/lng in current schema — markers rendered if API ever adds them
    alerts.forEach((alert) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const extra = alert as any
      const lat: number | undefined = extra.lat ?? extra.latitude
      const lng: number | undefined = extra.lng ?? extra.longitude
      if (lat == null || lng == null) return

      const color = ALERT_SEVERITY_COLORS[alert.severity] ?? '#6b7280'

      const el = document.createElement('div')
      el.className = 'alert-mini-marker'
      el.style.cssText = [
        'width:12px',
        'height:12px',
        'border-radius:50%',
        `background:${color}`,
        'border:2px solid white',
        `box-shadow:0 0 0 3px ${color}40`,
        'cursor:pointer',
      ].join(';')

      if (alert.severity === 'CRITICAL') {
        el.style.animation = 'alertPulse 1.5s ease-in-out infinite'
      }

      const popup = new mapboxgl.Popup({ offset: 12, closeButton: false })
        .setHTML(
          `<div style="font-size:12px;line-height:1.4;max-width:180px">
            <strong>${alert.title}</strong>
            ${alert.organizationName ? `<br/><span style="color:#6b7280">${alert.organizationName}</span>` : ''}
          </div>`,
        )

      const marker = new mapboxgl.Marker(el)
        .setLngLat([lng, lat])
        .setPopup(popup)
        .addTo(map)

      markersRef.current.push(marker)
    })
  }, [alerts])

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-100">
        <h3 className="text-sm font-semibold text-gray-700">Vị trí cảnh báo</h3>
        <p className="text-xs text-gray-400 mt-0.5">{alerts.length} cảnh báo đang hiển thị</p>
      </div>

      {/* Map container */}
      {MAPBOX_TOKEN ? (
        <div ref={mapContainerRef} className="h-[400px]" />
      ) : (
        <div className="h-[400px] flex items-center justify-center bg-gray-50">
          <p className="text-xs text-gray-400">Mapbox token chưa được cấu hình</p>
        </div>
      )}

      {/* Severity legend */}
      <div className="px-4 py-2 border-t border-gray-100 flex items-center gap-3 flex-wrap">
        {Object.entries(ALERT_SEVERITY_COLORS).map(([key, clr]) => (
          <span key={key} className="flex items-center gap-1 text-xs text-gray-500">
            <span
              style={{ background: clr }}
              className="w-2.5 h-2.5 rounded-full flex-shrink-0"
            />
            {key === 'CRITICAL' ? 'Nghiêm trọng' : key === 'HIGH' ? 'Cao' : key === 'MEDIUM' ? 'TB' : 'Thấp'}
          </span>
        ))}
      </div>

      {/* Pulse animation for CRITICAL markers */}
      <style>{`
        @keyframes alertPulse {
          0%   { box-shadow: 0 0 0 0 #E5393540; }
          70%  { box-shadow: 0 0 0 8px #E5393500; }
          100% { box-shadow: 0 0 0 0 #E5393500; }
        }
      `}</style>
    </div>
  )
}
