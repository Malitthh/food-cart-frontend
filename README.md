<picture>
  <source media="(prefers-color-scheme: dark)" srcset="public/brand/logo-dark.svg">
  <img src="public/brand/logo-light.svg" alt="Freshbee" width="220">
</picture>

A marketplace for fresh food around Brisbane, Australia. Farms grow it, stores near the customer keep and pack it, people from the same area bring it to the door, and homes and restaurants buy it. Freshbee owns no store and no van: it checks everybody who joins, and keeps the order moving. This repo is **everything people see**: the shop, and a workplace each for farms, stores, drivers and the admin.

A web shop can promise too much. The nearest store is out of strawberries, nobody is free to drive, the price has changed since breakfast. Here a customer reads that before they order, and decides: something similar, without it, or wait, with the time and the price of each. On a small phone and with a screen reader too.

![The start page: a large photo of vegetables, the search, and the food that people buy most](docs/pictures/home.webp)

## What it does

- **Joining.** Restaurants, farms, stores and drivers sign up in three steps: their details, photos of their papers, check and send. An admin says yes, or says what is missing. Who shops for a home starts at once.
- **Homes** buy food, or pick from 24 dishes for up to twenty people. The menu works out the packs, the calories and what a restaurant would take for the same meal. A menu with a name is one click away from the next dinner.
- **Easy view** makes everything larger and calmer, with words beside every sign, for people who do not grow up with apps. One click turns it on, and one turns it off.
- **Restaurants** buy in bulk at lower prices, with a reference for their own books. Large orders also reach kitchens that are more than 20 km from a store.
- **Stores** accept orders, pack them, plan runs, and watch their shelves. When one runs low, they ask the farm for more.
- **Drivers** see the orders near them and take one. No car? On foot or by bicycle they can bring food to a neighbour. Each job says what it pays. On the way they get one stop at a time: address, boxes, cash to take.
- **Farms** publish food, tell us what they bring, see what they earn, and make a page of their own with photos.
- **The admin** reads the applications, approves products and photos, sees the orders that stand still and all numbers on one page, and pays farms, stores and drivers.
- **The money** of each order is split at the door. The farm gets its full price, the store a part for packing, the driver the whole delivery fee, and Freshbee what is left. Each of them sees the own part under **Earnings**.
- **Everybody** has a bell with the news that is theirs, and buyers rate the store and the driver after a delivery.

|                                                                                                          |                                                                                                                                    |
| -------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| ![A restaurant adds a photo of its licence and the day until which it is valid](docs/pictures/join.webp) | ![The overview of the admin: eight tiles with open tasks, then the numbers](docs/pictures/overview.webp)                           |
| Who wants to work with us shows their papers first.                                                      | The admin sees what waits, and the last 30 days.                                                                                   |
| ![Orders near a driver, each with its time, its way and a button](docs/pictures/jobs.webp)               | ![An order on its way: four signs with their times](docs/pictures/order.webp)                                                      |
| The first driver who says yes has the job.                                                               | The buyer follows each step.                                                                                                       |
| ![The start page in Easy view, with large words and few buttons](docs/pictures/easy.webp)                | ![Two questions after a delivery: one about the store, one about the driver](docs/pictures/review.webp)                            |
| Easy view asks one thing at a time.                                                                      | The store and the driver each get their own stars.                                                                                 |
| ![A menu of two dishes, with a list of the food to buy](docs/pictures/menu.webp)                         | ![A basket that the nearest store cannot fill, with other food to take instead, and a way to wait for it](docs/pictures/ways.webp) |
| Two dishes become one list of packs, and you see what stays in the kitchen.                              | Not everything is there? Take something like it, leave it out, or wait.                                                            |
| ![The page of an orchard, with a large photo and more photos below](docs/pictures/farm.webp)             | ![A month of a store, with orders, runs and transfers on each day](docs/pictures/month.webp)                                       |
| A farm tells its story with its own photos.                                                              | Orders, runs and transfers, all in one month.                                                                                      |

All farms, people and prices are made up. Nothing here is really sold. The prices, the stock and the rules live in the [back end](https://github.com/Malitthh/food-cart-backend).

## What you need

- [Node.js 24.15 or newer](https://nodejs.org/en/download). Check it with `node --version`
- [Git](https://git-scm.com/downloads)

You need no account anywhere.

## Quick start

Get both repos, next to each other. The last command starts both:

```bash
git clone https://github.com/Malitthh/food-cart-backend.git
git clone https://github.com/Malitthh/food-cart-frontend.git
cd food-cart-frontend
npm run demo
```

The first time takes a few minutes, because it installs both. You need no database: the back end brings its own data. Then you see this:

```
  Open http://localhost:3000
  Ctrl+C stops everything.
```

Open http://localhost:3000. The data is new at every start, and only your own computer can open the demo.

**Next time, or on other ports.** From the folder that holds both repos, in PowerShell:

```powershell
cd food-cart-frontend; $env:PORT=3090; $env:API_PORT=5090; npm run demo
```

On a Mac or on Linux:

```bash
cd food-cart-frontend && PORT=3090 API_PORT=5090 npm run demo
```

Now the shop is at http://localhost:3090. PowerShell keeps the ports until you close its window.

## Demo accounts

Open **Sign in** and click a person. Or type the email, with the password `Practice-123`. At work every role has its own colour, so one look tells whose screen it is.

| Email                         | Who                        | Colour   | Try this first                                              |
| ----------------------------- | -------------------------- | -------- | ----------------------------------------------------------- |
| `customer@foodcart.example`   | Emma buys food for a home  | Sky blue | **Menus**: cook two dishes for four people, and save them   |
| `restaurant@foodcart.example` | Lucy buys for a restaurant | Sky blue | Raise _Brown Onion_ to 25, and watch the price              |
| `farmer@foodcart.example`     | Ruby grows food on a farm  | Green    | **My farm**: move a photo, then look at the page as a guest |
| `driver@foodcart.example`     | Noah brings the food       | Apricot  | **Jobs**: finish the next stop                              |
| `store@foodcart.example`      | Liam runs a store          | Violet   | **Orders**: accept one, and watch who takes it              |
| `admin@foodcart.example`      | Olivia runs Freshbee       | Teal     | **Applications**: read one, and say yes or what is missing  |

They exist only in the demo.

## Use it by hand first

Do this before you read code. Give it 30 minutes, one walk for each person. The answers of one walk are the start of the next.

1. **A guest.** Click **Choose your suburb** and take New Farm. Find _Farm Strawberry_ and put it in the basket. Change the suburb to Surfers Paradise. Open the basket. What does the shop say now? Would you take another berry, or wait, and do you know what that costs?
2. **Emma, at home.** Open **Menus**, pick two dishes for four people, save them under a name, and put them in the basket. Do you know what you still need at home? Order. Where does the page say when the food comes?
3. **Lucy, for her restaurant.** Put _Brown Onion_ in the basket and raise it to 25. What happens to the price, and does the page tell you before you get there?
4. **Liam, in his store.** Find Emma's order and accept it. Who hears of it? Look at the bell of Emma and of Noah.
5. **Noah, on the road.** Make the window as narrow as a phone. Take the job near him, then finish the run of today. Could you do it with one hand? What does Emma see meanwhile, and how many stars does she give?
6. **Ruby, on the farm.** Add a photo to **My farm**. Can a guest see it already? Let Olivia accept it under **Photos**, and look again.
7. **Olivia, the admin.** Which order stands still, and why? Read one application and send it back with a reason. Pay Ruby's farm under **Payouts**. Does Ruby see it under **Earnings**? Who got how much of the last 30 days?
8. **You, as a driver.** Sign up with **I want to deliver**, on foot. Did you know at every step what we need and why? Let Olivia approve you, and look at **Jobs**.

Two people at once? Use a private window for the second one. Then two walks for everybody:

- Sign out, and press the back button of the browser. What can you still see?
- Do walk 1 again, without the mouse.

After each walk ask: _did I know what to do next, and was it true?_

## How it is laid out

```
src/app/           the pages: which address shows what, and who may see it
  (shop)/          the shop and the account
  (work)/          farm, drive, store, admin
  (shop)/join/     the three steps for everybody who wants to work with us
  (sign)/          sign in and sign up
src/features/      one folder for each part of the product: basket, checkout, join, jobs, notices ...
src/ui/            buttons, fields, dialogs. They know nothing about food
src/lib/           rules without a screen: money, amounts, dates, forms
src/api/           the calls to the back end, and what an answer must look like
src/proxy.ts       passes calls to the back end, and guards every page
tests/             unit tests: rules, single parts, and the repo checking itself
```

Read [the design](docs/DESIGN.md) for how it looks and why, [the test strategy](docs/TEST-STRATEGY.md) for what we test and why, [the code guide](docs/CODE-GUIDE.md) for the principles, with weak and better examples from this repo, and [the locators](docs/LOCATORS.md) for the name of every button and field, with twelve tasks to practise on.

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

To change a page and see it at once, start the back end alone and use the development server:

```bash
# in food-cart-backend
npm run demo

# in food-cart-frontend, in a second terminal
npm run dev
```

## What the tests prove

All of them are unit tests: a rule, a limit, or one part of a screen at a time, without a browser and without the back end. They run in seconds.

- **Rules** in `tests/rules/`: money and baskets, the ways to deliver, calendar edges such as leap years, who may open which door, and every form field at its smallest and largest value.
- **Parts** in `tests/ui/`: a button is found by its name and used like a person would, and the test reads what the screen says.
- **The repo itself** in `tests/repo/`: documents, credits for every photo, colours that can be read, and a fixed name on everything that a test can press or fill in.

38 of the tests compare the limits of our forms with the back end. They need `food-cart-backend` next to this repo, with its packages installed. Without it they are skipped, and `npm test` says so. Run `npm run demo` once, as in the quick start, and they run too.

**What they do not prove:** how a page looks, how a screen reader sounds, whether the map loads, and whether the shop and the back end work together from the first click to the door. For that, take the walks above. [The test strategy](docs/TEST-STRATEGY.md) has the risks behind every test.

## Your first change

Question: _does the shop say when a customer looks at the last piece?_ It says "Only 1 left". We want "The last one".

1. Start with a test. In `tests/ui/basket.test.tsx`, add this line to the imports:

   ```tsx
   import { StockNote } from "@/features/shop/stock-note";
   ```

   and this inside `describe('R2 food that is not here ...')`:

   ```tsx
   it("says when it is the last one", () => {
     render(
       <StockNote
         product={makeProduct({ stock: 9, here: 1 })}
         place="Brisbane"
       />,
     );
     expect(screen.getByText("The last one")).toBeInTheDocument();
   });
   ```

2. Run `npm test -- -t "the last one"`. It is **red**.
3. In `src/features/shop/stock-note.tsx`, add this above the last `return`:

   ```tsx
   if (count === 1)
     return (
       <span className="font-semibold text-on-honey-soft">The last one</span>
     );
   ```

4. Run the test again: green.
5. Run `npm run format`, then `npm run check`. All green: ready for a pull request.

Red, green, then look at it in the browser. That is the whole way of working here.

## Learning path

| Step | Task                                                                                                     | It is good when                                                                            |
| ---- | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| 1    | Do "Use it by hand first", and write down each moment you were not sure                                  | You have three notes that name a page and what you expected                                |
| 2    | In `src/features/basket/check.ts`, change `<` to `<=` and run the tests                                  | You can say what a customer would have read. Then put it back                              |
| 3    | Do "Your first change"                                                                                   | `npm run check` is green                                                                   |
| 4    | Add a page `/stores` that lists the four stores. `api.warehouses()` is ready                             | It has a heading, works at 320 px, and a unit test shows a store without a phone           |
| 5    | Listen to the checkout with a screen reader, such as the free [NVDA](https://www.nvaccess.org/download/) | You found one thing the automatic check did not, and repaired it                           |
| 6    | Test the window that closes an account: a wrong password, then the right one                             | It fails when you remove the message at the field, and passes with it                      |
| 7    | Let a customer leave a note for the driver. This needs both repos                                        | Both branches have the same name, and a unit test shows the note at the stop of the driver |

## Problems

Some answers set a value in front of a command, such as `PORT=3001 npm run demo`. In PowerShell, write `$env:PORT=3001; npm run demo`.

| You see                                       | Do this                                                                                                 |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `There is no back end in ...`                 | Clone the back end next to this folder. Or tell us where it is: `BACKEND_DIR=../somewhere npm run demo` |
| `Port 5000 is in use`                         | Another program has it; on a Mac it is often AirPlay. Use `API_PORT=5001 npm run demo`                  |
| `EADDRINUSE` with `:3000`                     | Another program has it. Use `PORT=3001 npm run demo`                                                    |
| "The shop does not answer" with `npm run dev` | The back end is not running, or not on port 5000. Set `API_URL`, see `.env.example`                     |
| A test about pictures fails                   | A new photo needs a line in `public/pictures/CREDITS.md`, with its source and licence                   |

Something else? Please open an issue.

## Credits

The code has the [MIT licence](LICENSE). What follows keeps its own.

Photos: the lists with sources and licences are [food and dishes](public/pictures/CREDITS.md) and [farms](public/pictures/CREDITS-FARMS.md), also in the shop under "Photo credits". Some of them are in the pictures of this page. The licence of this repository does not cover them. Signs: [Phosphor](https://phosphoricons.com), MIT. Letters: Yaldevi and Figtree, SIL Open Font License, in `src/fonts/`. Maps: [OpenFreeMap](https://openfreemap.org), [OpenMapTiles](https://openmaptiles.org) and [OpenStreetMap](https://www.openstreetmap.org/copyright). Food facts: [USDA FoodData Central](https://fdc.nal.usda.gov).

## Contributing

Fork the repo, make a branch, and run `npm run check` before you open a pull request. A new rule needs a test that was red before your change.
