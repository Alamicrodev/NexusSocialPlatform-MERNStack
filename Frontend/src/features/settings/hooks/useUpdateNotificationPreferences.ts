import { useMutation, useQueryClient} from "@tanstack/react-query";
import { updateNotificationPreferences } from "../api/settingsApi";
import type { MyProfileResponse } from "../types";

// Tanstack useMutation hook to update user's notification preferences.

export const useUpdateNotificationPreferences = () => {
    const queryClient = useQueryClient()    //necessary to invalidate or patch queries using query keys 

    return useMutation({
        mutationFn: updateNotificationPreferences, 
        onMutate: async (next) => {
            await queryClient.cancelQueries({ queryKey: ["users", "me"] }); 
            const previous = queryClient.getQueryData<MyProfileResponse>(["users", "me"]); 
            queryClient.setQueryData<MyProfileResponse>(["users", "me"], (old) => 
                old? { ...old, user: {...old.user, notifications: next } } : old
        );
        return {previous}; 
       }, 
       onError: (_err, _vars, ctx) => {
        if (ctx?.previous) queryClient.setQueryData(["users", "me"], ctx.previous);
       },
    });
}; 

