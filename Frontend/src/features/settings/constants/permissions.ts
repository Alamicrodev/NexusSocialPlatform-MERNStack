import type { Permission } from "../types";

//just some contant values that we will need while building the Ui for requesting permissions

// Record<K, V> is a built-in TypeScript utility type that describes an object whose keys are of type K
export const PERMISSION_META: Record<Permission, {label: string; description: string; available: boolean}> 
= {
   "comment:media": {
    label: "Comment with media (5 invites)", 
    description: "Attach images, GIFs and other media to your comments. Requires atleast 5 invites. ", 
    available: true,
   }, 
   "blog:write": {
    label: "Write blog posts (10 invites)", 
    description: "Publish articles on the Nexus blog. Requires atleast 10 invites.", 
    available: true, 
   }, 
   "post:story": {label: "Post stories", description: "Share short-lived stories.", available: false}, 
   "go:live": {label: "Go live",  description: "Stream live to your followers.", available: false}, 
   "create:poll": {label: "Create polls", description: "Ask your followers a question.", available: false}, 
};


export const REQUESTABLE_PERMISSIONS = (Object.keys(PERMISSION_META) as Permission[]).filter(
    (p) => PERMISSION_META[p].available
); 