import { useEffect, useRef } from 'react'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import { color, typography, borderRadius } from '../../../design-system/tokens'
import { getPlotStatusColor } from '../../plot/constants/plotStatusConfig'

const MAPBOX_TOKEN = (import.meta.env['VITE_MAPBOX_TOKEN'] as string | undefined) ?? ''

export interface MiniMapProps {
  centroidLat?: number
  centroidLng?: number
  boundary?: string
  plotStatus?: string
}

export default function MiniMap({ centroidLat, centroidLng, boundary, plotStatus }: MiniMapProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!containerRef.current || !MAPBOX_TOKEN) return
    if (centroidLat == null || centroidLng == null) return

    mapboxgl.accessToken = MAPBOX_TOKEN

    const map = new mapboxgl.Map({
      container: containerRef.current,
      style: 'mapbox://styles/mapbox/satellite-streets-v12',
      center: [centroidLng, centroidLat],
      zoom: 15,
      interactive: true,
    })

    map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), 'top-right')

    if (boundary) {
      map.on('load', () => {
        try {
          const geojsonGeometry = JSON.parse(boundary) as GeoJSON.Geometry
          const fillColor = plotStatus ? getPlotStatusColor(plotStatus).fill : getPlotStatusColor('ACTIVE').fill

          map.addSource('plot-boundary', {
            type: 'geojson',
            data: {
              type: 'Feature',
              properties: {},
              geometry: geojsonGeometry,
            },
          })

          map.addLayer({
            id: 'plot-fill',
            type: 'fill',
            source: 'plot-boundary',
            paint: {
              'fill-color': fillColor,
              'fill-opacity': 0.45,
            },
          })

          map.addLayer({
            id: 'plot-outline',
            type: 'line',
            source: 'plot-boundary',
            paint: {
              'line-color': '#ffffff',
              'line-width': 2,
            },
          })
        } catch {
          // Boundary parse failed — map still shows without polygon
        }
      })
    }

    return () => {
      map.remove()
    }
  }, [centroidLat, centroidLng, boundary, plotStatus])

  if (!MAPBOX_TOKEN) {
    return (
      <div
        style={{
          height: '300px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: color.background.elevated,
          borderRadius: borderRadius.lg,
          color: color.text.tertiary,
          fontSize: typography.fontSize.sm,
          flexDirection: 'column',
          gap: '8px',
        }}
      >
        <span style={{ fontSize: '24px' }}>Map</span>
        <p style={{ margin: 0 }}>Can configure VITE_MAPBOX_TOKEN to view map</p>
      </div>
    )
  }

  if (centroidLat == null || centroidLng == null) {
    return (
      <div
        style={{
          height: '300px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: color.background.elevated,
          borderRadius: borderRadius.lg,
          color: color.text.tertiary,
          fontSize: typography.fontSize.sm,
        }}
      >
        No location data
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      data-testid="mini-map-container"
      style={{
        height: '300px',
        width: '100%',
        borderRadius: borderRadius.lg,
        overflow: 'hidden',
      }}
    />
  )
}
