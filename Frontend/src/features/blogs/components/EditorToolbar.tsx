import { useRef, type ReactNode } from "react";
import type { Editor } from "@tiptap/react";
import {
  Bold, Code, Heading2, Heading3, ImagePlus, Italic, Link2, List, ListOrdered, Quote, Redo2, Undo2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getErrorMessage } from "@/lib/errors";
import { useUploadBlogMedia } from "../hooks/useBlogs";
import "@tiptap/extension-link";
import "@tiptap/extension-image"; // for setImage, same reason
import "@tiptap/starter-kit";
import "@tiptap/extension-list";
import "@tiptap/extension-link";
import "@tiptap/extension-image";



function ToolButton({ label, active, disabled, onClick, children }: {
  label: string; active?: boolean; disabled?: boolean; onClick: () => void; children: ReactNode;
}) {
  return (
    <Button type="button" variant="ghost" size="icon" title={label} aria-label={label} disabled={disabled}
      className={cn("h-8 w-8 hover:cursor-pointer", active && "bg-muted")}
      onMouseDown={(e) => e.preventDefault()} // keeps the editor selection
      onClick={onClick}>
      {children}
    </Button>
  );
}

export function EditorToolbar({ editor }: { editor: Editor }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const upload = useUploadBlogMedia();
  const run = () => editor.chain().focus();

  const setLink = () => {
    const previous = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("Link URL (leave empty to remove)", previous ?? "https://");
    if (url === null) return;
    if (url === "") return void run().extendMarkRange("link").unsetLink().run();
    if (!/^(https?:\/\/|mailto:)/i.test(url)) {
      return void window.alert("Links must start with http://, https:// or mailto:");
    }
    run().extendMarkRange("link").setLink({ href: url }).run();
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    upload.mutate(file, {
      onSuccess: ({ url, type }) => {
        if (type === "image") run().setImage({ src: url }).run();
        else run().insertContent({ type, attrs: { src: url } }).run();
      },
    });
  };

  return (
    <div className="border-b">
      <div className="flex flex-wrap items-center gap-0.5 p-1.5">
        <ToolButton label="Bold" active={editor.isActive("bold")} onClick={() => run().toggleBold().run()}>
          <Bold className="h-4 w-4" />
        </ToolButton>
        <ToolButton label="Italic" active={editor.isActive("italic")} onClick={() => run().toggleItalic().run()}>
          <Italic className="h-4 w-4" />
        </ToolButton>
        <ToolButton label="Heading" active={editor.isActive("heading", { level: 2 })}
          onClick={() => run().toggleHeading({ level: 2 }).run()}>
          <Heading2 className="h-4 w-4" />
        </ToolButton>
        <ToolButton label="Subheading" active={editor.isActive("heading", { level: 3 })}
          onClick={() => run().toggleHeading({ level: 3 }).run()}>
          <Heading3 className="h-4 w-4" />
        </ToolButton>
        <ToolButton label="Bulleted list" active={editor.isActive("bulletList")} onClick={() => run().toggleBulletList().run()}>
          <List className="h-4 w-4" />
        </ToolButton>
        <ToolButton label="Numbered list" active={editor.isActive("orderedList")} onClick={() => run().toggleOrderedList().run()}>
          <ListOrdered className="h-4 w-4" />
        </ToolButton>
        <ToolButton label="Quote" active={editor.isActive("blockquote")} onClick={() => run().toggleBlockquote().run()}>
          <Quote className="h-4 w-4" />
        </ToolButton>
        <ToolButton label="Code block" active={editor.isActive("codeBlock")} onClick={() => run().toggleCodeBlock().run()}>
          <Code className="h-4 w-4" />
        </ToolButton>
        <ToolButton label="Link" active={editor.isActive("link")} onClick={setLink}>
          <Link2 className="h-4 w-4" />
        </ToolButton>
        <ToolButton label="Insert image, video or audio" disabled={upload.isPending}
          onClick={() => fileRef.current?.click()}>
          <ImagePlus className="h-4 w-4" />
        </ToolButton>
        <ToolButton label="Undo" disabled={!editor.can().undo()} onClick={() => run().undo().run()}>
          <Undo2 className="h-4 w-4" />
        </ToolButton>
        <ToolButton label="Redo" disabled={!editor.can().redo()} onClick={() => run().redo().run()}>
          <Redo2 className="h-4 w-4" />
        </ToolButton>
        {upload.isPending && <span className="px-2 text-xs text-muted-foreground">Uploading…</span>}
      </div>
      <input ref={fileRef} type="file" accept="image/*,video/*,audio/*" className="hidden" onChange={handleFile} />
      {upload.error && (
        <p className="px-3 pb-2 text-sm text-destructive">{getErrorMessage(upload.error)}</p>
      )}
    </div>
  );
}