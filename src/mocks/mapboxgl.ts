/**
 * Mock mapbox-gl for jsdom test environment.
 * Mapbox GL requires WebGL which is unavailable in jsdom.
 */

const noop = () => undefined

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const createMockMap = (): any => ({
  addControl: noop,
  on: noop,
  off: noop,
  once: noop,
  remove: noop,
  isStyleLoaded: () => false,
  addSource: noop,
  addLayer: noop,
  removeSource: noop,
  removeLayer: noop,
  getLayer: () => null,
  getSource: () => null,
})

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const MapMock: any = function () {
  return createMockMap()
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const NavigationControlMock: any = function () {}

export default {
  Map: MapMock,
  NavigationControl: NavigationControlMock,
  accessToken: '',
}
