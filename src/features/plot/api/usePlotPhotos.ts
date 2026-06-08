import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '../../../shared/lib/api'

export interface PlotPhoto {
  id: number
  plotId: number
  url: string
  thumbnailUrl?: string
  caption?: string
  isCover: boolean
  source: 'UPLOAD' | 'DIARY'
  takenAt?: string
}

/**
 * Resolve URL ảnh: BE trả relative `/uploads/...` (đúng cho prod cùng domain qua nginx),
 * nhưng dev FE (:5173) ≠ BE (:8080) → cần prepend origin BE. URL http(s) tuyệt đối giữ nguyên.
 */
export function resolvePhotoUrl(url: string | undefined): string {
  if (!url) return ''
  if (/^https?:\/\//.test(url)) return url
  const apiBase = (import.meta.env['VITE_API_BASE_URL'] as string | undefined) ?? ''
  const origin = apiBase.replace(/\/api\/v1\/?$/, '')
  return origin + url
}

/** Chuẩn hoá 1 record từ BE: resolve url + đọc cả `cover`/`isCover` (Jackson legacy). */
function normalizePhoto(p: PlotPhoto & { cover?: boolean }): PlotPhoto {
  return {
    ...p,
    url: resolvePhotoUrl(p.url),
    thumbnailUrl: p.thumbnailUrl ? resolvePhotoUrl(p.thumbnailUrl) : undefined,
    isCover: p.isCover ?? p.cover ?? false,
  }
}

export const usePlotPhotos = (plotId: number | string | undefined) =>
  useQuery({
    queryKey: ['plot-photos', plotId],
    queryFn: async () => {
      // apiClient unwraps ApiResponse<T> — res.data is already PlotPhoto[]
      const res = await apiClient.get<PlotPhoto[]>(`/plots/${plotId}/photos`)
      const list = (res.data as (PlotPhoto & { cover?: boolean })[]) ?? []
      return list.map(normalizePhoto)
    },
    enabled: plotId != null,
  })

export const useUploadPlotPhoto = (plotId: number) => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (file: File) => {
      const form = new FormData()
      form.append('file', file)
      const res = await apiClient.post<PlotPhoto>(`/plots/${plotId}/photos`, form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      return normalizePhoto(res.data as PlotPhoto & { cover?: boolean })
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['plot-photos', plotId] })
      void qc.invalidateQueries({ queryKey: ['plot-photos', String(plotId)] })
      void qc.invalidateQueries({ queryKey: ['plot', plotId] })
    },
  })
}
