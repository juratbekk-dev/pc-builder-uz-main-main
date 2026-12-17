import { describe, it, expect, beforeEach } from "vitest";
import {
  CARD_PAYMENT_METHODS,
  INSTALLMENT_PLANS,
  CASH_PAYMENT_METHOD,
  calculateInstallment,
  initiatePayment,
  submitCreditApplication,
  generateOrderNumber,
  saveOrderToLocalStorage,
  getOrdersFromLocalStorage,
  StoredOrder,
} from "@/lib/paymentService";
import { translations } from "@/lib/translations";

describe("Payment Method Selection — PC Build UZ", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe("Option 1: Pay by Card", () => {
    it("should provide supported card payment methods: Uzcard, Humo, Visa, Mastercard", () => {
      const cardIds = CARD_PAYMENT_METHODS.map((m) => m.id);
      expect(cardIds).toContain("uzcard");
      expect(cardIds).toContain("humo");
      expect(cardIds).toContain("visa");
      expect(cardIds).toContain("mastercard");
    });

    it("should process card payment in test mode returning verified transaction ID and order number", async () => {
      const uzcard = CARD_PAYMENT_METHODS.find((m) => m.id === "uzcard")!;
      const orderNumber = generateOrderNumber();
      const result = await initiatePayment(uzcard, 15_000_000, "test-order-1", orderNumber);

      expect(result.status).toBe("success");
      expect(result.orderNumber).toBe(orderNumber);
      expect(result.transactionId).toContain("TEST-UZCARD");
    });

    it("should support Cash on Delivery", async () => {
      const orderNumber = generateOrderNumber();
      const result = await initiatePayment(CASH_PAYMENT_METHOD, 5_000_000, "test-order-2", orderNumber);
      expect(result.status).toBe("success");
      expect(result.transactionId).toContain("COD-");
    });
  });

  describe("Option 2: Buy on Credit / Installments", () => {
    it("should provide integrated banks and installment providers: Alif, Anorbank, Uzum, Kapitalbank, Ipoteka", () => {
      const bankIds = INSTALLMENT_PLANS.map((p) => p.bankId);
      expect(bankIds).toContain("installment_alif");
      expect(bankIds).toContain("installment_anorbank");
      expect(bankIds).toContain("installment_uzum");
      expect(bankIds).toContain("installment_kapitalbank");
      expect(bankIds).toContain("installment_ipoteka");
    });

    it("should accurately calculate 0% interest installment (e.g. Alif Nasiya)", () => {
      const alif = INSTALLMENT_PLANS.find((p) => p.bankId === "installment_alif")!;
      const totalAmount = 12_000_000;
      const months = 6;
      const calc = calculateInstallment(totalAmount, alif, months, 0);

      expect(calc.downPayment).toBe(0);
      expect(calc.downPaymentPercent).toBe(0);
      expect(calc.interestAmount).toBe(0);
      expect(calc.feeAmount).toBe(0);
      expect(calc.monthlyPayment).toBe(2_000_000);
      expect(calc.totalRepayment).toBe(12_000_000);
    });

    it("should accurately calculate interest-bearing loan with down payment (e.g. Anorbank)", () => {
      const anor = INSTALLMENT_PLANS.find((p) => p.bankId === "installment_anorbank")!;
      const totalAmount = 10_000_000;
      const months = 12;
      const downPaymentPercent = 10;
      const calc = calculateInstallment(totalAmount, anor, months, downPaymentPercent);

      expect(calc.downPayment).toBe(1_000_000);
      expect(calc.loanAmount).toBe(9_000_000);
      expect(calc.monthlyPayment).toBeGreaterThan(0);
      expect(calc.totalRepayment).toBeGreaterThan(totalAmount);
      expect(calc.feeAmount).toBe(0);
    });

    it("should process credit application with instant scoring evaluation", async () => {
      const orderNumber = generateOrderNumber();
      const appResult = await submitCreditApplication({
        applicantName: "Bekzod Umarov",
        phone: "+998 90 123 45 67",
        passportOrPinfl: "AA1234567",
        monthlyIncome: 6_000_000,
        bankId: "installment_anorbank",
        months: 12,
        downPayment: 1_000_000,
        monthlyPayment: 850_000,
        totalRepayment: 11_200_000,
        totalPrice: 10_000_000,
        productName: "Gaming PC Build",
        orderNumber,
      });

      expect(appResult.status).toBe("approved");
      expect(appResult.applicationId).toContain("CR-ANOR-");
      expect(appResult.contractNumber).toBeDefined();
    });

    it("should reject application if PINFL/Passport is invalid or missing", async () => {
      const orderNumber = generateOrderNumber();
      const appResult = await submitCreditApplication({
        applicantName: "Test User",
        phone: "+998 90 123 45 67",
        passportOrPinfl: "123", // too short
        monthlyIncome: 3_000_000,
        bankId: "installment_alif",
        months: 6,
        downPayment: 0,
        monthlyPayment: 1_000_000,
        totalRepayment: 6_000_000,
        totalPrice: 6_000_000,
        productName: "RTX 4070 PC",
        orderNumber,
      });

      expect(appResult.status).toBe("rejected");
    });
  });

  describe("Order Confirmation and History Persistence", () => {
    it("should generate a unique human-readable order number", () => {
      const num1 = generateOrderNumber();
      const num2 = generateOrderNumber();
      expect(num1).toMatch(/^UZ-\d{4}-[A-Z0-9]+$/);
      expect(num1).not.toBe(num2);
    });

    it("should save order in localStorage and retrieve it reliably", () => {
      const testOrder: StoredOrder = {
        id: "ord-test-100",
        user_id: "user-123",
        order_number: "UZ-2026-TEST1",
        product_name: "Intel Core i7 14700K",
        quantity: 1,
        product_price: 5_200_000,
        delivery_cost: 0,
        total_price: 5_200_000,
        phone: "+998901234567",
        address: "Tashkent",
        payment_method: "uzcard",
        payment_provider: "click",
        payment_status: "paid",
        status: "confirmed",
        created_at: new Date().toISOString(),
        transaction_id: "TX-TEST-123",
      };

      saveOrderToLocalStorage(testOrder);
      const orders = getOrdersFromLocalStorage("user-123");
      expect(orders.length).toBe(1);
      expect(orders[0].order_number).toBe("UZ-2026-TEST1");
      expect(orders[0].payment_status).toBe("paid");
    });
  });

  describe("Multilingual Support (Uzbek, Russian, English)", () => {
    it("should have complete translations for payment selection in uz, ru, and en", () => {
      const keysToCheck = [
        "payment.choose_method_heading",
        "payment.card_option_title",
        "payment.card_option_desc",
        "payment.credit_option_title",
        "payment.credit_option_desc",
        "payment.pay_now",
        "payment.apply_credit",
        "payment.order_summary",
        "payment.quantity",
        "payment.delivery_fee",
        "payment.total_amount",
        "payment.selected_method",
        "payment.change_method_btn",
      ];

      for (const lang of ["uz", "ru", "en"] as const) {
        const langMap = translations[lang] as Record<string, string>;
        for (const k of keysToCheck) {
          expect(langMap[k], `Missing translation key "${k}" in language "${lang}"`).toBeDefined();
          expect(langMap[k].length).toBeGreaterThan(0);
        }
      }
    });
  });
});
