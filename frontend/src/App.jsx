import React, { useState, useMemo, useEffect } from 'react';
import { toast } from 'sonner';
import {
  INITIAL_ROOMS,
  INITIAL_BOOKINGS,
  INITIAL_HALL_BOOKINGS,
} from '@/data/mockHotelData';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import AppSidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import DashboardOverview from '@/components/DashboardOverview';
import RoomGrid from '@/components/RoomGrid';
import RoomDetailDrawer from '@/components/RoomDetailDrawer';
import BookingsTable from '@/components/BookingsTable';
import AnalyticsReports from '@/components/AnalyticsReports';
import NewBookingModal from '@/components/NewBookingModal';
import RoomInvoiceModal from '@/components/RoomInvoiceModal';
import Footer from '@/components/Footer';
import LoginScreen from '@/components/LoginScreen';
import {
  ProfileDialog,
  SettingsDialog,
} from '@/components/UserAccountDialogs';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [currentUser, setCurrentUser] = useState({
    name: 'John Carter',
    role: 'Front Desk Manager',
    shift: 'Morning A',
    staffId: 'FD-MANAGER',
    email: 'john.carter@deltadream.in',
    phone: '+91 98450 00112',
  });
  const [pmsSettings, setPmsSettings] = useState({
    autoOtaSync: true,
    defaultGst: true,
    notifications: true,
    checkoutTime: '11:00 AM',
  });
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [dateFilter, setDateFilter] = useState('today');
  const [isInitialLoading, setIsInitialLoading] = useState(true);

  const [rooms, setRooms] = useState(INITIAL_ROOMS);
  const [bookings, setBookings] = useState(INITIAL_BOOKINGS);
  const [hallBookings, setHallBookings] = useState(INITIAL_HALL_BOOKINGS);

  const [selectedRoomNumber, setSelectedRoomNumber] = useState(null);
  const [isNewBookingOpen, setIsNewBookingOpen] = useState(false);
  const [bookingModalMode, setBookingModalMode] = useState('room');
  const [preselectedRoomForBooking, setPreselectedRoomForBooking] =
    useState('');
  const [invoiceBookingId, setInvoiceBookingId] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => setIsInitialLoading(false), 300);
    return () => clearTimeout(timer);
  }, []);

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
    toast.success(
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
    toast.success(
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
    toast.info(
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
    toast.success(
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
    toast.info(`Room ${roomNumber} moved to Cleaning / Maintenance.`);
  };

  const handleTogglePaymentStatus = (bookingId) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId ? { ...b, paymentStatus: 'Paid' } : b
      )
    );
    toast.success(`Payment settled for booking #${bookingId}.`);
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
      guestDetails: payload.guestDetails || [],
      baseAmount: payload.baseAmount || payload.amount,
      concession: payload.concession || 0,
      amount: payload.amount,
      paymentStatus: payload.paymentStatus,
      status: 'Checked-In',
      notes:
        payload.notes || `Created via Front Desk (${payload.sourceLabel})`,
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
    toast.success(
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
    toast.success(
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
    setIsProfileOpen(false);
    setIsSettingsOpen(false);
    setIsAuthenticated(false);
  };

  const handleLogin = (user) => {
    setCurrentUser(user);
    setIsAuthenticated(true);
    toast.success(`Signed in as ${user.name}`);
  };

  const handleSaveProfile = (updatedUser) => {
    setCurrentUser(updatedUser);
    toast.success(`Profile updated for ${updatedUser.name}`);
  };

  const handleSaveSettings = (updatedSettings) => {
    setPmsSettings(updatedSettings);
    toast.success('PMS settings saved');
  };

  if (!isAuthenticated) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <SidebarProvider defaultOpen={true}>
      <AppSidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        availableRoomsCount={availableRooms.length}
        activeBookingsCount={activeBookingsCount}
        currentUser={currentUser}
        onOpenProfile={() => setIsProfileOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onLogout={handleLogout}
      />

      <SidebarInset className="min-h-svh min-w-0">
        <Header
          activeTab={activeTab}
          dateFilter={dateFilter}
          onChangeDateFilter={setDateFilter}
          onOpenNewBooking={() => {
            setBookingModalMode('room');
            setPreselectedRoomForBooking('');
            setIsNewBookingOpen(true);
          }}
          onLogout={handleLogout}
        />

        <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {activeTab === 'dashboard' && (
            <DashboardOverview
              rooms={rooms}
              bookings={bookings}
              dateFilter={dateFilter}
              isLoading={isInitialLoading}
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
        </div>

        <Footer onNavigateTab={setActiveTab} onLogout={handleLogout} />
      </SidebarInset>

      {/* Room Detail Slide-over Sheet */}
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

      {/* Room Tax Invoice / Bill Dialog */}
      <RoomInvoiceModal
        booking={invoiceBooking}
        room={invoiceRoom}
        defaultGst={pmsSettings.defaultGst}
        onClose={() => setInvoiceBookingId(null)}
        onMarkPaid={handleTogglePaymentStatus}
      />

      {/* New Walk-in & Hall Booking Dialog */}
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

      {/* Staff Profile & PMS Settings Dialogs */}
      <ProfileDialog
        open={isProfileOpen}
        onOpenChange={setIsProfileOpen}
        user={currentUser}
        onSaveProfile={handleSaveProfile}
      />

      <SettingsDialog
        open={isSettingsOpen}
        onOpenChange={setIsSettingsOpen}
        settings={pmsSettings}
        onSaveSettings={handleSaveSettings}
      />
    </SidebarProvider>
  );
}
