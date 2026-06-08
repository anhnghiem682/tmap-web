import { useEffect } from 'react'
import type { Map } from 'mapbox-gl'
import type { MapOverviewItem } from '../../dashboard/types'
import { ALERT_SEVERITY_COLORS } from '../../alert/constants/alertConfig'

interface AlertPinLayerProps {
  map: Map | null
  items: MapOverviewItem[]
}

export default function AlertPinLayer({ map, items }: AlertPinLayerProps) {
  useEffect(() => {
    if (!map) return

    const SOURCE_ID = 'alert-pins'
    const LAYER_ID = 'alert-pins-circles'
    const LAYER_PULSE_ID = 'alert-pins-pulse'

    const addLayer = () => {
      // Filter only plots with alerts and valid coordinates
      const features = items
        .filter(
          (item) =>
            item.highestAlertSeverity != null &&
            item.centroidLng != null &&
            item.centroidLat != null,
        )
        .map((item) => ({
          type: 'Feature' as const,
          properties: {
            plotId: item.plotId,
            plotCode: item.plotCode,
            severity: item.highestAlertSeverity,
            color:
              ALERT_SEVERITY_COLORS[item.highestAlertSeverity!] ?? '#757575',
          },
          geometry: {
            type: 'Point' as const,
            coordinates: [item.centroidLng!, item.centroidLat!] as [
              number,
              number,
            ],
          },
        }))

      if (features.length === 0) return

      if (map.getLayer(LAYER_ID)) map.removeLayer(LAYER_ID)
      if (map.getLayer(LAYER_PULSE_ID)) map.removeLayer(LAYER_PULSE_ID)
      if (map.getSource(SOURCE_ID)) map.removeSource(SOURCE_ID)

      map.addSource(SOURCE_ID, {
        type: 'geojson',
        data: { type: 'FeatureCollection', features },
      })

      // Outer pulse circle
      map.addLayer({
        id: LAYER_PULSE_ID,
        type: 'circle',
        source: SOURCE_ID,
        paint: {
          'circle-radius': 14,
          'circle-color': ['get', 'color'],
          'circle-opacity': 0.25,
        },
      })

      // Inner solid circle
      map.addLayer({
        id: LAYER_ID,
        type: 'circle',
        source: SOURCE_ID,
        paint: {
          'circle-radius': 7,
          'circle-color': ['get', 'color'],
          'circle-stroke-width': 2,
          'circle-stroke-color': '#ffffff',
        },
      })
    }

    if (map.isStyleLoaded()) {
      addLayer()
    } else {
      map.once('load', addLayer)
    }

    return () => {
      if (!map) return
      try {
        map.off('load', addLayer)
      } catch {
        // Map already removed; event listeners are gone — ignore
      }
      // Only remove layers/source if the map still has a style loaded.
      // After map.remove() the internal style is torn down and getLayer/getSource
      // will throw "Cannot read properties of undefined (reading 'getOwnLayer')".
      try {
        if (map.getStyle()) {
          if (map.getLayer(LAYER_ID)) map.removeLayer(LAYER_ID)
          if (map.getLayer(LAYER_PULSE_ID)) map.removeLayer(LAYER_PULSE_ID)
          if (map.getSource(SOURCE_ID)) map.removeSource(SOURCE_ID)
        }
      } catch {
        // Map already removed; nothing to clean up
      }
    }
  }, [map, items])

  return null
}
