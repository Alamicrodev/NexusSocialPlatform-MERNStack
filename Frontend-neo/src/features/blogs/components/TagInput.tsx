import { useState } from "react";
import { X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

export function TagInput({ value, onChange, max = 10 }: {
  value: string[];
  onChange: (tags: string[]) => void;
  max?: number;
}) {
  const [draft, setDraft] = useState("");
  const full = value.length >= max;

  const commit = () => {
    const tag = draft.trim().toLowerCase().replace(/^#/, "");
    setDraft("");
    if (tag && !value.includes(tag) && !full) onChange([...value, tag]);
  };

  return (
    <div className="space-y-2">
      {value.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {value.map((t) => (
            <Badge key={t} variant="secondary" className="gap-1">
              {t}
              <button type="button" className="hover:cursor-pointer" aria-label={`Remove ${t}`} onClick={() => onChange(value.filter((x) => x !== t))}>
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
      <Input
        value={draft}
        disabled={full}
        placeholder={full ? `Limit of ${max} tags reached` : "Add a tag, then press Enter"}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            commit();
          }
        }}
      />
    </div>
  );
}