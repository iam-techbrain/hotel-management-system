import React, { useState, useMemo } from 'react';
import {
  Search,
  ArrowUpDown,
  LogIn,
  LogOut,
  XCircle,
  Phone,
  BookOpenCheck,
  Receipt,
  Calendar,
} from 'lucide-react';
import {
  CHANNELS,
  formatINR,
  formatShortDate,
} from '../data/mockHotelData';
import {
  ChannelBadge,
  BookingStatusBadge,
  PaymentStatusBadge,
} from './ChannelBadge';

const CHANNEL_FILTER_OPTIONS = [
  { value: 'ALL', label: 'All Channels' },
  { value: 'MMT', label: 'MakeMyTrip' },
  { value: 'AGODA', label: 'Agoda' },
  { value: 'GOIBIBO', label: 'Goibibo' },
  { value: 'BOOKING', label: 'Booking.com' },
  { value: 'DIRECT', label: 'Walk-in / Direct' },
];

const STATUS_FILTER_OPTIONS = [
  'All Statuses',
  'Confirmed',
  'Checked-In',
  'Checked-Out',
  'Cancelled',
];

export default function BookingsTable({
  bookings,
  onCheckIn,
  onCheckOut,
  onCancelBooking,
  onSelectRoomByNumber,
  onGenerateBill,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [channelFilter, setChannelFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  const [sortConfig, setSortConfig] = useState({
    key: 'checkIn',
    direction: 'desc',
  });

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
    }));
  };

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = bookings.filter((b) => {
      const matchesQuery =
        !q ||
        b.guestName.toLowerCase().includes(q) ||
        b.id.toLowerCase().includes(q) ||
        b.roomNumber.toLowerCase().includes(q) ||
        b.phone.toLowerCase().includes(q);

      const matchesChannel =
        channelFilter === 'ALL' || b.channel === channelFilter;

      const matchesStatus =
        statusFilter === 'All Statuses' || b.status === statusFilter;

      return matchesQuery && matchesChannel && matchesStatus;
    });

    return [...filtered].sort((a, b) => {
      const { key, direction } = sortConfig;
      let valA = a[key];
      let valB = b[key];

      if (key === 'amount' || key === 'nights') {
        valA = Number(valA);
        valB = Number(valB);
      } else {
        valA = String(valA).toLowerCase();
        valB = String(valB).toLowerCase();
      }

      if (valA < valB) return direction === 'asc' ? -1 : 1;
      if (valA > valB) return direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [bookings, searchQuery, channelFilter, statusFilter, sortConfig]);

  const totalFilteredRevenue = useMemo(
    () =>
      filteredAndSorted
        .filter((b) => b.status !== 'Cancelled')
        .reduce((sum, b) => sum + b.amount, 0),
    [filteredAndSorted]
  );

  const SortHeader = ({ label, sortKey }) => (
    <th
      scope="col"
      className="cursor-pointer select-none whitespace-nowrap px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500 transition-colors hover:text-slate-800"
      onClick={() => handleSort(sortKey)}
    >
      <div className="inline-flex items-center gap-1">
        <span>{label}</span>
        <ArrowUpDown
          className={`h-3 w-3 shrink-0 ${sortConfig.key === sortKey ? 'text-indigo-600' : 'text-slate-400'
            }`}
        />
      </div>
    </th>
  );

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Bookings List
          </h2>
          <p className="text-xs text-slate-500">
            Reservations across all channels
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs">
          <span className="text-slate-500">
            <strong className="text-slate-900">{filteredAndSorted.length}</strong>{' '}
            bookings
          </span>
          <span className="text-slate-300">|</span>
          <span className="text-slate-500">
            Total:{' '}
            <strong className="font-bold text-slate-900">
              {formatINR(totalFilteredRevenue)}
            </strong>
          </span>
        </div>
      </div>

      {/* Search & Filters Toolbar */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search guest, booking ID, or room..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={channelFilter}
            onChange={(e) => setChannelFilter(e.target.value)}
            aria-label="Filter by Channel"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 focus:border-indigo-500 focus:bg-white focus:outline-none"
          >
            {CHANNEL_FILTER_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by Booking Status"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 focus:border-indigo-500 focus:bg-white focus:outline-none"
          >
            {STATUS_FILTER_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Data Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full divide-y divide-slate-200">
            <thead className="bg-slate-50/80">
              <tr>
                <SortHeader label="Guest & ID" sortKey="guestName" />
                <SortHeader label="Channel" sortKey="channel" />
                <SortHeader label="Room & Stay" sortKey="roomNumber" />
                <SortHeader label="Amount & Status" sortKey="amount" />
                <th
                  scope="col"
                  className="whitespace-nowrap px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-500"
                >
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filteredAndSorted.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <BookOpenCheck className="mx-auto h-8 w-8 text-slate-300" />
                    <p className="mt-2 text-sm font-semibold text-slate-700">
                      No matching reservations found
                    </p>
                    <p className="text-xs text-slate-500">
                      Try clearing your search query or switching channel filters.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredAndSorted.map((booking) => (
                  <tr
                    key={booking.id}
                    className="transition-colors hover:bg-slate-50/90"
                  >
                    <td className="px-4 py-3.5 align-middle">
                      <span className="inline-block rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wide text-slate-600">
                        #{booking.id}
                      </span>
                      <div className="mt-1 max-w-[190px] truncate text-sm font-bold text-slate-900">
                        {booking.guestName}
                      </div>
                      <div className="mt-0.5 flex items-center gap-1 whitespace-nowrap text-xs text-slate-500">
                        <Phone className="h-3 w-3 shrink-0 text-slate-400" />
                        <span>{booking.phone}</span>
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 align-middle">
                      <ChannelBadge
                        channelKey={booking.channel}
                        sourceLabel={
                          booking.sourceLabel || CHANNELS[booking.channel]?.name
                        }
                        compact
                      />
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 align-middle">
                      <button
                        type="button"
                        onClick={() => onSelectRoomByNumber(booking.roomNumber)}
                        className="group text-left"
                      >
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-bold text-indigo-600 group-hover:underline">
                            Room {booking.roomNumber}
                          </span>
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                            {booking.roomType === 'Premium Deluxe'
                              ? 'Prem. Deluxe'
                              : booking.roomType}
                          </span>
                        </div>
                        <div className="mt-1 flex items-center gap-1 text-xs font-medium text-slate-600">
                          <Calendar className="h-3 w-3 shrink-0 text-slate-400" />
                          <span>
                            {formatShortDate(booking.checkIn)} –{' '}
                            {formatShortDate(booking.checkOut)}
                          </span>
                          <span className="text-slate-400">•</span>
                          <span className="text-slate-500">
                            {booking.nights}{' '}
                            {booking.nights === 1 ? 'Night' : 'Nights'}
                          </span>
                        </div>
                        <div className="mt-1.5">
                          <PaymentStatusBadge status={booking.paymentStatus} />
                        </div>
                      </button>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 align-middle">
                      <div className="text-sm font-bold text-slate-900">
                        {formatINR(booking.amount)}
                      </div>
                      <div className="mt-1.5">
                        <BookingStatusBadge status={booking.status} />
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 text-right align-middle">
                      <div className="inline-flex flex-col items-end gap-1.5">
                        {booking.status === 'Confirmed' && (
                          <button
                            type="button"
                            onClick={() => onCheckIn(booking.id)}
                            className="inline-flex w-24 items-center justify-center gap-1 whitespace-nowrap rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white shadow-xs transition-colors hover:bg-emerald-700"
                          >
                            <LogIn className="h-3 w-3 shrink-0" />
                            Check In
                          </button>
                        )}

                        {booking.status === 'Checked-In' && (
                          <button
                            type="button"
                            onClick={() => onCheckOut(booking.id)}
                            className="inline-flex w-24 items-center justify-center gap-1 whitespace-nowrap rounded-lg border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] font-semibold text-rose-700 transition-colors hover:bg-rose-600 hover:text-white"
                          >
                            <LogOut className="h-3 w-3 shrink-0" />
                            Check Out
                          </button>
                        )}

                        {booking.status !== 'Cancelled' ? (
                          <button
                            type="button"
                            onClick={() => onGenerateBill(booking.id)}
                            className="inline-flex w-24 items-center justify-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50/70 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 transition-colors hover:bg-indigo-600 hover:text-white"
                            title="Generate Room Bill"
                          >
                            <Receipt className="h-3 w-3 shrink-0" />
                            Bill
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}

                        {booking.status === 'Confirmed' && (
                          <button
                            type="button"
                            onClick={() => onCancelBooking(booking.id)}
                            className="inline-flex w-24 items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-500 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                            title="Cancel Booking"
                          >
                            <XCircle className="h-3 w-3 shrink-0" />
                            Cancel
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
