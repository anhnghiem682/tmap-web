import { useEffect } from 'react'
import type { Map, MapMouseEvent, GeoJSONFeature, ExpressionSpecification } from 'mapbox-gl'
import type { PlotMapItem } from '../../plot/types'
import { getPlotStatusColor } from '../../plot/constants/plotStatusConfig'

const FALLBACK_COLOR = '#BDBDBD'
const CENTROID_SOURCE_ID = 'plots-centroids'
const CENTROID_LAYER_ID = 'plots-centroid-circles'

interface PlotLayerProps {
  map: Map | null
  plots: PlotMapItem[]
  onPlotClick?: (plotId: number) => void
}

export default function PlotLayer({ map, plots, onPlotClick }: PlotLayerProps) {
  useEffect(() => {
    if (!map) return

    const SOURCE_ID = 'plots'
    const FILL_LAYER_ID = 'plots-fill'
    const OUTLINE_LAYER_ID = 'plots-outline'

    // Declare handlers outside addLayers so they can be removed in cleanup
    const handleFillClick = (
      e: MapMouseEvent & { features?: GeoJSONFeature[] },
    ) => {
      const feature = e.features?.[0]
      if (!feature) return
      const plotId = feature.properties?.['id'] as number | undefined
      if (plotId != null) {
        onPlotClick?.(plotId)
      }
    }

    const handleMouseEnter = () => {
      map.getCanvas().style.cursor = 'pointer'
    }

    const handleMouseLeave = () => {
      map.getCanvas().style.cursor = ''
    }

    const addLayers = () => {
      const features = plots
        .map((p) => {
          if (!p.boundary) return null
          try {
            const geometry = JSON.parse(p.boundary) as unknown
            return {
              type: 'Feature' as const,
              properties: {
                id: p.id,
                code: p.code,
                name: p.name,
                status: p.status,
              },
              geometry: geometry as GeoJSON.Geometry,
            }
          } catch {
            return null
          }
        })
        .filter((f): f is NonNullable<typeof f> => f !== null)

      const geojson: GeoJSON.FeatureCollection = {
        type: 'FeatureCollection',
        features,
      }

      // Centroid points (visible at all zoom levels as fixed-pixel circles)
      const centroidFeatures = plots
        .filter((p) => p.centroidLat != null && p.centroidLng != null)
        .map((p) => ({
          type: 'Feature' as const,
          properties: { id: p.id, code: p.code, status: p.status },
          geometry: { type: 'Point' as const, coordinates: [p.centroidLng!, p.centroidLat!] },
        }))

      const centroidGeoJSON: GeoJSON.FeatureCollection = {
        type: 'FeatureCollection',
        features: centroidFeatures,
      }

      // Remove existing source/layers if present
      if (map.getLayer(CENTROID_LAYER_ID)) map.removeLayer(CENTROID_LAYER_ID)
      if (map.getSource(CENTROID_SOURCE_ID)) map.removeSource(CENTROID_SOURCE_ID)
      if (map.getLayer(FILL_LAYER_ID)) map.removeLayer(FILL_LAYER_ID)
      if (map.getLayer(OUTLINE_LAYER_ID)) map.removeLayer(OUTLINE_LAYER_ID)
      if (map.getSource(SOURCE_ID)) map.removeSource(SOURCE_ID)

      const statusColorExpression: ExpressionSpecification = [
        'match',
        ['get', 'status'],
        'ACTIVE', getPlotStatusColor('ACTIVE').fill,
        'ALERT', getPlotStatusColor('ALERT').fill,
        'RENOVATION', getPlotStatusColor('RENOVATION').fill,
        'SUSPENDED', getPlotStatusColor('SUSPENDED').fill,
        'NEEDS_INSPECTION', getPlotStatusColor('NEEDS_INSPECTION').fill,
        FALLBACK_COLOR,
      ]

      // Polygon layer
      map.addSource(SOURCE_ID, { type: 'geojson', data: geojson })
      map.addLayer({
        id: FILL_LAYER_ID,
        type: 'fill',
        source: SOURCE_ID,
        paint: {
          'fill-color': statusColorExpression,
          'fill-opacity': 0.5,
        },
      })
      map.addLayer({
        id: OUTLINE_LAYER_ID,
        type: 'line',
        source: SOURCE_ID,
        paint: {
          'line-color': '#ffffff',
          'line-width': 1.5,
        },
      })

      // Centroid circle layer — cố định kích thước pixel, thấy ở mọi zoom
      map.addSource(CENTROID_SOURCE_ID, { type: 'geojson', data: centroidGeoJSON })
      map.addLayer({
        id: CENTROID_LAYER_ID,
        type: 'circle',
        source: CENTROID_SOURCE_ID,
        paint: {
          'circle-radius': ['interpolate', ['linear'], ['zoom'], 6, 4, 10, 7, 14, 10],
          'circle-color': statusColorExpression,
          'circle-opacity': 0.95,
          'circle-stroke-width': 2,
          'circle-stroke-color': '#ffffff',
        },
      })

      map.on('click', FILL_LAYER_ID, handleFillClick)
      map.on('mouseenter', FILL_LAYER_ID, handleMouseEnter)
      map.on('mouseleave', FILL_LAYER_ID, handleMouseLeave)
    }

    // Gọi thẳng addLayers() — isStyleLoaded() có thể trả false sau khi 'load' đã fire
    addLayers()

    return () => {
      if (!map) return
      // Remove event handlers first — safe even if map is already removed
      try {
        map.off('click', FILL_LAYER_ID, handleFillClick)
        map.off('mouseenter', FILL_LAYER_ID, handleMouseEnter)
        map.off('mouseleave', FILL_LAYER_ID, handleMouseLeave)
        // Cancel 'once' load listener if map style hasn't loaded yet
        map.off('load', addLayers)
      } catch {
        // Map already removed; event listeners are gone — ignore
      }
      // Only remove layers/source if the map still has a style loaded.
      // After map.remove() the internal style is torn down and getLayer/getSource
      // will throw "Cannot read properties of undefined (reading 'getOwnLayer')".
      try {
        if (map.getStyle()) {
          if (map.getLayer(CENTROID_LAYER_ID)) map.removeLayer(CENTROID_LAYER_ID)
          if (map.getSource(CENTROID_SOURCE_ID)) map.removeSource(CENTROID_SOURCE_ID)
          if (map.getLayer(FILL_LAYER_ID)) map.removeLayer(FILL_LAYER_ID)
          if (map.getLayer(OUTLINE_LAYER_ID)) map.removeLayer(OUTLINE_LAYER_ID)
          if (map.getSource(SOURCE_ID)) map.removeSource(SOURCE_ID)
        }
      } catch {
        // Map already removed; nothing to clean up
      }
    }
  }, [map, plots, onPlotClick])

  return null
}
