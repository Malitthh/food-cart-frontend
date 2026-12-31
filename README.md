# Pipcart, the shop of the Food Cart project

Pipcart is a marketplace for fresh food around Brisbane, Australia. People buy from farms, cook from menus and pay at the door. These are its screens: the shop, and an area each for farmers, drivers, the office and the admin. They are made with [Next.js](https://nextjs.org/docs), [React](https://react.dev) and TypeScript.

The prices, the stock and the rules live in the [back end](https://github.com/Malitthh/food-cart-backend). The hard part here is honesty: a customer must know before they order what is there, what it costs and when it comes, on a small phone and with a screen reader too. The tests prove that.

![The start page of the shop, with a large photo of vegetables and the most popular food](docs/pictures/home.webp)

| Food is missing in the nearest warehouse                                          | The driver has one stop at a time                                                         |
| --------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| ![Two ways to deliver, each with its time and its price](docs/pictures/ways.webp) | ![A phone with the next address, the food and the cash to take](docs/pictures/drive.webp) |

![The office sees what runs low in each warehouse](docs/pictures/stock.webp)

All farms, people and prices are made up. Nothing here is really sold.

## What you need

- [Node.js 24.15 or newer](https://nodejs.org/en/download). Check it with `node --version`
- [Git](https://git-scm.com/downloads)

You need no database and no account.

## Quick start

Get both repos, next to each other:

```bash
git clone https://github.com/Malitthh/food-cart-backend.git
git clone https://github.com/Malitthh/food-cart-frontend.git
cd food-cart-frontend
npm run demo
```

The first time takes a few minutes, because it installs both. Then you see this:

```
  Open http://localhost:3000
  Ctrl+C stops everything.
```

Open http://localhost:3000. The data is new at every start, and only your own computer can open the demo.

## Demo accounts

Open **Sign in** and click a person. Or type the email, with the password `Practice-123`:

| Email                         | Who                        | Where they work            |
| ----------------------------- | -------------------------- | -------------------------- |
| `customer@foodcart.example`   | Emma buys food for a home  | the shop                   |
| `restaurant@foodcart.example` | Lucy buys for a restaurant | the shop, with bulk prices |
| `farmer@foodcart.example`     | Ruby sells from a farm     | `/farm`                    |
| `driver@foodcart.example`     | Noah brings the food       | `/drive`                   |
| `employee@foodcart.example`   | Liam works in the office   | `/office`                  |
| `admin@foodcart.example`      | Olivia runs the business   | `/admin`                   |

They exist only in the demo.

## Use it by hand first

Do this before you read code. Give it 15 minutes.

1. Click **Choose your suburb** and take New Farm. Find _Farm Strawberry_ and put it in the basket.
2. Change the suburb to Surfers Paradise. What does the shop say about the strawberries now? Which way would you choose, and do you know what it costs?
3. Open **Menus**. Pick two dishes for four people and put them in the basket. Do you know what you still need at home?
4. Sign in as Emma and order. Where does the page say when the food comes?
5. In a private window, sign in as Liam. Find Emma's order and accept it.
6. Make the window as narrow as a phone. Sign in as Noah and finish the run of today.
7. Sign out. Press the back button of the browser. What can you still see?
8. Do step 1 again, without the mouse.

After each step ask: _did I know what to do next, and was it true?_

## How it is laid out

```
src/app/           the pages: which address shows what, and who may see it
  (shop)/          the shop and the account
  (work)/          farm, drive, office, admin
  (sign)/          sign in and sign up
src/features/      one folder for each part of the product: basket, checkout, menus, runs ...
src/ui/            buttons, fields, dialogs. They know nothing about food
src/lib/           rules without a screen: money, amounts, dates, forms
src/api/           the calls to the back end, and what an answer must look like
src/proxy.ts       passes calls to the back end, and guards every page
tests/             rules, single parts, and the repo checking itself
e2e/               whole journeys in a real browser, with the real back end
```

Read [the design](docs/DESIGN.md) for how it looks and why, [the test strategy](docs/TEST-STRATEGY.md) for what we test and why, and [the code guide](docs/CODE-GUIDE.md) for the principles, with weak and better examples from this repo.

## Commands

```bash
# everything fast: layout, common mistakes, types, tests
npm run check

# repair the layout of all files
npm run format

# tests again after each change
npm run test:watch

# one risk, for example the ways to deliver
npm test -- -t "R2"
```

The journeys need a browser, once, and the back end next to this folder:

```bash
npx playwright install chromium
npm run e2e

# one journey, and look at the browser
npm run e2e -- menu --headed

# the report, with a film of each failure
npm run e2e:report
```

To change a page and see it at once, start the back end alone and use the development server:

```bash
# in food-cart-backend
npm run demo

# in food-cart-frontend, in a second terminal
npm run dev
```

## Your first change

Question: _does the shop say when a customer looks at the last piece?_ It says "Only 1 left". We want "The last one".

1. Start with a test. In `tests/ui/basket.test.tsx`, add this line to the imports:

   ```tsx
   import { StockNote } from '@/features/shop/stock-note';
   ```

   and this inside `describe('R2 food that is not here ...')`:

   ```tsx
   it('says when it is the last one', () => {
     render(<StockNote product={makeProduct({ stock: 9, here: 1 })} place="Brisbane" />);
     expect(screen.getByText('The last one')).toBeInTheDocument();
   });
   ```

2. Run `npm test -- -t "the last one"`. It is **red**.
3. In `src/features/shop/stock-note.tsx`, add this above the line with `FEW_LEFT) return`:

   ```tsx
   if (count === 1) return <span className="font-semibold text-on-orange-soft">The last one</span>;
   ```

4. Run the test again: green.
5. Run `npm run format`, then `npm run check`. All green: ready for a pull request.

Red, green, then look at it in the browser. That is the whole way of working here.

## Learning path

| Step | Task                                                                                                     | It is good when                                                                           |
| ---- | -------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| 1    | Do "Use it by hand first", and write down each moment you were not sure                                  | You have three notes that name a page and what you expected                               |
| 2    | In `src/features/basket/check.ts`, change `<` to `<=` and run the tests                                  | You can say what a customer would have read. Then put it back                             |
| 3    | Do "Your first change"                                                                                   | `npm run check` is green                                                                  |
| 4    | Add a page `/warehouses` that lists the four warehouses. `api.warehouses()` is ready                     | The page is in `e2e/support/pages.ts`, and `npm run e2e -- look` is green                 |
| 5    | Listen to the checkout with a screen reader, such as the free [NVDA](https://www.nvaccess.org/download/) | You found one thing the automatic check did not, and repaired it                          |
| 6    | Write a journey: a customer closes the account while an order is under way                               | It fails when you remove the message from the page, and passes with it                    |
| 7    | Let a customer leave a note for the driver. This needs both repos                                        | Both branches have the same name, and a journey shows the note on the phone of the driver |

## Problems

Some answers set a value in front of a command, such as `PORT=3001 npm run demo`. In PowerShell, write `$env:PORT=3001; npm run demo`.

| You see                                       | Do this                                                                                                 |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `There is no back end in ...`                 | Clone the back end next to this folder. Or tell us where it is: `BACKEND_DIR=../somewhere npm run demo` |
| `Port 5000 is in use`                         | Another program has it; on a Mac it is often AirPlay. Use `API_PORT=5001 npm run demo`                  |
| `EADDRINUSE` with `:3000`                     | Another program has it. Use `PORT=3001 npm run demo`                                                    |
| "The shop does not answer" with `npm run dev` | The back end is not running, or not on port 5000. Set `API_URL`, see `.env.example`                     |
| `Executable doesn't exist` in the journeys    | Run `npx playwright install chromium`                                                                   |
| A test about pictures fails                   | A new photo needs a line in `public/pictures/CREDITS.md`, with its source and licence                   |

Something else? Please open an issue.

## Credits

The code has the [MIT licence](LICENSE). What follows keeps its own.

Photos: [the list with sources and licences](public/pictures/CREDITS.md), also in the shop under "Photo credits". The licence of this repository does not cover them. Signs: [Phosphor](https://phosphoricons.com), MIT. Letters: Yaldevi and Figtree, SIL Open Font License, in `src/fonts/`. Maps: [OpenFreeMap](https://openfreemap.org), [OpenMapTiles](https://openmaptiles.org) and [OpenStreetMap](https://www.openstreetmap.org/copyright). Food facts: [USDA FoodData Central](https://fdc.nal.usda.gov).

## Contributing

Fork the repo, make a branch, and run `npm run check` and `npm run e2e` before you open a pull request. A new rule needs a test that was red before your change.
