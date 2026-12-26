import { useMutation, useQueryClient } from '@tanstack/react-query'
import { deletePost } from '../api/postsApi'



export function useDeletePost() {
  const queryClient = useQueryClient() 

  return useMutation({
    mutationFn: deletePost,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts', 'feed'] })  //tells tanStack query that this data(with this key) is stale and needs to be refetched. 
    },
  })
}

