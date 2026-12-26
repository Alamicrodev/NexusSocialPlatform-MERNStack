import { useMutation } from "@tanstack/react-query";
import { submitPermissionRequest } from "../api/settingsApi";
import { useQueryClient } from "@tanstack/react-query";

//tanstack mutation query to submit permission request.

export const useSubmitPermissionRequest = () => {

  const queryClient = useQueryClient();

  return useMutation({ 
    mutationFn: submitPermissionRequest, 
    onSuccess:  () => queryClient.invalidateQueries({queryKey: ["reports"]}),
  });
};
 