'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError, messageOf } from '@/api/client';
import type { OnProgress } from '@/api/upload';
import { photoProblem } from '@/lib/uploads';

export type Upload = {
  key: string;
  file: File;
  /** `failed` can work the next time, `refused` never does with this file. */
  state: 'waiting' | 'sending' | 'failed' | 'refused';
  part: number;
  problem?: string;
};

const NEVER = [400, 409, 413, 415];
let last = 0;

/** Sends photos one after the other, so a slow line is not shared. Each one has its own result. */
export function useUploads(send: (file: File, onProgress: OnProgress) => Promise<void>) {
  const [uploads, setUploads] = useState<Upload[]>([]);
  const isSending = useRef(false);
  const change = useCallback((key: string, news: Partial<Upload>) => {
    setUploads((all) => all.map((upload) => (upload.key === key ? { ...upload, ...news } : upload)));
  }, []);
  const remove = useCallback((key: string) => {
    setUploads((all) => all.filter((upload) => upload.key !== key));
  }, []);

  useEffect(() => {
    const next = uploads.find(({ state }) => state === 'waiting');
    if (!next || isSending.current) return;
    isSending.current = true;
    change(next.key, { state: 'sending', part: 0, problem: undefined });
    send(next.file, (part) => change(next.key, { part })).then(
      () => {
        isSending.current = false;
        remove(next.key);
      },
      (error: unknown) => {
        isSending.current = false;
        const isFinal = error instanceof ApiError && NEVER.includes(error.status);
        const said = error instanceof ApiError ? error.details.fields?.photo : undefined;
        change(next.key, { state: isFinal ? 'refused' : 'failed', problem: said ?? messageOf(error) });
      },
    );
  }, [uploads, send, change, remove]);

  /** `room` is how many more fit. The others are named, not dropped in silence. */
  const add = (files: File[], room: number) => {
    const taken = uploads.filter(({ state }) => state !== 'refused').length;
    let free = room - taken;
    const added = files.map((file): Upload => {
      const problem = photoProblem(file) ?? (free > 0 ? null : 'There is no room for this photo any more.');
      if (!problem) free -= 1;
      last += 1;
      const base = { key: `upload-${last}`, file, part: 0 };
      return problem ? { ...base, state: 'refused', problem } : { ...base, state: 'waiting' };
    });
    setUploads((all) => [...all, ...added]);
  };

  return { uploads, add, remove, again: (key: string) => change(key, { state: 'waiting' }) };
}
