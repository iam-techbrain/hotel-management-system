import React, { useState, useMemo } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import {
  INITIAL_ROOMS,
  INITIAL_BOOKINGS,
  INITIAL_HALL_BOOKINGS,
} from './data/mockHotelData';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import DashboardOverview from './components/DashboardOverview';
import RoomGrid from './components/RoomGrid';
import RoomDetailDrawer from './components/RoomDetailDrawer';
import BookingsTable from './components/BookingsTable';
import AnalyticsReports from './components/AnalyticsReports';
import NewBookingModal from './components/NewBookingModal';
import RoomInvoiceModal from './components/RoomInvoiceModal';
import Footer from './components/Footer';
import LoginScreen from './components/LoginScreen';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [currentUser, setCurrentUser] = useState({
    name: 'Front Desk Manager',
    staffId: 'FD-MANAGER',
  });
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [dateFilter, setDateFilter] = useState('today');

  const [rooms, setRooms] = useState(INITIAL_ROOMS);
  const [bookings, setBookings] = useState(INITIAL_BOOKINGS);
  const [hallBookings, setHallBookings] = useState(INITIAL_HALL_BOOKINGS);

  const [selectedRoomNumber, setSelectedRoomNumber] = useState(null);
  const [isNewBookingOpen, setIsNewBookingOpen] = useState(false);
  const [bookingModalMode, setBookingModalMode] = useState('room');
  const [preselectedRoomForBooking, setPreselectedRoomForBooking] = useState('');
  const [invoiceBookingId, setInvoiceBookingId] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((current) => (current === msg ? null : current));
    }, 3800);
  };

  const availableRooms = useMemo(
    () => rooms.filter((r) => r.status === 'Available'),
    [rooms]
  );

  const activeBookingsCount = useMemo(
    () =>
      bookings.filter(
        (b) => b.status === 'Confirmed' || b.status === 'Checked-In'
      ).length,
    [bookings]
  );

  const selectedRoom = useMemo(
    () => rooms.find((r) => r.number === selectedRoomNumber) || null,
    [rooms, selectedRoomNumber]
  );

  const selectedRoomBooking = useMemo(() => {
    if (!selectedRoomNumber) return null;
    const matches = bookings.filter(
      (b) =>
        b.roomNumber === selectedRoomNumber &&
        (b.status === 'Checked-In' || b.status === 'Confirmed')
    );
    return (
      matches.find((b) => b.status === 'Checked-In') || matches[0] || null
    );
  }, [bookings, selectedRoomNumber]);

  const invoiceBooking = useMemo(
    () => bookings.find((b) => b.id === invoiceBookingId) || null,
    [bookings, invoiceBookingId]
  );

  const invoiceRoom = useMemo(
    () =>
      invoiceBooking
        ? rooms.find((r) => r.number === invoiceBooking.roomNumber) || null
        : null,
    [rooms, invoiceBooking]
  );

  const handleCheckIn = (bookingId) => {
    const target = bookings.find((b) => b.id === bookingId);
    if (!target) return;

    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId ? { ...b, status: 'Checked-In' } : b
      )
    );
    setRooms((prev) =>
      prev.map((r) =>
        r.number === target.roomNumber
          ? {
              ...r,
              status: 'Occupied',
              housekeepingNote: `Checked in: ${target.guestName}`,
            }
          : r
      )
    );
    showToast(
      `Checked in ${target.guestName} to Room ${target.roomNumber}. OTA inventory updated.`
    );
  };

  const handleCheckOut = (bookingId) => {
    const target = bookings.find((b) => b.id === bookingId);
    if (!target) return;

    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? { ...b, status: 'Checked-Out', paymentStatus: 'Paid' }
          : b
      )
    );
    setRooms((prev) =>
      prev.map((r) =>
        r.number === target.roomNumber
          ? {
              ...r,
              status: 'Cleaning/Maintenance',
              housekeepingNote: 'Checkout complete — housekeeping queued',
            }
          : r
      )
    );
    showToast(
      `Room ${target.roomNumber} checked out (${target.guestName}) & marked for Cleaning.`
    );
  };

  const handleCancelBooking = (bookingId) => {
    const target = bookings.find((b) => b.id === bookingId);
    if (!target) return;

    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId ? { ...b, status: 'Cancelled' } : b
      )
    );
    setRooms((prev) =>
      prev.map((r) =>
        r.number === target.roomNumber && r.status === 'Reserved'
          ? {
              ...r,
              status: 'Available',
              housekeepingNote: 'Released from cancelled reservation',
            }
          : r
      )
    );
    showToast(
      `Booking #${target.id} cancelled. Room ${target.roomNumber} released.`
    );
  };

  const handleMarkAvailable = (roomNumber) => {
    setRooms((prev) =>
      prev.map((r) =>
        r.number === roomNumber
          ? {
              ...r,
              status: 'Available',
              housekeepingNote: 'Inspected & ready for check-in',
            }
          : r
      )
    );
    showToast(
      `Room ${roomNumber} is now Available and synced across all OTA channels.`
    );
  };

  const handleMarkCleaning = (roomNumber) => {
    setRooms((prev) =>
      prev.map((r) =>
        r.number === roomNumber
          ? {
              ...r,
              status: 'Cleaning/Maintenance',
              housekeepingNote: 'Scheduled maintenance / housekeeping',
            }
          : r
      )
    );
    setSelectedRoomNumber(null);
    showToast(`Room ${roomNumber} moved to Cleaning / Maintenance.`);
  };

  const handleTogglePaymentStatus = (bookingId) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId ? { ...b, paymentStatus: 'Paid' } : b
      )
    );
    showToast(`Payment settled for booking #${bookingId}.`);
  };

  const handleCreateWalkInBooking = (payload) => {
    const randomNum = Math.floor(1100 + Math.random() * 8800);
    const newBooking = {
      id: `WLK-${randomNum}`,
      guestName: payload.guestName,
      phone: payload.phone,
      email: '',
      channel: 'DIRECT',
      sourceLabel: payload.sourceLabel,
      roomNumber: payload.roomNumber,
      roomType: payload.roomType,
      checkIn: payload.checkIn,
      checkOut: payload.checkOut,
      nights: payload.nights,
      guestsCount: payload.guestsCount,
      amount: payload.amount,
      paymentStatus: payload.paymentStatus,
      status: 'Checked-In',
      notes: payload.notes || `Created via Front Desk (${payload.sourceLabel})`,
    };

    setBookings((prev) => [newBooking, ...prev]);
    setRooms((prev) =>
      prev.map((r) =>
        r.number === payload.roomNumber
          ? {
              ...r,
              status: 'Occupied',
              housekeepingNote: `Occupied by ${payload.guestName}`,
            }
          : r
      )
    );
    setPreselectedRoomForBooking('');
    showToast(
      `Walk-in confirmed! Room ${payload.roomNumber} is now Occupied by ${payload.guestName}.`
    );
  };

  const handleCreateHallBooking = (payload) => {
    const randomNum = Math.floor(2100 + Math.random() * 7800);
    const newEvent = {
      id: `HALL-${randomNum}`,
      ...payload,
      status: 'Confirmed',
    };
    setHallBookings((prev) => [newEvent, ...prev]);
    showToast(
      `Banquet Hall booked for "${payload.eventName}" (${payload.eventType})!`
    );
  };

  const handleOpenBookFromDrawer = (roomNumber) => {
    setSelectedRoomNumber(null);
    setBookingModalMode('room');
    setPreselectedRoomForBooking(roomNumber);
    setIsNewBookingOpen(true);
  };

  const handleOpenHallBooking = () => {
    setBookingModalMode('hall');
    setPreselectedRoomForBooking('');
    setIsNewBookingOpen(true);
  };

  const handleLogout = () => {
    setSelectedRoomNumber(null);
    setIsNewBookingOpen(false);
    setInvoiceBookingId(null);
    setIsMobileMenuOpen(false);
    setIsAuthenticated(false);
  };

  const handleLogin = (user) => {
    setCurrentUser(user);
    setIsAuthenticated(true);
    showToast(`Signed in as ${user.name}`);
  };

  if (!isAuthenticated) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
        availableRoomsCount={availableRooms.length}
        activeBookingsCount={activeBookingsCount}
        currentUser={currentUser}
        onLogout={handleLogout}
      />

      <div className="flex min-h-screen flex-col lg:pl-64">
        <Header
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          dateFilter={dateFilter}
          onChangeDateFilter={setDateFilter}
          onOpenNewBooking={() => {
            setBookingModalMode('room');
            setPreselectedRoomForBooking('');
            setIsNewBookingOpen(true);
          }}
          onLogout={handleLogout}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {activeTab === 'dashboard' && (
            <DashboardOverview
              rooms={rooms}
              bookings={bookings}
              dateFilter={dateFilter}
              onCheckIn={handleCheckIn}
              onCheckOut={handleCheckOut}
              onNavigateTab={setActiveTab}
              onSelectRoomByNumber={(roomNum) =>
                setSelectedRoomNumber(roomNum)
              }
            />
          )}

          {activeTab === 'rooms' && (
            <RoomGrid
              rooms={rooms}
              bookings={bookings}
              hallBookings={hallBookings}
              onSelectRoom={(room) => setSelectedRoomNumber(room.number)}
              onOpenHallBooking={handleOpenHallBooking}
            />
          )}

          {activeTab === 'bookings' && (
            <BookingsTable
              bookings={bookings}
              onCheckIn={handleCheckIn}
              onCheckOut={handleCheckOut}
              onCancelBooking={handleCancelBooking}
              onSelectRoomByNumber={(roomNum) =>
                setSelectedRoomNumber(roomNum)
              }
              onGenerateBill={(bookingId) => setInvoiceBookingId(bookingId)}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsReports rooms={rooms} bookings={bookings} />
          )}
        </main>

        <Footer onNavigateTab={setActiveTab} onLogout={handleLogout} />
      </div>

      {/* Room Detail Slide-over Drawer */}
      <RoomDetailDrawer
        room={selectedRoom}
        booking={selectedRoomBooking}
        onClose={() => setSelectedRoomNumber(null)}
        onMarkAvailable={handleMarkAvailable}
        onMarkCleaning={handleMarkCleaning}
        onCheckIn={handleCheckIn}
        onCheckOut={handleCheckOut}
        onBookRoom={handleOpenBookFromDrawer}
        onTogglePaymentStatus={handleTogglePaymentStatus}
        onGenerateBill={(bookingId) => {
          setSelectedRoomNumber(null);
          setInvoiceBookingId(bookingId);
        }}
      />

      {/* Room Tax Invoice / Bill Modal */}
      <RoomInvoiceModal
        booking={invoiceBooking}
        room={invoiceRoom}
        onClose={() => setInvoiceBookingId(null)}
        onMarkPaid={handleTogglePaymentStatus}
      />

      {/* New Walk-in & Hall Booking Modal */}
      <NewBookingModal
        isOpen={isNewBookingOpen}
        onClose={() => {
          setIsNewBookingOpen(false);
          setPreselectedRoomForBooking('');
        }}
        availableRooms={availableRooms}
        preselectedRoomNumber={preselectedRoomForBooking}
        initialMode={bookingModalMode}
        onCreateBooking={handleCreateWalkInBooking}
        onCreateHallBooking={handleCreateHallBooking}
      />

      {/* Live Notification Toast */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex max-w-md items-center gap-3 rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-xs font-medium text-white shadow-xl">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span className="flex-1">{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="text-slate-400 hover:text-white"
            aria-label="Dismiss notification"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
