import { render } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import AlertPinLayer from './AlertPinLayer'
import type { MapOverviewItem } from '../../dashboard/types'

// mapbox-gl is mocked via vitest.config.ts alias

const mockMap = {
  addControl: vi.fn(),
  on: vi.fn(),
  off: vi.fn(),
  once: vi.fn(),
  remove: vi.fn(),
  isStyleLoaded: vi.fn().mockReturnValue(true),
  addSource: vi.fn(),
  addLayer: vi.fn(),
  removeSource: vi.fn(),
  removeLayer: vi.fn(),
  getLayer: vi.fn().mockReturnValue(null),
  getSource: vi.fn().mockReturnValue(null),
}

const itemsWithAlerts: MapOverviewItem[] = [
  {
    plotId: 1,
    plotCode: 'LC-001',
    plotName: 'Lo che so 1',
    plotStatus: 'ALERT',
    centroidLat: 21.0285,
    centroidLng: 105.8542,
    boundary: null,
    highestAlertSeverity: 'CRITICAL',
  },
  {
    plotId: 2,
    plotCode: 'LC-002',
    plotName: 'Lo che so 2',
    plotStatus: 'ACTIVE',
    centroidLat: 21.1,
    centroidLng: 105.9,
    boundary: null,
    highestAlertSeverity: 'HIGH',
  },
]

const itemsWithNoAlerts: MapOverviewItem[] = [
  {
    plotId: 3,
    plotCode: 'LC-003',
    plotName: 'Lo che so 3',
    plotStatus: 'ACTIVE',
    centroidLat: 21.0,
    centroidLng: 105.8,
    boundary: null,
    highestAlertSeverity: null,
  },
]

describe('AlertPinLayer', () => {
  it('renders null (no visible DOM output)', () => {
    const { container } = render(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      <AlertPinLayer map={mockMap as any} items={itemsWithAlerts} />,
    )
    expect(container.firstChild).toBeNull()
  })

  it('calls map.addSource and map.addLayer when items have alerts', () => {
    vi.clearAllMocks()
    mockMap.isStyleLoaded.mockReturnValue(true)

    render(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      <AlertPinLayer map={mockMap as any} items={itemsWithAlerts} />,
    )

    expect(mockMap.addSource).toHaveBeenCalledWith('alert-pins', expect.objectContaining({
      type: 'geojson',
    }))
    expect(mockMap.addLayer).toHaveBeenCalledTimes(2) // pulse + solid
  })

  it('does not call map.addSource when no items have alerts', () => {
    vi.clearAllMocks()
    mockMap.isStyleLoaded.mockReturnValue(true)

    render(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      <AlertPinLayer map={mockMap as any} items={itemsWithNoAlerts} />,
    )

    expect(mockMap.addSource).not.toHaveBeenCalled()
  })

  it('does not crash when map is null', () => {
    expect(() => {
      render(<AlertPinLayer map={null} items={itemsWithAlerts} />)
    }).not.toThrow()
  })

  it('registers map.once("load") when style is not loaded', () => {
    vi.clearAllMocks()
    mockMap.isStyleLoaded.mockReturnValue(false)

    render(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      <AlertPinLayer map={mockMap as any} items={itemsWithAlerts} />,
    )

    expect(mockMap.once).toHaveBeenCalledWith('load', expect.any(Function))
  })
})
