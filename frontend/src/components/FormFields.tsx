import { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes, forwardRef } from "react";

interface FieldWrapperProps {
  label: string;
  htmlFor: string;
  error?: string;
  optional?: boolean;
  children: React.ReactNode;
}

export function FieldWrapper({ label, htmlFor, error, optional, children }: FieldWrapperProps) {
  return (
    <div>
      <label htmlFor={htmlFor} className="block text-sm font-medium text-white/80 mb-1.5">
        {label} {optional && <span className="text-white/30 font-normal">(optional)</span>}
      </label>
      {children}
      {error && <p className="mt-1.5 text-xs text-red-400">{error}</p>}
    </div>
  );
}

const inputClasses =
  "w-full rounded-lg border border-white/10 bg-ink-900/60 px-3.5 py-2.5 text-sm text-white placeholder-white/30 focus-ring focus:border-brand-400/50 transition-colors";

export const TextInput = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { error?: boolean }>(
  ({ error, className = "", ...props }, ref) => (
    <input
      ref={ref}
      className={`${inputClasses} ${error ? "border-red-400/50" : ""} ${className}`}
      {...props}
    />
  )
);
TextInput.displayName = "TextInput";

export const TextArea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement> & { error?: boolean }>(
  ({ error, className = "", ...props }, ref) => (
    <textarea
      ref={ref}
      className={`${inputClasses} min-h-[100px] resize-y ${error ? "border-red-400/50" : ""} ${className}`}
      {...props}
    />
  )
);
TextArea.displayName = "TextArea";

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement> & { error?: boolean }>(
  ({ error, className = "", children, ...props }, ref) => (
    <select ref={ref} className={`${inputClasses} ${error ? "border-red-400/50" : ""} ${className}`} {...props}>
      {children}
    </select>
  )
);
Select.displayName = "Select";
