import {Skeleton} from "@/components/ui/skeleton"; 
import {useIntersectionObserver} from "@/hooks/useIntersectionObserver";
import { ReportCard } from "@/features/reports/components/ReportCard"; 
import {useMyReports} from "@/features/reports/hooks/useReports"; 

export function MyReportsTab() {
    const {data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } = useMyReports(); 

    const loadMoreRef = useIntersectionObserver({
        onIntersect: fetchNextPage, 
        enabled: !!hasNextPage && !isFetchingNextPage, 
    }); 

    const reports = data?.pages.flatMap((p) => p.reports) ?? [];

    return (
        <div className="max-w-3xl space-y-5" > 
           <div> 
              <h2 className="font-heading text-2xl font-bold">My reports</h2>
              <p className="text-sm text-muted-foreground">
                 Reports and role or permission requests you've submitted, and where they stand.  
              </p>
           </div>
            
           {isLoading && reports.length === 0 && (
              <p className="rounded-2xl border bg-background py-12 text-center text-sm text-muted-foreground">Loading your reports…</p>
           )}
           
           {!isLoading && reports.length === 0 && (
               <p className="rounded-2xl border bg-background py-12 text-center text-sm text-muted-foreground">You haven’t submitted any reports.</p>
           )}
           
           {reports.map((report) => (
             <ReportCard key={report._id} report={report} showReporter={false} /> 
           ))}
            
           {hasNextPage && (
            <div ref={loadMoreRef} className="flex justify-center py-4">
                {isFetchingNextPage && <Skeleton className="h-4 w-24" /> }
            </div> 
           )}
        </div>
    );
}


