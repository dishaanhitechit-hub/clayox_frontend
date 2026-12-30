/**
 * Exact sums for the estimates shown while typing. Numbers in JavaScript would
 * lose digits, so amounts stay text and are counted in whole ten-thousandths.
 * The figures that count always come from the API.
 */
const PLACES = 4;
const ONE = BigInt(10 ** PLACES);
const CENT = BigInt(10 ** (PLACES - 2));
const HUNDRED = BigInt(100);
const TWO = BigInt(2);

/** Without the commas that people type in large amounts. Null if it is not a number. */
export function parse(text: string): bigint | null {
  const match = /^(\d+)(?:\.(\d*))?$/.exec(text.replaceAll(",", "").trim());
  if (!match || (match[2]?.length ?? 0) > PLACES) return null;
  return BigInt(match[1]! + (match[2] ?? "").padEnd(PLACES, "0"));
}

function text(value: bigint): string {
  const digits = value.toString().padStart(PLACES + 1, "0");
  return `${digits.slice(0, -PLACES)}.${digits.slice(-PLACES, -PLACES + 2)}`;
}

/** Half up to two decimals, like the API. */
const cents = (value: bigint, divisor: bigint) =>
  ((value * TWO + divisor * CENT) / (divisor * CENT * TWO)) * CENT;

export interface Estimate { net: string; tax: string; total: string }

/** Null while something is missing or is not a number yet. */
export function estimateLine(line: {
  quantity: string; price: string; rate: string; discount?: string;
}): Estimate | null {
  const [quantity, price, rate, discount] =
    [line.quantity, line.price, line.rate || "0", line.discount || "0"].map(parse);
  if (quantity == null || price == null || rate == null || discount == null) return null;
  const net = cents(quantity * price, ONE) - discount;
  if (net < BigInt(0)) return null;
  const tax = cents(net * rate, ONE * HUNDRED);
  return { net: text(net), tax: text(tax), total: text(net + tax) };
}

export function sum(amounts: string[]): string {
  return text(amounts.reduce((total, amount) => total + (parse(amount) ?? BigInt(0)), BigInt(0)));
}

export function isZero(amount: string): boolean {
  return parse(amount) === BigInt(0);
}

/** "80.000" -> "80", "2.500" -> "2.5" */
export function plain(amount: string): string {
  return amount.includes(".") ? amount.replace(/\.?0+$/, "") : amount;
}
