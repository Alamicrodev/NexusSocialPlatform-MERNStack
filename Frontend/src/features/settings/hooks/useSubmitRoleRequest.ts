import { useMutation, useQueryClient } from "@tanstack/react-query";
import { submitRoleRequest } from "../api/settingsApi";

// tanstack mutation for submitting a role request 


export const useSubmitRoleRequest = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: submitRoleRequest, 
        onSuccess: () => queryClient.invalidateQueries({queryKey: ["reports"]}), //invalidate all report queries so it refetches reports
    }); 
}

