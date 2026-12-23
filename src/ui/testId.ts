import type { InputHTMLAttributes } from 'react';

export type TestIdProps = { 'data-testid'?: string };

export function htmlInputProps(testId?: string): InputHTMLAttributes<HTMLInputElement> {
  return { 'data-testid': testId } as unknown as InputHTMLAttributes<HTMLInputElement>;
}
