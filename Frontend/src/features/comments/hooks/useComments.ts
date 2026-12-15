import { useInfiniteQuery } from '@tanstack/react-query'
import { getPostComments, getCommentReplies } from '../api/commentsApi'

//tanstack query hooks(useInfiniteQuery), to get paginated comments for posts and coment replies. 
//to understand useInfiniteQuery either open notes or go to features > posts > hooks > usePostsFeed.

const PAGE_SIZE = 10

export function usePostComments(postId: string, enabled: boolean) {
  return useInfiniteQuery({
    queryKey: ['comments', 'post', postId],
    queryFn: ({ pageParam }) => getPostComments(postId, { page: pageParam, limit: PAGE_SIZE }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const hasMore = lastPage.page * lastPage.limit < lastPage.total
      return hasMore ? lastPage.page + 1 : undefined
    },
    enabled, // only fetch once the comments modal is actually open
  })
}

export function useCommentReplies(commentId: string, enabled: boolean) {
  return useInfiniteQuery({
    queryKey: ['comments', 'replies', commentId],
    queryFn: ({ pageParam }) => getCommentReplies(commentId, { page: pageParam, limit: PAGE_SIZE }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const hasMore = lastPage.page * lastPage.limit < lastPage.total
      return hasMore ? lastPage.page + 1 : undefined
    },
    enabled, // only fetch once this specific comment's replies are expanded
  })
}

