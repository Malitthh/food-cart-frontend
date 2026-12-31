/** The shop learns only that there are "10 or more" of a product. How many exactly is our business. */
const MANY = 10;

export const isMany = (count: number) => count >= MANY;

/** What the plus button allows. The price of the basket still says when there are fewer than somebody wants. */
export const mostOf = (stock: number, limit: number) => (isMany(stock) ? limit : Math.min(stock, limit));
