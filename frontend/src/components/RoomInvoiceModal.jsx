import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  Printer,
  Receipt,
  Building2,
  CheckCircle2,
  CreditCard,
} from 'lucide-react';
import {
  HOTEL_INFO,
  TODAY_ISO,
  formatINR,
  formatShortDate,
} from '../data/mockHotelData';
import { ChannelBadge, PaymentStatusBadge } from './ChannelBadge';

export default function RoomInvoiceModal({
  booking,
  room,
  onClose,
  onMarkPaid,
}) {
  const [foodCharges, setFoodCharges] = useState(0);
  const [extraCharges, setExtraCharges] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [includeGst, setIncludeGst] = useState(true);

  useEffect(() => {
    if (booking) {
      setFoodCharges(0);
      setExtraCharges(0);
      setDiscount(0);
      setIncludeGst(true);
    }
  }, [booking]);

  const totals = useMemo(() => {
    if (!booking) {
      return {
        roomTotal: 0,
        perNightRate: 0,
        subtotal: 0,
        cgst: 0,
        sgst: 0,
        totalGst: 0,
        grandTotal: 0,
      };
    }

    const roomTotal = booking.amount || 0;
    const perNightRate =
      room?.pricePerNight ||
      (booking.nights > 0 ? Math.round(roomTotal / booking.nights) : roomTotal);

    const food = Math.max(0, Number(foodCharges) || 0);
    const extras = Math.max(0, Number(extraCharges) || 0);
    const disc = Math.max(0, Number(discount) || 0);

    const subtotal = Math.max(0, roomTotal + food + extras - disc);
    const cgst = includeGst ? Math.round(subtotal * 0.06) : 0;
    const sgst = includeGst ? Math.round(subtotal * 0.06) : 0;
    const totalGst = cgst + sgst;
    const grandTotal = subtotal + totalGst;

    return {
      roomTotal,
      perNightRate,
      food,
      extras,
      disc,
      subtotal,
      cgst,
      sgst,
      totalGst,
      grandTotal,
    };
  }, [booking, room, foodCharges, extraCharges, discount, includeGst]);

  if (!booking) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="no-print fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="invoice-printable relative z-10 max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Top Modal Action Bar (hidden on print) */}
        <div className="no-print flex items-center justify-between border-b border-slate-200 bg-slate-50 px-6 py-3.5">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Receipt className="h-4.5 w-4.5 text-indigo-600" />
            <span>Room Bill &amp; Tax Invoice</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700"
            >
              <Printer className="h-3.5 w-3.5" />
              Print / Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
              aria-label="Close invoice"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Printable Invoice Content */}
        <div className="space-y-6 p-6 sm:p-8">
          {/* Hotel & Invoice Meta Header */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white">
                <Building2 className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-lg font-bold tracking-tight text-slate-900">
                  {HOTEL_INFO.name}
                </h2>
                <p className="text-xs text-slate-500">
                  Tax Invoice • GSTIN: 29AABCD1234E1Z5
                </p>
              </div>
            </div>

            <div className="text-left sm:text-right">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Invoice Number
              </p>
              <p className="font-mono text-sm font-bold text-slate-900">
                INV-{booking.id}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                Date: {formatShortDate(TODAY_ISO)} 2026
              </p>
            </div>
          </div>

          {/* Guest & Stay Summary */}
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Billed To
              </p>
              <p className="mt-1 text-sm font-bold text-slate-900">
                {booking.guestName}
              </p>
              <p className="text-xs text-slate-600">{booking.phone}</p>
              <div className="mt-2">
                <ChannelBadge
                  channelKey={booking.channel}
                  sourceLabel={booking.sourceLabel}
                />
              </div>
            </div>

            <div className="space-y-1 sm:text-right">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Stay Details
              </p>
              <p className="text-sm font-bold text-slate-900">
                Room {booking.roomNumber} — {booking.roomType}
              </p>
              <p className="text-xs text-slate-600">
                {formatShortDate(booking.checkIn)} →{' '}
                {formatShortDate(booking.checkOut)} ({booking.nights}{' '}
                {booking.nights === 1 ? 'Night' : 'Nights'})
              </p>
              <div className="pt-1">
                <PaymentStatusBadge status={booking.paymentStatus} />
              </div>
            </div>
          </div>

          {/* Editable Extra Charges Controls (Hidden on Print) */}
          <div className="no-print rounded-xl border border-indigo-100 bg-indigo-50/40 p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-indigo-950">
                Add Extras / Adjust Bill
              </span>
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={includeGst}
                  onChange={(e) => setIncludeGst(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                Include 12% GST (6% CGST + 6% SGST)
              </label>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="bill-food"
                  className="mb-1 block text-[11px] font-semibold text-slate-600"
                >
                  Food &amp; Room Service (₹)
                </label>
                <input
                  id="bill-food"
                  type="number"
                  min={0}
                  step={50}
                  value={foodCharges}
                  onChange={(e) => setFoodCharges(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="bill-extras"
                  className="mb-1 block text-[11px] font-semibold text-slate-600"
                >
                  Laundry / Extra Bed (₹)
                </label>
                <input
                  id="bill-extras"
                  type="number"
                  min={0}
                  step={50}
                  value={extraCharges}
                  onChange={(e) => setExtraCharges(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="bill-discount"
                  className="mb-1 block text-[11px] font-semibold text-slate-600"
                >
                  Discount (₹)
                </label>
                <input
                  id="bill-discount"
                  type="number"
                  min={0}
                  step={50}
                  value={discount}
                  onChange={(e) => setDiscount(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Itemized Folio Table */}
          <div className="overflow-hidden rounded-xl border border-slate-200">
            <table className="w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Description
                  </th>
                  <th className="px-4 py-2.5 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Qty / Rate
                  </th>
                  <th className="px-4 py-2.5 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white text-xs">
                <tr>
                  <td className="px-4 py-3 font-semibold text-slate-900">
                    Room Tariff — Room {booking.roomNumber} ({booking.roomType})
                  </td>
                  <td className="px-4 py-3 text-right text-slate-500">
                    {booking.nights} × {formatINR(totals.perNightRate)}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-slate-900">
                    {formatINR(totals.roomTotal)}
                  </td>
                </tr>

                {totals.food > 0 && (
                  <tr>
                    <td className="px-4 py-2.5 text-slate-700">
                      Food &amp; Room Service
                    </td>
                    <td className="px-4 py-2.5 text-right text-slate-400">—</td>
                    <td className="px-4 py-2.5 text-right font-medium text-slate-900">
                      {formatINR(totals.food)}
                    </td>
                  </tr>
                )}

                {totals.extras > 0 && (
                  <tr>
                    <td className="px-4 py-2.5 text-slate-700">
                      Laundry / Additional Services
                    </td>
                    <td className="px-4 py-2.5 text-right text-slate-400">—</td>
                    <td className="px-4 py-2.5 text-right font-medium text-slate-900">
                      {formatINR(totals.extras)}
                    </td>
                  </tr>
                )}

                {totals.disc > 0 && (
                  <tr>
                    <td className="px-4 py-2.5 text-emerald-700">
                      Front Desk Discount
                    </td>
                    <td className="px-4 py-2.5 text-right text-slate-400">—</td>
                    <td className="px-4 py-2.5 text-right font-medium text-emerald-700">
                      -{formatINR(totals.disc)}
                    </td>
                  </tr>
                )}
              </tbody>

              <tfoot className="border-t border-slate-200 bg-slate-50/70 text-xs">
                <tr>
                  <td colSpan={2} className="px-4 py-2 text-right font-medium text-slate-600">
                    Taxable Subtotal
                  </td>
                  <td className="px-4 py-2 text-right font-semibold text-slate-900">
                    {formatINR(totals.subtotal)}
                  </td>
                </tr>
                {includeGst && (
                  <>
                    <tr>
                      <td colSpan={2} className="px-4 py-1 text-right text-slate-500">
                        CGST (6%)
                      </td>
                      <td className="px-4 py-1 text-right text-slate-700">
                        {formatINR(totals.cgst)}
                      </td>
                    </tr>
                    <tr>
                      <td colSpan={2} className="px-4 py-1 text-right text-slate-500">
                        SGST (6%)
                      </td>
                      <td className="px-4 py-1 text-right text-slate-700">
                        {formatINR(totals.sgst)}
                      </td>
                    </tr>
                  </>
                )}
                <tr className="border-t border-slate-200 bg-slate-100/80">
                  <td colSpan={2} className="px-4 py-3 text-right text-sm font-bold text-slate-900">
                    Grand Total
                  </td>
                  <td className="px-4 py-3 text-right text-base font-bold text-indigo-700">
                    {formatINR(totals.grandTotal)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Payment Action & Footer Note */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="text-[11px] text-slate-400">
              Thank you for staying at {HOTEL_INFO.name}. Computer-generated invoice.
            </p>

            {booking.paymentStatus === 'Pay at Hotel' && (
              <button
                type="button"
                onClick={() => onMarkPaid(booking.id)}
                className="no-print inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-emerald-700"
              >
                <CreditCard className="h-3.5 w-3.5" />
                Mark Bill as Paid
              </button>
            )}

            {booking.paymentStatus === 'Paid' && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
                Settled in Full
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
