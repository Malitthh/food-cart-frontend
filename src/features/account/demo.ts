import 'server-only';
import type { Role } from '@/api/schemas';

export type DemoAccount = { name: string; role: Role; does: string; email: string; password: string };

/** The made-up people that `npm run demo` of the back end creates. They exist nowhere else. */
const PEOPLE: [name: string, role: Role, does: string][] = [
  ['Emma Clarke', 'customer', 'buys food for a home'],
  ['Lucy Harper', 'restaurant', 'buys for a restaurant'],
  ['Ruby Anderson', 'farmer', 'sells from a farm'],
  ['Noah Parker', 'driver', 'brings the food'],
  ['Liam Walker', 'employee', 'works in the office'],
  ['Olivia Bennett', 'admin', 'runs the business'],
];
const PASSWORD = 'Practice-123';

/** Empty unless somebody switched the demo on, so the browser of a real shop never hears of these people. */
export function demoAccounts(): DemoAccount[] {
  if (process.env.SHOW_DEMO_ACCOUNTS !== 'true') return [];
  return PEOPLE.map(([name, role, does]) => ({
    name,
    role,
    does,
    email: `${role}@foodcart.example`,
    password: PASSWORD,
  }));
}
