import React, { useState, useMemo } from 'react';
import {
  Filter,
  Sparkles,
  User,
  Calendar,
  BedDouble,
  Wrench,
  CheckCircle2,
  Clock,
  PartyPopper,
  Users,
  Plus,
  Maximize2,
  Wind,
  Tv,
  Lock,
} from 'lucide-react';
import {
  BANQUET_HALL,
  TODAY_ISO,
  formatINR,
  formatShortDate,
} from '../data/mockHotelData';
import { ChannelBadge, PaymentStatusBadge } from './ChannelBadge';

const FLOOR_FILTERS = [
  { id: 'All', label: 'All' },
  { id: '1st Floor', label: '1st Floor (Hall)' },
  { id: '2nd Floor', label: '2nd Floor' },
  { id: '3rd Floor', label: '3rd Floor' },
  { id: '4th Floor', label: '4th Floor' },
  { id: '5th Floor', label: '5th Floor' },
];

const TYPE_FILTERS = ['All', 'Deluxe', 'Premium Deluxe'];
const STATUS_FILTERS = [
  'All',
  'Available',
  'Occupied',
  'Reserved',
  'Cleaning/Maintenance',
];

const STATUS_CARD_STYLES = {
  Available: {
    card: 'border-emerald-300 bg-white hover:border-emerald-500 hover:shadow-md',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    accentBar: 'bg-emerald-500',
  },
  Occupied: {
    card: 'border-rose-200 bg-rose-50/25 hover:border-rose-400 hover:shadow-md',
    badge: 'bg-rose-50 text-rose-700 border-rose-200',
    accentBar: 'bg-rose-500',
  },
  Reserved: {
    card: 'border-amber-200 bg-amber-50/25 hover:border-amber-400 hover:shadow-md',
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
    accentBar: 'bg-amber-500',
  },
  'Cleaning/Maintenance': {
    card: 'border-slate-300 bg-slate-50/80 hover:border-slate-400 hover:shadow-md',
    badge: 'bg-slate-200/80 text-slate-700 border-slate-300',
    accentBar: 'bg-slate-400',
  },
};

export default function RoomGrid({
  rooms,
  bookings,
  hallBookings,
  onSelectRoom,
  onOpenHallBooking,
}) {
  const [floorFilter, setFloorFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const bookingByRoom = useMemo(() => {
    const map = {};
    bookings.forEach((b) => {
      if (b.status === 'Checked-In' || b.status === 'Confirmed') {
        if (!map[b.roomNumber] || b.status === 'Checked-In') {
          map[b.roomNumber] = b;
        }
      }
    });
    return map;
  }, [bookings]);

  const statusCounts = useMemo(() => {
    return {
      All: rooms.length,
      Available: rooms.filter((r) => r.status === 'Available').length,
      Occupied: rooms.filter((r) => r.status === 'Occupied').length,
      Reserved: rooms.filter((r) => r.status === 'Reserved').length,
      'Cleaning/Maintenance': rooms.filter(
        (r) => r.status === 'Cleaning/Maintenance'
      ).length,
    };
  }, [rooms]);

  const showHall = floorFilter === 'All' || floorFilter === '1st Floor';
  const showRooms = floorFilter !== '1st Floor';

  const filteredRooms = useMemo(() => {
    if (!showRooms) return [];
    return rooms.filter((room) => {
      const matchFloor = floorFilter === 'All' || room.floor === floorFilter;
      const matchType = typeFilter === 'All' || room.type === typeFilter;
      const matchStatus =
        statusFilter === 'All' || room.status === statusFilter;
      return matchFloor && matchType && matchStatus;
    });
  }, [rooms, floorFilter, typeFilter, statusFilter, showRooms]);

  const todaysHallEvent = useMemo(
    () => hallBookings.find((ev) => ev.eventDate === TODAY_ISO) || null,
    [hallBookings]
  );

  const displayedHallEvents = useMemo(() => {
    const sorted = [...hallBookings].sort((a, b) =>
      a.eventDate.localeCompare(b.eventDate)
    );
    return floorFilter === '1st Floor' ? sorted : sorted.slice(0, 3);
  }, [hallBookings, floorFilter]);

  return (
    <div className="space-y-6">
      {/* Header & Status Summary Pills */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Rooms List
          </h2>
          <p className="text-xs text-slate-500">
            Room inventory &amp; 1st floor banquet hall
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Available ({statusCounts.Available})
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">
            <span className="h-2 w-2 rounded-full bg-rose-500" />
            Occupied ({statusCounts.Occupied})
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            Reserved ({statusCounts.Reserved})
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
            <span className="h-2 w-2 rounded-full bg-slate-500" />
            Cleaning ({statusCounts['Cleaning/Maintenance']})
          </span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
            <Filter className="h-4 w-4 text-slate-400" />
            <span>Filters:</span>
          </div>

          {/* Floor Filter */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-medium text-slate-500">
              Floor:
            </span>
            {FLOOR_FILTERS.map((floor) => (
              <button
                key={floor.id}
                type="button"
                onClick={() => setFloorFilter(floor.id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                  floorFilter === floor.id
                    ? floor.id === '1st Floor'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {floor.label}
              </button>
            ))}
          </div>

          {showRooms && (
            <>
              <div className="hidden h-5 w-px bg-slate-200 sm:block" />

              {/* Room Type Filter */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-xs font-medium text-slate-500">
                  Type:
                </span>
                {TYPE_FILTERS.map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setTypeFilter(type)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                      typeFilter === type
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>

              <div className="hidden h-5 w-px bg-slate-200 sm:block" />

              {/* Status Filter Select */}
              <div className="flex items-center gap-2">
                <label
                  htmlFor="room-status-select"
                  className="text-xs font-medium text-slate-500"
                >
                  Status:
                </label>
                <select
                  id="room-status-select"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:border-indigo-500 focus:outline-none"
                >
                  {STATUS_FILTERS.map((st) => (
                    <option key={st} value={st}>
                      {st} ({statusCounts[st]})
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}
        </div>
      </div>

      {/* 1st Floor — Celebration Hall */}
      {showHall && (
        <section className="overflow-hidden rounded-2xl border border-indigo-200 bg-white shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-indigo-100 bg-indigo-50/40 px-5 py-3.5">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
                <PartyPopper className="h-4.5 w-4.5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-bold text-slate-900">
                    1st Floor — Celebration Hall
                  </h3>
                  {todaysHallEvent ? (
                    <span className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700">
                      Booked Today
                    </span>
                  ) : (
                    <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                      Available Today
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-slate-500">
                  Marriage &amp; Birthday • Max {BANQUET_HALL.capacity} Guests
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenHallBooking}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              Book Hall
            </button>
          </div>

          {floorFilter === '1st Floor' && (
            <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-100 bg-slate-50/60 px-5 py-2.5">
              {BANQUET_HALL.amenities.map((amenity) => (
                <span
                  key={amenity}
                  className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600"
                >
                  {amenity}
                </span>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 p-4 md:grid-cols-3">
            {displayedHallEvents.map((ev) => (
              <div
                key={ev.id}
                className={`flex flex-col justify-between rounded-xl border p-3.5 ${
                  ev.eventDate === TODAY_ISO
                    ? 'border-indigo-200 bg-indigo-50/25'
                    : 'border-slate-200 bg-slate-50/40'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-indigo-700 ring-1 ring-indigo-200">
                      {ev.eventType}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500">
                      {ev.eventDate === TODAY_ISO
                        ? 'Today'
                        : formatShortDate(ev.eventDate)}
                    </span>
                  </div>
                  <p className="mt-2 truncate text-sm font-bold text-slate-900">
                    {ev.eventName}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 truncate text-xs text-slate-500">
                    <Users className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span>{ev.expectedGuests} Guests</span>
                    <span>•</span>
                    <span className="truncate">{ev.timeSlot.split('(')[0].trim()}</span>
                  </p>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-slate-200/70 pt-2.5 text-xs">
                  <span className="font-bold text-slate-900">
                    {formatINR(ev.amount)}
                  </span>
                  <PaymentStatusBadge status={ev.paymentStatus} />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Guest Rooms Grid (2nd - 5th Floors) */}
      {showRooms && (
        <>
          {filteredRooms.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
              <BedDouble className="mx-auto h-9 w-9 text-slate-300" />
              <p className="mt-2 text-sm font-semibold text-slate-700">
                No rooms match the selected filters
              </p>
              <button
                type="button"
                onClick={() => {
                  setFloorFilter('All');
                  setTypeFilter('All');
                  setStatusFilter('All');
                }}
                className="mt-3 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredRooms.map((room) => {
                const styles =
                  STATUS_CARD_STYLES[room.status] || STATUS_CARD_STYLES.Available;
                const activeBooking = bookingByRoom[room.number];

                return (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => onSelectRoom(room)}
                    className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border-2 p-4 text-left transition-all ${styles.card}`}
                  >
                    <div
                      className={`absolute inset-x-0 top-0 h-1 ${styles.accentBar}`}
                    />

                    {/* Section 1: Uniform Header (Room No + Floor + Status, then Category Row) */}
                    <div className="pt-1">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-baseline gap-2">
                          <span className="text-xl font-bold tracking-tight text-slate-900">
                            {room.number}
                          </span>
                          <span className="text-[11px] font-medium text-slate-400">
                            {room.floor}
                          </span>
                        </div>

                        <span
                          className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${styles.badge}`}
                        >
                          {room.status === 'Cleaning/Maintenance'
                            ? 'Cleaning'
                            : room.status}
                        </span>
                      </div>

                      <div className="mt-2 flex h-6 items-center gap-1.5 overflow-hidden">
                        <span
                          className={`inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${
                            room.type === 'Premium Deluxe'
                              ? 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {room.type}
                        </span>
                        {room.type === 'Premium Deluxe' && (
                          <span className="inline-flex items-center gap-1 truncate rounded-md bg-sky-50 px-1.5 py-0.5 text-[10px] font-semibold text-sky-700 ring-1 ring-sky-200/80">
                            <Maximize2 className="h-2.5 w-2.5 shrink-0" />
                            <span className="truncate">Window • Extra Space</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Section 2: Uniform Middle Content (Fixed Height h-[64px]) */}
                    <div className="mt-3 flex h-[64px] flex-col justify-center">
                      {room.status === 'Occupied' && activeBooking && (
                        <div className="flex h-full flex-col justify-between rounded-xl border border-rose-100 bg-white/80 px-3 py-2">
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                            <User className="h-3.5 w-3.5 shrink-0 text-rose-500" />
                            <span className="truncate">
                              {activeBooking.guestName}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                              <Calendar className="h-3 w-3 shrink-0" />
                              Out: {formatShortDate(activeBooking.checkOut)}
                            </span>
                            <ChannelBadge
                              channelKey={activeBooking.channel}
                              sourceLabel={activeBooking.sourceLabel}
                              compact
                            />
                          </div>
                        </div>
                      )}

                      {room.status === 'Reserved' && activeBooking && (
                        <div className="flex h-full flex-col justify-between rounded-xl border border-amber-200/70 bg-white/80 px-3 py-2">
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                            <Clock className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                            <span className="truncate">
                              {activeBooking.guestName}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-medium text-amber-700">
                              Arriving Today
                            </span>
                            <ChannelBadge
                              channelKey={activeBooking.channel}
                              sourceLabel={activeBooking.sourceLabel}
                              compact
                            />
                          </div>
                        </div>
                      )}

                      {room.status === 'Available' && (
                        <div className="flex h-full items-center gap-2 rounded-xl bg-emerald-50/80 px-3 py-2 text-xs text-emerald-800">
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                          <span className="line-clamp-2 text-[11px] font-medium leading-snug">
                            {room.housekeepingNote || 'Inspected & ready for walk-in'}
                          </span>
                        </div>
                      )}

                      {room.status === 'Cleaning/Maintenance' && (
                        <div className="flex h-full items-center gap-2 rounded-xl bg-slate-200/70 px-3 py-2 text-xs text-slate-700">
                          <Wrench className="h-4 w-4 shrink-0 text-slate-500" />
                          <span className="line-clamp-2 text-[11px] font-medium leading-snug">
                            {room.housekeepingNote || 'Housekeeping in progress'}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Section 3: Uniform Facilities Strip (Exact 2 Rows Across All Cards) */}
                    <div className="mt-3 flex h-[48px] flex-wrap content-start gap-1.5 border-t border-slate-100 pt-2.5 text-[10px] font-medium text-slate-600">
                      <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5">
                        <Wind className="h-2.5 w-2.5 text-sky-600" />
                        AC
                      </span>
                      <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5">
                        <Tv className="h-2.5 w-2.5 text-indigo-600" />
                        TV
                      </span>
                      <span className="inline-flex items-center rounded bg-slate-100 px-1.5 py-0.5">
                        Fridge
                      </span>
                      <span className="inline-flex items-center rounded bg-slate-100 px-1.5 py-0.5">
                        Kettle
                      </span>
                      <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5">
                        <Lock className="h-2.5 w-2.5 text-slate-600" />
                        Locker
                      </span>
                      <span className="inline-flex items-center rounded bg-slate-100 px-1.5 py-0.5">
                        Wardrobe
                      </span>
                    </div>

                    {/* Section 4: Aligned Price & Details Footer */}
                    <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-2.5">
                      <div>
                        <span className="text-sm font-bold text-slate-900">
                          {formatINR(room.pricePerNight)}
                        </span>
                        <span className="text-[11px] text-slate-400"> / night</span>
                      </div>
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 opacity-85 group-hover:opacity-100">
                        <Sparkles className="h-3 w-3" />
                        Details
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
