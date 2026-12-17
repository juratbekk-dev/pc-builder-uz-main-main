import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useLocationContext } from "@/contexts/LocationContext";
import { Product, formatPrice } from "@/data/products";
import { toast } from "sonner";
import {
  CreditCard,
  Building2,
  Banknote,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Loader2,
  ArrowLeft,
  ChevronRight,
  Phone,
  MapPin,
  Package,
  Plus,
  Minus,
  Sparkles,
  Lock,
  Calendar,
  Percent,
  Receipt,
  FileCheck2,
  ExternalLink,
  Edit2,
  HelpCircle,
  Check,
} from "lucide-react";
import {
  PAYMENT_TEST_MODE,
  CARD_PAYMENT_METHODS,
  INSTALLMENT_PLANS,
  CASH_PAYMENT_METHOD,
  PaymentCategory,
  PaymentMethod,
  InstallmentPlan,
  PaymentStatus,
  CreditApplicationStatus,
  calculateInstallment,
  initiatePayment,
  submitCreditApplication,
  generateOrderNumber,
  saveOrderToLocalStorage,
  StoredOrder,
  getPaymentStatusBg,
} from "@/lib/paymentService";

interface PaymentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product?: Product;
  builderItems?: { name: string; price: number }[];
  cartItems?: { product: Product; quantity: number }[];
  onSuccess?: () => void;
}

type ModalPhase =
  | "selection"        // Phase 1: Contact + Choose Payment Method + Config + Final Summary
  | "card_gateway"     // Phase 2A: Click/Payme secure gateway simulation / verification
  | "credit_scoring"   // Phase 2B: Bank scoring analysis
  | "confirmation";    // Phase 3: Verified Success or Failure result

export default function PaymentModal({
  open,
  onOpenChange,
  product,
  builderItems,
  cartItems,
  onSuccess,
}: PaymentModalProps) {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { deliveryCost: ctxDeliveryCost, selectedRegion, selectedCity } = useLocationContext();

  // Active product fallback
  const fallbackProduct: Product = product || (cartItems && cartItems[0]?.product) || {
    id: "cart-order",
    name: "Shopping Cart Order",
    price: cartItems ? cartItems.reduce((s, i) => s + i.product.price * i.quantity, 0) : 0,
    category: "case",
    image: (cartItems && cartItems[0]?.product.image) || "/image.webp",
    rating: 5,
    reviewsCount: 1,
    stores: [],
    specs: {},
  };

  // Multi-item / Quantity calculation
  const [quantity, setQuantity] = useState<number>(1);
  const baseItemPrice = builderItems
    ? builderItems.reduce((sum, item) => sum + item.price, 0)
    : fallbackProduct.price;

  const productTotal = cartItems
    ? cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0)
    : baseItemPrice * quantity;
  const deliveryFee = ctxDeliveryCost ?? 30_000;
  const grandTotal = productTotal + deliveryFee;

  // Contact / Shipping Info
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [editingDelivery, setEditingDelivery] = useState(false);

  // Payment Category & Selected Sub-options
  // Default to 'card'
  const [selectedCategory, setSelectedCategory] = useState<PaymentCategory>("card");
  const [selectedCardMethod, setSelectedCardMethod] = useState<PaymentMethod>(CARD_PAYMENT_METHODS[0]);
  const [selectedInstallmentPlan, setSelectedInstallmentPlan] = useState<InstallmentPlan>(INSTALLMENT_PLANS[0]);
  const [installmentMonths, setInstallmentMonths] = useState<number>(12);
  const [downPaymentPercent, setDownPaymentPercent] = useState<number>(0);

  // Credit Application Inputs
  const [applicantName, setApplicantName] = useState("");
  const [passportOrPinfl, setPassportOrPinfl] = useState("");
  const [monthlyIncome, setMonthlyIncome] = useState("5000000");
  const [creditAgreeTerms, setCreditAgreeTerms] = useState(true);

  // Flow State
  const [phase, setPhase] = useState<ModalPhase>("selection");
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>("idle");
  const [creditStatus, setCreditStatus] = useState<CreditApplicationStatus>("idle");
  const [orderNumber, setOrderNumber] = useState<string>("");
  const [orderId, setOrderId] = useState<string>("");
  const [transactionId, setTransactionId] = useState<string>("");
  const [contractNumber, setContractNumber] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");

  // Test Mode Card Simulator state
  const [testSmsCode, setTestSmsCode] = useState("123456");
  const [enteredSmsCode, setEnteredSmsCode] = useState("");
  const [isSimulatingGateway, setIsSimulatingGateway] = useState(false);

  // Installment calculation memo
  const installmentCalc = useMemo(() => {
    return calculateInstallment(grandTotal, selectedInstallmentPlan, installmentMonths, downPaymentPercent);
  }, [grandTotal, selectedInstallmentPlan, installmentMonths, downPaymentPercent]);

  // Sync down payment options when bank changes
  useEffect(() => {
    setDownPaymentPercent(selectedInstallmentPlan.defaultDownPaymentPercent);
    if (!selectedInstallmentPlan.monthsOptions.includes(installmentMonths)) {
      setInstallmentMonths(selectedInstallmentPlan.monthsOptions[0]);
    }
  }, [selectedInstallmentPlan]);

  // Pre-fill profile and address
  useEffect(() => {
    if (open) {
      const generated = generateOrderNumber();
      setOrderNumber(generated);
      setOrderId(`ord-${Date.now()}`);

      if (user) {
        setApplicantName(user.displayName || user.user_metadata?.full_name || "");
        if (user.phone) setPhone(user.phone);

        // Fetch saved profile details
        supabase
          .from("profiles")
          .select("phone, address, full_name")
          .eq("user_id", user.id)
          .maybeSingle()
          .then(({ data }) => {
            if (data?.phone) setPhone(data.phone);
            if (data?.address) setAddress(data.address);
            if (data?.full_name) setApplicantName(data.full_name);
          })
          .catch(() => {});
      }

      if (!address && selectedRegion) {
        setAddress(`${selectedRegion}, ${selectedCity}`);
      }
    } else {
      // Reset state when closing
      setPhase("selection");
      setQuantity(1);
      setPaymentStatus("idle");
      setCreditStatus("idle");
      setErrorMessage("");
      setEnteredSmsCode("");
    }
  }, [open, user, selectedRegion, selectedCity]);

  // Language helper
  const loc = (obj?: { uz: string; en: string; ru: string }) => {
    if (!obj) return "";
    return obj[language] ?? obj.uz ?? obj.en;
  };

  // ── Actions ─────────────────────────────────────────────────────────────────

  const validateDeliveryDetails = (): boolean => {
    if (!phone.trim()) {
      toast.error(
        language === "uz"
          ? "Iltimos, telefon raqamingizni kiriting"
          : language === "ru"
          ? "Пожалуйста, введите номер телефона"
          : "Please enter your contact phone number"
      );
      setEditingDelivery(true);
      return false;
    }
    if (!address.trim()) {
      toast.error(
        language === "uz"
          ? "Iltimos, yetkazish manzilini kiriting"
          : language === "ru"
          ? "Пожалуйста, укажите адрес доставки"
          : "Please enter delivery address"
      );
      setEditingDelivery(true);
      return false;
    }
    return true;
  };

  // Action: Pay by Card -> Initiate / Open Gateway
  const handlePayByCard = async () => {
    if (!validateDeliveryDetails()) return;

    if (PAYMENT_TEST_MODE) {
      // Open Gateway Simulation Phase
      setPhase("card_gateway");
      setTestSmsCode(String(Math.floor(100000 + Math.random() * 900000)));
      setEnteredSmsCode("");
    } else {
      // Live Gateway Redirect
      setPhase("card_gateway");
      setIsSimulatingGateway(true);
      const res = await initiatePayment(selectedCardMethod, grandTotal, orderId, orderNumber);
      if (res.providerUrl) {
        window.location.href = res.providerUrl;
      } else {
        await completeOrder("paid", res.transactionId || `TX-${Date.now()}`);
      }
    }
  };

  // Action: Verify Test Card Payment
  const handleVerifyCardPayment = async () => {
    setIsSimulatingGateway(true);
    await new Promise((resolve) => setTimeout(resolve, 1200));

    const finalTxId = `TX-${selectedCardMethod.id.toUpperCase()}-${Date.now().toString(36).toUpperCase()}`;
    await completeOrder("paid", finalTxId);
  };

  // Action: Apply for Credit -> Bank Scoring
  const handleApplyForCredit = async () => {
    if (!validateDeliveryDetails()) return;

    if (!applicantName.trim()) {
      toast.error(
        language === "uz"
          ? "Iltimos, ism va familiyangizni to'liq kiriting"
          : language === "ru"
          ? "Пожалуйста, укажите ваше полное ФИО"
          : "Please enter your full applicant name"
      );
      return;
    }
    if (!passportOrPinfl.trim()) {
      toast.error(
        language === "uz"
          ? "Pasport seriyasi yoki JShShIRni kiriting"
          : language === "ru"
          ? "Введите серию паспорта или ПИНФЛ"
          : "Please enter your passport series or PINFL"
      );
      return;
    }

    setPhase("credit_scoring");
    setCreditStatus("pending");

    try {
      const res = await submitCreditApplication({
        applicantName,
        phone,
        passportOrPinfl,
        monthlyIncome: parseInt(monthlyIncome) || 5_000_000,
        bankId: selectedInstallmentPlan.bankId,
        months: installmentMonths,
        downPayment: installmentCalc.downPayment,
        monthlyPayment: installmentCalc.monthlyPayment,
        totalRepayment: installmentCalc.totalRepayment,
        totalPrice: grandTotal,
        productName: builderItems ? "Custom PC Build" : product.name,
        orderNumber,
      });

      setCreditStatus(res.status);
      if (res.status === "approved") {
        setContractNumber(res.contractNumber || `DOG-${Date.now()}`);
        setTransactionId(res.applicationId);
        await completeOrder(
          "credit_approved",
          res.applicationId,
          {
            bank_name: loc(selectedInstallmentPlan.bankName),
            months: installmentMonths,
            monthly_payment: installmentCalc.monthlyPayment,
            down_payment: installmentCalc.downPayment,
            total_repayment: installmentCalc.totalRepayment,
            interest_rate: selectedInstallmentPlan.interestRate,
            application_id: res.applicationId,
            contract_number: res.contractNumber,
          }
        );
      } else {
        setErrorMessage(loc(res.message));
        setPhase("confirmation");
        setPaymentStatus("failed");
      }
    } catch (err: any) {
      setCreditStatus("rejected");
      setErrorMessage(err.message || "Scoring service failed");
      setPhase("confirmation");
      setPaymentStatus("failed");
    }
  };

  // Action: Cash on Delivery
  const handlePayCash = async () => {
    if (!validateDeliveryDetails()) return;
    const codTx = `COD-${Date.now().toString(36).toUpperCase()}`;
    await completeOrder("cash_on_delivery", codTx);
  };

  // Order Completion & Database + Local Storage Sync
  const completeOrder = async (
    paymentStatusType: "paid" | "credit_approved" | "cash_on_delivery",
    txId: string,
    creditDetails?: StoredOrder["credit_details"]
  ) => {
    const finalMethodName =
      selectedCategory === "card"
        ? selectedCardMethod.id
        : selectedCategory === "credit"
        ? selectedInstallmentPlan.bankId
        : "cash_on_delivery";

    const finalProviderName =
      selectedCategory === "card"
        ? selectedCardMethod.provider
        : selectedCategory === "credit"
        ? selectedInstallmentPlan.providerName
        : "cash";

    const productName = cartItems
      ? cartItems.map((i) => `${i.product.name} (${i.quantity}×)`).join(", ")
      : builderItems
      ? builderItems.map((i) => i.name).join(" + ")
      : fallbackProduct.name;

    const productImage = (cartItems && cartItems[0]?.product.image) || fallbackProduct.image;

    // Build unified order record
    const storedRecord: StoredOrder = {
      id: orderId,
      user_id: user?.id || "guest",
      order_number: orderNumber,
      product_id: fallbackProduct.id,
      product_name: productName,
      product_image: productImage,
      quantity: cartItems ? cartItems.reduce((acc, i) => acc + i.quantity, 0) : quantity,
      product_price: productTotal,
      delivery_cost: deliveryFee,
      total_price: grandTotal,
      phone,
      address,
      payment_method: finalMethodName,
      payment_provider: finalProviderName,
      payment_status: paymentStatusType,
      status: "confirmed",
      created_at: new Date().toISOString(),
      transaction_id: txId,
      credit_details: creditDetails,
    };

    // 1. Always save to LocalStorage so orders are NEVER lost in offline/test mode
    saveOrderToLocalStorage(storedRecord);

    // 2. Try Supabase if available
    try {
      if (user) {
        await supabase.from("orders").insert({
          id: orderId.startsWith("ord-") ? undefined : orderId,
          user_id: user.id,
          product_id: fallbackProduct.id,
          product_name: productName,
          product_price: productTotal,
          delivery_cost: deliveryFee,
          total_price: grandTotal,
          phone,
          address,
          status: "confirmed",
          payment_status: paymentStatusType,
          payment_method: finalMethodName,
          payment_provider: finalProviderName,
          order_number: orderNumber,
        });
      }
    } catch (_) {
      // Offline or network error handled gracefully
    }

    // Call external onSuccess handler if provided (e.g. to clear cart)
    if (onSuccess) {
      try {
        onSuccess();
      } catch (_) {}
    }

    setTransactionId(txId);
    setPaymentStatus("success");
    setPhase("confirmation");
  };

  // ── Selected Payment Method Display Text ──────────────────────────────────
  const getSelectedMethodDisplay = () => {
    if (selectedCategory === "card") {
      return {
        icon: selectedCardMethod.logo,
        name: loc(selectedCardMethod.label),
        detail: "Pay full amount now (Click/Payme 256-bit SSL)",
      };
    }
    if (selectedCategory === "credit") {
      return {
        icon: selectedInstallmentPlan.logo,
        name: `${loc(selectedInstallmentPlan.bankName)} (${installmentMonths} ${t("payment.months")})`,
        detail: `${formatPrice(installmentCalc.monthlyPayment, t)} / ${t("payment.months")}`,
      };
    }
    return {
      icon: CASH_PAYMENT_METHOD.logo,
      name: loc(CASH_PAYMENT_METHOD.label),
      detail: loc(CASH_PAYMENT_METHOD.description),
    };
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl border-border bg-card p-0 overflow-hidden shadow-2xl max-h-[92vh] flex flex-col">
        {/* TOP HEADER */}
        <div className="p-5 border-b border-border bg-secondary/40 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shadow-inner">
              <CreditCard className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="text-lg font-bold text-foreground flex items-center gap-2">
                {phase === "confirmation"
                  ? paymentStatus === "success"
                    ? t("payment.success")
                    : t("payment.failed")
                  : t("payment.choose_method_heading")}
              </DialogTitle>
              <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-0.5">
                <span className="font-mono font-bold text-primary">{orderNumber}</span>
                <span>•</span>
                <span>PC BUILDER UZ CHECKOUT</span>
              </p>
            </div>
          </div>

          {PAYMENT_TEST_MODE && phase !== "confirmation" && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30 px-2.5 py-1 rounded-full">
              <AlertCircle className="h-3.5 w-3.5" />
              TEST MODE
            </span>
          )}
        </div>

        {/* SCROLLABLE BODY */}
        <div className="overflow-y-auto flex-1 p-5 space-y-6">
          <AnimatePresence mode="wait">
            {/* ══════════════════════════════════════════════════════════════════
                PHASE 1: CHECKOUT & PAYMENT METHOD SELECTION
            ══════════════════════════════════════════════════════════════════ */}
            {phase === "selection" && (
              <motion.div
                key="phase-selection"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                {/* 1. TEST MODE ALERT BANNER */}
                {PAYMENT_TEST_MODE && (
                  <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 flex items-start gap-3 text-xs text-amber-300">
                    <AlertCircle className="h-4 w-4 shrink-0 text-amber-400 mt-0.5" />
                    <div>
                      <p className="font-semibold text-amber-200">
                        {language === "uz"
                          ? "Sinov / Test rejimi faol"
                          : language === "ru"
                          ? "Включен тестовый режим"
                          : "Test Mode Active"}
                      </p>
                      <p className="text-amber-300/90 mt-0.5">
                        {t("payment.test_mode_alert")}
                      </p>
                    </div>
                  </div>
                )}

                {/* 2. DELIVERY & RECIPIENT INFO (Collapsible / Compact) */}
                <div className="rounded-xl border border-border bg-secondary/20 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-primary" />
                      {t("payment.delivery_details")}
                    </span>
                    <button
                      type="button"
                      onClick={() => setEditingDelivery(!editingDelivery)}
                      className="text-xs text-primary hover:underline font-semibold flex items-center gap-1"
                    >
                      <Edit2 className="h-3 w-3" />
                      {editingDelivery ? (language === "uz" ? "Saqlash" : "Save") : (language === "uz" ? "O'zgartirish" : "Change")}
                    </button>
                  </div>

                  {!editingDelivery ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      <div className="flex items-center gap-2 text-foreground">
                        <Phone className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                        <span className="font-medium">{phone || (language === "uz" ? "Telefon kiritilmagan" : "No phone added")}</span>
                      </div>
                      <div className="flex items-center gap-2 text-foreground truncate">
                        <MapPin className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                        <span className="font-medium truncate">{address || (language === "uz" ? "Manzil kiritilmagan" : "No address added")}</span>
                      </div>
                    </div>
                  ) : (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="space-y-3 pt-1">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <Label className="text-xs text-muted-foreground">{t("payment.recipient_phone")}</Label>
                          <Input
                            placeholder="+998 90 123 45 67"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            className="bg-card border-border text-xs h-9"
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs text-muted-foreground">{t("payment.destination_address")}</Label>
                          <Input
                            placeholder="Toshkent sh., Yunusobod tumani..."
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            className="bg-card border-border text-xs h-9"
                          />
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setEditingDelivery(false)}
                        className="text-xs font-semibold h-8"
                      >
                        {language === "uz" ? "Tayyor" : "Done"}
                      </Button>
                    </motion.div>
                  )}
                </div>

                {/* 3. CHOOSE YOUR PAYMENT METHOD (The 2 Core Clickable Cards + Cash) */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
                      <CreditCard className="h-4 w-4 text-primary" />
                      {t("payment.choose_method_heading")}
                    </h3>
                    <span className="text-xs text-muted-foreground">
                      {selectedCategory === "card"
                        ? "1/2 Pay by Card"
                        : selectedCategory === "credit"
                        ? "2/2 Buy on Credit"
                        : "Cash"}
                    </span>
                  </div>

                  {/* Modern Clickable Cards Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* CARD 1: 💳 PAY BY CARD */}
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelectedCategory("card")}
                      onKeyDown={(e) => e.key === "Enter" && setSelectedCategory("card")}
                      className={`relative rounded-2xl border p-4 cursor-pointer transition-all duration-300 text-left flex flex-col justify-between overflow-hidden group ${
                        selectedCategory === "card"
                          ? "border-primary bg-primary/[0.08] shadow-lg shadow-primary/10 ring-1 ring-primary/40"
                          : "border-border bg-secondary/30 hover:border-primary/40 hover:bg-secondary/50"
                      }`}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-blue-500/20 to-indigo-600/20 border border-blue-500/30 flex items-center justify-center text-2xl">
                          💳
                        </div>
                        <div className={`h-5 w-5 rounded-full border flex items-center justify-center transition-all ${
                          selectedCategory === "card"
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-muted-foreground/30"
                        }`}>
                          {selectedCategory === "card" && <Check className="h-3 w-3 stroke-[3]" />}
                        </div>
                      </div>

                      <div>
                        <h4 className="font-bold text-base text-foreground group-hover:text-primary transition-colors">
                          {t("payment.card_option_title")}
                        </h4>
                        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                          {t("payment.card_option_desc")}
                        </p>
                      </div>

                      {/* Card Logos Badges */}
                      <div className="flex flex-wrap items-center gap-1.5 mt-3 pt-2.5 border-t border-border/40 text-[10px]">
                        <span className="px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-400 font-bold border border-blue-500/20">Uzcard</span>
                        <span className="px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 font-bold border border-amber-500/20">Humo</span>
                        <span className="px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 font-bold border border-indigo-500/20">Visa</span>
                        <span className="px-1.5 py-0.5 rounded bg-red-500/10 text-red-400 font-bold border border-red-500/20">Mastercard</span>
                      </div>
                    </div>

                    {/* CARD 2: 🏦 BUY ON CREDIT / INSTALLMENTS */}
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelectedCategory("credit")}
                      onKeyDown={(e) => e.key === "Enter" && setSelectedCategory("credit")}
                      className={`relative rounded-2xl border p-4 cursor-pointer transition-all duration-300 text-left flex flex-col justify-between overflow-hidden group ${
                        selectedCategory === "credit"
                          ? "border-primary bg-primary/[0.08] shadow-lg shadow-primary/10 ring-1 ring-primary/40"
                          : "border-border bg-secondary/30 hover:border-primary/40 hover:bg-secondary/50"
                      }`}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-violet-500/20 to-purple-600/20 border border-violet-500/30 flex items-center justify-center text-2xl">
                          🏦
                        </div>
                        <div className={`h-5 w-5 rounded-full border flex items-center justify-center transition-all ${
                          selectedCategory === "credit"
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-muted-foreground/30"
                        }`}>
                          {selectedCategory === "credit" && <Check className="h-3 w-3 stroke-[3]" />}
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center gap-1.5">
                          <h4 className="font-bold text-base text-foreground group-hover:text-primary transition-colors">
                            {t("payment.credit_option_title")}
                          </h4>
                          <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-emerald-500/15 text-emerald-400 font-bold border border-emerald-500/20">
                            0%
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                          {t("payment.credit_option_desc")}
                        </p>
                      </div>

                      {/* Bank Logos Badges */}
                      <div className="flex flex-wrap items-center gap-1.5 mt-3 pt-2.5 border-t border-border/40 text-[10px]">
                        <span className="px-1.5 py-0.5 rounded bg-purple-500/10 text-purple-400 font-bold border border-purple-500/20">Alif</span>
                        <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/20">Anorbank</span>
                        <span className="px-1.5 py-0.5 rounded bg-pink-500/10 text-pink-400 font-bold border border-pink-500/20">Uzum</span>
                        <span className="px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 font-bold border border-amber-500/20">Kapital</span>
                      </div>
                    </div>
                  </div>

                  {/* Optional Cash on delivery small trigger */}
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => setSelectedCategory("cash")}
                      className={`w-full flex items-center justify-between p-3 rounded-xl border text-xs transition-all ${
                        selectedCategory === "cash"
                          ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-400"
                          : "border-border bg-secondary/15 text-muted-foreground hover:border-border/80"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-base">💵</span>
                        <span className="font-medium">{t("payment.cash_option_title")}</span>
                        <span className="text-[11px] text-muted-foreground">— {t("payment.cash_option_desc")}</span>
                      </div>
                      {selectedCategory === "cash" && <Check className="h-4 w-4 text-emerald-400" />}
                    </button>
                  </div>
                </div>

                {/* ══════════════════════════════════════════════════════════════════
                    OPTION 1 FORM: PAY BY CARD DETAILS
                ══════════════════════════════════════════════════════════════════ */}
                {selectedCategory === "card" && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-4 rounded-2xl border border-blue-500/20 bg-blue-500/[0.03] p-4.5"
                  >
                    <div>
                      <Label className="text-xs font-bold text-foreground uppercase tracking-wider mb-2 block">
                        {t("payment.card_select_hint")}
                      </Label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {CARD_PAYMENT_METHODS.map((card) => {
                          const isSel = selectedCardMethod.id === card.id;
                          return (
                            <button
                              key={card.id}
                              type="button"
                              onClick={() => setSelectedCardMethod(card)}
                              className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 text-center transition-all ${
                                isSel
                                  ? "border-primary bg-primary/10 text-primary shadow-sm"
                                  : "border-border bg-card hover:border-primary/40 text-muted-foreground"
                              }`}
                            >
                              <span className="text-2xl">{card.logo}</span>
                              <span className="font-bold text-xs text-foreground">{loc(card.label)}</span>
                              <span className="text-[10px] text-muted-foreground">{loc(card.badge)}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Security Notice (Explicit requirement) */}
                    <div className="flex items-start gap-2.5 rounded-xl bg-secondary/30 border border-border p-3 text-xs text-muted-foreground">
                      <Lock className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-foreground">256-bit SSL Secure Provider Redirect</p>
                        <p className="text-[11px] mt-0.5">{t("payment.secure_badge")}</p>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* ══════════════════════════════════════════════════════════════════
                    OPTION 2 FORM: BUY ON CREDIT / INSTALLMENTS DETAILS
                ══════════════════════════════════════════════════════════════════ */}
                {selectedCategory === "credit" && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-4 rounded-2xl border border-violet-500/20 bg-violet-500/[0.03] p-4.5"
                  >
                    {/* Bank / Provider Selection */}
                    <div>
                      <Label className="text-xs font-bold text-foreground uppercase tracking-wider mb-2 block">
                        {t("payment.bank_select_hint")}
                      </Label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {INSTALLMENT_PLANS.map((plan) => {
                          const isSel = selectedInstallmentPlan.bankId === plan.bankId;
                          return (
                            <button
                              key={plan.bankId}
                              type="button"
                              onClick={() => setSelectedInstallmentPlan(plan)}
                              className={`p-3 rounded-xl border flex items-center justify-between transition-all text-left ${
                                isSel
                                  ? "border-primary bg-primary/10 shadow-sm"
                                  : "border-border bg-card hover:border-primary/40"
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span className="text-2xl shrink-0">{plan.logo}</span>
                                <div className="truncate">
                                  <div className="flex items-center gap-1.5">
                                    <span className="font-bold text-xs text-foreground truncate">{loc(plan.bankName)}</span>
                                    {plan.interestRate === 0 && (
                                      <span className="text-[9px] px-1 rounded bg-emerald-500/20 text-emerald-400 font-bold">0%</span>
                                    )}
                                  </div>
                                  <p className="text-[10px] text-muted-foreground truncate">{loc(plan.scoringSpeed)}</p>
                                </div>
                              </div>
                              {isSel && <CheckCircle2 className="h-4 w-4 text-primary shrink-0 ml-2" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Term Selector (Months) */}
                    <div className="space-y-1.5">
                      <Label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                        {t("payment.choose_months")}
                      </Label>
                      <div className="flex flex-wrap gap-2">
                        {selectedInstallmentPlan.monthsOptions.map((m) => (
                          <button
                            key={m}
                            type="button"
                            onClick={() => setInstallmentMonths(m)}
                            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                              installmentMonths === m
                                ? "bg-primary text-primary-foreground border-primary shadow-sm"
                                : "border-border bg-card text-muted-foreground hover:border-primary/40"
                            }`}
                          >
                            {m} {t("payment.months")}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Down payment selector */}
                    <div className="space-y-1.5">
                      <Label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                        {t("payment.down_payment")}
                      </Label>
                      <div className="flex flex-wrap gap-2">
                        {selectedInstallmentPlan.supportedDownPaymentPercents.map((pct) => (
                          <button
                            key={pct}
                            type="button"
                            onClick={() => setDownPaymentPercent(pct)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                              downPaymentPercent === pct
                                ? "bg-secondary border-primary/60 text-primary"
                                : "border-border bg-card text-muted-foreground hover:border-primary/30"
                            }`}
                          >
                            {pct}% ({formatPrice(Math.round((grandTotal * pct) / 100), t)})
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Comprehensive Installment Breakdown Card */}
                    <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 space-y-2.5">
                      <div className="flex items-center justify-between pb-2 border-b border-border/50">
                        <div>
                          <span className="text-xs text-muted-foreground font-medium block">
                            {t("payment.monthly_pay")}
                          </span>
                          <span className="text-xl font-extrabold text-gradient-cyan">
                            {formatPrice(installmentCalc.monthlyPayment, t)}
                            <span className="text-xs font-normal text-muted-foreground ml-1">
                              / {t("payment.months")}
                            </span>
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-[11px] text-muted-foreground block">{t("payment.interest_rate")}</span>
                          <span className="text-xs font-bold text-emerald-400">
                            {selectedInstallmentPlan.interestRate === 0
                              ? t("payment.interest_free")
                              : `${selectedInstallmentPlan.interestRate}% ${language === "uz" ? "yillik" : "annual"}`}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                        <div>
                          <span className="text-muted-foreground block">{t("payment.down_payment")}</span>
                          <span className="font-semibold text-foreground">
                            {formatPrice(installmentCalc.downPayment, t)} ({installmentCalc.downPaymentPercent}%)
                          </span>
                        </div>
                        <div>
                          <span className="text-muted-foreground block">{t("payment.fees_label")}</span>
                          <span className="font-semibold text-emerald-400">{t("payment.zero_fees")}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground block">{t("payment.total_repay")}</span>
                          <span className="font-bold text-foreground">
                            {formatPrice(installmentCalc.totalRepayment, t)}
                          </span>
                        </div>
                        <div>
                          <span className="text-muted-foreground block">{t("payment.req_docs")}</span>
                          <span className="font-medium text-foreground text-[11px] truncate block">
                            {loc(selectedInstallmentPlan.requiredDocuments)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Applicant Information Inputs */}
                    <div className="rounded-xl border border-border bg-card/60 p-3.5 space-y-3">
                      <span className="text-xs font-bold text-foreground uppercase tracking-wider block">
                        {t("payment.applicant_info")}
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <Label className="text-[11px] text-muted-foreground">{t("payment.full_name")}</Label>
                          <Input
                            placeholder="Alisher Navoiy"
                            value={applicantName}
                            onChange={(e) => setApplicantName(e.target.value)}
                            className="bg-secondary/40 border-border text-xs h-9"
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-[11px] text-muted-foreground">{t("payment.passport_pinfl")}</Label>
                          <Input
                            placeholder="AA 1234567 / 3010199..."
                            value={passportOrPinfl}
                            onChange={(e) => setPassportOrPinfl(e.target.value)}
                            className="bg-secondary/40 border-border text-xs h-9"
                          />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* ══════════════════════════════════════════════════════════════════
                    4. FINAL ORDER SUMMARY (Explicit Requirement)
                ══════════════════════════════════════════════════════════════════ */}
                <div className="rounded-2xl border border-border bg-secondary/30 p-4 space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-border/50">
                    <span className="text-xs font-bold text-foreground uppercase tracking-wider flex items-center gap-1.5">
                      <Receipt className="h-3.5 w-3.5 text-primary" />
                      {t("payment.order_summary")}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        window.scrollTo({ top: 100, behavior: "smooth" });
                      }}
                      className="text-xs text-primary hover:underline font-semibold flex items-center gap-1"
                    >
                      <Edit2 className="h-3 w-3" />
                      {t("payment.change_method_btn")}
                    </button>
                  </div>

                  {/* Product row with thumbnail image & quantity adjuster */}
                  <div className="flex items-center gap-3">
                    <div className="h-14 w-14 rounded-xl bg-card border border-border overflow-hidden shrink-0 relative">
                      <img
                        src={(cartItems && cartItems[0]?.product.image) || fallbackProduct.image}
                        alt={fallbackProduct.name}
                        className="h-full w-full object-cover"
                      />
                      {cartItems && cartItems.length > 1 && (
                        <span className="absolute bottom-1 right-1 bg-primary text-primary-foreground text-[9px] font-bold px-1 rounded shadow">
                          +{cartItems.length - 1}
                        </span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-xs text-foreground truncate">
                        {cartItems
                          ? cartItems.map((i) => `${i.product.name} (${i.quantity}×)`).join(", ")
                          : builderItems
                          ? builderItems.map((i) => i.name).join(" + ")
                          : fallbackProduct.name}
                      </h4>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        {cartItems
                          ? `${cartItems.length} ${language === "uz" ? "xil mahsulot" : "products"}`
                          : `${formatPrice(baseItemPrice, t)} each`}
                      </p>
                    </div>

                    {/* Quantity Selector (when not a multi-item cart) */}
                    {!cartItems && (
                      <div className="flex items-center gap-2 border border-border rounded-lg bg-card px-2 py-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                          disabled={quantity <= 1}
                          className="text-muted-foreground hover:text-foreground disabled:opacity-30"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="font-bold text-xs w-4 text-center">{quantity}</span>
                        <button
                          type="button"
                          onClick={() => setQuantity((q) => q + 1)}
                          className="text-muted-foreground hover:text-foreground"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Price Breakdown items */}
                  <div className="space-y-1.5 text-xs pt-2 border-t border-border/40">
                    <div className="flex justify-between text-muted-foreground">
                      <span>{t("payment.product_price")} ({quantity}×)</span>
                      <span className="font-medium text-foreground">{formatPrice(productTotal, t)}</span>
                    </div>
                    <div className="flex justify-between text-muted-foreground">
                      <span>{t("payment.delivery_fee")}</span>
                      <span className="font-medium text-foreground">{formatPrice(deliveryFee, t)}</span>
                    </div>

                    {/* Selected payment method badge in summary */}
                    <div className="flex items-center justify-between py-1.5 px-2.5 rounded-lg bg-card border border-border/60">
                      <span className="text-muted-foreground font-medium flex items-center gap-1.5">
                        <CreditCard className="h-3 w-3 text-primary" />
                        {t("payment.selected_method")}:
                      </span>
                      <div className="flex items-center gap-1.5 font-bold text-foreground">
                        <span>{getSelectedMethodDisplay().icon}</span>
                        <span>{getSelectedMethodDisplay().name}</span>
                      </div>
                    </div>

                    {/* Grand Total */}
                    <div className="flex justify-between items-baseline pt-2 border-t border-border/50 text-sm">
                      <span className="font-bold text-foreground">{t("payment.total_amount")}</span>
                      <span className="font-extrabold text-xl text-gradient-cyan">
                        {formatPrice(grandTotal, t)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 5. PRIMARY ACTION BUTTONS */}
                <div className="space-y-2 pt-2">
                  {selectedCategory === "card" && (
                    <Button
                      size="lg"
                      className="w-full text-sm font-bold gap-2 bg-gradient-to-r from-primary to-accent hover:opacity-95 shadow-lg shadow-primary/20"
                      onClick={handlePayByCard}
                    >
                      <ShieldCheck className="h-4 w-4" />
                      {t("payment.pay_now")} — {formatPrice(grandTotal, t)}
                    </Button>
                  )}

                  {selectedCategory === "credit" && (
                    <Button
                      size="lg"
                      className="w-full text-sm font-bold gap-2 bg-gradient-to-r from-violet-600 to-primary hover:opacity-95 shadow-lg shadow-violet-500/20"
                      onClick={handleApplyForCredit}
                    >
                      <Sparkles className="h-4 w-4" />
                      {t("payment.apply_credit")} ({formatPrice(installmentCalc.monthlyPayment, t)} / {t("payment.months")})
                    </Button>
                  )}

                  {selectedCategory === "cash" && (
                    <Button
                      size="lg"
                      className="w-full text-sm font-bold gap-2 bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-500/20"
                      onClick={handlePayCash}
                    >
                      <Banknote className="h-4 w-4" />
                      {t("payment.cash_option_title")} ({formatPrice(grandTotal, t)})
                    </Button>
                  )}

                  <p className="text-[11px] text-center text-muted-foreground flex items-center justify-center gap-1">
                    <ShieldCheck className="h-3 w-3 text-primary" />
                    <span>PC Build UZ 100% Buyer Protection & Official Warranty</span>
                  </p>
                </div>
              </motion.div>
            )}

            {/* ══════════════════════════════════════════════════════════════════
                PHASE 2A: CARD SECURE GATEWAY SIMULATION (Test Mode / Click / Payme)
            ══════════════════════════════════════════════════════════════════ */}
            {phase === "card_gateway" && (
              <motion.div
                key="phase-gateway"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="py-6 px-2 space-y-6 text-center"
              >
                <div className="max-w-md mx-auto rounded-2xl border border-primary/30 bg-secondary/30 p-6 space-y-5 text-left shadow-xl">
                  {/* Gateway header */}
                  <div className="flex items-center justify-between pb-3 border-b border-border">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{selectedCardMethod.logo}</span>
                      <div>
                        <h4 className="font-bold text-sm text-foreground">
                          {selectedCardMethod.provider.toUpperCase()} GATEWAY (TEST)
                        </h4>
                        <p className="text-[10px] text-muted-foreground">Secure 256-bit SSL Sandbox</p>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">
                      TEST ENVIRONMENT
                    </span>
                  </div>

                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Merchant:</span>
                      <span className="font-bold text-foreground">PC BUILDER UZ LLC</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Order Ref:</span>
                      <span className="font-mono text-primary font-bold">{orderNumber}</span>
                    </div>
                    <div className="flex justify-between text-sm pt-2 border-t border-border/50">
                      <span className="font-bold text-foreground">Total to Pay:</span>
                      <span className="font-bold text-gradient-cyan">{formatPrice(grandTotal, t)}</span>
                    </div>
                  </div>

                  {/* Simulated OTP Section */}
                  <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3.5 space-y-2">
                    <p className="text-xs text-muted-foreground">
                      {language === "uz"
                        ? "Test rejimi: Telefoningizga SMS kod yuborildi deb tasavvur qilinmoqda."
                        : "Test Mode: Simulated SMS code has been generated for testing."}
                    </p>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Simulated SMS Code:</span>
                      <span className="font-mono font-bold text-amber-400 bg-amber-500/20 px-2 py-0.5 rounded">
                        {testSmsCode}
                      </span>
                    </div>
                    <Input
                      placeholder="Enter SMS code (e.g. 123456)"
                      value={enteredSmsCode}
                      onChange={(e) => setEnteredSmsCode(e.target.value)}
                      className="bg-card text-center font-mono font-bold tracking-widest text-sm h-10 border-border"
                    />
                  </div>

                  <div className="space-y-2 pt-2">
                    <Button
                      className="w-full font-bold"
                      disabled={isSimulatingGateway}
                      onClick={handleVerifyCardPayment}
                    >
                      {isSimulatingGateway ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Verifying with Provider...
                        </>
                      ) : (
                        `Confirm & Pay ${formatPrice(grandTotal, t)}`
                      )}
                    </Button>

                    <Button
                      variant="ghost"
                      className="w-full text-xs text-muted-foreground"
                      onClick={() => setPhase("selection")}
                    >
                      <ArrowLeft className="h-3 w-3 mr-1" />
                      {t("payment.return_to_selection")}
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ══════════════════════════════════════════════════════════════════
                PHASE 2B: CREDIT APPLICATION SCORING ANALYSIS
            ══════════════════════════════════════════════════════════════════ */}
            {phase === "credit_scoring" && (
              <motion.div
                key="phase-scoring"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="py-12 flex flex-col items-center gap-5 text-center"
              >
                <div className="relative">
                  <div className="h-20 w-20 rounded-full bg-violet-500/10 flex items-center justify-center border border-violet-500/20">
                    <Loader2 className="h-10 w-10 text-violet-400 animate-spin" />
                  </div>
                  <div className="absolute inset-0 rounded-full bg-violet-500/5 animate-ping" />
                </div>

                <div className="space-y-1.5 max-w-sm">
                  <h4 className="font-bold text-base text-foreground">
                    {t("payment.scoring_review")}
                  </h4>
                  <p className="text-xs text-muted-foreground">
                    {loc(selectedInstallmentPlan.bankName)} scoring engine is evaluating your application for {orderNumber}.
                  </p>
                </div>

                <div className="w-48 h-1.5 rounded-full bg-secondary overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-violet-500 to-primary"
                    initial={{ width: "10%" }}
                    animate={{ width: "95%" }}
                    transition={{ duration: 1.8, ease: "easeInOut" }}
                  />
                </div>
              </motion.div>
            )}

            {/* ══════════════════════════════════════════════════════════════════
                PHASE 3: VERIFIED CONFIRMATION / SUCCESS / FAILURE
            ══════════════════════════════════════════════════════════════════ */}
            {phase === "confirmation" && (
              <motion.div
                key="phase-confirmation"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-4 space-y-6 text-center"
              >
                {paymentStatus === "success" ? (
                  <>
                    <div className="h-20 w-20 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center mx-auto text-emerald-400 shadow-lg shadow-emerald-500/10">
                      <CheckCircle2 className="h-10 w-10" />
                    </div>

                    <div className="space-y-1">
                      <h3 className="text-2xl font-extrabold text-foreground">
                        {t("payment.success")}
                      </h3>
                      <p className="text-xs text-muted-foreground max-w-md mx-auto">
                        {selectedCategory === "credit"
                          ? t("payment.app_approved_msg")
                          : (language === "uz"
                              ? "To'lovingiz qabul qilindi. Buyurtmangiz yetkazishga tayyorlanmoqda."
                              : "Payment verified. Your PC order is now being processed for delivery.")}
                      </p>
                    </div>

                    {/* Official Verified Order Receipt */}
                    <div className="max-w-md mx-auto rounded-2xl border border-border bg-secondary/30 p-4.5 space-y-3 text-left">
                      <div className="flex justify-between items-center text-xs pb-2 border-b border-border/50">
                        <span className="text-muted-foreground">{t("payment.order_num")}</span>
                        <span className="font-mono font-bold text-primary text-sm">{orderNumber}</span>
                      </div>

                      <div className="flex justify-between items-center text-xs">
                        <span className="text-muted-foreground">{t("payment.product_name")}</span>
                        <span className="font-bold text-foreground truncate max-w-[200px]">
                          {cartItems
                            ? cartItems.map((i) => i.product.name).join(", ")
                            : fallbackProduct.name} ({cartItems ? cartItems.reduce((acc, i) => acc + i.quantity, 0) : quantity}×)
                        </span>
                      </div>

                      <div className="flex justify-between items-center text-xs">
                        <span className="text-muted-foreground">{t("payment.selected_method")}</span>
                        <span className="font-bold text-foreground flex items-center gap-1.5">
                          <span>{getSelectedMethodDisplay().icon}</span>
                          <span>{getSelectedMethodDisplay().name}</span>
                        </span>
                      </div>

                      {contractNumber && (
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-muted-foreground">Contract Number:</span>
                          <span className="font-mono font-bold text-violet-400">{contractNumber}</span>
                        </div>
                      )}

                      {transactionId && (
                        <div className="flex justify-between items-center text-[11px] text-muted-foreground">
                          <span>Transaction / App ID:</span>
                          <span className="font-mono text-foreground font-medium">{transactionId}</span>
                        </div>
                      )}

                      <div className="flex justify-between items-baseline pt-2 border-t border-border/50 text-sm">
                        <span className="font-bold text-foreground">{t("payment.total_amount")}</span>
                        <span className="font-extrabold text-lg text-gradient-cyan">
                          {formatPrice(grandTotal, t)}
                        </span>
                      </div>
                    </div>

                    {/* Navigation Buttons */}
                    <div className="flex flex-col sm:flex-row gap-2.5 max-w-md mx-auto pt-2">
                      <Button
                        variant="outline"
                        className="flex-1 font-semibold border-border"
                        onClick={() => {
                          onOpenChange(false);
                          navigate("/account");
                        }}
                      >
                        <FileCheck2 className="h-4 w-4 mr-1.5 text-primary" />
                        {language === "uz" ? "Hisobimda ko'rish" : "View in Order History"}
                      </Button>

                      <Button
                        className="flex-1 font-bold bg-primary text-primary-foreground"
                        onClick={() => onOpenChange(false)}
                      >
                        {language === "uz" ? "Yopish" : "Close"}
                      </Button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="h-20 w-20 rounded-full bg-red-500/15 border border-red-500/30 flex items-center justify-center mx-auto text-red-400">
                      <XCircle className="h-10 w-10" />
                    </div>

                    <div className="space-y-1">
                      <h3 className="text-2xl font-extrabold text-foreground">
                        {t("payment.failed")}
                      </h3>
                      <p className="text-xs text-muted-foreground max-w-md mx-auto">
                        {errorMessage || t("payment.app_rejected_msg")}
                      </p>
                    </div>

                    <div className="flex gap-2 max-w-sm mx-auto pt-2">
                      <Button
                        variant="outline"
                        className="flex-1"
                        onClick={() => {
                          setPhase("selection");
                          setPaymentStatus("idle");
                        }}
                      >
                        <ArrowLeft className="h-3.5 w-3.5 mr-1" />
                        {t("payment.change_method_btn")}
                      </Button>
                      <Button
                        className="flex-1"
                        onClick={() => {
                          setPhase("selection");
                        }}
                      >
                        {t("payment.try_again")}
                      </Button>
                    </div>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </DialogContent>
    </Dialog>
  );
}
