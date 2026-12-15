import { useQueryClient, useMutation } from "@tanstack/react-query";
import { updateMyProfile } from "../api/settingsApi";



// The PUT /users/me response has no documented body, so there's nothing to
// patch into the cache. Invalidating is the correct call here, not a lazy one.
export const useUpdateProfile = () => {
  const queryClient = useQueryClient();  //used to invalidate or patch previous queries

  return useMutation({
    mutationFn: updateMyProfile,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["users", "me"] }),   //user may have updated their bio, username and what not 
  });
};

