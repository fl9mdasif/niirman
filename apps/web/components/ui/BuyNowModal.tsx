"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { Turnstile } from "@marsidev/react-turnstile";
import { CheckCircle2, X } from "lucide-react";
import { orderLeadSchema, type OrderLeadInput, type Product } from "@niirman/shared";
import { FormField as Field, formFieldInput as field } from "./FormField";

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "";
const turnstileKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";

type Status = "idle" | "submitting" | "success" | "error";

/** Collects an order lead for one product. Sales are offline, so this only asks us to call back. */
export function BuyNowModal({ product, onClose }: { product: Product; onClose: () => void }) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const [status, setStatus] = useState<Status>("idle");

  const { register, handleSubmit, watch, setValue, formState } = useForm<OrderLeadInput>({
    resolver: standardSchemaResolver(orderLeadSchema),
    defaultValues: {
      type: "order",
      productId: product.id,
      productName: product.name,
      unit: product.unit,
      quantity: product.minOrder,
      whatsappSameAsPhone: false,
      website: "",
      // The schema requires a token, so it has to be part of the form's own data: filling it in
      // only inside send() left every submit failing validation on a field nobody could see.
      turnstileToken: "unverified",
    },
  });
  const sameAsPhone = watch("whatsappSameAsPhone");

  useEffect(() => {
    const el = dialog.current;
    if (!el?.open) el?.showModal();
  }, []);

  async function send(lead: OrderLeadInput) {
    if (!apiUrl) return setStatus("error");
    setStatus("submitting");
    try {
      const response = await fetch(new URL("/leads", apiUrl).toString(), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(lead),
      });
      setStatus(response.ok ? "success" : "error");
    } catch {
      setStatus("error");
    }
  }

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      aria-labelledby={`${id}-title`}
      className="m-0 max-h-dvh w-full max-w-lg bg-transparent p-0 backdrop:bg-shade/80 backdrop:backdrop-blur-sm sm:m-auto"
    >
      <div className="flex max-h-dvh flex-col overflow-y-auto rounded-t-3xl border border-cream/10 bg-ink p-5 text-cream sm:rounded-3xl">
        <div className="flex items-start gap-4">
          <div className="flex-1">
            <h2 id={`${id}-title`} className="font-display text-2xl leading-snug">
              Order {product.name}
            </h2>
            <p className="font-body mt-1 text-sm text-cream/75">Tell us where to deliver and we will call you with the price.</p>
          </div>
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            aria-label="Close"
            className="grid size-11 shrink-0 place-items-center rounded-full border border-cream/25 transition-colors hover:border-cream/50"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </div>

        {status === "success" ? (
          <p role="status" className="my-10 flex flex-col items-center gap-3 text-center">
            <CheckCircle2 aria-hidden="true" className="size-10 text-amber" strokeWidth={1.5} />
            <span className="font-display text-xl">Request received</span>
            <span className="font-body text-cream/80">We will call you shortly to confirm the price and delivery.</span>
          </p>
        ) : (
          <form onSubmit={handleSubmit(send)} className="mt-5 grid gap-2.5">
            {/* Spam trap: real people never see or fill this. */}
            <input {...register("website")} tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

            <Field id={`${id}-name`} label="Full name" error={formState.errors.fullName?.message}>
              <input id={`${id}-name`} autoComplete="name" className={field} {...register("fullName")} />
            </Field>

            <Field
              id={`${id}-phone`}
              label="Phone"
              help="A Bangladesh mobile number, for example 01712345678"
              error={formState.errors.phone?.message}
            >
              <input id={`${id}-phone`} type="tel" inputMode="tel" autoComplete="tel" className={field} {...register("phone")} />
            </Field>

            <label className="flex min-h-11 items-center gap-2.5 text-sm text-cream/80">
              <input type="checkbox" className="size-4 accent-amber" {...register("whatsappSameAsPhone")} />
              Same as phone
            </label>

            {!sameAsPhone && (
              <Field id={`${id}-wa`} label="WhatsApp number" error={formState.errors.whatsapp?.message}>
                <input id={`${id}-wa`} type="tel" inputMode="tel" className={field} {...register("whatsapp")} />
              </Field>
            )}

            <div className="grid gap-2.5 sm:grid-cols-2">
              <Field id={`${id}-qty`} label="Quantity" error={formState.errors.quantity?.message}>
                <input
                  id={`${id}-qty`}
                  type="number"
                  min={product.minOrder}
                  step="any"
                  inputMode="decimal"
                  className={field}
                  {...register("quantity", { valueAsNumber: true })}
                />
              </Field>
              <Field id={`${id}-unit`} label="Unit" error={formState.errors.unit?.message}>
                <input id={`${id}-unit`} readOnly className={field} {...register("unit")} />
              </Field>
            </div>

            <Field id={`${id}-district`} label="District" error={formState.errors.district?.message}>
              <input id={`${id}-district`} className={field} {...register("district")} />
            </Field>

            <Field id={`${id}-address`} label="Delivery address" error={formState.errors.address?.message}>
              <textarea id={`${id}-address`} rows={2} className={field} {...register("address")} />
            </Field>

            <Field id={`${id}-date`} label="Preferred delivery date" error={formState.errors.preferredDate?.message}>
              <input id={`${id}-date`} type="date" className={field} {...register("preferredDate")} />
            </Field>

            <Field id={`${id}-note`} label="Note (optional)" error={formState.errors.note?.message}>
              <textarea id={`${id}-note`} rows={2} className={field} {...register("note")} />
            </Field>

            {turnstileKey && <Turnstile siteKey={turnstileKey} options={{ theme: "dark" }} onSuccess={(token) => setValue("turnstileToken", token)} />}

            <button
              type="submit"
              disabled={status === "submitting"}
              className="mt-2 min-h-12 w-full rounded-full bg-amber font-semibold text-ink transition-colors hover:bg-amber/90 disabled:opacity-70"
            >
              {status === "submitting" ? "Sending…" : "Send order request"}
            </button>

            <p role="status" className="font-body min-h-5 text-sm text-amber">
              {status === "error" &&
                (apiUrl
                  ? "Could not send the request. Please try again, or call us directly."
                  : "Online ordering is not connected yet, so nothing was sent. Please call us.")}
              {status === "idle" && formState.submitCount > 0 && !formState.isValid &&
                (formState.errors.turnstileToken ? "The security check did not finish. Please reload the page and try again." : "Please check the highlighted fields.")}
            </p>
          </form>
        )}
      </div>
    </dialog>
  );
}
