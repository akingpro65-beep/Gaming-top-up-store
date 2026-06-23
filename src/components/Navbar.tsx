/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Gamepad2, ShieldCheck, History, Activity } from 'lucide-react';

interface NavbarProps {
  currentTab: 'topup' | 'history' | 'admin';
  setCurrentTab: (tab: 'topup' | 'history' | 'admin') => void;
  serverStatus: 'online' | 'offline' | 'loading';
}

export default function Navbar({ currentTab, setCurrentTab, serverStatus }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-gray-800 bg-gray-950/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand logo */}
        <div id="app-logo" className="flex items-center space-x-3 cursor-pointer" onClick={() => setCurrentTab('topup')}>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-500 shadow-lg shadow-purple-500/20">
            <Gamepad2 className="h-5 w-5 text-white" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-white sm:text-xl">
              CODEX<span className="bg-gradient-to-r from-purple-400 to-indigo-400 bg-clip-text text-transparent font-extrabold">TOPUP</span>
            </span>
            <div className="flex items-center space-x-1">
              <span className="text-[10px] font-medium tracking-widest text-[#a855f7] uppercase">Gaming Recharge Matrix</span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex space-x-1 sm:space-x-2" aria-label="Global">
          <button
            id="nav-tab-topup"
            onClick={() => setCurrentTab('topup')}
            className={`flex items-center space-x-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-all sm:text-sm ${
              currentTab === 'topup'
                ? 'bg-purple-600 text-white shadow-md shadow-purple-600/10'
                : 'text-gray-400 hover:bg-gray-900 hover:text-white'
            }`}
          >
            <Gamepad2 className="h-4 w-4" />
            <span>Store Hub</span>
          </button>

          <button
            id="nav-tab-history"
            onClick={() => setCurrentTab('history')}
            className={`flex items-center space-x-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-all sm:text-sm ${
              currentTab === 'history'
                ? 'bg-purple-600 text-white shadow-md shadow-purple-600/10'
                : 'text-gray-400 hover:bg-gray-900 hover:text-white'
            }`}
          >
            <History className="h-4 w-4" />
            <span>ledger Tracker</span>
          </button>

          <button
            id="nav-tab-admin"
            onClick={() => setCurrentTab('admin')}
            className={`flex items-center space-x-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-all sm:text-sm ${
              currentTab === 'admin'
                ? 'bg-purple-600 text-white shadow-md shadow-purple-600/10'
                : 'text-gray-400 hover:bg-gray-900 hover:text-white'
            }`}
          >
            <Activity className="h-4 w-4" />
            <span>Merchant Console</span>
          </button>
        </nav>

        {/* Right Info: Secure Badging */}
        <div className="hidden items-center space-x-4 md:flex">
          {/* Server Gateway State */}
          <div className="flex items-center space-x-2 rounded-full border border-gray-800 bg-gray-900/50 px-3 py-1 text-xs">
            <span className="relative flex h-2 w-2">
              <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${
                serverStatus === 'online' ? 'bg-emerald-400' : serverStatus === 'loading' ? 'bg-amber-400' : 'bg-red-400'
              }`}></span>
              <span className={`relative inline-flex h-2 w-2 rounded-full ${
                serverStatus === 'online' ? 'bg-emerald-500' : serverStatus === 'loading' ? 'bg-amber-500' : 'bg-red-500'
              }`}></span>
            </span>
            <span className="text-gray-400 font-mono text-[11px]">
              {serverStatus === 'online' ? 'GATEWAY: ONLINE' : serverStatus === 'loading' ? 'CONNECTING...' : 'SSL ERROR'}
            </span>
          </div>

          <div className="flex items-center space-x-1.5 text-xs text-[#a855f7] font-semibold">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span className="text-emerald-400">256-bit SSL</span>
          </div>
        </div>
      </div>
    </header>
  );
}
