import {api} from "@/lib/axios"
import type { ApiResponse } from "@/types/api"


export interface MySubscription {
    isSubscribed: boolean; 
    subscription?: {id: string; status: string} 
    current_period_end: number | string; 
}

// ____________________________ One Time Donation ____________________________________
// POST /payments/donate, returns the stripe checkout url 
export const createDonationSession = async (amount: number): Promise<string> => {
    const {data} = await api.post<ApiResponse<{url: string}>>("/payments/donate", {amount});
    return data.data.url;
}; 


// ___________________________ Subscribe for montly payments __________________________
// POST /payments/subscribe 
export const createSubscriptionSession = async (priceId: string): Promise<string> => {
    const {data} = await api.post<ApiResponse<{url: string}>>("/payments/subscribe", {priceId});
    return data.data.url; 
}


// ________________________ Get my Subscription details _______________________
// GET /payments/subscribe/me 
export const getMySubscription = async (): Promise<MySubscription> => {
    const { data } = await api.get<ApiResponse<MySubscription>>("/payments/subscribe/me");
    return data.data; 
} 

// ________________________ Cancel Subscription _______________________________
// POST /payments/subscribe/cancel 
export const cancelSubscription = async (subscriptionId: string): Promise<void> => {
    await api.post("/payments/subscribe/cancel", {subscriptionId});
}; 



