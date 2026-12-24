import { Globe } from 'lucide-react';
import type { ReactElement } from 'react';

import { formatTimeZoneOffset } from '@/lib/time';

import type { Settings } from '../types';
import { LabeledSwitch } from './labeled-switch';
import { ReminderTimePicker } from './reminder-time-picker';
import { SettingsCard } from './settings-card';
import { StudyTimePicker } from './study-time-picker';

interface SettingsCardsProps {
  settings: Settings;
  onChange: (changes: Partial<Settings>) => void;
}

export function SettingsCards({ settings, onChange }: SettingsCardsProps): ReactElement {
  return (
    <div className="mt-8 grid gap-5">
      <SettingsCard
        title="Daily study time"
        description="Your reviews and new lessons fit inside this time each day."
      >
        <StudyTimePicker
          value={settings.dailyMinutes}
          onChange={(dailyMinutes) => {
            onChange({ dailyMinutes });
          }}
        />
      </SettingsCard>
      <SettingsCard
        title="Reminder email"
        description="At most one email a day, only when something is due."
      >
        <ReminderSettings settings={settings} onChange={onChange} />
      </SettingsCard>
      <SettingsCard
        title="Weekly report"
        description="Sent every Sunday with your study days, accuracy, and strongest and weakest topic."
      >
        <LabeledSwitch
          label="Weekly progress email"
          isChecked={settings.weeklyReportEnabled}
          onChange={(weeklyReportEnabled) => {
            onChange({ weeklyReportEnabled });
          }}
        />
      </SettingsCard>
      <SettingsCard title="Time zone" description="Taken from your browser. Reminders use it.">
        <TimeZoneBadge timeZone={settings.timeZone} />
      </SettingsCard>
    </div>
  );
}

function ReminderSettings({ settings, onChange }: SettingsCardsProps): ReactElement {
  return (
    <div className="grid gap-5">
      <LabeledSwitch
        label="Daily reminder"
        isChecked={settings.reminderEnabled}
        onChange={(reminderEnabled) => {
          onChange({ reminderEnabled });
        }}
      />
      {settings.reminderEnabled && (
        <div className="grid gap-2">
          <p className="text-sm text-muted-foreground">Send at</p>
          <ReminderTimePicker
            value={settings.reminderTime}
            onChange={(reminderTime) => {
              onChange({ reminderTime });
            }}
          />
        </div>
      )}
    </div>
  );
}

function TimeZoneBadge({ timeZone }: { timeZone: string }): ReactElement {
  return (
    <p className="flex w-fit items-center gap-2 rounded-full border bg-secondary px-4 py-2 text-sm">
      <Globe className="size-4 text-muted-foreground" aria-hidden="true" />
      {timeZone} ({formatTimeZoneOffset(timeZone)})
    </p>
  );
}
