import { useMutation, useQueryClient } from '@tanstack/react-query'
import { deleteComment } from '../api/commentsApi'
import type { InfiniteData } from '@tanstack/react-query'
import type { PostsFeedResponse } from '@/features/posts/types'
import type { Comment } from '../types'

export function useDeleteComment(postId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (comment: Comment) => deleteComment(comment._id).then(() => comment),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments'] })      
      
      // commentsCount changed
      // queryClient.invalidateQueries({ queryKey: ['posts', 'feed'] })  //cancelled we don't refetch the entire feed again.
 
        //find the post and update comment count in cache.
        queryClient.setQueriesData<InfiniteData<PostsFeedResponse>>(
        { queryKey: ['posts', 'feed'] },
        (old) => {
          if (!old) return old
          return {
            ...old,
            pages: old.pages.map((page) => ({
              ...page,
              posts: page.posts.map((p) =>
                p._id === postId ? { ...p, commentsCount: Math.max(0, p.commentsCount - 1) } : p
              ),
            })),
          }
        }
      )

    },
  })
}
