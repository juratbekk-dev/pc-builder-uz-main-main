/**
 * OrderModal — now delegates to PaymentModal for the full payment flow.
 * This wrapper is kept for backwards compatibility with existing call sites.
 */
import PaymentModal from "@/components/PaymentModal";
import { Product } from "@/data/products";

interface OrderModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: Product;
}

export default function OrderModal({ open, onOpenChange, product }: OrderModalProps) {
  return <PaymentModal open={open} onOpenChange={onOpenChange} product={product} />;
}
