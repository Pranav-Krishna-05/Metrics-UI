import { useState, useMemo, useCallback } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, Cell,
} from 'recharts';
import {
  Calendar, Loader2, AlertCircle, TrendingUp, TrendingDown, Minus,
  ArrowRight, BarChart3,
} from 'lucide-react';
import { fetchWeekData } from './services/api';
import type { ProductData, ComparisonRow } from './types';

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function buildComparison(
  week1: ProductData,
  week2: ProductData,
): ComparisonRow[] {
  const allProducts = Array.from(
    new Set([...Object.keys(week1), ...Object.keys(week2)]),
  ).sort();

  const totalW1 = Object.values(week1).reduce((s, v) => s + v, 0);
  const totalW2 = Object.values(week2).reduce((s, v) => s + v, 0);

  return allProducts.map((product) => {
    const w1 = week1[product] ?? 0;
    const w2 = week2[product] ?? 0;
    const diff = w2 - w1;
    const pct = w1 !== 0 ? (diff / w1) * 100 : null;
    const week1Share = totalW1 !== 0 ? (w1 / totalW1) * 100 : 0;
    const week2Share = totalW2 !== 0 ? (w2 / totalW2) * 100 : 0;
    const shareChange = week2Share - week1Share;
    return { product, week1Value: w1, week2Value: w2, difference: diff, percentChange: pct, week1Share, week2Share, shareChange };
  });
}

const COLORS_W1 = '#3B82F6'; // blue
const COLORS_W2 = '#A855F7'; // purple
const COLOR_GREEN = '#4ADE80';
const COLOR_RED = '#F87171';

/* ------------------------------------------------------------------ */
/*  App                                                                */
/* ------------------------------------------------------------------ */

function App() {
  // Date inputs
  const [week1From, setWeek1From] = useState('');
  const [week1To, setWeek1To] = useState('');
  const [week2From, setWeek2From] = useState('');
  const [week2To, setWeek2To] = useState('');

  // Data from backend
  const [week1Data, setWeek1Data] = useState<ProductData | null>(null);
  const [week2Data, setWeek2Data] = useState<ProductData | null>(null);

  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  /* ---- Fetch both weeks in parallel ---- */
  const handleCompare = useCallback(async () => {
    if (!week1From || !week1To || !week2From || !week2To) {
      setError('Please fill in all four date fields.');
      return;
    }
    setError('');
    setLoading(true);
    setWeek1Data(null);
    setWeek2Data(null);

    try {
      const [w1, w2] = await Promise.all([
        fetchWeekData(week1From, week1To),
        fetchWeekData(week2From, week2To),
      ]);
      setWeek1Data(w1);
      setWeek2Data(w2);
    } catch (err: any) {
      setError(err.message ?? 'Failed to fetch data from backend.');
    } finally {
      setLoading(false);
    }
  }, [week1From, week1To, week2From, week2To]);

  /* ---- Derived data ---- */
  const comparison = useMemo<ComparisonRow[]>(() => {
    if (!week1Data || !week2Data) return [];
    return buildComparison(week1Data, week2Data);
  }, [week1Data, week2Data]);

  const chartData = useMemo(
    () =>
      comparison.map((r) => ({
        product: r.product,
        'Week 1': r.week1Value,
        'Week 2': r.week2Value,
      })),
    [comparison],
  );

  const totalW1 = comparison.reduce((s, r) => s + r.week1Value, 0);
  const totalW2 = comparison.reduce((s, r) => s + r.week2Value, 0);
  const totalDiff = totalW2 - totalW1;
  const totalPct = totalW1 !== 0 ? (totalDiff / totalW1) * 100 : null;

  const increasedProducts = comparison.filter((r) => r.difference > 0);
  const decreasedProducts = comparison.filter((r) => r.difference < 0);

  // Data for the % change waterfall chart
  const pctChangeChartData = useMemo(
    () =>
      comparison
        .map((r) => ({
          product: r.product,
          '% Change': r.percentChange ?? 0,
          fill: (r.percentChange ?? 0) >= 0 ? COLOR_GREEN : COLOR_RED,
        }))
        .sort((a, b) => b['% Change'] - a['% Change']),
    [comparison],
  );

  /* ---- Render ---- */
  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-8">

        {/* Header */}
        <header className="border-b border-gray-700 pb-4">
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <BarChart3 className="text-blue-500" /> Product Metrics Comparison
          </h1>
          <p className="text-gray-400 mt-2">
            Enter two weekly date ranges, then hit <strong>Compare</strong> to
            fetch product data from the backend and compare them side-by-side.
          </p>
        </header>

        {/* Date Inputs */}
        <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
          <h2 className="text-lg font-semibold mb-5 text-gray-200">
            Select Two Weeks
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Week 1 */}
            <div className="bg-gray-700/30 p-4 rounded-md border border-gray-600 space-y-3">
              <div className="text-sm font-medium text-blue-300 flex items-center gap-2">
                <Calendar size={16} /> Week 1 (Baseline)
              </div>
              <div className="flex items-center gap-2">
                <div className="flex-1">
                  <label className="block text-xs text-gray-400 mb-1">From</label>
                  <input
                    type="date"
                    value={week1From}
                    onChange={(e) => setWeek1From(e.target.value)}
                    className="w-full bg-gray-900 border border-gray-600 rounded-md p-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <ArrowRight size={18} className="text-gray-500 mt-5" />
                <div className="flex-1">
                  <label className="block text-xs text-gray-400 mb-1">To</label>
                  <input
                    type="date"
                    value={week1To}
                    onChange={(e) => setWeek1To(e.target.value)}
                    className="w-full bg-gray-900 border border-gray-600 rounded-md p-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Week 2 */}
            <div className="bg-gray-700/30 p-4 rounded-md border border-gray-600 space-y-3">
              <div className="text-sm font-medium text-purple-300 flex items-center gap-2">
                <Calendar size={16} /> Week 2 (Comparison)
              </div>
              <div className="flex items-center gap-2">
                <div className="flex-1">
                  <label className="block text-xs text-gray-400 mb-1">From</label>
                  <input
                    type="date"
                    value={week2From}
                    onChange={(e) => setWeek2From(e.target.value)}
                    className="w-full bg-gray-900 border border-gray-600 rounded-md p-2 text-sm focus:ring-2 focus:ring-purple-500 outline-none"
                  />
                </div>
                <ArrowRight size={18} className="text-gray-500 mt-5" />
                <div className="flex-1">
                  <label className="block text-xs text-gray-400 mb-1">To</label>
                  <input
                    type="date"
                    value={week2To}
                    onChange={(e) => setWeek2To(e.target.value)}
                    className="w-full bg-gray-900 border border-gray-600 rounded-md p-2 text-sm focus:ring-2 focus:ring-purple-500 outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Compare Button */}
          <div className="mt-6 flex items-center gap-4">
            <button
              onClick={handleCompare}
              disabled={loading}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-md font-medium transition-colors flex items-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" /> Fetching…
                </>
              ) : (
                'Compare'
              )}
            </button>

            {error && (
              <div className="flex items-center gap-2 text-red-300 text-sm">
                <AlertCircle size={16} /> {error}
              </div>
            )}
          </div>
        </div>

        {/* Results */}
        {comparison.length > 0 && (
          <div className="space-y-6">

            {/* Top-level Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <SummaryCard
                label="Week 1 Total Volume"
                value={totalW1}
                accent="border-l-blue-500"
                sub={`${Object.keys(week1Data!).length} products`}
              />
              <SummaryCard
                label="Week 2 Total Volume"
                value={totalW2}
                accent="border-l-purple-500"
                sub={`${Object.keys(week2Data!).length} products`}
              />
              <SummaryCard
                label="Net Volume Change"
                value={totalDiff}
                accent="border-l-green-500"
                sub={totalPct !== null ? `${totalPct >= 0 ? '+' : ''}${totalPct.toFixed(2)}%` : 'N/A'}
                colored
              />
              <div className="bg-gray-800 p-4 rounded-lg border border-gray-700 border-l-4 border-l-emerald-500">
                <h3 className="text-gray-400 text-xs font-medium">Increased</h3>
                <p className="text-2xl font-bold mt-1 text-emerald-400">{increasedProducts.length}</p>
                <p className="text-xs text-gray-500 mt-0.5">products grew</p>
              </div>
              <div className="bg-gray-800 p-4 rounded-lg border border-gray-700 border-l-4 border-l-red-500">
                <h3 className="text-gray-400 text-xs font-medium">Decreased</h3>
                <p className="text-2xl font-bold mt-1 text-red-400">{decreasedProducts.length}</p>
                <p className="text-xs text-gray-500 mt-0.5">products declined</p>
              </div>
            </div>

            {/* Per-Product Volume Change Cards */}
            <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
              <h3 className="text-lg font-semibold mb-4">Volume Change Per Product</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {comparison.map((row) => (
                  <div
                    key={row.product}
                    className={`p-4 rounded-lg border transition-colors ${
                      row.difference > 0
                        ? 'bg-emerald-900/20 border-emerald-700/50'
                        : row.difference < 0
                        ? 'bg-red-900/20 border-red-700/50'
                        : 'bg-gray-700/20 border-gray-600'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-white text-sm truncate mr-2">{row.product}</span>
                      {row.difference > 0 ? (
                        <span className="flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400">
                          <TrendingUp size={12} /> UP
                        </span>
                      ) : row.difference < 0 ? (
                        <span className="flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-red-500/20 text-red-400">
                          <TrendingDown size={12} /> DOWN
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-gray-500/20 text-gray-400">
                          <Minus size={12} /> FLAT
                        </span>
                      )}
                    </div>
                    <div className="flex items-baseline gap-3">
                      <div>
                        <p className="text-xs text-gray-500">W1</p>
                        <p className="text-sm text-blue-300 font-mono">{row.week1Value.toLocaleString()}</p>
                      </div>
                      <ArrowRight size={14} className="text-gray-600 mt-3" />
                      <div>
                        <p className="text-xs text-gray-500">W2</p>
                        <p className="text-sm text-purple-300 font-mono">{row.week2Value.toLocaleString()}</p>
                      </div>
                    </div>
                    <div className="mt-3 pt-3 border-t border-gray-700/50 flex items-center justify-between">
                      <span className={`text-lg font-bold ${
                        row.difference > 0 ? 'text-emerald-400' : row.difference < 0 ? 'text-red-400' : 'text-gray-400'
                      }`}>
                        {row.difference > 0 ? '+' : ''}{row.difference.toLocaleString()}
                      </span>
                      <span className={`text-sm font-semibold px-2 py-0.5 rounded ${
                        row.percentChange !== null && row.percentChange >= 0
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : 'bg-red-500/20 text-red-400'
                      }`}>
                        {row.percentChange !== null
                          ? `${row.percentChange >= 0 ? '+' : ''}${row.percentChange.toFixed(1)}%`
                          : 'NEW'}
                      </span>
                    </div>
                    {/* Mini volume bar */}
                    <div className="mt-2">
                      <div className="w-full bg-gray-700 rounded-full h-1.5 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            row.difference >= 0 ? 'bg-emerald-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${Math.min(Math.abs(row.percentChange ?? 0), 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Volume Comparison Bar Chart */}
              <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
                <h3 className="text-lg font-semibold mb-6">Volume Comparison</h3>
                <div className="h-[400px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} barGap={4}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis
                        dataKey="product"
                        stroke="#9CA3AF"
                        tick={{ fontSize: 11 }}
                        interval={0}
                        angle={-35}
                        textAnchor="end"
                        height={80}
                      />
                      <YAxis stroke="#9CA3AF" />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#1F2937', borderColor: '#374151', borderRadius: 8 }}
                        labelStyle={{ color: '#E5E7EB', fontWeight: 600 }}
                      />
                      <Legend />
                      <Bar dataKey="Week 1" fill={COLORS_W1} radius={[4, 4, 0, 0]} />
                      <Bar dataKey="Week 2" fill={COLORS_W2} radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* % Change Chart */}
              <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
                <h3 className="text-lg font-semibold mb-6">Percentage Change Per Product</h3>
                <div className="h-[400px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={pctChangeChartData} layout="vertical" barSize={20}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis type="number" stroke="#9CA3AF" tickFormatter={(v) => `${v}%`} />
                      <YAxis
                        type="category"
                        dataKey="product"
                        stroke="#9CA3AF"
                        tick={{ fontSize: 11 }}
                        width={100}
                      />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#1F2937', borderColor: '#374151', borderRadius: 8 }}
                        labelStyle={{ color: '#E5E7EB', fontWeight: 600 }}
                        formatter={(value: number) => [`${value >= 0 ? '+' : ''}${value.toFixed(2)}%`, '% Change']}
                      />
                      <Bar
                        dataKey="% Change"
                        radius={[0, 4, 4, 0]}
                        label={{
                          position: 'right',
                          fill: '#9CA3AF',
                          fontSize: 11,
                          formatter: (v: number) => `${v >= 0 ? '+' : ''}${v.toFixed(1)}%`,
                        }}
                      >
                        {pctChangeChartData.map((entry, index) => (
                          <Cell key={index} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Detailed Comparison Table */}
            <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 overflow-hidden">
              <h3 className="text-lg font-semibold mb-4">Detailed Volume Breakdown</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-gray-700 text-xs uppercase text-gray-300">
                    <tr>
                      <th className="px-4 py-3">Product</th>
                      <th className="px-4 py-3 text-right">Week 1 Vol.</th>
                      <th className="px-4 py-3 text-right">Week 1 Share</th>
                      <th className="px-4 py-3 text-right">Week 2 Vol.</th>
                      <th className="px-4 py-3 text-right">Week 2 Share</th>
                      <th className="px-4 py-3 text-right">Vol. Change</th>
                      <th className="px-4 py-3 text-right">% Change</th>
                      <th className="px-4 py-3 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {comparison.map((row) => (
                      <tr key={row.product} className="border-b border-gray-700 hover:bg-gray-700/40 transition-colors">
                        <td className="px-4 py-3 font-medium text-white">{row.product}</td>
                        <td className="px-4 py-3 text-right text-blue-300 font-mono">{row.week1Value.toLocaleString()}</td>
                        <td className="px-4 py-3 text-right text-blue-200/70 text-xs">{row.week1Share.toFixed(1)}%</td>
                        <td className="px-4 py-3 text-right text-purple-300 font-mono">{row.week2Value.toLocaleString()}</td>
                        <td className="px-4 py-3 text-right text-purple-200/70 text-xs">{row.week2Share.toFixed(1)}%</td>
                        <td className={`px-4 py-3 text-right font-bold ${
                          row.difference > 0 ? 'text-emerald-400' : row.difference < 0 ? 'text-red-400' : 'text-gray-400'
                        }`}>
                          {row.difference > 0 ? '▲ +' : row.difference < 0 ? '▼ ' : '— '}{row.difference.toLocaleString()}
                        </td>
                        <td className="px-4 py-3 text-right">
                          {row.percentChange !== null ? (
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${
                              row.percentChange >= 0
                                ? 'bg-emerald-500/20 text-emerald-400'
                                : 'bg-red-500/20 text-red-400'
                            }`}>
                              {row.percentChange >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                              {row.percentChange >= 0 ? '+' : ''}{row.percentChange.toFixed(2)}%
                            </span>
                          ) : (
                            <span className="text-xs text-gray-500">NEW</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-center">
                          {row.difference > 0 ? (
                            <span className="text-xs px-2 py-1 rounded bg-emerald-500/10 text-emerald-400">Increase</span>
                          ) : row.difference < 0 ? (
                            <span className="text-xs px-2 py-1 rounded bg-red-500/10 text-red-400">Decrease</span>
                          ) : (
                            <span className="text-xs px-2 py-1 rounded bg-gray-500/10 text-gray-400">No Change</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-gray-700/50 font-semibold">
                    <tr>
                      <td className="px-4 py-3 text-white">TOTAL</td>
                      <td className="px-4 py-3 text-right text-blue-300 font-mono">{totalW1.toLocaleString()}</td>
                      <td className="px-4 py-3 text-right text-blue-200/70 text-xs">100%</td>
                      <td className="px-4 py-3 text-right text-purple-300 font-mono">{totalW2.toLocaleString()}</td>
                      <td className="px-4 py-3 text-right text-purple-200/70 text-xs">100%</td>
                      <td className={`px-4 py-3 text-right font-bold ${
                        totalDiff > 0 ? 'text-emerald-400' : totalDiff < 0 ? 'text-red-400' : 'text-gray-400'
                      }`}>
                        {totalDiff > 0 ? '▲ +' : totalDiff < 0 ? '▼ ' : '— '}{totalDiff.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${
                          totalPct !== null && totalPct >= 0
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : 'bg-red-500/20 text-red-400'
                        }`}>
                          {totalPct !== null ? `${totalPct >= 0 ? '+' : ''}${totalPct.toFixed(2)}%` : 'N/A'}
                        </span>
                      </td>
                      <td className="px-4 py-3"></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Small components                                                   */
/* ------------------------------------------------------------------ */

function SummaryCard({
  label, value, accent, sub, colored,
}: {
  label: string;
  value: number;
  accent: string;
  sub: string;
  colored?: boolean;
}) {
  return (
    <div className={`bg-gray-800 p-6 rounded-lg border border-gray-700 border-l-4 ${accent}`}>
      <h3 className="text-gray-400 text-sm font-medium">{label}</h3>
      <p className={`text-3xl font-bold mt-2 ${colored ? (value >= 0 ? 'text-green-400' : 'text-red-400') : 'text-white'}`}>
        {colored && value > 0 ? '+' : ''}{value.toLocaleString()}
      </p>
      <p className="text-xs text-gray-500 mt-1">{sub}</p>
    </div>
  );
}

export default App;
