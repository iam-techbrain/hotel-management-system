import React from 'react';
import { Menu, Plus, Calendar, LogOut } from 'lucide-react';
import { HOTEL_INFO } from '../data/mockHotelData';

const DATE_FILTERS = [
  { id: 'today', label: 'Today' },
  { id: '7days', label: 'Last 7 Days' },
  { id: 'month', label: 'This Month' },
];

export default function Header({
  onOpenMobileMenu,
  dateFilter,
  onChangeDateFilter,
  onOpenNewBooking,
  onLogout,
}) {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="flex min-h-16 flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
        {/* Left: Mobile Menu + Hotel Identity + Live OTA Badge */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <h1 className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
            {HOTEL_INFO.name}
          </h1>
        </div>

        {/* Right: Quick Date Filter + Primary CTA */}
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <div
            className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1"
            role="group"
            aria-label="Quick Date Filter"
          >
            <Calendar className="ml-2 mr-1.5 hidden h-3.5 w-3.5 text-slate-400 sm:block" />
            {DATE_FILTERS.map((filter) => {
              const active = dateFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => onChangeDateFilter(filter.id)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all sm:px-3 ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-200/80'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onOpenNewBooking}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm shadow-indigo-600/20 transition-all hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1 sm:px-4 sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            <span>New Walk-in Booking</span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
            title="Log Out"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Log Out</span>
          </button>
        </div>
      </div>
    </header>
  );
}
