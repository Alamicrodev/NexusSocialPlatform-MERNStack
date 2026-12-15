//api calls for settings 
import { api } from "@/lib/axios";
import type { ApiResponse } from "@/types/api";
import type { 
    MyProfileResponse,  
    NotificationPreferences, 
    UpdatePasswordPayload, 
    UpdateProfilePayload, 
} from "../../settings/types";
import type {Theme} from "@/lib/theme"; 
import type { Permission } from "../types";


// Remember all of these are for settings. 

// _______________________ Get My User Data for display in settings ________________________
// includes notification settings and theme/language preferences settings
// and stripeSubscriptionId 
export const getMyProfile = async (): Promise<MyProfileResponse> => {
      const { data } = await api.get<ApiResponse<MyProfileResponse>>("/users/me");
      return data.data;    
};


// _______________________ Update My Profile Data __________________________
// only for username, bio and profilePicture
export const updateMyProfile = async (payload: UpdateProfilePayload): Promise<void> => {
    const formData = new FormData(); 
    if (payload.username !== undefined) formData.append("username", payload.username); 
    if (payload.bio !== undefined) formData.append("bio", payload.bio);  //"" is valid, clears the bio 
    if (payload.profilePicture) formData.append("profilePicture", payload.profilePicture); 

    await api.put("/users/me", formData, {
        headers: {"Content-Type": "multipart/form-data"}, 
    });
};


// _____________________ Update My Password ___________________________
export const updatePassword = async (payload: UpdatePasswordPayload): Promise<void> => {
    await api.put("/users/me/password", payload); 
}; 

// ______________________ Update Notification Preferences ___________________
export const updateNotificationPreferences = async (
    payload: NotificationPreferences 
): Promise<void> => {
    await api.put("/users/me/notifications", payload);
}; 

// ______________________ Update Theme Preferences ________________________
export const updatePreferences = async (
  payload: { theme?: Theme; language?: string }
): Promise<{ theme: string; language: string }> => {
  const { data } = await api.put<
    ApiResponse<{ preferences: { theme: string; language: string } }>
  >("/users/me/preferences", payload);
  return data.data.preferences;
};



// ___________________ Submit Role Request _________________________
export type RequestableRole = "moderator" | "admin"

export const submitRoleRequest = async (p:{
     userId: string; 
     role: RequestableRole; 
     message: string; 
}): Promise<void> => {
    await api.post("/reports", {
        type: "account", 
        account: p.userId, 
        reason: `[ROLE REQUEST: ${p.role}] ${p.message}`, //backend max is 500 total
    });
};

// ___________________ Submit Permission Requst __________________________
// POST /reports, permission self-report
export const submitPermissionRequest = async (p: {
    userId: string; 
    permissions: Permission[];
    message: string;
}): Promise<void> => {
    await api.post("/reports", {
        type: "account", 
        account: p.userId, 
        reason: `[PERMISSION REQUEST: ${p.permissions.join(", ")}] ${p.message}`
    })
}







