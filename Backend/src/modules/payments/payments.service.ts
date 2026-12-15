import Stripe from "stripe"
import ApiError from "../../utils/apiError"
import User from "../../models/User.model"
import { IUser } from "../../types/models.types"
import { IUserAuth } from "../../types/express"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string)  //as string bcz env vars can be undefined too 

interface CreateCheckoutResult {
  url: string  // Stripe hosted checkout URL
}

interface MessageResult {
    message: string    //returns the message 
}
const getDonationReturnUrl = (query: string): string => {
  const clientUrl = process.env.CLIENT_URL
  if (!clientUrl) throw new ApiError(500, "CLIENT_URL is not configured")

  return `${clientUrl.replace(/\/+$/, "")}/settings/donate?${query}`
}

// ─── Create one time donation checkout session ─────────────────────────────
export const createDonationCheckoutService = async (
  amount: number,  // in dollars
  userId: string,
  username: string
): Promise<CreateCheckoutResult> => {
  if (amount < 1) throw new ApiError(400, "Minimum donation is $1")
  if (amount > 10000) throw new ApiError(400, "Maximum donation is $10,000")

  const session = await stripe.checkout.sessions.create({    //Please create a payment page for this donation, and give me a URL where I can send the user.
    // payment_method_types: ["card"],                   //Only allow card payments, tripe may add, apple pay, google pay if you allow in yoru stripe settings. //Umm stripe gave an error, so i commented this out, its essentially that stripe wants to manage it itself.
    line_items: [                                     //list of products 
      {                                              
        price_data: {                                 //Instead of using a pre-created Stripe Product, you're saying: "Create this product just for this payment"
          currency: "usd",
          product_data: {  
            name: "Nexus Donation",
            description: `Donation from ${username}`,
            tax_code: "txcd_10000000",   // general digital goods
          },
          unit_amount: amount * 100,  // Stripe uses cents
        },
        quantity: 1,                                  //quantity of the product
      },
    ],
    mode: "payment",                                  // "payment", "subscription", and "setup" for setting up a card only.
    success_url: getDonationReturnUrl("checkout=success&session_id={CHECKOUT_SESSION_ID}"),      //frontend success url, that stripe will redirect with session_id
    cancel_url: getDonationReturnUrl("checkout=cancelled"),        //front-end cancel url                              
    metadata: {
      userId,                        //userinfo
      username,                      //stripe stores it and then sends it in the webhook, with which backend knows about payment.
      type: "donation",
    },
  })

  if (!session.url) throw new ApiError(500, "Failed to create checkout session")     //incase no session created

  return { url: session.url }
}


// ─── Create subscription checkout session ─────────────────────────────────
export const createSubscriptionCheckoutService = async (      //creates a recurring billing subscription, User pays $10 every month → until canceled
  priceId: string,  // Stripe price ID created in dashboard
  userId: string,
  username: string
): Promise<CreateCheckoutResult> => {
  const session = await stripe.checkout.sessions.create({
    // payment_method_types: ["card"],                      //gives error, thus commented out basically stripe wants to manage payment method itself based on the settings there.
    line_items: [{ price: priceId, quantity: 1 }],          //Unlike above in line item, here we are NOT defining price manually, here we are referencing a pre-created Stripe Price object
    mode: "subscription",
    success_url: getDonationReturnUrl("checkout=success&session_id={CHECKOUT_SESSION_ID}"),      //frontend success url, that stripe will redirect with session_id
    cancel_url: getDonationReturnUrl("checkout=cancelled"),                                         //frontend cancel url 
    metadata: { userId, username, type: "subscription" },     //userinfo, stripe sends it back in the webHook to backend, confirming payment.
  })

  if (!session.url) throw new ApiError(500, "Failed to create checkout session")

  return { url: session.url }
}


// ─── Get session status ───────────────────────────────────────────────
export const getSessionStatusService = async (
  sessionId: string,     //recieved in the callback url in frontend, once a subscription/donation is created.
): Promise<{ status: string; subscriptionId?: string }> => {
  const session = await stripe.checkout.sessions.retrieve(sessionId)

  //if session status is not paid 
  if (session.payment_status !== "paid") {
    throw new ApiError(400, "Payment not completed")   
    }
    
  return {
    status: session.payment_status,
    subscriptionId: session.subscription as string || undefined,   
  }
}

// ─── Get Subscription Status service ───────────────────────────────────────────────
export const getUserSubscriptionService = async (
  userId: string
): Promise<{ isSubscribed: boolean; subscription?: Stripe.Subscription; current_period_end?: string | number}> => {
  const user = await User.findById(userId)   //find user in db
  if (!user) throw new ApiError(404, "User not found")

  // no subscription id stored we return not subscribed     
  if (!user.stripeSubscriptionId) {
    return { isSubscribed: false }
  }

  try {
    // fetch from Stripe to get current status
    const subscription = await stripe.subscriptions.retrieve(user.stripeSubscriptionId)


    // check if actually active
    const isSubscribed = subscription.status === "active" || subscription.status === "trialing"   //subscription is active or in trial period

    // if not active anymore, clear from DB
    if (!isSubscribed) {
      user.stripeSubscriptionId = undefined
      await user.save()
    }

    //ifactive 
    const current_period_end = isSubscribed? subscription.items.data[0].current_period_end : "";

    return { isSubscribed, subscription: isSubscribed ? subscription : undefined, current_period_end }
  } catch (err) {
    // subscription not found on Stripe — clear from DB
    user.stripeSubscriptionId = undefined
    await user.save()
    return { isSubscribed: false }
  }
}


// ─── Cancel subscription ───────────────────────────────────────────────────
export const cancelSubscriptionService = async (
  userId: string
): Promise<MessageResult> => {

    //get user
    const user = await User.findById(userId);   
    if (!user) throw new ApiError(404, "User not found.")

    //getSubscriptionId
    const subscriptionId = user.stripeSubscriptionId
    if (!subscriptionId)  throw new ApiError(400, "User has no active subscription")
    
  try {
      await stripe.subscriptions.cancel(subscriptionId)         //cancel subscription
      // clear from DB immediately — webhook will also do this but good to be safe
      user.stripeSubscriptionId = undefined
      await user.save()

      return { message: "Subscription cancelled successfully" }
  } catch (err) {
    throw new ApiError(400, "Failed to cancel subscription")
  }
}



// ─── Handle webhook ────────────────────────────────────────────────────────
export const handleWebhookService = async (
  payload: Buffer,
  signature: string
): Promise<void> => {
  let event: Stripe.Event

  try {
    // verify webhook came from Stripe
    event = stripe.webhooks.constructEvent(
      payload,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET as string
    )
  } catch (err) {
    throw new ApiError(400, "Invalid webhook signature")
  }

  switch (event.type) {           //event handlers depending on event. 
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session     //get session 
      const { userId, username, type } = session.metadata || {}        //get user data 

      
      //if session status is not paid 
       if (session.payment_status !== "paid") {
          throw new ApiError(400, "Payment not completed")   
       }
    
      if (!userId) {
         throw new ApiError(400, "User ID missing from session metadata")
       }
   
       //get user
       const user = await User.findById(userId);   
       if (!user) throw new ApiError(404, "Failed to find user")
  
  
       //to prevent multiple updates when user keeps refreshing the page
       if (           
        session.subscription &&                               //make sure that the session is a subscription
        user.stripeSubscriptionId !== session.subscription    //make sure that user.stripeSessionId is already not set to same 
       ) {
        user.stripeSubscriptionId = session.subscription as string    //update User with stripe subscription Id.
        await user.save()
       }
  

      console.log(`Payment completed: ${type} from ${username} (${userId})`)


      // here you could:
      // → save donation to DB
      // → send thank you email
      // → give donor a special badge
      // → update subscription status
      break
    }

    case "customer.subscription.deleted": {                             
      // subscription cancelled
      const subscription = event.data.object as Stripe.Subscription      //get subscription data
      
      const user = await User.findOne({stripeSubscriptionId: subscription.id})
       
      if (user) {
         user.stripeSubscriptionId = undefined   //clear Subscription Id in db
         await user.save()                       //save user.
        }                     

      console.log("Subscription cancelled:", subscription.id)            
      break
    }

    default:
      console.log(`Unhandled webhook event: ${event.type}`)
  }
}