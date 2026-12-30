import { ArrowRight, EyeOff } from 'lucide-react';
import { type FocusEvent, type ReactElement, type SubmitEvent, useState } from 'react';

import { Button } from '@/components/ui/button';
import { BRAIN_DUMP_MAX_LENGTH } from '@/constants/lessons';
import { FormAlert } from '@/features/auth/components/form-alert';
import { getDraft, saveDraft } from '@/lib/draft-storage';

import { useSubmitBrainDump } from '../hooks/use-submit-brain-dump';

interface BrainDumpFormProps {
  lessonId: string;
  onChecked: () => void;
}

export function BrainDumpForm({ lessonId, onChecked }: BrainDumpFormProps): ReactElement {
  const [text, setText] = useState(() => getDraft(lessonId));
  const { mutate, isPending, error } = useSubmitBrainDump(lessonId);

  function handleChange(newText: string): void {
    setText(newText);
    saveDraft(lessonId, newText);
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>): void {
    event.preventDefault();
    mutate({ text, dontRemember: false }, { onSuccess: onChecked });
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-6">
      <header className="grid gap-3">
        <h1 className="text-4xl font-semibold md:text-[43px]">Write everything you remember</h1>
        <p className="text-muted-foreground">
          Key points are hidden now. Write in your own words, in any order. Rough notes are fine.
        </p>
      </header>
      <BrainDumpBox text={text} isReadOnly={isPending} onChange={handleChange} />
      {error && <FormAlert message={error.message} />}
      <BrainDumpActions
        isChecking={isPending}
        hasText={text.trim() !== ''}
        onDontRemember={() => {
          mutate({ text: '', dontRemember: true }, { onSuccess: onChecked });
        }}
      />
    </form>
  );
}

interface BrainDumpActionsProps {
  isChecking: boolean;
  hasText: boolean;
  onDontRemember: () => void;
}

function BrainDumpActions({
  isChecking,
  hasText,
  onDontRemember,
}: BrainDumpActionsProps): ReactElement {
  return (
    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
      <Button
        variant="ghost"
        disabled={isChecking || hasText}
        onClick={onDontRemember}
        className="h-11 rounded-full px-4 font-semibold"
      >
        I don&apos;t remember anything
      </Button>
      <Button
        type="submit"
        disabled={isChecking || !hasText}
        className="h-11 rounded-full px-6 font-semibold"
      >
        {isChecking ? 'Checking…' : 'Check my recall'}
        <ArrowRight data-icon="inline-end" />
      </Button>
    </div>
  );
}

interface BrainDumpBoxProps {
  text: string;
  isReadOnly: boolean;
  onChange: (text: string) => void;
}

function BrainDumpBox({ text, isReadOnly, onChange }: BrainDumpBoxProps): ReactElement {
  return (
    <div className="rounded-2xl border border-input bg-card p-6 transition-colors focus-within:border-primary">
      <textarea
        autoFocus
        aria-label="What you remember"
        placeholder="Start typing what you remember…"
        value={text}
        readOnly={isReadOnly}
        maxLength={BRAIN_DUMP_MAX_LENGTH}
        onFocus={moveCursorToEnd}
        onChange={(event) => {
          onChange(event.target.value);
        }}
        className="block min-h-64 w-full resize-none bg-transparent text-lg outline-none placeholder:text-muted-foreground"
      />
      <div className="mt-4 flex justify-between gap-4 text-sm text-muted-foreground">
        <span>{getWordCountText(text)}</span>
        <span className="flex items-center gap-2">
          <EyeOff className="size-4" aria-hidden />
          Key points hidden
        </span>
      </div>
    </div>
  );
}

/** A saved draft is continued at its end, but the browser puts the cursor at the start. */
function moveCursorToEnd({ currentTarget }: FocusEvent<HTMLTextAreaElement>): void {
  const { length } = currentTarget.value;
  currentTarget.setSelectionRange(length, length);
}

function getWordCountText(text: string): string {
  const wordCount = text.split(/\s+/).filter((word) => word !== '').length;
  return wordCount === 1 ? '1 word' : `${wordCount} words`;
}
