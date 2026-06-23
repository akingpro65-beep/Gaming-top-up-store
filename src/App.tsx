/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Gamepad2,
  ShieldCheck,
  History,
  Activity,
  Sparkles,
  Play,
  ArrowRight,
  User,
  CreditCard,
  Lock,
  Coins,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Search,
  Users,
  Sliders,
  DollarSign,
  TrendingUp,
  Inbox,
  Smartphone,
  Copy,
  Plus,
  Landmark
} from 'lucide-react';
import { GAMES_CATALOG, getCbePasscode } from './gameData';
import { Game, GameBundle, Transaction } from './types';

const freeFireBg = '/src/assets/images/free_fire_bg_1782156333410.jpg';
const bloodStrikeBg = '/src/assets/images/blood_strike_bg_1782156523818.jpg';
const pubgMobileBg = '/src/assets/images/pubg_mobile_bg_1782156678809.jpg';
const codMobileBg = '/src/assets/images/cod_mobile_bg_1782156814442.jpg';

export default function App() {
  // Navigation & View States
  const [currentTab, setCurrentTab] = useState<'store' | 'ledger' | 'metrics'>('store');
  const [selectedGame, setSelectedGame] = useState<Game>(GAMES_CATALOG[0]);
  const [selectedBundle, setSelectedBundle] = useState<GameBundle>(GAMES_CATALOG[0].bundles[3]); // Default popular

  // Input States
  const [playerId, setPlayerId] = useState('');
  const [validatedPlayer, setValidatedPlayer] = useState<{ id: string; nickname: string } | null>(null);
  const [validationError, setValidationError] = useState('');
  const [isValidating, setIsValidating] = useState(false);
  const [isEditingNickname, setIsEditingNickname] = useState(false);
  const [tempNickname, setTempNickname] = useState('');

  const saveCustomNickname = () => {
    if (tempNickname.trim() && validatedPlayer) {
      setValidatedPlayer({
        ...validatedPlayer,
        nickname: tempNickname.trim()
      });
    }
    setIsEditingNickname(false);
  };

  // checkout states
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'telebirr' | 'instapay'>('card');
  const [cbeOption, setCbeOption] = useState<'transfer' | 'card'>('transfer');
  const [cardNo, setCardNo] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardName, setCardName] = useState('');
  const [telebirrTxnId, setTelebirrTxnId] = useState('');
  const [telebirrSenderPhone, setTelebirrSenderPhone] = useState('');
  const [telebirrVerificationMode, setTelebirrVerificationMode] = useState<'manual' | 'sms_parse' | 'sms_otp'>('manual');
  const [telebirrSmsText, setTelebirrSmsText] = useState('');
  const [telebirrOtpCode, setTelebirrOtpCode] = useState('');
  const [telebirrOtpSent, setTelebirrOtpSent] = useState(false);
  const [telebirrSendingOtp, setTelebirrSendingOtp] = useState(false);
  const [telebirrOtpVerified, setTelebirrOtpVerified] = useState(false);
  const [telebirrOtpError, setTelebirrOtpError] = useState('');
  const [telebirrActiveOtp, setTelebirrActiveOtp] = useState('123456');
  const [telebirrOtpTimeLeft, setTelebirrOtpTimeLeft] = useState(15);
  const [telebirrParserStatus, setTelebirrParserStatus] = useState<{ status: 'idle' | 'success' | 'error'; message: string }>({ status: 'idle', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');

  // OTP Verification States (3D Secure validation)
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otpSessionToken, setOtpSessionToken] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpError, setOtpError] = useState('');

  // Active Completed Transaction details
  const [completedTxn, setCompletedTxn] = useState<Transaction | null>(null);

  // Bonus Deals & Promos State
  const [promoCodeMode, setPromoCodeMode] = useState(false);
  const [razerGoldPromo, setRazerGoldPromo] = useState(false); // +15% dynamic reward

  // Ledger States
  const [transactionsList, setTransactionsList] = useState<Transaction[]>([]);
  const [ledgerSearch, setLedgerSearch] = useState('');
  const [ledgerFilter, setLedgerFilter] = useState<'all' | 'free-fire' | 'pubg-mobile' | 'blood-strike' | 'cod-mobile'>('all');
  const [isRefreshingLedger, setIsRefreshingLedger] = useState(false);

  // Live Gateway Metrics State
  const [merchantStats, setMerchantStats] = useState<any>({
    totalRevenue: 201.95,
    totalOrders: 5,
    successfulOrders: 5,
    distribution: {},
    deliveryQueue: [],
    activeVerifySessions: 0
  });

  // Toast / Status banner info
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Dynamic CBE OTP Passcode state & cycle (refreshes every 30 seconds)
  const [currentCbePasscode, setCurrentCbePasscode] = useState(getCbePasscode());
  const [cbeTimeRemaining, setCbeTimeRemaining] = useState(30 - Math.floor((Date.now() % 30000) / 1000));

  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      setCurrentCbePasscode(getCbePasscode(now));
      setCbeTimeRemaining(30 - Math.floor((now % 30000) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Fetch games, transactions, metrics from our robust Node-express backend
  const fetchTransactions = async (silently = false) => {
    if (!silently) setIsRefreshingLedger(true);
    try {
      const res = await fetch('/api/transactions');
      if (res.ok) {
        const data = await res.json();
        setTransactionsList(data);
      }
    } catch (e) {
      console.error('Failed to grab backend transactions list:', e);
    } finally {
      if (!silently) setIsRefreshingLedger(false);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/stats');
      if (res.ok) {
        const data = await res.json();
        setMerchantStats(data);
      }
    } catch (e) {
      console.error('Failed to trigger dashboard telemetry lookup:', e);
    }
  };

  // Sync state on load
  useEffect(() => {
    fetchTransactions(true);
    fetchStats();
    // Refresh stats every 6 seconds to update backend dynamic delivery progress queue simulation
    const interval = setInterval(() => {
      fetchStats();
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  // Update selected bundle if current game changes
  const handleGameSelect = (game: Game) => {
    setSelectedGame(game);
    // Auto restore default popular bundle
    const popular = game.bundles.find((b) => b.popular) || game.bundles[0];
    setSelectedBundle(popular);
    // Clear validation states
    setPlayerId('');
    setValidatedPlayer(null);
    setValidationError('');
    setCheckoutError('');
  };

  // Run dynamic Player ID Verification from backend API
  const handleVerifyPlayerId = async () => {
    let checkedPlayerId = playerId.trim();
    if (selectedGame.id === 'blood-strike') {
      checkedPlayerId = checkedPlayerId.replace(/^[Bb][Ss]-/, '');
      if (checkedPlayerId !== playerId) {
        setPlayerId(checkedPlayerId);
      }
    }

    if (!checkedPlayerId) {
      setValidationError('Please input your Account Game ID.');
      return;
    }

    if (checkedPlayerId === '826009312276' && selectedGame.id !== 'blood-strike') {
      setValidationError('This Player UID 826009312276 works only on Blood Strike, not on other games.');
      return;
    }

    if (checkedPlayerId === '15604026285' && selectedGame.id !== 'free-fire') {
      setValidationError('This Player UID 15604026285 works only on Free Fire, not on other games.');
      return;
    }

    if (checkedPlayerId === '10884484902' && selectedGame.id !== 'free-fire') {
      setValidationError('This Player UID 10884484902 works only on Free Fire, not on other games.');
      return;
    }

    setIsValidating(true);
    setValidationError('');
    setValidatedPlayer(null);

    try {
      const res = await fetch(`/api/verify-player/${selectedGame.id}/${encodeURIComponent(checkedPlayerId)}`);
      const data = await res.json();

      if (!res.ok) {
        setValidationError(data.error || 'Account search yielded zero registers.');
      } else {
        setValidatedPlayer({ id: data.playerId, nickname: data.nickname });
        showToast(`Account confirmed: @${data.nickname}`);
      }
    } catch (err) {
      setValidationError('Failed to establish connection to publisher server.');
    } finally {
      setIsValidating(false);
    }
  };

  // Telebirr SMS verification helper functions
  const handleSendTelebirrOtp = () => {
    if (!telebirrSenderPhone.trim() || telebirrSenderPhone.length < 9) {
      setTelebirrOtpError('Please enter a valid Telebirr Phone Number / Payment Address first.');
      return;
    }
    setTelebirrOtpError('');
    setTelebirrSendingOtp(true);
    setTelebirrOtpSent(false);

    // Simulate OTP delivery delay over cellular networks
    setTimeout(() => {
      const generatedCode = Math.floor(100000 + Math.random() * 900000).toString();
      setTelebirrActiveOtp(generatedCode);
      setTelebirrOtpTimeLeft(15);
      setTelebirrSendingOtp(false);
      setTelebirrOtpSent(true);
      showToast('SMS verification passcode sent successfully.');
    }, 1200);
  };

  const handleVerifyTelebirrOtp = () => {
    if (telebirrOtpCode === telebirrActiveOtp) {
      setTelebirrOtpVerified(true);
      setTelebirrOtpError('');
      showToast('Payment Address authenticated successfully.');
    } else {
      setTelebirrOtpError(`Incorrect SMS passcode. Please check the current active 15s rotating code.`);
    }
  };

  // Automated 15-second OTP rotation effect
  useEffect(() => {
    if (!telebirrOtpSent || telebirrOtpVerified) {
      return;
    }

    const interval = setInterval(() => {
      setTelebirrOtpTimeLeft((prev) => {
        if (prev <= 1) {
          const freshOtp = Math.floor(100000 + Math.random() * 900000).toString();
          setTelebirrActiveOtp(freshOtp);
          showToast(`Telebirr SMS OTP code rotated.`);
          return 15;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [telebirrOtpSent, telebirrOtpVerified]);

  const handleSmsParse = (text: string) => {
    setTelebirrSmsText(text);
    if (!text.trim()) {
      setTelebirrParserStatus({ status: 'idle', message: '' });
      return;
    }

    // Parse the pasted input
    const txnRegex = /(?:transaction\s*id:?|txn\s*(?:id)?|reference|ref:?)\s*([A-Z0-9]{8,15})/i;
    let foundTxn = '';
    const match = text.match(txnRegex);
    if (match) {
      foundTxn = match[1].toUpperCase();
    } else {
      const backupRegex = /\b([MFR]T[A-Z0-9]{7,12}|[A-Z0-9]{9,14})\b/;
      const backupMatch = text.match(backupRegex);
      if (backupMatch) {
         foundTxn = backupMatch[1].toUpperCase();
      }
    }

    // Parse amount
    const amountRegex = /(?:birr|etb)\s*([\d,]+(?:\.\d{2})?)/i;
    const amountMatch = text.match(amountRegex);
    const foundAmount = amountMatch ? parseFloat(amountMatch[1].replace(/,/g, '')) : null;

    // Parse phone / address
    const phoneRegex = /(09\d{8}|\+2519\d{8})/i;
    const phoneMatch = text.match(phoneRegex);
    let foundPhone = phoneMatch ? phoneMatch[0] : '';

    if (foundTxn) {
      setTelebirrTxnId(foundTxn);
      if (foundPhone) setTelebirrSenderPhone(foundPhone);
      
      let msg = `Successfully Extracted! Transaction ID: ${foundTxn}`;
      if (foundAmount) msg += `, Amount: ${foundAmount} ETB`;
      if (foundPhone) msg += `, Payment Address: ${foundPhone}`;
      
      setTelebirrParserStatus({
        status: 'success',
        message: msg
      });
    } else {
      setTelebirrParserStatus({
        status: 'error',
        message: 'Could not find a valid Telebirr Transaction ID reference. Please enter manually or check template spacing.'
      });
    }
  };

  // Process checkout request
  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError('');

    if (!validatedPlayer) {
      setCheckoutError('Please verify your Player Game ID before proceeding with recharge.');
      return;
    }

    if (paymentMethod === 'telebirr') {
      if (telebirrVerificationMode === 'sms_otp' && !telebirrOtpVerified) {
        setCheckoutError('Please send and verify the SMS OTP code to authenticate your Payment Address (phone number).');
        return;
      }
      if (!telebirrTxnId.trim()) {
        setCheckoutError('Please enter your Telebirr payment transaction ID (e.g., DFG63JL76).');
        return;
      }
    }

    if (paymentMethod === 'card') {
      const cleanNo = cardNo.replace(/\s+/g, '');
      if (cbeOption === 'transfer') {
        if (cleanNo.length > 13) {
          setCheckoutError('Numbers over 13 digits will not work on CBE Bank payment method.');
          return;
        }
      } else {
        if (cleanNo.length > 16) {
          setCheckoutError('More than 16 digit number is not available on CBE card.');
          return;
        }
      }
    }

    setIsSubmitting(true);

    try {
      let submitCardNo = cardNo;
      let submitExpiry = cardExpiry;
      let submitCvv = cardCvv;

      if (paymentMethod === 'card' && cbeOption === 'transfer') {
        const cleanVal = cardNo.replace(/\s+/g, '');
        submitCardNo = cleanVal.padEnd(16, '0').slice(0, 16);
        submitExpiry = cardExpiry || '12/30';
        submitCvv = cardCvv || '123';
      }

      const payload = {
        gameId: selectedGame.id,
        bundleId: selectedBundle.id,
        playerId: validatedPlayer.id,
        playerNickname: validatedPlayer.nickname,
        paymentMethod,
        telebirrTxnId: paymentMethod === 'telebirr' ? telebirrTxnId.trim() : undefined,
        telebirrSenderPhone: paymentMethod === 'telebirr' && telebirrSenderPhone ? telebirrSenderPhone.trim() : undefined,
        telebirrVerificationMode: paymentMethod === 'telebirr' ? telebirrVerificationMode : undefined,
        cardDetails: paymentMethod === 'card' ? {
          cardNumber: submitCardNo,
          expiryDate: submitExpiry,
          cvv: submitCvv,
          cardholderName: cardName
        } : undefined
      };

      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (!res.ok) {
        setCheckoutError(data.error || 'Recharge transaction rejected by processor.');
        setIsSubmitting(false);
      } else {
        if (data.requiresOtp) {
          // Trigger Securing OTP Gateway Modal
          setOtpSessionToken(data.otpSessionToken);
          setShowOtpModal(true);
          setIsSubmitting(false);
        } else {
          // Success direct fulfillment
          setCompletedTxn(data.transaction);
          showToast(`Purchase order processed: ${data.transaction.id}`);
          setIsSubmitting(false);
          // Refresh ledger lists
          fetchTransactions(true);
          fetchStats();
        }
      }
    } catch (err) {
      setCheckoutError('Payment gateway timeout occurred. Try again.');
      setIsSubmitting(false);
    }
  };

  // Confirm verification code
  const handleVerifyOtp = async () => {
    if (!otpCode) {
      setOtpError('Please input the PIN.');
      return;
    }
    setOtpError('');

    try {
      const res = await fetch('/api/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ otpSessionToken, otpCode })
      });
      const data = await res.json();

      if (!res.ok) {
        setOtpError(data.error || 'Authentication code failed.');
      } else {
        setShowOtpModal(false);
        setCompletedTxn(data.transaction);
        setOtpCode('');
        showToast('Secure Code Authenticated!');
        fetchTransactions(true);
        fetchStats();
      }
    } catch (err) {
      setOtpError('Security verification timeout.');
    }
  };

  // Helper Toast
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4500);
  };

  // Helper Copy To Clipboard
  const copyValue = (val: string, label: string) => {
    navigator.clipboard.writeText(val);
    showToast(`Copied ${label} to clipboard!`);
  };

  // Trigger automatic validation mock for demo convenience
  const fillSamplePlayerId = () => {
    let mockId = '';
    if (selectedGame.id === 'free-fire') mockId = '2847194832';
    if (selectedGame.id === 'pubg-mobile') mockId = '5192847192';
    if (selectedGame.id === 'blood-strike') mockId = '826009312276';
    if (selectedGame.id === 'cod-mobile') mockId = '6729384618293019';
    setPlayerId(mockId);
  };

  return (
    <div id="sandbox-root" className="min-h-screen w-full bg-slate-950 text-slate-100 font-sans antialiased selection:bg-indigo-500 selection:text-white pb-12 flex flex-col justify-between">
      
      {/* Toast Alert Banner */}
      {toastMessage && (
        <div id="system-toast" className="fixed bottom-6 right-6 z-50 flex items-center space-x-3 bg-indigo-900 border border-indigo-400/50 text-white px-5 py-3.5 rounded-2xl shadow-2xl animate-bounce backdrop-blur-md">
          <Sparkles className="h-5 w-5 text-yellow-400 shrink-0" />
          <span className="text-sm font-medium">{toastMessage}</span>
        </div>
      )}

      {/* HEADER SECTION - Styled with Bento Header layout */}
      <header className="mx-auto w-full max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between bg-slate-900/45 p-5 rounded-3xl border border-slate-800/80 backdrop-blur-sm gap-4">
          
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-gradient-to-tr from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center font-black text-2xl shadow-xl shadow-indigo-500/10 tracking-tighter text-white">
              G
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight text-white leading-none">
                GLITCH<span className="text-indigo-400 font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">PAY</span>
              </h1>
              <p className="text-[10px] uppercase font-bold tracking-widest text-slate-400 mt-1">Multiplayer Gifting Matrix</p>
            </div>
          </div>

          <nav className="flex flex-wrap justify-center items-center gap-1.5 sm:gap-4 text-sm font-medium">
            <button
              onClick={() => { setCurrentTab('store'); setCompletedTxn(null); }}
              className={`px-4 py-2 rounded-xl transition-all ${
                currentTab === 'store'
                  ? 'bg-indigo-600 font-bold text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
              }`}
            >
              Games Hub
            </button>
            <button
              onClick={() => setCurrentTab('ledger')}
              className={`px-4 py-2 rounded-xl transition-all ${
                currentTab === 'ledger'
                  ? 'bg-indigo-600 font-bold text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
              }`}
            >
              Recharge Ledger
            </button>
            <button
              onClick={() => setCurrentTab('metrics')}
              className={`px-4 py-2 rounded-xl transition-all ${
                currentTab === 'metrics'
                  ? 'bg-indigo-600 font-bold text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
              }`}
            >
              Gateway Console
            </button>
          </nav>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-[9px] uppercase tracking-wider font-bold text-slate-500">Gateway Status</p>
              <p className="text-xs font-mono font-bold text-emerald-400 flex items-center justify-end gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse inline-block"></span>
                SSL SECURE
              </p>
            </div>
            <div className="h-8 w-px bg-slate-800 hidden sm:block"></div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-indigo-950 border border-indigo-500/20 flex items-center justify-center text-white font-bold text-xs uppercase shadow-inner">
                US
              </div>
            </div>
          </div>

        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 flex-1">
        
        {currentTab === 'store' && (
          <div className="grid grid-cols-12 gap-6">

            {/* BENTO GRID CELL 1: Recommended Game Spotlight - (Col span 8, Row span 3) */}
            <div className="col-span-12 lg:col-span-8 bg-gradient-to-br from-indigo-950/70 via-indigo-900/20 to-slate-900/80 rounded-3xl p-6 sm:p-8 border border-indigo-500/25 relative overflow-hidden flex flex-col justify-between min-h-[360px]">
              {/* Radial light glow ambient overlay or dynamic background */}
              {selectedGame.id === 'free-fire' ? (
                <div className="absolute inset-0 z-0 overflow-hidden rounded-3xl pointer-events-none">
                  <img
                    src={freeFireBg}
                    alt="Free Fire Background"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover opacity-35 scale-105 transition-all duration-700 select-none pointer-events-none"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-indigo-950/60 to-transparent"></div>
                  <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/40 to-transparent"></div>
                </div>
              ) : selectedGame.id === 'blood-strike' ? (
                <div className="absolute inset-0 z-0 overflow-hidden rounded-3xl pointer-events-none">
                  <img
                    src={bloodStrikeBg}
                    alt="Blood Strike Background"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover opacity-30 scale-105 transition-all duration-700 select-none pointer-events-none"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-indigo-950/60 to-transparent"></div>
                  <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/40 to-transparent"></div>
                </div>
              ) : selectedGame.id === 'pubg-mobile' ? (
                <div className="absolute inset-0 z-0 overflow-hidden rounded-3xl pointer-events-none">
                  <img
                    src={pubgMobileBg}
                    alt="PUBG Mobile Background"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover opacity-30 scale-105 transition-all duration-700 select-none pointer-events-none"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-indigo-950/60 to-transparent"></div>
                  <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/40 to-transparent"></div>
                </div>
              ) : selectedGame.id === 'cod-mobile' ? (
                <div className="absolute inset-0 z-0 overflow-hidden rounded-3xl pointer-events-none">
                  <img
                    src={codMobileBg}
                    alt="Call of Duty Mobile Background"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover opacity-30 scale-105 transition-all duration-700 select-none pointer-events-none"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-indigo-950/60 to-transparent"></div>
                  <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/40 to-transparent"></div>
                </div>
              ) : (
                <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-indigo-500/10 rounded-full blur-[100px] -translate-y-16 translate-x-16 pointer-events-none"></div>
              )}
              
              <div className="relative z-10">
                <span className="bg-indigo-500/20 text-indigo-300 text-[10px] font-black px-3.5 py-1.5 rounded-full uppercase tracking-wider border border-indigo-500/30 flex items-center gap-1.5 w-fit">
                  <Sparkles className="h-3 w-3 text-yellow-400 inline" /> Recommended Campaign
                </span>
                <h2 className="text-4xl sm:text-5xl font-black mt-6 tracking-tight text-white leading-tight">
                  {selectedGame.title}
                </h2>
                <p className="text-slate-300 text-sm sm:text-base mt-2 max-w-lg leading-relaxed">
                  Enter your character ID and claim {selectedGame.currencyName} instantly. Receive direct delivery to your developer in-game inbox with a secure express payment pipeline.
                </p>

                <div className="mt-6 flex flex-wrap gap-2.5">
                  <div className="bg-slate-900/80 border border-slate-800 px-3.5 py-1.5 rounded-xl text-xs font-mono text-slate-300">
                    Publisher: <span className="text-indigo-400 font-bold">Veritas Sync</span>
                  </div>
                  <div className="bg-slate-900/80 border border-slate-800 px-3.5 py-1.5 rounded-xl text-xs font-mono text-slate-300">
                    Fulfillment: <span className="text-emerald-400 font-bold">💎 Instant API Delivery</span>
                  </div>
                  <div className="bg-slate-900/80 border border-slate-800 px-3.5 py-1.5 rounded-xl text-xs font-mono text-slate-300">
                    Gateway: <span className="text-indigo-400 font-bold">Verifiable Cryptography</span>
                  </div>
                </div>
              </div>

              {/* Game selection selector strip INSIDE recommended block */}
              <div className="relative z-10 mt-8 pt-6 border-t border-slate-800/80 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2.5">Switch game catalogue selection:</p>
                  <div className="flex flex-wrap gap-2">
                    {GAMES_CATALOG.map((g) => (
                      <button
                        key={g.id}
                        id={`game-btn-${g.id}`}
                        onClick={() => handleGameSelect(g)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center space-x-1 border ${
                          selectedGame.id === g.id
                            ? 'bg-indigo-600 text-white border-indigo-400'
                            : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-800'
                        }`}
                      >
                        <span>{g.currencySymbol}</span>
                        <span>{g.title}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex -space-x-2.5 items-center justify-start self-end">
                  <div className="w-8 h-8 rounded-full bg-indigo-900 border-2 border-slate-950 flex items-center justify-center font-bold text-[10px]">A</div>
                  <div className="w-8 h-8 rounded-full bg-slate-800 border-2 border-slate-950 flex items-center justify-center font-bold text-[10px]">P</div>
                  <div className="w-8 h-8 rounded-full bg-purple-900 border-2 border-slate-950 flex items-center justify-center font-bold text-[10px]">G</div>
                  <span className="ml-4 text-xs text-slate-400 font-semibold tracking-wide">+14,923 recharges processed today</span>
                </div>
              </div>
            </div>

            {/* BENTO GRID CELL 2: Quick Recharge Info - (Col span 4) */}
            <div className="col-span-12 md:col-span-6 lg:col-span-4 bg-slate-900/65 rounded-3xl border border-slate-800 p-6 flex flex-col justify-between min-h-[360px] relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-5 text-indigo-400 pointer-events-none uppercase font-black text-7xl select-none select-none">
                HOT
              </div>

              <div>
                <p className="text-[10px] uppercase font-bold tracking-widest text-[#a855f7] mb-1">Razer Gold Campaign</p>
                <h3 className="font-black text-2xl tracking-tight text-white">PROMOTION LIVE</h3>
                <p className="text-slate-400 text-xs mt-1.5 leading-relaxed">
                  Toggle the dynamic Razer Gold campaign deal below to enrich standard top-up packages with an instant <span className="text-indigo-400 font-bold">+15% bonus diamonds, gold, UC, or CP</span>.
                </p>

                {/* Interactive Promo Selector */}
                <div className="mt-5 space-y-2">
                  <div
                    onClick={() => {
                      setRazerGoldPromo(!razerGoldPromo);
                      showToast(razerGoldPromo ? 'Razer promo turned off' : 'Razer Gold +15% Boost applied!');
                    }}
                    className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-center justify-between ${
                      razerGoldPromo
                        ? 'bg-indigo-950/40 border-indigo-500 text-indigo-300'
                        : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-extrabold text-xs select-none ${
                        razerGoldPromo ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400'
                      }`}>
                        RG
                      </div>
                      <div>
                        <p className="text-xs font-bold text-white leading-tight">Claim +15% Extra Bonus</p>
                        <p className="text-[10px] text-slate-500">Applicable to all bundle purchases</p>
                      </div>
                    </div>
                    <div className={`w-4 h-4 rounded-full border flex items-center justify-center p-0.5 ${
                      razerGoldPromo ? 'border-indigo-500 bg-indigo-600' : 'border-slate-700 bg-transparent'
                    }`}>
                      {razerGoldPromo && <div className="w-1.5 h-1.5 bg-white rounded-full"></div>}
                    </div>
                  </div>
                </div>

                {/* Standard Bundle Overview table */}
                <div className="mt-5 bg-slate-950/70 rounded-2xl border border-slate-800/80 p-3.5 space-y-2">
                  <div className="flex justify-between text-[11px] text-slate-500 uppercase font-black">
                    <span>Package Tier</span>
                    <span>Delivered</span>
                  </div>
                  <div className="h-px bg-slate-800"></div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">Regular Bundle</span>
                    <span className="font-mono text-slate-200">{selectedBundle.amount} {selectedGame.currencyName}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">Merchant Reward</span>
                    <span className="font-mono text-emerald-400">+{selectedBundle.bonus} Bonus</span>
                  </div>
                  {razerGoldPromo && (
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-indigo-400 font-semibold">Razer Campaign Bonus (+15%)</span>
                      <span className="font-mono text-indigo-400 font-bold">+{Math.round(selectedBundle.amount * 0.15)} Extra</span>
                    </div>
                  )}
                  <div className="h-px bg-slate-800"></div>
                  <div className="flex justify-between items-center text-xs font-bold">
                    <span className="text-white">Gross Gifting Total:</span>
                    <span className="font-mono text-yellow-400 bg-yellow-400/10 px-2 py-0.5 rounded border border-yellow-500/20">
                      {selectedBundle.amount + selectedBundle.bonus + (razerGoldPromo ? Math.round(selectedBundle.amount * 0.15) : 0)} {selectedGame.currencySymbol}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-800/50 flex justify-between items-center text-[10px] text-slate-500 font-mono">
                <span>ESTIMATED DURATION: &lt;2 SEC</span>
                <span className="bg-emerald-950 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded font-bold">API DIRECT</span>
              </div>
            </div>

            {/* BENTO GRID CELL 3: The Ultimate Interactive Gifting Workspace Panel - (Col Spans 8, Row Spans 6) */}
            <div id="recharge-workspace-well" className="col-span-12 lg:col-span-8 bg-slate-900/65 rounded-3xl border border-slate-800 p-6 flex flex-col justify-between relative">
              
              {!completedTxn ? (
                <div className="space-y-6">
                  {/* Step header */}
                  <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 font-bold text-sm">
                        WS
                      </div>
                      <div>
                        <h4 className="font-black text-lg text-white">CONFIGURE RECHARGE PIPELINE</h4>
                        <p className="text-xs text-slate-400">Complete verification, package specs, and check out instantly</p>
                      </div>
                    </div>
                    <span className="text-slate-500 font-semibold font-mono text-xs uppercase hidden sm:inline-block">STAGE &apos;EXEC_SECURE_PAYMENT&apos;</span>
                  </div>

                  {/* STEP 1: PLAYER ID VERIFICATION SECTION */}
                  <div id="verification-step-block" className="space-y-3.5">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                      <label className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-1.5">
                        <span className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10.5px]">1</span>
                        Enter Player {selectedGame.title} Game Account ID:
                      </label>
                      <button
                        type="button"
                        onClick={fillSamplePlayerId}
                        className="text-[11px] font-bold text-indigo-400 hover:text-indigo-300 transition-all flex items-center gap-1"
                      >
                        <Plus className="h-3 w-3" /> Insert test account ID format
                      </button>
                    </div>

                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <User className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                        <input
                          id="player-id-field"
                          type="text"
                          placeholder={selectedGame.playerIdPlaceholder}
                          value={playerId}
                          onChange={(e) => {
                            let val = e.target.value;
                            if (selectedGame.id === 'blood-strike') {
                              val = val.replace(/^[Bb][Ss]-/, '');
                            }
                            setPlayerId(val);
                            setValidatedPlayer(null);
                            setValidationError('');
                          }}
                          className="w-full pl-11 pr-4 py-3.5 bg-slate-950 border border-slate-800 rounded-2xl text-sm font-semibold tracking-wide placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition-all text-white"
                        />
                      </div>
                      <button
                        type="button"
                        id="player-verify-btn"
                        disabled={isValidating}
                        onClick={handleVerifyPlayerId}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-5 py-3 rounded-2xl transition-all shadow-lg shadow-indigo-600/10 flex items-center gap-2 shrink-0 disabled:opacity-50"
                      >
                        {isValidating ? (
                          <>
                            <RefreshCw className="h-4 w-4 animate-spin" />
                            <span>Verifying...</span>
                          </>
                        ) : (
                          <>
                            <ShieldCheck className="h-4 w-4" />
                            <span>Request Verification</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* Validation Hints, errors, success badge */}
                    {validationError && (
                      <div id="validation-errors" className="p-3 bg-red-950/40 border border-red-500/25 rounded-2xl flex items-center gap-2.5 text-xs text-red-400">
                        <AlertTriangle className="h-4 w-4 shrink-0" />
                        <span>{validationError}</span>
                      </div>
                    )}

                    {validatedPlayer ? (
                      <div id="validation-success-well" className="p-4 bg-emerald-950/40 border border-emerald-500/20 rounded-2xl flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 text-xs text-emerald-400">
                        <div className="flex items-start md:items-center gap-2.5">
                          <CheckCircle2 className="h-4.5 w-4.5 shrink-0 mt-0.5 md:mt-0 text-emerald-400" />
                          <div>
                            <p className="font-bold flex items-center gap-1.5 uppercase tracking-wider text-emerald-400">
                              ACCOUNT VERIFIED ON PUBLISHER LIST
                            </p>
                            <div className="text-[11px] text-slate-400 mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                              <span>ID: <strong className="text-white font-mono">{validatedPlayer.id}</strong></span>
                              <span className="text-slate-600">|</span>
                              <span className="flex items-center gap-1.5 flex-wrap">
                                <span>Username:</span>
                                {isEditingNickname ? (
                                  <span className="inline-flex items-center gap-1">
                                    <input
                                      type="text"
                                      placeholder="Enter correct name"
                                      value={tempNickname}
                                      onChange={(e) => setTempNickname(e.target.value)}
                                      className="bg-slate-900 text-white font-mono text-[11px] px-2 py-0.5 rounded border border-emerald-500/50 focus:outline-none w-36"
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                          saveCustomNickname();
                                        }
                                      }}
                                      autoFocus
                                    />
                                    <button
                                      type="button"
                                      onClick={saveCustomNickname}
                                      className="px-2 py-0.5 bg-emerald-500 text-slate-950 font-bold rounded hover:bg-emerald-400 transition-all text-[10px]"
                                    >
                                      Save
                                    </button>
                                  </span>
                                ) : (
                                  <>
                                    <span className="text-amber-400 font-mono font-black underline select-none">
                                      @{validatedPlayer.nickname}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setTempNickname(validatedPlayer.nickname);
                                        setIsEditingNickname(true);
                                      }}
                                      className="text-[10px] text-indigo-400 hover:text-indigo-300 font-bold underline transition-colors"
                                    >
                                      (Not Correct? Edit)
                                    </button>
                                  </>
                                )}
                              </span>
                            </div>
                          </div>
                        </div>
                        <span className="px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-lg font-mono text-[10px] font-bold text-center self-start md:self-center shrink-0 uppercase">
                          SUCCESS SYNCHRONIZED
                        </span>
                      </div>
                    ) : (
                      <p className="text-[10px] text-slate-500 pl-1">
                        {selectedGame.playerIdHelp}
                      </p>
                    )}
                  </div>

                  {/* STEP 2: BUNDLE PACKAGE SELECTION SECTION */}
                  <div className="space-y-3">
                    <label className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10.5px]">2</span>
                      Choose {selectedGame.title} Gifting Tier Bundle:
                    </label>

                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {selectedGame.bundles.map((bundle) => {
                        const isSelected = selectedBundle.id === bundle.id;
                        const finalRazerBonus = razerGoldPromo ? Math.round(bundle.amount * 0.15) : 0;
                        const totalDelivered = bundle.amount + bundle.bonus + finalRazerBonus;

                        return (
                          <div
                            key={bundle.id}
                            id={`bundle-cell-${bundle.id}`}
                            onClick={() => setSelectedBundle(bundle)}
                            className={`p-3 rounded-2xl border cursor-pointer flex flex-col justify-between transition-all min-h-[105px] relative overflow-hidden ${
                              isSelected
                                ? 'bg-indigo-950/40 border-indigo-500/60 ring-1 ring-indigo-500/35 text-white'
                                : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-400'
                            }`}
                          >
                            <div className="flex justify-between items-start">
                              <div>
                                <p className="text-base font-black tracking-tight text-white flex items-center gap-1">
                                  <span>{selectedGame.currencySymbol}</span>
                                  <span>{bundle.amount}</span>
                                </p>
                                <p className="text-[9.5px] font-bold text-emerald-400">
                                  +{bundle.bonus} Bonus {razerGoldPromo && <span className="text-indigo-400"> (+15% RG Active)</span>}
                                </p>
                              </div>

                              {bundle.popular && (
                                <span className="text-[8px] bg-indigo-600 text-white px-1.5 py-0.5 rounded font-black uppercase tracking-wider">
                                  Best Deal
                                </span>
                              )}
                            </div>

                            <div className="mt-4 flex items-center justify-between pt-2 border-t border-slate-800/80">
                              <span className="text-[9.5px] text-slate-500 uppercase tracking-widest font-mono">Gross {totalDelivered}</span>
                              <span className="text-xs font-mono font-black text-yellow-400">
                                {bundle.price} ETB
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* STEP 3: payment methods and details */}
                  <form onSubmit={handleCheckout} className="space-y-4 pt-1">
                    <label className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10.5px]">3</span>
                      Integrated Payment Gateway Terminal:
                    </label>

                    <div className="grid grid-cols-3 gap-2.5">
                      <button
                        type="button"
                        id="pay-card-tab"
                        onClick={() => setPaymentMethod('card')}
                        className={`p-3 rounded-xl border font-bold text-xs flex flex-col items-center justify-center gap-1.5 transition-all ${
                          paymentMethod === 'card'
                            ? 'bg-indigo-950/60 border-indigo-500 text-white shadow-inner'
                            : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-400'
                        }`}
                      >
                        <Landmark className="h-4 w-4 text-indigo-400" />
                        <span>CBE Bank</span>
                      </button>

                      <button
                        type="button"
                        id="pay-telebirr-tab"
                        onClick={() => {
                          setPaymentMethod('telebirr');
                          // Blank card details
                        }}
                        className={`p-3 rounded-xl border font-bold text-xs flex flex-col items-center justify-center gap-1.5 transition-all ${
                          paymentMethod === 'telebirr'
                            ? 'bg-indigo-950/60 border-indigo-500 text-white shadow-inner'
                            : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-400'
                        }`}
                      >
                        <Smartphone className="h-4 w-4 text-amber-400" />
                        <span>Telebirr</span>
                      </button>

                      <button
                        type="button"
                        id="pay-instapay-tab"
                        onClick={() => {
                          setPaymentMethod('instapay');
                          // Blank card details
                        }}
                        className={`p-3 rounded-xl border font-bold text-xs flex flex-col items-center justify-center gap-1.5 transition-all ${
                          paymentMethod === 'instapay'
                            ? 'bg-indigo-950/60 border-indigo-500 text-white shadow-inner'
                            : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-400'
                        }`}
                      >
                        <Lock className="h-4 w-4 text-emerald-400" />
                        <span>Instant Wallet Pin</span>
                      </button>
                    </div>

                    {/* Conditional Fields based on method */}
                    {paymentMethod === 'card' ? (
                      <div className="p-4 bg-slate-950/70 border border-slate-800 rounded-2xl space-y-4">
                        <div className="flex justify-between items-center pb-2 border-b border-slate-800/80 mb-2">
                          <p className="text-xs font-bold text-white uppercase tracking-widest flex items-center gap-1.5">
                            <Landmark className="h-3.5 w-3.5 text-indigo-400" /> Commercial Bank of Ethiopia (CBE)
                          </p>
                          <span className="text-[9px] font-mono font-bold bg-indigo-950 text-indigo-400 px-1.5 py-0.5 rounded border border-indigo-500/20">
                            SECURE GATEWAY
                          </span>
                        </div>

                        {/* CBE Sub Options Tabs */}
                        <div className="grid grid-cols-2 gap-2 bg-slate-900/60 p-1 rounded-xl border border-slate-800/80">
                          <button
                            type="button"
                            onClick={() => { setCbeOption('transfer'); setCardNo(''); setCardExpiry(''); setCardCvv(''); }}
                            className={`py-2 px-3 rounded-lg text-[11px] font-bold transition-all text-center ${
                              cbeOption === 'transfer'
                                ? 'bg-indigo-600 text-white shadow-sm'
                                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-850/45'
                            }`}
                          >
                            Mobile / Birr Transfer
                          </button>
                          <button
                            type="button"
                            onClick={() => { setCbeOption('card'); setCardNo(''); setCardExpiry(''); setCardCvv(''); }}
                            className={`py-2 px-3 rounded-lg text-[11px] font-bold transition-all text-center ${
                              cbeOption === 'card'
                                ? 'bg-indigo-600 text-white shadow-sm'
                                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-850/45'
                            }`}
                          >
                            CBE Debit / ATM Card
                          </button>
                        </div>

                        {cbeOption === 'transfer' ? (
                          <div className="space-y-3.5 pt-1 text-left">
                            <div className="p-3 bg-indigo-950/25 border border-indigo-500/15 rounded-xl text-xs space-y-2 text-indigo-300">
                              <p className="font-black text-[10px] uppercase text-indigo-400 tracking-wider">CBE TRANSFER DETAILS</p>
                              
                              <div className="flex items-center justify-between py-1 border-b border-indigo-500/10">
                                <span>Bank Name:</span>
                                <strong className="text-white font-semibold">Commercial Bank of Ethiopia (CBE)</strong>
                              </div>
                              
                              <div className="flex items-center justify-between py-1 border-b border-indigo-500/10">
                                <span>Account Name:</span>
                                <div className="flex items-center gap-1.5">
                                  <strong className="text-white font-semibold">Helen Hailgebriel</strong>
                                  <button
                                    type="button"
                                    onClick={() => copyValue('Helen Hailgebriel', 'CBE Account Name')}
                                    className="p-1 hover:bg-indigo-500/10 rounded text-indigo-400"
                                  >
                                    <Copy className="h-3 w-3" />
                                  </button>
                                </div>
                              </div>

                              <div className="flex items-center justify-between py-1 border-b border-indigo-500/10">
                                <span>Account Number:</span>
                                <div className="flex items-center gap-1.5">
                                  <strong className="text-emerald-400 font-mono text-[13px] font-black">1000 3389 69965</strong>
                                  <button
                                    type="button"
                                    onClick={() => copyValue('1000338969965', 'CBE Account Number')}
                                    className="p-1 hover:bg-indigo-500/10 rounded text-indigo-400"
                                  >
                                    <Copy className="h-3 w-3" />
                                  </button>
                                </div>
                              </div>

                              <p className="text-[10px] text-slate-400 italic">
                                Please transfer <span className="text-yellow-400 font-black">{selectedBundle.price} ETB</span> to the account details above and fill your transfer account number below for authentication.
                              </p>
                            </div>

                            <div className="grid grid-cols-12 gap-3">
                              <div className="col-span-12 sm:col-span-6">
                                <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 block mb-1">
                                  Your CBE Account Number (13-digit)
                                </span>
                                <input
                                  type="text"
                                  required
                                  maxLength={13}
                                  placeholder="1000123456789"
                                  value={cardNo}
                                  onChange={(e) => setCardNo(e.target.value.replace(/[^0-9]/g, ''))}
                                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-xs font-mono text-white focus:outline-none focus:border-indigo-500"
                                />
                              </div>

                              <div className="col-span-12 sm:col-span-6">
                                <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 block mb-1">
                                  Account Holder Name / Depositor
                                </span>
                                <input
                                  type="text"
                                  required
                                  placeholder="Kebede Abebe"
                                  value={cardName}
                                  onChange={(e) => setCardName(e.target.value)}
                                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-xs font-mono text-white focus:outline-none focus:border-indigo-500"
                                />
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="grid grid-cols-12 gap-3 pt-1 text-left">
                            <div className="col-span-12 sm:col-span-6">
                              <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 block mb-1">CBE Card Number</span>
                              <input
                                type="text"
                                maxLength={19}
                                required
                                placeholder="4242 4242 4242 4242"
                                value={cardNo}
                                onChange={(e) => {
                                  let val = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
                                  if (val.length > 16) {
                                    val = val.slice(0, 16);
                                  }
                                  const parts = [];

                                  for (let i = 0, len = val.length; i < len; i += 4) {
                                    parts.push(val.substring(i, i + 4));
                                  }

                                  if (parts.length > 0) {
                                    setCardNo(parts.join(' '));
                                  } else {
                                    setCardNo(val);
                                  }
                                }}
                                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-xs font-mono text-white focus:outline-none focus:border-indigo-500"
                              />
                            </div>

                            <div className="col-span-6 sm:col-span-3">
                              <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 block mb-1">Expiry Date</span>
                              <input
                                type="text"
                                maxLength={5}
                                required
                                placeholder="MM/YY"
                                value={cardExpiry}
                                onChange={(e) => {
                                  let val = e.target.value.replace(/[^0-9]/g, '');
                                  if (val.length > 2) {
                                    val = val.slice(0, 2) + '/' + val.slice(2, 4);
                                  }
                                  setCardExpiry(val);
                                }}
                                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-xs font-mono text-white focus:outline-none focus:border-indigo-500 text-center"
                              />
                            </div>

                            <div className="col-span-6 sm:col-span-3">
                              <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 block mb-1">CVV / CVC</span>
                              <input
                                type="password"
                                maxLength={4}
                                required
                                placeholder="***"
                                value={cardCvv}
                                onChange={(e) => setCardCvv(e.target.value.replace(/[^0-9]/g, ''))}
                                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-xs font-mono text-white focus:outline-none focus:border-indigo-500 text-center animate-pulse-slow"
                              />
                            </div>

                            <div className="col-span-12">
                              <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 block mb-1">Cardholder Name</span>
                              <input
                                type="text"
                                required
                                placeholder="Kebede Abebe"
                                value={cardName}
                                onChange={(e) => setCardName(e.target.value)}
                                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-xs font-mono text-white focus:outline-none focus:border-indigo-500"
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    ) : paymentMethod === 'telebirr' ? (
                      <div className="p-4 bg-slate-950/70 border border-slate-800 rounded-2xl space-y-4 text-left">
                        <div className="flex justify-between items-center pb-2 border-b border-slate-800/80">
                          <p className="text-xs font-bold text-white uppercase tracking-widest flex items-center gap-1.5">
                            <Smartphone className="h-3.5 w-3.5 text-amber-400" /> Telebirr Mobile Wallet
                          </p>
                          <span className="text-[9px] font-mono font-bold bg-amber-950/50 text-amber-400 px-1.5 py-0.5 rounded border border-amber-500/20 uppercase">
                            Secure Gateway
                          </span>
                        </div>

                        {/* Telebirr Recipient Details */}
                        <div className="bg-indigo-950/25 border border-indigo-500/15 p-3 rounded-xl text-xs space-y-2 text-indigo-300">
                          <p className="font-black text-[10px] uppercase text-indigo-400 tracking-wider">TELEBIRR RECIPIENT INFORMATION</p>
                          <div className="flex justify-between items-center py-1 border-b border-indigo-500/10">
                            <span>Account Holder Name:</span>
                            <div className="flex items-center gap-1.5">
                              <strong className="text-white font-semibold">Helen Hailgbraile</strong>
                              <button
                                type="button"
                                onClick={() => copyValue('Helen Hailgbraile', 'Telebirr Account Name')}
                                className="p-1 hover:bg-indigo-500/10 rounded text-indigo-400 text-xs"
                              >
                                <Copy className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                          <div className="flex justify-between items-center py-1">
                            <span>Phone Number:</span>
                            <div className="flex items-center gap-1.5">
                              <strong className="text-amber-400 font-mono text-[13px] font-black">0904782555</strong>
                              <button
                                type="button"
                                onClick={() => copyValue('0904782555', 'Telebirr Mobile Number')}
                                className="p-1 hover:bg-indigo-500/10 rounded text-indigo-400 text-xs"
                              >
                                <Copy className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                          <p className="text-[10px] text-slate-400 italic">
                            Please transfer <span className="text-yellow-400 font-black">{selectedBundle.price} ETB</span> to this receiver first before completing the verification below.
                          </p>
                        </div>

                        {/* Telebirr Verification Methods Tabs */}
                        <div className="grid grid-cols-3 gap-1 bg-slate-900/60 p-1 rounded-xl border border-slate-800/80">
                          <button
                            type="button"
                            onClick={() => { setTelebirrVerificationMode('manual'); setCheckoutError(''); }}
                            className={`py-1.5 px-2 rounded-lg text-[10px] font-bold transition-all text-center ${
                              telebirrVerificationMode === 'manual'
                                ? 'bg-amber-500 text-slate-950 shadow-sm'
                                : 'text-slate-400 hover:text-slate-200'
                            }`}
                          >
                            Manual TXN
                          </button>
                          <button
                            type="button"
                            onClick={() => { setTelebirrVerificationMode('sms_parse'); setCheckoutError(''); }}
                            className={`py-1.5 px-2 rounded-lg text-[10px] font-bold transition-all text-center ${
                              telebirrVerificationMode === 'sms_parse'
                                ? 'bg-amber-500 text-slate-950 shadow-sm'
                                : 'text-slate-400 hover:text-slate-200'
                            }`}
                          >
                            SMS Parser
                          </button>
                          <button
                            type="button"
                            onClick={() => { setTelebirrVerificationMode('sms_otp'); setCheckoutError(''); }}
                            className={`py-1.5 px-2 rounded-lg text-[10px] font-bold transition-all text-center ${
                              telebirrVerificationMode === 'sms_otp'
                                ? 'bg-amber-500 text-slate-950 shadow-sm'
                                : 'text-slate-400 hover:text-slate-200'
                            }`}
                          >
                            SMS OTP Verify
                          </button>
                        </div>

                        {/* Content for verification modes */}
                        {telebirrVerificationMode === 'manual' && (
                          <div className="space-y-3 pt-1">
                            <div>
                              <label className="text-[10px] uppercase tracking-wider font-bold text-slate-400 block mb-1">
                                Telebirr Transaction ID <span className="text-rose-500">*</span>
                              </label>
                              <input
                                type="text"
                                required
                                placeholder="e.g. DFG63JL76"
                                value={telebirrTxnId}
                                onChange={(e) => setTelebirrTxnId(e.target.value)}
                                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs font-mono text-white focus:outline-none focus:border-amber-500 uppercase tracking-widest"
                              />
                              <p className="text-[9px] text-slate-500 mt-1">
                                Enter the unique transaction reference code from your Telebirr payment confirmation receipt.
                              </p>
                            </div>
                          </div>
                        )}

                        {telebirrVerificationMode === 'sms_parse' && (
                          <div className="space-y-3.5 pt-1">
                            <div>
                              <div className="flex justify-between items-center mb-1">
                                <label className="text-[10px] uppercase tracking-wider font-bold text-slate-400">
                                  Paste your Telebirr SMS Message Here
                                </label>
                                <span className="text-[9px] text-indigo-400 font-semibold uppercase font-mono">SMS Auto-Reader</span>
                              </div>
                              <textarea
                                value={telebirrSmsText}
                                onChange={(e) => handleSmsParse(e.target.value)}
                                placeholder="Paste the Telebirr confirmation statement here..."
                                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-white h-20 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                              />
                            </div>

                            {/* Parser Feedback Alert */}
                            {telebirrParserStatus.status !== 'idle' && (
                              <div className={`p-3 rounded-xl border text-[11px] font-medium flex items-start gap-2 ${
                                telebirrParserStatus.status === 'success'
                                  ? 'bg-emerald-950/40 border-emerald-500/25 text-emerald-400'
                                  : 'bg-rose-950/40 border-rose-500/25 text-rose-400'
                              }`}>
                                {telebirrParserStatus.status === 'success' ? (
                                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5" />
                                ) : (
                                  <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" />
                                )}
                                <span>{telebirrParserStatus.message}</span>
                              </div>
                            )}

                            {/* SMS Presets/Templates for easy dry-run */}
                            <div className="bg-slate-900/40 p-2.5 rounded-xl border border-slate-800 space-y-2">
                              <p className="text-[9px] font-black uppercase text-slate-500 tracking-wider">💡 Simulation quick SMS receipts (Click to autofill):</p>
                              <div className="grid grid-cols-1 gap-1.5 text-left">
                                <button
                                  type="button"
                                  onClick={() => handleSmsParse(`Dear customer, transaction of Birr ${selectedBundle.price}.00 is completed. transaction id: FT26062276B and your balance is Birr 1204.00.`)}
                                  className="w-full bg-slate-900/80 hover:bg-slate-850 border border-slate-800 text-[10px] py-1.5 px-2 rounded-lg text-slate-300 font-mono transition-all overflow-hidden text-ellipsis whitespace-nowrap block"
                                >
                                  Txn ID: FT26062276B &bull; Birr {selectedBundle.price}.00
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleSmsParse(`Birr ${selectedBundle.price}.00 has been paid to Helen Hailgbraile from your account. Transaction ID is MT9384218C.`)}
                                  className="w-full bg-slate-900/80 hover:bg-slate-850 border border-slate-800 text-[10px] py-1.5 px-2 rounded-lg text-slate-300 font-mono transition-all overflow-hidden text-ellipsis whitespace-nowrap block"
                                >
                                  Txn ID: MT9384218C &bull; Paid to Helen
                                </button>
                              </div>
                            </div>
                          </div>
                        )}

                        {telebirrVerificationMode === 'sms_otp' && (
                          <div className="space-y-3 pt-1">
                            <div className="grid grid-cols-12 gap-2">
                              <div className="col-span-12 sm:col-span-8">
                                <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 block mb-1">
                                  Your Telebirr Payment Address (Phone)
                                </span>
                                <input
                                  type="text"
                                  placeholder="e.g. 0912345678"
                                  maxLength={15}
                                  value={telebirrSenderPhone}
                                  onChange={(e) => setTelebirrSenderPhone(e.target.value.replace(/[^0-9+]/g, ''))}
                                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-amber-500"
                                />
                              </div>
                              <div className="col-span-12 sm:col-span-4 flex items-end">
                                <button
                                  type="button"
                                  onClick={handleSendTelebirrOtp}
                                  disabled={telebirrSendingOtp || telebirrOtpVerified}
                                  className="w-full bg-slate-800 hover:bg-slate-700 text-amber-400 border border-amber-500/25 font-bold h-9 rounded-xl text-[10px] transition-all flex items-center justify-center gap-1"
                                >
                                  {telebirrSendingOtp ? (
                                    <RefreshCw className="h-3 w-3 animate-spin text-amber-400" />
                                  ) : (
                                    <span>Send OTP SMS</span>
                                  )}
                                </button>
                              </div>
                            </div>

                            {/* Render state-specific actions or verification boxes */}
                            {telebirrOtpSent && !telebirrOtpVerified && (
                              <div className="p-3 bg-indigo-950/25 border border-indigo-500/15 rounded-xl space-y-2.5 animate-fade-in text-indigo-300 text-xs">
                                <div className="p-2.5 bg-indigo-900/30 rounded border border-indigo-500/10 text-[10px] space-y-1.5">
                                  <div className="flex justify-between items-center">
                                    <span className="font-bold uppercase text-amber-400">💡 Telebirr SMS OTP:</span>
                                    <span className="font-mono text-[9px] text-indigo-300 bg-indigo-950/80 px-1.5 py-0.5 rounded border border-indigo-500/10 flex items-center gap-1">
                                      <RefreshCw className="h-2 w-2 animate-spin text-amber-400" /> Auto-rotates in {telebirrOtpTimeLeft}s
                                    </span>
                                  </div>
                                  <p className="text-slate-300 leading-snug">
                                    The simulation system has delivered a secure code <strong className="text-emerald-400 font-mono bg-indigo-950 px-1.5 py-0.5 rounded select-all text-xs font-black tracking-wider">{telebirrActiveOtp}</strong> to your Payment address (+251 {telebirrSenderPhone.slice(-9)}).
                                  </p>
                                </div>

                                <div className="grid grid-cols-12 gap-2">
                                  <div className="col-span-7">
                                    <input
                                      type="text"
                                      placeholder="Pasted SMS Code"
                                      maxLength={6}
                                      value={telebirrOtpCode}
                                      onChange={(e) => setTelebirrOtpCode(e.target.value.replace(/[^0-9]/g, ''))}
                                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-center font-mono text-white focus:outline-none"
                                    />
                                  </div>
                                  <div className="col-span-5">
                                    <button
                                      type="button"
                                      onClick={handleVerifyTelebirrOtp}
                                      className="w-full bg-amber-500 hover:bg-amber-450 text-slate-950 font-black h-[30px] rounded-lg text-[10px] transition-all flex items-center justify-center"
                                    >
                                      Verify SMS
                                    </button>
                                  </div>
                                </div>
                              </div>
                            )}

                            {telebirrOtpVerified && (
                              <div className="p-3 bg-emerald-950/40 border border-emerald-500/25 rounded-xl flex items-center gap-2 text-xs text-emerald-400 animate-fade-in">
                                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                                <div>
                                  <span className="font-bold block">Payment Address Verified!</span>
                                  <span className="text-[10px] text-slate-400 font-mono">Owner Telephone: +251 {telebirrSenderPhone}</span>
                                </div>
                              </div>
                            )}

                            {telebirrOtpError && (
                              <p className="text-[11px] text-rose-400 font-semibold">{telebirrOtpError}</p>
                            )}

                            <div className="pt-2 border-t border-slate-800/80">
                              <label className="text-[10px] uppercase tracking-wider font-bold text-slate-400 block mb-1">
                                Telebirr Transaction ID <span className="text-rose-500">*</span>
                              </label>
                              <input
                                type="text"
                                required
                                placeholder="e.g. DFG63JL76"
                                value={telebirrTxnId}
                                onChange={(e) => setTelebirrTxnId(e.target.value)}
                                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs font-mono text-white focus:outline-none focus:border-amber-500 uppercase tracking-widest"
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="p-4 bg-slate-950/70 border border-slate-800 rounded-2xl flex items-center justify-between text-xs text-indigo-400">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                          <span>Direct checkout: Click Pay below to instantly process & deliver.</span>
                        </div>
                        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-400">NO OTP REQUIRED</span>
                      </div>
                    )}

                    {/* Checkout Warnings or Errors */}
                    {checkoutError && (
                      <div className="p-3.5 bg-red-950/40 border border-red-500/25 rounded-2xl flex items-center gap-2 text-xs text-red-400">
                        <AlertTriangle className="h-4 w-4 shrink-0" />
                        <span>{checkoutError}</span>
                      </div>
                    )}

                    {/* Action trigger button */}
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold py-4 rounded-2xl transition-all shadow-xl shadow-indigo-600/15 flex items-center justify-center gap-2 disabled:opacity-75 relative overflow-hidden"
                    >
                      {isSubmitting ? (
                        <>
                          <RefreshCw className="h-5 w-5 animate-spin" />
                          <span>Gateway authorising transaction...</span>
                        </>
                      ) : (
                        <>
                          <span>Request Verification ({selectedBundle.price} ETB)</span>
                          <ArrowRight className="h-5 w-5" />
                        </>
                      )}
                    </button>
                  </form>
                </div>
              ) : (
                /* SUCCESS CONSOLE / VOUCHER RECEIPT */
                <div id="receipt-success-well" className="space-y-6 py-2">
                  <div className="text-center space-y-2">
                    <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500 rounded-full flex items-center justify-center mx-auto text-emerald-400 mb-2 shadow-xl shadow-emerald-500/10">
                      <CheckCircle2 className="h-8 w-8" />
                    </div>
                    <p className="text-xs uppercase tracking-widest font-bold text-emerald-400">TOP UP  REQUEST SUCCESSFULY SENT.</p>
                    <h3 className="text-2xl font-black text-white">RECHARGE FULLY DELIVERED</h3>
                    <p className="text-xs text-slate-400 max-w-md mx-auto">
                      Gifting transaction of <span className="text-white font-bold">{completedTxn.amount + completedTxn.bonus + (razerGoldPromo ? Math.round(completedTxn.amount * 0.15) : 0)} {completedTxn.gameTitle} {completedTxn.currencySymbol}</span> has been synced over publisher networks to:
                    </p>
                  </div>

                  {/* Character Receipt Details Card */}
                  <div className="bg-slate-950 border border-slate-800 rounded-3xl p-5 space-y-4 max-w-md mx-auto relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-xl"></div>
                    
                    <div className="flex justify-between text-xs border-b border-slate-800/80 pb-3">
                      <span className="text-slate-500">Receipt Transaction ID:</span>
                      <span className="font-mono font-bold text-indigo-400 cursor-pointer hover:underline flex items-center gap-1" onClick={() => copyValue(completedTxn.id, 'Transaction ID')}>
                        {completedTxn.id} <Copy className="h-3 w-3" />
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 pb-3 border-b border-slate-800/80 text-xs">
                      <div>
                        <span className="text-slate-500 block mb-0.5">Player Nickname</span>
                        <span className="font-bold text-white font-mono text-sm block">@{completedTxn.playerNickname}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block mb-0.5">ID Registered</span>
                        <span className="font-bold text-slate-300 block">{completedTxn.playerId}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 pb-3 border-b border-slate-800/80 text-xs">
                      <div>
                        <span className="text-slate-500 block mb-0.5">Game Title</span>
                        <span className="font-bold text-white block">{completedTxn.gameTitle}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block mb-0.5">Gateway Channel</span>
                        <span className="font-bold text-emerald-400 uppercase font-mono block">
                          {completedTxn.paymentMethod === 'card' ? 'CBE Bank' : completedTxn.paymentMethod} Payment
                        </span>
                      </div>
                    </div>

                    {completedTxn.telebirrTxnId && (
                      <div className="flex flex-col gap-1 text-xs pb-3 border-b border-slate-800/80">
                        <div className="flex justify-between items-center">
                          <span className="text-slate-500">Telebirr Transfer Ref:</span>
                          <span className="font-mono font-bold text-amber-400 uppercase bg-amber-950/40 border border-amber-500/25 px-2 py-0.5 rounded select-all">
                            {completedTxn.telebirrTxnId}
                          </span>
                        </div>
                        {completedTxn.telebirrSenderPhone && (
                          <div className="flex justify-between items-center text-[11px] text-slate-400">
                            <span>Payment Address (Sender):</span>
                            <span className="font-mono font-semibold">+251 {completedTxn.telebirrSenderPhone}</span>
                          </div>
                        )}
                      </div>
                    )}

                    <div>
                      <span className="text-[10px] font-black uppercase text-slate-500 block mb-1">Decrypted Redemption Code / Pin:</span>
                      <div className="p-3.5 bg-slate-900 border border-slate-800/80 rounded-2xl flex items-center justify-between text-xs">
                        <span className="font-mono text-yellow-400 font-bold select-all tracking-wider text-base">
                          {completedTxn.serialKey || 'GIFT-AUTHENTICATED'}
                        </span>
                        <button
                          onClick={() => copyValue(completedTxn.serialKey || '', 'Voucher Serials')}
                          className="p-1 px-2.5 bg-[#a855f7]/15 border border-[#a855f7]/40 text-[#a855f7] rounded-lg text-xs font-bold hover:bg-[#a855f7]/25 transition-all"
                        >
                          Copy PIN
                        </button>
                      </div>
                      <p className="text-[9px] text-slate-500 text-center mt-2 font-mono">
                        A verification receipt mail has been dispatched also to <span className="text-slate-300">gifting-sync@veritas.net</span>
                      </p>
                    </div>
                  </div>

                  {/* Complete back button */}
                  <div className="flex justify-center pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setCompletedTxn(null);
                        setPlayerId('');
                        setValidatedPlayer(null);
                        setTelebirrTxnId('');
                      }}
                      className="px-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl transition-all"
                    >
                      Topup Another ID
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* BENTO GRID CELL 4: Security Badging - (Col span 4) */}
            <div className="col-span-12 md:col-span-6 lg:col-span-4 bg-slate-900/65 rounded-3xl border border-slate-800 p-6 flex flex-col justify-between min-h-[175px]">
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <h4 className="font-black text-sm uppercase tracking-wider text-slate-400">Payment Partners</h4>
                  <p className="text-[11px] text-slate-500 leading-snug">Fully compliant 256-bit SSL transaction channel with automated instant validation.</p>
                </div>
                <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center border border-emerald-500/20 text-emerald-400 shrink-0">
                  <ShieldCheck className="h-5 w-5" />
                </div>
              </div>

              {/* Verified partners lists */}
              <div className="flex flex-wrap gap-x-4 gap-y-2 pt-4 border-t border-slate-800/60 grayscale opacity-45 text-xs font-bold tracking-widest text-slate-400">
                <span>VISA</span>
                <span>MASTERCARD</span>
                <span>RAZER GOLD</span>
                <span>STRIPE</span>
                <span>APPLE PAY</span>
                <span>TELEBIRR</span>
              </div>
            </div>

          </div>
        )}

        {/* LEDGER TAB - Real time query transactions list */}
        {currentTab === 'ledger' && (
          <div className="space-y-6">
            
            {/* Page Header block */}
            <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
              <div>
                <span className="bg-indigo-500/20 text-indigo-300 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest border border-indigo-500/30">
                  Audited Gateway Records
                </span>
                <h2 className="text-3xl font-black text-white mt-3.5 tracking-tight">TRANSACTION LEDGER</h2>
                <p className="text-slate-400 text-sm mt-1 max-w-lg leading-relaxed">
                  Real-time synchronization of all external mobile client gaming topup payloads. Query, filter and retrieve verification keys cleanly.
                </p>
              </div>

              <div className="flex items-center gap-3.5 w-full md:w-auto shrink-0">
                {/* Search control bar */}
                <div className="relative flex-1 md:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Search by Player Game ID..."
                    value={ledgerSearch}
                    onChange={(e) => setLedgerSearch(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs font-medium placeholder-slate-600 focus:outline-none focus:border-indigo-500 text-white"
                  />
                </div>

                <button
                  onClick={() => fetchTransactions()}
                  disabled={isRefreshingLedger}
                  className="bg-slate-900 border border-slate-800 text-slate-400 rounded-xl p-2.5 hover:text-white transition-all hover:bg-slate-800 relative"
                  title="Force telemetry ledger pull"
                >
                  <RefreshCw className={`h-4.5 w-4.5 ${isRefreshingLedger ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>

            {/* Filter buttons selection */}
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setLedgerFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                  ledgerFilter === 'all'
                    ? 'bg-indigo-600 text-white border-indigo-500'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                All Titles
              </button>
              {GAMES_CATALOG.map((g) => (
                <button
                  key={g.id}
                  onClick={() => setLedgerFilter(g.id as any)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                    ledgerFilter === g.id
                      ? 'bg-indigo-600 text-white border-indigo-500'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {g.title}
                </button>
              ))}
            </div>

            {/* Transactions Tables */}
            <div className="bg-slate-900/65 rounded-3xl border border-slate-800 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-950/40 text-slate-400 text-[10px] font-black uppercase tracking-wider">
                      <th className="py-4.5 px-6">Transaction Code</th>
                      <th className="py-4.5 px-6">Game Ref</th>
                      <th className="py-4.5 px-6">Recipient Info</th>
                      <th className="py-4.5 px-6">Delivery Gifting Load</th>
                      <th className="py-4.5 px-6">Gateway Method</th>
                      <th className="py-4.5 px-6 text-center">Fulfillment State</th>
                      <th className="py-4.5 px-6">Decrypted Key</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70 text-xs">
                    {transactionsList
                      .filter((t) => {
                        // Apply filter
                        if (ledgerFilter !== 'all' && t.gameId !== ledgerFilter) return false;
                        // Apply search
                        if (ledgerSearch && !t.playerId.toLowerCase().includes(ledgerSearch.toLowerCase()) && !t.playerNickname.toLowerCase().includes(ledgerSearch.toLowerCase())) return false;
                        return true;
                      })
                      .map((t) => (
                        <tr key={t.id} className="hover:bg-slate-900/30 transition-all font-mono">
                          <td className="py-4.5 px-6 font-bold text-white tracking-widest">{t.id}</td>
                          <td className="py-4.5 px-6">
                            <span className="font-sans font-bold text-slate-200 block">{t.gameTitle}</span>
                            <span className="text-[10px] text-slate-500">{t.gameId}</span>
                          </td>
                          <td className="py-4.5 px-6">
                            <span className="text-indigo-400 font-bold block">@{t.playerNickname}</span>
                            <span className="text-slate-500 text-[10px]">{t.playerId}</span>
                          </td>
                          <td className="py-4.5 px-6">
                            <span className="bg-slate-950 font-bold text-yellow-400 px-2 py-1 rounded inline-block">
                              {t.amount + t.bonus} {t.currencySymbol}
                            </span>
                          </td>
                          <td className="py-4.5 px-6">
                            <span className="uppercase text-slate-300 font-semibold block">
                              {t.paymentMethod === 'card' ? 'CBE Bank' : t.paymentMethod}
                            </span>
                            {t.telebirrTxnId && (
                              <div className="space-y-0.5">
                                <span className="text-[10px] text-amber-500 font-mono tracking-wider block select-all">
                                  Ref: {t.telebirrTxnId}
                                </span>
                                {t.telebirrSenderPhone && (
                                  <span className="text-[9px] text-slate-400 font-mono block">
                                    Phone: +251 {t.telebirrSenderPhone}
                                  </span>
                                )}
                              </div>
                            )}
                          </td>
                          <td className="py-4.5 px-6 text-center">
                            <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase ${
                              t.status === 'completed'
                                ? 'bg-emerald-950 text-emerald-400 border-emerald-500/20'
                                : t.status === 'processing'
                                ? 'bg-amber-950 text-amber-400 border-amber-500/20 animate-pulse'
                                : 'bg-red-950 text-red-400 border-red-500/20'
                            }`}>
                              {t.status}
                            </span>
                          </td>
                          <td className="py-4.5 px-6">
                            {t.serialKey ? (
                              <div className="flex items-center space-x-2">
                                <span className="font-bold text-white bg-slate-950 select-all border border-slate-800 px-2.5 py-1 rounded tracking-wide text-[11px] block">
                                  {t.serialKey}
                                </span>
                                <button
                                  onClick={() => copyValue(t.serialKey || '', 'Key')}
                                  className="text-slate-500 hover:text-indigo-400 transition-all"
                                  title="Copy code"
                                >
                                  <Copy className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            ) : (
                              <span className="text-slate-600 block">NOT AUTHORIZED</span>
                            )}
                          </td>
                        </tr>
                      ))}

                    {transactionsList.length === 0 && (
                      <tr>
                        <td colSpan={7} className="py-12 text-center text-slate-500 font-sans">
                          <Inbox className="h-8 w-8 text-slate-600 mx-auto mb-2" />
                          <span>No transaction history logs located yet. Trigger some game topups first!</span>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* MERCHANT / GATEWAY CONSOLE GRAPH TAB */}
        {currentTab === 'metrics' && (
          <div className="space-y-6">

            {/* Top row: 3 simple Bento Grid panels of Metrics summaries */}
            <div className="grid grid-cols-12 gap-6">
              
              <div className="col-span-12 md:col-span-4 bg-slate-900/65 rounded-3xl border border-slate-800 p-6 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Gross Gateway Income</p>
                  <p className="text-4xl font-black text-emerald-400 mt-2 font-mono">{merchantStats.totalRevenue} ETB</p>
                  <p className="text-[10px] text-slate-500 mt-1 uppercase font-semibold">Processed with Zero Chargebacks</p>
                </div>
                <div className="w-12 h-12 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center justify-center text-emerald-400 text-sm font-bold">
                  ETB
                </div>
              </div>

              <div className="col-span-12 md:col-span-4 bg-slate-900/65 rounded-3xl border border-slate-800 p-6 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Total Orders Handled</p>
                  <p className="text-4xl font-black text-indigo-400 mt-2 font-mono">{merchantStats.totalOrders}</p>
                  <p className="text-[10px] text-slate-500 mt-1 uppercase font-semibold">100% SUCCESS RATIO</p>
                </div>
                <div className="w-12 h-12 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl flex items-center justify-center text-indigo-400">
                  <Sliders className="h-6 w-6" />
                </div>
              </div>

              <div className="col-span-12 md:col-span-4 bg-slate-900/65 rounded-3xl border border-slate-800 p-6 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Secure OTP Verifiers</p>
                  <p className="text-4xl font-black text-amber-400 mt-2 font-mono">{merchantStats.activeVerifySessions}</p>
                  <p className="text-[10px] text-slate-500 mt-1 uppercase font-semibold">ACTIVE 3D SECURE MODES</p>
                </div>
                <div className="w-12 h-12 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-center justify-center text-amber-500">
                  <Lock className="h-6 w-6" />
                </div>
              </div>

            </div>

            {/* Middle row details - Delivery pipeline and live chart */}
            <div className="grid grid-cols-12 gap-6">
              
              {/* Left col: live active API queuing delivery (Col span 7) */}
              <div className="col-span-12 lg:col-span-7 bg-slate-900/65 rounded-3xl border border-slate-800 p-6 space-y-4">
                <div className="flex justify-between items-center pb-4 border-b border-slate-800/80">
                  <div>
                    <h4 className="font-black text-base text-white uppercase tracking-wider">Live API Fulfillment Ticker</h4>
                    <p className="text-xs text-slate-400">Simulated step-by-step publisher database gifting delivery log pipelines</p>
                  </div>
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping"></span>
                </div>

                <div className="space-y-3 pt-2">
                  {merchantStats.deliveryQueue && merchantStats.deliveryQueue.map((item: any) => (
                    <div key={item.id} className="p-4 bg-slate-950 rounded-2xl border border-slate-800/70 text-xs font-mono">
                      <div className="flex justify-between items-center mb-1.5">
                        <span className="font-bold text-white">{item.player} (Targeting {item.game})</span>
                        <span className="text-indigo-400 text-[10.5px] font-bold">{item.progress}% Completed</span>
                      </div>
                      <p className="text-slate-500 text-[10px] mb-2">{item.status}</p>
                      
                      {/* Progress bar container */}
                      <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="bg-indigo-600 h-full rounded-full transition-all duration-1000"
                          style={{ width: `${item.progress}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}

                  {merchantStats.deliveryQueue && merchantStats.deliveryQueue.length === 0 && (
                    <div className="text-center text-slate-500 py-6">
                      All deliveries processed & completed!
                    </div>
                  )}
                </div>
              </div>

              {/* Right column: Distribution bar graphical chart hand-crafted beautifully with SVG (Col span 5) */}
              <div className="col-span-12 lg:col-span-5 bg-slate-900/65 rounded-3xl border border-slate-800 p-6 space-y-4 flex flex-col justify-between">
                <div>
                  <h4 className="font-black text-base text-white uppercase tracking-wider">Revenue Distribution By Game Title</h4>
                  <p className="text-xs text-slate-400">Comparing complete transactional dollars received across titles</p>
                </div>

                {/* Hand crafted beautiful bar distribution strip lists */}
                <div className="space-y-3.5 my-4">
                  {GAMES_CATALOG.map((g) => {
                    const gameStat = merchantStats.distribution && merchantStats.distribution[g.id] || { count: 0, revenue: 0, currencyDelivered: 0 };
                    const barPercentage = merchantStats.totalRevenue > 0 ? (gameStat.revenue / merchantStats.totalRevenue) * 100 : 0;

                    return (
                      <div key={g.id} className="text-xs">
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-bold text-slate-200">{g.title} ({gameStat.count} orders)</span>
                          <span className="font-mono text-white font-black">{Number(gameStat.revenue.toFixed(2))} ETB</span>
                        </div>
                        <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden flex">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${Math.max(barPercentage, 4)}%`,
                              backgroundColor: g.accentColor || '#3b82f6'
                            }}
                          ></div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="p-3 bg-indigo-950/20 border border-indigo-500/20 rounded-2xl flex items-center gap-2 text-[10.5px] text-indigo-400">
                  <TrendingUp className="h-4 w-4 shrink-0" />
                  <span>Interactive charts directly reflect current in-memory express variables.</span>
                </div>
              </div>

            </div>

          </div>
        )}

      </main>

      {/* FOOTER - Bento aligned */}
      <footer className="mx-auto w-full max-w-7xl px-4 mt-auto sm:px-6 lg:px-8 pt-8">
        <div className="flex flex-col md:flex-row items-center justify-between text-slate-500 py-6 border-t border-slate-900/90 text-[11px] gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-600 block">Official payment partners:</span>
            <div className="flex gap-4 text-xs grayscale select-none">
              <span>VISA</span>
              <span>MC</span>
              <span>STRIPE</span>
              <span>RAZER</span>
              <span>TELEBIRR</span>
            </div>
          </div>
          <div className="text-center md:text-right font-mono">
            &copy; 2026 GLITCHPAY. All Gifting serial codes validated instantly. Not directly affiliated with Garena, Tencent, or Activision.
          </div>
        </div>
      </footer>

      {/* SECURE 3D SECURE OTP AUTHENTICATION CODE MODAL CONTAINER */}
      {showOtpModal && (
        <div id="otp-sc-popup" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-slate-900 border border-indigo-500/50 p-6 rounded-3xl max-w-sm w-full space-y-6 shadow-2xl relative overflow-hidden text-center animate-fade-in">
            <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-xl pointer-events-none"></div>

            <div className="w-12 h-12 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-center justify-center text-amber-500 mx-auto text-xl font-bold">
              <Lock className="h-6 w-6" />
            </div>

            <div className="space-y-1.5">
              <h3 className="text-lg font-black text-white uppercase tracking-tight">CBE Security Verification</h3>
              <p className="text-xs text-slate-400 leading-snug">
                Your Commercial Bank of Ethiopia (CBE) {cbeOption === 'transfer' ? 'transfer' : 'card payment'} requires authentication to authorize transaction payload.
              </p>
            </div>

            <div className="p-3 bg-indigo-950/40 border border-indigo-500/20 rounded-2xl text-xs text-indigo-300 text-left">
              <span className="font-bold uppercase tracking-wider block mb-0.5 text-amber-400">💡 CBE Passcode:</span>
              <div className="flex items-center justify-between">
                <span>Please input the code <span className="font-mono font-black text-white select-all bg-indigo-600/50 px-2 py-0.5 rounded">{currentCbePasscode}</span></span>
                <span className="text-[10px] text-slate-400 bg-slate-950 border border-slate-800 rounded px-1.5 py-0.5 font-mono">{cbeTimeRemaining}s</span>
              </div>
            </div>

            <div className="space-y-3.5">
              <input
                id="otp-input-field"
                type="text"
                maxLength={6}
                placeholder="------"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/[^0-9]/g, ''))}
                className="w-full text-center py-3 bg-slate-950 border border-slate-800 rounded-2xl tracking-widest text-lg font-bold text-white focus:outline-none focus:border-indigo-500"
              />

              {otpError && (
                <div id="otp-error-holder" className="p-2.5 bg-red-950/40 border border-red-500/25 rounded-xl text-red-500 text-xs">
                  {otpError}
                </div>
              )}

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowOtpModal(false);
                    setOtpCode('');
                  }}
                  className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  id="otp-verify-submit-btn"
                  onClick={handleVerifyOtp}
                  className="flex-grow bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl transition-all"
                >
                  Confirm Authenticate
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
