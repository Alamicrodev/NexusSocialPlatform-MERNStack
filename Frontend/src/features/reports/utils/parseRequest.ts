import type {Permission} from "@/features/settings/types"; 
import type {ParsedRequest, Report} from "../types"

//Parses information from a role/permission request report 
export const parseRequest = (report: Report): ParsedRequest | null => {

    if (report.type === "blog") {
    const m = report.reason.match(/^\[REPUBLISH REQUEST\]\s*([\s\S]*)$/);
    // authors can't report their own post normally, so a prefixed self-report is a request
    if (m && report.blog && report.reporter && report.blog.author === report.reporter._id) {
        return { kind: "republish", blogId: report.blog._id, message: m[1] };
    }
    return null;
    }

    //pointless to check if the report is not self-report 
    if (report.type !== "account" || !report.account) return null;
    if (report.reporter?._id !== report.account._id) return null; 
   
   const role = report.reason.match(/^\[ROLE REQUEST: (\w+)\]\s*([\s\S]*)$/);
   if (role) return {kind: "role", role: role[1], message: role[2]}; 

   const perm = report.reason.match(/^\[PERMISSION REQUEST: ([^\]]+)\]\s*([\s\S]*)S/);
   if (perm) {
    return {
        kind: "permission", 
        permissions: perm[1].split(",").map((s) => s.trim()) as Permission[], 
        message: perm[2], 
    };
   }
   return null; 
}; 