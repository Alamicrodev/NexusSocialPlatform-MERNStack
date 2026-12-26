import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createComment } from '../api/commentsApi'
import type { CreateCommentPayload } from '../types'
import type { PostsFeedResponse } from '@/features/posts/types'
import type { InfiniteData } from '@tanstack/react-query'
import type { CommentsResponse } from '../types'

//tanStack query (useMutation) to create a comment. 

export function useCreateComment(postId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateCommentPayload) => createComment(payload),
    onSuccess: (comment) => {
      if (comment.parent) {
        // it's a reply — bump the parent's repliesCount wherever it's cached (top-level list)
        queryClient.setQueriesData<InfiniteData<CommentsResponse>>(
          { queryKey: ['comments', 'post', postId] },
          (old) => {
            if (!old) return old
            return {
              ...old,
              pages: old.pages.map((page) => ({
                ...page,
                comments: page.comments.map((c) =>
                  c._id === comment.parent ? { ...c, repliesCount: c.repliesCount + 1 } : c
                ),
              })),
            }
          }
        )
        
        // it's a reply — refresh that specific parent comment's reply thread
        queryClient.invalidateQueries({ queryKey: ['comments', 'replies', comment.parent] })
      } else {
        // it's a top-level comment — refresh the post's comment list
        queryClient.invalidateQueries({ queryKey: ['comments', 'post', postId] })
      }
      // either way, the post's `commentsCount` badge on PostCard needs updating too
      // queryClient.invalidateQueries({ queryKey: ['posts', 'feed'] }) //cancelled

       // patch the post's commentsCount directly in cache — no feed refetch needed
        queryClient.setQueriesData<InfiniteData<PostsFeedResponse>>(
        { queryKey: ['posts', 'feed'] },
        (old) => {
          if (!old) return old
          return {
            ...old,
            pages: old.pages.map((page) => ({
              ...page,
              posts: page.posts.map((p) =>
                p._id === postId ? { ...p, commentsCount: p.commentsCount + 1 } : p
              ),
            })),
          }
        }
      )


    },
  })
}