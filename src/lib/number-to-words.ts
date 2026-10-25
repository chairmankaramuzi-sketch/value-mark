/**
 * Converts a numeric valuation amount into formal words for valuation certificates and legal deeds.
 * e.g. 3,492,200,000 -> "Three Billion, Four Hundred Ninety-Two Million, Two Hundred Thousand Uganda Shillings Only"
 */

const ONES = [
  "",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
  "Thirteen",
  "Fourteen",
  "Fifteen",
  "Sixteen",
  "Seventeen",
  "Eighteen",
  "Nineteen",
];

const TENS = [
  "",
  "",
  "Twenty",
  "Thirty",
  "Forty",
  "Fifty",
  "Sixty",
  "Seventy",
  "Eighty",
  "Ninety",
];

function convertGroup(n: number): string {
  let out = "";
  if (n >= 100) {
    out += `${ONES[Math.floor(n / 100)]} Hundred`;
    n %= 100;
    if (n > 0) out += " and ";
  }
  if (n >= 20) {
    out += TENS[Math.floor(n / 10)];
    n %= 10;
    if (n > 0) out += `-${ONES[n]}`;
  } else if (n > 0) {
    out += ONES[n];
  }
  return out;
}

export function numberToWords(amount: number | string | bigint, currency: string = "UGX"): string {
  const num = Math.floor(Math.abs(Number(amount) || 0));
  if (num === 0) {
    return currency === "UGX" ? "Zero Uganda Shillings Only" : `Zero ${currency} Only`;
  }

  const BILLION = 1_000_000_000;
  const MILLION = 1_000_000;
  const THOUSAND = 1_000;

  const parts: string[] = [];

  const billions = Math.floor(num / BILLION);
  const remainderAfterBillions = num % BILLION;

  const millions = Math.floor(remainderAfterBillions / MILLION);
  const remainderAfterMillions = remainderAfterBillions % MILLION;

  const thousands = Math.floor(remainderAfterMillions / THOUSAND);
  const remainder = remainderAfterMillions % THOUSAND;

  if (billions > 0) {
    parts.push(`${convertGroup(billions)} Billion`);
  }
  if (millions > 0) {
    parts.push(`${convertGroup(millions)} Million`);
  }
  if (thousands > 0) {
    parts.push(`${convertGroup(thousands)} Thousand`);
  }
  if (remainder > 0) {
    parts.push(convertGroup(remainder));
  }

  const text = parts.join(", ");
  const currencyName =
    currency === "UGX"
      ? "Uganda Shillings"
      : currency === "USD"
      ? "United States Dollars"
      : currency;

  return `${text} ${currencyName} Only`;
}
