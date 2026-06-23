/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Game } from './types';

export const GAMES_CATALOG: Game[] = [
  {
    id: 'free-fire',
    title: 'Free Fire',
    subtitle: 'Diamond Top Up',
    currencyName: 'Diamonds',
    currencySymbol: '💎',
    themeColor: 'rose',
    accentColor: '#ef4444',
    playerIdPlaceholder: 'e.g., 2847194832',
    playerIdPattern: '^[0-9]{8,12}$',
    playerIdHelp: 'Enter your 8-12 digit numeric game ID, found in the profile page.',
    bundles: [
      { id: 'ff-100', amount: 100, bonus: 10, price: 0.99 },
      { id: 'ff-310', amount: 310, bonus: 35, price: 2.99 },
      { id: 'ff-520', amount: 520, bonus: 60, price: 4.99 },
      { id: 'ff-1060', amount: 1060, bonus: 150, price: 9.99, popular: true },
      { id: 'ff-2180', amount: 2180, bonus: 350, price: 19.99 },
      { id: 'ff-5600', amount: 5600, bonus: 1000, price: 49.99 }
    ]
  },
  {
    id: 'blood-strike',
    title: 'Blood Strike',
    subtitle: 'Gold Top Up',
    currencyName: 'Gold',
    currencySymbol: '🪙',
    themeColor: 'yellow',
    accentColor: '#eab308',
    playerIdPlaceholder: 'e.g., 826009312276',
    playerIdPattern: '^[0-9]{12}$',
    playerIdHelp: 'Enter your 12-digit numeric Blood Strike ID (starts with any number).',
    bundles: [
      { id: 'bs-100', amount: 100, bonus: 10, price: 0.99 },
      { id: 'bs-500', amount: 500, bonus: 60, price: 4.99 },
      { id: 'bs-1000', amount: 1000, bonus: 140, price: 9.99 },
      { id: 'bs-2000', amount: 2000, bonus: 300, price: 19.99, popular: true },
      { id: 'bs-5000', amount: 5000, bonus: 850, price: 49.99 },
      { id: 'bs-10000', amount: 10000, bonus: 2200, price: 99.99 }
    ]
  },
  {
    id: 'pubg-mobile',
    title: 'PUBG Mobile',
    subtitle: 'Unknown Cash (UC)',
    currencyName: 'UC',
    currencySymbol: '🪙',
    themeColor: 'amber',
    accentColor: '#d97706',
    playerIdPlaceholder: 'e.g., 5192847192',
    playerIdPattern: '^[0-9]{9,11}$',
    playerIdHelp: 'Enter your numeric character ID, usually 9-11 digits, visible in your profile menu.',
    bundles: [
      { id: 'pubg-60', amount: 60, bonus: 0, price: 0.99 },
      { id: 'pubg-325', amount: 325, bonus: 25, price: 4.99 },
      { id: 'pubg-660', amount: 660, bonus: 60, price: 9.99, popular: true },
      { id: 'pubg-1800', amount: 1800, bonus: 280, price: 24.99 },
      { id: 'pubg-3850', amount: 3850, bonus: 650, price: 49.99 },
      { id: 'pubg-8100', amount: 8100, bonus: 1500, price: 99.99 }
    ]
  },
  {
    id: 'cod-mobile',
    title: 'Call of Duty: Mobile',
    subtitle: 'CP Points Top Up',
    currencyName: 'CP',
    currencySymbol: '🪙',
    themeColor: 'sky',
    accentColor: '#0ea5e9',
    playerIdPlaceholder: 'e.g., 6729384618293019',
    playerIdPattern: '^[0-9]{15,20}$',
    playerIdHelp: 'Enter your 15-20 digit numeric OpenID, accessible in the legal/privacy settings page.',
    bundles: [
      { id: 'cod-80', amount: 80, bonus: 0, price: 0.99 },
      { id: 'cod-420', amount: 420, bonus: 45, price: 4.99 },
      { id: 'cod-880', amount: 880, bonus: 100, price: 9.99, popular: true },
      { id: 'cod-2400', amount: 2400, bonus: 400, price: 24.99 },
      { id: 'cod-5000', amount: 5000, bonus: 1000, price: 49.99 },
      { id: 'cod-10000', amount: 10000, bonus: 2400, price: 99.99 }
    ]
  }
];

export const MOCK_NICKNAMES = [
  'LegendShadow99',
  'NexusRider',
  'TitanVulkan',
  'AlphaSniper',
  'WickedPhantom',
  'GhostProtocol',
  'MatrixGlitch',
  'HydraVenom',
  'CyberNinja',
  'RazorEdge',
  'ApexElite',
  'VoidDrifter',
  'SolarVortex',
  'FrostBite',
  'SlayerMKII'
];

export function getRandomNickname(playerId: string): string {
  // Check for specific requested player ID updates
  if (playerId === '15604026285') {
    return 'Apro65';
  }
  if (playerId === '10884484902') {
    return 'Dkroyalprinc';
  }
  if (playerId === '826009312276') {
    return 'Dkroyalprinc';
  }

  // Semi-random nickname based on player ID so it's consistent for the same player ID
  let hash = 0;
  for (let i = 0; i < playerId.length; i++) {
    hash = playerId.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % MOCK_NICKNAMES.length;
  return MOCK_NICKNAMES[index];
}

// Convert all USD prices to ETB (Birr) where $1 = 156 ETB with exact overrides for Free Fire as specified
GAMES_CATALOG.forEach((game) => {
  game.bundles.forEach((bundle) => {
    if (game.id === 'free-fire') {
      if (bundle.amount === 100) {
        bundle.price = 275;
      } else if (bundle.amount === 310) {
        bundle.price = 750;
      } else if (bundle.amount === 520) {
        bundle.price = 1260;
      } else if (bundle.amount === 1060) {
        bundle.price = 2650;
      } else if (bundle.amount === 2180) {
        bundle.price = 5500;
      } else if (bundle.amount === 5600) {
        bundle.price = 14300;
      } else {
        bundle.price = Math.round(bundle.price * 156);
      }
    } else {
      bundle.price = Math.round(bundle.price * 156);
    }
  });
});

/**
 * Calculates a dynamic 6-digit passcode that changes every 30 seconds.
 */
export function getCbePasscode(timestamp: number = Date.now()): string {
  const step = Math.floor(timestamp / 30000);
  // deterministic generator based on 30s step
  const hash = Math.abs(Math.sin(step)) * 1000000;
  const code = Math.floor(100000 + (hash % 900000));
  return code.toString();
}

