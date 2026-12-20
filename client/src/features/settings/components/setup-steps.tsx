import type { ReactElement } from 'react';

import type { Settings } from '../types';
import { LabeledSwitch } from './labeled-switch';
import { ReminderTimePicker } from './reminder-time-picker';
import { SetupStep } from './setup-step';
import { StudyTimePicker } from './study-time-picker';

interface SetupStepsProps {
  settings: Settings;
  onChange: (changes: Partial<Settings>) => void;
}

export function SetupSteps({ settings, onChange }: SetupStepsProps): ReactElement {
  return (
    <div className="mt-10 grid gap-6">
      <SetupStep
        stepNumber={1}
        title="How much time can you study each day?"
        description="Recall fits your reviews and new lessons inside this time. You can change it later."
      >
        <StudyTimePicker
          value={settings.dailyMinutes}
          onChange={(dailyMinutes) => {
            onChange({ dailyMinutes });
          }}
        />
      </SetupStep>
      <SetupStep
        stepNumber={2}
        title="Daily reminder email"
        description="One email at your reminder time, only when something is due."
      >
        <ReminderSettings settings={settings} onChange={onChange} />
      </SetupStep>
      <SetupStep
        stepNumber={3}
        title="Weekly progress email"
        description="Every Sunday: study days, questions reviewed, strongest and weakest topic."
      >
        <LabeledSwitch
          label="Send me the weekly report"
          isChecked={settings.weeklyReportEnabled}
          onChange={(weeklyReportEnabled) => {
            onChange({ weeklyReportEnabled });
          }}
        />
      </SetupStep>
    </div>
  );
}

function ReminderSettings({ settings, onChange }: SetupStepsProps): ReactElement {
  return (
    <div className="grid gap-5">
      <LabeledSwitch
        label="Send me a reminder"
        isChecked={settings.reminderEnabled}
        onChange={(reminderEnabled) => {
          onChange({ reminderEnabled });
        }}
      />
      {settings.reminderEnabled && (
        <ReminderTimePicker
          value={settings.reminderTime}
          onChange={(reminderTime) => {
            onChange({ reminderTime });
          }}
        />
      )}
    </div>
  );
}
