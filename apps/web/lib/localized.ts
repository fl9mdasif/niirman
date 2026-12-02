/** Formats a number with Latin digits. */
export const formatNumber = (value: number) => new Intl.NumberFormat("en-US").format(value);

/** Money in taka. */
export const formatTaka = (amount: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amount);
