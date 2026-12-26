import type { PostMedia } from '@/features/posts/types'

export interface CommentAuthor {
  _id: string
  username: string
  profilePicture: string
}

export interface Comment {
  _id: string
  author: CommentAuthor
  post: string
  text: string
  media?: PostMedia
  likes: string[]
  likesCount: number
  isLiked: boolean
  parent?: string
  replyToUser?: string
  repliesCount: number
  taggedUsers: string[]
  createdAt: string
  updatedAt: string
}

export interface CommentsResponse {
  comments: Comment[]
  total: number
  page: number
  limit: number
}

export interface CreateCommentPayload {
  postId: string
  text: string
  taggedUsers?: string[]
  parent?: string
  replyToUser?: string
  media?: File
}