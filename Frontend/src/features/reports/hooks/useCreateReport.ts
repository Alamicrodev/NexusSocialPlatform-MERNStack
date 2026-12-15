import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createReport } from '../api/reportsApi'


export function useCreateReport() {
      const queryClient = useQueryClient()

  return useMutation({ 
    mutationFn: createReport, 
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["reports"] })   //invalidate all queries related to reports
  })
}

