/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface GameBundle {
  id: string;
  amount: number;
  bonus: number;
  price: number;
  popular?: boolean;
}

export interface Game {
  id: string;
  title: string;
  subtitle: string;
  currencyName: string;
  currencySymbol: string;
  themeColor: string; // e.g. 'orange', 'yellow', 'blue', 'emerald'
  accentColor: string; // e.g. '#f97316'
  playerIdPlaceholder: string;
  playerIdPattern: string; // Regex validation
  playerIdHelp: string;
  bundles: GameBundle[];
}

export interface Transaction {
  id: string;
  playerId: string;
  playerNickname: string;
  gameId: string;
  gameTitle: string;
  bundleId: string;
  amount: number;
  bonus: number;
  price: number;
  currencySymbol: string;
  paymentMethod: 'card' | 'telebirr' | 'instapay';
  createdAt: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  otpVerified: boolean;
  cardLast4?: string;
  serialKey?: string;
  telebirrTxnId?: string;
  telebirrSenderPhone?: string;
  telebirrVerificationMode?: 'manual' | 'sms_parse' | 'sms_otp';
}

export interface CheckoutRequest {
  gameId: string;
  bundleId: string;
  playerId: string;
  playerNickname: string;
  paymentMethod: 'card' | 'telebirr' | 'instapay';
  telebirrTxnId?: string;
  telebirrSenderPhone?: string;
  telebirrVerificationMode?: 'manual' | 'sms_parse' | 'sms_otp';
  cardDetails?: {
    cardNumber: string;
    expiryDate: string;
    cvv: string;
    cardholderName: string;
  };
}

export interface CheckoutResponse {
  success: boolean;
  transaction?: Transaction;
  requiresOtp?: boolean; // 3D secure simulation
  otpSessionToken?: string;
  error?: string;
}

export interface OtpVerifyRequest {
  otpSessionToken: string;
  otpCode: string;
}

export interface OtpVerifyResponse {
  success: boolean;
  transaction?: Transaction;
  error?: string;
}
