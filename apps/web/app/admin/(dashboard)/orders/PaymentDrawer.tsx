"use client";

import { Drawer } from "@/components/admin/Drawer";
import { money } from "@/components/admin/format";
import type { SalesOrder } from "@/lib/sales-types";
import { PaymentForm } from "./PaymentForm";

/** A small panel for the one thing done most often: money arrived, record it. */
export function PaymentDrawer({ order, onClose, onRecorded }: {
  order: SalesOrder;
  onClose: () => void;
  onRecorded: () => void;
}) {
  const total = Number(order.total);
  const percent = total > 0 ? Math.min(100, Math.round((Number(order.paid) / total) * 100)) : 0;

  return (
    <Drawer open onClose={onClose} title="Add payment" subtitle={`${order.number} · ${order.customerName}`}>
      <div className="rounded-2xl border border-cream/10 bg-cream/[0.03] p-4">
        <div className="grid grid-cols-3 gap-3 text-sm tabular-nums">
          <div><p className="text-xs text-cream/50">Budget</p><p className="mt-0.5 font-medium text-cream">{money(order.total)}</p></div>
          <div><p className="text-xs text-cream/50">Received</p><p className="mt-0.5 font-medium text-cream">{money(order.paid)}</p></div>
          <div><p className="text-xs text-cream/50">Due</p><p className="mt-0.5 font-medium text-amber">{money(order.due)}</p></div>
        </div>
        <div aria-hidden="true" className="mt-3 h-1.5 overflow-hidden rounded-full bg-cream/10">
          <div className="h-full rounded-full bg-amber" style={{ width: `${percent}%` }} />
        </div>
        <p className="mt-1.5 text-xs text-cream/55">{percent}% received</p>
      </div>
      <div className="mt-5">
        <PaymentForm id="quick-payment" orderId={order.id} due={order.due} onRecorded={onRecorded} />
      </div>
    </Drawer>
  );
}
