import { useEffect, useRef } from 'react'
import mapboxgl from 'mapbox-gl'
import { createRoot } from 'react-dom/client'
import type { PlotSummary } from '../../plot/types'
import PlotStatusBadge from '../../plot/components/PlotStatusBadge'
import { color, typography, spacing } from '../../../design-system/tokens'

interface PlotPopupContentProps {
  summary: PlotSummary
  onViewDetail: () => void
}

function PlotPopupContent({ summary, onViewDetail }: PlotPopupContentProps) {
  return (
    <div
      style={{
        minWidth: '200px',
        fontFamily: typography.fontFamily.sans,
      }}
    >
      <div
        style={{
          marginBottom: spacing[2],
          borderBottom: `1px solid ${color.border.default}`,
          paddingBottom: spacing[2],
        }}
      >
        <div
          style={{
            fontSize: typography.fontSize.base,
            fontWeight: typography.fontWeight.semibold,
            color: color.text.primary,
            marginBottom: '4px',
          }}
        >
          {summary.name}
        </div>
        <div
          style={{
            fontSize: typography.fontSize.sm,
            color: color.text.tertiary,
          }}
        >
          {summary.code}
        </div>
      </div>

      <div style={{ marginBottom: spacing[2] }}>
        <PlotStatusBadge status={summary.status} />
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '4px',
          marginBottom: spacing[3],
          fontSize: typography.fontSize.sm,
        }}
      >
        {summary.organizationName && (
          <>
            <span style={{ color: color.text.tertiary }}>Đơn vị:</span>
            <span style={{ color: color.text.primary }}>{summary.organizationName}</span>
          </>
        )}
        {summary.areaHa != null && (
          <>
            <span style={{ color: color.text.tertiary }}>Diện tích:</span>
            <span style={{ color: color.text.primary }}>{summary.areaHa.toFixed(2)} ha</span>
          </>
        )}
        {summary.teaVarietyName && (
          <>
            <span style={{ color: color.text.tertiary }}>Giống chè:</span>
            <span style={{ color: color.text.primary }}>{summary.teaVarietyName}</span>
          </>
        )}
        {summary.openAlertCount > 0 && (
          <>
            <span style={{ color: color.text.tertiary }}>Cảnh báo:</span>
            <span style={{ color: color.alert.critical }}>{summary.openAlertCount} cảnh báo</span>
          </>
        )}
      </div>

      <button
        onClick={onViewDetail}
        style={{
          width: '100%',
          padding: '6px 12px',
          backgroundColor: color.primary[700],
          color: color.text.inverse,
          border: 'none',
          borderRadius: '6px',
          fontSize: typography.fontSize.sm,
          fontWeight: typography.fontWeight.medium,
          cursor: 'pointer',
        }}
      >
        Xem chi tiết
      </button>
    </div>
  )
}

interface PlotPopupProps {
  map: mapboxgl.Map | null
  lngLat: [number, number] | null
  summary: PlotSummary | null
  isLoading?: boolean
  onViewDetail: (plotId: number) => void
  onClose: () => void
}

export default function PlotPopup({
  map,
  lngLat,
  summary,
  isLoading,
  onViewDetail,
  onClose,
}: PlotPopupProps) {
  const popupRef = useRef<mapboxgl.Popup | null>(null)
  const rootRef = useRef<ReturnType<typeof createRoot> | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!map || !lngLat) {
      popupRef.current?.remove()
      popupRef.current = null
      return
    }

    const container = document.createElement('div')
    containerRef.current = container
    const root = createRoot(container)
    rootRef.current = root

    const popup = new mapboxgl.Popup({
      closeOnClick: true,
      maxWidth: '260px',
      offset: 10,
    })
      .setLngLat(lngLat)
      .setDOMContent(container)
      .addTo(map)

    popup.on('close', onClose)
    popupRef.current = popup

    return () => {
      popup.remove()
      root.unmount()
      popupRef.current = null
      rootRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, lngLat])

  // Update popup content when summary changes
  useEffect(() => {
    if (!rootRef.current || !summary) {
      if (rootRef.current && isLoading) {
        rootRef.current.render(
          <div
            style={{
              padding: '12px',
              color: color.text.tertiary,
              fontSize: typography.fontSize.sm,
            }}
          >
            Đang tải...
          </div>,
        )
      }
      return
    }

    rootRef.current.render(
      <PlotPopupContent
        summary={summary}
        onViewDetail={() => onViewDetail(summary.id)}
      />,
    )
  }, [summary, isLoading, onViewDetail])

  return null
}
