import { useEffect, useRef, forwardRef, useImperativeHandle } from 'react'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import { Map } from 'lucide-react'
import { color } from '../../../design-system/tokens'

export interface MapCanvasHandle {
  getMap: () => mapboxgl.Map | null
}

export interface MapCanvasProps {
  center?: [number, number] // [lng, lat]
  zoom?: number
  style?: string
  height?: string | number
  className?: string
  onMapReady?: (map: mapboxgl.Map) => void
}

const MAPBOX_TOKEN = (import.meta.env['VITE_MAPBOX_TOKEN'] as string | undefined) ?? ''

const MapCanvas = forwardRef<MapCanvasHandle, MapCanvasProps>(
  (
    {
      center = [105.8542, 21.0285],
      zoom = 10,
      style = 'mapbox://styles/mapbox/satellite-streets-v12',
      height = '100%',
      className,
      onMapReady,
    },
    ref,
  ) => {
    const containerRef = useRef<HTMLDivElement>(null)
    const mapRef = useRef<mapboxgl.Map | null>(null)

    useImperativeHandle(ref, () => ({
      getMap: () => mapRef.current,
    }))

    useEffect(() => {
      if (!containerRef.current || !MAPBOX_TOKEN) return

      mapboxgl.accessToken = MAPBOX_TOKEN

      const map = new mapboxgl.Map({
        container: containerRef.current,
        style,
        center,
        zoom,
      })

      map.addControl(new mapboxgl.NavigationControl(), 'top-right')
      map.addControl(new mapboxgl.ScaleControl({ maxWidth: 120 }), 'bottom-left')

      mapRef.current = map

      map.on('load', () => {
        onMapReady?.(map)
      })

      return () => {
        map.remove()
        mapRef.current = null
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []) // Mount only — center/zoom intentionally not in deps to avoid re-init

    if (!MAPBOX_TOKEN) {
      return (
        <div
          className={className}
          style={{
            height,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: color.background.elevated,
            border: `1px solid ${color.border.default}`,
            borderRadius: '8px',
            flexDirection: 'column',
            gap: '8px',
          }}
        >
          <Map size={28} color={color.text.tertiary} aria-hidden="true" />
          <p
            style={{
              color: color.text.secondary,
              fontSize: '14px',
              textAlign: 'center',
              margin: 0,
            }}
          >
            Cần cấu hình VITE_MAPBOX_TOKEN để sử dụng bản đồ
          </p>
          <p
            style={{
              color: color.text.tertiary,
              fontSize: '12px',
              textAlign: 'center',
              margin: 0,
            }}
          >
            Thêm VITE_MAPBOX_TOKEN vào file .env
          </p>
        </div>
      )
    }

    return (
      <div
        ref={containerRef}
        className={className}
        style={{ height, width: '100%' }}
      />
    )
  },
)

MapCanvas.displayName = 'MapCanvas'

export default MapCanvas
