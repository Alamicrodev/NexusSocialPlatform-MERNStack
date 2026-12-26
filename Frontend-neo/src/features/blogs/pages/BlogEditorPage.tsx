import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { ArrowLeft, ImagePlus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { getErrorMessage } from "@/lib/errors";
import { sanitizeBlogHtml } from "@/lib/sanitizeHTML";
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
  const [previewMode, setPreviewMode] = useState(false);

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
          "prose max-w-none min-h-[340px] px-4 py-4 focus:outline-none dark:prose-invert sm:min-h-[420px] [&_img]:rounded-xl [&_video]:w-full [&_audio]:w-full",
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
    <div className="mx-auto max-w-5xl space-y-5 pb-10">
      <header className="sticky top-0 z-30 -mx-4 flex flex-wrap items-center gap-2 border-b bg-background/95 px-4 py-3 backdrop-blur md:-mx-8 md:px-8">
        <Button size="sm" variant="ghost" className="shrink-0 px-2" render={<Link to="/author" />} nativeButton={false}>
          <ArrowLeft className="mr-1.5 h-4 w-4" />Author
        </Button>
        {initial && <Badge variant={mode === "archived-staff" ? "destructive" : "outline"} className="capitalize">{initial.status}</Badge>}
        <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
          <Button type="button" size="sm" variant="outline" disabled={!editor} aria-pressed={previewMode} onClick={() => setPreviewMode((value) => !value)}>
            {previewMode ? "Edit" : "Preview"}
          </Button>
          {(mode === "new" || mode === "draft") && (
            <Button size="sm" variant="outline" disabled={busy} onClick={() => saveChanges({ status: "draft" })}>
              {busy ? "Saving…" : "Save draft"}
            </Button>
          )}
          {(mode === "new" || mode === "draft") && (
            <Button size="sm" disabled={busy} onClick={() => saveChanges({ status: "published" })}>{busy ? "Publishing…" : "Publish"}</Button>
          )}
          {mode === "published" && (
            <>
              <Button size="sm" disabled={busy} onClick={() => saveChanges()}>{busy ? "Saving…" : "Update"}</Button>
              <Button size="sm" variant="outline" disabled={busy} onClick={() => setConfirmArchive(true)}>Archive</Button>
            </>
          )}
          {mode === "archived-self" && (
            <>
              <Button size="sm" variant="outline" disabled={busy} onClick={() => saveChanges()}>Save</Button>
              <Button size="sm" disabled={busy} onClick={() => saveChanges({ afterSave: "republish" })}>{busy ? "Working…" : "Republish"}</Button>
            </>
          )}
          {mode === "archived-staff" && (
            <>
              <Button size="sm" variant="outline" disabled={busy} onClick={() => saveChanges()}>Save</Button>
              <Button size="sm" disabled={busy} onClick={() => saveChanges({ afterSave: "request" })}>{busy ? "Sending…" : "Request republish"}</Button>
            </>
          )}
        </div>
        {(formError || serverError) && (
          <p role="alert" aria-live="polite" className="basis-full rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
            {formError ?? getErrorMessage(serverError)}
          </p>
        )}
      </header>

      {mode === "archived-staff" && (
        <div className="space-y-2 rounded-2xl border border-destructive/40 bg-destructive/10 p-4 text-destructive sm:p-5">
          <p className="text-sm font-semibold">This article is archived and hidden from the public blog.</p>
          <p className="text-sm text-foreground/80">Update the article and request another review to return it to the blog.</p>
          {initial?.archiveReason && <p className="text-sm text-foreground/80"><span className="font-medium">Moderator reason: </span>{initial.archiveReason}</p>}
          <div className="max-w-2xl space-y-1.5 pt-1">
            <label htmlFor="note" className="text-sm font-medium text-foreground">Note for the reviewer (optional)</label>
            <Textarea id="note" rows={2} maxLength={400} value={note} placeholder="What did you change?" onChange={(e) => setNote(e.target.value)} />
          </div>
        </div>
      )}
      {mode === "archived-self" && <p className="rounded-xl bg-muted/50 px-4 py-3 text-sm text-muted-foreground">You archived this article. Save keeps it archived; Republish makes it public again.</p>}

      <section className="space-y-5 rounded-2xl border border-border/75 bg-card p-4 sm:p-6">
        <div>
          <label htmlFor="title" className="mb-3 block text-sm font-medium">Article title</label>
          <Input id="title" maxLength={TITLE_MAX} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Give your article a clear title" className="h-12 rounded-xl font-heading text-lg font-semibold" />
        </div>


        <section aria-labelledby="article-details-heading" className="space-y-5 border-t border-border/60 pt-5">
          <header>
            <h2 id="article-details-heading" className="font-heading text-base font-semibold">Article details</h2>
            <p className="mt-1 text-sm text-muted-foreground">Excerpt, cover image, and tags for the article listing.</p>
          </header>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="excerpt" className="mb-3 block text-sm font-medium">Excerpt</label>
              <Textarea id="excerpt" rows={3} maxLength={EXCERPT_MAX} value={excerpt} placeholder="A short summary shown on the blog list" onChange={(e) => setExcerpt(e.target.value)} />
              <p className="mt-1 text-right text-xs text-muted-foreground">{excerpt.length}/{EXCERPT_MAX}</p>
            </div>
            <div>
              <p className="mb-3 text-sm font-medium">Cover image</p>
              <label className="flex aspect-[2.4/1] cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-dashed bg-background transition-colors hover:bg-muted/60">
                {shownCover ? <img src={shownCover} alt="" className="h-full w-full object-cover" /> : <span className="flex items-center gap-2 text-sm text-muted-foreground"><ImagePlus className="h-4 w-4" />Choose a cover image</span>}
                <input type="file" accept="image/*" className="hidden" onChange={pickCover} />
              </label>
              {shownCover && <p className="mt-1 text-xs text-muted-foreground">Click the image to replace it.</p>}
            </div>
            <div>
              <p className="mb-3 text-sm font-medium">Tags</p>
              <TagInput value={tags} onChange={setTags} />
            </div>
          </div>
        </section>

        {previewMode ? (
          <article className="min-h-[420px] rounded-xl border bg-background px-4 py-4 sm:px-5">
            <h1 className="mb-5 font-heading text-2xl font-bold tracking-tight">{title.trim() || "Untitled article"}</h1>
            {excerpt.trim() && <p className="mb-5 border-l-2 border-primary/40 pl-3 text-muted-foreground">{excerpt}</p>}
            {shownCover && <img src={shownCover} alt="" className="mb-5 max-h-[420px] w-full rounded-xl object-cover" />}
            <div className="prose max-w-none dark:prose-invert [&_img]:rounded-xl [&_video]:w-full [&_video]:rounded-xl [&_audio]:w-full" dangerouslySetInnerHTML={{ __html: sanitizeBlogHtml(editor?.getHTML() ?? "") }} />
          </article>
        ) : (
          <div>
            <p className="mb-3 text-sm font-medium">Article body</p>
            <div className="overflow-hidden rounded-xl border bg-background">
              {editor ? <EditorToolbar editor={editor} /> : <Skeleton className="h-11 w-full" />}
              <EditorContent editor={editor} />
            </div>
          </div>
        )}


      </section>

      {confirmArchive && (
        <div className="space-y-3 rounded-2xl border border-border/75 bg-card p-4 sm:p-5">
          <p className="text-sm">{mode === "published" ? "Move this article to your archive? It will leave the public blog." : "Archive this draft?"} Edits you made in the editor won't be saved.</p>
          <div className="flex gap-2">
            <Button disabled={busy} onClick={archiveNow}>{busy ? "Working…" : "Yes, archive"}</Button>
            <Button variant="ghost" disabled={busy} onClick={() => setConfirmArchive(false)}>Cancel</Button>
          </div>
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
      <div className="space-y-5 py-4">
        <Button size="sm" variant="ghost" className="px-2" render={<Link to="/author" />} nativeButton={false}><ArrowLeft className="mr-1.5 h-4 w-4" />Author</Button>
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-[420px] w-full rounded-2xl" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="space-y-4 py-4">
        <Button size="sm" variant="ghost" className="px-2" render={<Link to="/author" />} nativeButton={false}><ArrowLeft className="mr-1.5 h-4 w-4" />Author</Button>
        <p className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">Couldn't load this article.</p>
      </div>
    );
  }

  return <BlogEditorForm key={data._id} initial={data} />;
}
