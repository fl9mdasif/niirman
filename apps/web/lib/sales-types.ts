export type SalesCategory = "material" | "design" | "construction";
export type SalesStatus = "draft" | "confirmed" | "completed" | "cancelled";
export type PaymentMethod = "bank" | "mobile";

export type SalesItem = {
  id: string;
  description: string;
  productId: string | null;
  quantity: string;
  unit: string;
  unitPrice: string;
  sortOrder: number;
};

export type SalesMilestone = {
  id: string;
  title: string;
  dueAt: string | null;
  status: "planned" | "in_progress" | "done";
  completedAt: string | null;
  note: string | null;
  sortOrder: number;
};

export type SalesPayment = {
  id: string;
  amount: string;
  receivedAt: string;
  method: PaymentMethod;
  reference: string;
  note: string | null;
  voidedAt: string | null;
  voidReason: string | null;
};

export type SalesOrder = {
  id: string;
  serial: number;
  number: string;
  category: SalesCategory;
  status: SalesStatus;
  customerName: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  notes: string | null;
  orderedAt: string;
  total: string;
  paid: string;
  due: string;
  sourceOrderLeadId: string | null;
  sourceInquiryLeadId: string | null;
  sourceCalUid: string | null;
  sourceOccurredAt: string | null;
  sourceSnapshot: Record<string, unknown> | null;
  items: SalesItem[];
  milestones: SalesMilestone[];
  payments: SalesPayment[];
};

export type SalesOrderPage = { items: SalesOrder[]; total: number; page: number; pageSize: number };
export type IncomePeriod = "daily" | "weekly" | "monthly" | "yearly";
export type IncomeReport = {
  period: IncomePeriod;
  timezone: string;
  total: string;
  buckets: { key: string; amount: string; cumulative: string }[];
  categories: Record<SalesCategory, string>;
};

export type OrderFormData = {
  category: SalesCategory;
  customerName: string;
  phone: string;
  email: string;
  address: string;
  /** Scope of work for design/construction, free notes for material. */
  notes: string;
  orderDate: string;
  /** Material orders only. */
  items: { description: string; productId: string; quantity: string; unit: string; unitPrice: string }[];
  /** Design/construction orders only: what is being sold, and the one agreed price. */
  serviceTitle: string;
  budget: string;
  source?: { kind: "orderLead" | "inquiryLead"; id: string } | { kind: "calBooking"; uid: string };
};

export type OrderAdvance = { amount: string; receivedAt: string; method: PaymentMethod; reference: string; note?: string };

export type OverviewReport = {
  timezone: string;
  income: { today: string; week: string; month: string; lastMonth: string; year: string; monthChangePercent: number | null };
  outstandingDue: string;
  orders: { draft: number; confirmed: number; completed: number };
  newLeads30d: number;
  monthly: { key: string; amount: string; cumulative: string }[];
  categories: Record<SalesCategory, string>;
  attention: {
    dueOrders: { id: string; number: string; customerName: string; status: SalesStatus; due: string }[];
  };
  latest: {
    leads: { kind: "orderLead" | "inquiryLead"; id: string; name: string; detail: string; createdAt: string; converted: boolean }[];
    orders: { id: string; number: string; customerName: string; category: SalesCategory; status: SalesStatus; total: string; due: string; orderedAt: string }[];
    payments: { id: string; amount: string; method: PaymentMethod; receivedAt: string; orderId: string; orderNumber: string; customerName: string }[];
  };
};
