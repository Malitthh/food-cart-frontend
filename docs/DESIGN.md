# Design

How Freshbee looks, and why. Read this before you add a screen.

## The idea

A market stall, not a warehouse shelf. The food is the colourful thing, so everything around it is quiet: white ground, few lines, no decoration.

**The logo** is the name. Two leaves sit on the b of "bee", and they are its wings: fresh, and a bee, with one small drawing. It has two colours and no face, because people trust us with their food. Where the name has no room, as on a phone, the sign stands alone: the same two leaves over a bowl.

The logo is the only thing that plays. They fly in once when you open the shop, and once after you sign in: a pen draws the letters, they fill with colour, the wings land on the b, and it gives a little. After that they sit still until you point at them. The sign flies while a page is loading.

The shapes are in `src/ui/logo-shapes.json`. The letters are drawings of Figtree, so the logo needs no font. The files in `public/brand/` and the icon of the tab repeat them, and a test compares them.

## Colours

A summer day in a meadow: the sky leads, honey points, and green says that something is good. The logo has the darkest blue of the sky and the honey.

| Role         | Light     | Dark      | Use it for                                                      |
| ------------ | --------- | --------- | --------------------------------------------------------------- |
| `brand`      | `#0b6fae` | `#004166` | The band with the categories                                    |
| `primary`    | `#006398` | `#80c8fe` | The one thing to do next, links, what is chosen                 |
| `honey`      | `#ffc527` | `#ffc527` | The wings, the count on the basket, the button on the big photo |
| `honey-sign` | `#d98a00` | `#ffc527` | A sign on white, such as a star                                 |
| `leaf`       | `#436f0c` | `#93c46a` | Done, free, delivered                                           |
| `error`      | `#c22923` | `#ffa498` | Something needs a change                                        |
| `tile`       | `#f5f3ef` | `#f5f3ef` | Behind every photo, the same in both themes                     |

At work everybody has a colour of their own, so one look tells whose screen this is. It replaces `primary`, and nothing else: the logo, the band and the shop stay the same for all.

| Who    | Light     | Dark      | Why                                      |
| ------ | --------- | --------- | ---------------------------------------- |
| Shop   | `#006398` | `#80c8fe` | Sky, for everybody who buys              |
| Farmer | `#1f6b36` | `#a9d8b0` | Sage, like leaves                        |
| Driver | `#94470f` | `#f6bd96` | Apricot, easy to see on the road         |
| Store  | `#5b3fa8` | `#c9bbf2` | Lavender, far from all colours of states |
| Admin  | `#0f6864` | `#8fd6cf` | Teal                                     |

- `data-role` on the frame of a work page sets the colour. A component never asks for the role.
- A state looks the same for everybody, with a sign and a word: a farmer's green is not "delivered".
- Charts have six colours of their own, `chart-1` to `chart-6`, also the same for everybody.
- Text on honey is always dark. White on honey cannot be read.
- Colour never says something alone. A word or a sign says it too.
- A new colour starts in `scripts/make-theme.mjs`, then run `npm run theme`. A test measures every pair of text and ground: at least 4.5 to 1.

## Type

**Yaldevi** for headings and large prices: a little uneven, like a hand-written price tag. Its dollar sign is taller than its digits, so a large amount is always `<BigMoney>`, with a small one. **Figtree** for everything else, because small numbers stay clear. Numbers in columns have equal width.

## Pictures and signs

- A photo shows a real product or a dish. It is square, on the `tile` colour, and never cut off, at no size. Dishes are 4 to 3.
- A photo of a farm shows a place, so it may fill its frame: 16 to 9 for the first one, 3 to 2 for the rest. The farmer cuts it before it goes up, and chooses the order.
- A farmer may give a product a photo of its own. They cut it square, and it wins over ours everywhere: tile, basket, order. Customers see it when an admin has approved it.
- Categories and buttons have a drawn sign, all from one set: [Phosphor](https://phosphoricons.com), bold.
- No photo yet? A quiet tile with the sign of the category, never a picture of something else.
- A new photo gets the name of the key in the back end: `public/pictures/prawns.webp`, or `public/pictures/dishes/pumpkin-soup.webp`. The next build finds it.
- Each photo has its source and licence in the credits, [food](../public/pictures/CREDITS.md) or [farms](../public/pictures/CREDITS-FARMS.md). A test fails without one.

## In line

A crooked row looks broken, even when everything in it works.

- Fields side by side share three rows: label, field, hint. A long hint on the left never pushes the field on the right. `<div className="field-row">` around the fields does it.
- A field and its button have one height and stand in one line.
- The prices of a row of products share a line. What only some of them have, such as a bulk price, stands above it.
- An order number, a time, a date and an amount never break in the middle.
- The last column of a table holds its buttons, and they end at the right edge.
- What a person decides with stays in view: the sum stands beside a long basket and beside the checkout.

## Calendar

Everybody who works with dates has one: buyers, farmers, drivers, stores and the admin.

- It opens on the month. A driver starts with the week, because that is what they plan.
- A day shows the first two things and says how many more there are. A click on the day lists all of them.
- On a phone a day shows one dot for each kind, and the words stand in the list below.
- A kind has a sign and a word, so nobody needs its colour.
- A list stays the first view where it was one. "List" and "Calendar" show the same orders.

## From order to door

- An order has four signs in a row: received, packed, on the way, delivered. What is done is filled, what happens now is honey, what comes is an outline. Each has its name and time below, so nobody has to know the signs. Somebody on foot gets a pin, not a van.
- A cancelled order ends its row with the day it was cancelled. It promises no further steps.
- The bell holds what happened, the newest first, with a link to the page where the person can do something. What was on the screen counts as read when the list closes. A cross clears one piece of news, "Clear all" clears the rest, and the keyboard stays in the list.
- A job shows the time, the distance and the number of items. The name and the door come only after somebody has said yes. What is due today stands on top, then the shortest way.
- Stars are given to the store and to the driver, side by side and each alone: late food is not the fault of the farm.

## Joining

- Three steps, with their names on top: details, documents, check and send. The step stands in the address, so the back button works and nothing jumps ahead.
- A page asks only what the role needs. Who walks is never asked for a number plate.
- Each document is a card: what it is, who gives it out, its picture, and until when it is valid. Everything is saved at once.
- After sending, a page says what happens now and what comes then. A no always has a reason, and it stands on top when somebody comes back.

## Easy view

For people who find small type and bare signs hard. It is offered to guests and homes, never at work.

- Everything is a quarter larger, grey text is black, and nothing moves.
- Every sign has a word beside it: "Add", never only a plus.
- Only what is needed to choose stays on a product. The rest is on its own page.
- The start page asks one thing at a time: where is my order, the same as last time, what would you like.
- The way back to the normal view is on every page.

## Movement

Movement answers a question: _did it work, where did it go, is it still busy?_ If it answers none, leave it out.

- 150 ms for a press, 200 ms for something small, 300 ms for a panel or a page. All times are in `src/styles/motion.css`.
- Only position, size and transparency move, so old phones keep up.
- Nothing repeats, except the bee while you wait.
- Adding food moves nothing across the screen. The button turns into a counter, and the count in the header changes.
- People who asked their device for less movement get none.

## Two kinds of screens

|            | Shop                                   | Work areas                                                   |
| ---------- | -------------------------------------- | ------------------------------------------------------------ |
| Who        | Customers, restaurants                 | Farmers, drivers, stores, admin                              |
| Want       | To look around and decide              | To finish the next task                                      |
| So         | Large photos, space, one strong button | A side menu, dense tables, numbers in line                   |
| On a phone | A bar at the bottom                    | Each row of a table becomes a small card with its own labels |

The driver has one more rule: one stop at a time, large letters, one button. They hold a box in the other hand.

## Words

- Say what happens: "Order for $13.24", not "Submit".
- Say what a person can do: "Gold Coast has no Farm Strawberry today. You can still have it all."
- Do not choose for people. When food must come from farther away, each way shows its time and its price, and none is ticked.
- Food facts are facts. We show calories and never call a food good or bad.
- An unknown value is a dash, never a zero.
- Before something is lost, say its name and what will happen.

## Before you call a screen done

1. It works at 320 px and at 1920 px, and you looked at both.
2. You used it with the keyboard alone, and you always saw where you were.
3. The empty list, the slow answer and the error each have words and a next step.
4. A form that fails keeps what was typed and jumps to the first wrong field.
5. Its labels, headings and buttons make sense when you hear them without seeing the page.
