import React, { useMemo } from 'react';
import {
  TrendingUp,
  Percent,
  IndianRupee,
  Award,
  Download,
  BedDouble,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  AreaChart,
  Area,
} from 'recharts';
import {
  CHANNELS,
  REVENUE_TREND_DATA,
  formatINR,
} from '../data/mockHotelData';
import { ChannelBadge } from './ChannelBadge';

const CHANNEL_ORDER = ['MMT', 'AGODA', 'GOIBIBO', 'BOOKING', 'DIRECT'];

export default function AnalyticsReports({ rooms, bookings }) {
  const analytics = useMemo(() => {
    const validBookings = bookings.filter((b) => b.status !== 'Cancelled');
    const totalRevenue = validBookings.reduce((sum, b) => sum + b.amount, 0);
    const totalNights = validBookings.reduce((sum, b) => sum + b.nights, 0);
    const adr = totalNights > 0 ? Math.round(totalRevenue / totalNights) : 0;

    const occupiedCount = rooms.filter((r) => r.status === 'Occupied').length;
    const occupancyRate = rooms.length > 0 ? occupiedCount / rooms.length : 0;
    const revpar = Math.round(adr * occupancyRate);

    const directRevenue = validBookings
      .filter((b) => b.channel === 'DIRECT')
      .reduce((sum, b) => sum + b.amount, 0);
    const directShare =
      totalRevenue > 0 ? Math.round((directRevenue / totalRevenue) * 100) : 0;

    const channelStats = CHANNEL_ORDER.map((key) => {
      const ch = CHANNELS[key];
      const list = validBookings.filter((b) => b.channel === key);
      const gross = list.reduce((sum, b) => sum + b.amount, 0);
      const commission = Math.round(gross * ch.commissionRate);
      const net = gross - commission;
      return {
        ...ch,
        bookingsCount: list.length,
        nightsSold: list.reduce((sum, b) => sum + b.nights, 0),
        gross,
        commission,
        net,
      };
    });

    const totalCommission = channelStats.reduce(
      (sum, c) => sum + c.commission,
      0
    );
    const totalNetPayout = totalRevenue - totalCommission;

    const categoryStats = ['Deluxe', 'Premium Deluxe'].map((cat) => {
      const catRooms = rooms.filter((r) => r.type === cat);
      const catOccupied = catRooms.filter((r) => r.status === 'Occupied').length;
      const catBookings = validBookings.filter((b) => b.roomType === cat);
      const catRevenue = catBookings.reduce((sum, b) => sum + b.amount, 0);
      const revenueShare =
        totalRevenue > 0 ? Math.round((catRevenue / totalRevenue) * 100) : 0;

      return {
        category: cat,
        rateRange:
          cat === 'Deluxe' ? '₹1,000 – ₹1,200 / night' : '₹1,400 – ₹1,500 / night',
        inventory: catRooms.length,
        occupied: catOccupied,
        occupancyPct:
          catRooms.length > 0
            ? Math.round((catOccupied / catRooms.length) * 100)
            : 0,
        bookings: catBookings.length,
        revenue: catRevenue,
        revenueShare,
      };
    });

    return {
      totalRevenue,
      totalNights,
      adr,
      revpar,
      directRevenue,
      directShare,
      totalCommission,
      totalNetPayout,
      channelStats,
      categoryStats,
    };
  }, [rooms, bookings]);

  const handleExportCsv = () => {
    const headers = [
      'Channel',
      'Bookings',
      'Nights Sold',
      'Gross Revenue (INR)',
      'OTA Commission (INR)',
      'Net Payout (INR)',
    ];
    const rows = analytics.channelStats.map((c) => [
      c.name,
      c.bookingsCount,
      c.nightsSold,
      c.gross,
      c.commission,
      c.net,
    ]);
    const csvContent = [headers, ...rows]
      .map((row) => row.join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'hotel-delta-dream-channel-performance.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Analytics &amp; Reports
          </h2>
          <p className="text-xs text-slate-500">
            Revenue performance &amp; channel settlement summary
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs transition-colors hover:bg-slate-50"
        >
          <Download className="h-4 w-4 text-slate-500" />
          Export CSV
        </button>
      </div>

      {/* Top Hospitality KPIs (Symmetric 4-Column Grid) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Card 1: ADR */}
        <div className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-shadow hover:shadow-sm">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="whitespace-nowrap text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Avg Daily Rate (ADR)
              </span>
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <IndianRupee className="h-4.5 w-4.5" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <p className="text-3xl font-bold tracking-tight text-slate-900">
                {formatINR(analytics.adr)}
              </p>
              <span className="text-xs font-medium text-slate-400 whitespace-nowrap">
                / night
              </span>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs whitespace-nowrap">
            <span className="text-slate-500">vs last month</span>
            <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700">
              +6.4%
            </span>
          </div>
        </div>

        {/* Card 2: RevPAR */}
        <div className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-shadow hover:shadow-sm">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="whitespace-nowrap text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                RevPAR
              </span>
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                <TrendingUp className="h-4.5 w-4.5" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <p className="text-3xl font-bold tracking-tight text-slate-900">
                {formatINR(analytics.revpar)}
              </p>
              <span className="text-xs font-medium text-slate-400 whitespace-nowrap">
                / room
              </span>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs whitespace-nowrap">
            <span className="text-slate-500">Inventory base</span>
            <span className="font-semibold text-slate-700">16 Rooms</span>
          </div>
        </div>

        {/* Card 3: Direct Share */}
        <div className="flex h-full flex-col justify-between rounded-2xl border border-emerald-200/90 bg-emerald-50/40 p-5 shadow-xs transition-shadow hover:shadow-sm">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="whitespace-nowrap text-[11px] font-semibold uppercase tracking-wider text-emerald-800">
                Direct Booking Share
              </span>
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                <Award className="h-4.5 w-4.5" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <p className="text-3xl font-bold tracking-tight text-emerald-700">
                {analytics.directShare}%
              </p>
              <span className="text-xs font-semibold text-emerald-700/80 whitespace-nowrap">
                0% commission
              </span>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-emerald-200/70 pt-3 text-xs whitespace-nowrap">
            <span className="text-emerald-800/80">Direct revenue</span>
            <span className="font-bold text-emerald-800">
              {formatINR(analytics.directRevenue)}
            </span>
          </div>
        </div>

        {/* Card 4: OTA Commissions */}
        <div className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-shadow hover:shadow-sm">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="whitespace-nowrap text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                OTA Commissions
              </span>
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                <Percent className="h-4.5 w-4.5" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <p className="text-3xl font-bold tracking-tight text-slate-900">
                {formatINR(analytics.totalCommission)}
              </p>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs whitespace-nowrap">
            <span className="text-slate-500">Blended OTA fee</span>
            <span className="font-semibold text-rose-600">~16.8%</span>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Daily Revenue Split Chart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                7-Day Revenue Split
              </h3>
              <p className="text-xs text-slate-500">
                OTA vs Direct revenue (₹)
              </p>
            </div>
            <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
              Last 7 Days
            </span>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={REVENUE_TREND_DATA} barGap={4}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e2e8f0"
                />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(val) => `₹${Math.round(val / 1000)}k`}
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                  width={44}
                />
                <Tooltip
                  formatter={(value) => formatINR(value)}
                  contentStyle={{
                    borderRadius: '0.75rem',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
                    fontSize: '12px',
                  }}
                />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }}
                />
                <Bar
                  dataKey="otaRev"
                  name="OTA Channels"
                  fill="#4f46e5"
                  radius={[5, 5, 0, 0]}
                />
                <Bar
                  dataKey="directRev"
                  name="Direct / Walk-in"
                  fill="#059669"
                  radius={[5, 5, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Occupancy Trend Area Chart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                7-Day Occupancy Velocity
              </h3>
              <p className="text-xs text-slate-500">
                Nightly occupancy rate (%)
              </p>
            </div>
            <span className="rounded-lg bg-sky-50 px-2.5 py-1 text-[11px] font-semibold text-sky-700">
              16 Rooms
            </span>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={REVENUE_TREND_DATA}>
                <defs>
                  <linearGradient id="occGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0284c7" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#0284c7" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e2e8f0"
                />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tickFormatter={(val) => `${val}%`}
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                  width={42}
                />
                <Tooltip
                  formatter={(value) => `${value}%`}
                  contentStyle={{
                    borderRadius: '0.75rem',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="occupancy"
                  name="Occupancy %"
                  stroke="#0284c7"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#occGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Row: Channel Settlement Ledger & Room Category Performance */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Channel Settlement Ledger */}
        <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs lg:col-span-7">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Channel Net Settlement
              </h3>
              <p className="text-xs text-slate-500">
                Gross revenue vs OTA commission
              </p>
            </div>
            <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
              Net: {formatINR(analytics.totalNetPayout)}
            </span>
          </div>

          <div className="flex-1 overflow-x-auto">
            <table className="w-full divide-y divide-slate-100 text-sm">
              <thead className="bg-slate-50/70">
                <tr>
                  <th className="px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Channel
                  </th>
                  <th className="px-3 py-2.5 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Nights
                  </th>
                  <th className="px-3 py-2.5 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Gross
                  </th>
                  <th className="px-3 py-2.5 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Fee
                  </th>
                  <th className="px-4 py-2.5 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Net Payout
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {analytics.channelStats.map((ch) => (
                  <tr key={ch.id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3">
                      <ChannelBadge channelKey={ch.id} />
                    </td>
                    <td className="px-3 py-3 text-right text-xs font-medium text-slate-600">
                      {ch.nightsSold}
                    </td>
                    <td className="px-3 py-3 text-right text-xs font-semibold text-slate-800">
                      {formatINR(ch.gross)}
                    </td>
                    <td className="px-3 py-3 text-right text-xs font-medium text-rose-600">
                      {ch.commission > 0 ? `-${formatINR(ch.commission)}` : '₹0'}
                    </td>
                    <td className="px-4 py-3 text-right text-xs font-bold text-emerald-700">
                      {formatINR(ch.net)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-t border-slate-200 bg-slate-50/80">
                <tr>
                  <td className="px-4 py-3 text-xs font-bold text-slate-900">
                    Total
                  </td>
                  <td className="px-3 py-3 text-right text-xs font-bold text-slate-900">
                    {analytics.totalNights}
                  </td>
                  <td className="px-3 py-3 text-right text-xs font-bold text-slate-900">
                    {formatINR(analytics.totalRevenue)}
                  </td>
                  <td className="px-3 py-3 text-right text-xs font-bold text-rose-600">
                    -{formatINR(analytics.totalCommission)}
                  </td>
                  <td className="px-4 py-3 text-right text-xs font-bold text-emerald-700">
                    {formatINR(analytics.totalNetPayout)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {/* Room Category Performance */}
        <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs lg:col-span-5">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Room Category Performance
              </h3>
              <p className="text-xs text-slate-500">
                Occupancy &amp; revenue by tier
              </p>
            </div>
            <BedDouble className="h-4.5 w-4.5 text-indigo-500" />
          </div>

          <div className="flex flex-1 flex-col justify-center gap-4 p-5">
            {analytics.categoryStats.map((item) => (
              <div
                key={item.category}
                className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">
                        {item.category}
                      </span>
                      <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200">
                        {item.bookings} bookings
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {item.rateRange}
                    </p>
                  </div>

                  <div className="text-right">
                    <span className="text-base font-bold text-slate-900">
                      {formatINR(item.revenue)}
                    </span>
                    <p className="text-[11px] font-medium text-indigo-600">
                      {item.revenueShare}% rev share
                    </p>
                  </div>
                </div>

                <div className="mt-3.5">
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-600">
                      Live Occupancy ({item.occupied} / {item.inventory} rooms)
                    </span>
                    <span className="font-bold text-slate-900">
                      {item.occupancyPct}%
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200/80">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        item.category === 'Premium Deluxe'
                          ? 'bg-indigo-600'
                          : 'bg-sky-600'
                      }`}
                      style={{ width: `${item.occupancyPct}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
