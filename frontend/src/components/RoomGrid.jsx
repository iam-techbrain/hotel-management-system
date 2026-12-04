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
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  BANQUET_HALL,
  TODAY_ISO,
  formatINR,
  formatShortDate,
} from '@/data/mockHotelData';
import { ChannelBadge, PaymentStatusBadge } from '@/components/ChannelBadge';

const FLOOR_FILTERS = [
  { id: 'All', label: 'All' },
  { id: '1st Floor', label: '1st Floor (Hall)' },
  { id: '2nd Floor', label: '2nd Floor' },
  { id: '3rd Floor', label: '3rd Floor' },
  { id: '4th Floor', label: '4th Floor' },
  { id: '5th Floor', label: '5th Floor' },
];

const TYPE_FILTERS = ['All', 'Deluxe', 'Premium Deluxe', 'Hall'];
const STATUS_FILTERS = [
  'All',
  'Available',
  'Occupied',
  'Reserved',
  'Cleaning/Maintenance',
];

const STATUS_CARD_STYLES = {
  Available: {
    card: 'border-emerald-300/80 hover:border-emerald-500 dark:border-emerald-500/35 dark:hover:border-emerald-400',
    badge:
      'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/50 dark:text-emerald-300',
    accentBar: 'bg-emerald-500',
  },
  Occupied: {
    card: 'border-rose-200 bg-rose-50/20 hover:border-rose-400 dark:border-rose-500/30 dark:bg-rose-950/15 dark:hover:border-rose-400',
    badge:
      'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/50 dark:text-rose-300',
    accentBar: 'bg-rose-500',
  },
  Reserved: {
    card: 'border-amber-200 bg-amber-50/20 hover:border-amber-400 dark:border-amber-500/30 dark:bg-amber-950/15 dark:hover:border-amber-400',
    badge:
      'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-950/50 dark:text-amber-300',
    accentBar: 'bg-amber-500',
  },
  'Cleaning/Maintenance': {
    card: 'border-border bg-muted/40 hover:border-muted-foreground/50',
    badge: 'border-border bg-muted text-muted-foreground',
    accentBar: 'bg-muted-foreground',
  },
};

export default function RoomGrid({
  rooms,
  bookings,
  onSelectRoom,
  onOpenHallBooking,
}) {
  const [floorFilter, setFloorFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const bookingByRoom = useMemo(() => {
    const map = {};
    bookings.forEach((b) => {
      if (
        b.status === 'Checked-In' ||
        b.status === 'Confirmed' ||
        b.status === 'Booked'
      ) {
        if (
          !map[b.roomNumber] ||
          b.status === 'Checked-In' ||
          b.status === 'Booked'
        ) {
          map[b.roomNumber] = b;
        }
      }
    });
    return map;
  }, [bookings]);

  const hallBookings = useMemo(
    () =>
      bookings
        .filter(
          (b) =>
            (b.bookingKind === 'hall' || b.roomNumber === '101') &&
            b.status !== 'Cancelled'
        )
        .map((b) => ({
          ...b,
          eventDate: b.checkIn,
          expectedGuests: b.guestsCount,
          timeSlot: b.timeSlot || `${b.checkInTime} – ${b.checkOutTime}`,
        })),
    [bookings]
  );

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

  const hallRoom = useMemo(
    () => rooms.find((r) => r.number === '101' || r.type === 'Hall') || null,
    [rooms]
  );

  const showHall =
    (floorFilter === 'All' || floorFilter === '1st Floor') &&
    (typeFilter === 'All' || typeFilter === 'Hall');
  const showRooms = floorFilter !== '1st Floor' && typeFilter !== 'Hall';

  const filteredRooms = useMemo(() => {
    if (!showRooms) return [];
    return rooms.filter((room) => {
      if (room.type === 'Hall') return false;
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
    return floorFilter === '1st Floor' || typeFilter === 'Hall'
      ? sorted
      : sorted.slice(0, 4);
  }, [hallBookings, floorFilter, typeFilter]);

  return (
    <div className="space-y-6">
      {/* Header & Status Summary Pills */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold tracking-tight">Rooms List</h2>
          <p className="text-xs text-muted-foreground">
            Room inventory &amp; 1st floor banquet hall
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge
            variant="outline"
            className="gap-1.5 rounded-full border-emerald-200 bg-emerald-50 px-3 py-1 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/50 dark:text-emerald-300"
          >
            <span className="size-2 rounded-full bg-emerald-500" />
            Available ({statusCounts.Available})
          </Badge>
          <Badge
            variant="outline"
            className="gap-1.5 rounded-full border-rose-200 bg-rose-50 px-3 py-1 text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/50 dark:text-rose-300"
          >
            <span className="size-2 rounded-full bg-rose-500" />
            Occupied ({statusCounts.Occupied})
          </Badge>
          <Badge
            variant="outline"
            className="gap-1.5 rounded-full border-amber-200 bg-amber-50 px-3 py-1 text-amber-800 dark:border-amber-500/30 dark:bg-amber-950/50 dark:text-amber-300"
          >
            <span className="size-2 rounded-full bg-amber-500" />
            Reserved ({statusCounts.Reserved})
          </Badge>
          <Badge
            variant="outline"
            className="gap-1.5 rounded-full bg-muted px-3 py-1 text-muted-foreground"
          >
            <span className="size-2 rounded-full bg-muted-foreground" />
            Cleaning ({statusCounts['Cleaning/Maintenance']})
          </Badge>
        </div>
      </div>

      {/* Filter Bar */}
      <Card className="py-3.5">
        <CardContent className="flex flex-wrap items-center gap-4 px-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
            <Filter className="size-4" />
            <span>Filters:</span>
          </div>

          {/* Floor Filter */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-medium text-muted-foreground">
              Floor:
            </span>
            {FLOOR_FILTERS.map((floor) => {
              const active = floorFilter === floor.id;
              return (
                <Button
                  key={floor.id}
                  size="xs"
                  variant={active ? 'default' : 'secondary'}
                  onClick={() => {
                    setFloorFilter(floor.id);
                    if (floor.id === '1st Floor') {
                      setTypeFilter('All');
                    } else if (floor.id !== 'All' && typeFilter === 'Hall') {
                      setTypeFilter('All');
                    }
                  }}
                  className="h-7 px-2.5 text-xs"
                >
                  {floor.label}
                </Button>
              );
            })}
          </div>

          <Separator
            orientation="vertical"
            className="hidden h-5 sm:block"
          />

          {/* Room Type Filter (always visible so user can switch back from Hall) */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-medium text-muted-foreground">
              Type:
            </span>
            {TYPE_FILTERS.map((type) => (
              <Button
                key={type}
                size="xs"
                variant={typeFilter === type ? 'default' : 'secondary'}
                onClick={() => {
                  setTypeFilter(type);
                  if (type !== 'Hall' && floorFilter === '1st Floor') {
                    setFloorFilter('All');
                  }
                }}
                className="h-7 px-2.5 text-xs"
              >
                {type}
              </Button>
            ))}
          </div>

          {showRooms && (
            <>
              <Separator
                orientation="vertical"
                className="hidden h-5 sm:block"
              />

              {/* Status Filter Select */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-muted-foreground">
                  Status:
                </span>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger size="sm" className="h-8 w-44 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUS_FILTERS.map((st) => (
                      <SelectItem key={st} value={st} className="text-xs">
                        {st} ({statusCounts[st]})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* 1st Floor — Celebration Hall */}
      {showHall && (
        <Card className="gap-0 overflow-hidden border-primary/25 py-0">
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4 border-b bg-primary/5 px-5 py-3.5">
            <div className="flex items-center gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
                <PartyPopper className="size-4" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <CardTitle className="text-sm">
                    Room 101 • 1st Floor — Celebration Hall
                  </CardTitle>
                  {todaysHallEvent ? (
                    <Badge
                      variant="outline"
                      className="rounded-full border-rose-200 bg-rose-50 text-[11px] text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/50 dark:text-rose-300"
                    >
                      Booked Today
                    </Badge>
                  ) : (
                    <Badge
                      variant="outline"
                      className="rounded-full border-emerald-200 bg-emerald-50 text-[11px] text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/50 dark:text-emerald-300"
                    >
                      Available Today
                    </Badge>
                  )}
                </div>
                <CardDescription className="mt-0.5 text-xs">
                  Marriage &amp; Birthday • Max {BANQUET_HALL.capacity} Guests
                </CardDescription>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button size="sm" onClick={onOpenHallBooking} className="gap-1.5">
                <Plus className="size-4" />
                Book Hall
              </Button>
            </div>
          </CardHeader>

          {(floorFilter === '1st Floor' || typeFilter === 'Hall') && (
            <div className="flex flex-wrap items-center gap-1.5 border-b bg-muted/40 px-5 py-2.5">
              {BANQUET_HALL.amenities.map((amenity) => (
                <Badge
                  key={amenity}
                  variant="outline"
                  className="rounded-md bg-background text-[11px] font-medium"
                >
                  {amenity}
                </Badge>
              ))}
            </div>
          )}

          <CardContent
            className={
              displayedHallEvents.length >= 4
                ? 'grid grid-cols-1 gap-3 p-4 md:grid-cols-2 xl:grid-cols-4'
                : 'grid grid-cols-1 gap-3 p-4 md:grid-cols-3'
            }
          >
            {displayedHallEvents.map((ev) => (
              <div
                key={ev.id}
                className={`flex flex-col justify-between rounded-xl border p-3.5 ${
                  ev.eventDate === TODAY_ISO
                    ? 'border-primary/30 bg-primary/5'
                    : 'bg-muted/30'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge
                      variant="outline"
                      className="rounded-md border-primary/30 bg-background text-[11px] text-primary"
                    >
                      {ev.eventType}
                    </Badge>
                    <span className="text-[11px] font-semibold text-muted-foreground">
                      {ev.eventDate === TODAY_ISO
                        ? 'Today'
                        : formatShortDate(ev.eventDate)}
                    </span>
                  </div>
                  <p className="mt-2 truncate text-sm font-bold">
                    {ev.eventName}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 truncate text-xs text-muted-foreground">
                    <Users className="size-3.5 shrink-0" />
                    <span>{ev.expectedGuests} Guests</span>
                    <span>•</span>
                    <span className="truncate">
                      {ev.timeSlot.split('(')[0].trim()}
                    </span>
                  </p>
                </div>

                <div className="mt-3 flex items-center justify-between border-t pt-2.5 text-xs">
                  <span className="font-bold">{formatINR(ev.amount)}</span>
                  <PaymentStatusBadge status={ev.paymentStatus} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Guest Rooms Grid (2nd - 5th Floors) */}
      {showRooms && (
        <>
          {filteredRooms.length === 0 ? (
            <Card className="border-dashed py-12 text-center">
              <CardContent>
                <BedDouble className="mx-auto size-9 text-muted-foreground/50" />
                <p className="mt-2 text-sm font-semibold">
                  No rooms match the selected filters
                </p>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setFloorFilter('All');
                    setTypeFilter('All');
                    setStatusFilter('All');
                  }}
                  className="mt-3"
                >
                  Reset All Filters
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredRooms.map((room) => {
                const styles =
                  STATUS_CARD_STYLES[room.status] ||
                  STATUS_CARD_STYLES.Available;
                const activeBooking = bookingByRoom[room.number];

                return (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => onSelectRoom(room)}
                    className={`group relative flex h-full flex-col overflow-hidden rounded-xl border bg-card p-4 text-left shadow-xs transition-all hover:shadow-md ${styles.card}`}
                  >
                    <div
                      className={`absolute inset-x-0 top-0 h-1 ${styles.accentBar}`}
                    />

                    {/* Section 1: Room Header */}
                    <div className="pt-1">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-baseline gap-2">
                          <span className="text-xl font-bold tracking-tight">
                            {room.number}
                          </span>
                          <span className="text-[11px] font-medium text-muted-foreground">
                            {room.floor}
                          </span>
                        </div>

                        <Badge
                          variant="outline"
                          className={`rounded-full px-2.5 py-0.5 text-[11px] ${styles.badge}`}
                        >
                          {room.status === 'Cleaning/Maintenance'
                            ? 'Cleaning'
                            : room.status}
                        </Badge>
                      </div>

                      <div className="mt-2 flex h-6 items-center gap-1.5 overflow-hidden">
                        <Badge
                          variant={
                            room.type === 'Premium Deluxe' || room.type === 'Hall'
                              ? 'outline'
                              : 'secondary'
                          }
                          className={`rounded-md text-[11px] whitespace-nowrap ${
                            room.type === 'Premium Deluxe' || room.type === 'Hall'
                              ? 'border-primary/30 bg-primary/10 text-primary'
                              : ''
                          }`}
                        >
                          {room.type}
                        </Badge>
                        {room.type === 'Hall' && (
                          <Badge
                            variant="outline"
                            className="gap-1 truncate rounded-md border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[10px] text-amber-700 dark:border-amber-500/30 dark:bg-amber-950/50 dark:text-amber-300"
                          >
                            <Users className="size-2.5 shrink-0" />
                            <span className="truncate">
                              250 Guests • 4,200 sq.ft
                            </span>
                          </Badge>
                        )}
                        {room.type === 'Premium Deluxe' && (
                          <Badge
                            variant="outline"
                            className="gap-1 truncate rounded-md border-sky-200 bg-sky-50 px-1.5 py-0.5 text-[10px] text-sky-700 dark:border-sky-500/30 dark:bg-sky-950/50 dark:text-sky-300"
                          >
                            <Maximize2 className="size-2.5 shrink-0" />
                            <span className="truncate">
                              Window • Extra Space
                            </span>
                          </Badge>
                        )}
                      </div>
                    </div>

                    {/* Section 2: Uniform Middle Content */}
                    <div className="mt-3 flex h-[64px] flex-col justify-center">
                      {room.status === 'Occupied' && activeBooking && (
                        <div className="flex h-full flex-col justify-between rounded-lg border border-rose-200/70 bg-background/80 px-3 py-2 dark:border-rose-500/20">
                          <div className="flex items-center gap-1.5 text-xs font-semibold">
                            <User className="size-3.5 shrink-0 text-rose-500" />
                            <span className="truncate">
                              {activeBooking.eventName || activeBooking.guestName}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                              <Calendar className="size-3 shrink-0" />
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
                        <div className="flex h-full flex-col justify-between rounded-lg border border-amber-200/70 bg-background/80 px-3 py-2 dark:border-amber-500/20">
                          <div className="flex items-center gap-1.5 text-xs font-semibold">
                            <Clock className="size-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
                            <span className="truncate">
                              {activeBooking.eventName || activeBooking.guestName}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-medium text-amber-700 dark:text-amber-300">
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
                        <div className="flex h-full items-center gap-2 rounded-lg bg-emerald-500/10 px-3 py-2 text-xs text-emerald-800 dark:text-emerald-300">
                          <CheckCircle2 className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                          <span className="line-clamp-2 text-[11px] font-medium leading-snug">
                            {room.housekeepingNote ||
                              'Inspected & ready for walk-in'}
                          </span>
                        </div>
                      )}

                      {room.status === 'Cleaning/Maintenance' && (
                        <div className="flex h-full items-center gap-2 rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
                          <Wrench className="size-4 shrink-0" />
                          <span className="line-clamp-2 text-[11px] font-medium leading-snug">
                            {room.housekeepingNote ||
                              'Housekeeping in progress'}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Section 3: Amenities Strip */}
                    <div className="mt-3 flex min-h-[48px] flex-wrap content-start gap-1.5 border-t pt-2.5 text-[10px] font-medium text-muted-foreground">
                      <span className="inline-flex items-center gap-1 rounded bg-muted px-1.5 py-0.5">
                        <Wind className="size-2.5 text-sky-600 dark:text-sky-400" />
                        AC
                      </span>
                      <span className="inline-flex items-center gap-1 rounded bg-muted px-1.5 py-0.5">
                        <Tv className="size-2.5 text-primary" />
                        TV
                      </span>
                      <span className="inline-flex items-center rounded bg-muted px-1.5 py-0.5">
                        Fridge
                      </span>
                      <span className="inline-flex items-center rounded bg-muted px-1.5 py-0.5">
                        Kettle
                      </span>
                      <span className="inline-flex items-center gap-1 rounded bg-muted px-1.5 py-0.5">
                        <Lock className="size-2.5" />
                        Locker
                      </span>
                      <span className="inline-flex items-center rounded bg-muted px-1.5 py-0.5">
                        Wardrobe
                      </span>
                    </div>

                    {/* Section 4: Price & Details Footer */}
                    <div className="mt-auto flex items-center justify-between border-t pt-2.5">
                      <div>
                        <span className="text-sm font-bold">
                          {formatINR(room.pricePerNight)}
                        </span>
                        <span className="text-[11px] text-muted-foreground">
                          {' '}
                          {room.type === 'Hall' ? '/ event' : '/ night'}
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary opacity-85 group-hover:opacity-100">
                        <Sparkles className="size-3" />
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
