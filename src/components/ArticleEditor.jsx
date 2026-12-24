'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCrown,
  faLockOpen,
  faPlus,
  faTrashCan,
  faPaperPlane,
  faFloppyDisk,
  faImages,
} from '@fortawesome/free-solid-svg-icons';
import { apiRequest, resolveImageUrl } from '@/lib/api';
import { useToast } from '@/context/ToastContext';
import ImageSlotUploader from './ImageSlotUploader';

export default function ArticleEditor({ initialArticle = null, mode = 'create' }) {
  const router = useRouter();
  const toast = useToast();
  const extraInputRef = useRef(null);

  const [title, setTitle] = useState(initialArticle?.title || '');
  const [subtitle, setSubtitle] = useState(initialArticle?.subtitle || '');
  const [body, setBody] = useState(initialArticle?.body || '');
  const [tags, setTags] = useState(
    initialArticle?.tags ? initialArticle.tags.join(', ') : ''
  );
  const [isPaid, setIsPaid] = useState(Boolean(initialArticle?.isPaid));

  // Slot 1: Header (Compulsory)
  const [headerFile, setHeaderFile] = useState(null);
  const [headerPreview, setHeaderPreview] = useState(
    resolveImageUrl(initialArticle?.headerImage)
  );

  // Slot 2: Middle (Optional)
  const [middleFile, setMiddleFile] = useState(null);
  const [middlePreview, setMiddlePreview] = useState(
    resolveImageUrl(initialArticle?.middleImage)
  );
  const [removeMiddle, setRemoveMiddle] = useState(false);

  // Slot 3: Conclusion (Optional)
  const [conclusionFile, setConclusionFile] = useState(null);
  const [conclusionPreview, setConclusionPreview] = useState(
    resolveImageUrl(initialArticle?.conclusionImage)
  );
  const [removeConclusion, setRemoveConclusion] = useState(false);

  // Slot 4+: Extra Images (Optional)
  const [existingExtras, setExistingExtras] = useState(initialArticle?.extraImages || []);
  const [newExtraItems, setNewExtraItems] = useState([]); // { file, preview }

  const [error, setError] = useState('');
  const [headerError, setHeaderError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    return () => {
      newExtraItems.forEach((item) => URL.revokeObjectURL(item.preview));
    };
  }, [newExtraItems]);

  const selectSlotFile = (file, setFile, setPreview, setRemoveFlag) => {
    setFile(file);
    setPreview(URL.createObjectURL(file));
    if (setRemoveFlag) setRemoveFlag(false);
  };

  const handleAddExtras = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const mapped = files.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));
    setNewExtraItems((prev) => [...prev, ...mapped]);
    e.target.value = '';
  };

  const removeNewExtra = (idx) => {
    setNewExtraItems((prev) => {
      const target = prev[idx];
      if (target) URL.revokeObjectURL(target.preview);
      return prev.filter((_, i) => i !== idx);
    });
  };

  const handleSubmit = async (targetStatus = 'published') => {
    setError('');
    setHeaderError('');

    if (!title.trim()) {
      setError('Please enter an article title.');
      toast.warning('Please enter an article title.');
      return;
    }
    if (!body.trim()) {
      setError('Please write your article content.');
      toast.warning('Please write your article content.');
      return;
    }
    if (!headerPreview && !headerFile) {
      setHeaderError('First header image is compulsory before publishing.');
      setError('Please upload the compulsory header photo.');
      toast.warning('First header image is compulsory.');
      return;
    }

    const formData = new FormData();
    formData.append('title', title.trim());
    formData.append('subtitle', subtitle.trim());
    formData.append('body', body.trim());
    formData.append('tags', tags);
    formData.append('isPaid', String(isPaid));
    formData.append('status', targetStatus);

    if (headerFile) formData.append('headerImage', headerFile);
    if (middleFile) formData.append('middleImage', middleFile);
    if (removeMiddle) formData.append('removeMiddleImage', 'true');
    if (conclusionFile) formData.append('conclusionImage', conclusionFile);
    if (removeConclusion) formData.append('removeConclusionImage', 'true');

    if (mode === 'edit') {
      formData.append('existingExtraImages', JSON.stringify(existingExtras));
    }
    newExtraItems.forEach((item) => {
      formData.append('extraImages', item.file);
    });

    setSubmitting(true);
    try {
      const endpoint =
        mode === 'edit' && initialArticle?._id
          ? `/api/articles/${initialArticle._id}`
          : '/api/articles';
      const method = mode === 'edit' ? 'PUT' : 'POST';

      const data = await apiRequest(endpoint, {
        method,
        body: formData,
        isFormData: true,
      });

      toast.success(
        targetStatus === 'draft'
          ? 'Draft saved successfully.'
          : mode === 'edit'
          ? 'Article updated!'
          : 'Article published!',
        { title: targetStatus === 'draft' ? 'Saved' : 'Published' }
      );
      router.push(`/articles/${data.article.slug}`);
      router.refresh();
    } catch (err) {
      const msg = err.message || 'Could not save article.';
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const wordCount = body.trim() ? body.trim().split(/\s+/).length : 0;

  return (
    <div className="mx-auto max-w-4xl animate-fade-up px-5 py-10">
      <div className="mb-8 flex flex-col gap-4 border-b border-editorial-border pb-6 dark:border-neutral-800 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-ink dark:text-white">
            {mode === 'edit' ? 'Edit Story' : 'Write a New Story'}
          </h1>
          <p className="mt-1 text-sm text-ink-muted dark:text-neutral-400">
            {wordCount} words • First header image is compulsory; middle, conclusion, and extra
            images are optional.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={submitting}
            onClick={() => handleSubmit('draft')}
            className="btn-outline"
          >
            <FontAwesomeIcon icon={faFloppyDisk} className="h-3.5 w-3.5" />
            Save Draft
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={() => handleSubmit('published')}
            className="btn-accent"
          >
            <FontAwesomeIcon icon={faPaperPlane} className="h-3.5 w-3.5" />
            {submitting
              ? 'Saving…'
              : mode === 'edit'
              ? 'Update & Publish'
              : 'Publish Story'}
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      {/* Title, Subtitle, Tags */}
      <div className="space-y-4">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Article headline…"
          className="w-full border-none bg-transparent font-display text-3xl font-bold text-ink placeholder:text-neutral-300 focus:outline-none dark:text-white dark:placeholder:text-neutral-600 sm:text-5xl"
          maxLength={180}
        />
        <input
          type="text"
          value={subtitle}
          onChange={(e) => setSubtitle(e.target.value)}
          placeholder="Add a compelling subtitle or summary (optional)"
          className="w-full border-none bg-transparent font-serif text-xl text-ink-muted placeholder:text-neutral-300 focus:outline-none dark:text-neutral-300 dark:placeholder:text-neutral-600"
          maxLength={320}
        />
        <input
          type="text"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          placeholder="Tags separated by commas (e.g. design, nextjs, storytelling)"
          className="w-full rounded-xl border border-editorial-border bg-ink-soft/40 px-4 py-2.5 text-sm text-ink placeholder:text-neutral-400 focus:border-ink focus:outline-none dark:border-neutral-700 dark:bg-[#151921] dark:text-white dark:placeholder:text-neutral-500 dark:focus:border-green-500"
        />
      </div>

      {/* Article Access (Free vs Paid) */}
      <div className="mt-8 rounded-2xl border border-editorial-border bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-[#151921]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-ink dark:text-white">Article Access Permission</h2>
            <p className="mt-0.5 text-xs text-ink-muted dark:text-neutral-400">
              Free articles are readable by everyone. Paid articles show only 20% to guests, with
              a Login button right underneath.
            </p>
          </div>
          <div className="inline-flex rounded-full border border-editorial-border bg-ink-soft p-1 dark:border-neutral-700 dark:bg-neutral-900">
            <button
              type="button"
              onClick={() => setIsPaid(false)}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition ${
                !isPaid
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              <FontAwesomeIcon icon={faLockOpen} className="h-3.5 w-3.5" />
              Free
            </button>
            <button
              type="button"
              onClick={() => setIsPaid(true)}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition ${
                isPaid ? 'bg-ink text-amber-300 shadow-sm' : 'text-ink-muted hover:text-ink'
              }`}
            >
              <FontAwesomeIcon icon={faCrown} className="h-3.5 w-3.5" />
              Paid
            </button>
          </div>
        </div>
      </div>

      {/* Multi-Image Slots */}
      <div className="mt-8">
        <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-ink dark:text-white">
          <FontAwesomeIcon icon={faImages} className="h-4 w-4 text-editorial-accent" />
          Article Photos
        </h2>

        <div className="grid gap-4 md:grid-cols-3">
          <ImageSlotUploader
            label="1. Header Photo"
            helperText="Displayed at the top of your article."
            required
            previewUrl={headerPreview}
            error={headerError}
            onSelectFile={(file) => {
              setHeaderError('');
              selectSlotFile(file, setHeaderFile, setHeaderPreview);
            }}
            onRemove={
              mode === 'create'
                ? () => {
                    setHeaderFile(null);
                    setHeaderPreview(null);
                  }
                : undefined
            }
          />

          <ImageSlotUploader
            label="2. Middle Photo"
            helperText="Auto-placed midway through your story."
            previewUrl={middlePreview}
            onSelectFile={(file) =>
              selectSlotFile(file, setMiddleFile, setMiddlePreview, setRemoveMiddle)
            }
            onRemove={() => {
              setMiddleFile(null);
              setMiddlePreview(null);
              setRemoveMiddle(true);
            }}
          />

          <ImageSlotUploader
            label="3. Conclusion Photo"
            helperText="Displayed near the closing paragraphs."
            previewUrl={conclusionPreview}
            onSelectFile={(file) =>
              selectSlotFile(
                file,
                setConclusionFile,
                setConclusionPreview,
                setRemoveConclusion
              )
            }
            onRemove={() => {
              setConclusionFile(null);
              setConclusionPreview(null);
              setRemoveConclusion(true);
            }}
          />
        </div>

        {/* Option to add more images */}
        <div className="mt-5 rounded-2xl border border-editorial-border bg-ink-soft/40 p-4 dark:border-neutral-800 dark:bg-[#151921]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-ink dark:text-white">4. Additional Images Gallery</h3>
              <p className="text-xs text-ink-muted dark:text-neutral-400">
                Optionally add more supporting photos anywhere in your story gallery.
              </p>
            </div>
            <button
              type="button"
              onClick={() => extraInputRef.current?.click()}
              className="btn-outline px-4 py-1.5 text-xs"
            >
              <FontAwesomeIcon icon={faPlus} className="h-3 w-3" />
              Add More Images
            </button>
            <input
              ref={extraInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              multiple
              className="hidden"
              onChange={handleAddExtras}
            />
          </div>

          {(existingExtras.length > 0 || newExtraItems.length > 0) && (
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {existingExtras.map((path, idx) => (
                <div
                  key={`existing-${path}-${idx}`}
                  className="group relative overflow-hidden rounded-xl border border-editorial-border bg-white"
                >
                  <img
                    src={resolveImageUrl(path)}
                    alt={`Extra ${idx + 1}`}
                    className="h-28 w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setExistingExtras((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-red-600 text-white shadow hover:bg-red-700"
                    aria-label="Remove image"
                  >
                    <FontAwesomeIcon icon={faTrashCan} className="h-3 w-3" />
                  </button>
                </div>
              ))}
              {newExtraItems.map((item, idx) => (
                <div
                  key={`new-${idx}`}
                  className="relative overflow-hidden rounded-xl border border-editorial-border bg-white"
                >
                  <img
                    src={item.preview}
                    alt={`New extra ${idx + 1}`}
                    className="h-28 w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removeNewExtra(idx)}
                    className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-red-600 text-white shadow hover:bg-red-700"
                    aria-label="Remove image"
                  >
                    <FontAwesomeIcon icon={faTrashCan} className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Article Body */}
      <div className="mt-8">
        <label className="mb-2 block text-sm font-semibold text-ink dark:text-white">
          Story Content
          <span className="ml-2 text-xs font-normal text-ink-muted dark:text-neutral-400">
            (Separate paragraphs with a blank line)
          </span>
        </label>
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={16}
          placeholder="Tell your story…&#10;&#10;Use blank lines between paragraphs for clean editorial spacing and automatic middle image placement."
          className="w-full rounded-2xl border border-editorial-border bg-white p-5 font-serif text-lg leading-relaxed text-ink placeholder:text-neutral-300 focus:border-ink focus:outline-none dark:border-neutral-700 dark:bg-[#151921] dark:text-neutral-100 dark:placeholder:text-neutral-600 dark:focus:border-green-500"
        />
      </div>
    </div>
  );
}
