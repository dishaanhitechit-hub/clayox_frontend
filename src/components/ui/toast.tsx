"use client";

import { CircleAlert, CircleCheck, X } from "lucide-react";
import { createContext, use, useCallback, useMemo, useRef, useState, type ReactNode } from "react";

import { messageOf } from "@/services/api-error";

interface Toast {
  id: number;
  tone: "ok" | "danger";
  text: string;
}

interface Toasts {
  done: (text: string) => void;
  failed: (error: unknown) => void;
}

const ToastContext = createContext<Toasts | null>(null);

export function useToast(): Toasts {
  const toasts = use(ToastContext);
  if (!toasts) throw new Error("useToast needs ToastProvider");
  return toasts;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Toast[]>([]);
  const nextId = useRef(0);

  const remove = useCallback(
    (id: number) => setItems((all) => all.filter((item) => item.id !== id)), [],
  );
  const add = useCallback((tone: Toast["tone"], text: string) => {
    const id = nextId.current++;
    setItems((all) => [...all.slice(-2), { id, tone, text }]);
    setTimeout(() => remove(id), tone === "ok" ? 5_000 : 10_000);
  }, [remove]);
  const value = useMemo<Toasts>(() => ({
    done: (text) => add("ok", text),
    failed: (error) => add("danger", messageOf(error)),
  }), [add]);

  return (
    <ToastContext value={value}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex flex-col items-center gap-2 p-4 sm:items-end">
        {items.map(({ id, tone, text }) => (
          <div key={id} className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-lg bg-ink px-4 py-3 text-sm text-white shadow-lg">
            {tone === "ok"
              ? <CircleCheck className="mt-0.5 size-4 shrink-0 text-ok-soft" aria-hidden />
              : <CircleAlert className="mt-0.5 size-4 shrink-0 text-danger-soft" aria-hidden />}
            <p className="grow">{text}</p>
            <button type="button" aria-label="Dismiss" onClick={() => remove(id)}
              className="-m-1 rounded p-1 text-white/70 hover:text-white">
              <X className="size-4" aria-hidden />
            </button>
          </div>
        ))}
      </div>
    </ToastContext>
  );
}
