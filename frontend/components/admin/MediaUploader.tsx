"use client";

import { useRef, useState } from "react";
import { Icon } from "@/components/simple/Icon";

type UploadResult = { url: string; mediaType: "image" | "video" };

/** A big dashed tile: tap to choose a photo or video, or drop files on it. */
export function MediaUploader({
  section,
  accept = "image/*,video/*",
  label = "Upload file",
  multiple = false,
  onUploaded,
}: {
  section: string;
  accept?: string;
  label?: string;
  multiple?: boolean;
  onUploaded: (result: UploadResult) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [doneCount, setDoneCount] = useState(0);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const doneTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  async function uploadOne(file: File): Promise<UploadResult> {
    const formData = new FormData();
    formData.set("file", file);
    formData.set("section", section);
    const res = await fetch("/api/admin/upload", { method: "POST", body: formData });
    // A timeout/proxy error (e.g. a 502/504 from the host) returns an HTML
    // or empty body, not JSON — parse defensively so that shows up as a
    // readable error instead of crashing on res.json() itself.
    const data = await res.json().catch(() => null);
    if (!res.ok || !data) {
      throw new Error(data?.error || `Upload failed for ${file.name} (HTTP ${res.status})`);
    }
    return data as UploadResult;
  }

  async function uploadMany(files: File[]) {
    setBusy(true);
    setError(null);
    setDoneCount(0);
    setProgress({ done: 0, total: files.length });
    let done = 0;
    try {
      for (let i = 0; i < files.length; i++) {
        const result = await uploadOne(files[i]);
        onUploaded(result);
        done = i + 1;
        setProgress({ done, total: files.length });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setBusy(false);
      setProgress(null);
      if (inputRef.current) inputRef.current.value = "";
      if (done > 0) {
        setDoneCount(done);
        if (doneTimerRef.current) clearTimeout(doneTimerRef.current);
        doneTimerRef.current = setTimeout(() => setDoneCount(0), 4000);
      }
    }
  }

  const wantsVideo = accept.includes("video");
  const wantsImage = accept.includes("image");
  const kindWord = wantsImage && wantsVideo ? "photo or video" : wantsVideo ? "video" : "photo";
  const title = busy
    ? progress && progress.total > 1
      ? `Uploading ${Math.min(progress.done + 1, progress.total)} of ${progress.total}…`
      : "Uploading… please wait"
    : label;
  const percent = progress && progress.total > 0 ? Math.round((progress.done / progress.total) * 100) : 0;

  return (
    <div>
      <button
        type="button"
        disabled={busy}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          if (busy) return;
          const files = Array.from(e.dataTransfer.files ?? []);
          if (files.length) uploadMany(multiple ? files : files.slice(0, 1));
        }}
        className={`flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-5 py-7 text-center transition-colors disabled:cursor-wait focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-gold-500 ${
          dragOver ? "border-plum-700 bg-plum-100" : "border-plum-700/30 bg-paper hover:border-plum-700 hover:bg-plum-100/60"
        }`}
      >
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-plum-800 shadow-sm">
          {busy ? (
            <span className="h-7 w-7 animate-spin rounded-full border-[3px] border-plum-100 border-t-plum-800" aria-hidden="true" />
          ) : (
            <Icon name={wantsVideo && !wantsImage ? "camera" : "photo"} className="h-7 w-7" />
          )}
        </span>
        <span className="text-lg font-bold text-plum-900">{title}</span>
        {!busy && (
          <span className="text-base text-plum-500">
            Tap here to choose a {kindWord}
            {multiple ? " — you can pick many at once" : ""}
          </span>
        )}
        {busy && progress && progress.total > 1 && (
          <span className="mt-1 block h-2.5 w-full max-w-xs overflow-hidden rounded-full bg-white" aria-hidden="true">
            <span className="block h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${Math.max(percent, 6)}%` }} />
          </span>
        )}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          if (files.length) uploadMany(files);
        }}
      />
      <div aria-live="polite">
        {doneCount > 0 && !error && (
          <p className="mt-2 flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-2.5 text-base font-semibold text-emerald-800">
            <Icon name="check" className="h-5 w-5" />
            {doneCount > 1 ? `${doneCount} files uploaded ✓` : "Uploaded ✓"}
          </p>
        )}
      </div>
      {error && (
        <p role="alert" className="mt-2 flex items-start gap-2 rounded-xl bg-red-50 px-4 py-3 text-base text-red-700">
          <Icon name="alert" className="mt-0.5 h-5 w-5 shrink-0" />
          <span>
            <strong className="font-semibold">Upload did not work.</strong> {error.replace(/\.$/, "")}. Please try again. If it still fails, try a
            smaller file or check your internet.
          </span>
        </p>
      )}
    </div>
  );
}
