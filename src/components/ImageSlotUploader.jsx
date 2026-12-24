'use client';

import { useRef } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faImage, faTrashCan, faUpload, faAsterisk } from '@fortawesome/free-solid-svg-icons';

export default function ImageSlotUploader({
  label,
  helperText,
  required = false,
  previewUrl,
  onSelectFile,
  onRemove,
  error,
}) {
  const inputRef = useRef(null);

  return (
    <div
      className={`rounded-2xl border p-4 transition-all duration-200 ${
        error
          ? 'border-red-400 bg-red-50/40 dark:border-red-700 dark:bg-red-950/30'
          : 'border-editorial-border bg-ink-soft/40 hover:border-neutral-400 dark:border-neutral-800 dark:bg-[#151921] dark:hover:border-neutral-600'
      }`}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-ink dark:text-white">
            <FontAwesomeIcon icon={faImage} className="h-3.5 w-3.5 text-ink-muted dark:text-neutral-400" />
            <span>{label}</span>
            {required ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-red-700 dark:bg-red-950/80 dark:text-red-300">
                <FontAwesomeIcon icon={faAsterisk} className="h-2 w-2" />
                Compulsory
              </span>
            ) : (
              <span className="rounded-full bg-neutral-200 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
                Optional
              </span>
            )}
          </div>
          {helperText && (
            <p className="mt-0.5 text-xs text-ink-muted dark:text-neutral-400">{helperText}</p>
          )}
        </div>

        {previewUrl && onRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-red-600 transition hover:bg-red-100 dark:text-red-400 dark:hover:bg-red-950/60"
          >
            <FontAwesomeIcon icon={faTrashCan} className="h-3 w-3" />
            Remove
          </button>
        )}
      </div>

      {previewUrl ? (
        <div className="relative overflow-hidden rounded-xl border border-editorial-border bg-white dark:border-neutral-700 dark:bg-neutral-900">
          <img
            src={previewUrl}
            alt={label}
            className="h-44 w-full object-cover"
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="absolute bottom-2 right-2 inline-flex items-center gap-1.5 rounded-full bg-ink/80 px-3 py-1.5 text-xs font-medium text-white backdrop-blur transition hover:bg-ink"
          >
            <FontAwesomeIcon icon={faUpload} className="h-3 w-3" />
            Replace
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex h-36 w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-neutral-300 bg-white text-center text-sm text-ink-muted transition hover:border-editorial-accent hover:text-editorial-accent dark:border-neutral-700 dark:bg-neutral-900/70 dark:text-neutral-400 dark:hover:border-green-500 dark:hover:text-green-400"
        >
          <FontAwesomeIcon icon={faUpload} className="h-5 w-5" />
          <span className="font-medium">Click to upload photo</span>
          <span className="text-xs text-neutral-400 dark:text-neutral-500">
            JPG, PNG, WebP, GIF • max 5 MB
          </span>
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onSelectFile(file);
          e.target.value = '';
        }}
      />

      {error && <p className="mt-2 text-xs font-medium text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}
