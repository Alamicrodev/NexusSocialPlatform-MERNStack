import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppSelector } from "@/app/hooks";
import { useMyProfile } from "@/features/settings/hooks/useMyProfile";
import { useUpdatePreferences } from "@/features/settings/hooks/useUpdatePreferences";
import { applyTheme, getStoredTheme, resolveTheme, type Theme } from "@/lib/theme";

export function ThemeToggle() {
  const user = useAppSelector((state) => state.auth.user);
  const { data: profile } = useMyProfile();
  const update = useUpdatePreferences();
  const [theme, setTheme] = useState<Theme>(() => getStoredTheme());

  useEffect(() => {
    if (profile) setTheme(resolveTheme(profile.user.preferences.theme));
  }, [profile]);

  const toggle = () => {
    const previous = theme;
    const next: Theme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    applyTheme(next);
    if (user) update.mutate({ theme: next }, { onError: () => { setTheme(previous); applyTheme(previous); } });
  };

  return (
    <Button type="button" variant="ghost" size="icon" aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`} title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`} onClick={toggle} disabled={update.isPending}>
      {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </Button>
  );
}
