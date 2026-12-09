import { forwardRef, useEffect, useId, useState } from "react";
import { AlertCircle, Check, ChevronDown, Eye, EyeOff, Search } from "lucide-react";
import { getPasswordStrength } from "../../utils/validators";

const CONTROL_BASE =
  "w-full rounded-xl border border-[#2b394c] bg-[#101826] text-sm text-slate-50 placeholder:text-slate-500 outline-none transition-all duration-200 hover:border-[#3b4c63] focus:border-[#3b82f6] focus:ring-2 focus:ring-[#3b82f6]/35 disabled:opacity-50";

export function FieldLabel({ htmlFor, children, className = "" }) {
  return (
    <label
      htmlFor={htmlFor}
      className={`mb-1.5 block text-xs font-medium text-slate-300 ${className}`}
    >
      {children}
    </label>
  );
}

export const TextField = forwardRef(function TextField(
  {
    label,
    labelVisible = true,
    id,
    name,
    type = "text",
    value,
    onChange,
    onBlur,
    placeholder,
    icon: LeadingIcon,
    error = "",
    hint = "",
    valid = false,
    unit = "",
    readOnly = false,
    required = false,
    disabled = false,
    autoComplete,
    inputMode,
    shakeSignal = 0,
    compact = false,
    className = "",
    inputProps = {},
    children,
  },
  ref,
) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const messageId = `${inputId}-msg`;
  const isPassword = type === "password";
  const [showPw, setShowPw] = useState(false);
  const [shaking, setShaking] = useState(false);

  useEffect(() => {
    if (shakeSignal > 0) setShaking(true);
  }, [shakeSignal]);

  const activeMsg = error || hint;

  return (
    <div className={className}>
      {label && (
        <label
          htmlFor={inputId}
          className={labelVisible ? "mb-1.5 block text-xs font-medium text-slate-300" : "sr-only"}
        >
          {label}
        </label>
      )}
      <div
        onAnimationEnd={() => setShaking(false)}
        className={[
          "group flex items-center gap-2.5 rounded-xl border bg-[#101826] transition-all duration-200",
          compact ? "h-9 px-3 text-xs" : "h-11 px-3.5 text-sm",
          error
            ? "border-rose-500/70 ring-2 ring-rose-500/20"
            : valid
              ? "border-emerald-500/60"
              : "border-[#2b394c] hover:border-[#3b4c63] focus-within:border-[#3b82f6] focus-within:ring-2 focus-within:ring-[#3b82f6]/30",
          disabled ? "opacity-50" : "",
          shaking ? "animate-shake" : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {LeadingIcon && (
          <LeadingIcon
            className="h-4 w-4 shrink-0 text-slate-400 transition-colors group-focus-within:text-[#3b82f6]"
            aria-hidden="true"
          />
        )}
        <input
          ref={ref}
          id={inputId}
          name={name}
          type={isPassword && showPw ? "text" : type}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          readOnly={readOnly}
          required={required}
          disabled={disabled}
          autoComplete={autoComplete}
          inputMode={inputMode}
          aria-invalid={error ? "true" : undefined}
          aria-describedby={activeMsg ? messageId : undefined}
          className={`w-full min-w-0 bg-transparent text-slate-50 placeholder:text-slate-500 focus:outline-none [color-scheme:dark] ${
            readOnly ? "cursor-default text-slate-300" : ""
          }`}
          {...inputProps}
        />
        {unit && value !== "" && (
          <span className="shrink-0 text-xs font-medium text-slate-400">{unit}</span>
        )}
        {isPassword ? (
          <button
            type="button"
            onClick={() => setShowPw((s) => !s)}
            onMouseDown={(e) => e.preventDefault()}
            aria-label={showPw ? "Hide password" : "Show password"}
            className="shrink-0 rounded-lg p-1 text-slate-400 transition-colors hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3b82f6]"
          >
            {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        ) : (
          valid &&
          !error &&
          type !== "date" && (
            <Check className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
          )
        )}
      </div>
      {activeMsg && (
        <p
          id={messageId}
          aria-live="polite"
          className={`mt-1.5 flex items-center gap-1.5 text-xs ${
            error ? "text-rose-300" : "text-slate-400"
          }`}
        >
          {error && <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
          <span>{activeMsg}</span>
        </p>
      )}
      {children}
    </div>
  );
});

export const SelectField = forwardRef(function SelectField(
  {
    label,
    labelVisible = true,
    id,
    name,
    value,
    onChange,
    onBlur,
    options = [],
    placeholder = "Select…",
    error = "",
    compact = false,
    shakeSignal = 0,
    className = "",
  },
  ref,
) {
  const generatedId = useId();
  const selectId = id || generatedId;
  const [shaking, setShaking] = useState(false);

  useEffect(() => {
    if (shakeSignal > 0) setShaking(true);
  }, [shakeSignal]);

  const items = options.map((o) =>
    typeof o === "string" ? { value: o, label: o } : o,
  );

  return (
    <div className={className}>
      {label && (
        <label
          htmlFor={selectId}
          className={labelVisible ? "mb-1.5 block text-xs font-medium text-slate-300" : "sr-only"}
        >
          {label}
        </label>
      )}
      <div
        onAnimationEnd={() => setShaking(false)}
        className={`relative ${shaking ? "animate-shake" : ""}`}
      >
        <select
          ref={ref}
          id={selectId}
          name={name}
          aria-label={labelVisible ? undefined : label}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          aria-invalid={error ? "true" : undefined}
          className={[
            "w-full appearance-none rounded-xl border bg-[#101826] pr-9 text-slate-50 outline-none transition-all duration-200",
            compact ? "h-9 px-3 text-xs" : "h-11 px-3.5 text-sm",
            error
              ? "border-rose-500/70 ring-2 ring-rose-500/20"
              : "border-[#2b394c] hover:border-[#3b4c63] focus:border-[#3b82f6] focus:ring-2 focus:ring-[#3b82f6]/30",
            !value ? "text-slate-400" : "",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          {placeholder && !items.some((o) => o.value === "") && (
            <option value="">{placeholder}</option>
          )}
          {items.map((o) => (
            <option key={o.value} value={o.value} className="bg-[#101826] text-slate-50">
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
      </div>
      {error && (
        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-300">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
});

export function TextArea({ label, id, rows = 2, className = "", ...rest }) {
  const generatedId = useId();
  const areaId = id || generatedId;
  return (
    <div>
      {label && <FieldLabel htmlFor={areaId}>{label}</FieldLabel>}
      <textarea
        id={areaId}
        rows={rows}
        className={`${CONTROL_BASE} resize-none px-3.5 py-2.5 text-xs ${className}`}
        {...rest}
      />
    </div>
  );
}

export function SearchInput({ value, onChange, placeholder = "Search…", label, className = "" }) {
  return (
    <label className={`relative block ${className}`}>
      <span className="sr-only">{label || placeholder}</span>
      <Search
        className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
        aria-hidden="true"
      />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-9 w-full rounded-xl border border-[#2b394c] bg-[#101826] pl-8 pr-3 text-xs text-slate-50 placeholder:text-slate-500 outline-none transition-all duration-200 hover:border-[#3b4c63] focus:border-[#3b82f6] focus:ring-2 focus:ring-[#3b82f6]/30"
      />
    </label>
  );
}

export const CheckboxField = forwardRef(function CheckboxField(
  { name, label, checked, onChange, onBlur, error = "", shakeSignal = 0, required = false, className = "" },
  ref,
) {
  const id = useId();
  const [shaking, setShaking] = useState(false);

  useEffect(() => {
    if (shakeSignal > 0) setShaking(true);
  }, [shakeSignal]);

  return (
    <div className={className}>
      <label
        htmlFor={id}
        onAnimationEnd={() => setShaking(false)}
        className={`flex cursor-pointer items-center gap-2.5 select-none ${
          shaking ? "animate-shake" : ""
        }`}
      >
        <input
          ref={ref}
          id={id}
          name={name}
          type="checkbox"
          checked={checked}
          onChange={onChange}
          onBlur={onBlur}
          required={required}
          className="h-4 w-4 rounded border border-[#3b4c63] bg-[#101826] text-[#3b82f6] accent-[#3b82f6] focus:ring-2 focus:ring-[#3b82f6]/50"
        />
        <span className="text-xs font-medium text-slate-300">{label}</span>
      </label>
      {error && (
        <p className="mt-1 flex items-center gap-1.5 text-xs text-rose-300">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
});

const BAR_TONES = [
  "bg-slate-600",
  "bg-rose-500",
  "bg-amber-400",
  "bg-blue-400",
  "bg-emerald-400",
];

export function PasswordStrength({ password = "" }) {
  if (!password) return null;
  const { score, label } = getPasswordStrength(password);

  return (
    <div className="mt-2">
      <div className="grid grid-cols-4 gap-1.5">
        {[1, 2, 3, 4].map((step) => (
          <span
            key={step}
            className={`h-1 rounded-full transition-colors duration-200 ${
              step <= score ? BAR_TONES[score] : "bg-slate-700"
            }`}
          />
        ))}
      </div>
      <p className="mt-1 text-[11px] font-medium text-slate-400">
        Password strength: <span className="text-slate-200">{label}</span>
      </p>
    </div>
  );
}
