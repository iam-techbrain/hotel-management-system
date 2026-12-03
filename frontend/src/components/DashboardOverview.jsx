import React, { useMemo } from 'react';
import {
  CalendarCheck,
  BedDouble,
  DoorOpen,
  IndianRupee,
  TrendingUp,
  LogIn,
  LogOut,
  CheckCircle2,
  Clock,
  ArrowUpRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from 'recharts';
import {
  CHANNELS,
  TODAY_ISO,
  formatINR,
  formatShortDate,
} from '../data/mockHotelData';
import { ChannelBadge, PaymentStatusBadge } from './ChannelBadge';

const CHANNEL_ORDER = ['MMT', 'AGODA', 'GOIBIBO', 'BOOKING', 'DIRECT'];

function filterBookingsByPeriod(bookings, dateFilter) {
  const activeOnly = bookings.filter((b) => b.status !== 'Cancelled');
  if (dateFilter === 'today') {
    return activeOnly.filter(
      (b) =>
        b.checkIn === TODAY_ISO ||
        b.checkOut === TODAY_ISO ||
        (b.checkIn <= TODAY_ISO && b.checkOut > TODAY_ISO && b.status === 'Checked-In')
    );
  }
  if (dateFilter === '7days') {
    return activeOnly.filter((b) => b.checkIn >= '2026-11-28');
  }
  return activeOnly;
}

export default function DashboardOverview({
  rooms,
  bookings,
  dateFilter,
  onCheckIn,
  onCheckOut,
  onNavigateTab,
  onSelectRoomByNumber,
}) {
  const periodBookings = useMemo(
    () => filterBookingsByPeriod(bookings, dateFilter),
    [bookings, dateFilter]
  );

  const kpis = useMemo(() => {
    const totalRooms = rooms.length;
    const occupiedRooms = rooms.filter((r) => r.status === 'Occupied').length;
    const reservedRooms = rooms.filter((r) => r.status === 'Reserved').length;
    const availableRoomsList = rooms.filter((r) => r.status === 'Available');

    const availableBreakdown = {
      Deluxe: availableRoomsList.filter((r) => r.type === 'Deluxe').length,
      PremiumDeluxe: availableRoomsList.filter(
        (r) => r.type === 'Premium Deluxe'
      ).length,
    };

    const occupancyPct =
      totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0;

    const totalRevenue = periodBookings.reduce((sum, b) => sum + b.amount, 0);
    const directRevenue = periodBookings
      .filter((b) => b.channel === 'DIRECT')
      .reduce((sum, b) => sum + b.amount, 0);
    const otaRevenue = totalRevenue - directRevenue;

    const periodTrend =
      dateFilter === 'today' ? '+12.4%' : dateFilter === '7days' ? '+18.6%' : '+22.1%';

    return {
      totalBookingsCount: periodBookings.length,
      periodTrend,
      totalRooms,
      occupiedRooms,
      reservedRooms,
      occupancyPct,
      availableCount: availableRoomsList.length,
      availableBreakdown,
      totalRevenue,
      directRevenue,
      otaRevenue,
    };
  }, [rooms, periodBookings, dateFilter]);

  const channelBreakdown = useMemo(() => {
    const totalRev = periodBookings.reduce((sum, b) => sum + b.amount, 0);
    const totalCount = periodBookings.length;

    return CHANNEL_ORDER.map((key) => {
      const ch = CHANNELS[key];
      const chBookings = periodBookings.filter((b) => b.channel === key);
      const revenue = chBookings.reduce((sum, b) => sum + b.amount, 0);
      const count = chBookings.length;
      const revShare = totalRev > 0 ? Math.round((revenue / totalRev) * 100) : 0;
      const countShare = totalCount > 0 ? Math.round((count / totalCount) * 100) : 0;

      return {
        ...ch,
        count,
        revenue,
        revShare,
        countShare,
      };
    });
  }, [periodBookings]);

  const arrivalsToday = useMemo(
    () =>
      bookings.filter(
        (b) => b.checkIn === TODAY_ISO && b.status === 'Confirmed'
      ),
    [bookings]
  );

  const departuresToday = useMemo(
    () =>
      bookings.filter(
        (b) => b.checkOut === TODAY_ISO && b.status === 'Checked-In'
      ),
    [bookings]
  );

  const periodLabel =
    dateFilter === 'today'
      ? 'Today'
      : dateFilter === '7days'
      ? 'Last 7 Days'
      : 'This Month';

  return (
    <div className="space-y-6">
      {/* 1. Top KPI Summary Cards (4-Column Grid) */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Card 1: Total Bookings */}
        <div className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-shadow hover:shadow-sm">
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 whitespace-nowrap">
                Total Bookings
              </p>
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <CalendarCheck className="h-4.5 w-4.5" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline gap-2.5">
              <span className="text-3xl font-bold tracking-tight text-slate-900">
                {kpis.totalBookingsCount}
              </span>
              <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700 whitespace-nowrap">
                <TrendingUp className="h-3 w-3" />
                {kpis.periodTrend}
              </span>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500 whitespace-nowrap">
            <span>4 OTAs &amp; Direct Desk</span>
            <span className="font-semibold text-slate-700">{periodLabel}</span>
          </div>
        </div>

        {/* Card 2: Occupancy Rate */}
        <div className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-shadow hover:shadow-sm">
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 whitespace-nowrap">
                Occupancy Rate
              </p>
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                <BedDouble className="h-4.5 w-4.5" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-bold tracking-tight text-slate-900">
                {kpis.occupancyPct}%
              </span>
              <span className="text-xs font-medium text-slate-500 whitespace-nowrap">
                {kpis.occupiedRooms}/{kpis.totalRooms} occupied
              </span>
            </div>
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-indigo-600 transition-all duration-500"
                style={{ width: `${kpis.occupancyPct}%` }}
              />
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500 whitespace-nowrap">
            <span>+{kpis.reservedRooms} reserved today</span>
            <span className="font-semibold text-slate-700">16 Rooms</span>
          </div>
        </div>

        {/* Card 3: Available Rooms Now */}
        <div className="flex h-full flex-col justify-between rounded-2xl border border-emerald-200/90 bg-emerald-50/40 p-5 shadow-xs transition-shadow hover:shadow-sm">
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-800 whitespace-nowrap">
                Available Rooms
              </p>
              <button
                type="button"
                onClick={() => onNavigateTab('rooms')}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 transition-colors hover:bg-emerald-200"
                title="Open Live Room Grid"
              >
                <DoorOpen className="h-4.5 w-4.5" />
              </button>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-bold tracking-tight text-emerald-700">
                {kpis.availableCount}
              </span>
              <span className="text-xs font-semibold text-emerald-700/80 whitespace-nowrap">
                Ready for check-in
              </span>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 border-t border-emerald-200/70 pt-3 whitespace-nowrap">
            <span className="rounded-md bg-white/90 px-2 py-0.5 text-[11px] font-semibold text-slate-700 ring-1 ring-emerald-200">
              Deluxe: {kpis.availableBreakdown.Deluxe}
            </span>
            <span className="rounded-md bg-white/90 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 ring-1 ring-indigo-200">
              Prem. Deluxe: {kpis.availableBreakdown.PremiumDeluxe}
            </span>
          </div>
        </div>

        {/* Card 4: Total Revenue (INR) */}
        <div className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-shadow hover:shadow-sm">
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 whitespace-nowrap">
                Total Revenue
              </p>
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <IndianRupee className="h-4.5 w-4.5" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-bold tracking-tight text-slate-900">
                {formatINR(kpis.totalRevenue)}
              </span>
              <span className="text-xs font-medium text-slate-400 whitespace-nowrap">
                {periodLabel}
              </span>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500 whitespace-nowrap">
            <span>
              OTA:{' '}
              <strong className="font-semibold text-slate-700">
                {formatINR(kpis.otaRevenue)}
              </strong>
            </span>
            <span>
              Direct:{' '}
              <strong className="font-semibold text-emerald-700">
                {formatINR(kpis.directRevenue)}
              </strong>
            </span>
          </div>
        </div>
      </section>

      {/* 2. OTA Channel Breakdown Section */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Channel Distribution
            </h2>
            <p className="text-xs text-slate-500">
              Bookings &amp; revenue share ({periodLabel})
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('bookings')}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            View All Channel Bookings
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mb-6">
          <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
            {channelBreakdown.map((ch) =>
              ch.revShare > 0 ? (
                <div
                  key={ch.id}
                  style={{
                    width: `${ch.revShare}%`,
                    backgroundColor: ch.accentColor,
                  }}
                  title={`${ch.name}: ${ch.revShare}% (${formatINR(ch.revenue)})`}
                  className="h-full border-r border-white/60 transition-all duration-500 last:border-r-0"
                />
              ) : null
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
          <div className="space-y-3.5 lg:col-span-8">
            {channelBreakdown.map((ch) => (
              <div
                key={ch.id}
                className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5 transition-colors hover:border-slate-200 hover:bg-slate-50"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <ChannelBadge channelKey={ch.id} />
                    <span className="text-xs font-medium text-slate-500">
                      {ch.count} {ch.count === 1 ? 'booking' : 'bookings'}
                    </span>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="text-sm font-bold text-slate-900">
                      {formatINR(ch.revenue)}
                    </span>
                    <span className="w-12 text-right text-xs font-semibold text-slate-600">
                      {ch.revShare}%
                    </span>
                  </div>
                </div>

                <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${ch.barClass}`}
                    style={{
                      width: `${Math.max(ch.revShare, ch.count > 0 ? 4 : 0)}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col items-center justify-center rounded-xl border border-slate-100 bg-slate-50/40 p-4 lg:col-span-4">
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={channelBreakdown.filter((c) => c.revenue > 0)}
                    dataKey="revenue"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={78}
                    paddingAngle={3}
                  >
                    {channelBreakdown
                      .filter((c) => c.revenue > 0)
                      .map((entry) => (
                        <Cell key={entry.id} fill={entry.accentColor} />
                      ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => formatINR(value)}
                    contentStyle={{
                      borderRadius: '0.75rem',
                      border: '1px solid #e2e8f0',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <p className="text-center text-xs font-semibold text-slate-700">
              Revenue Share by Channel
            </p>
            <p className="mt-0.5 text-center text-[11px] text-slate-500">
              Hover segments for exact INR breakdown
            </p>
          </div>
        </div>
      </section>

      {/* 3. Today's Front-Desk Activity (Arrivals & Departures) */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Arrivals Today */}
        <div className="flex flex-col rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <LogIn className="h-4.5 w-4.5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Arrivals Today
                </h3>
                <p className="text-xs text-slate-500">
                  Guests awaiting check-in
                </p>
              </div>
            </div>
            <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700 ring-1 ring-amber-200">
              {arrivalsToday.length} Pending
            </span>
          </div>

          <div className="flex-1 divide-y divide-slate-100">
            {arrivalsToday.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-5 py-10 text-center">
                <CheckCircle2 className="h-8 w-8 text-emerald-500" />
                <p className="mt-2 text-sm font-semibold text-slate-800">
                  All scheduled arrivals checked in!
                </p>
                <p className="text-xs text-slate-500">
                  No pending check-ins remaining for today.
                </p>
              </div>
            ) : (
              arrivalsToday.map((booking) => (
                <div
                  key={booking.id}
                  className="flex items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-slate-50/70"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-bold text-slate-900">
                        {booking.guestName}
                      </span>
                      <ChannelBadge
                        channelKey={booking.channel}
                        sourceLabel={booking.sourceLabel}
                        compact
                      />
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <button
                        type="button"
                        onClick={() => onSelectRoomByNumber(booking.roomNumber)}
                        className="font-bold text-indigo-600 hover:underline whitespace-nowrap"
                      >
                        Room {booking.roomNumber}
                      </button>
                      <span className="text-slate-300">•</span>
                      <span className="whitespace-nowrap">
                        {booking.nights}N (out {formatShortDate(booking.checkOut)})
                      </span>
                      <PaymentStatusBadge status={booking.paymentStatus} />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onCheckIn(booking.id)}
                    className="inline-flex w-28 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-emerald-700"
                  >
                    <LogIn className="h-3.5 w-3.5 shrink-0" />
                    Check In
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Departures Today */}
        <div className="flex flex-col rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                <LogOut className="h-4.5 w-4.5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Departures Today
                </h3>
                <p className="text-xs text-slate-500">
                  Guests scheduled to check out
                </p>
              </div>
            </div>
            <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700 ring-1 ring-rose-200">
              {departuresToday.length} Due Out
            </span>
          </div>

          <div className="flex-1 divide-y divide-slate-100">
            {departuresToday.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-5 py-10 text-center">
                <Clock className="h-8 w-8 text-slate-400" />
                <p className="mt-2 text-sm font-semibold text-slate-800">
                  All departures completed!
                </p>
                <p className="text-xs text-slate-500">
                  No remaining check-outs scheduled for today.
                </p>
              </div>
            ) : (
              departuresToday.map((booking) => (
                <div
                  key={booking.id}
                  className="flex items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-slate-50/70"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-bold text-slate-900">
                        {booking.guestName}
                      </span>
                      <ChannelBadge
                        channelKey={booking.channel}
                        sourceLabel={booking.sourceLabel}
                        compact
                      />
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <button
                        type="button"
                        onClick={() => onSelectRoomByNumber(booking.roomNumber)}
                        className="font-bold text-indigo-600 hover:underline whitespace-nowrap"
                      >
                        Room {booking.roomNumber}
                      </button>
                      <span className="text-slate-300">•</span>
                      <span className="font-bold text-slate-800 whitespace-nowrap">
                        {formatINR(booking.amount)}
                      </span>
                      <PaymentStatusBadge status={booking.paymentStatus} />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onCheckOut(booking.id)}
                    className="inline-flex w-28 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-600 hover:text-white"
                  >
                    <LogOut className="h-3.5 w-3.5 shrink-0" />
                    Check Out
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
