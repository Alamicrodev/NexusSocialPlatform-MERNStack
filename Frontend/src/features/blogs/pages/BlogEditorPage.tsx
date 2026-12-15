import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { ImagePlus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { getErrorMessage } from "@/lib/errors";
import { EditorToolbar } from "../components/EditorToolbar";
import { TagInput } from "../components/TagInput";
import { AudioNode, VideoNode } from "../editor/mediaNodes";
import {
  useArchiveBlog,
  useBlogForEdit,
  useCreateBlog,
  useRepublishBlog,
  useRequestRepublish,
  useUpdateBlog,
} from "../hooks/useBlogs";
import type { Blog } from "../types";

// Blog editor page, used for creating a new post or editing an existing one. It has a rich text editor, cover image upload, tags, and actions for saving, publishing, archiving, or requesting republish after edits.

const EXCERPT_MAX = 500;
const TITLE_MAX = 200;
const DEFAULT_REVIEW_NOTE = "The author edited this post and asks for a re-review.";

type Mode = "new" | "draft" | "published" | "archived-self" | "archived-staff";

// a post with no archivedBy (archived before that field existed) counts as self-archived
const getMode = (blog?: Blog): Mode => {
  if (!blog) return "new";
  if (blog.status === "draft") return "draft";
  if (blog.status === "published") return "published";
  const byStaff = !!blog.archivedBy && blog.archivedBy !== blog.author._id;
  return byStaff ? "archived-staff" : "archived-self";
};

function BlogEditorForm({ initial }: { initial?: Blog }) {
  const navigate = useNavigate();
  const mode = getMode(initial);
  const done = () => navigate("/author");

  const create = useCreateBlog();
  const update = useUpdateBlog();
  const archive = useArchiveBlog();
  const republish = useRepublishBlog();
  const request = useRequestRepublish();

  const [title, setTitle] = useState(initial?.title ?? "");
  const [excerpt, setExcerpt] = useState(initial?.excerpt ?? "");
  const [tags, setTags] = useState<string[]>(initial?.tags ?? []);
  const [cover, setCover] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [note, setNote] = useState(""); // optional message for staff review
  const [confirmArchive, setConfirmArchive] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ link: { openOnClick: false } }),
      Image,
      VideoNode,
      AudioNode,
    ],
    content: initial?.content ?? "",
    shouldRerenderOnTransaction: true,
    editorProps: {
      attributes: {
        class:
          "prose max-w-none min-h-[360px] px-4 py-3 focus:outline-none dark:prose-invert [&_img]:rounded-lg [&_video]:w-full [&_audio]:w-full",
      },
    },
  });

  useEffect(() => () => { if (coverPreview) URL.revokeObjectURL(coverPreview); }, [coverPreview]);

  const busy =
    create.isPending || update.isPending || archive.isPending || republish.isPending || request.isPending;
  const serverError = create.error ?? update.error ?? archive.error ?? republish.error ?? request.error;

  const pickCover = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) return setFormError("The cover must be an image.");
    setFormError(null);
    setCover(file);
    setCoverPreview(URL.createObjectURL(file));
  };

  const buildPayload = () => {
    if (!editor) return null;
    if (!title.trim()) return void setFormError("Add a title.");
    if (!excerpt.trim()) return void setFormError("Add a short excerpt.");
    if (editor.isEmpty) return void setFormError("Write something first.");
    setFormError(null);
    return {
      title: title.trim(),
      excerpt: excerpt.trim(),
      content: editor.getHTML(),
      tags,
      coverImage: cover ?? undefined,
    };
  };

  // One save path for every button. `status` is only sent when the button changes it
  // (Publish / Save draft); `afterSave` chains a second call once the save succeeded.
  const saveChanges = (
    opts: { status?: "draft" | "published"; afterSave?: "republish" | "request" } = {}
  ) => {
    const base = buildPayload();
    if (!base || busy) return;

    if (!initial) {
      create.mutate({ ...base, status: opts.status ?? "draft" }, { onSuccess: done });
      return;
    }

    update.mutate(
      { blogId: initial._id, ...base, ...(opts.status && { status: opts.status }) },
      {
        onSuccess: () => {
          if (!opts.afterSave) return done();

          const failed = (what: string) => (e: unknown) =>
            setFormError(`Your changes were saved, but ${what}: ${getErrorMessage(e)}`);

          if (opts.afterSave === "republish") {
            republish.mutate(initial._id, {
              onSuccess: done,
              onError: failed("republishing failed"),
            });
          } else {
            request.mutate(
              { blogId: initial._id, message: note.trim() || DEFAULT_REVIEW_NOTE },
              { onSuccess: done, onError: failed("the review request failed") }
            );
          }
        },
      }
    );
  };

  // Archiving acts on the saved version of the post, edits in the editor are not saved
  const archiveNow = () => {
    if (!initial) return;
    setFormError(null);
    archive.mutate({ blogId: initial._id }, { onSuccess: done });
  };

  const shownCover = coverPreview ?? initial?.coverImage?.url;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <h1 className="text-xl font-semibold">{initial ? "Edit post" : "New post"}</h1>
        {initial && <Badge variant="outline" className="capitalize">{initial.status}</Badge>}
      </div>

      {mode === "archived-staff" && (
        <div className="space-y-3 rounded-lg border bg-muted/40 p-4">
          <p className="text-sm font-medium">
            This post was archived by admin, and can only be republished after admin review.
          </p>
          {initial?.archiveReason && (
            <p className="text-sm text-muted-foreground">Reason: {initial.archiveReason}</p>
          )}
          <div className="space-y-1.5">
            <label htmlFor="note" className="text-sm text-muted-foreground">
              Note for the reviewer (optional)
            </label>
            <Textarea id="note" rows={2} maxLength={400} value={note}
              placeholder="What did you change?" onChange={(e) => setNote(e.target.value)} />
          </div>
        </div>
      )}

      {mode === "archived-self" && (
        <p className="text-sm text-muted-foreground">
          You archived this post. Save keeps it archived. Save and republish puts it back on the blog.
        </p>
      )}

      <div className="space-y-2">
        <label htmlFor="title" className="text-sm font-medium">Title</label>
        <Input id="title" maxLength={TITLE_MAX} value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>

      <div className="space-y-2">
        <label htmlFor="excerpt" className="text-sm font-medium">Excerpt</label>
        <Textarea id="excerpt" rows={3} maxLength={EXCERPT_MAX} value={excerpt}
          placeholder="A short summary shown on the blog list"
          onChange={(e) => setExcerpt(e.target.value)} />
        <p className="text-right text-xs text-muted-foreground">{excerpt.length}/{EXCERPT_MAX}</p>
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium">Cover image</p>
        <label className="flex aspect-[3/1] cursor-pointer items-center justify-center overflow-hidden rounded-lg border border-dashed bg-muted/40 hover:bg-muted">
          {shownCover ? (
            <img src={shownCover} alt="" className="h-full w-full object-cover" />
          ) : (
            <span className="flex items-center gap-2 text-sm text-muted-foreground">
              <ImagePlus className="h-4 w-4" /> Choose a cover image
            </span>
          )}
          <input type="file" accept="image/*" className="hidden" onChange={pickCover} />
        </label>
        {shownCover && <p className="text-xs text-muted-foreground">Click the image to replace it.</p>}
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium">Tags</p>
        <TagInput value={tags} onChange={setTags} />
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium">Content</p>
        <div className="overflow-hidden rounded-lg border bg-card">
          {editor ? <EditorToolbar editor={editor} /> : <Skeleton className="h-11 w-full" />}
          <EditorContent editor={editor} />
        </div>
      </div>

      {(formError || serverError) && (
        <p className="text-sm text-destructive">{formError ?? getErrorMessage(serverError)}</p>
      )}

      {confirmArchive ? (
        <div className="space-y-3 rounded-lg border p-4">
          <p className="text-sm">
            {mode === "published"
              ? "Move this post to your archive? It will leave the public blog."
              : "Archive this draft?"}{" "}
            Edits you've made in the editor won't be saved.
          </p>
          <div className="flex gap-2">
            <Button disabled={busy} className="hover:cursor-pointer" onClick={archiveNow}>{busy ? "Working…" : "Yes, archive"}</Button>
            <Button variant="ghost" className="hover:cursor-pointer" disabled={busy} onClick={() => setConfirmArchive(false)}>No</Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {mode === "new" && (
            <>
              <Button disabled={busy} className="hover:cursor-pointer" onClick={() => saveChanges({ status: "published" })}>Publish</Button>
              <Button variant="outline" disabled={busy} className="hover:cursor-pointer" onClick={() => saveChanges({ status: "draft" })}>
                Save draft
              </Button>
            </>
          )}

          {mode === "draft" && (
            <>
              <Button disabled={busy} className="hover:cursor-pointer" onClick={() => saveChanges({ status: "published" })}>Publish</Button>
              <Button variant="outline" disabled={busy} className="hover:cursor-pointer" onClick={() => saveChanges({ status: "draft" })}>
                Save draft
              </Button>
              <Button variant="outline" disabled={busy} className="hover:cursor-pointer" onClick={() => setConfirmArchive(true)}>Archive</Button>
            </>
          )}

          {mode === "published" && (
            <>
              <Button disabled={busy} className="hover:cursor-pointer" onClick={() => saveChanges()}>
                {busy ? "Saving…" : "Update"}
              </Button>
              <Button variant="outline" disabled={busy} className="hover:cursor-pointer" onClick={() => setConfirmArchive(true)}>
                Move to archive
              </Button>
            </>
          )}

          {mode === "archived-self" && (
            <>
              <Button variant="outline" disabled={busy} className="hover:cursor-pointer" onClick={() => saveChanges()}>Save</Button>
              <Button disabled={busy} className="hover:cursor-pointer" onClick={() => saveChanges({ afterSave: "republish" })}>
                Save and Republish
              </Button>
            </>
          )}

          {mode === "archived-staff" && (
            <>
              <Button variant="outline" disabled={busy} className="hover:cursor-pointer" onClick={() => saveChanges()}>Save</Button>
              <Button disabled={busy} className="hover:cursor-pointer" onClick={() => saveChanges({ afterSave: "request" })}>
                Save and Request Republish
              </Button>
            </>
          )}

          <Button variant="ghost" disabled={busy} className="hover:cursor-pointer" onClick={done}>Cancel</Button>
        </div>
      )}
    </div>
  );
}

export function BlogEditorPage() {
  const { blogId } = useParams<{ blogId: string }>();
  const { data, isLoading, isError } = useBlogForEdit(blogId ?? "");

  if (!blogId) return <BlogEditorForm />;

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (isError || !data) {
    return <p className="py-12 text-center text-sm text-muted-foreground">Couldn't load this post.</p>;
  }

  return <BlogEditorForm key={data._id} initial={data} />;
}