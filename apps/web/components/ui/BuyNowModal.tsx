"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { Turnstile } from "@marsidev/react-turnstile";
import { useLocale, useTranslations } from "next-intl";
import { CheckCircle2, X } from "lucide-react";
import { orderLeadSchema, type OrderLeadInput, type Product } from "@niirman/shared";
import { pick } from "@/lib/localized";

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "";
const turnstileKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";

const field =
  "min-h-14 w-full rounded-xl border border-cream/20 bg-cream/5 px-3.5 pt-6 pb-1.5 text-base text-cream [color-scheme:dark] focus:border-amber";
const label = "pointer-events-none absolute top-2 left-3.5 text-xs tracking-wider text-cream/70 uppercase";

type Status = "idle" | "submitting" | "success" | "error";

/** Collects an order lead for one product. Sales are offline, so this only asks us to call back. */
export function BuyNowModal({ product, onClose }: { product: Product; onClose: () => void }) {
  const t = useTranslations("BuyNow");
  const locale = useLocale();
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [token, setToken] = useState("");

  const unit = pick(product.unit, locale);
  const name = pick(product.name, locale);

  const { register, handleSubmit, watch, formState } = useForm<OrderLeadInput>({
    resolver: standardSchemaResolver(orderLeadSchema),
    defaultValues: {
      type: "order",
      productId: product.id,
      productName: name,
      unit,
      quantity: product.minOrder,
      whatsappSameAsPhone: false,
      website: "",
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
        body: JSON.stringify({ ...lead, turnstileToken: token || "unverified" }),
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
              {t("title", { product: name })}
            </h2>
            <p className="font-body mt-1 text-sm text-cream/75">{t("intro")}</p>
          </div>
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            aria-label={t("close")}
            className="grid size-11 shrink-0 place-items-center rounded-full border border-cream/25 transition-colors hover:border-cream/50"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </div>

        {status === "success" ? (
          <p role="status" className="my-10 flex flex-col items-center gap-3 text-center">
            <CheckCircle2 aria-hidden="true" className="size-10 text-amber" strokeWidth={1.5} />
            <span className="font-display text-xl">{t("successTitle")}</span>
            <span className="font-body text-cream/80">{t("successBody")}</span>
          </p>
        ) : (
          <form onSubmit={handleSubmit(send)} className="mt-5 grid gap-2.5">
            {/* Spam trap: real people never see or fill this. */}
            <input {...register("website")} tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

            <Field id={`${id}-name`} label={t("fullName")} error={formState.errors.fullName?.message}>
              <input id={`${id}-name`} autoComplete="name" className={field} {...register("fullName")} />
            </Field>

            <Field id={`${id}-phone`} label={t("phone")} help={t("phoneHelp")} error={formState.errors.phone?.message}>
              <input id={`${id}-phone`} type="tel" inputMode="tel" autoComplete="tel" className={field} {...register("phone")} />
            </Field>

            <label className="flex min-h-11 items-center gap-2.5 text-sm text-cream/80">
              <input type="checkbox" className="size-4 accent-amber" {...register("whatsappSameAsPhone")} />
              {t("sameAsPhone")}
            </label>

            {!sameAsPhone && (
              <Field id={`${id}-wa`} label={t("whatsapp")} error={formState.errors.whatsapp?.message}>
                <input id={`${id}-wa`} type="tel" inputMode="tel" className={field} {...register("whatsapp")} />
              </Field>
            )}

            <div className="grid gap-2.5 sm:grid-cols-2">
              <Field id={`${id}-qty`} label={t("quantity")} error={formState.errors.quantity?.message}>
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
              <Field id={`${id}-unit`} label={t("unit")} error={formState.errors.unit?.message}>
                <input id={`${id}-unit`} readOnly className={field} {...register("unit")} />
              </Field>
            </div>

            <Field id={`${id}-district`} label={t("district")} error={formState.errors.district?.message}>
              <input id={`${id}-district`} className={field} {...register("district")} />
            </Field>

            <Field id={`${id}-address`} label={t("address")} error={formState.errors.address?.message}>
              <textarea id={`${id}-address`} rows={2} className={field} {...register("address")} />
            </Field>

            <Field id={`${id}-date`} label={t("preferredDate")} error={formState.errors.preferredDate?.message}>
              <input id={`${id}-date`} type="date" className={field} {...register("preferredDate")} />
            </Field>

            <Field id={`${id}-note`} label={t("note")} error={formState.errors.note?.message}>
              <textarea id={`${id}-note`} rows={2} className={field} {...register("note")} />
            </Field>

            {turnstileKey && <Turnstile siteKey={turnstileKey} options={{ theme: "dark" }} onSuccess={setToken} />}

            <button
              type="submit"
              disabled={status === "submitting"}
              className="mt-2 min-h-12 w-full rounded-full bg-amber font-semibold text-ink transition-colors hover:bg-amber/90 disabled:opacity-70"
            >
              {status === "submitting" ? t("submitting") : t("submit")}
            </button>

            <p role="status" className="font-body min-h-5 text-sm text-amber">
              {status === "error" && (apiUrl ? `${t("errorTitle")} ${t("errorBody")}` : t("notConnected"))}
              {status === "idle" && formState.submitCount > 0 && !formState.isValid && t("fixErrors")}
            </p>
          </form>
        )}
      </div>
    </dialog>
  );
}

function Field({
  id,
  label: text,
  help,
  error,
  children,
}: {
  id: string;
  label: string;
  help?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="relative">
        <label htmlFor={id} className={label}>
          {text}
        </label>
        {children}
      </div>
      {help && !error && <p className="font-body mt-1 px-1 text-xs text-cream/60">{help}</p>}
      {error && (
        <p className="font-body mt-1 px-1 text-xs text-amber" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
