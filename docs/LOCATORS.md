# Locators

How to find a button, a field or a value of Freshbee from a test. All parts that somebody can press, fill in or read as one block have a fixed name for it. This repo has unit tests only. The names are there for a browser test that you write elsewhere, and for practice.

## Five ways to find a part

The email field of the sign-in page has all five:

```html
<label for="sign-in-email">Email</label>
<input
  id="sign-in-email"
  data-testid="sign-in-email-input"
  class="control"
  name="email"
  type="email"
/>
```

| By      | Here                                  | Good to know                                                                                            |
| ------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Label   | "Email"                               | What a person reads. A test that uses it also proves that the field has a label                         |
| Test id | `[data-testid="sign-in-email-input"]` | Stays when a text or the design changes. Most test tools look for `data-testid`                         |
| Id      | `#sign-in-email`                      | Stands once on a page, and never changes between two visits                                             |
| Name    | `[name="email"]`                      | What is sent. Another form on the same page can have the same name                                      |
| Class   | `.control`                            | Here it is for the design, and all fields share it. Cards and rows have a class of their own, see below |

Take the label or the text when the words are what you test. Take the test id for everything else.

## How the names are made

- **Small letters, with lines between the words:** `add-to-basket`.
- **A form starts the names of its parts.** The form `sign-in` has `sign-in-form`, `sign-in-email-input`, `sign-in-email-error`, `sign-in-email-hint` and `sign-in-submit`. The ids are the same without `-input`, and the word in the middle is the `name` of the field: `#sign-in-email`.
- **A dialog does the same.** `add-user-button` opens `add-user-dialog`, with `add-user-title`, `add-user-close` and `add-user-cancel`.
- **Things that repeat share one test id.** Every product is a `product-card`. `data-id` says which one it is, and `data-status` in which state. Such a card or row has its test id as a class too: `.product-card`.
- **The same form twice on a page** keeps its test ids, and the ids tell them apart: `#rate-store-form` and `#rate-driver-form`.

`data-id` holds a number from the database, a fixed word or the address of a page. It never holds a name, an email, a phone number or a street, because everybody who opens the page can read it.

## Names that are on many pages

| Part               | Test ids                                                                                                          |
| ------------------ | ----------------------------------------------------------------------------------------------------------------- |
| Frame of the page  | `site-header`, `logo-link`, `main`, `page-title`, `back-link`, `site-footer`, `footer-link`                       |
| Menus              | `shop-nav-link`, `work-nav-link`, `bottom-bar-link`, `account-button`, `account-menu`, `account-link`, `sign-out` |
| Search of the shop | `search-form`, `search-input`, `search-list`, `search-suggestion`, `search-all`                                   |
| Lists              | `tab`, `filter-link`, `list-search-form`, `list-search-input`, `pager-previous`, `pager-next`, `pager-page`       |
| Messages           | `toast`, `notice`, `empty-state`, `try-again`, `news-button`, `news-count`                                        |
| Calendars          | `calendar-previous`, `calendar-next`, `calendar-title`, `calendar-day` with `data-day="2027-01-31"`               |

## Names of each page

| Page               | Test ids to start with                                                                                                               |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| `/products`        | `product-card`, `product-link`, `product-price`, `stock-note`, `add-to-basket`, `favourite-button`, `sort-select`, `in-stock-filter` |
| `/products/…`      | `product`, `product-price`, `product-unit`, `nutrition`, `nutrition-row`, `review`                                                   |
| `/basket`          | `basket-line`, `quantity-less`, `quantity-value`, `quantity-more`, `basket-line-total`, `total-sum`, `to-checkout`                   |
| `/checkout`        | `checkout-form`, `delivery-day`, `delivery-time`, `checkout-summary`, `total-sum`                                                    |
| `/orders`          | `order-card`, `order-number`, `order-card-link`, `order-card-products`                                                               |
| `/orders/…`        | `order-progress`, `order-step`, `bill-line`, `bill-line-total`, `bill-address`, `buy-again`                                          |
| `/menus`           | `dish-card`, `dish-link`, `dish-button`                                                                                              |
| `/sign-in`         | `sign-in-form`, `demo-account`, `demo-sign-in` with `data-id="customer"`                                                             |
| `/store/orders`    | `order-row`, `order-number`, `order-total`, `accept-order`                                                                           |
| `/store/stock`     | `stock-table`, `stock-row`, `correct-stock-button`, `move-stock-button`                                                              |
| `/store/transfers` | `transfer-table`, `transfer-row`, `receive-transfer-button`                                                                          |
| `/farm/products`   | `product-table`, `product-row`, `offer-card`, `accept-offer`, `counter-offer-button`                                                 |
| `/drive`           | `job-card`, `take-job`, `my-run`, `done-run`                                                                                         |
| `/admin`           | `task` with `data-id="orders"`, `task-count`, `figure`, `store-row`, `trouble-row`                                                   |
| `/admin/users`     | `user-table`, `user-row`, `add-user-button`, `change-role-button`                                                                    |
| `/admin/payouts`   | `payout-table`, `payout-row`, `payout-sum`, `record-payout-button`                                                                   |

To see all names of the page you are on, open the console of the browser (F12) and run:

```js
[
  ...new Set(
    [...document.querySelectorAll("[data-testid]")].map(
      (part) => part.dataset.testid,
    ),
  ),
].sort();
```

## Practise

Start the shop with `npm run demo`, open a page and the console. `$$('…')` tries a CSS selector there, and `$x('…')` tries an XPath. Write your own answer first, and then look.

| #   | Page                  | Find                                                     |
| --- | --------------------- | -------------------------------------------------------- |
| 1   | `/products`           | The search field, by id, by name and by role             |
| 2   | `/products`           | The button that adds the third product                   |
| 3   | `/products`           | The price of the product "Free Range Eggs"               |
| 4   | `/products`           | All cards that are sold out                              |
| 5   | `/products`           | The card around the link "Free Range Eggs"               |
| 6   | `/products`, eggs     | The value of "Protein" in the table                      |
| 7   | `/sign-in`            | The password field, from its label                       |
| 8   | `/sign-in`            | The message under the email, after an empty form is sent |
| 9   | `/sign-in`            | The button of the demo farmer                            |
| 10  | `/orders`, customer   | The number of the first order that has been delivered    |
| 11  | `/admin/users`, admin | The row of the user who is signed in as the demo driver  |
| 12  | `/checkout`, customer | The first time that can still be chosen                  |

<details>
<summary>Answers</summary>

There is more than one right answer. These find exactly what is asked for.

| #   | CSS or XPath                                                                                    |
| --- | ----------------------------------------------------------------------------------------------- |
| 1   | `#search` or `[name="q"]` or `[role="combobox"]`                                                |
| 2   | `(//*[@data-testid="add-to-basket"])[3]`                                                        |
| 3   | `//article[.//a[text()="Free Range Eggs"]]//*[@data-testid="product-price"]`                    |
| 4   | `.product-card:has([data-status="sold-out"])`                                                   |
| 5   | `//a[text()="Free Range Eggs"]/ancestor::article`                                               |
| 6   | `//tr[th[contains(., "Protein")]]/td`                                                           |
| 7   | `//input[@id=//label[text()="Password"]/@for]`                                                  |
| 8   | `#sign-in-email-error`                                                                          |
| 9   | `[data-testid="demo-sign-in"][data-id="farmer"]`                                                |
| 10  | `(//*[@data-testid="order-card"][@data-status="delivered"])[1]//*[@data-testid="order-number"]` |
| 11  | `//tr[@data-testid="user-row"][contains(., "driver@")]`                                         |
| 12  | `(//input[@data-testid="delivery-time"][not(@disabled)])[1]`                                    |

</details>

Then make it harder: find each of them once without a test id.

A script that opens many pages at once can get an empty page with "Try again". The back end only answers a certain number of requests a minute. Wait a minute, and let your script open one page after the other.

## When you add a part

`tests/repo/locators.test.ts` fails when a button, a link, a field, a table or a repeated row has no test id, and it names the line. It also fails when a test id has large letters, or when a `data-id` could hold something about a person. Use `NamedForm` for a form, and its fields get their names by themselves.
