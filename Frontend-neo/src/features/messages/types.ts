

export type MediaType = "image" | "video" | "audio" | "document";


export interface MessageMedia {
     url: string; 
     publicId: string; 
     type: MediaType; 
    }


export interface MessageLocation {
  lat: number
  lng: number
}


export interface ConversationParticipant {
     _id: string; 
     username: string; 
     profilePicture: string; 
    }


export interface Message { 
    _id: string; 
    sender: string; 
    content: string; 
    media?: MessageMedia; 
    location?: MessageLocation; 
    read: boolean; 
    createdAt: string; 
    }


export interface LastMessage {
     content: string; 
     sender: string; 
     createdAt: string; 
    }


export interface Conversation {
     _id: string; 
     participants: ConversationParticipant[]; 
     lastMessage?: LastMessage; 
     unreadCount: number; 
     updatedAt: string; 
    }


export interface ConversationsResponse {
     conversations: Conversation[]; 
     total: number; 
     page: number; 
     limit: number; 
    }


export interface MessagesResponse {
     messages: Message[]; 
     total: number; 
     page: number; 
     limit: number; 
    }


export interface SendMessagePayload {
     content?: string; 
     location?: MessageLocation; 
     media?: File; 
    }


export interface SendMessageResponseData {
     message: Message; 
    }


export interface UnreadCountResponseData {
     unreadCount: number; 
    }