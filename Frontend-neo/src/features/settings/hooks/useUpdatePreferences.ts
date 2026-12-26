import { useQueryClient, useMutation } from "@tanstack/react-query";
import { updatePreferences } from "../api/settingsApi";
import type { MyProfileResponse, MyUser } from "../types";

//Tankstack mutation hook to update user preferences(theme, language) in settings.

export const useUpdatePreferences = () => {
  const queryClient = useQueryClient(); 
  return useMutation({
    mutationFn: updatePreferences, 
    onSuccess: (preferences) => {
      queryClient.setQueryData<MyProfileResponse>(["users", "me"], (old) => 
      old
        ? {...old, user: {...old.user, preferences: preferences as MyUser["preferences"] } } 
        : old
        ); 
    },
  });
};
