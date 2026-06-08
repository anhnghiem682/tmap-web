/**
 * Catalog types (master data)
 * NOTE: BE endpoint /api/v1/admin/catalogs/{type} not yet implemented.
 *       Using MSW mock data. TODO: wire when BE exposes endpoint.
 */

export type CatalogType = 'tea-varieties' | 'materials' | 'activity-types' | 'pests';

export interface TeaVariety {
  id: number;
  code: string;
  name: string;
  description: string | null;
  origin: string | null;
  createdAt: string;
}

export interface Material {
  id: number;
  code: string;
  name: string;
  category: string;
  unit: string;
  description: string | null;
  createdAt: string;
}

export interface ActivityType {
  id: number;
  code: string;
  name: string;
  description: string | null;
  createdAt: string;
}

export interface Pest {
  id: number;
  code: string;
  name: string;
  scientificName: string | null;
  description: string | null;
  createdAt: string;
}

export type CatalogItem = TeaVariety | Material | ActivityType | Pest;

export interface CreateCatalogRequest {
  code: string;
  name: string;
}

export interface UpdateCatalogRequest {
  code: string;
  name: string;
}
