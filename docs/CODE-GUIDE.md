# Code guide

How this code is written, and why. The weak examples come from the first version of this repo, from 2022.

## Principles

| Principle                           | Plain meaning                                                         | See it in                                                                      |
| ----------------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| One job each                        | A file has one reason to change                                       | `src/lib/` knows rules, `src/features/` knows screens, `src/ui/` knows neither |
| Say it once                         | A rule or a name lives in one place                                   | The name of the shop is only in `src/lib/brand.ts`                             |
| The back end decides                | We show prices, stock and rights, we do not work them out             | `src/features/basket/check.ts`                                                 |
| Keep together what changes together | A feature has its own folder, and pages only put features together    | `src/features/menus/`                                                          |
| The server first                    | A part runs in the browser only when somebody can click or type in it | `src/app/(shop)/products/[id]/page.tsx`                                        |
| Do not change data in place         | Make a new value, so the screen notices                               | `withQuantity` in `src/features/basket/store.ts`                               |
| Trust nothing from outside          | Answers, saved data and addresses are checked before use              | `src/api/schemas.ts`, `src/lib/params.ts`                                      |
| Keep it simple                      | No library for a few lines, no layer without a reason                 | `src/lib/local-store.ts`                                                       |

## Weak and better

### 1. The key to an account does not belong in the browser's storage

```js
// weak: every script on the page can read the key, and so can the next person at this computer
localStorage.setItem('@token', response.data.token);
localStorage.setItem('@user', response.data.user);
```

```ts
// better: the browser keeps the key in a cookie that no script can read, and only the server passes it on
const session = (await cookies()).get(SESSION_COOKIE);
```

28 files read that token again, each in its own way. Now `src/api/server.ts` is the only one.

### 2. A number that is money comes from one place

```jsx
// weak: the browser multiplies, with a price it saved before, and then writes ".00" behind it
<span>{product.price * product.quantity}.00</span>;
```

```tsx
// better: the back end sends the sum in cents, and one function writes it
{
  formatMoney(line.lineCents);
}
```

For $4.50 the weak one shows `4.5.00`. Our money tests start with cases like this.

### 3. Do not change what others are looking at

```js
// weak: the old list is changed, so React may not see that anything happened
state.cart.push(_cart);
return { ...state, numberCart: state.numberCart + 1 };
```

```ts
// better: a new list, and the number is counted when it is needed
return [...lines, { productId, quantity: allowed, seenCents }];
```

The weak one also keeps the same fact twice. One day `numberCart` and the list disagree.

### 4. A door for everybody is not a feature

```js
// weak: anybody on the internet writes files into the public folder of the shop
await writeFileSync(`./public/db/${uuid}.json`, JSON.stringify(req.body));
```

```ts
// better: this shop saves nothing. A call goes to the back end, which asks who you are
if (pathname.startsWith(API)) return NextResponse.rewrite(new URL(pathname + search, apiUrl()));
```

### 5. The server closes the area, not the menu

```js
// weak: the page is already in the browser when somebody asks who is looking
const token = window.localStorage.getItem('@token');
```

```tsx
// better: the layout asks first. The wrong role gets a 403, and nothing of the page is made
const visitor = await requireRole(['employee', 'admin']);
```

A hidden link is not a lock. The back end checks every call again, because a layout can be forgotten too.

### 6. Words are for people

```jsx
// weak: every product picture in the cart is announced as "shipping cart"
<img alt="shipping cart" src={product.image} />;
```

```tsx
// better: the name is right next to the picture, so the picture says nothing
<Photo image={line.image} sizes="56px" className="size-14 rounded-md" />;
```

## How private data stays private

- **One address.** Every call goes to this shop. `src/proxy.ts` passes it on, so the session cookie never goes to another website.
- **Maps come from outside.** A page with a map loads its pictures from `tiles.openfreemap.org`, which then sees the address of the computer and which part of the country is on the map. A driver can open the map of a suburb on `openstreetmap.org`. That link has the middle of the suburb, never a street or a name.
- **What the browser keeps:** the basket, the dishes of a menu, the chosen colours and the suburb. No name, no address, no key. Signing out removes what belongs to a person.
- **Nothing private in an address.** People in the office search by name or email with a form that is sent, not with a link. A link ends up in histories and logs.
- **No stale pages.** Pages of an account are never stored, and the back button loads them again. After signing out it shows the sign-in page.
- **A page after the login must be ours.** `safeNext` in `src/lib/params.ts` refuses `//evil.example` and its relatives.
- **Scripts need a word.** Each answer has a new random word, and only scripts with that word run. Somebody who gets a script into a product name gets nothing.
- **Styles may be inline.** React and the map write positions into `style`, and a word cannot be put on those. A style can spoil how a page looks, but it cannot read a password.
- **Errors say what to do.** What went wrong inside stays in the log of the server.
- **The people of the demo** appear on the sign-in page only when `SHOW_DEMO_ACCOUNTS` is `true`. `npm run demo` sets it, and then only your own computer can open the shop.

The price for the random word: the server makes every page for every visitor. For this shop that is right, because stock and prices change all day.

## Comments

- At most **2 lines**, or **5** in a block above a function or type.
- At most **120 characters** in any line, code too.
- Write **why**: a limit, a trap, a decision. The code already says what it does.
- No history, no `TODO`, no switched-off code. Git remembers the old version.

```js
// weak: it says nothing, and it is wrong: this file was copied from another project
// Main Saga for Damage Reports

// better: you could not know this from the code
// randomUUID needs https, and a phone on the same wifi opens the dev server without it.
```

## What checks these rules

| Rule                                                                             | Checked by                                |
| -------------------------------------------------------------------------------- | ----------------------------------------- |
| Layout, unused names, no `console`, common mistakes with React and accessibility | `npm run lint`                            |
| Types, also of links between pages                                               | `npm run types`                           |
| Comment and line length, leftovers, switched-off code                            | `npm test`, in `tests/repo/code-rules.ts` |
| The risks, links and commands in the documents are true                          | `npm test`, in `tests/repo/repo.test.ts`  |
| Colours can be read, every picture has a source, the logo is the same everywhere | `npm test`, in `tests/repo/look.test.ts`  |
| Every page at six widths, light and dark                                         | `npm run e2e`                             |

`npm run check` runs all but the last, in under a minute. GitHub runs everything for every pull request. A rule that only lives in a document is soon forgotten.
