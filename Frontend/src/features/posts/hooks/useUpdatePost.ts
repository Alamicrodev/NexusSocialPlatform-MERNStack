import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updatePost } from '../api/postsApi'

export function useUpdatePost() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: updatePost,   //api call 
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts', 'feed'] })  //prev cache feed data is stale now, so it makes request again
    },
  })
}