import { LENGTHS, lengthHint } from '@/lib/limits';
import { TextArea } from '@/ui/field';

/** Why something is not accepted. The farmer can only do better with a real reason. */
export const Reason = ({ label, error }: { label: string; error?: string }) => (
  <TextArea
    name="reason"
    label={label}
    hint={`The farmer reads this text. ${lengthHint(LENGTHS.reason)}`}
    error={error}
  />
);
