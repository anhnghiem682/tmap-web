/**
 * DashboardHeroMap — Hero map card cho Dashboard IOC
 * Hiển thị polygon lô chè tô màu theo plotStatus, click → navigate /plots/:plotId
 * Hiển thị bounding-box zone polygon theo organizationId, click → ZoneDetailPanel
 * Tái dụng MapCanvas + logic PlotLayer, KHÔNG sửa features/map
 */

import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Map as MapboxMap, MapMouseEvent, GeoJSONFeature, ExpressionSpecification } from 'mapbox-gl'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import { Map as MapIcon } from 'lucide-react'
import { Skeleton } from '../../../shared/components/Skeleton'
import { useMapOverview } from '../api/useMapOverview'
import { color } from '../../../design-system/tokens'
import type { MapOverviewItem } from '../types'
import ZoneDetailPanel, { type ZoneInfo } from './ZoneDetailPanel'

// ─── Constants ────────────────────────────────────────────────

const MAPBOX_TOKEN = (import.meta.env['VITE_MAPBOX_TOKEN'] as string | undefined) ?? ''

// Dashboard map center: Tân Cương, Thái Nguyên — trung tâm vùng chè (lng, lat)
const MAP_CENTER: [number, number] = [105.752, 21.654]
const MAP_ZOOM = 12

// Status → fill color mapping (theo token color.mapPlot)
const STATUS_FILL: Record<string, string> = {
  ACTIVE: color.mapPlot.NORMAL,
  NORMAL: color.mapPlot.NORMAL,
  WATCH: color.mapPlot.WATCH,
  ALERT: color.mapPlot.ALERT,
  CRITICAL: color.mapPlot.CRITICAL,
  OFFLINE: color.mapPlot.OFFLINE,
  NEEDS_INSPECTION: color.mapPlot.WATCH,
  RENOVATION: color.alert.warning,
  SUSPENDED: color.mapPlot.OFFLINE,
}
const FALLBACK_FILL = color.mapPlot.OFFLINE

const LEGEND_ITEMS = [
  { key: 'NORMAL', label: 'Bình thường', color: color.mapPlot.NORMAL },
  { key: 'WATCH', label: 'Theo dõi', color: color.mapPlot.WATCH },
  { key: 'ALERT', label: 'Cảnh báo', color: color.mapPlot.ALERT },
  { key: 'CRITICAL', label: 'Nguy cơ cao', color: color.mapPlot.CRITICAL },
  { key: 'OFFLINE', label: 'Offline', color: color.mapPlot.OFFLINE },
]

// ─── Geographic zone clustering (thay thế org-based grouping) ──

/** 2 vùng địa lý thực tế của demo data */
const GEO_ZONES = [
  { id: 'moc-chau', name: 'Vùng Mộc Châu', centerLat: 20.83, centerLng: 104.67, color: '#0f5238' },
  { id: 'tan-cuong', name: 'Vùng Tân Cương', centerLat: 21.655, centerLng: 105.75, color: '#00677d' },
]

/** Gom plots vào cluster theo khoảng cách địa lý đến tâm GEO_ZONES. */
function clusterByGeo(plots: MapOverviewItem[]): Array<{
  id: string
  name: string
  color: string
  plots: MapOverviewItem[]
}> {
  const clusters = GEO_ZONES.map((z) => ({ ...z, plots: [] as MapOverviewItem[] }))
  plots.forEach((plot) => {
    if (plot.centroidLat == null || plot.centroidLng == null) return
    let minDist = Infinity
    let nearest = 0
    clusters.forEach((c, i) => {
      const d = Math.hypot(
        (plot.centroidLat as number) - c.centerLat,
        (plot.centroidLng as number) - c.centerLng,
      )
      if (d < minDist) {
        minDist = d
        nearest = i
      }
    })
    clusters[nearest].plots.push(plot)
  })
  return clusters.filter((c) => c.plots.length > 0)
}

/** Tính bounding-box polygon từ centroid của các plot trong một cluster, với padding (degree). */
function computeZoneBbox(
  plots: MapOverviewItem[],
  pad = 0.003,
): GeoJSON.Feature<GeoJSON.Polygon> | null {
  const valid = plots.filter((p) => p.centroidLat != null && p.centroidLng != null)
  if (valid.length === 0) return null
  const lats = valid.map((p) => p.centroidLat as number)
  const lngs = valid.map((p) => p.centroidLng as number)
  const minLat = Math.min(...lats) - pad
  const maxLat = Math.max(...lats) + pad
  const minLng = Math.min(...lngs) - pad
  const maxLng = Math.max(...lngs) + pad
  return {
    type: 'Feature',
    properties: {},
    geometry: {
      type: 'Polygon',
      coordinates: [
        [
          [minLng, minLat],
          [maxLng, minLat],
          [maxLng, maxLat],
          [minLng, maxLat],
          [minLng, minLat],
        ],
      ],
    },
  }
}

// ─── Map init helper (bên ngoài component để không re-create) ──

function buildPlotGeoJSON(plots: MapOverviewItem[]) {
  const features = plots
    .map((p) => {
      if (!p.boundary) return null
      try {
        const rawGeo = JSON.parse(p.boundary) as unknown
        // Support both bare Geometry and GeoJSON Feature
        const geometry =
          rawGeo != null &&
          typeof rawGeo === 'object' &&
          (rawGeo as { type?: string }).type === 'Feature'
            ? (rawGeo as { geometry: GeoJSON.Geometry }).geometry
            : (rawGeo as GeoJSON.Geometry)
        return {
          type: 'Feature' as const,
          properties: {
            id: p.plotId,
            code: p.plotCode ?? '',
            name: p.plotName ?? p.plotCode ?? '',
            status: p.plotStatus,
          },
          geometry,
        }
      } catch {
        return null
      }
    })
    .filter((f): f is NonNullable<typeof f> => f !== null)

  return { type: 'FeatureCollection' as const, features }
}

function buildCentroidGeoJSON(plots: MapOverviewItem[]) {
  const features = plots
    .filter((p) => p.centroidLat != null && p.centroidLng != null)
    .map((p) => ({
      type: 'Feature' as const,
      properties: {
        id: p.plotId,
        status: p.plotStatus,
        organizationId: p.organizationId ?? null,
      },
      geometry: { type: 'Point' as const, coordinates: [p.centroidLng!, p.centroidLat!] },
    }))
  return { type: 'FeatureCollection' as const, features }
}

// ─── MapLayer component (controls Mapbox layers) ──────────────

interface MapLayerProps {
  map: MapboxMap | null
  plots: MapOverviewItem[]
  onPlotClick: (plotId: number) => void
  /** Zone color lookup — orgId → colorHex, used to render zone ring around centroid dots. */
  zoneColorMap: Map<number, string>
}

function usePlotLayer({ map, plots, onPlotClick, zoneColorMap }: MapLayerProps) {
  const onPlotClickRef = useRef(onPlotClick)
  onPlotClickRef.current = onPlotClick

  const SOURCE_ID = 'dashboard-plots'
  const FILL_LAYER_ID = 'dashboard-plots-fill'
  const OUTLINE_LAYER_ID = 'dashboard-plots-outline'
  const LABEL_LAYER_ID = 'dashboard-plots-labels'
  const CENTROID_SOURCE_ID = 'dashboard-centroids'
  const CENTROID_RING_LAYER_ID = 'dashboard-centroid-zone-ring'
  const CENTROID_LAYER_ID = 'dashboard-centroid-circles'

  const addLayers = useCallback(() => {
    if (!map) return

    const geojson = buildPlotGeoJSON(plots)
    const centroidGeoJSON = buildCentroidGeoJSON(plots)

    // Cleanup existing layers
    if (map.getLayer(CENTROID_LAYER_ID)) map.removeLayer(CENTROID_LAYER_ID)
    if (map.getLayer(CENTROID_RING_LAYER_ID)) map.removeLayer(CENTROID_RING_LAYER_ID)
    if (map.getSource(CENTROID_SOURCE_ID)) map.removeSource(CENTROID_SOURCE_ID)
    if (map.getLayer(LABEL_LAYER_ID)) map.removeLayer(LABEL_LAYER_ID)
    if (map.getLayer(FILL_LAYER_ID)) map.removeLayer(FILL_LAYER_ID)
    if (map.getLayer(OUTLINE_LAYER_ID)) map.removeLayer(OUTLINE_LAYER_ID)
    if (map.getSource(SOURCE_ID)) map.removeSource(SOURCE_ID)

    // Build color match expression from STATUS_FILL
    const entries = Object.entries(STATUS_FILL).flatMap(([k, v]) => [k, v])
    const statusExpr: ExpressionSpecification = [
      'match',
      ['get', 'status'],
      ...entries,
      FALLBACK_FILL,
    ]

    // Build zone ring color match expression: orgId → colorHex
    const ringMatchParts: (number | string)[] = []
    zoneColorMap.forEach((colorHex, orgId) => {
      ringMatchParts.push(orgId, colorHex)
    })
    const ringColorExpr: ExpressionSpecification =
      ringMatchParts.length > 0
        ? (['match', ['get', 'organizationId'], ...ringMatchParts, '#888888'] as ExpressionSpecification)
        : (['literal', '#888888'] as ExpressionSpecification)

    // Polygon fill + outline
    map.addSource(SOURCE_ID, { type: 'geojson', data: geojson })
    map.addLayer({
      id: FILL_LAYER_ID,
      type: 'fill',
      source: SOURCE_ID,
      paint: { 'fill-color': statusExpr, 'fill-opacity': 0.5 },
    })
    map.addLayer({
      id: OUTLINE_LAYER_ID,
      type: 'line',
      source: SOURCE_ID,
      paint: { 'line-color': '#37474F', 'line-width': 1.5 },
    })

    // Plot name labels — hiển thị mã lô chè PHÍA TRÊN circle marker, chỉ từ zoom 12+
    map.addLayer({
      id: LABEL_LAYER_ID,
      type: 'symbol',
      source: SOURCE_ID,
      minzoom: 12,
      layout: {
        'text-field': ['get', 'code'] as ExpressionSpecification,
        'text-font': ['Open Sans Bold', 'Arial Unicode MS Bold'],
        'text-size': 11,
        'text-anchor': 'bottom',
        'text-offset': [0, -0.8] as unknown as ExpressionSpecification,
        'text-allow-overlap': false,
        'text-ignore-placement': false,
        'symbol-placement': 'point',
        'text-max-angle': 45,
      },
      paint: {
        'text-color': '#141d23',
        'text-halo-color': '#ffffff',
        'text-halo-width': 2,
      },
    })

    // Centroid circles — thấy ở mọi zoom level
    map.addSource(CENTROID_SOURCE_ID, { type: 'geojson', data: centroidGeoJSON })

    // Zone ring layer — rendered below the main dot to show zone membership
    map.addLayer({
      id: CENTROID_RING_LAYER_ID,
      type: 'circle',
      source: CENTROID_SOURCE_ID,
      paint: {
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 6, 6, 10, 11, 14, 14] as ExpressionSpecification,
        'circle-color': ringColorExpr,
        'circle-opacity': 0.25,
        'circle-stroke-width': 2,
        'circle-stroke-color': ringColorExpr,
        'circle-stroke-opacity': 0.8,
      },
    })

    // Main status dot — rendered on top of zone ring
    map.addLayer({
      id: CENTROID_LAYER_ID,
      type: 'circle',
      source: CENTROID_SOURCE_ID,
      paint: {
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 6, 4, 10, 7, 14, 10] as ExpressionSpecification,
        'circle-color': statusExpr,
        'circle-opacity': 0.95,
        'circle-stroke-width': 2,
        'circle-stroke-color': '#ffffff',
      },
    })

    const handleClick = (e: MapMouseEvent & { features?: GeoJSONFeature[] }) => {
      const feature = e.features?.[0]
      if (!feature) return
      const plotId = feature.properties?.['id'] as number | undefined
      if (plotId != null) onPlotClickRef.current(plotId)
    }
    const handleEnter = () => { map.getCanvas().style.cursor = 'pointer' }
    const handleLeave = () => { map.getCanvas().style.cursor = '' }

    map.on('click', FILL_LAYER_ID, handleClick)
    map.on('mouseenter', FILL_LAYER_ID, handleEnter)
    map.on('mouseleave', FILL_LAYER_ID, handleLeave)

    return () => {
      try {
        map.off('click', FILL_LAYER_ID, handleClick)
        map.off('mouseenter', FILL_LAYER_ID, handleEnter)
        map.off('mouseleave', FILL_LAYER_ID, handleLeave)
        if (map.getStyle()) {
          if (map.getLayer(CENTROID_LAYER_ID)) map.removeLayer(CENTROID_LAYER_ID)
          if (map.getLayer(CENTROID_RING_LAYER_ID)) map.removeLayer(CENTROID_RING_LAYER_ID)
          if (map.getSource(CENTROID_SOURCE_ID)) map.removeSource(CENTROID_SOURCE_ID)
          if (map.getLayer(LABEL_LAYER_ID)) map.removeLayer(LABEL_LAYER_ID)
          if (map.getLayer(FILL_LAYER_ID)) map.removeLayer(FILL_LAYER_ID)
          if (map.getLayer(OUTLINE_LAYER_ID)) map.removeLayer(OUTLINE_LAYER_ID)
          if (map.getSource(SOURCE_ID)) map.removeSource(SOURCE_ID)
        }
      } catch { /* map already destroyed */ }
    }
  }, [map, plots, zoneColorMap])

  return { addLayers }
}

// ─── Zone layer hook ───────────────────────────────────────────

interface ZoneLayerProps {
  map: MapboxMap | null
  plots: MapOverviewItem[]
  onZoneClick: (zone: ZoneInfo) => void
  /** ID of a layer to insert zone layers before (so plots render on top). */
  insertBeforeLayer?: string
  /** Callback to receive the built orgId → colorHex map so plot layer can render zone rings. */
  onZoneColorMapReady?: (colorMap: Map<number, string>) => void
}

function useZoneLayer({ map, plots, onZoneClick, insertBeforeLayer, onZoneColorMapReady }: ZoneLayerProps) {
  const onZoneClickRef = useRef(onZoneClick)
  onZoneClickRef.current = onZoneClick
  const onZoneColorMapReadyRef = useRef(onZoneColorMapReady)
  onZoneColorMapReadyRef.current = onZoneColorMapReady

  const ZONE_FILL_ID = 'dashboard-zone-fill'
  const ZONE_LINE_ID = 'dashboard-zone-line'
  const ZONE_LABEL_SOURCE_ID = 'dashboard-zone-label-points'
  const ZONE_LABEL_LAYER_ID = 'dashboard-zone-labels'
  const ZONE_SOURCE_ID = 'dashboard-zones'

  const addZoneLayers = useCallback(() => {
    if (!map) return

    // Cleanup existing zone layers
    if (map.getLayer(ZONE_LABEL_LAYER_ID)) map.removeLayer(ZONE_LABEL_LAYER_ID)
    if (map.getSource(ZONE_LABEL_SOURCE_ID)) map.removeSource(ZONE_LABEL_SOURCE_ID)
    if (map.getLayer(ZONE_FILL_ID)) map.removeLayer(ZONE_FILL_ID)
    if (map.getLayer(ZONE_LINE_ID)) map.removeLayer(ZONE_LINE_ID)
    if (map.getSource(ZONE_SOURCE_ID)) map.removeSource(ZONE_SOURCE_ID)

    // Group plots by geographic proximity (không dùng organizationId)
    const clusters = clusterByGeo(plots)

    const zoneFeatures: GeoJSON.Feature<GeoJSON.Polygon>[] = []
    // zoneColorMap: dùng index giả làm key (để tương thích với ring layer dùng orgId)
    // Ở đây chỉ truyền map rỗng — ring layer sẽ dùng màu mặc định
    const zoneColorMap = new Map<number, string>()

    clusters.forEach((cluster) => {
      const bbox = computeZoneBbox(cluster.plots)
      if (!bbox) return
      bbox.properties = {
        zoneId: cluster.id,
        organizationId: 0,
        organizationName: cluster.name,
        colorHex: cluster.color,
      }
      zoneFeatures.push(bbox)
    })

    if (zoneFeatures.length === 0) return

    // Notify parent so plot layer can build zone ring color expression
    onZoneColorMapReadyRef.current?.(zoneColorMap)

    map.addSource(ZONE_SOURCE_ID, {
      type: 'geojson',
      data: { type: 'FeatureCollection', features: zoneFeatures },
    })

    // insertBefore chỉ dùng khi layer đích tồn tại — tránh Mapbox throw khi plot chưa add
    const beforeId = insertBeforeLayer && map.getLayer(insertBeforeLayer) ? insertBeforeLayer : undefined

    // Fill layer — tăng opacity để zone rõ hơn mà không che plot bên trên
    map.addLayer(
      {
        id: ZONE_FILL_ID,
        type: 'fill',
        source: ZONE_SOURCE_ID,
        paint: {
          'fill-color': ['get', 'colorHex'] as ExpressionSpecification,
          'fill-opacity': 0.18,
        },
      },
      beforeId,
    )

    // Line layer — border đặc hơn, dễ phân biệt ranh giới zone
    map.addLayer(
      {
        id: ZONE_LINE_ID,
        type: 'line',
        source: ZONE_SOURCE_ID,
        paint: {
          'line-color': ['get', 'colorHex'] as ExpressionSpecification,
          'line-width': 2.5,
          'line-dasharray': [6, 2],
          'line-opacity': 0.9,
        },
      },
      beforeId,
    )

    // Zone name labels — tính centroid từ bbox corners
    const labelFeatures = zoneFeatures.map((feat) => {
      const coords = feat.geometry.coordinates[0]
      const lngs = coords.map((c) => c[0])
      const lats = coords.map((c) => c[1])
      const centerLng = (Math.min(...lngs) + Math.max(...lngs)) / 2
      const centerLat = (Math.min(...lats) + Math.max(...lats)) / 2
      return {
        type: 'Feature' as const,
        properties: {
          name: feat.properties?.['organizationName'] ?? '',
          colorHex: feat.properties?.['colorHex'] ?? '#0f5238',
        },
        geometry: { type: 'Point' as const, coordinates: [centerLng, centerLat] },
      }
    })

    map.addSource(ZONE_LABEL_SOURCE_ID, {
      type: 'geojson',
      data: { type: 'FeatureCollection', features: labelFeatures },
    })

    map.addLayer({
      id: ZONE_LABEL_LAYER_ID,
      type: 'symbol',
      source: ZONE_LABEL_SOURCE_ID,
      layout: {
        'text-field': ['get', 'name'] as ExpressionSpecification,
        'text-font': ['Open Sans Bold', 'Arial Unicode MS Bold'],
        'text-size': 13,
        'text-anchor': 'center',
        'text-offset': [0, 0],
        'text-allow-overlap': true,
        'text-ignore-placement': true,
      },
      paint: {
        'text-color': ['get', 'colorHex'] as ExpressionSpecification,
        'text-halo-color': '#ffffff',
        'text-halo-width': 2,
      },
    })

    // Click & hover handlers
    const handleClick = (e: MapMouseEvent & { features?: GeoJSONFeature[] }) => {
      if (!e.features?.length) return
      const feat = e.features[0]
      const zoneId = feat.properties?.['zoneId'] as string | undefined
      const zoneName = feat.properties?.['organizationName'] as string
      const cluster = clusters.find((c) => c.id === zoneId)
      const zonePlots = cluster ? cluster.plots : []
      onZoneClickRef.current({ organizationId: 0, organizationName: zoneName, plots: zonePlots })
    }
    const handleEnter = () => { map.getCanvas().style.cursor = 'pointer' }
    const handleLeave = () => { map.getCanvas().style.cursor = '' }

    map.on('click', ZONE_FILL_ID, handleClick)
    map.on('mouseenter', ZONE_FILL_ID, handleEnter)
    map.on('mouseleave', ZONE_FILL_ID, handleLeave)

    return () => {
      try {
        map.off('click', ZONE_FILL_ID, handleClick)
        map.off('mouseenter', ZONE_FILL_ID, handleEnter)
        map.off('mouseleave', ZONE_FILL_ID, handleLeave)
        if (map.getStyle()) {
          if (map.getLayer(ZONE_LABEL_LAYER_ID)) map.removeLayer(ZONE_LABEL_LAYER_ID)
          if (map.getSource(ZONE_LABEL_SOURCE_ID)) map.removeSource(ZONE_LABEL_SOURCE_ID)
          if (map.getLayer(ZONE_FILL_ID)) map.removeLayer(ZONE_FILL_ID)
          if (map.getLayer(ZONE_LINE_ID)) map.removeLayer(ZONE_LINE_ID)
          if (map.getSource(ZONE_SOURCE_ID)) map.removeSource(ZONE_SOURCE_ID)
        }
      } catch { /* map already destroyed */ }
    }
  }, [map, plots, insertBeforeLayer])

  return { addZoneLayers }
}

// ─── No-token fallback ─────────────────────────────────────────

function MapTokenMissing() {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-3 bg-gray-100 rounded-xl">
      <MapIcon size={48} className="text-gray-400" />
      <p className="text-sm text-gray-600 text-center">
        Cần cấu hình <code className="font-mono text-xs bg-gray-200 px-1 rounded">VITE_MAPBOX_TOKEN</code> để hiển thị bản đồ
      </p>
    </div>
  )
}

// ─── Empty state overlay ───────────────────────────────────────

function MapEmptyOverlay() {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-10">
      <div className="bg-white/90 backdrop-blur-sm rounded-xl px-6 py-4 shadow-md text-center">
        <MapIcon size={32} className="text-gray-400 mx-auto mb-2" />
        <p className="text-sm text-gray-600 font-medium">Chưa có lô chè trong vùng</p>
        <p className="text-xs text-gray-400 mt-1">Dữ liệu bản đồ chưa được khởi tạo</p>
      </div>
    </div>
  )
}

// ─── Legend ────────────────────────────────────────────────────

function MapLegend() {
  return (
    <div className="absolute bottom-4 left-4 z-10 flex items-center gap-3 bg-white/95 border border-gray-200 rounded-lg px-3 py-2 shadow-sm text-xs">
      <span className="font-medium text-gray-700 shrink-0">Trạng thái:</span>
      <div className="flex items-center gap-3 flex-wrap">
        {LEGEND_ITEMS.map((item) => (
          <span key={item.key} className="flex items-center gap-1.5">
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: item.color }}
            />
            <span className="text-gray-600">{item.label}</span>
          </span>
        ))}
      </div>
    </div>
  )
}

// ─── Main component ────────────────────────────────────────────

// Layer ID của plot fill — dùng làm insertBefore để zone render dưới plots
const PLOT_FILL_LAYER_ID = 'dashboard-plots-fill'

interface DashboardHeroMapProps {
  selectedZone?: 'all' | 'moc-chau' | 'tan-cuong'
}

export default function DashboardHeroMap({ selectedZone = 'all' }: DashboardHeroMapProps) {
  const navigate = useNavigate()
  const { data: mapItems, isLoading } = useMapOverview()
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<MapboxMap | null>(null)
  const [mapReady, setMapReady] = useState(false)
  const [selectedZonePanel, setSelectedZonePanel] = useState<ZoneInfo | null>(null)
  const [zoneColorMap, setZoneColorMap] = useState<Map<number, string>>(new Map())

  const handlePlotClick = useCallback(
    (plotId: number) => { void navigate(`/plots/${plotId}`) },
    [navigate],
  )

  const handleZoneClick = useCallback((zone: ZoneInfo) => {
    setSelectedZonePanel(zone)
  }, [])

  const handleZoneColorMapReady = useCallback((colorMap: Map<number, string>) => {
    setZoneColorMap(colorMap)
  }, [])

  // Fly-to khi selectedZone (từ DashboardPage) thay đổi
  useEffect(() => {
    if (!mapReady || !mapRef.current) return
    const map = mapRef.current
    if (selectedZone === 'all') {
      map.flyTo({ center: [105.752, 21.654], zoom: 10, duration: 1000 })
    } else if (selectedZone === 'moc-chau') {
      map.flyTo({ center: [104.67, 20.83], zoom: 13, duration: 1000 })
    } else if (selectedZone === 'tan-cuong') {
      map.flyTo({ center: [105.752, 21.654], zoom: 13, duration: 1000 })
    }
  }, [selectedZone, mapReady])

  const { addLayers } = usePlotLayer({
    map: mapReady ? mapRef.current : null,
    plots: mapItems ?? [],
    onPlotClick: handlePlotClick,
    zoneColorMap,
  })

  // Zone layers insert BEFORE plot fill so plots render on top
  const { addZoneLayers } = useZoneLayer({
    map: mapReady ? mapRef.current : null,
    plots: mapItems ?? [],
    onZoneClick: handleZoneClick,
    insertBeforeLayer: PLOT_FILL_LAYER_ID,
    onZoneColorMapReady: handleZoneColorMapReady,
  })

  // Init Mapbox once on mount
  const initMap = useCallback((el: HTMLDivElement | null) => {
    if (!el || mapRef.current || !MAPBOX_TOKEN) return

    mapboxgl.accessToken = MAPBOX_TOKEN
    const map = new mapboxgl.Map({
      container: el,
      style: 'mapbox://styles/mapbox/satellite-streets-v12',
      center: MAP_CENTER,
      zoom: MAP_ZOOM,
    })

    map.addControl(new mapboxgl.NavigationControl(), 'bottom-right')

    map.on('load', () => {
      mapRef.current = map
      setMapReady(true)
    })

    return () => {
      map.remove()
      mapRef.current = null
    }
  }, [])

  // Thêm/cập nhật polygon layers khi cả map lẫn data đã sẵn sàng
  useEffect(() => {
    if (!mapReady || !mapRef.current) return
    if (mapItems === undefined) return
    return addLayers()
  }, [mapReady, mapItems, addLayers])

  // Thêm zone bounding-box layers (chạy sau plot layers để insertBefore hoạt động đúng)
  useEffect(() => {
    if (!mapReady || !mapRef.current) return
    if (mapItems === undefined) return
    return addZoneLayers()
  }, [mapReady, mapItems, addZoneLayers])

  const hasPlots = (mapItems?.length ?? 0) > 0
  const showEmpty = !isLoading && mapItems !== undefined && !hasPlots

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-card overflow-hidden flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 shrink-0">
        <div className="flex items-center gap-2">
          <MapIcon size={16} className="text-tea-600" />
          <span className="text-sm font-semibold text-gray-800">Bản đồ IOC vùng nguyên liệu</span>
        </div>
        {mapItems !== undefined && (
          <span className="text-xs text-gray-400">
            {mapItems.length} lô
          </span>
        )}
      </div>

      {/* Map body */}
      <div className="relative h-[480px]">
        {isLoading && (
          <div className="absolute inset-0 z-10">
            <Skeleton width="100%" height="100%" borderRadius={0} />
          </div>
        )}

        {!MAPBOX_TOKEN ? (
          <MapTokenMissing />
        ) : (
          <div
            ref={(el) => {
              if (el && !containerRef.current) {
                (containerRef as React.MutableRefObject<HTMLDivElement | null>).current = el
                initMap(el)
              }
            }}
            className="w-full h-full"
            role="application"
            aria-label="Bản đồ IOC vùng nguyên liệu chè"
          />
        )}

        {showEmpty && <MapEmptyOverlay />}
        {MAPBOX_TOKEN && <MapLegend />}
        <ZoneDetailPanel zone={selectedZonePanel} onClose={() => setSelectedZonePanel(null)} />
      </div>
    </div>
  )
}
