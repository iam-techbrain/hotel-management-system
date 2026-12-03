import React from 'react';
import {
  X,
  BedDouble,
  User,
  Phone,
  Mail,
  Calendar,
  CreditCard,
  CheckCircle2,
  LogIn,
  LogOut,
  Plus,
  Wrench,
  Sparkles,
  Receipt,
} from 'lucide-react';
import {
  ROOM_TYPES,
  formatINR,
  formatShortDate,
} from '../data/mockHotelData';
import {
  ChannelBadge,
  BookingStatusBadge,
  PaymentStatusBadge,
} from './ChannelBadge';

export default function RoomDetailDrawer({
  room,
  booking,
  onClose,
  onMarkAvailable,
  onMarkCleaning,
  onCheckIn,
  onCheckOut,
  onBookRoom,
  onTogglePaymentStatus,
  onGenerateBill,
}) {
  if (!room) return null;

  const typeMeta = ROOM_TYPES[room.type] || ROOM_TYPES.Deluxe;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Slide-over Panel */}
      <div className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 font-bold text-indigo-700">
              {room.number}
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Room {room.number} — {room.type}
              </h3>
              <p className="text-xs text-slate-500">
                {room.floor} • {typeMeta.sizeSqFt} sq.ft • Max {typeMeta.maxGuests}{' '}
                Guests
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close room drawer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {/* Status & Rate Card */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Current Status
              </p>
              <p className="mt-1 text-sm font-bold text-slate-900">
                {room.status}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Nightly Tariff
              </p>
              <p className="mt-1 text-sm font-bold text-slate-900">
                {formatINR(room.pricePerNight)}
                <span className="text-xs font-normal text-slate-500"> / night</span>
              </p>
            </div>
          </div>

          {/* Guest & Booking Information */}
          {booking ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <span className="text-xs font-semibold text-slate-400">
                    Booking ID
                  </span>
                  <p className="text-sm font-bold text-slate-900">
                    #{booking.id}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <ChannelBadge
                    channelKey={booking.channel}
                    sourceLabel={booking.sourceLabel}
                  />
                  <BookingStatusBadge status={booking.status} />
                </div>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-2.5">
                  <User className="h-4 w-4 text-slate-400" />
                  <span className="font-semibold text-slate-900">
                    {booking.guestName}
                  </span>
                  <span className="text-xs text-slate-500">
                    ({booking.guestsCount}{' '}
                    {booking.guestsCount === 1 ? 'Guest' : 'Guests'})
                  </span>
                </div>

                <div className="flex items-center gap-2.5 text-xs text-slate-600">
                  <Phone className="h-4 w-4 text-slate-400" />
                  <span>{booking.phone}</span>
                </div>

                {booking.email && (
                  <div className="flex items-center gap-2.5 text-xs text-slate-600">
                    <Mail className="h-4 w-4 text-slate-400" />
                    <span>{booking.email}</span>
                  </div>
                )}

                <div className="flex items-center gap-2.5 text-xs text-slate-600">
                  <Calendar className="h-4 w-4 text-slate-400" />
                  <span>
                    {formatShortDate(booking.checkIn)} →{' '}
                    {formatShortDate(booking.checkOut)} ({booking.nights}{' '}
                    {booking.nights === 1 ? 'night' : 'nights'})
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between rounded-xl bg-slate-50 p-3">
                  <div className="flex items-center gap-2">
                    <CreditCard className="h-4 w-4 text-slate-500" />
                    <div>
                      <p className="text-[11px] font-medium text-slate-500">
                        Total Folio Amount
                      </p>
                      <p className="text-sm font-bold text-slate-900">
                        {formatINR(booking.amount)}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <PaymentStatusBadge status={booking.paymentStatus} />
                    {booking.paymentStatus === 'Pay at Hotel' && (
                      <button
                        type="button"
                        onClick={() => onTogglePaymentStatus(booking.id)}
                        className="text-[11px] font-semibold text-indigo-600 hover:underline"
                      >
                        Mark as Paid
                      </button>
                    )}
                  </div>
                </div>

                {booking.notes && (
                  <p className="rounded-lg bg-amber-50/70 px-3 py-2 text-xs text-amber-900">
                    <strong className="font-semibold">Front Desk Note:</strong>{' '}
                    {booking.notes}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 p-5 text-center">
              <BedDouble className="mx-auto h-7 w-7 text-slate-400" />
              <p className="mt-2 text-sm font-semibold text-slate-800">
                No Active Guest Assigned
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                {room.housekeepingNote || 'Room is ready for immediate allocation.'}
              </p>
            </div>
          )}

          {/* Room Amenities & Facilities */}
          <div>
            <div className="mb-2.5 flex items-center justify-between">
              <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
                Room Facilities &amp; Amenities
              </h4>
              <span className="text-[11px] font-semibold text-indigo-600">
                {typeMeta.spaceLabel}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {typeMeta.amenities.map((amenity) => (
                <span
                  key={amenity}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
                    amenity.includes('Window') || amenity.includes('Spacious')
                      ? 'border-indigo-200 bg-indigo-50 text-indigo-700 font-semibold'
                      : 'border-slate-200 bg-slate-50 text-slate-700'
                  }`}
                >
                  {amenity}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Housekeeping Log
            </p>
            <p className="mt-1 text-xs text-slate-700">
              {room.housekeepingNote}
            </p>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="border-t border-slate-200 bg-slate-50 px-6 py-4">
          <div className="flex flex-col gap-2.5">
            {room.status === 'Available' && (
              <>
                <button
                  type="button"
                  onClick={() => onBookRoom(room.number)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
                >
                  <Plus className="h-4 w-4" />
                  Book This Room
                </button>
                <button
                  type="button"
                  onClick={() => onMarkCleaning(room.number)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  <Wrench className="h-3.5 w-3.5" />
                  Send to Housekeeping / Maintenance
                </button>
              </>
            )}

            {room.status === 'Reserved' && booking && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onCheckIn(booking.id);
                    onClose();
                  }}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
                >
                  <LogIn className="h-4 w-4" />
                  Check In Guest Now
                </button>
                <button
                  type="button"
                  onClick={() => onGenerateBill(booking.id)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-white px-4 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-50"
                >
                  <Receipt className="h-3.5 w-3.5" />
                  Generate Bill / Invoice
                </button>
              </>
            )}

            {room.status === 'Occupied' && booking && (
              <>
                <button
                  type="button"
                  onClick={() => onGenerateBill(booking.id)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
                >
                  <Receipt className="h-4 w-4" />
                  Generate Room Bill
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onCheckOut(booking.id);
                    onClose();
                  }}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-600 hover:text-white"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Check Out Guest &amp; Mark for Cleaning
                </button>
              </>
            )}

            {room.status === 'Cleaning/Maintenance' && (
              <button
                type="button"
                onClick={() => {
                  onMarkAvailable(room.number);
                  onClose();
                }}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
              >
                <CheckCircle2 className="h-4 w-4" />
                Mark as Available
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
