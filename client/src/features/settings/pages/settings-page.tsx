import type { ReactElement } from 'react';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/features/auth/components/form-alert';

import { SaveStatus } from '../components/save-status';
import { SettingsCards } from '../components/settings-cards';
import { useSettings } from '../hooks/use-settings';
import { useUpdateSettings } from '../hooks/use-update-settings';
import type { Settings } from '../types';

export function SettingsPage(): ReactElement {
  return (
    <section className="mx-auto max-w-4xl">
      <h1 className="text-4xl font-semibold">Settings</h1>
      <SettingsContent />
    </section>
  );
}

function SettingsContent(): ReactElement {
  const settingsQuery = useSettings();
  const updateMutation = useUpdateSettings();

  if (settingsQuery.isPending) {
    return <p className="mt-8 text-muted-foreground">Loading your settings…</p>;
  }
  if (settingsQuery.isError) {
    return (
      <div className="mt-8 grid max-w-md gap-4">
        <FormAlert message={settingsQuery.error.message} />
        <Button
          variant="outline"
          className="w-fit rounded-full"
          onClick={() => void settingsQuery.refetch()}
        >
          Try again
        </Button>
      </div>
    );
  }

  const settings = settingsQuery.data;
  function updateSettings(changes: Partial<Settings>): void {
    updateMutation.mutate({ ...settings, ...changes });
  }

  return (
    <>
      <SettingsCards settings={settings} onChange={updateSettings} />
      <SaveStatus isSaving={updateMutation.isPending} hasFailed={updateMutation.isError} />
    </>
  );
}
