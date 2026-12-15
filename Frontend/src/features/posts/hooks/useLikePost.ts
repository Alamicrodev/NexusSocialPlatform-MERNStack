import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { InfiniteData } from '@tanstack/react-query'
import { likePost, unlikePost } from '../api/postsApi'
import type { Post, PostsFeedResponse } from '../types'

export function useToggleLike(postId: string, isCurrentlyLiked: boolean) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => (isCurrentlyLiked ? unlikePost(postId) : likePost(postId)),   //single mutation func deals with both api calls.

    onMutate: async () => {    //we simply update the cache queryData rather than refetching updated data just for a like(wastage of time)
      await queryClient.cancelQueries({ queryKey: ['posts'] })  //cancels any in-flight (currently fetching) queries whose key starts with ['posts'], like getPost, getFeed.

      //here we essentially get previously cached query data
      const previousQueries = queryClient.getQueriesData<InfiniteData<PostsFeedResponse>>({
        queryKey: ['posts', 'feed'],
      })
      const previousDetail = queryClient.getQueryData<Post>(['posts', 'detail', postId])

      //Because refetching means the user waits for a network round trip before they see the like register — and for a like button specifically, that lag is very noticeable and feels bad.
      //so, now we manually update that cached data, to update the likes information of that post.
      queryClient.setQueriesData<InfiniteData<PostsFeedResponse>>(   //data is InfiniteData(paginated) and is of the type PostsFeedResponse, which is one page only, cache actually stores paginated data for many pages.  
        { queryKey: ['posts', 'feed'] },
        (old) => {
          if (!old) return old   //if theres no old data, return the same(null). 
          return {
            ...old,
            pages: old.pages.map((page) => ({   //update pages in old data
              ...page,                          //update posts in old data 
              posts: page.posts.map((post) => (post._id === postId ? toggleLike(post) : post)),    //find the post and update its like information.
            })),
          }
        }
      )

      queryClient.setQueryData<Post>(['posts', 'detail', postId], (old) =>
        old ? toggleLike(old) : old
      )

      return { previousQueries, previousDetail }
    },

    onError: (_err, _vars, context) => {    //liking/unliking failed? umm but we already updated the cache data? great now revert it. 
      context?.previousQueries.forEach(([queryKey, data]) => {  //return of onMutate is always stored in context(3rd argument), we pass it in there.
        queryClient.setQueryData(queryKey, data)   //restore each entry to its pre-mutation snapshot
      })
      if (context?.previousDetail !== undefined) {
        queryClient.setQueryData(['posts', 'detail', postId], context.previousDetail)
      }
    },
  })
}

function toggleLike(post: Post): Post {
  return {
    ...post,
    isLiked: !post.isLiked,
    likesCount: post.isLiked ? post.likesCount - 1 : post.likesCount + 1,
  }
}