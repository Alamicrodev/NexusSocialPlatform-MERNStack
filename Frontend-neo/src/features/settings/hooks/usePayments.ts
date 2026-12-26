import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query"; 

import { getMySubscription, createDonationSession, createSubscriptionSession, cancelSubscription } from "../api/paymentsApi";




export const useMySubscription = () => 
    useQuery({ queryKey: ["payments", "subscription"], 
        queryFn: getMySubscription
    }); 

export const useDonate = () => useMutation({mutationFn: createDonationSession }); 

export const useSubscribe = () => useMutation({ mutationFn: createSubscriptionSession }); 


//cancel returns no documented body, so invalidating is the correct call here. 
export const useCancelSubscription = () => {
    const queryClient = useQueryClient(); 
    return useMutation({
        mutationFn: cancelSubscription, 
        onSuccess: () => queryClient.invalidateQueries({
            queryKey: ["payments", "subscription"] }), 
    })
}