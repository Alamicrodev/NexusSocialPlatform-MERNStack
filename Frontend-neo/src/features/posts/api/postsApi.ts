import { api } from '@/lib/axios'
import type { ApiResponse } from '@/types/api'
import type { Post, PostsFeedResponse, CreatePostPayload, UpdatePostPayload } from '../types'

//holds all api calls relating to posts 

interface FeedParams {
  page?: number
  limit?: number
  tag?: string
}

//______________ Get Personal Feed _________________________________________________
export async function getPersonalFeed({ page = 1, limit = 10 }: FeedParams) {
  const { data } = await api.get<ApiResponse<PostsFeedResponse>>('/posts/feed/personal', {
    params: { page, limit },
  })
  return data.data
}

//______________ Get Global Feed ___________________________________________________
export async function getGlobalFeed({ page = 1, limit = 10 }: FeedParams) {
  const { data } = await api.get<ApiResponse<PostsFeedResponse>>('/posts/feed/global', {
    params: { page, limit },
  })
  return data.data
}

//______________ Get Tag Feed ___________________________________________________
export async function getTagFeed({ page = 1, limit = 10, tag }: FeedParams) {
  const { data } = await api.get<ApiResponse<PostsFeedResponse>>(`/posts/tag/${tag}`, {
    params: { page, limit },
  })
  return data.data
}

//______________ Get Post __________________________________________________________
export async function getPostById(postId: string) {
  const { data } = await api.get<ApiResponse<{ post: Post; isLiked: boolean }>>(`/posts/${postId}`)
  return { ...data.data.post, isLiked: data.data.isLiked }
}


//______________ Create Post _______________________________________________________
export async function createPost(payload: CreatePostPayload) {
  const formData = new FormData()
  formData.append('text', payload.text)

  //we send them all as an object but in string form, except media
  //this is because FormData — the format required when uploading files 
  //it can only hold two types of values per field: strings, or Blob/File objects.
  //so because we also want to attach files so we send in FormData format, we will always have to send them as a string. 

  if (payload.tags && payload.tags.length > 0) {
    formData.append('tags', JSON.stringify(payload.tags))
  }
  if (payload.taggedUsers && payload.taggedUsers.length > 0) {
    formData.append('taggedUsers', JSON.stringify(payload.taggedUsers))
  }
  if (payload.location) {
    formData.append('location', JSON.stringify(payload.location))
  }
  payload.media?.forEach((file) => formData.append('media', file))

  const { data } = await api.post<ApiResponse<{ post: Post }>>('/posts', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data.data.post
}

//_____________ Update Post ______________________________________________________
export async function updatePost({ postId, payload }: { postId: string; payload: UpdatePostPayload }) {
  const { data } = await api.put<ApiResponse<{ post: Post }>>(`/posts/${postId}`, payload)
  return data.data.post
}

//_____________ Delete Post _______________________________________________________
export async function deletePost(postId: string) {
  await api.delete(`/posts/${postId}`)
}

//____________ Like Post __________________________________________________________
export async function likePost(postId: string) {
  await api.post(`/posts/${postId}/like`)
}

//____________ Unlike Post ________________________________________________________
export async function unlikePost(postId: string) {
  await api.delete(`/posts/${postId}/like`)
}