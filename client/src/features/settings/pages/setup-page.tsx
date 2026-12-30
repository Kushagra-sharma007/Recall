import { useState, type ReactElement } from 'react';

import { RecallLogo } from '@/components/common/recall-logo';
import { NightSky } from '@/components/layout/night-sky';
import { DEFAULT_SETTINGS } from '@/constants/settings';
import { FormAlert } from '@/features/auth/components/form-alert';
import { getBrowserTimeZone } from '@/lib/time';
import { usePageTitle } from '@/lib/use-page-title';

import { SetupFooter } from '../components/setup-footer';
import { SetupSteps } from '../components/setup-steps';
import { useSaveSettings } from '../hooks/use-save-settings';
import type { Settings } from '../types';

export function SetupPage(): ReactElement {
  usePageTitle('Set up');
  const [settings, setSettings] = useState<Settings>(() => ({
    ...DEFAULT_SETTINGS,
    timeZone: getBrowserTimeZone(),
  }));
  const saveMutation = useSaveSettings();

  function updateSettings(changes: Partial<Settings>): void {
    setSettings((current) => ({ ...current, ...changes }));
  }

  return (
    <main className="relative isolate min-h-svh overflow-hidden px-6 py-12">
      <NightSky />
      <div className="mx-auto max-w-3xl animate-in duration-700 fade-in-0 slide-in-from-bottom-4 motion-reduce:animate-none">
        <RecallLogo />
        <h1 className="mt-10 text-3xl font-semibold md:text-4xl">Set up your daily routine</h1>
        <p className="mt-3 text-muted-foreground">
          Three quick choices, then add your first topic.
        </p>
        <SetupSteps settings={settings} onChange={updateSettings} />
        {saveMutation.error !== null && (
          <div className="mt-6">
            <FormAlert message={saveMutation.error.message} />
          </div>
        )}
        <SetupFooter
          timeZone={settings.timeZone}
          isSaving={saveMutation.isPending}
          onSave={() => {
            saveMutation.mutate(settings);
          }}
          onSkip={() => {
            saveMutation.mutate({ ...DEFAULT_SETTINGS, timeZone: settings.timeZone });
          }}
        />
      </div>
    </main>
  );
}
