import type {Permission, Role} from "@/features/settings/types"

//refine these after updating the swagger docs

export interface AdminUser  {
      _id: string; 
      username: string;
      email: string; 
      profilePicture: string; 
      bio: string; 
      role: Role; 
      permissions: Permission[]; 
      isVerified: boolean; 
      isBanned: boolean; 
      referralCount: number; 
      createdAt: string; 
      updatedAt: string; 
 }


export interface AdminUsersResponse {
     users: AdminUser[]; 
     total: number; 
     page: number;
     limit: number; 
}
    