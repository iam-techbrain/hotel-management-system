import React from 'react';
import { CHANNELS } from '../data/mockHotelData';

export function ChannelBadge({ channelKey, sourceLabel, compact = false }) {
  const channel = CHANNELS[channelKey] || CHANNELS.DIRECT;
  const label = compact ? channel.shortLabel : sourceLabel || channel.name;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${channel.badgeClass}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${channel.dotClass}`} />
      {label}
    </span>
  );
}

const BOOKING_STATUS_STYLES = {
  Confirmed: 'bg-amber-50 text-amber-700 border-amber-200',
  'Checked-In': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Checked-Out': 'bg-slate-100 text-slate-600 border-slate-200',
  Cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
};

export function BookingStatusBadge({ status }) {
  const style = BOOKING_STATUS_STYLES[status] || BOOKING_STATUS_STYLES.Confirmed;
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap ${style}`}
    >
      {status}
    </span>
  );
}

export function PaymentStatusBadge({ status }) {
  const isPaid = status === 'Paid';
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium whitespace-nowrap ${
        isPaid
          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/80'
          : 'bg-amber-50 text-amber-700 border border-amber-200/80'
      }`}
    >
      {status}
    </span>
  );
}
