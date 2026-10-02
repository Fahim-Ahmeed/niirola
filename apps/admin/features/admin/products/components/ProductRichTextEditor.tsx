'use client';

import Image from '@tiptap/extension-image';
import { EditorContent, useEditor } from '@tiptap/react';
import { useEffect, useRef, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Heading2,
  ImageIcon,
  Italic,
  List,
  ListOrdered,
  Redo2,
  Undo2,
} from 'lucide-react';

import StarterKit from '@tiptap/starter-kit';
import TextAlign from '@tiptap/extension-text-align';

import MediaPickerModal from '@/features/admin/media/components/MediaPickerModal';

import type { AdminMedia, MediaFolder } from '@/features/admin/media/types/media.types';

interface ProductRichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
  minHeight?: string;
  variant?: 'short' | 'full';
  onOpenMediaLibrary?: () => void;
  mediaFolder?: MediaFolder;
}

const MediaImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),

      mediaId: {
        default: null,

        parseHTML: (element) => element.getAttribute('data-media-id'),

        renderHTML: (attributes) => {
          if (!attributes.mediaId) {
            return {};
          }

          return {
            'data-media-id': attributes.mediaId,
          };
        },
      },
    };
  },
});

type BlockTransform =
  | {
      type: 'heading';
      level: 2;
    }
  | {
      type: 'paragraph';
      textAlign: 'left' | 'center' | 'right';
    };

function applySelectionToBlocks(
  editor: NonNullable<ReturnType<typeof useEditor>>,
  transform: BlockTransform,
) {
  const { state } = editor;
  const { from, to } = state.selection;

  if (from === to) {
    return false;
  }

  const { doc, schema } = state;

  /**
   * We collect every text block touched by the selection.
   *
   * Processing from the end toward the beginning is important because
   * replacing a later node does not invalidate the positions of earlier
   * nodes.
   */
  const blocks: Array<{
    pos: number;
    node: typeof doc;
  }> = [];

  doc.nodesBetween(from, to, (node, pos) => {
    if (!node.isTextblock) {
      return;
    }

    blocks.push({
      pos,
      node,
    });
  });

  if (blocks.length === 0) {
    return false;
  }

  const transaction = state.tr;

  for (let index = blocks.length - 1; index >= 0; index -= 1) {
    const { pos, node } = blocks[index];

    const contentStart = pos + 1;
    const contentEnd = pos + node.nodeSize - 1;

    const selectionFrom = Math.max(from, contentStart);
    const selectionTo = Math.min(to, contentEnd);

    if (selectionFrom >= selectionTo) {
      continue;
    }

    const fromOffset = selectionFrom - contentStart;
    const toOffset = selectionTo - contentStart;

    const beforeContent = node.content.cut(0, fromOffset);
    const selectedContent = node.content.cut(fromOffset, toOffset);
    const afterContent = node.content.cut(toOffset);

    const replacementNodes = [];

    /**
     * Keep the content before the selection as the original block.
     */
    if (beforeContent.size > 0) {
      replacementNodes.push(node.type.create(node.attrs, beforeContent, node.marks));
    }

    /**
     * Apply the requested block formatting only to the selected content.
     */
    if (selectedContent.size > 0) {
      if (transform.type === 'heading') {
        const headingType = schema.nodes.heading;

        if (headingType) {
          replacementNodes.push(
            headingType.create(
              {
                level: transform.level,
              },
              selectedContent,
            ),
          );
        }
      }

      if (transform.type === 'paragraph') {
        const paragraphType = schema.nodes.paragraph;

        if (paragraphType) {
          replacementNodes.push(
            paragraphType.create(
              {
                ...node.attrs,
                textAlign: transform.textAlign,
              },
              selectedContent,
            ),
          );
        }
      }
    }

    /**
     * Keep the content after the selection as the original block.
     */
    if (afterContent.size > 0) {
      replacementNodes.push(node.type.create(node.attrs, afterContent, node.marks));
    }

    if (replacementNodes.length === 0) {
      continue;
    }

    transaction.replaceWith(pos, pos + node.nodeSize, replacementNodes);
  }

  if (transaction.docChanged) {
    editor.view.dispatch(transaction);

    /**
     * Keep focus in the editor after applying the transformation.
     */
    editor.commands.focus();

    return true;
  }

  return false;
}

export default function ProductRichTextEditor({
  value,
  onChange,
  placeholder = 'Write here...',
  disabled = false,
  minHeight = '160px',
  variant = 'full',
  mediaFolder,
}: ProductRichTextEditorProps) {
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);

  const selectionRef = useRef<number | null>(null);

  const editor = useEditor({
    extensions: [
      MediaImage.configure({
        inline: false,
        allowBase64: false,
      }),

      StarterKit,

      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
    ],

    content: value,

    immediatelyRender: false,

    editable: !disabled,

    onUpdate: ({ editor: currentEditor }) => {
      onChange(currentEditor.getHTML());
    },
  });

  useEffect(() => {
    if (!editor) {
      return;
    }

    if (editor.getHTML() === value) {
      return;
    }

    editor.commands.setContent(value || '', {
      emitUpdate: false,
    });
  }, [editor, value]);

  useEffect(() => {
    editor?.setEditable(!disabled);
  }, [editor, disabled]);

  if (!editor) {
    return (
      <div className="w-full rounded-xl border border-[#DCE5DF] bg-white" style={{ minHeight }} />
    );
  }

  const isShort = variant === 'short';

  const handleOpenMediaLibrary = () => {
    if (disabled || !mediaFolder) {
      return;
    }

    selectionRef.current = editor.state.selection.from;
    setIsMediaPickerOpen(true);
  };

  const handleMediaConfirm = (_mediaIds: string[], selectedMediaItems: AdminMedia[]) => {
    const media = selectedMediaItems[0];

    if (!media) {
      setIsMediaPickerOpen(false);
      return;
    }

    const selection = selectionRef.current ?? editor.state.selection.from;

    editor
      .chain()
      .focus()
      .setTextSelection(selection)
      .setImage({
        src: media.secureUrl,
        alt: media.altText ?? '',
        mediaId: media._id,
      } as Parameters<typeof editor.commands.setImage>[0])
      .run();

    selectionRef.current = null;
    setIsMediaPickerOpen(false);
  };

  const handleHeading = () => {
    if (disabled) {
      return;
    }

    applySelectionToBlocks(editor, {
      type: 'heading',
      level: 2,
    });
  };

  const handleAlignment = (alignment: 'left' | 'center' | 'right') => {
    if (disabled) {
      return;
    }

    applySelectionToBlocks(editor, {
      type: 'paragraph',
      textAlign: alignment,
    });
  };

  return (
    <>
      <div
        className={`overflow-hidden rounded-xl border border-[#DCE5DF] bg-white transition focus-within:border-[#1F5C45] focus-within:ring-2 focus-within:ring-[#1F5C45]/10 ${
          disabled ? 'cursor-not-allowed bg-[#F6F8F7]' : ''
        }`}
      >
        <div className="flex flex-wrap items-center gap-1 border-b border-[#E8EFEB] bg-[#FAFCFB] p-2">
          {/* BOLD */}
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBold().run()}
            disabled={disabled}
            aria-label="Bold"
            title="Bold"
            className={`rounded-lg p-2 text-[#164536] transition hover:bg-[#E8F1EC] disabled:cursor-not-allowed disabled:opacity-50 ${
              editor.isActive('bold') ? 'bg-[#E8F1EC]' : ''
            }`}
          >
            <Bold size={16} />
          </button>

          {/* ITALIC */}
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleItalic().run()}
            disabled={disabled}
            aria-label="Italic"
            title="Italic"
            className={`rounded-lg p-2 text-[#164536] transition hover:bg-[#E8F1EC] disabled:cursor-not-allowed disabled:opacity-50 ${
              editor.isActive('italic') ? 'bg-[#E8F1EC]' : ''
            }`}
          >
            <Italic size={16} />
          </button>

          {!isShort && (
            <>
              {/* H2 */}
              <button
                type="button"
                onClick={handleHeading}
                disabled={disabled}
                aria-label="Heading"
                title="Heading 2"
                className={`rounded-lg p-2 text-[#164536] transition hover:bg-[#E8F1EC] disabled:cursor-not-allowed disabled:opacity-50 ${
                  editor.isActive('heading', { level: 2 }) ? 'bg-[#E8F1EC]' : ''
                }`}
              >
                <Heading2 size={16} />
              </button>

              {/* BULLET LIST */}
              <button
                type="button"
                onClick={() => editor.chain().focus().toggleBulletList().run()}
                disabled={disabled}
                aria-label="Bullet list"
                title="Bullet list"
                className={`rounded-lg p-2 text-[#164536] transition hover:bg-[#E8F1EC] disabled:cursor-not-allowed disabled:opacity-50 ${
                  editor.isActive('bulletList') ? 'bg-[#E8F1EC]' : ''
                }`}
              >
                <List size={16} />
              </button>

              {/* ORDERED LIST */}
              <button
                type="button"
                onClick={() => editor.chain().focus().toggleOrderedList().run()}
                disabled={disabled}
                aria-label="Numbered list"
                title="Numbered list"
                className={`rounded-lg p-2 text-[#164536] transition hover:bg-[#E8F1EC] disabled:cursor-not-allowed disabled:opacity-50 ${
                  editor.isActive('orderedList') ? 'bg-[#E8F1EC]' : ''
                }`}
              >
                <ListOrdered size={16} />
              </button>

              <div className="mx-1 h-6 w-px bg-[#DCE5DF]" />

              {/* IMAGE */}
              <button
                type="button"
                onClick={handleOpenMediaLibrary}
                disabled={disabled || !mediaFolder}
                aria-label="Insert image"
                title={
                  mediaFolder
                    ? 'Insert image from Product Description Media'
                    : 'Product Description Media folder is not configured'
                }
                className="rounded-lg p-2 text-[#164536] transition hover:bg-[#E8F1EC] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ImageIcon size={16} />
              </button>
            </>
          )}

          <div className="mx-1 h-6 w-px bg-[#DCE5DF]" />

          {/* ALIGN LEFT */}
          <button
            type="button"
            onClick={() => handleAlignment('left')}
            disabled={disabled}
            aria-label="Align left"
            title="Align left"
            className="rounded-lg p-2 text-[#164536] transition hover:bg-[#E8F1EC] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <AlignLeft size={16} />
          </button>

          {/* ALIGN CENTER */}
          <button
            type="button"
            onClick={() => handleAlignment('center')}
            disabled={disabled}
            aria-label="Align center"
            title="Align center"
            className="rounded-lg p-2 text-[#164536] transition hover:bg-[#E8F1EC] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <AlignCenter size={16} />
          </button>

          {/* ALIGN RIGHT */}
          <button
            type="button"
            onClick={() => handleAlignment('right')}
            disabled={disabled}
            aria-label="Align right"
            title="Align right"
            className="rounded-lg p-2 text-[#164536] transition hover:bg-[#E8F1EC] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <AlignRight size={16} />
          </button>

          <div className="mx-1 h-6 w-px bg-[#DCE5DF]" />

          {/* UNDO */}
          <button
            type="button"
            onClick={() => editor.chain().focus().undo().run()}
            disabled={disabled || !editor.can().undo()}
            aria-label="Undo"
            title="Undo"
            className="rounded-lg p-2 text-[#164536] transition hover:bg-[#E8F1EC] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Undo2 size={16} />
          </button>

          {/* REDO */}
          <button
            type="button"
            onClick={() => editor.chain().focus().redo().run()}
            disabled={disabled || !editor.can().redo()}
            aria-label="Redo"
            title="Redo"
            className="rounded-lg p-2 text-[#164536] transition hover:bg-[#E8F1EC] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Redo2 size={16} />
          </button>
        </div>

        <EditorContent editor={editor} className="product-rich-text-editor" style={{ minHeight }} />

        <style jsx global>{`
          .product-rich-text-editor .ProseMirror {
            min-height: ${minHeight};
            padding: 16px;
            outline: none;
            color: #164536;
            font-size: 14px;
            line-height: 1.7;
          }

          .product-rich-text-editor .ProseMirror p {
            margin: 0 0 10px;
          }

          .product-rich-text-editor .ProseMirror p:last-child {
            margin-bottom: 0;
          }

          .product-rich-text-editor .ProseMirror h2 {
            margin: 18px 0 10px;
            color: #164536;
            font-size: 20px;
            font-weight: 700;
            line-height: 1.35;
          }

          .product-rich-text-editor .ProseMirror ul,
          .product-rich-text-editor .ProseMirror ol {
            margin: 8px 0 12px;
            padding-left: 24px;
          }

          .product-rich-text-editor .ProseMirror ul {
            list-style-type: disc;
          }

          .product-rich-text-editor .ProseMirror ol {
            list-style-type: decimal;
          }

          .product-rich-text-editor .ProseMirror li {
            margin: 4px 0;
          }

          .product-rich-text-editor .ProseMirror strong {
            font-weight: 700;
          }

          .product-rich-text-editor .ProseMirror em {
            font-style: italic;
          }

          .product-rich-text-editor .ProseMirror img {
            display: block;
            width: auto;
            max-width: min(320px, 100%);
            max-height: 320px;
            height: auto;
            margin: 16px auto;
            border-radius: 12px;
            object-fit: contain;
          }

          .product-rich-text-editor .ProseMirror img.ProseMirror-selectednode {
            outline: 2px solid #1f5c45;
            outline-offset: 2px;
          }

          .product-rich-text-editor .ProseMirror p.is-editor-empty:first-child::before {
            content: '${placeholder.replace(/'/g, "\\'")}';
            float: left;
            height: 0;
            color: #9aa9a1;
            pointer-events: none;
          }
        `}</style>
      </div>

      <MediaPickerModal
        open={isMediaPickerOpen}
        selectedMediaIds={[]}
        mediaFolder={mediaFolder}
        singleSelect
        title="Insert Image"
        description="Select an image from Product Description Media."
        confirmLabel="Insert Image"
        onClose={() => {
          selectionRef.current = null;
          setIsMediaPickerOpen(false);
        }}
        onConfirm={handleMediaConfirm}
      />
    </>
  );
}
