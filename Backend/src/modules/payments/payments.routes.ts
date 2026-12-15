import { Router } from "express"
import express from "express"
import {
  createDonationCheckout,
  createSubscriptionCheckout,
  getUserSubscription,
  cancelSubscription, 
  getSessionStatus,
  stripeWebhook,
} from "./payments.controller"
import {verifyJWT} from "../../middleware/auth.middleware"

const router = Router()

// ─── Webhook — must be raw body before express.json() parses it ────────────
// The express.raw({ type: "application/json" }) middlware on this route ensures Stripe gets the raw body it needs for signature verification. 
// This basically is the replacement middlware for express.json(), which we disabled for this specific route.
router.post(
  "/webhook",
  express.raw({ type: "application/json" }),  // raw body needed for Stripe signature verification
  stripeWebhook
)

// ─── Protected payment routes ──────────────────────────────────────────────
router.use(verifyJWT)
router.post("/donate", createDonationCheckout)
router.post("/subscribe", createSubscriptionCheckout)
router.post("/subscribe/cancel", cancelSubscription)
router.get("/subscribe/status", getSessionStatus)
router.get("/subscribe/me", getUserSubscription)   //get subscription status

export default router