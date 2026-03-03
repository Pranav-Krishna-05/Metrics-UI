import { ProductData } from '../types';

const API_BASE_URL = '/api';

/**
 * Fetches product metrics from the backend for a given date range.
 *
 * The backend is expected to accept `from` and `to` query params (yyyy-MM-dd)
 * and return a JSON object: { "ProductName": value, ... }
 *
 * @param from  Start date of the week (yyyy-MM-dd)
 * @param to    End date of the week (yyyy-MM-dd)
 */
export async function fetchWeekData(from: string, to: string): Promise<ProductData> {
  const params = new URLSearchParams({ from, to });
  const response = await fetch(`${API_BASE_URL}/metrics?${params.toString()}`);

  if (!response.ok) {
    throw new Error(`Backend returned ${response.status}: ${response.statusText}`);
  }

  const data: ProductData = await response.json();
  return data;
}
