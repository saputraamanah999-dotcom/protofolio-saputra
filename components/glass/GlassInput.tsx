"use client";

import { forwardRef, useState } from "react";
import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";
import { Search, Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";

interface FieldShellProps {
  label?: string;
  error?: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}

export function FieldShell({ label, error, hint, className, children }: FieldShellProps) {
  return (
    <label className={cn("block", className)}>
      {label && (
        <span className="type-footnote mb-1.5 block font-semibold text-[var(--ink-muted)]">{label}</span>
      )}
      {children}
      {error ? (
        <span role="alert" className="type-footnote mt-1.5 block font-medium text-rose-500">
          {error}
        </span>
      ) : hint ? (
        <span className="type-footnote mt-1.5 block text-[var(--ink-faint)]">{hint}</span>
      ) : null}
    </label>
  );
}

const fieldClass = (hasError?: string, extra?: string) =>
  cn(
    "w-full rounded-full border bg-[var(--field-bg)] text-[var(--ink)]",
    "border-white/30 dark:border-white/15",
    "[-webkit-backdrop-filter:blur(16px)] [backdrop-filter:blur(16px)]",
    "shadow-[inset_0_1px_0_rgba(255,255,255,0.4),inset_0_2px_8px_rgba(31,38,135,0.08)]",
    "placeholder:text-[var(--ink-faint)] outline-none",
    "transition-[box-shadow,border-color] duration-300",
    "focus:border-violet-400/70 focus:shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_0_0_4px_rgba(124,58,237,0.18)]",
    hasError && "border-rose-400/80 focus:border-rose-400 focus:shadow-[0_0_0_4px_rgba(244,63,94,0.15)]",
    extra
  );

export interface GlassInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const GlassInput = forwardRef<HTMLInputElement, GlassInputProps>(
  ({ label, error, hint, className, type, ...rest }, ref) => {
    const [visible, setVisible] = useState(false);
    const isPassword = type === "password";
    return (
      <FieldShell label={label} error={error} hint={hint}>
        <span className="relative block">
          <input
            ref={ref}
            type={isPassword && visible ? "text" : type}
            className={fieldClass(error, cn("type-callout h-12 px-5", isPassword && "pr-12", className))}
            {...rest}
          />
          {isPassword && (
            <button
              type="button"
              aria-label={visible ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
              onClick={() => setVisible((v) => !v)}
              className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-2 text-[var(--ink-faint)] transition hover:text-[var(--ink)]"
            >
              {visible ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          )}
        </span>
      </FieldShell>
    );
  }
);
GlassInput.displayName = "GlassInput";

export interface GlassTextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const GlassTextarea = forwardRef<HTMLTextAreaElement, GlassTextareaProps>(
  ({ label, error, hint, className, ...rest }, ref) => (
    <FieldShell label={label} error={error} hint={hint}>
      <textarea
        ref={ref}
        className={fieldClass(error, cn("type-callout min-h-[120px] rounded-[24px] px-5 py-3.5", className))}
        {...rest}
      />
    </FieldShell>
  )
);
GlassTextarea.displayName = "GlassTextarea";

export interface GlassSearchProps extends InputHTMLAttributes<HTMLInputElement> {
  onAction?: () => void;
  actionLabel?: string;
}

/** Search pill with round action button at the right end (per reference). */
export function GlassSearch({ onAction, actionLabel = "Cari", className, ...rest }: GlassSearchProps) {
  return (
    <div className={cn("relative", className)}>
      <Search
        size={18}
        className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-[var(--ink-faint)]"
      />
      <input
        type="search"
        role="searchbox"
        className={fieldClass(undefined, "type-callout h-12 pr-14 pl-11")}
        {...rest}
      />
      {onAction && (
        <button
          type="button"
          aria-label={actionLabel}
          onClick={onAction}
          className="haptic absolute top-1/2 right-1.5 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-[linear-gradient(135deg,#6366f1,#7c3aed)] text-white shadow-[0_6px_18px_rgba(124,58,237,0.5)]"
        >
          <Search size={16} strokeWidth={2.25} />
        </button>
      )}
    </div>
  );
}
