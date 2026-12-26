import { useState, useEffect } from "react";
import { useDonate, useSubscribe, useMySubscription, useCancelSubscription } from "../hooks/usePayments";
import { useSearchParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Heart } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { getErrorMessage } from "@/lib/errors";
import { cn } from "@/lib/utils";

// Support the dev page in settings 
// allows one time donation 
// or monthly supporting subscripton donations (creating, and canceling them ) 

const PRESETS = [5,10,25];      //donation presets
const PRICE_ID = import.meta.env.VITE_STRIPE_PRICE_ID as string | undefined; 


export function SupportTab() {
  const [amount, setAmount] = useState<number>(10);   //donation ammount 
  const [custom, setCustom] = useState("");           //custom ammount input state
  const [confirmCancel, setConfirmCancel] = useState(false);    

  const donate = useDonate(); 
  const subscribe = useSubscribe(); 
  const cancel = useCancelSubscription(); 
  const {data: sub, isLoading } = useMySubscription(); 
  
  const finalAmount = custom ? Number(custom) : amount; 
  const validAmount = Number.isFinite(finalAmount) && finalAmount >= 1 && finalAmount <= 10000; 
  
  const goToCheckout = (url: string) => {window.location.href = url; }; 
   
  //after checkout handlers 
  const [params] = useSearchParams()
  const checkout = params.get("checkout")
  const queryClient = useQueryClient()

    useEffect(() => {
      if (checkout === "success") {
        queryClient.invalidateQueries({ queryKey: ["subscription"] }) // use your useMySubscription key
      }
    }, [checkout, queryClient])

    



  return (
       <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="font-heading text-2xl font-bold">Support the developer</h2>
        <p className="text-sm text-muted-foreground">Nexus is built in the open. Thank you for helping keep it going.</p>
      </div>

      {/* dealing with donation success or cancel  */}
      {checkout === "success" && (
        <p className="text-sm text-green-600 dark:text-green-400">Transaction Successful, Thank you for your support!</p>
      )}
      {checkout === "cancelled" && (
        <p className="text-sm text-muted-foreground">Checkout cancelled. You weren't charged.</p>
      )}



      {/* One-time donation */}
      <section className="space-y-4 rounded-2xl border bg-background p-4 sm:p-6">
        <div><h3 className="font-heading text-lg font-bold">One-time donation</h3><p className="mt-1 text-sm text-muted-foreground">Choose an amount that works for you.</p></div>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <Button
              key={p}
              type="button"
              variant="outline"
              className={cn("hover:cursor-pointer", !custom && amount === p && "border-primary ring-2 ring-primary/30")}
              onClick={() => { setAmount(p); setCustom(""); }}
            >
              ${p}
            </Button>
          ))}
          <Input
            type="number"
            min={1}
            max={10000}
            placeholder="Custom"
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            className="w-28"
          />
        </div>
        {donate.error && <p className="text-sm text-destructive">{getErrorMessage(donate.error)}</p>}
        <Button
          disabled={!validAmount || donate.isPending}
          onClick={() => donate.mutate(finalAmount, { onSuccess: goToCheckout })}
          className="hover:cursor-pointer"
        >
          <Heart className="mr-2 h-4 w-4" />
          {donate.isPending ? "Redirecting…" : `Donate $${validAmount ? finalAmount : "—"}`}
        </Button>
      </section>

      {/* Subscription */}
      <section className="space-y-4 rounded-2xl border bg-background p-4 sm:p-6">
        <div><h3 className="font-heading text-lg font-bold">Monthly support</h3><p className="mt-1 text-sm text-muted-foreground">Keep the project moving with a recurring pledge.</p></div>
        {isLoading ? (
          <Skeleton className="h-16 w-full" />
        ) : sub?.isSubscribed && sub.subscription ? (
          <div className="space-y-3 rounded-xl border p-4">
            <p className="text-sm">
              Status: <span className="font-medium">{sub.subscription.status}</span>
            </p>
            <p className="text-sm text-muted-foreground">
              Next donation on{" "}
              {new Date(Number(sub.current_period_end) * 1000).toLocaleDateString()}
            </p>
            {cancel.error && <p className="text-sm text-destructive">{getErrorMessage(cancel.error)}</p>}
            {confirmCancel ? (
              <div className="flex gap-2">
                <Button
                  variant="destructive"
                  size="sm"
                  disabled={cancel.isPending}
                  className="hover:cursor-pointer"
                  onClick={() => cancel.mutate(sub.subscription!.id, { onSuccess: () => setConfirmCancel(false) })}
                >
                  {cancel.isPending ? "Cancelling…s" : "Yes, cancel"}
                </Button>
                <Button variant="ghost" size="sm" className="hover:cursor-pointer" onClick={() => setConfirmCancel(false)}>Keep it</Button>
              </div>
            ) : (
              <Button variant="outline" size="sm"  className="hover:cursor-pointer" onClick={() => setConfirmCancel(true)}>
                Stop Pledge
              </Button>             
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {subscribe.error && <p className="text-sm text-destructive">{getErrorMessage(subscribe.error)}</p>}
            <Button 
              className="hover:cursor-pointer"
              variant="outline"
              disabled={!PRICE_ID || subscribe.isPending}
              onClick={() => PRICE_ID && subscribe.mutate(PRICE_ID, { onSuccess: goToCheckout })}
            >
              {subscribe.isPending ? "Redirecting…" : "Pledge 5$ Monthly"}
            </Button>
            {!PRICE_ID && (
              <p className="text-xs text-muted-foreground">Set VITE_STRIPE_PRICE_ID to enable subscriptions.</p>
            )}
          </div>
        )}
      </section>
    </div>

  )


}
