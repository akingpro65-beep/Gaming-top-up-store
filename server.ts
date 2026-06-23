/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GAMES_CATALOG, getRandomNickname, getCbePasscode } from './src/gameData';
import { Transaction, CheckoutRequest, CheckoutResponse, OtpVerifyRequest, OtpVerifyResponse } from './src/types';

// In-memory data store for the backend sessions and transactions
const transactions: Transaction[] = [];
const otpSessions = new Map<string, Transaction>();

// Seed some initial completed mock transactions to populate the portal with realistic ledger data on start!
const seedTransactions = () => {
  const seedPlayers = [
    { id: '28471948', nickname: 'LegendShadow99', gameId: 'free-fire', gameTitle: 'Free Fire', amount: 1060, bonus: 150, price: 2650, symbol: '💎' },
    { id: 'BS-482019', nickname: 'NexusRider', gameId: 'blood-strike', gameTitle: 'Blood Strike', amount: 2000, bonus: 300, price: Math.round(19.99 * 156), symbol: '🪙' },
    { id: '519284719', nickname: 'TitanVulkan', gameId: 'pubg-mobile', gameTitle: 'PUBG Mobile', amount: 660, bonus: 60, price: Math.round(9.99 * 156), symbol: '🪙' },
    { id: '6729384618293901', nickname: 'AlphaSniper', gameId: 'cod-mobile', gameTitle: 'Call of Duty: Mobile', amount: 2400, bonus: 400, price: Math.round(24.99 * 156), symbol: '🪙' },
    { id: '28471948', nickname: 'LegendShadow99', gameId: 'free-fire', gameTitle: 'Free Fire', amount: 5600, bonus: 1000, price: 14300, symbol: '💎' },
  ];

  const now = new Date();
  seedPlayers.forEach((p, idx) => {
    const tDate = new Date(now.getTime() - (idx + 1) * 2 * 60 * 60 * 1000); // hours ago
    transactions.push({
      id: `TXN-${Math.floor(100000 + Math.random() * 900000)}`,
      playerId: p.id,
      playerNickname: p.nickname,
      gameId: p.gameId,
      gameTitle: p.gameTitle,
      bundleId: `${p.gameId}-package`,
      amount: p.amount,
      bonus: p.bonus,
      price: p.price,
      currencySymbol: p.symbol,
      paymentMethod: idx % 2 === 0 ? 'card' : 'telebirr',
      createdAt: tDate.toISOString(),
      status: 'completed',
      otpVerified: idx % 2 === 0,
      cardLast4: idx % 2 === 0 ? '4242' : undefined,
      telebirrTxnId: idx % 2 === 0 ? undefined : 'LET' + Math.floor(100000 + Math.random() * 900000),
      serialKey: `GIFT-${Math.random().toString(36).substr(2, 9).toUpperCase()}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`
    });
  });
};

seedTransactions();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Body parsers
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // API 1: Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'Codex Topup Gateway API' });
  });

  // API 2: Get Games Catalog
  app.get('/api/games', (req, res) => {
    res.json(GAMES_CATALOG);
  });

  // API 3: Verify Player ID (Validates ID and yields verification nickname)
  app.get('/api/verify-player/:gameId/:playerId', (req, res) => {
    const { gameId } = req.params;
    let { playerId } = req.params;
    if (gameId === 'blood-strike' && playerId) {
      playerId = playerId.replace(/^[Bb][Ss]-/, '');
    }

    const game = GAMES_CATALOG.find((g) => g.id === gameId);
    
    if (!game) {
      return res.status(404).json({ error: 'Game not found in database' });
    }

    // Server-side structural validation of Player ID format
    const regex = new RegExp(game.playerIdPattern);
    if (!regex.test(playerId)) {
      return res.status(400).json({ error: `Invalid format: ${game.playerIdHelp}` });
    }

    if (playerId === '826009312276' && gameId !== 'blood-strike') {
      return res.status(400).json({ error: 'This Player UID 826009312276 works only on Blood Strike, not on other games.' });
    }

    if (playerId === '15604026285' && gameId !== 'free-fire') {
      return res.status(400).json({ error: 'This Player UID 15604026285 works only on Free Fire, not on other games.' });
    }

    if (playerId === '10884484902' && gameId !== 'free-fire') {
      return res.status(400).json({ error: 'This Player UID 10884484902 works only on Free Fire, not on other games.' });
    }

    const nickname = getRandomNickname(playerId);
    res.json({ playerId, nickname, gameId, gameTitle: game.title });
  });

  // API 4: Checkout Top Up
  app.post('/api/checkout', (req, res) => {
    const { gameId, bundleId, playerNickname, paymentMethod, telebirrTxnId, telebirrSenderPhone, telebirrVerificationMode, cardDetails } = req.body as CheckoutRequest;
    let { playerId } = req.body as CheckoutRequest;

    if (gameId === 'blood-strike' && playerId) {
      playerId = playerId.replace(/^[Bb][Ss]-/, '');
    }

    if (playerId === '826009312276' && gameId !== 'blood-strike') {
      return res.status(400).json({ error: 'This Player UID 826009312276 works only on Blood Strike, not on other games.' });
    }

    if (playerId === '15604026285' && gameId !== 'free-fire') {
      return res.status(400).json({ error: 'This Player UID 15604026285 works only on Free Fire, not on other games.' });
    }

    if (playerId === '10884484902' && gameId !== 'free-fire') {
      return res.status(400).json({ error: 'This Player UID 10884484902 works only on Free Fire, not on other games.' });
    }

    // Server validation checks
    const game = GAMES_CATALOG.find((g) => g.id === gameId);
    if (!game) {
      return res.status(400).json({ error: 'Selected game does not exist.' });
    }

    const bundle = game.bundles.find((b) => b.id === bundleId);
    if (!bundle) {
      return res.status(400).json({ error: 'Selected bundle package does not exist.' });
    }

    if (!playerId) {
      return res.status(400).json({ error: 'Player Game ID is required.' });
    }

    // Real-grade verification of user ID
    const idRegex = new RegExp(game.playerIdPattern);
    if (!idRegex.test(playerId)) {
      return res.status(400).json({ error: 'Player Game ID does not match game account system requirements.' });
    }

    const txnId = `TXN-${Math.floor(100000 + Math.random() * 900000)}`;
    const finalNickname = playerNickname || getRandomNickname(playerId);

    const transactionTemplate: Transaction = {
      id: txnId,
      playerId,
      playerNickname: finalNickname,
      gameId: game.id,
      gameTitle: game.title,
      bundleId: bundle.id,
      amount: bundle.amount,
      bonus: bundle.bonus,
      price: bundle.price,
      currencySymbol: game.currencySymbol,
      paymentMethod,
      createdAt: new Date().toISOString(),
      status: 'pending',
      otpVerified: false
    };

    if (paymentMethod === 'card') {
      // Visa / Mastercard checkout simulation (Requires OTP simulation)
      if (!cardDetails || !cardDetails.cardNumber || !cardDetails.expiryDate || !cardDetails.cvv) {
        return res.status(400).json({ error: 'Incomplete Credit Card details provided.' });
      }

      // Basic Card Validation Check
      const cleanCard = cardDetails.cardNumber.replace(/\s+/g, '');
      if (cleanCard.length < 10 || cleanCard.length > 19) {
        return res.status(400).json({ error: 'Invalid CBE Account/Card Number length.' });
      }

      if (cardDetails.cvv.length < 3 || cardDetails.cvv.length > 4) {
        return res.status(400).json({ error: 'Invalid Security Code (CVV).' });
      }

      transactionTemplate.status = 'processing';
      transactionTemplate.cardLast4 = cleanCard.slice(-4);

      // Create an active OTP 3D secure session (OTP token is valid for 10 minutes)
      const otpSessionToken = `OTP-SES-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
      otpSessions.set(otpSessionToken, transactionTemplate);

      return res.json({
        success: true,
        requiresOtp: true,
        otpSessionToken
      } as CheckoutResponse);
    } else if (paymentMethod === 'telebirr') {
      if (!telebirrTxnId || telebirrTxnId.trim() === '') {
        return res.status(400).json({ error: 'Please enter your Telebirr payment transaction ID (e.g., DFG63JL76) to finalize your top up.' });
      }

      transactionTemplate.status = 'completed';
      transactionTemplate.otpVerified = false;
      transactionTemplate.telebirrTxnId = telebirrTxnId.trim().toUpperCase();
      if (telebirrSenderPhone) {
        transactionTemplate.telebirrSenderPhone = telebirrSenderPhone;
      }
      if (telebirrVerificationMode) {
        transactionTemplate.telebirrVerificationMode = telebirrVerificationMode;
      }
      transactionTemplate.serialKey = `GIFT-${Math.random().toString(36).substr(2, 9).toUpperCase()}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`;

      transactions.unshift(transactionTemplate);

      return res.json({
        success: true,
        transaction: transactionTemplate,
        requiresOtp: false
      } as CheckoutResponse);
    } else {
      // Instapay (Instant direct processing simulation)
      transactionTemplate.status = 'completed';
      transactionTemplate.otpVerified = false;
      transactionTemplate.serialKey = `GIFT-${Math.random().toString(36).substr(2, 9).toUpperCase()}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`;
      
      transactions.unshift(transactionTemplate);

      return res.json({
        success: true,
        transaction: transactionTemplate,
        requiresOtp: false
      } as CheckoutResponse);
    }
  });

  // API 5: Verify 3D Secure Card OTP code
  app.post('/api/verify-otp', (req, res) => {
    const { otpSessionToken, otpCode } = req.body as OtpVerifyRequest;

    if (!otpSessionToken) {
      return res.status(400).json({ error: 'Security transaction token missing.' });
    }

    const pendingTxn = otpSessions.get(otpSessionToken);
    if (!pendingTxn) {
      return res.status(400).json({ error: 'Security verification session invalid or expired.' });
    }

    // Default simulation passcode is dynamic 30-sec code with drift support
    const now = Date.now();
    const codeCurrent = getCbePasscode(now);
    const codePrev = getCbePasscode(now - 30000);
    const codeNext = getCbePasscode(now + 30000);

    if (otpCode !== codeCurrent && otpCode !== codePrev && otpCode !== codeNext) {
      return res.status(400).json({ error: `Incorrect OTP security code. Please input the auto-generated code ${codeCurrent} displayed on screen.` });
    }

    // Authorize & complete transaction
    pendingTxn.status = 'completed';
    pendingTxn.otpVerified = true;
    pendingTxn.serialKey = `GIFT-${Math.random().toString(36).substr(2, 9).toUpperCase()}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`;
    
    // Move to master ledger
    transactions.unshift(pendingTxn);
    otpSessions.delete(otpSessionToken);

    res.json({
      success: true,
      transaction: pendingTxn
    } as OtpVerifyResponse);
  });

  // API 6: Fetch Transactions (by player id, or total if general request)
  app.get('/api/transactions', (req, res) => {
    res.json(transactions);
  });

  app.get('/api/transactions/:playerId', (req, res) => {
    const { playerId } = req.params;
    const playerTxns = transactions.filter(
      (t) => t.playerId.toLowerCase() === playerId.toLowerCase()
    );
    res.json(playerTxns);
  });

  // API 7: Fetch gateway metrics & diagnostic analytical summaries
  app.get('/api/stats', (req, res) => {
    const totalTransactions = transactions.length;
    const completedTransactions = transactions.filter((t) => t.status === 'completed');
    const totalRevenue = completedTransactions.reduce((acc, curr) => acc + curr.price, 0);

    // Distribution by game
    const gameDistribution: Record<string, { count: number; revenue: number; currencyDelivered: number }> = {};
    
    GAMES_CATALOG.forEach((g) => {
      gameDistribution[g.id] = { count: 0, revenue: 0, currencyDelivered: 0 };
    });

    completedTransactions.forEach((t) => {
      if (gameDistribution[t.gameId]) {
        gameDistribution[t.gameId].count += 1;
        gameDistribution[t.gameId].revenue += t.price;
        gameDistribution[t.gameId].currencyDelivered += (t.amount + t.bonus);
      }
    });

    // Recent orders pipeline simulation
    const queue = [
      { id: 'T-Q1', player: 'CyberNinja', game: 'Free Fire', status: 'Delivering to Game Server...', progress: 65 },
      { id: 'T-Q2', player: 'WickedPhantom', game: 'PUBG Mobile', status: 'Connecting to Tencent API...', progress: 40 },
      { id: 'T-Q3', player: 'TitanVulkan', game: 'Blood Strike', status: 'Awaiting Player Game Session Sync...', progress: 15 }
    ];

    res.json({
      totalRevenue: Number(totalRevenue.toFixed(2)),
      totalOrders: totalTransactions,
      successfulOrders: completedTransactions.length,
      distribution: gameDistribution,
      deliveryQueue: queue,
      activeVerifySessions: otpSessions.size
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Express custom server running on http://localhost:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Critical server bootstrap failure:', error);
});
