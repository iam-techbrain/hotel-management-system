import React from 'react';
import {
  LayoutDashboard,
  Grid3X3,
  BookOpenCheck,
  BarChart3,
  Building2,
  X,
  RefreshCw,
  ShieldCheck,
  LogOut,
} from 'lucide-react';
import { CHANNELS } from '../data/mockHotelData';

const NAV_ITEMS = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
  },
  {
    id: 'rooms',
    label: 'Rooms List',
    icon: Grid3X3,
  },
  {
    id: 'bookings',
    label: 'Bookings List',
    icon: BookOpenCheck,
  },
  {
    id: 'analytics',
    label: 'Analytics & Reports',
    icon: BarChart3,
  },
];

export default function Sidebar({
  activeTab,
  onSelectTab,
  isMobileOpen,
  onCloseMobile,
  availableRoomsCount,
  activeBookingsCount,
  currentUser,
  onLogout,
}) {
  const renderSidebarContent = () => (
    <div className="flex h-full flex-col bg-white border-r border-slate-200">
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-600/20">
            <Building2 className="h-5 w-5" />
          </div>
          <span className="text-sm font-bold tracking-tight text-slate-900">
            Hotel Delta Dream
          </span>
        </div>

        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 lg:hidden"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto px-3 py-5">
        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const badge =
              item.id === 'rooms'
                ? availableRoomsCount
                : item.id === 'bookings'
                  ? activeBookingsCount
                  : null;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTab(item.id);
                  onCloseMobile();
                }}
                className={`group flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition-all ${isActive
                    ? 'bg-indigo-50/90 text-indigo-700 shadow-xs ring-1 ring-indigo-600/10'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`h-4.5 w-4.5 shrink-0 transition-colors ${isActive
                        ? 'text-indigo-600'
                        : 'text-slate-400 group-hover:text-slate-600'
                      }`}
                  />
                  <span className="text-sm font-semibold leading-none">
                    {item.label}
                  </span>
                </div>
                {badge !== null && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-semibold ${isActive
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-600'
                      }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Connected OTAs Live Status Card */}
        <div className="mt-8 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-800">
              Channel Connections
            </span>
            <RefreshCw className="h-3.5 w-3.5 text-emerald-600" />
          </div>
          <div className="space-y-2">
            {['MMT', 'AGODA', 'GOIBIBO', 'BOOKING'].map((key) => {
              const ch = CHANNELS[key];
              return (
                <div
                  key={key}
                  className="flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2 text-slate-600">
                    <span className={`h-2 w-2 rounded-full ${ch.dotClass}`} />
                    <span className="font-medium">{ch.name}</span>
                  </div>
                  <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                    2-Way Sync
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer User & Log Out */}
      <div className="border-t border-slate-200 p-4">
        <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 p-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-xs font-semibold text-white">
            FD
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-slate-800">
              {currentUser?.name || 'Front Desk Manager'}
            </p>
            <p className="flex items-center gap-1 truncate text-[11px] text-slate-500">
              <ShieldCheck className="h-3 w-3 shrink-0 text-emerald-600" />
              Shift: Morning A
            </p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            title="Log Out"
            aria-label="Log Out"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Slide-over Sidebar */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="fixed inset-y-0 left-0 w-72 max-w-[85vw] shadow-xl">
            {renderSidebarContent()}
          </div>
        </div>
      )}
    </>
  );
}
