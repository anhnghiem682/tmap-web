import type { GeoJsonPolygon } from '../types/common';

/**
 * GeoJSON parse/validate helpers for lô chè boundary.
 * No PostGIS — spatial logic at app layer.
 */

export function parseGeoJsonPolygon(raw: unknown): GeoJsonPolygon | null {
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw) as unknown;
      return validatePolygon(parsed) ? (parsed as GeoJsonPolygon) : null;
    } catch {
      return null;
    }
  }
  if (typeof raw === 'object' && raw !== null) {
    return validatePolygon(raw) ? (raw as GeoJsonPolygon) : null;
  }
  return null;
}

function validatePolygon(obj: unknown): boolean {
  if (typeof obj !== 'object' || obj === null) return false;
  const polygon = obj as Record<string, unknown>;
  return (
    polygon['type'] === 'Polygon' &&
    Array.isArray(polygon['coordinates']) &&
    (polygon['coordinates'] as unknown[]).length > 0
  );
}

/** Tính centroid đơn giản từ polygon (trung bình các điểm) */
export function calculateCentroid(polygon: GeoJsonPolygon): [number, number] {
  const ring = polygon.coordinates[0];
  if (!ring || ring.length === 0) return [0, 0];

  let sumLng = 0;
  let sumLat = 0;
  const count = ring.length;

  for (const [lng, lat] of ring) {
    sumLng += lng ?? 0;
    sumLat += lat ?? 0;
  }

  return [sumLng / count, sumLat / count];
}

/** Convert GeoJSON polygon to Mapbox GL source format */
export function toMapboxFeature(
  id: string,
  polygon: GeoJsonPolygon,
  properties: Record<string, unknown> = {},
): GeoJSON.Feature<GeoJSON.Polygon> {
  return {
    type: 'Feature',
    id,
    geometry: polygon,
    properties,
  };
}
