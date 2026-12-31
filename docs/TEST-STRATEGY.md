# Test strategy

What we test in the Pipcart shop, why, and what we leave out. The rules of the business, such as who pays how much, are tested in the [back end](https://github.com/Malitthh/food-cart-backend). Here we test what people see and do.

## Who depends on it

- **A customer** wants dinner. They need to see what is in stock, what it costs, and when it comes, before they order.
- **A restaurant** orders many things quickly, at bulk prices.
- **A farmer** needs to offer food without help, and to see what they earn.
- **A driver** reads the screen in the sun, with one hand, on a phone.
- **People in the office** look at long tables all day.
- **All of them** may use a keyboard, a screen reader, a small phone or large letters.

## Risks

We start from what could hurt these people, then choose tests.

| Risk | What could go wrong                                                                             | How bad | How we test it                                                                                                    | Tests                                                                                                                                                                    |
| ---- | ----------------------------------------------------------------------------------------------- | ------- | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| R1   | The basket holds something else than the customer chose, or shows a wrong amount                | High    | Cents that computers like to lose, limits of the stock, a whole purchase                                          | `rules/basket.test.ts`, `rules/money.test.ts`, `ui/basket.test.tsx`, `e2e/shopping.spec.ts`                                                                              |
| R2   | Somebody orders food that is not there, or gets another time, way or price than the screen said | High    | A warehouse without the product, each way to deliver, a price that changes meanwhile, a button pressed twice      | `rules/basket.test.ts`, `rules/delivery.test.ts`, `rules/forms.test.ts`, `ui/basket.test.tsx`, `ui/choices.test.tsx`, `e2e/missing-food.spec.ts`, `e2e/shopping.spec.ts` |
| R3   | Somebody sees an area or data that is not theirs                                                | High    | Each role at each door, the back button after signing out, what stays in the browser, what an error page says     | `rules/safety.test.ts`, `ui/basket.test.tsx`, `ui/safety.test.tsx`, `ui/work.test.tsx`, `e2e/privacy.spec.ts`, `e2e/roles.spec.ts`                                       |
| R4   | The office or the driver loses an order between the warehouse and the door                      | High    | One order followed from the shelf to the customer                                                                 | `rules/delivery.test.ts`, `rules/forms.test.ts`, `rules/packs.test.ts`, `ui/work.test.tsx`, `e2e/farm-and-office.spec.ts`, `e2e/to-the-door.spec.ts`                     |
| R5   | A farmer offers food at a wrong price, or the admin reads wrong numbers                         | High    | Half-filled forms, the price for customers, a new farm from sign-up to the shop                                   | `rules/forms.test.ts`, `rules/input.test.ts`, `rules/money.test.ts`, `rules/shares.test.ts`, `ui/work.test.tsx`, `e2e/farm-and-office.spec.ts`                           |
| R6   | Somebody cannot use a page at all                                                               | High    | Every page: a tool for accessibility, light and dark, six widths; keyboard alone; less movement                   | `ui/safety.test.tsx`, `ui/submit-button.test.tsx`, `e2e/frame.spec.ts`, `e2e/look.spec.ts`, `e2e/scroll.spec.ts`                                                         |
| R7   | Text, links or saved data from outside do harm                                                  | High    | Every field of every form at its edges, links that lead away, broken baskets, formulas in names, scripts in texts | `rules/basket.test.ts`, `rules/boundaries.test.ts`, `rules/forms.test.ts`, `rules/input.test.ts`, `rules/safety.test.ts`                                                 |
| R8   | A menu buys the wrong food, or shows wrong food facts                                           | Medium  | Amounts for one to twelve people, unknown values, dishes until the order                                          | `rules/food.test.ts`, `ui/choices.test.tsx`, `e2e/menu.spec.ts`                                                                                                          |
| R9   | The back end answers in another way than the screens expect                                     | Medium  | Every answer is checked against a schema; our limits against its description; all journeys use the real back end  | `rules/input.test.ts`, `rules/limits.test.ts`                                                                                                                            |

Each group of tests starts with its risk, so you can run one: `npm test -- -t "R1"`. `tests/repo/repo.test.ts` fails when a group has no risk, or when the last column is not true.

## Levels

| Level    | Where          | What it is good at                                                                |
| -------- | -------------- | --------------------------------------------------------------------------------- |
| Rules    | `tests/rules/` | Every combination in milliseconds, without a browser                              |
| Parts    | `tests/ui/`    | One component as a person sees it: its name, its state, its message               |
| Journeys | `e2e/`         | A real browser, this shop and the real back end, from the first click to the last |
| Repo     | `tests/repo/`  | Documents, risks, comment rule, colours and pictures                              |

We have few journeys, because they are slow. They cover what only the whole system can show. A rule with ten cases belongs in `tests/rules/`.

We do not fake the back end in the journeys. A fake answers what we hope. The real one says no.

## Techniques, each with one example

| Technique               | Plain meaning                                    | Example here                                                    |
| ----------------------- | ------------------------------------------------ | --------------------------------------------------------------- |
| Boundary values         | Test at the edge, because that is where bugs sit | Packs that a farm brings: 0 and 2,001 no, 1 and 2,000 yes       |
| Equivalence classes     | One value from each group that behaves the same  | A price as `4.50`, `4,50`, `abc` and nothing                    |
| Decision table          | Test each combination of conditions              | Every role × every area in `e2e/roles.spec.ts`                  |
| State change            | Follow one thing through all its steps           | An order from pending to delivered in `e2e/to-the-door.spec.ts` |
| Every page, every width | A list of all pages, walked by one test          | `e2e/support/pages.ts` at 320 to 1920 px                        |
| Error guessing          | Try what usually goes wrong                      | `//evil.example` as the page after the login                    |

### The edges of a field, step by step

A farm tells us how many packs of a product it brings: a whole number from 1 to 2,000.

1. **Find the edges.** 1 and 2,000 are inside. 0 and 2,001 are the nearest values outside. These four find most mistakes, such as `<` where `<=` was meant.
2. **Take one value of every other class.** Empty, spaces, `-5`, `2.5`, `2,5`, `1e3`, `abc`, `350g`. One of each is enough, because the form treats all of a class alike.
3. **Say what the person reads.** "Enter a whole number from 1 to 2,000" names the way out. "Invalid" does not.
4. **Do the same at the back end.** Anybody can send a request without our form.

The numbers stand once, in `src/lib/limits.ts`. `rules/limits.test.ts` compares them with `docs/openapi.yaml` of the back end when it lies next door. `rules/boundaries.test.ts` has a row for every field of every form, and it fails when a new field has none.

## What we do not test, and why

- **The map.** It comes from another website, and a test must not depend on it. The list beside the map holds the same facts and is tested. We looked at the map by hand.
- **Safari and Firefox.** The journeys run in Chromium only. We use nothing that is new in the last two years, so the risk is small.
- **How a screen reader sounds.** The tests check names, roles and messages. Nobody has listened to every page yet.
- **Many visitors at once.** This is a practice project that runs on your computer.
- **Prices, stock and rights.** The back end decides them and tests them.

## Known limits

- The accessibility tool finds only part of all faults. A page without a finding can still be hard to use.
- The back end limits requests for each address. On a real server it must know the address of the visitor, not only that of this shop (`TRUST_PROXY` in the back end).
- `tests/repo/demo-pictures.json` lists the food and the dishes of the demo. A test fails when one of them has no photo, or when a photo belongs to none.

## Ready to merge

- `npm run check` and `npm run e2e` are green, on your computer and on GitHub.
- A new rule has a test that was red before the change.
- A new page is in `e2e/support/pages.ts`, so it is checked for every width and for accessibility.
- You used the change by hand once, on a phone width too.
