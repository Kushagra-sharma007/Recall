import { ArrowRight, Search } from 'lucide-react';
import { type ReactElement, type SubmitEvent, useState } from 'react';

import { Button } from '@/components/ui/button';
import { SUGGESTED_TOPICS, TOPIC_INPUT_MAX_LENGTH } from '@/constants/lessons';

interface TopicSearchBoxProps {
  isLoading: boolean;
  onSubmit: (topic: string) => void;
}

export function TopicSearchBox({ isLoading, onSubmit }: TopicSearchBoxProps): ReactElement {
  const [topic, setTopic] = useState('');

  function handleSubmit(event: SubmitEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (topic.trim()) {
      onSubmit(topic.trim());
    }
  }

  return (
    <div className="grid grid-cols-1 gap-4">
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-3 rounded-full border border-input bg-card p-2 pl-4 transition-colors focus-within:border-primary sm:pl-5"
      >
        <Search className="size-5 shrink-0 text-muted-foreground" aria-hidden />
        <TopicInput value={topic} onChange={setTopic} />
        <Button
          type="submit"
          disabled={isLoading || !topic.trim()}
          className="h-11 rounded-full px-4 sm:px-6"
        >
          {isLoading ? 'Working…' : 'Analyze'}
          <ArrowRight data-icon="inline-end" />
        </Button>
      </form>
      <SuggestedTopics
        isDisabled={isLoading}
        onPick={(suggestion) => {
          setTopic(suggestion);
          onSubmit(suggestion);
        }}
      />
    </div>
  );
}

interface SuggestedTopicsProps {
  isDisabled: boolean;
  onPick: (suggestion: string) => void;
}

function SuggestedTopics({ isDisabled, onPick }: SuggestedTopicsProps): ReactElement {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2 text-sm">
      <span className="text-muted-foreground">Try</span>
      {SUGGESTED_TOPICS.map((suggestion) => (
        <button
          key={suggestion}
          type="button"
          disabled={isDisabled}
          onClick={() => {
            onPick(suggestion);
          }}
          className="rounded-full border bg-card px-3 py-1.5 font-medium transition-colors hover:bg-muted disabled:opacity-50"
        >
          {suggestion}
        </button>
      ))}
    </div>
  );
}

interface TopicInputProps {
  value: string;
  onChange: (value: string) => void;
}

function TopicInput({ value, onChange }: TopicInputProps): ReactElement {
  return (
    <input
      autoFocus
      aria-label="Topic or link"
      value={value}
      maxLength={TOPIC_INPUT_MAX_LENGTH}
      onChange={(event) => {
        onChange(event.target.value);
      }}
      placeholder="Generative AI"
      className="min-w-0 flex-1 bg-transparent text-lg outline-none placeholder:text-muted-foreground"
    />
  );
}
