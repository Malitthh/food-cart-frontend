# Test strategy

What we test in the Freshbee shop, why, and what we leave out. All tests are unit tests: one rule or one part of a screen at a time. The rules of the business, such as who pays how much, are tested in the [back end](https://github.com/Malitthh/food-cart-backend). Here we test what people see and do.

## Who depends on it

- **A customer** wants dinner. They need to see what is in stock, what it costs, and when it comes, before they order.
- **A restaurant** orders many things quickly, at bulk prices.
- **A farmer** needs to offer food without help, and to see what they earn.
- **A driver** reads the screen in the sun, with one hand, on a phone.
- **People in a store, and the admin,** look at long tables all day.
- **All of them** may use a keyboard, a screen reader, a small phone or large letters.

## Risks

We start from what could hurt these people, then choose tests.

| Risk | What could go wrong                                                                                  | How bad | How we test it                                                                                                       | Tests                                                                                                                                                                    |
| ---- | ---------------------------------------------------------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| R1   | The basket holds something else than the customer chose, or shows a wrong amount                     | High    | Cents that computers like to lose, limits of the stock, quick clicks                                                 | `rules/basket.test.ts`, `rules/money.test.ts`, `ui/basket.test.tsx`                                                                                                      |
| R2   | Somebody orders food that is not there, or gets another time, way or price than the screen said      | High    | A store without the product, each way to deliver, a new price, a lost answer, a button pressed twice                 | `rules/basket.test.ts`, `rules/delivery.test.ts`, `rules/forms.test.ts`, `ui/basket.test.tsx`, `ui/checkout.test.tsx`, `ui/choices.test.tsx`, `ui/missing-food.test.tsx` |
| R3   | Somebody sees an area or data that is not theirs                                                     | High    | Each role at each door, the menu of each role, what a guest may open, what an error page says                        | `rules/doors.test.ts`, `rules/safety.test.ts`, `ui/basket.test.tsx`, `ui/forms.test.tsx`, `ui/safety.test.tsx`, `ui/work.test.tsx`                                       |
| R4   | The store or the driver loses an order between the shelf and the door                                | High    | Goods counted at the edges, runs put together, the steps a customer reads                                            | `rules/delivery.test.ts`, `rules/forms.test.ts`, `rules/packs.test.ts`, `ui/forms.test.tsx`, `ui/work.test.tsx`                                                          |
| R5   | A farmer offers food at a wrong price, or the admin reads wrong numbers                              | High    | Half-filled forms, the price for customers, who may approve what, the report of the admin                            | `rules/forms.test.ts`, `rules/input.test.ts`, `rules/money.test.ts`, `rules/shares.test.ts`, `ui/forms.test.tsx`, `ui/offers.test.tsx`, `ui/work.test.tsx`               |
| R6   | Somebody cannot use a page at all                                                                    | High    | Names, messages and the keyboard in forms; colours that can be read; the rest by hand, see below                     | `rules/joining.test.ts`, `ui/logo.test.tsx`, `ui/photos.test.tsx`, `ui/safety.test.tsx`, `ui/submit-button.test.tsx`                                                     |
| R7   | Text, links or saved data from outside do harm                                                       | High    | Every field of every form at its edges, links that lead away, broken baskets, formulas in names, scripts in texts    | `rules/basket.test.ts`, `rules/boundaries.test.ts`, `rules/forms.test.ts`, `rules/input.test.ts`, `rules/safety.test.ts`, `ui/forms.test.tsx`                            |
| R8   | A menu buys the wrong food, or shows wrong food facts                                                | Medium  | Amounts for one to twelve people, unknown values, two dishes with the same food, food left out                       | `rules/food.test.ts`, `ui/choices.test.tsx`, `ui/menu.test.tsx`                                                                                                          |
| R9   | The back end answers in another way than the screens expect                                          | Medium  | Every answer is checked against a schema; our limits against its description                                         | `rules/input.test.ts`, `rules/limits.test.ts`                                                                                                                            |
| R10  | A photo reaches customers that nobody has checked, or a farmer loses one                             | Medium  | Files at the edge of the limits, an upload that breaks, order and cover by keyboard, a no with its reason            | `rules/crop.test.ts`, `rules/photos.test.ts`, `ui/offers.test.tsx`, `ui/photos.test.tsx`                                                                                 |
| R11  | A calendar shows work on the wrong day, or hides some of it                                          | High    | Edges of months, leap years, weeks over new year, days as people type them, the keyboard, each role                  | `rules/calendar.test.ts`, `rules/ranges.test.ts`, `ui/calendar.test.tsx`, `ui/date-fields.test.tsx`                                                                      |
| R12  | Somebody starts to work without the right papers, or cannot tell what is missing                     | High    | The form of each role at its edges: a cold room, a number plate, what a store sells, how long a licence can be valid | `rules/joining.test.ts`                                                                                                                                                  |
| R13  | An order stops on its way because nobody hears of it, or a driver takes the wrong job                | High    | News for each role, clearing it, jobs taken by two people, a job given back, the steps and the reviews of an order   | `ui/delivery-jobs.test.tsx`, `ui/news.test.tsx`                                                                                                                          |
| R14  | An automated test takes another part than it means, or breaks when only a text or the design changes | Medium  | Names of a form and its fields, the same form twice on a page; every button, field and row in the code has a name    | `ui/locators.test.tsx`                                                                                                                                                   |

Each group of tests starts with its risk, so you can run one: `npm test -- -t "R1"`. `tests/repo/repo.test.ts` fails when a group has no risk, or when the last column is not true.

## Levels

| Level | Where          | What it is good at                                                  |
| ----- | -------------- | ------------------------------------------------------------------- |
| Rules | `tests/rules/` | Every combination in milliseconds, without a browser                |
| Parts | `tests/ui/`    | One component as a person sees it: its name, its state, its message |
| Repo  | `tests/repo/`  | Documents, risks, comment rule, colours, pictures and test ids      |

A rule with ten cases belongs in `tests/rules/`. A test in `tests/ui/` finds a button by its name and types like a person, so it breaks when the screen gets worse, and not when a class name changes.

In these tests the back end is a stand-in with one fixed answer. That is fast, and it lets us try answers that are rare, such as a lost one. But a stand-in says what we expect. So every real answer goes through the schemas in `src/api/schemas.ts`, and the shop says so when one does not fit.

## Techniques, each with one example

| Technique           | Plain meaning                                    | Example here                                                                   |
| ------------------- | ------------------------------------------------ | ------------------------------------------------------------------------------ |
| Boundary values     | Test at the edge, because that is where bugs sit | Packs that a farm brings: 0 and 2,001 no, 1 and 2,000 yes                      |
| Equivalence classes | One value from each group that behaves the same  | A price as `4.50`, `4,50`, `abc` and nothing                                   |
| Decision table      | Test each combination of conditions              | Every role × every area in `tests/rules/doors.test.ts`                         |
| State change        | Follow one thing through all its steps           | A price that is shown, refused and shown again in `tests/ui/checkout.test.tsx` |
| Error guessing      | Try what usually goes wrong                      | `//evil.example` as the page after the login                                   |

### The edges of a field, step by step

A farm tells us how many packs of a product it brings: a whole number from 1 to 2,000.

1. **Find the edges.** 1 and 2,000 are inside. 0 and 2,001 are the nearest values outside. These four find most mistakes, such as `<` where `<=` was meant.
2. **Take one value of every other class.** Empty, spaces, `-5`, `2.5`, `2,5`, `1e3`, `abc`, `350g`. One of each is enough, because the form treats all of a class alike.
3. **Say what the person reads.** "Enter a whole number from 1 to 2,000" names the way out. "Invalid" does not.
4. **Do the same at the back end.** Anybody can send a request without our form.

The numbers stand once, in `src/lib/limits.ts`. `rules/limits.test.ts` compares them with `docs/openapi.yaml` of the back end when it lies next door. `rules/boundaries.test.ts` has a row for every field of every form, and it fails when a new field has none.

## What we do not test, and why

- **The map.** It comes from another website, and a test must not depend on it. The list beside the map holds the same facts and is tested. We looked at the map by hand.
- **How a page looks.** Unit tests have no real browser. Overlaps, wrong widths and jumps are found by eye: see "Before you call a screen done" in [the design](DESIGN.md).
- **The whole way from the first click to the door.** "Use it by hand first" in the [README](../README.md) walks through it in half an hour, one person at a time. Do it after a change that touches several areas.
- **How a screen reader sounds.** The tests check names, roles and messages. Nobody has listened to every page yet.
- **Many visitors at once.** This is a practice project that runs on your computer.
- **Prices, stock and rights.** The back end decides them and tests them.

## Known limits

- The back end limits requests for each address. On a real server it must know the address of the visitor, not only that of this shop (`TRUST_PROXY` in the back end).
- `tests/repo/demo-pictures.json` lists the food and the dishes of the demo. A test fails when one of them has no photo, or when a photo belongs to none.

## Ready to merge

- `npm run check` is green, on your computer and on GitHub.
- A new rule has a test that was red before the change.
- You used the change by hand once: on a phone width, in the dark, and with the keyboard alone.
