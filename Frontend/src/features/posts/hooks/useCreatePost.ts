import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createPost } from '../api/postsApi'



export function useCreatePost() {
  const queryClient = useQueryClient()    //queryClient is the core object in reactQuery it holds and manages the cache, evrything else like useQuery, useMutation, invalidateQueries. queryClient is just a way to talk to this core object. 

  return useMutation({          
    mutationFn: createPost,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts', 'feed'] })  //data under the key ['posts', 'feed'] is now stale and needs to be refetched.
    },
  })
}