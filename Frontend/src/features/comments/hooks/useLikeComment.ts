import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { InfiniteData } from '@tanstack/react-query'
import { likeComment, unlikeComment } from '../api/commentsApi'
import type { Comment, CommentsResponse } from '../types'


//Tanstack query hook(useMutation) to update comment likes.


export function useToggleCommentLike(commentId: string, isCurrentlyLiked: boolean) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => (isCurrentlyLiked ? unlikeComment(commentId) : likeComment(commentId)),

    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ['comments'] })    //cancels any ongoing queries relating to comments. 

      const previousQueries = queryClient.getQueriesData<InfiniteData<CommentsResponse>>({
        queryKey: ['comments'],
      })

      queryClient.setQueriesData<InfiniteData<CommentsResponse>>({ queryKey: ['comments'] }, (old) => {
        if (!old) return old
        return {
          ...old,
          pages: old.pages.map((page) => ({
            ...page,
            comments: page.comments.map((c) => (c._id === commentId ? toggleLike(c) : c)),
          })),
        }
      })

      return { previousQueries }
    },

    onError: (_err, _vars, context) => {
      context?.previousQueries.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data)
      })
    },
  })
}

function toggleLike(comment: Comment): Comment {
  return {
    ...comment,
    isLiked: !comment.isLiked,
    likesCount: comment.isLiked ? comment.likesCount - 1 : comment.likesCount + 1,
  }
}



