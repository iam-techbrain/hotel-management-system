import React from 'react';
import { LogOut } from 'lucide-react';
import { HOTEL_INFO } from '../data/mockHotelData';

export default function Footer({ onNavigateTab, onLogout }) {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 text-xs text-slate-500 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-slate-700">{HOTEL_INFO.name}</span>
          <span className="text-slate-300">•</span>
          <span>© 2026 All rights reserved</span>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => onNavigateTab('dashboard')}
            className="font-medium text-slate-500 transition-colors hover:text-slate-900"
          >
            Dashboard
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('rooms')}
            className="font-medium text-slate-500 transition-colors hover:text-slate-900"
          >
            Rooms List
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('bookings')}
            className="font-medium text-slate-500 transition-colors hover:text-slate-900"
          >
            Bookings
          </button>
          <span className="text-slate-300">|</span>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1 font-semibold text-rose-600 transition-colors hover:text-rose-700"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Log Out</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
