import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

type Schema = { $ref?: string; properties?: Record<string, Schema>; items?: Schema } & Record<
  string,
  unknown
>;

/** Where `npm run demo` looks for the back end too. */
export const home = resolve(process.env.BACKEND_DIR ?? '../food-cart-backend');
const contract = `${home}/docs/openapi.yaml`;

/** Its description can be read when the back end lies next door and its packages are installed. */
export const hasContract = existsSync(contract) && existsSync(`${home}/node_modules/yaml`);

let known: Schema | undefined;
function readContract(): Schema {
  const { parse } = createRequire(`${home}/package.json`)('yaml') as { parse: (text: string) => Schema };
  known ??= parse(readFileSync(contract, 'utf8'));
  return known;
}
const at = (start: Schema, steps: string[]) => steps.reduce((part, step) => part?.[step] as Schema, start);

export const contractText = (method: string, path: string) =>
  String(at(readContract(), ['paths', path, method]).description);

/** Finds one field of a request, such as "address.line1" or "items[].quantity". */
export function contractField(method: string, path: string, field: string): Schema {
  const all = readContract();
  const follow = (schema: Schema): Schema => {
    if (schema?.$ref) return follow(at(all, schema.$ref.slice(2).split('/')));
    const choices = (schema?.anyOf ?? schema?.oneOf) as Schema[] | undefined;
    const real = choices?.find(({ type }) => type !== 'null');
    return real ? follow(real) : schema;
  };
  const body = at(all, ['paths', path, method, 'requestBody', 'content', 'application/json', 'schema']);
  const found = field
    .replaceAll('[]', '.[]')
    .split('.')
    .reduce((schema, step) => {
      const { items, properties } = follow(schema);
      return (step === '[]' ? items : properties?.[step]) as Schema;
    }, body);
  if (!found) throw new Error(`${method} ${path} has no field ${field}`);
  return follow(found);
}
