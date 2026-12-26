import { useEffect, useMemo, useState } from "react";
import { useQueryClient, type InfiniteData } from "@tanstack/react-query";
import type { Post, PostsFeedResponse } from "../types";

export interface DiscoveryProfile {
  id: string;
  username: string;
  profilePicture: string;
}

function readCachedFeedPosts(queryClient: ReturnType<typeof useQueryClient>): Post[] {
  const postsById = new Map<string, Post>();
  const feedQueries = queryClient.getQueryCache().findAll({ queryKey: ["posts", "feed"] });

  for (const query of feedQueries) {
    const data = query.state.data as InfiniteData<PostsFeedResponse> | undefined;
    for (const page of data?.pages ?? []) {
      for (const post of page.posts) postsById.set(post._id, post);
    }
  }

  return [...postsById.values()];
}

function seededShuffle<T>(items: T[], seedText: string): T[] {
  let seed = 2166136261;
  for (let i = 0; i < seedText.length; i++) seed = Math.imul(seed ^ seedText.charCodeAt(i), 16777619);
  let state = seed >>> 0 || 1;
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    const j = (state >>> 0) % (i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

function buildDiscovery(posts: Post[], excludedAuthorId?: string) {
  const profiles = new Map<string, DiscoveryProfile>();
  const topics = new Set<string>();

  for (const post of posts) {
    if (post.author._id !== excludedAuthorId) {
      profiles.set(post.author._id, {
        id: post.author._id,
        username: post.author.username,
        profilePicture: post.author.profilePicture,
      });
    }

    for (const tag of post.tags) {
      const normalized = tag.trim().replace(/^#/, "").toLowerCase();
      if (/^[a-z0-9_][a-z0-9_-]{0,23}$/.test(normalized)) topics.add(normalized);
    }

    for (const match of post.text.matchAll(/(?:^|\s)#([a-zA-Z0-9_]{2,24})/g)) {
      topics.add(match[1].toLowerCase());
    }
  }

  const seed = posts.map((post) => `${post._id}:${post.updatedAt}:${post.tags.join(",")}`).join("|");
  return {
    suggestedProfiles: seededShuffle([...profiles.values()], `${seed}:profiles`).slice(0, 3),
    trendingTopics: seededShuffle([...topics], `${seed}:topics`).slice(0, 4),
  };
}

export function useFeedDiscovery(excludedAuthorId?: string) {
  const queryClient = useQueryClient();
  const [posts, setPosts] = useState(() => readCachedFeedPosts(queryClient));

  useEffect(() => queryClient.getQueryCache().subscribe((event) => {
    const queryKey = event.query.queryKey;
    if (queryKey[0] !== "posts" || queryKey[1] !== "feed") return;
    const nextPosts = readCachedFeedPosts(queryClient);
    setPosts((current) => {
      const currentSignature = current.map((post) => `${post._id}:${post.updatedAt}`).join("|");
      const nextSignature = nextPosts.map((post) => `${post._id}:${post.updatedAt}`).join("|");
      return currentSignature === nextSignature ? current : nextPosts;
    });
  }), [queryClient]);

  return useMemo(() => buildDiscovery(posts, excludedAuthorId), [posts, excludedAuthorId]);
}
