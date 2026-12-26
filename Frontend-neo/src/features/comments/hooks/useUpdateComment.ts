import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateComment } from '../api/commentsApi'
import type { Comment } from '../types'


//Tanstack query hook(useMutation) to update comment.
//it also triggers refetch for comment replies/post comments update update, marking previous data stale.


export function useUpdateComment(postId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ comment, text }: { comment: Comment; text: string }) =>
      updateComment({ commentId: comment._id, text }),
    onSuccess: (_result, { comment }) => {
      if (comment.parent) {
        queryClient.invalidateQueries({ queryKey: ['comments', 'replies', comment.parent] })
      } else {
        queryClient.invalidateQueries({ queryKey: ['comments', 'post', postId] })
      }
    },
  })
}

