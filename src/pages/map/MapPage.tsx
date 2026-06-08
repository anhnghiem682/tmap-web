import { useState, useCallback, useRef, useEffect, useMemo } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import type { Map as MapboxMap, ExpressionSpecification, MapMouseEvent, MapboxGeoJSONFeature } from 'mapbox-gl'
import MapCanvas from '../../features/map/components/MapCanvas'
import { MaterialIcon } from '../../shared/components/MaterialIcon'
import AlertPinLayer from '../../features/map/components/AlertPinLayer'
import MapPlotPanel from '../../features/map/components/MapPlotPanel'
import { usePlotMap } from '../../features/plot/api/usePlotMap'
import { useMapOverview } from '../../features/dashboard/api/useMapOverview'
import { useWeatherStations, useWeatherByLocation } from '../../features/weather/api/useWeather'
import LoadingSpinner from '../../shared/components/LoadingSpinner'
import IconButton from '../../shared/components/IconButton'
import { zIndex } from '../../design-system/tokens'
import { getPlotStatusColor } from '../../features/plot/constants/plotStatusConfig'
import type { PlotMapItem } from '../../features/plot/types'

// ── MapSearchBox types & components ─────────────────────────────────────────

interface SearchSuggestion {
  type: 'zone' | 'area' | 'plot'
  id: string
  label: string
  sublabel?: string
  status?: string
  count?: number
  centroidLat?: number
  centroidLng?: number
  zoneId?: string
}

interface MapSearchBoxProps {
  plots: PlotMapItem[]
  zoneGroups: Array<{ id: string; name: string; plots: PlotMapItem[] }>
  onSelectPlot: (plot: PlotMapItem) => void
  onSelectZone: (zoneId: string, bbox: [[number, number], [number, number]]) => void
  onSelectArea: (orgName: string, plots: PlotMapItem[]) => void
}

const STATUS_DOT: Record<string, string> = {
  ACTIVE: 'bg-green-500',
  ALERT: 'bg-orange-500',
  NEEDS_INSPECTION: 'bg-yellow-400',
  CRITICAL: 'bg-red-600',
  RENOVATION: 'bg-purple-500',
  SUSPENDED: 'bg-gray-400',
}

function getSearchIcon(s: SearchSuggestion): string {
  if (s.type === 'zone') return 'public'
  if (s.type === 'area') return 'location_on'
  if (s.status === 'ALERT' || s.status === 'NEEDS_INSPECTION') return 'warning'
  return 'grass'
}

function SuggestionRow({
  s,
  highlighted,
  onSelect,
}: {
  s: SearchSuggestion
  highlighted: boolean
  onSelect: (s: SearchSuggestion) => void
}) {
  return (
    <div
      onMouseDown={(e) => { e.preventDefault(); onSelect(s) }}
      className={`flex items-center gap-2.5 px-3 py-2.5 cursor-pointer transition-colors ${
        highlighted ? 'bg-[#0f5238]/10 text-[#0f5238]' : 'hover:bg-gray-50 text-gray-800'
      }`}
    >
      <MaterialIcon
        name={getSearchIcon(s)}
        size={16}
        className={`flex-shrink-0 ${
          s.type === 'zone' ? 'text-[#00677d]' :
          s.type === 'area' ? 'text-[#0f5238]' : 'text-gray-400'
        }`}
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          {s.type === 'plot' && s.status && (
            <span className={`w-2 h-2 rounded-full flex-shrink-0 ${STATUS_DOT[s.status] ?? 'bg-gray-400'}`} />
          )}
          <span className="text-sm font-medium truncate">{s.label}</span>
        </div>
        {s.sublabel && <span className="text-xs text-gray-400">{s.sublabel}</span>}
      </div>
      {s.count != null && (
        <span className="text-xs text-gray-400 flex-shrink-0">{s.count} lô</span>
      )}
    </div>
  )
}

function MapSearchBox({ plots, zoneGroups, onSelectPlot, onSelectZone, onSelectArea }: MapSearchBoxProps) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [highlightIdx, setHighlightIdx] = useState(-1)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const suggestions = useMemo((): SearchSuggestion[] => {
    const q = query.trim().toLowerCase()
    const results: SearchSuggestion[] = []

    // 1. Vùng — luôn hiện toàn bộ khi chưa có query, lọc khi gõ
    zoneGroups.forEach(zone => {
      if (q && !zone.name.toLowerCase().includes(q)) return
      const lats = zone.plots.map(p => p.centroidLat).filter((v): v is number => v != null)
      const lngs = zone.plots.map(p => p.centroidLng).filter((v): v is number => v != null)
      results.push({
        type: 'zone',
        id: zone.id,
        label: zone.name,
        sublabel: `${zone.plots.length} lô chè`,
        count: zone.plots.length,
        zoneId: zone.id,
        centroidLat: lats.length ? (Math.min(...lats) + Math.max(...lats)) / 2 : undefined,
        centroidLng: lngs.length ? (Math.min(...lngs) + Math.max(...lngs)) / 2 : undefined,
      })
    })

    // 2. Khu vực — luôn hiện toàn bộ khi chưa có query
    const areaMap = new Map<string, PlotMapItem[]>()
    plots.forEach(p => {
      if (p.organizationName) {
        if (!areaMap.has(p.organizationName)) areaMap.set(p.organizationName, [])
        areaMap.get(p.organizationName)!.push(p)
      }
    })
    areaMap.forEach((areaPlots, name) => {
      if (q && !name.toLowerCase().includes(q)) return
      const lats = areaPlots.map(p => p.centroidLat).filter((v): v is number => v != null)
      const lngs = areaPlots.map(p => p.centroidLng).filter((v): v is number => v != null)
      results.push({
        type: 'area',
        id: `area-${name}`,
        label: name,
        sublabel: `${areaPlots.length} lô`,
        count: areaPlots.length,
        centroidLat: lats.length ? (Math.min(...lats) + Math.max(...lats)) / 2 : undefined,
        centroidLng: lngs.length ? (Math.min(...lngs) + Math.max(...lngs)) / 2 : undefined,
      })
    })

    // 3. Lô chè — hiện tất cả khi chưa có query (có scroll), lọc khi gõ
    plots.forEach(p => {
      if (q && !p.code.toLowerCase().includes(q) && !p.name?.toLowerCase().includes(q)) return
      results.push({
        type: 'plot',
        id: String(p.id),
        label: p.name ?? p.code,
        sublabel: p.code,
        status: p.status,
        centroidLat: p.centroidLat ?? undefined,
        centroidLng: p.centroidLng ?? undefined,
      })
    })

    return results
  }, [query, plots, zoneGroups])

  const grouped = useMemo(() => ({
    zones: suggestions.filter(s => s.type === 'zone'),
    areas: suggestions.filter(s => s.type === 'area'),
    plotItems: suggestions.filter(s => s.type === 'plot'),
  }), [suggestions])

  const handleSelect = useCallback((s: SearchSuggestion) => {
    setOpen(false)
    setQuery('')

    if (s.type === 'zone') {
      const zone = zoneGroups.find(z => z.id === s.id)
      if (!zone) return
      const lats = zone.plots.map(p => p.centroidLat).filter((v): v is number => v != null)
      const lngs = zone.plots.map(p => p.centroidLng).filter((v): v is number => v != null)
      if (lats.length && lngs.length) {
        onSelectZone(zone.id, [
          [Math.min(...lngs) - 0.005, Math.min(...lats) - 0.005],
          [Math.max(...lngs) + 0.005, Math.max(...lats) + 0.005],
        ])
      }
    } else if (s.type === 'area') {
      const areaPlots = plots.filter(p => p.organizationName === s.label)
      onSelectArea(s.label, areaPlots)
    } else {
      const plot = plots.find(p => String(p.id) === s.id)
      if (plot) onSelectPlot(plot)
    }
  }, [plots, zoneGroups, onSelectPlot, onSelectZone, onSelectArea])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!open) {
      if (e.key === 'ArrowDown') setOpen(true)
      return
    }
    if (e.key === 'ArrowDown') {
      setHighlightIdx(i => Math.min(i + 1, suggestions.length - 1))
    } else if (e.key === 'ArrowUp') {
      setHighlightIdx(i => Math.max(i - 1, 0))
    } else if (e.key === 'Enter') {
      if (highlightIdx >= 0) handleSelect(suggestions[highlightIdx])
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  return (
    <div className="relative w-72">
      {/* Input */}
      <div className="relative">
        <MaterialIcon
          name="search"
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
        />
        <input
          ref={inputRef}
          type="text"
          placeholder="Tìm vùng, khu vực, lô chè..."
          value={query}
          onChange={e => { setQuery(e.target.value); setOpen(true); setHighlightIdx(-1) }}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 200)}
          onKeyDown={handleKeyDown}
          className="w-full pl-9 pr-8 py-2 text-sm border border-gray-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#0f5238]/30 focus:border-[#0f5238] shadow-card"
        />
        {query && (
          <button
            onMouseDown={e => { e.preventDefault(); setQuery(''); setOpen(false) }}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            aria-label="Xoá tìm kiếm"
          >
            <MaterialIcon name="close" size={14} />
          </button>
        )}
      </div>

      {/* Dropdown suggestions */}
      {open && suggestions.length > 0 && (
        <div
          ref={listRef}
          className="absolute top-full left-0 right-0 mt-1.5 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden max-h-80 overflow-y-auto"
          style={{ zIndex: 9999 }}
        >
          {/* Vùng trồng */}
          {grouped.zones.length > 0 && (
            <div>
              <div className="px-3 py-1.5 text-[10px] font-bold text-gray-400 uppercase tracking-wider bg-gray-50 border-b border-gray-100">
                Vùng trồng
              </div>
              {grouped.zones.map(s => (
                <SuggestionRow
                  key={s.id}
                  s={s}
                  highlighted={suggestions.indexOf(s) === highlightIdx}
                  onSelect={handleSelect}
                />
              ))}
            </div>
          )}

          {/* Khu vực */}
          {grouped.areas.length > 0 && (
            <div>
              <div className="px-3 py-1.5 text-[10px] font-bold text-gray-400 uppercase tracking-wider bg-gray-50 border-b border-gray-100">
                Khu vực
              </div>
              {grouped.areas.map(s => (
                <SuggestionRow
                  key={s.id}
                  s={s}
                  highlighted={suggestions.indexOf(s) === highlightIdx}
                  onSelect={handleSelect}
                />
              ))}
            </div>
          )}

          {/* Lô chè */}
          {grouped.plotItems.length > 0 && (
            <div>
              <div className="px-3 py-1.5 text-[10px] font-bold text-gray-400 uppercase tracking-wider bg-gray-50 border-b border-gray-100">
                Lô chè ({grouped.plotItems.length})
              </div>
              {grouped.plotItems.map(s => (
                <SuggestionRow
                  key={s.id}
                  s={s}
                  highlighted={suggestions.indexOf(s) === highlightIdx}
                  onSelect={handleSelect}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Empty state */}
      {open && query.trim() && suggestions.length === 0 && (
        <div className="absolute top-full left-0 right-0 mt-1.5 bg-white border border-gray-200 rounded-xl shadow-lg px-4 py-3 text-sm text-gray-400 text-center">
          Không tìm thấy kết quả
        </div>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────

const PLOT_SOURCE = 'map-plots'
const PLOT_FILL = 'map-plots-fill'
const PLOT_OUTLINE = 'map-plots-outline'
const PLOT_SELECTED_LAYER = 'map-plots-selected'
const CENTROID_SOURCE = 'map-centroids'
const CENTROID_LAYER = 'map-centroid-circles'

const ZONE_SOURCE = 'map-zones'
const ZONE_FILL = 'map-zones-fill'
const ZONE_LINE = 'map-zones-line'
const ZONE_LABEL_SOURCE = 'map-zone-labels'
const ZONE_LABEL_LAYER = 'map-zone-labels-layer'
const PLOT_LABEL_LAYER = 'map-plots-labels'

// Vùng địa lý cố định của Vinatea pilot — giống Dashboard
const GEO_ZONES_MAP = [
  { id: 'moc-chau', name: 'Vùng Mộc Châu', centerLat: 20.83, centerLng: 104.67, color: '#0f5238' },
  { id: 'tan-cuong', name: 'Vùng Tân Cương', centerLat: 21.655, centerLng: 105.75, color: '#00677d' },
]

/** Tính bounding-box polygon từ centroid các lô trong 1 nhóm, với padding degree */
function computeZoneBbox(
  plots: Array<{ centroidLat?: number | null; centroidLng?: number | null }>,
  pad = 0.004
): GeoJSON.Feature<GeoJSON.Polygon> | null {
  const valid = plots.filter(p => p.centroidLat != null && p.centroidLng != null)
  if (valid.length === 0) return null
  const lats = valid.map(p => p.centroidLat as number)
  const lngs = valid.map(p => p.centroidLng as number)
  const minLat = Math.min(...lats) - pad
  const maxLat = Math.max(...lats) + pad
  const minLng = Math.min(...lngs) - pad
  const maxLng = Math.max(...lngs) + pad
  return {
    type: 'Feature',
    properties: {},
    geometry: {
      type: 'Polygon',
      coordinates: [[
        [minLng, minLat], [maxLng, minLat],
        [maxLng, maxLat], [minLng, maxLat],
        [minLng, minLat],
      ]],
    },
  }
}

interface SelectedPlot {
  id: number
}

export default function MapPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const navigateRef = useRef(navigate)
  navigateRef.current = navigate

  const initialZone = searchParams.get('zone') ?? ''
  const urlPlotId = searchParams.get('plotId')

  const [mapInstance, setMapInstance] = useState<MapboxMap | null>(null)
  const [selectedPlot, setSelectedPlot] = useState<SelectedPlot | null>(null)
  const [isMapLoaded, setIsMapLoaded] = useState(false)
  const [showAlertPins, setShowAlertPins] = useState(true)
  const [showPlotLayer, setShowPlotLayer] = useState(true)
  const [showWeatherLayer, setShowWeatherLayer] = useState(false)
  const [mapStyle, setMapStyle] = useState<'satellite' | 'streets'>('satellite')
  const [activeZone, setActiveZone] = useState<string>(initialZone)

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const clickHandlerRef = useRef<((e: any) => void) | null>(null)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const outsideClickRef = useRef<((e: any) => void) | null>(null)
  const polygonClickedRef = useRef(false)
  const cursorEnterRef = useRef<(() => void) | null>(null)
  const cursorLeaveRef = useRef<(() => void) | null>(null)
  // Ref to the addLayers function so handleStyleToggle can call it after style change
  const addLayersRef = useRef<(() => void) | null>(null)
  // Ref to zone layer adder — called after style toggle
  const addZoneLayersRef = useRef<(() => void) | null>(null)

  const { data: plots, isLoading: isPlotsLoading } = usePlotMap()
  const { data: mapOverviewItems = [] } = useMapOverview()

  // Weather overlay — fetch stations + weather per station (max 5)
  const { data: weatherStations } = useWeatherStations()
  const ws = weatherStations ?? []
  const wq0 = useWeatherByLocation(ws[0]?.centroidLat ?? null, ws[0]?.centroidLng ?? null)
  const wq1 = useWeatherByLocation(ws[1]?.centroidLat ?? null, ws[1]?.centroidLng ?? null)
  const wq2 = useWeatherByLocation(ws[2]?.centroidLat ?? null, ws[2]?.centroidLng ?? null)
  const wq3 = useWeatherByLocation(ws[3]?.centroidLat ?? null, ws[3]?.centroidLng ?? null)
  const wq4 = useWeatherByLocation(ws[4]?.centroidLat ?? null, ws[4]?.centroidLng ?? null)

  // Zone groups memo — geo clustering giống Dashboard
  const zoneGroups = useMemo(() => {
    const allPlots = plots ?? []
    if (allPlots.length === 0) return []

    // Gom plot vào cluster gần nhất theo khoảng cách địa lý
    const clusters = GEO_ZONES_MAP.map(z => ({ ...z, plots: [] as typeof allPlots }))
    allPlots.forEach(plot => {
      if (plot.centroidLat == null || plot.centroidLng == null) return
      let minDist = Infinity, nearest = 0
      clusters.forEach((c, i) => {
        const d = Math.hypot(
          (plot.centroidLat as number) - c.centerLat,
          (plot.centroidLng as number) - c.centerLng
        )
        if (d < minDist) { minDist = d; nearest = i }
      })
      clusters[nearest].plots.push(plot)
    })
    return clusters.filter(c => c.plots.length > 0)
  }, [plots])

  // Derived: filtered plots based on activeZone (zone id)
  const filteredPlots = useMemo(() => {
    if (!activeZone) return plots ?? []
    const zone = zoneGroups.find(z => z.id === activeZone)
    return zone ? zone.plots : plots ?? []
  }, [plots, zoneGroups, activeZone])

  const hasFitBounds = useRef(false)

  const handleMapReady = useCallback((map: MapboxMap) => {
    setMapInstance(map)
    setIsMapLoaded(true)
  }, [])

  // Auto fit bounds để thấy tất cả lô (cả Mộc Châu lẫn Tân Cương) — chỉ chạy 1 lần khi data load
  useEffect(() => {
    if (!mapInstance || !isMapLoaded || hasFitBounds.current) return
    const allPlots = plots ?? []
    const valid = allPlots.filter(p => p.centroidLat != null && p.centroidLng != null)
    if (valid.length === 0) return
    const lats = valid.map(p => p.centroidLat as number)
    const lngs = valid.map(p => p.centroidLng as number)
    mapInstance.fitBounds(
      [[Math.min(...lngs), Math.min(...lats)], [Math.max(...lngs), Math.max(...lats)]],
      { padding: 80, duration: 1000, maxZoom: 13 }
    )
    hasFitBounds.current = true
  }, [mapInstance, isMapLoaded, plots])

  // Handle ?plotId= URL param — fly-to và mở panel khi map ready
  const urlPlotIdHandledRef = useRef(false)
  useEffect(() => {
    if (!urlPlotId || !isMapLoaded || !plots || urlPlotIdHandledRef.current) return
    const id = Number(urlPlotId)
    if (isNaN(id)) return
    const plot = plots.find(p => p.id === id)
    if (!plot) return
    urlPlotIdHandledRef.current = true
    setSelectedPlot({ id })
    if (plot.centroidLng != null && plot.centroidLat != null && mapInstance) {
      mapInstance.flyTo({
        center: [Number(plot.centroidLng), Number(plot.centroidLat)],
        zoom: 15,
        duration: 1200,
      })
    }
  }, [urlPlotId, isMapLoaded, plots, mapInstance])

  // Fly-to zone khi có URL param ?zone= (chỉ chạy 1 lần sau khi data load)
  const urlZoneHandledRef = useRef(false)
  useEffect(() => {
    if (!initialZone || !isMapLoaded || !mapInstance || zoneGroups.length === 0) return
    if (urlZoneHandledRef.current) return
    urlZoneHandledRef.current = true

    const zone = zoneGroups.find(z => z.id === initialZone)
    if (!zone || zone.plots.length === 0) return

    const bbox = computeZoneBbox(zone.plots)
    if (!bbox) return

    const coords = bbox.geometry.coordinates[0]
    const lngs = coords.map(c => c[0])
    const lats = coords.map(c => c[1])
    const sw: [number, number] = [Math.min(...lngs), Math.min(...lats)]
    const ne: [number, number] = [Math.max(...lngs), Math.max(...lats)]

    mapInstance.fitBounds([sw, ne], { padding: 80, duration: 1200, maxZoom: 15 })
  }, [initialZone, isMapLoaded, mapInstance, zoneGroups])

  // Weather overlay data — build list cho panel cố định ở góc (KHÔNG đặt marker trên map để tránh đè polygon lô)
  const weatherStationData = useMemo(() => {
    const queries = [wq0, wq1, wq2, wq3, wq4]
    return ws
      .map((station, i) => {
        const weather = queries[i]?.data
        if (!weather) return null
        const temp = Math.round(Number(weather.temperature))
        const humidity = weather.humidity != null ? Math.round(Number(weather.humidity)) : null
        const wind = weather.windSpeed != null ? Number(weather.windSpeed).toFixed(0) : null
        const rainfall = weather.rainfall24h != null ? Number(weather.rainfall24h) : 0
        const windNum = wind != null ? Number(wind) : null
        const spray =
          rainfall > 10 || (windNum != null && windNum > 20)
            ? { text: 'Không nên phun thuốc', color: '#ba1a1a', bg: '#ffdad6' }
            : rainfall < 5 && (windNum == null || windNum < 15)
              ? { text: 'Thuận lợi phun thuốc', color: '#0f5238', bg: '#b1f0ce' }
              : { text: 'Thận trọng phun thuốc', color: '#5f4200', bg: '#ffdea9' }
        return { station, temp, humidity, wind, spray }
      })
      .filter((x): x is NonNullable<typeof x> => x !== null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(ws), wq0.data, wq1.data, wq2.data, wq3.data, wq4.data])

  const handleClosePanel = useCallback(() => setSelectedPlot(null), [])

  // ── Plot polygon + centroid layers trực tiếp trên map (không dùng PlotLayer child)
  // Pattern giống DashboardHeroMap: useEffect inline thay vì child component
  useEffect(() => {
    if (!mapInstance || !isMapLoaded) return
    const plotData = filteredPlots

    // Color expression: highestAlertSeverity takes priority over status
    const statusExpr: ExpressionSpecification = [
      'case',
      ['==', ['get', 'highestAlertSeverity'], 'CRITICAL'], '#ba1a1a',
      ['==', ['get', 'highestAlertSeverity'], 'HIGH'], '#fb8c00',
      ['==', ['get', 'status'], 'ALERT'], getPlotStatusColor('ALERT').fill,
      ['==', ['get', 'status'], 'NEEDS_INSPECTION'], getPlotStatusColor('NEEDS_INSPECTION').fill,
      ['==', ['get', 'status'], 'RENOVATION'], getPlotStatusColor('RENOVATION').fill,
      ['==', ['get', 'status'], 'SUSPENDED'], getPlotStatusColor('SUSPENDED').fill,
      getPlotStatusColor('ACTIVE').fill, // default ACTIVE / NORMAL
    ]

    const polygonFeatures = plotData
      .map((p) => {
        if (!p.boundary) return null
        try {
          return {
            type: 'Feature' as const,
            properties: {
              id: p.id,
              code: p.code,
              name: p.name,
              status: p.status,
              highestAlertSeverity: p.highestAlertSeverity ?? null,
              organizationName: p.organizationName ?? '',
              openAlertCount: p.openAlertCount ?? 0,
            },
            geometry: JSON.parse(p.boundary) as GeoJSON.Geometry,
          }
        } catch { return null }
      })
      .filter((f): f is NonNullable<typeof f> => f !== null)

    const centroidFeatures = plotData
      .filter((p) => p.centroidLat != null && p.centroidLng != null)
      .map((p) => ({
        type: 'Feature' as const,
        properties: {
          id: p.id,
          status: p.status,
          highestAlertSeverity: p.highestAlertSeverity ?? null,
        },
        geometry: { type: 'Point' as const, coordinates: [p.centroidLng!, p.centroidLat!] },
      }))

    const cleanup = () => {
      try {
        if (!mapInstance.getStyle()) return
        if (mapInstance.getLayer(PLOT_LABEL_LAYER)) mapInstance.removeLayer(PLOT_LABEL_LAYER)
        if (mapInstance.getLayer(CENTROID_LAYER)) mapInstance.removeLayer(CENTROID_LAYER)
        if (mapInstance.getSource(CENTROID_SOURCE)) mapInstance.removeSource(CENTROID_SOURCE)
        if (mapInstance.getLayer(PLOT_SELECTED_LAYER)) mapInstance.removeLayer(PLOT_SELECTED_LAYER)
        if (mapInstance.getLayer(PLOT_FILL)) mapInstance.removeLayer(PLOT_FILL)
        if (mapInstance.getLayer(PLOT_OUTLINE)) mapInstance.removeLayer(PLOT_OUTLINE)
        if (mapInstance.getSource(PLOT_SOURCE)) mapInstance.removeSource(PLOT_SOURCE)
      } catch { /* map already removed */ }
    }

    const addLayers = () => {
      cleanup() // remove stale layers first
      try {
        mapInstance.addSource(PLOT_SOURCE, { type: 'geojson', data: { type: 'FeatureCollection', features: polygonFeatures } })
        mapInstance.addLayer({ id: PLOT_FILL, type: 'fill', source: PLOT_SOURCE, paint: { 'fill-color': statusExpr, 'fill-opacity': 0.45 } })
        mapInstance.addLayer({ id: PLOT_OUTLINE, type: 'line', source: PLOT_SOURCE, paint: { 'line-color': '#ffffff', 'line-width': 1.5 } })
        // Highlight layer — luôn thêm ngay sau outline, filter mặc định không match gì
        mapInstance.addLayer({
          id: PLOT_SELECTED_LAYER,
          type: 'line',
          source: PLOT_SOURCE,
          paint: {
            'line-color': '#ffba27',
            'line-width': 4,
            'line-opacity': 1,
          },
          filter: ['==', ['get', 'id'], -1],
        })

        // Plot code labels — hiện từ zoom 13+, đặt phía trên circle marker
        mapInstance.addLayer({
          id: PLOT_LABEL_LAYER,
          type: 'symbol',
          source: PLOT_SOURCE,
          minzoom: 13,
          layout: {
            'text-field': ['get', 'code'] as ExpressionSpecification,
            'text-font': ['Open Sans Bold', 'Arial Unicode MS Bold'],
            'text-size': 11,
            'text-anchor': 'bottom',
            'text-offset': [0, -1.2] as unknown as ExpressionSpecification,
            'text-allow-overlap': true,
            'text-ignore-placement': true,
          },
          paint: {
            'text-color': '#141d23',
            'text-halo-color': '#ffffff',
            'text-halo-width': 2,
          },
        })

        mapInstance.addSource(CENTROID_SOURCE, { type: 'geojson', data: { type: 'FeatureCollection', features: centroidFeatures } })
        mapInstance.addLayer({
          id: CENTROID_LAYER, type: 'circle', source: CENTROID_SOURCE,
          paint: {
            'circle-radius': ['interpolate', ['linear'], ['zoom'], 6, 4, 10, 7, 14, 10] as ExpressionSpecification,
            'circle-color': statusExpr, 'circle-opacity': 0.95,
            'circle-stroke-width': 2, 'circle-stroke-color': '#ffffff',
          },
        })
        // Click handler — dùng named function để có thể removeEventListener đúng
        clickHandlerRef.current = (e: MapMouseEvent & { features?: MapboxGeoJSONFeature[] }) => {
          const rawId = e.features?.[0]?.properties?.['id']
          const id = rawId != null ? Number(rawId) : undefined
          if (id != null && !isNaN(id)) {
            polygonClickedRef.current = true
            queueMicrotask(() => { polygonClickedRef.current = false })
            setSelectedPlot({ id })
            // Fly to plot centroid
            const plot = plotData.find((p) => p.id === id)
            if (plot?.centroidLng != null && plot?.centroidLat != null) {
              mapInstance.flyTo({
                center: [plot.centroidLng, plot.centroidLat],
                zoom: Math.max(mapInstance.getZoom(), 14),
                duration: 800,
              })
            }
          }
        }
        mapInstance.on('click', PLOT_FILL, clickHandlerRef.current)

        // Close panel when clicking outside plot polygons
        outsideClickRef.current = (e: MapMouseEvent) => {
          if (polygonClickedRef.current) return
          const features = mapInstance.queryRenderedFeatures(e.point, { layers: [PLOT_FILL] })
          if (features.length === 0) {
            setSelectedPlot(null)
          }
        }
        mapInstance.on('click', outsideClickRef.current)

        cursorEnterRef.current = () => { mapInstance.getCanvas().style.cursor = 'pointer' }
        cursorLeaveRef.current = () => { mapInstance.getCanvas().style.cursor = '' }
        mapInstance.on('mouseenter', PLOT_FILL, cursorEnterRef.current)
        mapInstance.on('mouseleave', PLOT_FILL, cursorLeaveRef.current)
      } catch (err) {
        console.error('[MapPage] addLayers failed:', err)
      }
    }

    // Store reference so style toggle can re-add layers after setStyle()
    addLayersRef.current = addLayers

    addLayers()

    return () => {
      // Remove click handlers before cleanup
      if (clickHandlerRef.current) {
        try { mapInstance.off('click', PLOT_FILL, clickHandlerRef.current) } catch { /* map removed */ }
        clickHandlerRef.current = null
      }
      if (outsideClickRef.current) {
        try { mapInstance.off('click', outsideClickRef.current) } catch { /* map removed */ }
        outsideClickRef.current = null
      }
      if (cursorEnterRef.current) {
        try { mapInstance.off('mouseenter', PLOT_FILL, cursorEnterRef.current) } catch { /* ignore */ }
        cursorEnterRef.current = null
      }
      if (cursorLeaveRef.current) {
        try { mapInstance.off('mouseleave', PLOT_FILL, cursorLeaveRef.current) } catch { /* ignore */ }
        cursorLeaveRef.current = null
      }
      cleanup()
    }
  }, [mapInstance, isMapLoaded, filteredPlots])

  // Highlight selected plot — update filter + dim/restore other plots
  useEffect(() => {
    if (!mapInstance || !isMapLoaded) return
    if (!mapInstance.getLayer(PLOT_SELECTED_LAYER)) return
    try {
      if (selectedPlot) {
        // id in properties is a number (Number(rawId) in click handler)
        mapInstance.setFilter(PLOT_SELECTED_LAYER, ['==', ['get', 'id'], selectedPlot.id] as ExpressionSpecification)
        if (mapInstance.getLayer(PLOT_FILL)) {
          mapInstance.setPaintProperty(PLOT_FILL, 'fill-opacity', [
            'case', ['==', ['get', 'id'], selectedPlot.id], 0.75, 0.2,
          ] as ExpressionSpecification)
        }
      } else {
        mapInstance.setFilter(PLOT_SELECTED_LAYER, ['==', ['get', 'id'], -1] as ExpressionSpecification)
        if (mapInstance.getLayer(PLOT_FILL)) {
          mapInstance.setPaintProperty(PLOT_FILL, 'fill-opacity', 0.45)
        }
      }
    } catch { /* ignore if layers not yet added */ }
  }, [selectedPlot, mapInstance, isMapLoaded])

  // Separate effect to toggle layer visibility without re-adding layers
  useEffect(() => {
    if (!mapInstance || !isMapLoaded) return
    const visibility = showPlotLayer ? 'visible' : 'none'
    try {
      if (mapInstance.getLayer(PLOT_FILL)) mapInstance.setLayoutProperty(PLOT_FILL, 'visibility', visibility)
      if (mapInstance.getLayer(PLOT_OUTLINE)) mapInstance.setLayoutProperty(PLOT_OUTLINE, 'visibility', visibility)
      if (mapInstance.getLayer(PLOT_SELECTED_LAYER)) mapInstance.setLayoutProperty(PLOT_SELECTED_LAYER, 'visibility', visibility)
      if (mapInstance.getLayer(CENTROID_LAYER)) mapInstance.setLayoutProperty(CENTROID_LAYER, 'visibility', visibility)
      if (mapInstance.getLayer(PLOT_LABEL_LAYER)) mapInstance.setLayoutProperty(PLOT_LABEL_LAYER, 'visibility', visibility)
    } catch { /* ignore if layers not yet added */ }
  }, [mapInstance, isMapLoaded, showPlotLayer])

  // ── Zone polygon layer effect — riêng biệt, chạy sau plot layer effect
  useEffect(() => {
    if (!mapInstance || !isMapLoaded || zoneGroups.length === 0) return

    const ZONE_FILL_LAYER = ZONE_FILL
    const ZONE_LINE_LAYER = ZONE_LINE

    // Build zone features
    const zoneFeatures: GeoJSON.Feature<GeoJSON.Polygon>[] = []
    const labelFeatures: GeoJSON.Feature<GeoJSON.Point>[] = []

    zoneGroups.forEach(({ id, name, plots: zp, color }) => {
      const bbox = computeZoneBbox(zp)
      if (!bbox) return
      bbox.properties = {
        zoneId: id,
        zoneName: name,
        colorHex: color,
        isActive: id === activeZone,
      }
      zoneFeatures.push(bbox)

      // Label at center of bbox
      const coords = bbox.geometry.coordinates[0]
      const lngs = coords.map(c => c[0])
      const lats = coords.map(c => c[1])
      labelFeatures.push({
        type: 'Feature',
        properties: { zoneId: id, zoneName: name, colorHex: color },
        geometry: {
          type: 'Point',
          coordinates: [
            (Math.min(...lngs) + Math.max(...lngs)) / 2,
            (Math.min(...lats) + Math.max(...lats)) / 2,
          ],
        },
      })
    })

    // Cleanup old zone layers
    const cleanupZone = () => {
      try {
        if (!mapInstance.getStyle()) return
        if (mapInstance.getLayer(ZONE_LABEL_LAYER)) mapInstance.removeLayer(ZONE_LABEL_LAYER)
        if (mapInstance.getSource(ZONE_LABEL_SOURCE)) mapInstance.removeSource(ZONE_LABEL_SOURCE)
        if (mapInstance.getLayer(ZONE_FILL_LAYER)) mapInstance.removeLayer(ZONE_FILL_LAYER)
        if (mapInstance.getLayer(ZONE_LINE_LAYER)) mapInstance.removeLayer(ZONE_LINE_LAYER)
        if (mapInstance.getSource(ZONE_SOURCE)) mapInstance.removeSource(ZONE_SOURCE)
      } catch { /* ignore */ }
    }

    const addZoneLayers = () => {
      cleanupZone()

      try {
        // Insert zone layers BEFORE plot fill so plots render on top
        const beforeLayer = mapInstance.getLayer(PLOT_FILL) ? PLOT_FILL : undefined

        mapInstance.addSource(ZONE_SOURCE, {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: zoneFeatures },
        })

        mapInstance.addLayer({
          id: ZONE_FILL_LAYER,
          type: 'fill',
          source: ZONE_SOURCE,
          paint: {
            'fill-color': ['get', 'colorHex'] as ExpressionSpecification,
            'fill-opacity': [
              'case',
              ['==', ['get', 'isActive'], true], 0.25,
              0.12,
            ] as ExpressionSpecification,
          },
        }, beforeLayer)

        mapInstance.addLayer({
          id: ZONE_LINE_LAYER,
          type: 'line',
          source: ZONE_SOURCE,
          paint: {
            'line-color': ['get', 'colorHex'] as ExpressionSpecification,
            'line-width': ['case', ['==', ['get', 'isActive'], true], 3, 2] as ExpressionSpecification,
            'line-dasharray': [6, 2],
            'line-opacity': 0.85,
          },
        }, beforeLayer)

        // Zone name labels
        mapInstance.addSource(ZONE_LABEL_SOURCE, {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: labelFeatures },
        })
        mapInstance.addLayer({
          id: ZONE_LABEL_LAYER,
          type: 'symbol',
          source: ZONE_LABEL_SOURCE,
          layout: {
            'text-field': ['get', 'zoneName'] as ExpressionSpecification,
            'text-font': ['Open Sans Bold', 'Arial Unicode MS Bold'],
            'text-size': 13,
            'text-anchor': 'center',
            'text-allow-overlap': true,
            'text-ignore-placement': true,
          },
          paint: {
            'text-color': ['get', 'colorHex'] as ExpressionSpecification,
            'text-halo-color': '#ffffff',
            'text-halo-width': 2,
          },
        })

        // Click zone → zoom + filter
        const handleZoneClick = (e: MapMouseEvent & { features?: MapboxGeoJSONFeature[] }) => {
          const feat = e.features?.[0]
          if (!feat) return
          const zoneId = feat.properties?.['zoneId'] as string
          if (!zoneId) return

          // Toggle: click lại vùng đang active → reset filter
          setActiveZone(prev => prev === zoneId ? '' : zoneId)

          // Fly to zone bbox
          const coords = (feat.geometry as GeoJSON.Polygon).coordinates[0]
          const lngs = coords.map(c => c[0])
          const lats = coords.map(c => c[1])
          mapInstance.fitBounds(
            [[Math.min(...lngs), Math.min(...lats)], [Math.max(...lngs), Math.max(...lats)]],
            { padding: 60, duration: 800, maxZoom: 15 }
          )
        }
        const handleZoneEnter = () => { mapInstance.getCanvas().style.cursor = 'pointer' }
        const handleZoneLeave = () => { mapInstance.getCanvas().style.cursor = '' }
        mapInstance.on('click', ZONE_FILL_LAYER, handleZoneClick)
        mapInstance.on('mouseenter', ZONE_FILL_LAYER, handleZoneEnter)
        mapInstance.on('mouseleave', ZONE_FILL_LAYER, handleZoneLeave)

        // Return cleanup for event listeners
        return () => {
          try {
            mapInstance.off('click', ZONE_FILL_LAYER, handleZoneClick)
            mapInstance.off('mouseenter', ZONE_FILL_LAYER, handleZoneEnter)
            mapInstance.off('mouseleave', ZONE_FILL_LAYER, handleZoneLeave)
          } catch { /* ignore */ }
          cleanupZone()
        }
      } catch (err) {
        console.error('[MapPage] zone layer failed:', err)
        return () => { cleanupZone() }
      }
    }

    // Store reference so style toggle can re-add zone layers after setStyle()
    addZoneLayersRef.current = addZoneLayers

    const cleanupFn = addZoneLayers()

    return () => {
      cleanupFn?.()
    }
  }, [mapInstance, isMapLoaded, zoneGroups, activeZone])

  const handleSelectPlot = useCallback((plot: PlotMapItem) => {
    setSelectedPlot({ id: plot.id })
    if (plot.centroidLng != null && plot.centroidLat != null && mapInstance) {
      mapInstance.flyTo({ center: [plot.centroidLng, plot.centroidLat], zoom: 15, duration: 800 })
    }
  }, [mapInstance])

  const handleSelectZone = useCallback((zoneId: string, bbox: [[number, number], [number, number]]) => {
    setActiveZone(zoneId)
    if (mapInstance) {
      mapInstance.fitBounds(bbox, { padding: 80, duration: 800, maxZoom: 14 })
    }
  }, [mapInstance])

  const handleSelectArea = useCallback((_orgName: string, areaPlots: PlotMapItem[]) => {
    // No setActiveZone — area does not map to a geo zone id
    const lats = areaPlots.map(p => p.centroidLat).filter((v): v is number => v != null)
    const lngs = areaPlots.map(p => p.centroidLng).filter((v): v is number => v != null)
    if (lats.length && lngs.length && mapInstance) {
      mapInstance.fitBounds(
        [
          [Math.min(...lngs) - 0.003, Math.min(...lats) - 0.003],
          [Math.max(...lngs) + 0.003, Math.max(...lats) + 0.003],
        ],
        { padding: 80, duration: 800, maxZoom: 15 }
      )
    }
  }, [mapInstance])

  const handleStyleToggle = (newStyle: 'satellite' | 'streets') => {
    if (!mapInstance || newStyle === mapStyle) return
    setMapStyle(newStyle)
    const styleUrl = newStyle === 'satellite'
      ? 'mapbox://styles/mapbox/satellite-streets-v12'
      : 'mapbox://styles/mapbox/streets-v12'
    // After setStyle Mapbox removes all custom layers/sources.
    // Re-add plot layers then zone layers once the new style is fully loaded.
    mapInstance.once('styledata', () => {
      addLayersRef.current?.()
      addZoneLayersRef.current?.()
    })
    mapInstance.setStyle(styleUrl)
  }

  const showLoadingOverlay = !isMapLoaded || isPlotsLoading

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: 'calc(100vh - 56px)',
        overflow: 'hidden',
      }}
    >
      {/* Map container — edge-to-edge */}
      <MapCanvas
        center={[105.752, 21.654]}
        zoom={12}
        style="mapbox://styles/mapbox/satellite-streets-v12"
        height="100%"
        onMapReady={handleMapReady}
      />

      {/* Alert pins layer */}
      {isMapLoaded && showAlertPins && (
        <AlertPinLayer
          map={mapInstance}
          items={mapOverviewItems}
        />
      )}

      {/* Plot right panel */}
      {isMapLoaded && selectedPlot && (
        <MapPlotPanel
          plotId={selectedPlot.id}
          onClose={handleClosePanel}
        />
      )}

      {/* Loading overlay */}
      {showLoadingOverlay && (
        <div
          className="absolute inset-0 flex items-center justify-center bg-black/30"
          style={{ zIndex: zIndex.modal }}
        >
          <div className="bg-white rounded-xl px-8 py-6 flex flex-col items-center gap-3 shadow-lg">
            <LoadingSpinner size={36} />
            <span className="text-sm text-gray-600">Đang tải bản đồ...</span>
          </div>
        </div>
      )}

      {/* Search box — top center */}
      {isMapLoaded && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2" style={{ zIndex: zIndex.mapPopup }}>
          <MapSearchBox
            plots={plots ?? []}
            zoneGroups={zoneGroups}
            onSelectPlot={handleSelectPlot}
            onSelectZone={handleSelectZone}
            onSelectArea={handleSelectArea}
          />
        </div>
      )}

      {/* Floating toolbar — top left */}
      {isMapLoaded && (
        <div
          className="absolute top-3 left-3 bg-white rounded-xl shadow-card border border-gray-200 p-1.5 flex flex-col gap-1"
          style={{ zIndex: zIndex.mapPopup }}
          role="toolbar"
          aria-label="Công cụ bản đồ"
        >
          <IconButton
            icon={<MaterialIcon name="layers" size={16} />}
            tooltip="Lớp lô chè"
            variant={showPlotLayer ? 'primary' : 'ghost'}
            size="sm"
            onClick={() => setShowPlotLayer((v) => !v)}
            aria-pressed={showPlotLayer}
          />
          <IconButton
            icon={<MaterialIcon name="warning" size={16} />}
            tooltip="Ghim cảnh báo"
            variant={showAlertPins ? 'primary' : 'ghost'}
            size="sm"
            onClick={() => setShowAlertPins((v) => !v)}
            aria-pressed={showAlertPins}
          />
          <IconButton
            icon={<MaterialIcon name="thermostat" size={16} />}
            tooltip="Thời tiết theo vùng"
            variant={showWeatherLayer ? 'primary' : 'ghost'}
            size="sm"
            onClick={() => setShowWeatherLayer((v) => !v)}
            aria-pressed={showWeatherLayer}
          />
          <div className="w-full h-px bg-gray-100 my-0.5" />
          <IconButton
            icon={<MaterialIcon name="satellite_alt" size={16} />}
            tooltip="Satellite view"
            variant={mapStyle === 'satellite' ? 'primary' : 'ghost'}
            size="sm"
            onClick={() => handleStyleToggle('satellite')}
            aria-pressed={mapStyle === 'satellite'}
          />
          <IconButton
            icon={<MaterialIcon name="map" size={16} />}
            tooltip="Street view"
            variant={mapStyle === 'streets' ? 'primary' : 'ghost'}
            size="sm"
            onClick={() => handleStyleToggle('streets')}
            aria-pressed={mapStyle === 'streets'}
          />
        </div>
      )}

      {/* Zone filter indicator đã bị xóa — zone active thể hiện qua polygon sáng trên bản đồ */}

      {/* Plot count badge — bottom left above scale */}
      {isMapLoaded && plots && plots.length > 0 && (
        <div
          className="absolute bottom-8 left-3 bg-white/90 backdrop-blur-sm rounded-lg px-3 py-1.5 shadow-sm border border-gray-200 text-xs text-gray-600 font-medium"
          style={{ zIndex: zIndex.mapPopup }}
        >
          {activeZone
            ? `${filteredPlots.length} / ${plots.length} lô chè`
            : `${plots.length} lô chè`}
        </div>
      )}

      {/* Weather panel — overlay cố định góc phải-trên, KHÔNG đè polygon (ẩn khi panel lô mở) */}
      {isMapLoaded && showWeatherLayer && !selectedPlot && weatherStationData.length > 0 && (
        <div
          className="absolute top-3 left-[72px] w-64 bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden"
          style={{ zIndex: zIndex.mapPopup }}
        >
          <div className="flex items-center justify-between px-3 py-2 border-b border-gray-100 bg-[#f6faff]">
            <div className="flex items-center gap-1.5">
              <MaterialIcon name="thermostat" size={15} className="text-[#0f5238]" />
              <span className="text-xs font-bold text-[#141d23]">Thời tiết theo vùng</span>
            </div>
            <button
              onClick={() => setShowWeatherLayer(false)}
              className="p-0.5 rounded hover:bg-gray-200 text-gray-400 hover:text-gray-600"
              aria-label="Đóng"
            >
              <MaterialIcon name="close" size={15} />
            </button>
          </div>
          <div className="max-h-[320px] overflow-y-auto divide-y divide-gray-100">
            {weatherStationData.map(({ station, temp, humidity, wind, spray }) => (
              <button
                key={station.orgId}
                onClick={() => {
                  if (station.centroidLng != null && station.centroidLat != null && mapInstance) {
                    mapInstance.flyTo({ center: [station.centroidLng, station.centroidLat], zoom: 13, duration: 900 })
                  }
                }}
                className="w-full text-left px-3 py-2.5 hover:bg-[#f6faff] transition-colors"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="flex items-center gap-1.5 min-w-0">
                    <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: spray.color }} />
                    <span className="text-xs font-semibold text-[#141d23] truncate">
                      {station.name.replace('Nông Trường', 'NT').replace('Nông trường', 'NT')}
                    </span>
                  </span>
                  <span className="text-sm font-bold text-[#141d23] flex-shrink-0">{temp}°C</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] text-[#404943] font-medium">
                    {humidity != null ? `💧 ${humidity}%` : ''}{wind != null ? ` · 🌬 ${wind} km/h` : ''}
                  </span>
                  <span
                    className="text-[9px] font-semibold px-1.5 py-0.5 rounded-full flex-shrink-0"
                    style={{ color: spray.color, background: spray.bg }}
                  >
                    {spray.text}
                  </span>
                </div>
              </button>
            ))}
          </div>
          <button
            onClick={() => navigateRef.current('/weather')}
            className="w-full text-center text-[11px] font-medium text-[#00677d] py-2 border-t border-gray-100 hover:bg-[#ecf5fe] transition-colors"
          >
            Xem chi tiết thời tiết →
          </button>
        </div>
      )}

      {/* Map Legend */}
      {isMapLoaded && (
        <div
          className="absolute bottom-20 left-4 z-10 bg-white/95 backdrop-blur-sm rounded-xl shadow-md border border-gray-100 px-3 py-2"
          style={{ zIndex: zIndex.mapPopup }}
        >
          <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Trạng thái lô</p>
          <div className="flex flex-col gap-1">
            {[
              { color: 'bg-green-500', label: 'Bình thường', key: 'normal' },
              { color: 'bg-yellow-400', label: 'Theo dõi', key: 'monitor' },
              { color: 'bg-orange-500', label: 'Cảnh báo', key: 'warning' },
              { color: 'bg-red-500', label: 'Nguy cơ cao', key: 'critical' },
              { color: 'bg-gray-400', label: 'Offline', key: 'offline' },
            ].map(({ color, label, key }) => (
              <div key={key} className="flex items-center gap-2">
                <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${color}`} />
                <span className="text-xs text-gray-600 whitespace-nowrap">{label}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
