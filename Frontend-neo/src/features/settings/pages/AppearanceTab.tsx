import { useState } from "react"; 
import { Moon, Sun } from "lucide-react"; 
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils"; 
import {applyTheme, getStoredTheme, resolveTheme, type Theme} from "@/lib/theme"; 
import { useMyProfile } from "../hooks/useMyProfile";
import  { useUpdatePreferences }  from "../hooks/useUpdatePreferences"; 


// change background Theme page in settings

const OPTIONS: {value: Theme; label: string; icon: typeof Sun}[] = [
     {value: "light", label: "Light", icon: Sun}, 
     {value: "dark", label: "Dark", icon: Moon }, 
];


export function AppearanceTab() {
    const { data: profile } = useMyProfile();
    const [optimisticTheme, setOptimisticTheme] = useState<Theme | null>(null);
    const theme: Theme =
        optimisticTheme ?? (profile ? resolveTheme(profile.user.preferences.theme) : getStoredTheme());
    const {mutate} = useUpdatePreferences(); 

    const choose = (next: Theme) => {
        if (next === theme) return; 
        const previous = theme; 
        setOptimisticTheme(next); 
        applyTheme(next); //instantly changes the theme, no waiting on the network

        mutate(
            {theme: next}, 
            {
                onSuccess: () => {
                    setOptimisticTheme(null);
                },
                onError: () => {
                    applyTheme(previous); 
                    setOptimisticTheme(null); 
                },
            }
        );
    }; 

    return ( 
       <div className="space-y-4">
        <div>
            <h2 className="text-lg font-semibold">Appearance</h2>
            <p className="text-sm text-muted-foreground">Choose how Nexus looks to you.</p>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:max-w-sm">
            {OPTIONS.map(({ value, label, icon: Icon }) => (
            <Button
                key={value}
                type="button"
                variant="outline"
                onClick={() => choose(value)}
                className={cn(
                "h-20 flex-col gap-2 hover:cursor-pointer",
                theme === value && "border-primary ring-2 ring-primary/30"
                )}
              
            >
                <Icon className="h-5 w-5" />
                {label}
            </Button>
            ))}
        </div>
      </div>
    )
} 