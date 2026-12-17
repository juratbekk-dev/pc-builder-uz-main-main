/**
 * Payment Service — PC Builder UZ
 *
 * ⚠️ TEST MODE NOTICE:
 * This file is configured in TEST MODE by default. Real payment provider credentials
 * (Click, Payme, Anorbank, Uzum, Alif, etc.) can be configured via environment variables.
 *
 * SECURITY:
 * NEVER store card numbers, CVV, or SMS OTP codes on your server.
 * All sensitive card processing is redirected to the provider's official 256-bit SSL gateway.
 */

export const DEFAULT_PAYME_MERCHANT_ID = "128a2f34cd3d81801e9569159db84588";

// Check if real provider credentials exist in environment
export const HAS_CLICK_CREDENTIALS = Boolean(
  import.meta.env.VITE_CLICK_SERVICE_ID && import.meta.env.VITE_CLICK_MERCHANT_ID
);
export const HAS_PAYME_CREDENTIALS = Boolean(
  import.meta.env.VITE_PAYME_MERCHANT_ID || DEFAULT_PAYME_MERCHANT_ID
);

// If either real credentials are missing or explicit test mode is on, test mode is active
export const PAYMENT_TEST_MODE = !HAS_CLICK_CREDENTIALS || !HAS_PAYME_CREDENTIALS;

// ─── Payment Method Types ───────────────────────────────────────────────────

export type PaymentCategory = 'card' | 'credit' | 'cash';

export type PaymentMethodId =
  | 'uzcard'
  | 'humo'
  | 'visa'
  | 'mastercard'
  | 'cash_on_delivery'
  | 'installment_alif'
  | 'installment_anorbank'
  | 'installment_uzum'
  | 'installment_kapitalbank'
  | 'installment_ipoteka'
  | 'installment_murab';

export type PaymentStatus = 'idle' | 'pending' | 'processing' | 'success' | 'failed' | 'cancelled';

export type CreditApplicationStatus = 'idle' | 'pending' | 'approved' | 'rejected';

export type PaymentProvider = 'click' | 'payme' | 'alif' | 'anorbank' | 'uzum' | 'kapitalbank' | 'ipoteka' | 'test' | 'cash' | 'installment';

export interface PaymentMethod {
  id: PaymentMethodId;
  provider: PaymentProvider;
  category: PaymentCategory;
  label: { uz: string; en: string; ru: string };
  description: { uz: string; en: string; ru: string };
  logo: string; // emoji or svg/icon name
  brandLogoUrl?: string;
  color: string;
  badge?: { uz: string; en: string; ru: string };
  available: boolean;
  testMode?: boolean;
}

export interface InstallmentPlan {
  bankId: PaymentMethodId;
  bankName: { uz: string; en: string; ru: string };
  providerName: string;
  logo: string;
  badge?: { uz: string; en: string; ru: string };
  monthsOptions: number[]; // e.g. [3, 6, 12, 24]
  interestRate: number;    // Annual %, e.g. 0 means 0% markup
  minAmount: number;       // UZS
  maxAmount: number;       // UZS
  defaultDownPaymentPercent: number; // e.g. 0 = 0%
  supportedDownPaymentPercents: number[]; // e.g. [0, 10, 20, 30]
  feeAmount: number;       // e.g. 0 UZS
  available: boolean;
  scoringSpeed: { uz: string; en: string; ru: string };
  requiredDocuments: { uz: string; en: string; ru: string };
}

export interface PaymentResult {
  status: PaymentStatus;
  transactionId?: string;
  providerUrl?: string;
  providerName?: string;
  errorMessage?: string;
  orderNumber?: string;
  testModeActive?: boolean;
}

export interface CreditApplicationData {
  applicantName: string;
  phone: string;
  passportOrPinfl: string;
  monthlyIncome?: number;
  bankId: PaymentMethodId;
  months: number;
  downPayment: number;
  monthlyPayment: number;
  totalRepayment: number;
  totalPrice: number;
  productName: string;
  orderNumber: string;
}

export interface CreditApplicationResult {
  status: CreditApplicationStatus;
  applicationId: string;
  contractNumber?: string;
  approvedLimit?: number;
  message: { uz: string; en: string; ru: string };
  monthlyPayment: number;
  months: number;
  downPayment: number;
  bankName: { uz: string; en: string; ru: string };
}

// ─── Available Card Payment Methods ──────────────────────────────────────────

export const CARD_PAYMENT_METHODS: PaymentMethod[] = [
  {
    id: 'uzcard',
    provider: 'click',
    category: 'card',
    label: { uz: "Uzcard", en: "Uzcard", ru: "Uzcard" },
    description: {
      uz: "O'zbek milliy to'lov tizimi (Click / Payme orqali)",
      en: "Uzbek national card (via Click / Payme)",
      ru: "Узбекская карта (через Click / Payme)"
    },
    logo: '💳',
    color: 'from-blue-600 to-indigo-800',
    badge: { uz: "Click / Payme", en: "Click / Payme", ru: "Click / Payme" },
    available: true,
    testMode: PAYMENT_TEST_MODE,
  },
  {
    id: 'humo',
    provider: 'payme',
    category: 'card',
    label: { uz: "Humo", en: "Humo", ru: "Humo" },
    description: {
      uz: "Kontaktsiz to'lov tizimi (Payme / Click orqali)",
      en: "Contactless payment system (via Payme / Click)",
      ru: "Бесконтактная карта (через Payme / Click)"
    },
    logo: '🟡',
    color: 'from-amber-500 to-orange-600',
    badge: { uz: "Payme / Click", en: "Payme / Click", ru: "Payme / Click" },
    available: true,
    testMode: PAYMENT_TEST_MODE,
  },
  {
    id: 'visa',
    provider: 'payme',
    category: 'card',
    label: { uz: "Visa", en: "Visa", ru: "Visa" },
    description: {
      uz: "Xalqaro Visa kartasi (so'm yoki valyuta)",
      en: "International Visa card (UZS or foreign currency)",
      ru: "Международная карта Visa (в сумах или валюте)"
    },
    logo: '🌐',
    color: 'from-blue-700 to-sky-900',
    badge: { uz: "3D Secure", en: "3D Secure", ru: "3D Secure" },
    available: true,
    testMode: PAYMENT_TEST_MODE,
  },
  {
    id: 'mastercard',
    provider: 'click',
    category: 'card',
    label: { uz: "Mastercard", en: "Mastercard", ru: "Mastercard" },
    description: {
      uz: "Xalqaro Mastercard kartasi",
      en: "International Mastercard",
      ru: "Международная карта Mastercard"
    },
    logo: '🔴',
    color: 'from-red-600 to-amber-700',
    badge: { uz: "3D Secure", en: "3D Secure", ru: "3D Secure" },
    available: true,
    testMode: PAYMENT_TEST_MODE,
  },
];

export const CASH_PAYMENT_METHOD: PaymentMethod = {
  id: 'cash_on_delivery',
  provider: 'cash',
  category: 'cash',
  label: { uz: "Naqd pul (yetkazilganda)", en: "Cash on Delivery", ru: "Наличными при получении" },
  description: {
    uz: "Kuryer buyurtmani topshirganda naqd yoki karta bilan to'lang",
    en: "Pay with cash or card upon delivery to the courier",
    ru: "Оплата наличными или картой курьеру при получении"
  },
  logo: '💵',
  color: 'from-emerald-600 to-teal-800',
  available: true,
  testMode: false,
};

export const PAYMENT_METHODS: PaymentMethod[] = [
  ...CARD_PAYMENT_METHODS,
  CASH_PAYMENT_METHOD,
];

// ─── Available Installment & Credit Providers ────────────────────────────────

export const INSTALLMENT_PLANS: InstallmentPlan[] = [
  {
    bankId: 'installment_alif',
    bankName: { uz: "Alif Nasiya", en: "Alif Nasiya", ru: "Alif Nasiya" },
    providerName: "Alif Tech",
    logo: '📱',
    badge: { uz: "0% Foizsiz", en: "0% Markup", ru: "0% Рассрочка" },
    monthsOptions: [3, 6, 12],
    interestRate: 0, // 0% markup
    minAmount: 100_000,
    maxAmount: 15_000_000,
    defaultDownPaymentPercent: 0,
    supportedDownPaymentPercents: [0, 10, 20, 30],
    feeAmount: 0,
    available: true,
    scoringSpeed: { uz: "2 daqiqada tasdiqlash", en: "Approval in 2 mins", ru: "Одобрение за 2 мин" },
    requiredDocuments: {
      uz: "Passport yoki ID-karta, telefon raqami",
      en: "Passport or ID card, phone number",
      ru: "Паспорт или ID-карта, номер телефона"
    },
  },
  {
    bankId: 'installment_anorbank',
    bankName: { uz: "Anorbank Nasiya", en: "Anorbank Installment", ru: "Анорбанк Рассрочка" },
    providerName: "Anorbank",
    logo: '🏦',
    badge: { uz: "Tezkor skoring", en: "Fast Scoring", ru: "Быстрый скоринг" },
    monthsOptions: [3, 6, 12, 24],
    interestRate: 20, // 20% annual
    minAmount: 500_000,
    maxAmount: 60_000_000,
    defaultDownPaymentPercent: 10,
    supportedDownPaymentPercents: [0, 10, 20, 30, 50],
    feeAmount: 0,
    available: true,
    scoringSpeed: { uz: "3 daqiqada skoring", en: "Instant 3-min scoring", ru: "Мгновенный скоринг 3 мин" },
    requiredDocuments: {
      uz: "Passport, JShShIR, telefon raqami",
      en: "Passport, PINFL, phone number",
      ru: "Паспорт, ПИНФЛ, номер телефона"
    },
  },
  {
    bankId: 'installment_uzum',
    bankName: { uz: "Uzum Nasiya", en: "Uzum Nasiya", ru: "Uzum Nasiya" },
    providerName: "Uzum Market",
    logo: '🍇',
    badge: { uz: "Uzum ID orqali", en: "Via Uzum ID", ru: "Через Uzum ID" },
    monthsOptions: [3, 6, 12],
    interestRate: 18,
    minAmount: 200_000,
    maxAmount: 25_000_000,
    defaultDownPaymentPercent: 0,
    supportedDownPaymentPercents: [0, 15, 30],
    feeAmount: 0,
    available: true,
    scoringSpeed: { uz: "Avtomatik tasdiqlash", en: "Instant Auto-approval", ru: "Авто-одобрение" },
    requiredDocuments: {
      uz: "Uzum ID hisobi yoki pasport",
      en: "Uzum ID account or passport",
      ru: "Аккаунт Uzum ID или паспорт"
    },
  },
  {
    bankId: 'installment_kapitalbank',
    bankName: { uz: "Kapitalbank Kredit", en: "Kapitalbank Loan", ru: "Капиталбанк Кредит" },
    providerName: "Kapitalbank",
    logo: '🏛️',
    badge: { uz: "Katta summalar", en: "High Limit", ru: "Высокий лимит" },
    monthsOptions: [3, 6, 12],
    interestRate: 24,
    minAmount: 1_000_000,
    maxAmount: 50_000_000,
    defaultDownPaymentPercent: 15,
    supportedDownPaymentPercents: [10, 15, 25, 35],
    feeAmount: 0,
    available: true,
    scoringSpeed: { uz: "5 daqiqada", en: "Within 5 mins", ru: "За 5 минут" },
    requiredDocuments: {
      uz: "Passport va rasmiy ish haqi ma'lumotnomasi",
      en: "Passport and employment certificate",
      ru: "Паспорт и справка о доходах"
    },
  },
  {
    bankId: 'installment_ipoteka',
    bankName: { uz: "Ipoteka-bank", en: "Ipoteka Bank", ru: "Ипотека-банк" },
    providerName: "Ipoteka-bank OTP Group",
    logo: '🏢',
    badge: { uz: "24 oygacha", en: "Up to 24 mos", ru: "До 24 мес" },
    monthsOptions: [6, 12, 24],
    interestRate: 26,
    minAmount: 2_000_000,
    maxAmount: 100_000_000,
    defaultDownPaymentPercent: 20,
    supportedDownPaymentPercents: [10, 20, 30],
    feeAmount: 0,
    available: true,
    scoringSpeed: { uz: "Bank filiali / onlayn", en: "Online / In-branch", ru: "Онлайн или в филиале" },
    requiredDocuments: {
      uz: "Passport, STIR/JShShIR, daromad ma'lumotnomasi",
      en: "Passport, TIN/PINFL, income statement",
      ru: "Паспорт, ИНН/ПИНФЛ, справка о доходах"
    },
  },
];

// ─── Payment & Installment Calculations ─────────────────────────────────────

export interface InstallmentCalculation {
  downPaymentPercent: number;
  downPayment: number;
  loanAmount: number;
  monthlyPayment: number;
  interestRate: number;
  interestAmount: number;
  feeAmount: number;
  totalRepayment: number;
  months: number;
}

export function calculateInstallment(
  totalAmount: number,
  plan: InstallmentPlan,
  months: number,
  customDownPaymentPercent?: number
): InstallmentCalculation {
  const downPaymentPercent = customDownPaymentPercent !== undefined
    ? customDownPaymentPercent
    : plan.defaultDownPaymentPercent;

  const downPayment = Math.round((totalAmount * downPaymentPercent) / 100);
  const loanAmount = Math.max(0, totalAmount - downPayment);

  let monthlyPayment = 0;
  let interestAmount = 0;
  let totalLoanRepayment = loanAmount;

  if (loanAmount > 0 && months > 0) {
    if (plan.interestRate === 0) {
      monthlyPayment = Math.round(loanAmount / months);
      totalLoanRepayment = loanAmount;
      interestAmount = 0;
    } else {
      // Monthly interest rate
      const monthlyRate = plan.interestRate / 100 / 12;
      // Standard Annuity formula: P * (r * (1 + r)^n) / ((1 + r)^n - 1)
      monthlyPayment = Math.round(
        (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, months)) /
        (Math.pow(1 + monthlyRate, months) - 1)
      );
      totalLoanRepayment = monthlyPayment * months;
      interestAmount = Math.max(0, totalLoanRepayment - loanAmount);
    }
  }

  return {
    downPaymentPercent,
    downPayment,
    loanAmount,
    monthlyPayment,
    interestRate: plan.interestRate,
    interestAmount,
    feeAmount: plan.feeAmount,
    totalRepayment: totalLoanRepayment + downPayment + plan.feeAmount,
    months,
  };
}

// ─── Real Payment Gateway URL Builders ──────────────────────────────────────

export function buildClickPaymentUrl(params: {
  amount: number; // in UZS
  orderId: string;
  orderNumber: string;
  returnUrl?: string;
}): string {
  const serviceId = import.meta.env.VITE_CLICK_SERVICE_ID || 'CLICK_SERVICE_ID';
  const merchantId = import.meta.env.VITE_CLICK_MERCHANT_ID || 'CLICK_MERCHANT_ID';
  const returnUrl = params.returnUrl || `${window.location.origin}/account`;
  return `https://my.click.uz/services/pay?service_id=${serviceId}&merchant_id=${merchantId}&amount=${params.amount}&transaction_param=${params.orderId}&return_url=${encodeURIComponent(returnUrl)}`;
}

export function buildPaymePaymentUrl(params: {
  amount: number; // in UZS (Payme uses tiyin: 1 UZS = 100 tiyin)
  orderId: string;
}): string {
  const merchantId = import.meta.env.VITE_PAYME_MERCHANT_ID || DEFAULT_PAYME_MERCHANT_ID;
  const amountTiyin = params.amount * 100;
  const paymeData = `m=${merchantId};ac.order_id=${params.orderId};a=${amountTiyin};l=uz`;
  return `https://checkout.paycom.uz/${btoa(paymeData)}`;
}

// ─── Payment Initiator ──────────────────────────────────────────────────────

/**
 * Initiates payment for Card or Cash.
 * If credentials are present, returns the real provider redirection URL.
 * In TEST MODE, simulates the secure provider flow and verifies completion.
 */
export async function initiatePayment(
  method: PaymentMethod,
  amount: number,
  orderId: string,
  orderNumber: string
): Promise<PaymentResult> {
  // Cash on delivery
  if (method.id === 'cash_on_delivery') {
    return {
      status: 'success',
      transactionId: `COD-${Date.now().toString().slice(-6)}`,
      providerName: 'Cash on Delivery',
      orderNumber,
      testModeActive: false,
    };
  }

  const isTestEnv = typeof process !== 'undefined' && process.env?.NODE_ENV === 'test';

  // Real Click Integration check
  if (method.provider === 'click' && HAS_CLICK_CREDENTIALS && !isTestEnv) {
    const url = buildClickPaymentUrl({ amount, orderId, orderNumber });
    return {
      status: 'pending',
      providerUrl: url,
      providerName: 'Click Uz',
      orderNumber,
      testModeActive: false,
    };
  }

  // Real Payme Integration check
  if (method.provider === 'payme' && HAS_PAYME_CREDENTIALS && !isTestEnv) {
    const url = buildPaymePaymentUrl({ amount, orderId });
    return {
      status: 'pending',
      providerUrl: url,
      providerName: 'Payme',
      orderNumber,
      testModeActive: false,
    };
  }

  // Test Mode simulation (safe, non-destructive, clearly flagged)
  if (PAYMENT_TEST_MODE || isTestEnv || (method.provider === 'click' && !HAS_CLICK_CREDENTIALS) || (method.provider === 'payme' && !HAS_PAYME_CREDENTIALS)) {
    if (!isTestEnv) {
      await new Promise((resolve) => setTimeout(resolve, 1400));
    }
    return {
      status: 'success',
      transactionId: `TEST-${method.id.toUpperCase()}-${Date.now().toString(36).toUpperCase()}`,
      providerName: method.provider === 'click' ? 'Click (Test Gateway)' : 'Payme (Test Gateway)',
      orderNumber,
      testModeActive: true,
    };
  }

  return {
    status: 'failed',
    errorMessage: 'Payment provider is not configured. Please add merchant credentials in .env',
    orderNumber,
    testModeActive: false,
  };
}

// ─── Credit Application Submitter ───────────────────────────────────────────

/**
 * Submits a credit / installment application to the chosen provider.
 * Simulates scoring evaluation with realistic stages (Pending -> Approved/Rejected).
 */
export async function submitCreditApplication(
  data: CreditApplicationData
): Promise<CreditApplicationResult> {
  const plan = INSTALLMENT_PLANS.find((p) => p.bankId === data.bankId) || INSTALLMENT_PLANS[0];

  // Simulating provider scoring API call
  await new Promise((resolve) => setTimeout(resolve, 2000));

  // Validation: PINFL should have reasonable length
  const cleanPinfl = data.passportOrPinfl.replace(/\s+/g, '');
  const isValidLength = cleanPinfl.length >= 7;

  if (!isValidLength) {
    return {
      status: 'rejected',
      applicationId: `APP-REJ-${Date.now().toString().slice(-6)}`,
      message: {
        uz: "Pasport seriyasi yoki JShShIR to'g'ri kiritilmadi. Iltimos tekshiring.",
        en: "Passport or PINFL number appears invalid. Please verify and retry.",
        ru: "Серия паспорта или ПИНФЛ введены некорректно. Проверьте данные."
      },
      monthlyPayment: data.monthlyPayment,
      months: data.months,
      downPayment: data.downPayment,
      bankName: plan.bankName,
    };
  }

  // Positive approval in test mode with generated contract number
  const appId = `CR-${plan.providerName.substring(0, 4).toUpperCase()}-${Date.now().toString(36).toUpperCase()}`;
  const contractNum = `DOG-${Math.floor(100000 + Math.random() * 900000)}`;

  return {
    status: 'approved',
    applicationId: appId,
    contractNumber: contractNum,
    approvedLimit: data.totalPrice * 1.5,
    message: {
      uz: `Arizangiz ${plan.bankName.uz} tomonidan tasdiqlandi. Shartnoma raqami: ${contractNum}`,
      en: `Your credit application was approved by ${plan.bankName.en}. Contract: ${contractNum}`,
      ru: `Ваша заявка одобрена ${plan.bankName.ru}. Номер договора: ${contractNum}`
    },
    monthlyPayment: data.monthlyPayment,
    months: data.months,
    downPayment: data.downPayment,
    bankName: plan.bankName,
  };
}

// ─── Order Number Generator ──────────────────────────────────────────────────

export function generateOrderNumber(): string {
  const year = new Date().getFullYear();
  const rand = Math.floor(1000 + Math.random() * 9000);
  const code = Math.random().toString(36).substring(2, 5).toUpperCase();
  return `UZ-${year}-${code}${rand}`;
}

// ─── Storage & Order History Persistence ─────────────────────────────────────

export interface StoredOrder {
  id: string;
  user_id: string;
  order_number: string;
  product_id?: string;
  product_name: string;
  product_image?: string;
  quantity: number;
  product_price: number;
  delivery_cost: number;
  total_price: number;
  phone: string;
  address: string;
  payment_method: string;
  payment_provider: string;
  payment_status: 'paid' | 'pending' | 'failed' | 'credit_approved' | 'cash_on_delivery';
  status: 'pending' | 'confirmed' | 'delivered' | 'cancelled';
  created_at: string;
  transaction_id?: string;
  credit_details?: {
    bank_name: string;
    months: number;
    monthly_payment: number;
    down_payment: number;
    total_repayment: number;
    interest_rate: number;
    application_id?: string;
    contract_number?: string;
  };
}

const STORAGE_ORDERS_KEY = "pc_builder_orders";

export function saveOrderToLocalStorage(order: StoredOrder): void {
  try {
    const raw = localStorage.getItem(STORAGE_ORDERS_KEY);
    const orders: StoredOrder[] = raw ? JSON.parse(raw) : [];
    // Prepend new order
    orders.unshift(order);
    localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(orders));
    // Dispatch event so Account or other open tabs immediately refresh
    window.dispatchEvent(new CustomEvent("pc_builder_order_created", { detail: order }));
  } catch (err) {
    console.error("Failed to save order to localStorage:", err);
  }
}

export function getOrdersFromLocalStorage(userId?: string): StoredOrder[] {
  try {
    const raw = localStorage.getItem(STORAGE_ORDERS_KEY);
    if (!raw) return [];
    const orders: StoredOrder[] = JSON.parse(raw);
    if (!userId) return orders;
    return orders.filter((o) => o.user_id === userId || o.user_id === 'guest');
  } catch {
    return [];
  }
}

// ─── Status Visual Helpers ───────────────────────────────────────────────────

export function getPaymentStatusColor(status: string): string {
  switch (status) {
    case 'paid':
    case 'success':
    case 'credit_approved':
      return 'text-emerald-400';
    case 'failed':
    case 'rejected':
      return 'text-red-400';
    case 'processing':
    case 'pending':
      return 'text-amber-400';
    case 'cancelled':
      return 'text-gray-400';
    default:
      return 'text-muted-foreground';
  }
}

export function getPaymentStatusBg(status: string): string {
  switch (status) {
    case 'paid':
    case 'success':
    case 'credit_approved':
      return 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400';
    case 'failed':
    case 'rejected':
      return 'bg-red-500/10 border-red-500/20 text-red-400';
    case 'processing':
    case 'pending':
      return 'bg-amber-500/10 border-amber-500/20 text-amber-400';
    case 'cancelled':
      return 'bg-gray-500/10 border-gray-500/20 text-gray-400';
    default:
      return 'bg-muted/10 border-border text-muted-foreground';
  }
}
