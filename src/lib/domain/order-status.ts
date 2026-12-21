export const ORDER_STATUSES = [
  "RECEIVED",
  "PENDING_QUOTE",
  "PENDING_CONFIRMATION",
  "CONFIRMED",
  "IN_PREPARATION",
  "READY",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
] as const;

export type OrderStatusKey = (typeof ORDER_STATUSES)[number];

export const ORDER_STATUS_LABELS: Record<OrderStatusKey, string> = {
  RECEIVED: "Recibido",
  PENDING_QUOTE: "Pendiente de cotización",
  PENDING_CONFIRMATION: "Pendiente de confirmación",
  CONFIRMED: "Confirmado",
  IN_PREPARATION: "En preparación",
  READY: "Listo para entrega",
  OUT_FOR_DELIVERY: "En reparto",
  DELIVERED: "Entregado",
  CANCELLED: "Cancelado",
};

/** Ver docs/BUSINESS_RULES.md §2.1. */
export const ORDER_TRANSITIONS: Record<OrderStatusKey, readonly OrderStatusKey[]> = {
  RECEIVED: ["PENDING_QUOTE", "PENDING_CONFIRMATION", "CONFIRMED", "CANCELLED"],
  PENDING_QUOTE: ["PENDING_CONFIRMATION", "CANCELLED"],
  PENDING_CONFIRMATION: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["IN_PREPARATION", "CANCELLED"],
  IN_PREPARATION: ["READY", "CANCELLED"],
  READY: ["OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED"],
  OUT_FOR_DELIVERY: ["DELIVERED", "READY"],
  DELIVERED: [],
  CANCELLED: [],
};

export function canTransition(from: OrderStatusKey, to: OrderStatusKey): boolean {
  return ORDER_TRANSITIONS[from].includes(to);
}

export function isFinalStatus(status: OrderStatusKey): boolean {
  return ORDER_TRANSITIONS[status].length === 0;
}
