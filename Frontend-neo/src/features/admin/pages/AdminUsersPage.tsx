import { type Role } from "@/features/settings/types";
import { getErrorMessage } from "@/lib/errors";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useAdminUsers, useUpdateUserRole } from "../hooks/useAdmin";
import { REQUESTABLE_PERMISSIONS, PERMISSION_META } from "@/features/settings/constants/permissions";
import { useUpdateUserPermissions } from "../hooks/useAdmin";
import { Checkbox } from "@/components/ui/checkbox";
import { useBanUser, useUnbanUser } from "../hooks/useAdmin";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useSearchParams } from "react-router-dom";
import { useDebounce } from "@/hooks/useDebounce";
import { useAppSelector } from "@/app/hooks";
import { useIntersectionObserver } from "@/hooks/useIntersectionObserver";
import { Search } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import type { AdminUser } from "../types";
import type { Permission } from "@/features/settings/types";



const ROLES: Role[] = ["user", "moderator", "admin"]; 
const cap = (s:string) => s[0].toUpperCase() + s.slice(1); 

const sameSet = (a:string[], b:string[]) => a.length === b.length && a.every((x) => b.includes(x)); 

function RoleSection({user, locked}: {user:AdminUser; locked: boolean }) {
    const [role, setRole] = useState<Role>(user.role); 
    const {mutate, isPending, error } = useUpdateUserRole(); 
    
    return (
        <section className="space-y-2"> 
           <h4 className="text-sm font-medium">Role</h4>
           <div className="flex flex-wrap gap-2" > 
              {ROLES.map((r) => (
                  <Button key={r} size="sm" type="button" disabled={locked} className="hover:cursor-pointer"
                    variant={role === r ? "default" : "outline"} onClick={() => setRole(r)}>
                    {cap(r)}
                  </Button>
              )) }
            </div> 
            {error && <p className="text-sm text-destructive">{getErrorMessage(error)}</p>}
            <Button size="sm" disabled={locked || role === user.role || isPending} className="hover:cursor-pointer"
              onClick={() => mutate({username: user.username, role})} > 
                {isPending? "Saving...": "Save role"}
            </Button> 
        </section> 
    ); 
}


function PermissionsSection({user, locked}: {user: AdminUser; locked: boolean}) {
    const editable = user.permissions.filter((p) => REQUESTABLE_PERMISSIONS.includes(p)); 
    // permissions the UI doesn't expose yet (future ones) are preserved, never dropped

    const preserved = user.permissions.filter((p) => !REQUESTABLE_PERMISSIONS.includes(p)); 
    const [selected, setSelected] = useState<Permission[]>(editable);
    const {mutate, isPending, error} = useUpdateUserPermissions(); 

    const toggle = (p: Permission) => 
        setSelected((prev) => (prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]));

    return (
        <section className="space-y-2"> 
            <h4 className="text-sm font-medium"> Permissions </h4>
            <div className="space-y-2"> 
                {REQUESTABLE_PERMISSIONS.map((p) => (
                     <label key={p} className="flex items-center gap-3 text-sm hover:cursor-pointer"> 
                        <Checkbox checked={selected.includes(p)} disabled={locked} onCheckedChange={() => toggle(p)} />
                              {PERMISSION_META[p].label} 
                     </label>  
                ))}
            </div>
            {error && <p className="text-sm text-destructive">{getErrorMessage(error)} </p>} 
            <Button size="sm" disabled={locked || sameSet(selected, editable) || isPending} 
                    onClick={() => mutate({username: user.username,  permissions:[...preserved, ...selected]  })}  className="hover:cursor-pointer"> 
                        {isPending ? "Saving..." : "Save permissions" }
            </Button>
        </section>
    );
}


function BanSection({user, locked}: {user: AdminUser; locked: boolean}) {
    const [reason, setReason] = useState(""); 
    const ban = useBanUser(); 
    const unban = useUnbanUser();
    const error = ban.error ?? unban.error; 

    return (
          <section className="space-y-2">
              <h4 className="text-sm font-medium">Account Status</h4>
              {user.isBanned? (
                 <Button size="sm" variant="outline" disabled={locked || unban.isPending} 
                   onClick={() => unban.mutate(user.username)} className="hover:cursor-pointer"> 
                       {unban.isPending ? "Unbanning..." : "Unban user"}
                 </Button>
              ) :  (
                 <div className="flex gap-2" >
                    <Input placeholder="Reason for ban (required)" value={reason}  
                      onChange={(e) => setReason(e.target.value)} disabled={locked} /> 
                    <Button size="sm" variant="destructive" className="shrink-0 hover:cursor-pointer"
                       disabled={locked || !reason.trim() || ban.isPending} 
                       onClick={() => ban.mutate({username: user.username, reason: reason.trim()})}> 
                        {ban.isPending ? "Banning..." : "Ban"}
                    </Button>
                 </div>
              )}
                 {error && <p className="text-sm text-destructive">{getErrorMessage(error)}</p>}
          </section>
    );
}


function UserCard({user, isSelf}: {user: AdminUser; isSelf: boolean}) {
   const [open, setOpen] = useState(false); 

   return (
       <article className="overflow-hidden rounded-2xl border border-border/75 bg-card shadow-sm transition-shadow duration-200 hover:shadow-md" >
           <button type="button" onClick={() => setOpen((o) => !o)} 
              aria-expanded={open} aria-controls={`admin-user-controls-${user._id}`} className="flex min-h-[76px] w-full flex-wrap items-center gap-3 p-4 text-left transition-colors hover:bg-muted/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:flex-nowrap" > 
             <Avatar className="h-11 w-11 ring-1 ring-border/70"> 
                <AvatarImage src={user.profilePicture} alt={user.username} />
                <AvatarFallback>{user.username.slice(0,2).toUpperCase()} </AvatarFallback>    
             </Avatar> 
             <div className="min-w-0 flex-1" >
                <p className="truncate text-sm font-semibold tracking-tight">@{user.username}</p>
                <p className="truncate text-xs text-muted-foreground">{user.email}</p> 
             </div>
             <div className="flex shrink-0 gap-1.5" > 
                 <Badge variant="outline">{cap(user.role)}</Badge>
                 {user.isBanned ? <Badge variant="destructive">Banned</Badge> : <Badge variant="secondary" className="bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">Active</Badge>}
                 {!user.isVerified && <Badge variant="secondary">Unverified</Badge>}
             </div> 
           </button>  

           {open && (
               //keyed on server values so the editors reset after a successful save
               <div id={`admin-user-controls-${user._id}`} key={`${user.role}|${user.permissions.join()}|${user.isBanned}`}
                  className="grid gap-4 border-t border-border/70 bg-muted/15 p-4 lg:grid-cols-2"> 
                  {isSelf && (
                    <p className="text-sm text-muted-foreground"> 
                         You can't change your own role or ban yourself. 
                    </p>
                  )}  
                  <RoleSection user={user} locked={isSelf} /> 
                  <PermissionsSection user={user} locked={isSelf} /> 
                  <BanSection user={user} locked={isSelf} /> 
                </div>
           )}        
       </article>
   );
}


export function AdminUsersPage() {
    const [params] = useSearchParams();  
    const [q, setQ] = useState(params.get("q") ?? "") //search query
    const debounced = useDebounce(q, 400); 
    const selfId = useAppSelector((s) => s.auth.user?._id); 

    const {data, isLoading, isError, fetchNextPage, hasNextPage, isFetchingNextPage} =
     useAdminUsers(debounced.trim()); 

    const loadMoreRef = useIntersectionObserver({
        onIntersect: fetchNextPage, 
        enabled: !!hasNextPage && !isFetchingNextPage, 
    })
    
    const users = data?.pages.flatMap((p) => p.users) ?? []; 
    const total = data?.pages[0]?.total; 

    return (
        <div className="space-y-5">
            <div className="flex justify-end">
            <div className="relative w-full sm:max-w-sm">
               <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /> 
               <Input aria-label="Search users" className="h-11 rounded-xl border-border/75 bg-card pl-10" placeholder="Search name or username" value={q}
                 onChange={(e) => setQ(e.target.value)}  />
            </div>

            </div>
            {total !== undefined && <div className="flex items-center gap-2 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border/70" /><span className="rounded-full bg-muted px-2.5 py-1 font-medium tabular-nums">{total} {total === 1 ? "user" : "users"}</span></div>}

            {isLoading && (
                <div className="space-y-2">
                    {/* create an mock array of length 4 with undefined elements for each element show a skeleton */}
                    {Array.from({length: 4}).map((_, i)=> <Skeleton key={i}  className="h-[76px] w-full rounded-2xl" /> )} 
                </div> 
            )}

            {isError && <p className="text-sm text-muted-foreground">Couldn't load users.</p>}
            {!isLoading && !isError && users.length === 0 && (
                <p className="py-10 text-center text-sm text-muted-foreground">No users found.</p>
            )}

            <div className="space-y-2">
                {users.map((u) => <UserCard key={u._id} user={u} isSelf={u._id === selfId} />)}
            </div>
            
            {hasNextPage && (
                <div ref={loadMoreRef} className="flex justify-center py-4">
                    {isFetchingNextPage && <Skeleton className="h-4 w-24" />}
                </div> 
            )}
        </div>
    );

}





