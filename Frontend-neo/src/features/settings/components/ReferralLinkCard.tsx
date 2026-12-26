import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ReferralLinkCardProps {
  username: string;
  referralCount: number;
}

export function ReferralLinkCard({ username, referralCount }: ReferralLinkCardProps) {
  const [copied, setCopied] = useState(false);
  const referralUrl = `${window.location.origin}/signup?ref=${encodeURIComponent(username)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(referralUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API may be unavailable in non-HTTPS contexts
    }
  };

  return (
    <div className="space-y-2 rounded-xl border p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-medium">Your referral link</p>
        <span className="text-xs text-muted-foreground">
          {referralCount} verified {referralCount === 1 ? "referral" : "referrals"}
        </span>
      </div>
      <p className="text-xs text-muted-foreground">
        Share this link with friends. Referrals are counted once they verify their email.
      </p>
      <div className="flex items-center gap-2">
        <Input value={referralUrl} readOnly className="text-xs" aria-label="Referral link" />
        <Button type="button" variant="outline" size="sm" onClick={handleCopy} className="hover:cursor-pointer">
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          <span className="ml-1.5">{copied ? "Copied" : "Copy"}</span>
        </Button>
      </div>
    </div>
  );
}
