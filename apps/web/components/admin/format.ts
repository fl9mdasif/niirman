/** BDT amount, e.g. ৳1,25,000. Accepts the API's decimal strings. */
export function money(value: number | string) {
  return `৳${Number(value).toLocaleString("en-BD", { maximumFractionDigits: 2 })}`;
}

const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Axis label for an income bucket key: "2026-05" -> "May 26", "2026-05-12" -> "12 May", "2026" -> "2026". */
export function bucketLabel(key: string) {
  const [year, month, day] = key.split("-");
  if (!month) return key;
  const name = monthNames[Number(month) - 1] ?? month;
  return day ? `${Number(day)} ${name}` : `${name} ${year!.slice(2)}`;
}

const dateFormat =new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dhaka", day: "2-digit", month: "short", year: "numeric" });
const dateTimeFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Dhaka", day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
});

export function shortDate(value: string | Date) {
  return dateFormat.format(new Date(value));
}

export function dateTime(value: string | Date) {
  return dateTimeFormat.format(new Date(value));
}
