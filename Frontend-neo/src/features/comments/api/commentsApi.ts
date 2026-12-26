import { api } from '@/lib/axios'
import type { ApiResponse } from '@/types/api'
import type { Comment, CommentsResponse, CreateCommentPayload } from '../types'

//basically api requests to get/post/delete comments/replies etc.


interface PageParams {
  page?: number
  limit?: number
}

export async function getPostComments(postId: string, { page = 1, limit = 10 }: PageParams) {
  const { data } = await api.get<ApiResponse<CommentsResponse>>(`/comments/post/${postId}`, {
    params: { page, limit },
  })
  return data.data
}

export async function getCommentReplies(commentId: string, { page = 1, limit = 10 }: PageParams) {
  const { data } = await api.get<ApiResponse<CommentsResponse>>(`/comments/${commentId}/replies`, {
    params: { page, limit },
  })
  return data.data
}

export async function createComment(payload: CreateCommentPayload) {
  const formData = new FormData()
  formData.append('text', payload.text)
  if (payload.taggedUsers && payload.taggedUsers.length > 0) {
    formData.append('taggedUsers', JSON.stringify(payload.taggedUsers)) // same array-as-JSON-string fix from posts
  }
  if (payload.parent) formData.append('parent', payload.parent)
  if (payload.replyToUser) formData.append('replyToUser', payload.replyToUser)
  if (payload.media) formData.append('media', payload.media)

  const { data } = await api.post<ApiResponse<{ comment: Comment }>>(
    `/comments/post/${payload.postId}`,
    formData,
    { headers: { 'Content-Type': 'multipart/form-data' } }
  )
  return data.data.comment
}

export async function updateComment({ commentId, text }: { commentId: string; text: string }) {
  const { data } = await api.put<ApiResponse<{ comment: Comment }>>(`/comments/${commentId}`, { text })
  return data.data.comment
}

export async function deleteComment(commentId: string) {
  await api.delete(`/comments/${commentId}`)
}

export async function likeComment(commentId: string) {
  await api.post(`/comments/${commentId}/like`)
}

export async function unlikeComment(commentId: string) {
  await api.delete(`/comments/${commentId}/like`)
}