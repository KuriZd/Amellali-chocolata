export type PaymentStatusKey = "PENDING" | "PARTIALLY_PAID" | "PAID" | "REFUNDED" | "CANCELLED";

export const PAYMENT_STATUS_LABELS: Record<PaymentStatusKey, string> = {
  PENDING: "Pendiente de pago",
  PARTIALLY_PAID: "Anticipo recibido",
  PAID: "Pagado",
  REFUNDED: "Reembolsado",
  CANCELLED: "Cancelado",
};
