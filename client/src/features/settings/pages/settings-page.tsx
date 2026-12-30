import type { ReactElement } from 'react';

import { LoadError } from '@/components/common/load-error';
import { usePageTitle } from '@/lib/use-page-title';

import { SaveStatus } from '../components/save-status';
import { SettingsCards } from '../components/settings-cards';
import { SettingsSkeleton } from '../components/settings-skeleton';
import { useSettings } from '../hooks/use-settings';
import { useUpdateSettings } from '../hooks/use-update-settings';
import type { Settings } from '../types';

export function SettingsPage(): ReactElement {
  usePageTitle('Settings');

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
    return <SettingsSkeleton />;
  }
  if (settingsQuery.isError) {
    return (
      <div className="mt-8">
        <LoadError
          message={settingsQuery.error.message}
          onRetry={() => void settingsQuery.refetch()}
        />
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
