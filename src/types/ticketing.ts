export interface TierDTO {
  id: string;
  slug: string;
  name: string;
  description: string;
  perks: string[];
  priceGhs: number;
  totalSlots: number;
  remainingSlots: number;
  soldOut: boolean;
  badge: string | null;
  accentColor: string;
  sortOrder: number;
}

export interface OrderItemDTO {
  tierId: string;
  tierName: string;
  unitPriceGhs: number;
  quantity: number;
}

export interface TicketDTO {
  id: string;
  ticketCode: string;
  tierId: string;
  tierName: string;
  attendeeName: string;
  qrDataUrl: string;
  checkedIn: boolean;
  checkedInAt: string | null;
}

export interface OrderDTO {
  reference: string;
  fullName: string;
  email: string;
  phone: string;
  status: string;
  totalAmountGhs: number;
  currency: string;
  paymentChannel: string | null;
  emailSent: boolean;
  paidAt: string | null;
  items: OrderItemDTO[];
  tickets: TicketDTO[];
}
