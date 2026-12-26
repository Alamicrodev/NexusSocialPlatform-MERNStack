import { api } from "@/lib/axios";
import type { ApiResponse } from "@/types/api";
import type {
  Blog, BlogFilters, BlogPayload, BlogsResponse, BlogUpdatePayload, UploadedBlogMedia, BlogStatus
} from "../types";

interface PageParams { page?: number; limit?: number }

// GET /blogs, published only. Filters are only sent when set.
export const getBlogs = async ({
  page = 1, limit = 9, tag, author, search,
}: BlogFilters & PageParams): Promise<BlogsResponse> => {
  const { data } = await api.get<ApiResponse<BlogsResponse>>("/blogs", {
    params: { page, limit, ...(tag && { tag }), ...(author && { author }), ...(search && { search }) },
  });
  return data.data;
};

// GET /blogs/my-blogs: the author's own, every status
export const getMyBlogs = async ({
  page = 1, limit = 10, status,
}: PageParams & { status?: BlogStatus }): Promise<BlogsResponse> => {
  const { data } = await api.get<ApiResponse<BlogsResponse>>("/blogs/my-blogs", {
    params: { page, limit, ...(status && { status }) },
  });
  return data.data;
};

// GET /blogs/my-blogs/:blogId
export const getBlogForEdit = async (blogId: string): Promise<Blog> => {
  const { data } = await api.get<ApiResponse<{ blog: Blog }>>(`/blogs/my-blogs/${blogId}`);
  return data.data.blog;
};

// GET /blogs/:slug
export const getBlogBySlug = async (slug: string): Promise<Blog> => {
  const { data } = await api.get<ApiResponse<{ blog: Blog }>>(`/blogs/${slug}`);
  return data.data.blog;
};

// tags travel as a JSON string, same multipart array gotcha as posts
const toFormData = (p: BlogUpdatePayload) => {
  const fd = new FormData();
  if (p.title !== undefined) fd.append("title", p.title);
  if (p.content !== undefined) fd.append("content", p.content);
  if (p.excerpt !== undefined) fd.append("excerpt", p.excerpt);
  if (p.tags !== undefined) fd.append("tags", JSON.stringify(p.tags));
  if (p.status !== undefined) fd.append("status", p.status);
  if (p.coverImage) fd.append("coverImage", p.coverImage);
  return fd;
};

// POST /blogs
export const createBlog = async (payload: BlogPayload): Promise<Blog> => {
  const { data } = await api.post<ApiResponse<{ blog: Blog }>>("/blogs", toFormData(payload), {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data.data.blog;
};

// PUT /blogs/:blogId. The 200 has no documented body, so this returns void.
export const updateBlog = async (p: { blogId: string } & BlogUpdatePayload): Promise<void> => {
  const { blogId, ...rest } = p;
  await api.put(`/blogs/${blogId}`, toFormData(rest), {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

// POST /blogs/upload-media: image, video or audio to embed in the content
export const uploadBlogMedia = async (file: File): Promise<UploadedBlogMedia> => {
  const fd = new FormData();
  fd.append("media", file);
  const { data } = await api.post<ApiResponse<UploadedBlogMedia>>("/blogs/upload-media", fd, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data.data;
};

// PATCH /blogs/:blogId/archive (author, moderator or admin)
export const archiveBlog = async (p: { blogId: string; reason?: string }): Promise<void> => {
  await api.patch(`/blogs/${p.blogId}/archive`, { reason: p.reason });
};

// PATCH /blogs/:blogId/republish
export const republishBlog = async (blogId: string): Promise<void> => {
  await api.patch(`/blogs/${blogId}/republish`);
};

// DELETE /blogs/:blogId. `reportId` resolves the originating report.
export const deleteBlog = async (p: {
  blogId: string; reason?: string; reportId?: string;
}): Promise<void> => {
  await api.delete(`/blogs/${p.blogId}`, { data: { reason: p.reason, reportId: p.reportId } });
};


//this one is odd becasue the api call is beding make to the reports 
export const requestRepublish = async (p: { blogId: string; message: string }): Promise<void> => {
  await api.post("/reports", {
    type: "blog",
    blog: p.blogId,
    reason: `[REPUBLISH REQUEST] ${p.message}`,
  });
};