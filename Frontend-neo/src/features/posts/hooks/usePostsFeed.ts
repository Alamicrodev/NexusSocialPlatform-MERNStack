import { useInfiniteQuery } from '@tanstack/react-query'
import { getPersonalFeed, getGlobalFeed, getTagFeed } from '../api/postsApi'

const PAGE_SIZE = 10

export function usePersonalFeed(enabled = true) {
  return useInfiniteQuery({                   //useInfiniteQuery is extended version of useQuery for paginated data.
    queryKey: ['posts', 'feed', 'personal'],
    queryFn: ({ pageParam }) => getPersonalFeed({ page: pageParam, limit: PAGE_SIZE }),  //api call, also read below to understand
    initialPageParam: 1,
    enabled,
    getNextPageParam: (lastPage) => {
      const hasMore = lastPage.page * lastPage.limit < lastPage.total    //checks if theres more, by checking if total fetched < total
      return hasMore ? lastPage.page + 1 : undefined   //if has more it returns the nextPage param otherwise it returns undefined. 
    },
  })
}

// useInfiniteQuery has a property called pageParam that it puts into
// the object it passes into your queryFn, 
// and initialPageParam is what seeds that value on the very first call.
// then whatever getNextPageParam has stored inside it is used as next call. 


export function useGlobalFeed(enabled = true) {
  return useInfiniteQuery({
    queryKey: ['posts', 'feed', 'global'],
    queryFn: ({ pageParam }) => getGlobalFeed({ page: pageParam, limit: PAGE_SIZE }),  
    initialPageParam: 1,
    enabled,
    getNextPageParam: (lastPage) => {
      const hasMore = lastPage.page * lastPage.limit < lastPage.total
      return hasMore ? lastPage.page + 1 : undefined
    },
  })
}

export function useTagFeed(tag: string) {
  return useInfiniteQuery({
    queryKey: ['posts', 'feed', 'global', tag],
    queryFn: ({ pageParam }) => getTagFeed({ page: pageParam, tag: tag,  limit: PAGE_SIZE }),  
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const hasMore = lastPage.page * lastPage.limit < lastPage.total
      return hasMore ? lastPage.page + 1 : undefined
    },
  })
}

