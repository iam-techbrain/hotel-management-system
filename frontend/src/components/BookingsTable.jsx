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
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  CHANNELS,
  formatINR,
  formatShortDate,
} from '@/data/mockHotelData';
import {
  ChannelBadge,
  BookingStatusBadge,
  PaymentStatusBadge,
} from '@/components/ChannelBadge';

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
      direction:
        prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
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

  const SortHead = ({ label, sortKey }) => (
    <TableHead
      className="cursor-pointer select-none whitespace-nowrap text-[11px] font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground"
      onClick={() => handleSort(sortKey)}
    >
      <div className="inline-flex items-center gap-1">
        <span>{label}</span>
        <ArrowUpDown
          className={`size-3 shrink-0 ${
            sortConfig.key === sortKey
              ? 'text-primary'
              : 'text-muted-foreground/60'
          }`}
        />
      </div>
    </TableHead>
  );

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold tracking-tight">Bookings List</h2>
          <p className="text-xs text-muted-foreground">
            Reservations across all channels
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-xl border bg-card px-3.5 py-2 text-xs shadow-xs">
          <span className="text-muted-foreground">
            <strong className="text-foreground">
              {filteredAndSorted.length}
            </strong>{' '}
            bookings
          </span>
          <Separator orientation="vertical" className="h-4" />
          <span className="text-muted-foreground">
            Total:{' '}
            <strong className="font-bold text-foreground">
              {formatINR(totalFilteredRevenue)}
            </strong>
          </span>
        </div>
      </div>

      {/* Search & Filters Toolbar */}
      <Card className="py-3.5">
        <CardContent className="flex flex-wrap items-center gap-3 px-4">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search guest, booking ID, or room..."
              className="pl-9"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Select value={channelFilter} onValueChange={setChannelFilter}>
              <SelectTrigger
                aria-label="Filter by Channel"
                className="w-40 text-xs"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CHANNEL_FILTER_OPTIONS.map((opt) => (
                  <SelectItem
                    key={opt.value}
                    value={opt.value}
                    className="text-xs"
                  >
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger
                aria-label="Filter by Booking Status"
                className="w-36 text-xs"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUS_FILTER_OPTIONS.map((status) => (
                  <SelectItem key={status} value={status} className="text-xs">
                    {status}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Official shadcn/ui Data Table */}
      <Card className="overflow-hidden py-0">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <SortHead label="Guest & ID" sortKey="guestName" />
              <SortHead label="Channel" sortKey="channel" />
              <SortHead label="Room & Stay" sortKey="roomNumber" />
              <SortHead label="Amount & Status" sortKey="amount" />
              <TableHead className="whitespace-nowrap text-right text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Action
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredAndSorted.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="px-6 py-12 text-center">
                  <BookOpenCheck className="mx-auto size-8 text-muted-foreground/50" />
                  <p className="mt-2 text-sm font-semibold">
                    No matching reservations found
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Try clearing your search query or switching channel filters.
                  </p>
                  {(searchQuery ||
                    channelFilter !== 'ALL' ||
                    statusFilter !== 'All Statuses') && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-3"
                      onClick={() => {
                        setSearchQuery('');
                        setChannelFilter('ALL');
                        setStatusFilter('All Statuses');
                      }}
                    >
                      Clear Filters
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ) : (
              filteredAndSorted.map((booking) => (
                <TableRow key={booking.id}>
                  <TableCell className="py-3.5 align-middle">
                    <Badge
                      variant="secondary"
                      className="rounded px-1.5 py-0 font-mono text-[10px] font-bold"
                    >
                      #{booking.id}
                    </Badge>
                    <div className="mt-1 max-w-[190px] truncate text-sm font-bold">
                      {booking.guestName}
                    </div>
                    <div className="mt-0.5 flex items-center gap-1 whitespace-nowrap text-xs text-muted-foreground">
                      <Phone className="size-3 shrink-0" />
                      <span>{booking.phone}</span>
                    </div>
                  </TableCell>

                  <TableCell className="whitespace-nowrap py-3.5 align-middle">
                    <ChannelBadge
                      channelKey={booking.channel}
                      sourceLabel={
                        booking.sourceLabel || CHANNELS[booking.channel]?.name
                      }
                      compact
                    />
                  </TableCell>

                  <TableCell className="whitespace-nowrap py-3.5 align-middle">
                    <button
                      type="button"
                      onClick={() => onSelectRoomByNumber(booking.roomNumber)}
                      className="group text-left"
                    >
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-bold text-primary group-hover:underline">
                          Room {booking.roomNumber}
                        </span>
                        <Badge
                          variant="secondary"
                          className="rounded px-1.5 py-0 text-[10px]"
                        >
                          {booking.roomType === 'Premium Deluxe'
                            ? 'Prem. Deluxe'
                            : booking.roomType}
                        </Badge>
                      </div>
                      <div className="mt-1 flex items-center gap-1 text-xs font-medium text-muted-foreground">
                        <Calendar className="size-3 shrink-0" />
                        <span>
                          {formatShortDate(booking.checkIn)} –{' '}
                          {formatShortDate(booking.checkOut)}
                        </span>
                        <span>•</span>
                        <span>
                          {booking.nights}{' '}
                          {booking.nights === 1 ? 'Night' : 'Nights'}
                        </span>
                      </div>
                      <div className="mt-1.5">
                        <PaymentStatusBadge status={booking.paymentStatus} />
                      </div>
                    </button>
                  </TableCell>

                  <TableCell className="whitespace-nowrap py-3.5 align-middle">
                    <div className="text-sm font-bold">
                      {formatINR(booking.amount)}
                    </div>
                    <div className="mt-1.5">
                      <BookingStatusBadge status={booking.status} />
                    </div>
                  </TableCell>

                  <TableCell className="whitespace-nowrap py-3.5 text-right align-middle">
                    <div className="inline-flex flex-col items-end gap-1.5">
                      {booking.status === 'Confirmed' && (
                        <Button
                          size="xs"
                          onClick={() => onCheckIn(booking.id)}
                          className="w-24 gap-1 bg-emerald-600 text-white hover:bg-emerald-700"
                        >
                          <LogIn className="size-3 shrink-0" />
                          Check In
                        </Button>
                      )}

                      {booking.status === 'Checked-In' && (
                        <Button
                          variant="outline"
                          size="xs"
                          onClick={() => onCheckOut(booking.id)}
                          className="w-24 gap-1 border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-600 hover:text-white dark:border-rose-500/30 dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-600 dark:hover:text-white"
                        >
                          <LogOut className="size-3 shrink-0" />
                          Check Out
                        </Button>
                      )}

                      {booking.status !== 'Cancelled' ? (
                        <Button
                          variant="outline"
                          size="xs"
                          onClick={() => onGenerateBill(booking.id)}
                          className="w-24 gap-1 border-primary/30 bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground"
                          title="Generate Room Bill"
                        >
                          <Receipt className="size-3 shrink-0" />
                          Bill
                        </Button>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}

                      {booking.status === 'Confirmed' && (
                        <Button
                          variant="outline"
                          size="xs"
                          onClick={() => onCancelBooking(booking.id)}
                          className="w-24 gap-1 text-muted-foreground hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive"
                          title="Cancel Booking"
                        >
                          <XCircle className="size-3 shrink-0" />
                          Cancel
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
