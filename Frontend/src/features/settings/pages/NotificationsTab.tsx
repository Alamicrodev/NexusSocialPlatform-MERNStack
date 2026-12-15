import { useMyProfile } from "../hooks/useMyProfile";
import { useUpdateNotificationPreferences } from "../hooks/useUpdateNotificationPreferences";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";


export function NotificationsTab() {
    const {data, isLoading} = useMyProfile(); 
    const {mutate} = useUpdateNotificationPreferences(); 

    if (isLoading || !data) return <Skeleton className="h-24 w-full max-w-md" />; 
    const {notifications} = data.user; 

    return (
        <div className="max-w-md space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Notifications</h2>
        <p className="text-sm text-muted-foreground">Choose how Nexus keeps you in the loop.</p>
      </div>

      <div className="flex items-center justify-between gap-4 rounded-lg border p-4">
        <div>
          <p className="text-sm font-medium">Email notifications</p>
          <p className="text-sm text-muted-foreground">Get an email for likes, comments, follows and mentions.</p>
        </div>
        <Switch 
          checked={notifications.email}
          onCheckedChange={(checked) => mutate({email: checked, push: notifications.push })}
          className="hover:cursor-pointer"
          />

        </div> 
       </div>
    )



}