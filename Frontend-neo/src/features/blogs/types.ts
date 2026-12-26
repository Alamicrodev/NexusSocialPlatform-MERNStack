export type BlogStatus = "draft" | "published" | "archived";

export interface BlogMedia {
  url: string;
  publicId: string;
  type: string;
}

export interface BlogAuthor {
  _id: string;
  username: string;
  profilePicture: string;
}

export interface BlogSummary {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  coverImage?: BlogMedia;
  author: BlogAuthor;
  tags: string[];
  status: BlogStatus;
  readTime: number;
  publishedAt?: string;
  archivedBy?: string;
  archiveReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Blog extends BlogSummary {
  content: string;
}

export interface BlogsResponse {
  blogs: BlogSummary[];
  total: number;
  page: number;
  limit: number;
}

export interface BlogFilters {
  tag?: string;
  author?: string;
  search?: string;
}

export interface BlogPayload {
  title: string;
  content: string;
  excerpt: string;
  tags: string[];
  status: "draft" | "published";
  coverImage?: File;
}

export interface BlogUpdatePayload {
  title?: string;
  content?: string;
  excerpt?: string;
  tags?: string[];
  status?: BlogStatus;
  coverImage?: File;
}

export interface UploadedBlogMedia {
  url: string;
  type: "image" | "video" | "audio";
}