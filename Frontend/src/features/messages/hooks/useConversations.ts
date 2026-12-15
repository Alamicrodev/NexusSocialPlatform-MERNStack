import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type InfiniteData,
} from "@tanstack/react-query";
import {
  deleteConversation as deleteConversationApi,
  getConversations,
  getConversation,
  getOrCreateConversation,
} from "../api/messagesApi";
import type { ConversationsResponse } from "../types";
import { messageKeys } from "./messageQueryKeys";

const LIMIT = 10;


// ---- Conversations list (infinite) ----
export const useConversations = () => {
  return useInfiniteQuery({
    queryKey: messageKeys.conversations(),
    queryFn: async ({ pageParam }) => {
      try {
        const res = await getConversations({ page: pageParam, limit: LIMIT })
        return res
      } catch (err) {
        throw err
      }
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.page * lastPage.limit < lastPage.total
        ? lastPage.page + 1
        : undefined,
  });
};


// ---- Get a single conversation (for thread header: participants, group info later) ----
export const useConversation = (conversationId: string) => {
  return useQuery({
    queryKey: messageKeys.conversation(conversationId),
    queryFn: () => getConversation(conversationId),
    enabled: !!conversationId,
  });
};


// ---- Get-or-create a conversation ----
// Modeled as a mutation, not a query: it's only ever triggered by a user
// action (tapping "Message" on a profile), not loaded passively on render.
export const useGetOrCreateConversation = () => {
   const queryClient = useQueryClient();

  // The create endpoint returns a Mongoose document, while the conversations
  // list endpoint reshapes lastMessage into a message object and adds unreadCount.
  // Refetch the canonical list rather than caching that differently shaped document.
  return useMutation({
    mutationFn: (username: string) => getOrCreateConversation(username),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: messageKeys.conversations() });
    },
  });
};



// ---- Delete a whole conversation ----
export const useDeleteConversation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (conversationId: string) => deleteConversationApi(conversationId),
    onMutate: async (conversationId) => {
      await queryClient.cancelQueries({ queryKey: messageKeys.conversations() });   //cacnel an on going queries to fetch converstaions list
      const previous = queryClient.getQueryData<InfiniteData<ConversationsResponse>>(
        messageKeys.conversations()
      );

      queryClient.setQueryData<InfiniteData<ConversationsResponse>>(
        messageKeys.conversations(),
        (old) => {
          if (!old) return old;
          return {
            ...old,
            pages: old.pages.map((page) => ({
              ...page,
              conversations: page.conversations.filter(
                (conversation) => conversation._id !== conversationId  
              ),
            })),
          };
        }
      );

      return { previous };
    },
    onError: (_err, _vars, context) => {
      //Whatever you return from onMutate becomes the third argument (context) in both onError and onSettled.
      if (context?.previous) {
        queryClient.setQueryData(messageKeys.conversations(), context.previous);
      }
    }, 
    onSuccess: (_data, conversationId) => {
      // the message thread cache for this (removed) conversation is now orphaned data with
      // as we will never need it anymore, so we clean it up. 
      queryClient.removeQueries({ queryKey: messageKeys.thread(conversationId) });
    },  
  });
};






 

