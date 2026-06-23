/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Game } from '../types';
import { Sparkles, Gamepad2, Play } from 'lucide-react';
import { motion } from 'motion/react';

interface GameSelectorProps {
  games: Game[];
  selectedGameId: string | null;
  onSelectGame: (gameId: string) => void;
}

export default function GameSelector({ games, selectedGameId, onSelectGame }: GameSelectorProps) {
  // Helpers to assign custom cover images or backgrounds
  const getGameStyles = (id: string) => {
    switch (id) {
      case 'free-fire':
        return {
          gradient: 'from-orange-600/30 via-red-600/10 to-transparent',
          border: 'border-orange-500/20 hover:border-orange-500/60',
          activeBorder: 'border-orange-500 ring-2 ring-orange-500/40',
          badge: 'bg-orange-950 text-orange-400 border-orange-500/30',
          button: 'bg-orange-500 hover:bg-orange-600 text-white',
          bannerBg: 'bg-orange-950/40'
        };
      case 'blood-strike':
        return {
          gradient: 'from-yellow-600/30 via-amber-600/10 to-transparent',
          border: 'border-yellow-500/20 hover:border-yellow-500/60',
          activeBorder: 'border-yellow-500 ring-2 ring-yellow-500/40',
          badge: 'bg-yellow-950 text-yellow-400 border-yellow-500/30',
          button: 'bg-yellow-500 hover:bg-yellow-600 text-black',
          bannerBg: 'bg-yellow-950/40'
        };
      case 'pubg-mobile':
        return {
          gradient: 'from-amber-600/30 via-yellow-700/10 to-transparent',
          border: 'border-amber-500/20 hover:border-amber-500/60',
          activeBorder: 'border-amber-500 ring-2 ring-amber-500/40',
          badge: 'bg-amber-950 text-amber-400 border-amber-500/30',
          button: 'bg-amber-500 hover:bg-amber-600 text-black',
          bannerBg: 'bg-amber-950/40'
        };
      case 'cod-mobile':
        return {
          gradient: 'from-sky-600/30 via-blue-600/10 to-transparent',
          border: 'border-sky-500/20 hover:border-sky-500/60',
          activeBorder: 'border-sky-500 ring-2 ring-sky-500/40',
          badge: 'bg-sky-950 text-sky-400 border-sky-500/30',
          button: 'bg-sky-500 hover:bg-sky-600 text-white',
          bannerBg: 'bg-sky-950/40'
        };
      default:
        return {
          gradient: 'from-purple-600/30 via-indigo-600/10 to-transparent',
          border: 'border-purple-500/20 hover:border-purple-500/60',
          activeBorder: 'border-purple-500 ring-2 ring-purple-500/40',
          badge: 'bg-purple-950 text-purple-400 border-purple-500/30',
          button: 'bg-purple-500 hover:bg-purple-600 text-white',
          bannerBg: 'bg-purple-950/40'
        };
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center md:text-left">
        <h2 className="flex items-center justify-center text-xl font-bold tracking-tight text-white md:justify-start sm:text-2xl">
          <Sparkles className="mr-2 h-5 w-5 text-purple-400" />
          Select Game Title
        </h2>
        <p className="mt-1 text-sm text-gray-400">
          Choose a verified publisher game below to initiate automated instant recharge.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {games.map((game, idx) => {
          const styles = getGameStyles(game.id);
          const isSelected = selectedGameId === game.id;

          return (
            <motion.div
              key={game.id}
              id={`game-card-${game.id}`}
              onClick={() => onSelectGame(game.id)}
              className={`relative overflow-hidden rounded-2xl border bg-gray-900/60 p-5 transition-all duration-300 hover:scale-[1.02] cursor-pointer flex flex-col justify-between h-[230px] ${
                isSelected ? styles.activeBorder : styles.border
              }`}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.08 }}
            >
              {/* Card visual ambient background glow */}
              <div className={`absolute inset-0 bg-gradient-to-b ${styles.gradient} pointer-events-none`} />

              {/* Top Row: Game Badge / Currency */}
              <div className="relative z-10 flex items-center justify-between">
                <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold tracking-wider uppercase ${styles.badge}`}>
                  Instant
                </span>
                <span className="text-sm font-semibold text-gray-300 flex items-center space-x-1 font-mono">
                  <span>{game.currencySymbol}</span>
                  <span>{game.currencyName}</span>
                </span>
              </div>

              {/* Middle Row: Titles */}
              <div className="relative z-10 mt-6 flex-grow flex flex-col justify-end">
                <div className={`w-10 h-10 rounded-xl ${styles.bannerBg} border border-white/5 flex items-center justify-center mb-3 text-white`}>
                  <Gamepad2 className="h-5 w-5" style={{ color: game.accentColor }} />
                </div>
                <h3 className="text-lg font-bold tracking-tight text-white">
                  {game.title}
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  {game.subtitle}
                </p>
              </div>

              {/* Bottom Row: Call to Action */}
              <div className="relative z-10 mt-4 flex items-center justify-between pt-3 border-t border-gray-800/50">
                <span className="text-[11px] text-gray-500 font-mono">ID VERIFICATION DIRECT</span>
                <div
                  className={`flex h-7 w-7 items-center justify-center rounded-full transition-transform ${styles.button} ${
                    isSelected ? 'scale-110' : ''
                  }`}
                >
                  <Play className="h-3 w-3 fill-current ml-0.5" />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
