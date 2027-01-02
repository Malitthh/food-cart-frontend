'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '@/api/browser';
import { messageOf } from '@/api/client';
import type { OwnPhoto } from '@/api/schemas';
import { captionForm } from '@/lib/forms';
import { Field } from '@/ui/field';
import { useInTurn } from '@/ui/use-in-turn';

const PAUSE = 1000;
type Props = { photo: OwnPhoto; label: string; onSaved: (photo: OwnPhoto) => void };

/** A caption saves itself after a short pause, and at once when somebody leaves the field. */
export function CaptionField({ photo: { id, caption }, label, onSaved }: Props) {
  const [text, setText] = useState(caption);
  const [news, setNews] = useState<{ saved?: boolean; error?: string }>({});
  const sent = useRef(caption);
  const inTurn = useInTurn();

  const save = useCallback(async () => {
    const { data, error } = captionForm.safeParse({ caption: text });
    if (error) return setNews({ error: error.issues[0]?.message });
    if (data.caption === sent.current) return;
    const before = sent.current;
    sent.current = data.caption;
    try {
      onSaved(await inTurn(() => api.savePhoto(id, data.caption)));
      setNews({ saved: true });
    } catch (problem) {
      sent.current = before;
      setNews({ error: messageOf(problem) });
    }
  }, [id, text, onSaved, inTurn]);

  useEffect(() => {
    const timer = setTimeout(save, PAUSE);
    return () => clearTimeout(timer);
  }, [save]);

  return (
    <div className="relative">
      <Field
        name={`caption-${id}`}
        testId="farm-photo-caption"
        label={label}
        optional
        value={text}
        error={news.error}
        onBlur={save}
        onChange={(event) => {
          setText(event.target.value);
          setNews({});
        }}
      />
      <p role="status" className="absolute top-0 right-0 text-[0.9375rem] font-medium text-leaf">
        {news.saved && 'Saved'}
      </p>
    </div>
  );
}
