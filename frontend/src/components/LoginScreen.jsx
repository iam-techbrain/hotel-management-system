import React, { useState } from 'react';
import { Building2, Lock, UserCheck, ArrowRight, ShieldCheck } from 'lucide-react';
import { HOTEL_INFO } from '../data/mockHotelData';

export default function LoginScreen({ onLogin }) {
  const [staffId, setStaffId] = useState('FD-MANAGER');
  const [password, setPassword] = useState('••••••••');
  const [role, setRole] = useState('Front Desk Manager');

  const handleSubmit = (e) => {
    e.preventDefault();
    onLogin({
      name: role,
      staffId: staffId.trim() || 'FD-MANAGER',
    });
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
        {/* Brand Top */}
        <div className="border-b border-slate-100 bg-slate-50/70 px-6 py-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md shadow-indigo-600/20">
            <Building2 className="h-6 w-6" />
          </div>
          <h1 className="mt-3 text-xl font-bold tracking-tight text-slate-900">
            {HOTEL_INFO.name}
          </h1>
          <p className="mt-1 text-xs font-medium text-slate-500">
            Staff Portal &amp; Channel Manager Sign In
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-6">
          <div>
            <label
              htmlFor="staff-role"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Staff Role
            </label>
            <select
              id="staff-role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            >
              <option value="Front Desk Manager">Front Desk Manager</option>
              <option value="Hotel Owner / Admin">Hotel Owner / Admin</option>
              <option value="Night Shift Reception">Night Shift Reception</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="staff-id"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700"
            >
              <UserCheck className="h-3.5 w-3.5 text-slate-400" />
              Staff ID
            </label>
            <input
              id="staff-id"
              type="text"
              required
              value={staffId}
              onChange={(e) => setStaffId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-medium text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
            />
          </div>

          <div>
            <label
              htmlFor="staff-pin"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700"
            >
              <Lock className="h-3.5 w-3.5 text-slate-400" />
              Password / PIN
            </label>
            <input
              id="staff-pin"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-medium text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
            />
          </div>

          <button
            type="submit"
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition-colors hover:bg-indigo-700"
          >
            <span>Sign In to Dashboard</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="flex items-center justify-center gap-1.5 border-t border-slate-100 bg-slate-50/70 px-6 py-3 text-[11px] font-medium text-slate-500">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
          <span>Authorized Front Desk Access Only</span>
        </div>
      </div>
    </div>
  );
}
