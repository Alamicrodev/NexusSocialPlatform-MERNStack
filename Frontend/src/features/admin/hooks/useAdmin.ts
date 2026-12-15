import {useInfiniteQuery, useMutation, useQueryClient} from "@tanstack/react-query"; 
import {
    banUser, searchUsers, sendBulkEmail, unbanUser, updateUserPermissions, updateUserRole, 
} from "../api/adminApi"

//admin gets users by query or filters
export const useAdminUsers = (q: string, enabled = true) => {
    return useInfiniteQuery({
        queryKey: ["admin", "users", q], 
        queryFn: ({pageParam}) => searchUsers({q, page: pageParam, limit: 10}), 
        initialPageParam: 1, 
        getNextPageParam: (last) => (last.page * last.limit < last.total ? last.page + 1: undefined), 
        enabled,
    }); 
}


//all kinds of userMutations using Typescript's generic function  
// we will use this generic to create other hooks 
const useUserMutation = <T>(fn: (vars: T)=> Promise<void>) => {
    const queryClient = useQueryClient(); 
    return useMutation({
        mutationFn: fn, 
        onSuccess: () => queryClient.invalidateQueries({queryKey:["admin", "users"]}), 
    })
};


export const useUpdateUserRole = () => useUserMutation(updateUserRole);
export const useUpdateUserPermissions = () => useUserMutation(updateUserPermissions); 
export const useBanUser = () => useUserMutation(banUser); 
export const useUnbanUser = () => useUserMutation(unbanUser); 

export const useSendBulkEmail = () => useMutation({mutationFn: sendBulkEmail }); 

