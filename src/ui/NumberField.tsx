import { useState } from 'react';
import TextField from '@mui/material/TextField';
import { htmlInputProps } from './testId';

export interface NumberFieldProps {
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  testId?: string;
  onCommit: (value: number) => void;
}

export function NumberField({
  label,
  value,
  min,
  max,
  step = 1,
  disabled,
  testId,
  onCommit
}: NumberFieldProps) {
  const [text, setText] = useState(String(value));
  const [syncedValue, setSyncedValue] = useState(value);

  if (value !== syncedValue) {
    setSyncedValue(value);
    setText(String(value));
  }

  const commit = () => {
    const parsed = Number(text);
    if (!Number.isFinite(parsed)) {
      setText(String(value));
      return;
    }
    let next = Math.round(parsed);
    if (min !== undefined) {
      next = Math.max(min, next);
    }
    if (max !== undefined) {
      next = Math.min(max, next);
    }
    setText(String(next));
    if (next !== value) {
      onCommit(next);
    }
  };

  return (
    <TextField
      label={label}
      type="number"
      size="small"
      value={text}
      disabled={disabled}
      onChange={(event) => setText(event.target.value)}
      onBlur={commit}
      onKeyDown={(event) => {
        if (event.key === 'Enter') {
          commit();
          (event.target as HTMLInputElement).blur();
        }
      }}
      slotProps={{ htmlInput: { ...htmlInputProps(testId), min, max, step } }}
      sx={{ width: 104 }}
    />
  );
}
