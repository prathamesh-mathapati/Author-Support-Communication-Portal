'use client';

import React, { useState } from 'react';
import { XIcon, CurrencyRupeeIcon, CheckCircleIcon, SparklesIcon, TrendingUpIcon } from '../Icons.js';
import { BOOKLEAF_KNOWLEDGE_BASE } from '../../lib/knowledgeBase.js';

export default function RoyaltyCalculatorModal({ isOpen, onClose }) {
  const [mrp, setMrp] = useState(399);
  const [copies, setCopies] = useState(100);
  const [platform, setPlatform] = useState('Amazon India');
  const [printCost, setPrintCost] = useState(110);

  if (!isOpen) return null;

  const platformFees = {
    'Amazon India': 0.15, 
    'Flipkart': 0.14,
    'BookLeaf Store': 0.05, 
  };

  const commissionPercent = platformFees[platform] || 0.15;
  const platformCommission = Math.round(mrp * commissionPercent);
  const shippingCharge = platform === 'BookLeaf Store' ? 35 : 45;

  const totalDeductions = printCost + platformCommission + shippingCharge;
  const netProfitPerCopy = Math.max(0, mrp - totalDeductions);
  const authorRoyaltyPerCopy = Math.round(netProfitPerCopy * 0.8);
  const bookleafSharePerCopy = netProfitPerCopy - authorRoyaltyPerCopy;

  const totalAuthorRoyalty = authorRoyaltyPerCopy * copies;

  const printPct = Math.round((printCost / mrp) * 100);
  const platformPct = Math.round((platformCommission / mrp) * 100);
  const shippingPct = Math.round((shippingCharge / mrp) * 100);
  const authorPct = Math.round((authorRoyaltyPerCopy / mrp) * 100);
  const bookleafPct = Math.max(0, 100 - (printPct + platformPct + shippingPct + authorPct));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 overflow-y-auto">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-3xl w-full max-w-xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {}
        <div className="px-6 py-5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between bg-gradient-to-r from-indigo-50/80 via-emerald-50/60 to-transparent dark:from-indigo-950/40 dark:to-zinc-900">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-md shadow-emerald-500/25">
              <CurrencyRupeeIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-zinc-900 dark:text-zinc-100">
                BookLeaf 80/20 Royalty Simulator
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {BOOKLEAF_KNOWLEDGE_BASE.royaltyPolicy.split} • {BOOKLEAF_KNOWLEDGE_BASE.royaltyPolicy.payoutCycle}
              </p>
            </div>
          </div>
          <button
            id="btn-close-royalty-calc-top"
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        {}
        <div className="p-6 space-y-6 overflow-y-auto flex-1 text-xs">
          {}
          <div className="space-y-4 bg-zinc-50 dark:bg-zinc-800/40 p-5 rounded-2xl border border-zinc-200/80 dark:border-zinc-700/60 shadow-2xs">
            <div>
              <div className="flex justify-between font-bold mb-1.5">
                <span className="text-zinc-700 dark:text-zinc-300">Book MRP (Retail Price)</span>
                <span className="text-indigo-600 dark:text-indigo-400 font-mono text-sm font-black">₹{mrp}</span>
              </div>
              <input
                type="range"
                min="199"
                max="899"
                step="10"
                value={mrp}
                onChange={(e) => setMrp(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer h-2 bg-zinc-200 dark:bg-zinc-700 rounded-lg"
              />
            </div>

            <div>
              <div className="flex justify-between font-bold mb-1.5">
                <span className="text-zinc-700 dark:text-zinc-300">Quarterly Copies Sold</span>
                <span className="text-indigo-600 dark:text-indigo-400 font-mono text-sm font-black">{copies} copies</span>
              </div>
              <input
                type="range"
                min="10"
                max="1000"
                step="10"
                value={copies}
                onChange={(e) => setCopies(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer h-2 bg-zinc-200 dark:bg-zinc-700 rounded-lg"
              />
            </div>

            <div>
              <label className="block font-bold text-zinc-700 dark:text-zinc-300 mb-2">
                Sales Channel / Platform
              </label>
              <div className="grid grid-cols-3 gap-2">
                {['Amazon India', 'Flipkart', 'BookLeaf Store'].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPlatform(p)}
                    className={`p-2.5 rounded-xl border text-center font-bold text-xs transition ${
                      platform === p
                        ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 shadow-xs'
                        : 'border-zinc-200 dark:border-zinc-700 text-zinc-500 hover:border-zinc-300'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-[10px] font-bold text-zinc-500 uppercase tracking-wider">
              <span>MRP Proportion Allocation (₹{mrp})</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-mono">{authorPct}% Author Share</span>
            </div>
            <div className="h-4 rounded-full overflow-hidden flex shadow-inner bg-zinc-100 dark:bg-zinc-800">
              <div style={{ width: `${printPct}%` }} className="bg-rose-500 transition-all" title={`Print Cost: ₹${printCost} (${printPct}%)`} />
              <div style={{ width: `${platformPct}%` }} className="bg-amber-500 transition-all" title={`Platform Fee: ₹${platformCommission} (${platformPct}%)`} />
              <div style={{ width: `${shippingPct}%` }} className="bg-sky-500 transition-all" title={`Shipping: ₹${shippingCharge} (${shippingPct}%)`} />
              <div style={{ width: `${authorPct}%` }} className="bg-emerald-500 transition-all" title={`Author Royalty (80%): ₹${authorRoyaltyPerCopy} (${authorPct}%)`} />
              <div style={{ width: `${bookleafPct}%` }} className="bg-indigo-500 transition-all" title={`BookLeaf Share (20%): ₹${bookleafSharePerCopy} (${bookleafPct}%)`} />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-zinc-500 pt-1">
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-rose-500" /> Print</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500" /> Platform</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-sky-500" /> Shipping</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500 font-bold text-emerald-600" /> Author (80%)</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-indigo-500" /> BookLeaf (20%)</span>
            </div>
          </div>

          {}
          <div className="space-y-2 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-4 bg-white dark:bg-zinc-900 shadow-2xs">
            <h4 className="font-black text-zinc-800 dark:text-zinc-200 uppercase tracking-wider text-[10px] pb-1 border-b border-zinc-100 dark:border-zinc-800">
              Formula Breakdown (Per Copy)
            </h4>
            <div className="flex justify-between py-1 text-zinc-600 dark:text-zinc-400">
              <span>Book MRP:</span>
              <span className="font-mono font-bold text-zinc-900 dark:text-zinc-100">₹{mrp}</span>
            </div>
            <div className="flex justify-between py-1 text-zinc-500">
              <span>- Print Cost (Production Unit):</span>
              <span className="font-mono text-rose-500">- ₹{printCost}</span>
            </div>
            <div className="flex justify-between py-1 text-zinc-500">
              <span>- Platform Fee ({platform}):</span>
              <span className="font-mono text-rose-500">- ₹{platformCommission}</span>
            </div>
            <div className="flex justify-between py-1 text-zinc-500">
              <span>- Packaging & Shipping:</span>
              <span className="font-mono text-rose-500">- ₹{shippingCharge}</span>
            </div>
            <div className="flex justify-between py-2 border-t border-dashed border-zinc-200 dark:border-zinc-800 font-extrabold text-zinc-800 dark:text-zinc-200">
              <span>= Net Profit Margin:</span>
              <span className="font-mono text-indigo-600 dark:text-indigo-400">₹{netProfitPerCopy}</span>
            </div>
          </div>

          {}
          <div className="p-6 bg-gradient-to-br from-emerald-500 to-teal-700 text-white rounded-3xl shadow-xl space-y-2 text-center card-elevated">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-100">
              Your 80% Author Royalty for {copies} Copies
            </span>
            <div className="text-3xl sm:text-4xl font-black font-mono tracking-tight">
              ₹{totalAuthorRoyalty.toLocaleString()}
            </div>
            <p className="text-[11px] text-emerald-100 max-w-sm mx-auto leading-relaxed">
              (₹{authorRoyaltyPerCopy}/copy royalty • Disbursed quarterly within 45 days)
            </p>
          </div>
        </div>

        {}
        <div className="px-6 py-4 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50/80 dark:bg-zinc-800/50 flex justify-end">
          <button
            id="btn-close-royalty-calc-bottom"
            onClick={onClose}
            className="px-6 py-2.5 bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-100 text-white dark:text-zinc-900 font-bold rounded-xl text-xs transition shadow-sm"
          >
            Close Simulator
          </button>
        </div>
      </div>
    </div>
  );
}
