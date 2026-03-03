/**
 * The backend returns a JSON object where each key is a product name
 * and the value is the metric (number) for that product in the given week.
 *
 * Example response:
 * {
 *   "Product A": 1200,
 *   "Product B": 850,
 *   "Product C": 3400
 * }
 */
export type ProductData = Record<string, number>;

export interface WeekRange {
  from: string; // yyyy-MM-dd
  to: string;   // yyyy-MM-dd
}

export interface ComparisonRow {
  product: string;
  week1Value: number;
  week2Value: number;
  difference: number;
  percentChange: number | null; // null if week1 is 0
  week1Share: number; // % of total week1 volume
  week2Share: number; // % of total week2 volume
  shareChange: number; // change in volume share (pp)
}
