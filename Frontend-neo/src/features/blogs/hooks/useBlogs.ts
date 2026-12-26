import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  archiveBlog, createBlog, deleteBlog, getBlogBySlug, getBlogs, getMyBlogs, updateBlog, uploadBlogMedia, getBlogForEdit, 
  republishBlog,
  requestRepublish
} from "../api/blogsApi";
import type { BlogFilters, BlogStatus } from "../types";

//tanstack hooks for blogs


const nextPage = (last: { page: number; limit: number; total: number }) =>
  last.page * last.limit < last.total ? last.page + 1 : undefined;

export const useBlogs = (filters: BlogFilters) =>
  useInfiniteQuery({
    queryKey: ["blogs", "list", filters],
    queryFn: ({ pageParam }) => getBlogs({ ...filters, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: nextPage,
  });

export const useMyBlogs = (status?: BlogStatus) =>
  useInfiniteQuery({
    queryKey: ["blogs", "mine", status],
    queryFn: ({ pageParam }) => getMyBlogs({ page: pageParam, status }),
    initialPageParam: 1,
    getNextPageParam: nextPage,
  });

export const useBlogForEdit = (blogId: string) =>
  useQuery({
    queryKey: ["blogs", "edit", blogId],
    queryFn: () => getBlogForEdit(blogId),
    enabled: !!blogId,
  });

export const useBlog = (slug: string) =>
  useQuery({
    queryKey: ["blogs", "detail", slug],
    queryFn: () => getBlogBySlug(slug),
    enabled: !!slug,
  });


const useBlogMutation = <TVars, TData>(fn: (vars: TVars) => Promise<TData>) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["blogs"] }),
  });
};

export const useCreateBlog = () => useBlogMutation(createBlog);
export const useUpdateBlog = () => useBlogMutation(updateBlog);
export const useArchiveBlog = () => useBlogMutation(archiveBlog);
export const useRepublishBlog = () => useBlogMutation(republishBlog);
export const useDeleteBlog = () => useBlogMutation(deleteBlog);

// no cache effect, the editor just needs the returned URL to insert
export const useUploadBlogMedia = () => useMutation({ mutationFn: uploadBlogMedia });


//this one is wierd coz its actually a report not a blog lol 
// useBlogs.ts: invalidate reports so My reports and the staff queue refresh
export const useRequestRepublish = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: requestRepublish,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["reports"] }),
  });
};