import type { ReactElement } from 'react';

import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

interface LabeledSwitchProps {
  label: string;
  isChecked: boolean;
  onChange: (isChecked: boolean) => void;
}

export function LabeledSwitch({ label, isChecked, onChange }: LabeledSwitchProps): ReactElement {
  return (
    <Label className="w-fit cursor-pointer gap-3 text-base font-medium">
      <Switch aria-label={label} checked={isChecked} onCheckedChange={onChange} />
      {label}
    </Label>
  );
}
