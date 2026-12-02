"use client";

import { usePathname } from "next/navigation";
import { company } from "@/content/company";

/** Fixed chat button, bottom-right, on every public page (agent.md). Opens a WhatsApp DM. */
export function WhatsAppButton() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  const digits = company.phone.replace(/\D/g, "");
  const text = encodeURIComponent("Hi Niirman, I'd like to ask about...");

  return (
    <a
      href={`https://wa.me/${digits}?text=${text}`}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed right-5 bottom-5 z-50 grid size-14 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_8px_24px_-6px_rgba(0,0,0,0.5)] transition-transform duration-200 hover:scale-105 motion-reduce:transition-none"
    >
      <svg viewBox="0 0 24 24" className="size-7" fill="currentColor" aria-hidden="true">
        <path d="M12.04 2c-5.52 0-10 4.48-10 10 0 1.86.5 3.6 1.38 5.1L2 22l4.98-1.4A9.95 9.95 0 0 0 12.04 22c5.52 0 10-4.48 10-10s-4.48-10-10-10Zm0 18.2a8.15 8.15 0 0 1-4.17-1.15l-.3-.18-3.07.87.82-3-.2-.3a8.18 8.18 0 0 1-1.26-4.4c0-4.52 3.68-8.2 8.2-8.2 4.52 0 8.2 3.68 8.2 8.2 0 4.52-3.68 8.2-8.2 8.2Zm4.52-6.14c-.25-.12-1.46-.72-1.68-.8-.23-.08-.39-.12-.56.12-.17.25-.63.8-.78.96-.14.17-.29.18-.53.06-.25-.12-1.05-.39-2-1.24-.74-.66-1.24-1.47-1.38-1.72-.15-.25-.02-.38.11-.5.12-.12.27-.3.4-.46.14-.16.18-.27.27-.45.1-.18.05-.34-.02-.46-.07-.12-.6-1.45-.82-1.98-.22-.52-.44-.45-.6-.46h-.52c-.17 0-.44.06-.68.31-.23.25-.9.88-.9 2.14 0 1.27.93 2.49 1.06 2.66.13.17 1.8 2.75 4.42 3.75 2.63.99 2.63.66 3.1.62.48-.05 1.46-.6 1.66-1.18.21-.58.21-1.08.15-1.18-.07-.11-.25-.17-.5-.3Z" />
      </svg>
    </a>
  );
}
