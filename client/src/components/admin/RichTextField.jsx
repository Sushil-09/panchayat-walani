import { useEffect, useRef } from 'react';
import { Bold, Italic, Underline, List, ListOrdered, Link2 } from 'lucide-react';
import DOMPurify from 'dompurify';

export default function RichTextField({ id, label, value = '', onChange, required = false }) {
  const editorRef = useRef(null);
  const lastValueRef = useRef(value);

  // Only sync DOM when value changes externally (e.g. loading an existing record)
  // so Devanagari IME composition never loses cursor position.
  useEffect(() => {
    if (editorRef.current && value !== lastValueRef.current) {
      editorRef.current.innerHTML = DOMPurify.sanitize(value || '');
      lastValueRef.current = value;
    }
  }, [value]);

  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.innerHTML = DOMPurify.sanitize(value || '');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const emitChange = () => {
    if (!editorRef.current) return;
    const html = editorRef.current.innerHTML;
    lastValueRef.current = html;
    onChange(html);
  };

  const exec = (cmd, arg = null) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, arg);
    emitChange();
  };

  const addLink = () => {
    const url = window.prompt('Enter URL (https://... or /path):');
    if (!url) return;
    const trimmed = url.trim();
    if (!/^(https?:\/\/|\/)/i.test(trimmed)) return;
    exec('createLink', trimmed);
  };

  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-xs font-medium text-slate-700">
        {label} {required && <span className="text-red-600">*</span>}
      </label>
      <div className="rounded-md border border-slate-300 bg-white overflow-hidden focus-within:border-gov-indigo focus-within:ring-1 focus-within:ring-gov-indigo">
        <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 bg-gov-surface px-2 py-1.5">
          <button
            type="button"
            onClick={() => exec('bold')}
            title="Bold"
            className="rounded p-1.5 text-slate-700 hover:bg-white"
          >
            <Bold className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => exec('italic')}
            title="Italic"
            className="rounded p-1.5 text-slate-700 hover:bg-white"
          >
            <Italic className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => exec('underline')}
            title="Underline"
            className="rounded p-1.5 text-slate-700 hover:bg-white"
          >
            <Underline className="h-4 w-4" aria-hidden="true" />
          </button>
          <span className="mx-1 h-4 w-px bg-slate-300" aria-hidden="true" />
          <button
            type="button"
            onClick={() => exec('insertUnorderedList')}
            title="Bullet list"
            className="rounded p-1.5 text-slate-700 hover:bg-white"
          >
            <List className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => exec('insertOrderedList')}
            title="Numbered list"
            className="rounded p-1.5 text-slate-700 hover:bg-white"
          >
            <ListOrdered className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={addLink}
            title="Insert link"
            className="rounded p-1.5 text-slate-700 hover:bg-white"
          >
            <Link2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div
          id={id}
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={emitChange}
          onBlur={emitChange}
          role="textbox"
          aria-multiline="true"
          className="min-h-[150px] px-3 py-2 text-sm leading-relaxed focus:outline-none [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_a]:text-gov-indigo [&_a]:underline"
        />
      </div>
    </div>
  );
}
