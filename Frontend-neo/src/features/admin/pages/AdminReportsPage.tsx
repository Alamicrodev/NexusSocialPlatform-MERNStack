import { useEffect, useState} from "react"; 
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button"; 
import { Skeleton } from "@/components/ui/skeleton"; 
import { useUpdateReportStatus, useDeleteReport} from "@/features/reports/hooks/useReports";
import { parseRequest } from "@/features/reports/utils/parseRequest";
import { Textarea } from "@/components/ui/textarea";
import { getErrorMessage } from "@/lib/errors";
import { useIntersectionObserver } from "@/hooks/useIntersectionObserver";
import { useAppSelector } from "@/app/hooks";
import { ReportCard } from "@/features/reports/components/ReportCard";
import { useReports } from "@/features/reports/hooks/useReports";
import type { ReportType, ReportStatus } from "@/features/reports/types";
import type { Report } from "@/features/reports/types";



const TYPE_OPTIONS: {value?: ReportType; label: string}[ ] = [
    {label: "All"}, {value: "post", label: "Posts"}, { value: "comment", label: "Comments"}, 
    {value: "account", label: "Accounts" }, {value:"blog", label: "Blogs"}, 
]; 

const STAUS_OPTIONS: {value?: ReportStatus; label: string}[] = [
    {label: "All"}, {value: "pending", label: "Pending"}, {value: "reviewing", label: "Reviewing"}, 
    {value: "resolved", label: "Resolved"}, {value: "dismissed", label: "Dismissed"}, 
]; 

//Generic function for showing filter buttons based on type and status 
function FilterChips<T extends string>({label, options, value, onChange }: {
    label: string; 
    options: {value? : T; label: string}[]; 
    value?: T; 
    onChange: (v?: T) => void;
}) {
    return (
       <div className="flex flex-wrap items-center gap-2"> 
          <span className="w-14 text-xs text-muted-foreground">{label}</span> 
        {options.map((o) => (
            <Button
              key={o.label} 
              size="sm"
              variant={value === o.value ? "default": "outline"}
              onClick={() => onChange(o.value)} 
              aria-pressed={value === o.value}
              className="h-8 rounded-xl px-3 text-xs hover:cursor-pointer"
              >
              {o.label}
            </Button>
        ))}
       </div>
    );
}


function ReportActions({report, isAdmin}: {report: Report; isAdmin: boolean}) {
    const [msg, setMsg] = useState(""); 
    const [confirmDelete, setConfirmDelete] = useState(false); 
    const update = useUpdateReportStatus(); 
    const remove = useDeleteReport(); 
    
    const open = report.status === "pending" || report.status === "reviewing"; 
    const request = parseRequest(report); 
    
    const send = (status: "reviewing" | "resolved" | "dismissed") => {
        update.mutate({reportId: report._id, status, adminMsg: msg.trim() || undefined });
    }

    const busy = update.isPending || remove.isPending

    return ( 
        <div className="space-y-3 pt-2 "  >
           { request && request.kind !== "republish" && (
              isAdmin ? (

                <Link   
                to={`/admin/users?q=${report.reporter?.username?? ""}`}
                className="block text-sm font-medium nexus-accent hover:underline hover:cursor-pointer pl-2" > 
                   Manage this user →
                </Link>  
           ) : (
             <p className="text-xs text-muted-foreground"> Only admins can change roles and permissions.</p>
           )
           )}

           {open && (
             <>
              <Textarea
                rows={2}
                maxLength={500}
                placeholder="Optional note the reporter"
                value={msg}
                onChange={(e) => setMsg(e.target.value)}
              /> 
              <div className="flex flex-wrap gap-2"> 
                 {report.status === "pending" && (
                    <Button size="sm" className="hover:cursor-pointer" variant="outline" disabled={busy} onClick={() => send("reviewing")}> 
                        Mark reviewing
                    </Button>
                 )}
                 <Button size="sm" className="hover:cursor-pointer" disabled={busy} onClick={() => send("resolved")}>Resolve</Button> 
                 <Button size="sm" className="hover:cursor-pointer" variant="outline" disabled={busy} onClick={() => send("dismissed")}>Dismiss</Button>
            
              </div>
             </>
           )}

             {isAdmin && (
                    confirmDelete ? (
                        <div className="flex gap-2"> 
                        <Button size="sm" className="hover:cursor-pointer" variant="destructive" disabled={busy} onClick={() => remove.mutate(report._id)}> 
                            yes, delete
                        </Button>
                        <Button size="sm" className="hover:cursor-pointer" variant="ghost" onClick={() => setConfirmDelete(false)}>Cancel</Button>  
                        </div> 
                    ) : (
                        <Button size="sm" className="hover:cursor-pointer" variant="destructive" onClick={() => setConfirmDelete(true)}>Delete report</Button>
                    )
                )}

           

           {(update.error || remove.error) && (
            <p  className="text-sm text-destructive">{getErrorMessage(update.error ?? remove.error)}</p>
           )}
        </div>
    ); 
}

export function AdminReportsPage() {
    const role = useAppSelector((s) => s.auth.user?.role);   //from redux 
    const [params, setParams] = useSearchParams();
    const [type, setType] = useState<ReportType | undefined>(() => params.get("type") === "blog" ? "blog" : undefined); 
    const [status, setStatus] = useState<ReportStatus>(); 
    useEffect(() => { setType(params.get("type") === "blog" ? "blog" : undefined); }, [params]);
  
    const {data, isLoading, isError, fetchNextPage, hasNextPage, isFetchingNextPage} = 
    useReports({type, status}); 
   
    const loadMoreRef = useIntersectionObserver({
        onIntersect: fetchNextPage, 
        enabled: !!hasNextPage && !isFetchingNextPage, 
    }); 

    const reports = data?.pages.flatMap((p) => p.reports) ?? []; 

    return (
         <div className="space-y-5">
            <div className="space-y-3 rounded-2xl border bg-card p-4 sm:p-5"> 
                <FilterChips label="Type" options={TYPE_OPTIONS} value={type} onChange={(next) => { setType(next); if (next === "blog") setParams({type:"blog"}, {replace:true}); else if (params.has("type")) setParams({}, {replace:true}); }} />
                <FilterChips label="Status" options={STAUS_OPTIONS} value={status} onChange={setStatus} />              
            </div>

            {isLoading && (
                <div className="space-y-3" > 
                   {Array.from({length:3}).map((_, i) => <Skeleton key={i} className="h-32 w-full" /> )}
                </div>     
            )}

            {isError && <p className="text-sm text-muted-foreground">Couldn't load reports. Try again.</p>}
            
            {!isLoading && !isError && reports.length === 0 && (
                <p className="py-10 text-center text-sm text-muted-foreground">Nothing here.</p> 
            )}

            <div className="space-y-3"> 
                {reports.map((report) => (
                    <ReportCard 
                       key={report._id}
                       report={report} 
                       actions={<ReportActions report={report} isAdmin={role === "admin"} />}
                    /> 
                ))}
            </div>
            
            {hasNextPage && (
                <div ref={loadMoreRef} className="flex justify-center py-4" > 
                      {isFetchingNextPage && <Skeleton className="h-4 w-24"/> }
                 </div>    
            )}
        </div> 
    );
}
