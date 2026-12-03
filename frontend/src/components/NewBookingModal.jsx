import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  UserPlus,
  BedDouble,
  Calendar,
  Phone,
  IndianRupee,
  CheckCircle2,
  AlertCircle,
  PartyPopper,
  Users,
} from 'lucide-react';
import {
  BANQUET_HALL,
  TODAY_ISO,
  formatINR,
  calculateNights,
} from '../data/mockHotelData';

const BOOKING_SOURCES = ['Walk-in', 'Phone Call', 'Corporate'];
const TIME_SLOTS = [
  'Morning (9:00 AM – 2:00 PM)',
  'Afternoon (12:00 PM – 4:30 PM)',
  'Evening (6:00 PM – 11:30 PM)',
  'Full Day (9:00 AM – 11:30 PM)',
];

export default function NewBookingModal({
  isOpen,
  onClose,
  availableRooms,
  preselectedRoomNumber,
  initialMode = 'room',
  onCreateBooking,
  onCreateHallBooking,
}) {
  const [bookingMode, setBookingMode] = useState('room');

  // Room booking state
  const [roomNumber, setRoomNumber] = useState('');
  const [guestName, setGuestName] = useState('');
  const [phone, setPhone] = useState('');
  const [checkIn, setCheckIn] = useState(TODAY_ISO);
  const [checkOut, setCheckOut] = useState('2026-12-06');
  const [sourceLabel, setSourceLabel] = useState('Walk-in');
  const [paymentStatus, setPaymentStatus] = useState('Paid');
  const [guestsCount, setGuestsCount] = useState(1);
  const [notes, setNotes] = useState('');

  // Banquet Hall (Marriage / Birthday) booking state
  const [eventName, setEventName] = useState('');
  const [eventType, setEventType] = useState(BANQUET_HALL.eventTypes[0]);
  const [organizerName, setOrganizerName] = useState('');
  const [hallPhone, setHallPhone] = useState('');
  const [eventDate, setEventDate] = useState('2026-12-06');
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[2]);
  const [expectedGuests, setExpectedGuests] = useState(150);
  const [hallAmount, setHallAmount] = useState(BANQUET_HALL.baseRatePerEvent);
  const [hallPaymentStatus, setHallPaymentStatus] = useState('Paid');
  const [hallNotes, setHallNotes] = useState('');

  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setBookingMode(initialMode === 'hall' ? 'hall' : 'room');
      const initialRoom =
        preselectedRoomNumber &&
        availableRooms.some((r) => r.number === preselectedRoomNumber)
          ? preselectedRoomNumber
          : availableRooms[0]?.number || '';
      setRoomNumber(initialRoom);
      setGuestName('');
      setPhone('');
      setCheckIn(TODAY_ISO);
      setCheckOut('2026-12-06');
      setSourceLabel('Walk-in');
      setPaymentStatus('Paid');
      setGuestsCount(1);
      setNotes('');

      setEventName('');
      setEventType(BANQUET_HALL.eventTypes[0]);
      setOrganizerName('');
      setHallPhone('');
      setEventDate('2026-12-06');
      setTimeSlot(TIME_SLOTS[2]);
      setExpectedGuests(150);
      setHallAmount(BANQUET_HALL.baseRatePerEvent);
      setHallPaymentStatus('Paid');
      setHallNotes('');

      setError('');
    }
  }, [isOpen, preselectedRoomNumber, availableRooms, initialMode]);

  const selectedRoom = useMemo(
    () => availableRooms.find((r) => r.number === roomNumber) || null,
    [availableRooms, roomNumber]
  );

  const nights = useMemo(
    () => calculateNights(checkIn, checkOut),
    [checkIn, checkOut]
  );

  const estimatedTotal = useMemo(() => {
    if (!selectedRoom) return 0;
    return selectedRoom.pricePerNight * nights;
  }, [selectedRoom, nights]);

  if (!isOpen) return null;

  const handleRoomSubmit = (e) => {
    e.preventDefault();
    if (!selectedRoom) {
      setError('Please select an available room.');
      return;
    }
    if (!guestName.trim()) {
      setError('Please enter the guest full name.');
      return;
    }
    if (!phone.trim()) {
      setError('Please enter a valid contact phone number.');
      return;
    }
    if (checkOut <= checkIn) {
      setError('Check-out date must be after the check-in date.');
      return;
    }

    onCreateBooking({
      roomNumber: selectedRoom.number,
      roomType: selectedRoom.type,
      guestName: guestName.trim(),
      phone: phone.trim(),
      checkIn,
      checkOut,
      nights,
      guestsCount: Number(guestsCount) || 1,
      amount: estimatedTotal,
      paymentStatus,
      sourceLabel,
      notes: notes.trim(),
    });
    onClose();
  };

  const handleHallSubmit = (e) => {
    e.preventDefault();
    if (!eventName.trim()) {
      setError('Please enter an event title (e.g. Sharma Wedding Reception).');
      return;
    }
    if (!organizerName.trim() || !hallPhone.trim()) {
      setError('Please enter host/organizer name and contact phone.');
      return;
    }

    onCreateHallBooking({
      eventName: eventName.trim(),
      eventType,
      organizerName: organizerName.trim(),
      phone: hallPhone.trim(),
      eventDate,
      timeSlot,
      expectedGuests: Number(expectedGuests) || 100,
      amount: Number(hallAmount) || BANQUET_HALL.baseRatePerEvent,
      paymentStatus: hallPaymentStatus,
      notes: hallNotes.trim(),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="relative z-10 max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/70 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
              {bookingMode === 'hall' ? (
                <PartyPopper className="h-5 w-5" />
              ) : (
                <UserPlus className="h-5 w-5" />
              )}
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {bookingMode === 'hall'
                  ? 'Book Marriage / Birthday Hall'
                  : 'New Walk-in / Direct Booking'}
              </h3>
              <p className="text-xs text-slate-500">
                {bookingMode === 'hall'
                  ? `${BANQUET_HALL.name} • Max ${BANQUET_HALL.capacity} Guests`
                  : 'Assigns room immediately & syncs inventory across OTAs'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
            aria-label="Close booking modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mode Switcher Tabs */}
        <div className="border-b border-slate-100 px-6 pt-3 pb-2">
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setBookingMode('room');
                setError('');
              }}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition-all ${
                bookingMode === 'room'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BedDouble className="h-3.5 w-3.5" />
              Guest Room ({availableRooms.length} Free)
            </button>
            <button
              type="button"
              onClick={() => {
                setBookingMode('hall');
                setError('');
              }}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition-all ${
                bookingMode === 'hall'
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <PartyPopper className="h-3.5 w-3.5" />
              Marriage / Birthday Hall
            </button>
          </div>
        </div>

        {bookingMode === 'room' ? (
          <form onSubmit={handleRoomSubmit} className="space-y-4 px-6 py-5">
            {error && (
              <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {availableRooms.length === 0 ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-center text-xs text-amber-800">
                All 16 rooms are currently occupied, reserved, or under cleaning. Mark a room as Available in the Live Room Grid to accept new walk-ins.
              </div>
            ) : (
              <>
                <div>
                  <label
                    htmlFor="booking-room"
                    className="mb-1.5 flex items-center justify-between text-xs font-semibold text-slate-700"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <BedDouble className="h-3.5 w-3.5 text-indigo-600" />
                      Select Available Room ({availableRooms.length} ready)
                    </span>
                  </label>
                  <select
                    id="booking-room"
                    value={roomNumber}
                    onChange={(e) => setRoomNumber(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
                  >
                    {availableRooms.map((room) => (
                      <option key={room.id} value={room.number}>
                        Room {room.number} — {room.type} ({room.floor}) •{' '}
                        {formatINR(room.pricePerNight)}/night
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="guest-name"
                      className="mb-1.5 block text-xs font-semibold text-slate-700"
                    >
                      Guest Full Name *
                    </label>
                    <input
                      id="guest-name"
                      type="text"
                      required
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="e.g. Aditya Deshpande"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="guest-phone"
                      className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-slate-700"
                    >
                      <Phone className="h-3 w-3 text-slate-400" />
                      Phone Number *
                    </label>
                    <input
                      id="guest-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98XXX XXXXX"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="checkin-date"
                      className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-slate-700"
                    >
                      <Calendar className="h-3 w-3 text-slate-400" />
                      Check-in Date
                    </label>
                    <input
                      id="checkin-date"
                      type="date"
                      value={checkIn}
                      onChange={(e) => setCheckIn(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-date"
                      className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-slate-700"
                    >
                      <Calendar className="h-3 w-3 text-slate-400" />
                      Check-out Date
                    </label>
                    <input
                      id="checkout-date"
                      type="date"
                      value={checkOut}
                      min={checkIn}
                      onChange={(e) => setCheckOut(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="booking-source"
                      className="mb-1.5 block text-xs font-semibold text-slate-700"
                    >
                      Booking Source
                    </label>
                    <select
                      id="booking-source"
                      value={sourceLabel}
                      onChange={(e) => setSourceLabel(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
                    >
                      {BOOKING_SOURCES.map((src) => (
                        <option key={src} value={src}>
                          {src}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="payment-status"
                      className="mb-1.5 block text-xs font-semibold text-slate-700"
                    >
                      Payment Status
                    </label>
                    <select
                      id="payment-status"
                      value={paymentStatus}
                      onChange={(e) => setPaymentStatus(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
                    >
                      <option value="Paid">Paid</option>
                      <option value="Pay at Hotel">Pay at Hotel</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="guests-count"
                      className="mb-1.5 block text-xs font-semibold text-slate-700"
                    >
                      Guests
                    </label>
                    <input
                      id="guests-count"
                      type="number"
                      min={1}
                      max={4}
                      value={guestsCount}
                      onChange={(e) => setGuestsCount(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="booking-notes"
                    className="mb-1.5 block text-xs font-semibold text-slate-700"
                  >
                    Front Desk Notes (Optional)
                  </label>
                  <input
                    id="booking-notes"
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. ID verified, GST bill required"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                {selectedRoom && (
                  <div className="flex items-center justify-between rounded-xl border border-indigo-100 bg-indigo-50/70 px-4 py-3">
                    <div className="flex items-center gap-2 text-xs text-indigo-900">
                      <IndianRupee className="h-4 w-4 text-indigo-600" />
                      <span>
                        {nights} {nights === 1 ? 'Night' : 'Nights'} ×{' '}
                        {formatINR(selectedRoom.pricePerNight)}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="block text-[11px] font-medium text-indigo-700">
                        Estimated Total
                      </span>
                      <span className="text-base font-bold text-indigo-950">
                        {formatINR(estimatedTotal)}
                      </span>
                    </div>
                  </div>
                )}
              </>
            )}

            <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={availableRooms.length === 0}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <CheckCircle2 className="h-4 w-4" />
                Confirm &amp; Check In Room
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleHallSubmit} className="space-y-4 px-6 py-5">
            {error && (
              <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="event-type"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Occasion / Event Type
                </label>
                <select
                  id="event-type"
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
                >
                  {BANQUET_HALL.eventTypes.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="event-name"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Event Title *
                </label>
                <input
                  id="event-name"
                  type="text"
                  required
                  value={eventName}
                  onChange={(e) => setEventName(e.target.value)}
                  placeholder="e.g. Kapoor Wedding / Riya Birthday"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="organizer-name"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Host / Organizer Name *
                </label>
                <input
                  id="organizer-name"
                  type="text"
                  required
                  value={organizerName}
                  onChange={(e) => setOrganizerName(e.target.value)}
                  placeholder="e.g. Suresh Kapoor"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="hall-phone"
                  className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-slate-700"
                >
                  <Phone className="h-3 w-3 text-slate-400" />
                  Contact Phone *
                </label>
                <input
                  id="hall-phone"
                  type="tel"
                  required
                  value={hallPhone}
                  onChange={(e) => setHallPhone(e.target.value)}
                  placeholder="+91 98XXX XXXXX"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="event-date"
                  className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-slate-700"
                >
                  <Calendar className="h-3 w-3 text-slate-400" />
                  Event Date
                </label>
                <input
                  id="event-date"
                  type="date"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="time-slot"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Hall Time Slot
                </label>
                <select
                  id="time-slot"
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="expected-guests"
                  className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-slate-700"
                >
                  <Users className="h-3 w-3 text-slate-400" />
                  Guests (Max {BANQUET_HALL.capacity})
                </label>
                <input
                  id="expected-guests"
                  type="number"
                  min={20}
                  max={BANQUET_HALL.capacity}
                  value={expectedGuests}
                  onChange={(e) => setExpectedGuests(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="hall-amount"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Package (₹)
                </label>
                <input
                  id="hall-amount"
                  type="number"
                  min={15000}
                  step={1000}
                  value={hallAmount}
                  onChange={(e) => setHallAmount(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="hall-payment"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Payment
                </label>
                <select
                  id="hall-payment"
                  value={hallPaymentStatus}
                  onChange={(e) => setHallPaymentStatus(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
                >
                  <option value="Paid">Paid</option>
                  <option value="Pay at Hotel">Pay at Hotel</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="hall-notes"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Decoration / Catering Notes
              </label>
              <input
                id="hall-notes"
                type="text"
                value={hallNotes}
                onChange={(e) => setHallNotes(e.target.value)}
                placeholder="e.g. Floral stage, DJ sound, 200-plate veg buffet"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700"
              >
                <CheckCircle2 className="h-4 w-4" />
                Confirm Hall Booking
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
