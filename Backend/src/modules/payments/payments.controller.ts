import { Request, Response } from "express"
import asyncWrapper from "../../utils/asyncWrapper"
import ApiResponse from "../../utils/apiResponse"
import ApiError from "../../utils/apiError"
import {
  createDonationCheckoutService,
  createSubscriptionCheckoutService,
  getUserSubscriptionService,
  cancelSubscriptionService,
  getSessionStatusService,
  handleWebhookService,
} from "./payments.service"

// ─── Create donation checkout ──────────────────────────────────────────────
export const createDonationCheckout = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const { amount } = req.body
  const result = await createDonationCheckoutService(
    amount,
    req.user!._id,
    req.user!.username
  )
  // return URL — frontend redirects to it
  res.status(200).json(new ApiResponse(200, "Checkout session created", result))
})

// ─── Create subscription checkout ─────────────────────────────────────────
export const createSubscriptionCheckout = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const { priceId } = req.body
  const result = await createSubscriptionCheckoutService(
    priceId,
    req.user!._id,
    req.user!.username
  )
  res.status(200).json(new ApiResponse(200, "Checkout session created", result))
})


// __ Get session status ___________________________________________________
export const getSessionStatus = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const { sessionId } = req.query as { sessionId: string }    //received in callback url 
  if (!sessionId) throw new ApiError(400, "Session ID is required")
  const result = await getSessionStatusService(sessionId)
  res.status(200).json(new ApiResponse(200, "Subscription status fetched", result))
})

// __ Get Subscription status _______________________________________________
export const getUserSubscription = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const result = await getUserSubscriptionService(req.user!._id)
  res.status(200).json(new ApiResponse(200, "Subscription status fetched", result))
})

// __ Cancel subscription _____________________________________________________
export const cancelSubscription = asyncWrapper(async (req: Request, res: Response): Promise<void> => {
  const userId = req.user!._id
  if (!userId) throw new ApiError(400, "Unauthenticated")
  const result = await cancelSubscriptionService(userId)
  res.status(200).json(new ApiResponse(200, result.message, {}))
})

// ─── Stripe webhook ────────────────────────────────────────────────────────
// note: must use raw body — not parsed JSON
export const stripeWebhook = async (req: Request, res: Response): Promise<void> => {
  const signature = req.headers["stripe-signature"] as string

  try {
    await handleWebhookService(req.body, signature)
    res.status(200).json({ received: true })
  } catch (err: any) {
    res.status(400).json({ error: err.message })
  }
}