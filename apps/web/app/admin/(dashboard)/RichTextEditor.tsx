"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import TiptapLink from "@tiptap/extension-link";
import { Bold, Italic, List, ListOrdered, Link as LinkIcon } from "lucide-react";

const toolbarButton =
  "flex size-8 items-center justify-center rounded-md text-cream/70 hover:bg-cream/10 hover:text-cream data-[active=true]:bg-amber/20 data-[active=true]:text-amber";

/** A minimal Tiptap-based rich-text editor for Product/Project descriptions. Stores HTML. */
export function RichTextEditor({
  value,
  onChange,
  id,
}: {
  value: string;
  onChange: (html: string) => void;
  id?: string;
}) {
  const editor = useEditor({
    extensions: [StarterKit, TiptapLink.configure({ openOnClick: false })],
    content: value,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        id: id ?? "",
        class:
          "min-h-28 w-full rounded-b-lg border border-t-0 border-cream/20 bg-cream/5 px-3 py-2 text-sm text-cream prose-sm focus:outline-none [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_a]:text-amber [&_a]:underline",
      },
    },
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  });

  if (!editor) return null;

  return (
    <div>
      <div className="flex items-center gap-1 rounded-t-lg border border-cream/20 bg-cream/10 p-1">
        <button
          type="button"
          data-active={editor.isActive("bold")}
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={toolbarButton}
          aria-label="Bold"
        >
          <Bold className="size-4" strokeWidth={2} />
        </button>
        <button
          type="button"
          data-active={editor.isActive("italic")}
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={toolbarButton}
          aria-label="Italic"
        >
          <Italic className="size-4" strokeWidth={2} />
        </button>
        <button
          type="button"
          data-active={editor.isActive("bulletList")}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={toolbarButton}
          aria-label="Bullet list"
        >
          <List className="size-4" strokeWidth={2} />
        </button>
        <button
          type="button"
          data-active={editor.isActive("orderedList")}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={toolbarButton}
          aria-label="Numbered list"
        >
          <ListOrdered className="size-4" strokeWidth={2} />
        </button>
        <button
          type="button"
          data-active={editor.isActive("link")}
          onClick={() => {
            const url = window.prompt("Link URL");
            if (url) editor.chain().focus().setLink({ href: url }).run();
          }}
          className={toolbarButton}
          aria-label="Link"
        >
          <LinkIcon className="size-4" strokeWidth={2} />
        </button>
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
