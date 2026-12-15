
export type Role = "user" | "moderator" | "admin";
export type Permission =
  | "comment:media"
  | "blog:write"
  | "post:story"
  | "go:live"
  | "create:poll";


//for myprofile settings
export interface MyUser {
  _id: string; 
  username: string;
  email: string; 
  profilePicture: string; 
  bio: string; 
  role: Role; 
  isVerified: boolean; 
  isBanned: boolean; 
  permissions: Permission[]; 
  referralCount: number; 
  notifications: NotificationPreferences; 
  preferences: {theme: "light" | "dark"; language: string };
  stripeSubscriptionId?: string; 
  createdAt: string; 
  updatedAt: string; 
}


export interface UpdateProfilePayload {
  username?: string; 
  bio?: string; 
  profilePicture?: File;
}

export interface UpdatePasswordPayload {
  currentPassword: string; 
  newPassword: string;  // min 8, at least one uppercase 
  confirmNewPassword: string;
}

export interface NotificationPreferences {
  email: boolean; 
  push: boolean;
}


export interface MyProfileResponse {
  user: MyUser; 
  hasPassword: boolean;
  followersCount: number; 
  followingCount: number;
}