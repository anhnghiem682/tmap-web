import { useMutation } from '@tanstack/react-query'
import { apiClient } from '../../../shared/lib/api'

export const useUploadActivityPhotos = () =>
  useMutation({
    mutationFn: async ({ activityId, files }: { activityId: number; files: File[] }) => {
      const form = new FormData()
      files.forEach((f) => form.append('files', f))
      await apiClient.post(`/farming-activities/${activityId}/photos`, form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
    },
  })
