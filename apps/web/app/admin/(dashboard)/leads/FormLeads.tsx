type LinkedOrder = { id: string; serial: number; status: string };
type BaseLead = { id: string; fullName: string; phone: string; createdAt: string; orders: LinkedOrder[] };

/** One row from `/admin/form-leads`: a Buy Now request or a Contact message. */
export type FormLead = BaseLead & (
  | { kind: "orderLead"; productName: string; productId: string; whatsapp: string | null; district: string; address: string; quantity: number; unit: string; preferredDate: string | null; note: string | null }
  | { kind: "inquiryLead"; email: string | null; subject: string; message: string }
);
