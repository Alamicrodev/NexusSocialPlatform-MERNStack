import {api} from "@/lib/axios"; 
import type { ApiResponse } from "@/types/api";
import type {Permission, Role} from "@/features/settings/types"; 
import type { AdminUsersResponse } from "../types";


// Search users for Admin (with queries & filters) 
export const searchUsers = async ({q, page = 1, limit=10}: {
    q?: string; page?: number; limit?: number; 
}): Promise<AdminUsersResponse> => {
    const {data} = await api.get<ApiResponse<AdminUsersResponse>>("/admin/users", {
        params: {page, limit, ...(q && {q})}, 
    }); 
    return data.data; 
}


// Patch a user's role 
export const updateUserRole = async (p: {username: string; role: Role}): Promise<void> => {
    await api.patch(`/admin/users/${p.username}/role`, {role:p.role}); 
}; 

//Patch a user's permissions 
export const updateUserPermissions = async (p: {
    username: string; permissions: Permission[]; 
}): Promise<void> => {
    await api.patch(`/admin/users/${p.username}/permissions`, {permissions: p.permissions});
}; 

//Patch: Ban a user 
export const banUser = async (p:{username: string, reason: string}): Promise<void> => {
    await api.patch(`admin/users/${p.username}/ban`, {reason: p.reason});
} 

//Patch: Unban a user 
export const unbanUser = async (username: string): Promise<void> => {
    await api.patch(`/admin/users/${username}/unban`); 
}; 


//POST:send bulk mail 
export const sendBulkEmail = async (p: {
    subject: string; html: string; userIds?: string[]; 
}): Promise<string> => {
    const res = await api.post<ApiResponse<unknown>>("/admin/email", p)
    return res.data.message; 
};


