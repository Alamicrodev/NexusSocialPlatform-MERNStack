import type { Permission } from "@/features/settings/types"; 

export type ReportType = 'post' | 'comment' | 'account' | 'blog'; 
export type ReportStatus = 'pending' | 'reviewing' | 'resolved' | 'dismissed';

export interface ReportMedia {
  url: string; 
  publicId: string; 
  type: "image" | "video" | "audio" | "document"; 
  originalName?: string; 
}

export interface Report {
  _id: string; 
  reporter?: {_id: string; username: string; profilePicture: string}; 
  type: ReportType;
  post?: {_id: string; text: string; media: ReportMedia[]}; 
  comment?: {_id: string; text: string; post?:string}; 
  account?: {_id: string; username: string; profilePicture?:string}; 
  blog?: {_id: string; title: string; slug: string; coverImage?: { url: string; publicId?: string } | null; author?: string; status?: string};
  reason: string; 
  status: ReportStatus; 
  adminMsg?: string; 
  reviewedBy?: {username: string}; 
  createdAt: string; 
}

export interface ReportsResponse {
  reports: Report[]; 
  total: number; 
  page: number; 
  limit: number; 
}

export interface ReportFilters {
  status?: ReportStatus;
  type?: ReportType; 
}

//Matches the PATCH body, which differs from ReportSatus 
export type ReportStatusUpdate = "reviewing" | "resolved" | "dismissed"

export type ParsedRequest = 
   | {kind: "role"; role: string; message: string}
   | {kind: "permission"; permissions: Permission[]; message: string}
   | { kind: "republish"; blogId: string; message: string };    //for an archived blog 
   
  

export interface CreateReportPayload {
  type: ReportType
  post?: string
  comment?: string
  account?: string
  blog?: string
  reason: string
}