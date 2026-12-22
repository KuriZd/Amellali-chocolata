export interface DeliverySlot {
  start: string;
  end: string;
}

export interface AvailableDay {
  date: string;
  slots: DeliverySlot[];
}

export interface PaymentMethodOption {
  key: string;
  name: string;
  instructions: string | null;
}
