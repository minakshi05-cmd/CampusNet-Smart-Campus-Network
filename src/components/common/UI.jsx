/**
 * AirScape shared UI components.
 * Keeps the design system consistent across all pages.
 */
import React from 'react';
import { X, AlertTriangle, CheckCircle, Info, XCircle } from 'lucide-react';

// ─── Button ──────────────────────────────────────────────────────────────
export function Button({ children, variant = 'primary', size = 'md', className = '', ...props }) {
  const base = 'inline-flex items-center gap-1.5 font-medium rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 disabled:opacity-50 disabled:cursor-not-allowed';
  const variants = {
    primary:   'bg-brand-600 text-white hover:bg-brand-700 border border-brand-600',
    secondary: 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200',
    ghost:     'bg-transparent text-slate-600 hover:bg-slate-100 border border-transparent',
    danger:    'bg-red-600 text-white hover:bg-red-700 border border-red-600',
    success:   'bg-green-600 text-white hover:bg-green-700 border border-green-600',
  };
  const sizes  = {
    xs: 'px-2 py-1 text-xs',
    sm: 'px-2.5 py-1.5 text-xs',
    md: 'px-3.5 py-2 text-sm',
    lg: 'px-4 py-2.5 text-sm',
  };
  return (
    <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
      {children}
    </button>
  );
}

// ─── Card ─────────────────────────────────────────────────────────────────
export function Card({ children, className = '', padding = true, ...props }) {
  return (
    <div
      className={`bg-white border border-slate-200 rounded-xl ${padding ? 'p-4' : ''} shadow-panel ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

// ─── Section Header ───────────────────────────────────────────────────────
export function SectionHeader({ title, subtitle, action, icon: Icon }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
      <div className="flex items-center gap-2.5 min-w-0">
        {Icon && (
          <div className="w-7 h-7 flex-shrink-0 flex items-center justify-center bg-brand-50 text-brand-600 rounded-lg">
            <Icon size={14} />
          </div>
        )}
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
          {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
      </div>
      {action && <div className="flex-shrink-0">{action}</div>}
    </div>
  );
}

// ─── KPI Card ─────────────────────────────────────────────────────────────
export function KpiCard({ label, value, sub, icon: Icon, color = 'brand', trend }) {
  const colorMap = {
    brand:  { bg: 'bg-brand-50',  text: 'text-brand-700',  icon: 'text-brand-500' },
    green:  { bg: 'bg-green-50',  text: 'text-green-700',  icon: 'text-green-500' },
    amber:  { bg: 'bg-amber-50',  text: 'text-amber-700',  icon: 'text-amber-500' },
    red:    { bg: 'bg-red-50',    text: 'text-red-700',    icon: 'text-red-500' },
    slate:  { bg: 'bg-slate-50',  text: 'text-slate-700',  icon: 'text-slate-400' },
  };
  const c = colorMap[color] ?? colorMap.brand;

  return (
    <div className={`${c.bg} rounded-xl p-3 sm:p-4 border border-white min-w-0`}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] sm:text-xs font-medium text-slate-500 mb-1 truncate">{label}</p>
          <p className={`text-xl sm:text-2xl font-bold ${c.text} leading-tight break-words`}>{value}</p>
          {sub && <p className="text-[11px] sm:text-xs text-slate-400 mt-1 leading-snug">{sub}</p>}
        </div>
        {Icon && (
          <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white flex items-center justify-center ${c.icon} shadow-sm flex-shrink-0`}>
            <Icon size={17} />
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Badge ────────────────────────────────────────────────────────────────
export function Badge({ children, color = 'slate', size = 'sm' }) {
  const colorMap = {
    brand:  'bg-brand-100 text-brand-800',
    green:  'bg-green-100 text-green-800',
    lime:   'bg-lime-100 text-lime-800',
    amber:  'bg-amber-100 text-amber-800',
    orange: 'bg-orange-100 text-orange-800',
    red:    'bg-red-100 text-red-800',
    slate:  'bg-slate-100 text-slate-600',
    blue:   'bg-blue-100 text-blue-800',
  };
  const sizeMap = { sm: 'text-xs px-1.5 py-0.5', xs: 'text-[10px] px-1 py-0.5' };
  return (
    <span className={`inline-flex items-center font-medium rounded-full ${colorMap[color] ?? colorMap.slate} ${sizeMap[size]}`}>
      {children}
    </span>
  );
}

// ─── Progress Bar ─────────────────────────────────────────────────────────
export function ProgressBar({ value, max = 100, color = 'brand', className = '' }) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  const colorMap = {
    brand:  'bg-brand-500',
    green:  'bg-green-500',
    amber:  'bg-amber-500',
    orange: 'bg-orange-500',
    red:    'bg-red-500',
  };
  const barColor = pct >= 90 ? colorMap.red :
                   pct >= 75 ? colorMap.orange :
                   pct >= 50 ? colorMap.amber : colorMap.green;
  return (
    <div className={`w-full bg-slate-100 rounded-full h-1.5 ${className}`}>
      <div className={`h-1.5 rounded-full transition-all duration-300 ${barColor}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

// ─── Toggle ───────────────────────────────────────────────────────────────
export function Toggle({ checked, onChange, label, size = 'md' }) {
  const w = size === 'sm' ? 'w-8' : 'w-10';
  const h = size === 'sm' ? 'h-4' : 'h-5';
  const dot = size === 'sm' ? 'w-3 h-3' : 'w-4 h-4';
  const translate = size === 'sm' ? 'translate-x-4' : 'translate-x-5';
  return (
    <label className="flex items-center gap-2 cursor-pointer select-none">
      <div
        className={`relative ${w} ${h} rounded-full transition-colors duration-200 ${checked ? 'bg-brand-600' : 'bg-slate-200'}`}
        onClick={() => onChange(!checked)}
      >
        <div className={`absolute top-0.5 left-0.5 ${dot} bg-white rounded-full shadow transition-transform duration-200 ${checked ? translate : ''}`} />
      </div>
      {label && <span className="text-sm text-slate-700">{label}</span>}
    </label>
  );
}

// ─── Slider ───────────────────────────────────────────────────────────────
export function Slider({ value, min, max, step = 1, onChange, className = '' }) {
  return (
    <input
      type="range" value={value} min={min} max={max} step={step}
      onChange={(e) => onChange(parseFloat(e.target.value))}
      className={`w-full h-1.5 bg-slate-200 rounded-full appearance-none cursor-pointer accent-brand-600 ${className}`}
    />
  );
}

// ─── Select ───────────────────────────────────────────────────────────────
export function Select({ value, onChange, options, className = '' }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`w-full text-sm border border-slate-200 rounded-lg px-3 py-2 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 ${className}`}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  );
}

// ─── Input ────────────────────────────────────────────────────────────────
export function Input({ label, error, className = '', ...props }) {
  return (
    <div className={className}>
      {label && <label className="block text-xs font-medium text-slate-600 mb-1">{label}</label>}
      <input
        className={`w-full text-sm border rounded-lg px-3 py-2 bg-white text-slate-800 focus:outline-none focus:ring-2 transition-shadow
          ${error ? 'border-red-300 focus:ring-red-400' : 'border-slate-200 focus:ring-brand-500'}`}
        {...props}
      />
      {error && <p className="text-xs text-red-500 mt-0.5">{error}</p>}
    </div>
  );
}

// ─── Modal ────────────────────────────────────────────────────────────────
export function Modal({ isOpen, onClose, title, children, width = 'max-w-md' }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" onClick={onClose} />
      <div className={`relative bg-white rounded-2xl shadow-popover w-full ${width} max-h-[90vh] flex flex-col overflow-hidden animate-fade-in`}>
        <div className="flex items-center justify-between px-4 sm:px-5 pt-4 sm:pt-5 pb-3 sm:pb-4 border-b border-slate-100 flex-shrink-0">
          <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100">
            <X size={16} />
          </button>
        </div>
        <div className="px-4 sm:px-5 py-4 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

// ─── Alert / Toast ────────────────────────────────────────────────────────
const ALERT_CONFIG = {
  info:    { icon: Info,          bg: 'bg-blue-50',   border: 'border-blue-200',  text: 'text-blue-800' },
  success: { icon: CheckCircle,   bg: 'bg-green-50',  border: 'border-green-200', text: 'text-green-800' },
  warning: { icon: AlertTriangle, bg: 'bg-amber-50',  border: 'border-amber-200', text: 'text-amber-800' },
  error:   { icon: XCircle,       bg: 'bg-red-50',    border: 'border-red-200',   text: 'text-red-800' },
};

export function Alert({ type = 'info', children, onClose }) {
  const { icon: Icon, bg, border, text } = ALERT_CONFIG[type] ?? ALERT_CONFIG.info;
  return (
    <div className={`flex items-start gap-3 p-3 rounded-xl border ${bg} ${border} text-sm ${text}`}>
      <Icon size={15} className="flex-shrink-0 mt-0.5" />
      <div className="flex-1 min-w-0">{children}</div>
      {onClose && (
        <button onClick={onClose} className="flex-shrink-0 opacity-60 hover:opacity-100">
          <X size={13} />
        </button>
      )}
    </div>
  );
}

// ─── Empty State ──────────────────────────────────────────────────────────
export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center px-4">
      {Icon && (
        <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center mb-3">
          <Icon size={22} className="text-slate-400" />
        </div>
      )}
      <h3 className="text-sm font-semibold text-slate-700 mb-1">{title}</h3>
      {description && <p className="text-xs text-slate-400 max-w-xs">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

// ─── Signal Badge ─────────────────────────────────────────────────────────
const SIGNAL_BADGE_COLORS = {
  Strong:       'bg-green-100 text-green-800',
  Moderate:     'bg-yellow-100 text-yellow-800',
  Weak:         'bg-orange-100 text-orange-800',
  'Very Weak':  'bg-red-100 text-red-800',
  Disconnected: 'bg-slate-100 text-slate-500',
  Uncovered:    'bg-slate-100 text-slate-500',
};

export function SignalBadge({ label }) {
  const cls = SIGNAL_BADGE_COLORS[label] ?? SIGNAL_BADGE_COLORS.Disconnected;
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${cls}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {label}
    </span>
  );
}

// ─── Load Badge ───────────────────────────────────────────────────────────
const LOAD_BADGE_COLORS = {
  Low:        'bg-green-100 text-green-800',
  Moderate:   'bg-blue-100 text-blue-800',
  High:       'bg-amber-100 text-amber-800',
  Overloaded: 'bg-red-100 text-red-800',
  Offline:    'bg-slate-100 text-slate-500',
};

export function LoadBadge({ status }) {
  const cls = LOAD_BADGE_COLORS[status] ?? LOAD_BADGE_COLORS.Offline;
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${cls}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

// ─── Divider ─────────────────────────────────────────────────────────────
export function Divider({ className = '' }) {
  return <hr className={`border-slate-100 ${className}`} />;
}

// ─── Coverage Legend (5-Tier Standard) ────────────────────────────────────
export function CoverageLegend({ compact = false }) {
  const items = [
    { color: 'bg-green-600',  label: 'Strong Signal',    sub: '≥ −60 dBm' },
    { color: 'bg-yellow-500', label: 'Moderate Signal',  sub: '−60 to −67 dBm' },
    { color: 'bg-orange-500', label: 'Weak Signal',      sub: '−67 to −75 dBm' },
    { color: 'bg-red-500',    label: 'Very Weak Signal', sub: '−75 to −82 dBm' },
    { color: 'bg-slate-400',  label: 'Uncovered / None', sub: '< −82 dBm' },
  ];
  return (
    <div className={`flex ${compact ? 'flex-row flex-wrap gap-2' : 'flex-col gap-1.5'}`}>
      {items.map(({ color, label, sub }) => (
        <div key={label} className="flex items-center gap-2 min-w-0">
          <div className={`w-3 h-3 rounded-xs ${color} flex-shrink-0`} />
          <span className="text-xs font-medium text-slate-700 truncate">{label}</span>
          {!compact && <span className="text-[11px] sm:text-xs text-slate-400 font-mono ml-auto flex-shrink-0">{sub}</span>}
        </div>
      ))}
    </div>
  );
}
