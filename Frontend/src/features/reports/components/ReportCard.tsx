import type {ReactNode} from "react"; 
import {Link} from "react-router-dom"; 
import { Badge } from "@/components/ui/badge"; 
import { cn } from "@/lib/utils"; 
import { PERMISSION_META } from "@/features/settings/constants/permissions"; 
import { parseRequest } from "../utils/parseRequest"; 
import type {ParsedRequest, Report, ReportStatus, ReportType} from "../types"; 
import { FileText } from "lucide-react";
import type { ReportMedia } from "../types";
import { Music } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAppSelector } from "@/app/hooks";


const STATUS_LABEL: Record<ReportStatus, string> = {
    pending: "Pending", reviewing: "Reviewing", resolved: "Resolved", dismissed: "Dismissed", 
}; 

const STATUS_VARIANT: Record<ReportStatus, "default" | "secondary" | "outline"> = {
    pending: "default", reviewing: "secondary", resolved: "outline", dismissed: "outline", 
}; 

const TYPE_LABEL: Record<ReportType, string> = {
    post: "Post", comment: "Comment", account: "Account", blog: "Blog", 
}; 

const box = "rounded-md border bg-muted/40 p-3 text-sm"; 

//displays the media in the report card 
function MediaThumb({media}: {media?:ReportMedia[]}) {
    const first = media?.[0]; 
    if (!first) return null; 

    const cls = "h-16 w-16 shrink-0 rounded-md object-cover"; 
    return (
        <div className="relative shrink-0" >
             {first.type === "image" && <img src={first.url} alt="" className={cls} />} 
             {first.type === "video" && <video src={first.url} preload="metadata" muted className={cls} /> }
             {(first.type === "audio" || first.type === "document") && (
                <div className="flex h-16 w-16 items-center justify-center rounded-md bg-muted" > 
                   { first.type === "audio" ? <Music className="h-6 w-6" /> : <FileText className="h-6 w-6" /> }
                </div>     
             )}
             {media!.length > 1 && (
                <span className="absolute bottom-1 right-1 rounded bg-black/60 px-1 text-[10px] text-white" > 
                   +{media!.length -1}
                </span>
             )}
        </div>
    )
}



//returns the reported target source link to navigate to 
function ReportTarget({report}: {report: Report}) {
    const gone = <p  className={cn(box, "text-muted-foreground")}> This content is no longer available. </p>
    const role = useAppSelector((s) => s.auth.user?.role);   // at the top of ReportTarget


    switch (report.type) {
        case "post": 
            return report.post? (
                 <Link to={`/post/${report.post._id}`} className={cn(box, "flex gap-3 hover:bg-muted hover:cursor-pointer ")}>
                    <MediaThumb media={report.post.media} />
                    <p className="line-clamp-3 min-w-0">{report.post.text || "(post without text)"}</p>   
                 </Link>    
            ) : gone; 
        case "comment":
            if (!report.comment) return gone;
            return report.comment.post? (
                 <Link to={`/post/${report.comment.post}`} className={cn(box, "block hover:bg-muted hover:cursor-pointer")}>
                   <p className="line-clamp-3"> {report.comment.text} </p> 
                   <span className="mt-1 block text-xs text-primary">View comment post →</span>
                 </Link>    
            ) : (
                <p className={cn(box, "line-clamp-3")}>{report.comment.text}</p> 
            ); 
       case "account":
           return report.account? (
                <Link to={`/u/${report.account.username}`} className={cn(box, "flex items-center gap-3 hover:bg-muted hover:cursor-pointer")}> 
                   <Avatar className="h-12 w-12" > 
                        <AvatarImage src={report.account.profilePicture} alt={report.account.username}/> 
                        <AvatarFallback>{report.account.username.slice(0,2).toUpperCase()}</AvatarFallback>
                   </Avatar>
                    <span  className="font-medium"> @{report.account.username} </span> 
                </Link>
           ): gone; 
        case "blog": {
                if (!report.blog) return gone;
                const href =
                    report.blog.status === "archived"
                    ? role === "admin" || role === "moderator"
                        ? `/admin/blog/${report.blog._id}`   // staff review page
                        : `/author/edit/${report.blog._id}`  // the author, from My reports
                    : `/blog/${report.blog.slug}`;
                return (
                    <Link to={href} className={cn(box, "flex gap-3 hover:bg-muted")}>
                    {report.blog.coverImage && (
                        <img src={report.blog.coverImage.url} alt="" className="h-16 w-24 shrink-0 rounded-md object-cover" />
                    )}
                    <p className="line-clamp-2 min-w-0 font-medium">{report.blog.title}</p>
                    </Link>
                );
        }
    }
}


// gives the summary of whether user wants a role or permission 
function RequestSummary({request}: {request: ParsedRequest}) {
       const messageLabel =
                  request.kind === "role"
                ? "Role request message"
                : request.kind === "permission"
                ? "Permission request message"
                : "Author's message";

    return (
        <div className="space-y-1 ml-1 mt-3 text-sm"> 
           <p className="font-medium">
              {request.kind === "role"
               ? `Wants the ${request.role} role`
               : request.kind === "permission"
               ? `Wants: ${request.permissions.map((p) => PERMISSION_META[p]?.label ?? p).join(", ")}`
               : `Requests republishing of blog post`
              }
           </p>
           
          
            {request.message && (
            <p className="text-sm">
                <span className="font-medium text-foreground">{messageLabel}: </span>
                <span className="text-muted-foreground">{request.message}</span>
            </p>
            )}

           {/* {request.message &&   <p className="text-muted-foreground">{request.message}</p>} */}
        </div>
    ); 
}


interface ReportCardProps  {
    report: Report; 
    showReporter?: boolean; 
    actions?: ReactNode; 
}


export function ReportCard({report, showReporter= true, actions}: ReportCardProps) {
    const request = parseRequest(report); 
    const date = new Date(report.createdAt).toLocaleDateString(undefined, {
       month: "short", day: "numeric", year: "numeric", 
    }); 
    
    return (
        <article className="space-y-3 rounded-lg border bg-card p-4">
           <div className="flex flex-wrap items-center gap-2" > 
              {/* kind of request  */}
              <Badge variant="outline"> 
                   {request ? (request.kind === "role" ? "Role request" : request.kind === "permission" ? "Permission request" : "Republish request") : TYPE_LABEL[report.type]}  
              </Badge>
                {/* report status */}
              <Badge variant={STATUS_VARIANT[report.status]}>{STATUS_LABEL[report.status]}</Badge>
              <span className="ml-auto text-xs text-muted-foreground">{date}</span> 
           </div>
           {/* who reported/requested */}
           {showReporter && report.reporter && (
              <p className="text-sm my-2 text-muted-foreground"> 
                  {request ? "Requested by": "Reported by"}{" "}
                  <Link to={`/u/${report.reporter.username}`} className="font-medium text-foreground hover:underline hover:cursor:pointer"> 
                     @{report.reporter.username}
                  </Link>
              </p>
           )}

           {/* request or report */}
           {request? (
              <div className="mx-1"> 
                <RequestSummary request={request} /> 
                {report.type === "blog" && report.blog && (
                <div className="mt-3">
                    <ReportTarget report={report} />
                </div>
                )}
              </div>
            ) : (
                <div className="mx-1">
                   <div className="mt-3"> 
                   <ReportTarget report={report} /> 
                   </div>
                   <p className=" my-2 text-sm"> 
                       <span className="text-muted-foreground" > 
                          Reason: {report.reason}
                        </span> 
                   </p>
                </div>
            )}
            
            {report.adminMsg && (
                <div className="rounded-md bg-muted p-3 text-sm"> 
                   <p className="text-xs text-muted-foreground"> 
                       Response{report.reviewedBy ? ` from @${report.reviewedBy.username}`: ""}
                    </p> 
                    <p>{report.adminMsg}</p>
                </div>
            )}

            {actions}
        </article>
    ); 
}


