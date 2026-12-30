import { type ComponentProps, type ReactElement, useId } from 'react';

import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

interface QuestionTextFieldProps extends ComponentProps<'textarea'> {
  label: string;
  /** Says what the text is used for. */
  hint?: string;
  error?: string;
}

/** A text box that grows with its text. */
export function QuestionTextField({
  label,
  hint,
  error,
  className,
  ...textareaProps
}: QuestionTextFieldProps): ReactElement {
  const fieldId = useId();
  const errorId = `${fieldId}-error`;

  return (
    <div className={cn('grid gap-2', className)}>
      <Label htmlFor={fieldId}>{label}</Label>
      {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
      <textarea
        {...textareaProps}
        id={fieldId}
        rows={1}
        aria-invalid={error !== undefined}
        aria-describedby={error === undefined ? undefined : errorId}
        className="field-sizing-content max-h-48 w-full resize-none rounded-lg border border-input bg-secondary px-3 py-2 text-base transition-colors outline-none focus-visible:border-ring aria-invalid:border-destructive md:text-sm"
      />
      {error !== undefined && (
        <p id={errorId} className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
