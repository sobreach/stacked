type FieldId = "hours" | "rate" | "materials" | "margin";

type FieldSpec = {
  id: FieldId;
  label: string;
  ariaLabel: string;
  decLabel: string;
  incLabel: string;
  step: number;
  max: number;
};

export const FIELDS: readonly FieldSpec[] = [
  {
    id: "hours",
    label: "Labor",
    ariaLabel: "Labor hours",
    decLabel: "Decrease labor hours",
    incLabel: "Increase labor hours",
    step: 1,
    max: 999,
  },
  {
    id: "rate",
    label: "Hourly cost",
    ariaLabel: "Hourly cost in dollars",
    decLabel: "Decrease hourly cost",
    incLabel: "Increase hourly cost",
    step: 5,
    max: 9999,
  },
  {
    id: "materials",
    label: "Materials",
    ariaLabel: "Materials cost in dollars",
    decLabel: "Decrease material cost",
    incLabel: "Increase material cost",
    step: 25,
    max: 99999,
  },
  {
    id: "margin",
    label: "Margin",
    ariaLabel: "Margin as a percentage of price",
    decLabel: "Decrease gross margin",
    incLabel: "Increase gross margin",
    step: 5,
    max: 99,
  },
];

export type FieldValues = Record<FieldId, string>;

export const DEFAULT_VALUES: FieldValues = {
  hours: "8 h",
  rate: "$50",
  materials: "$200",
  margin: "25%",
};

export function formatMoney(cents: number, short = false): string {
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(cents);
  return (
    sign +
    "$" +
    (abs / 100).toLocaleString("en-US", {
      minimumFractionDigits: short && abs % 100 === 0 ? 0 : 2,
      maximumFractionDigits: 2,
    })
  );
}

export function parseField(id: FieldId, raw: string, max: number): number | null {
  const stripped = raw
    .trim()
    .replace(id === "hours" ? /\s*h$/i : id === "margin" ? /%$/ : /^\$/, "");
  if (!/^(?:(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{0,2})?|\.\d{1,2})$/.test(stripped)) {
    return null;
  }
  const value = Number(stripped.replaceAll(",", ""));
  if (value > max) return null;
  return Math.round(value * 100);
}

export function formatField(id: FieldId, units: number): string {
  const n = units / 100;
  if (id === "hours") return `${n} h`;
  if (id === "margin") return `${n}%`;
  return formatMoney(units, true);
}

type Estimate = {
  hours: number;
  rate: number;
  labor: number;
  materials: number;
  cost: number;
  margin: number;
  quote: number;
  profit: number;
  brokenQuote: number;
  discrepancy: number;
};

export function computeEstimate(parsed: Record<FieldId, number>): Estimate {
  const { hours, rate, materials, margin } = parsed;
  const labor = Math.round((hours * rate) / 100);
  const cost = labor + materials;
  const quote = Math.ceil((cost * 10000) / (10000 - margin));
  const profit = quote - cost;
  // Simulate an unchecked AI edit confusing gross margin with simple markup.
  const brokenQuote = Math.round((cost * (10000 + margin)) / 10000);
  const discrepancy = Math.abs(quote - brokenQuote);
  return {
    hours,
    rate,
    labor,
    materials,
    cost,
    margin,
    quote,
    profit,
    brokenQuote,
    discrepancy,
  };
}
