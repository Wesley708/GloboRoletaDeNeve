import { useState } from 'react';
import {
  Camera,
  Compass,
  Footprints,
  Gamepad2,
  Gift,
  Globe,
  Home,
  LogIn,
  LogOut,
  Music,
  Plus,
  RotateCcw,
  RotateCw,
  Snowflake,
  Trash2,
  TreePine,
  Trophy,
  User,
  X,
  Zap,
} from 'lucide-react';
import { FESTIVE_PALETTE, WheelSlice } from '../types/roleta';
import { RoletaCameraMode } from '../three/RoletaViewport';

interface SettingsModalProps {
  open: boolean;
  cameraMode: RoletaCameraMode;
  onToggleDomeView: () => void;
  musicMuted: boolean;
  onToggleMusic: (muted: boolean) => void;
  slices: WheelSlice[];
  removeSortedItem: boolean;
  onClose: () => void;
  onUpdateSlices: (next: WheelSlice[]) => void;
  onRestoreDefaults: () => void;
  onToggleRemoveSortedItem: (next: boolean) => void;
}

/* -------------------------------------------------------------------------- */
/*                               SVG DECORATIONS                              */
/* -------------------------------------------------------------------------- */

/** 3D Golden Present Icon matching the reference mockup */
function GoldenGiftBox() {
  return (
    <svg
      viewBox="0 0 64 64"
      className="h-12 w-12 sm:h-14 sm:w-14 shrink-0 drop-shadow-[0_4px_12px_rgba(245,158,11,0.45)]"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="goldTop" x1="16" y1="12" x2="48" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fffbeb" />
          <stop offset="40%" stopColor="#fde047" />
          <stop offset="100%" stopColor="#ca8a04" />
        </linearGradient>
        <linearGradient id="goldLeft" x1="10" y1="26" x2="32" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="60%" stopColor="#d97706" />
          <stop offset="100%" stopColor="#854d0e" />
        </linearGradient>
        <linearGradient id="goldRight" x1="32" y1="26" x2="54" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ca8a04" />
          <stop offset="70%" stopColor="#854d0e" />
          <stop offset="100%" stopColor="#543007" />
        </linearGradient>
        <linearGradient id="ribbonGlow" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="50%" stopColor="#fef08a" />
          <stop offset="100%" stopColor="#ca8a04" />
        </linearGradient>
      </defs>

      {/* Box base left facet */}
      <polygon points="10,27 32,38 32,58 10,47" fill="url(#goldLeft)" stroke="#ca8a04" strokeWidth="0.8" />
      {/* Box base right facet */}
      <polygon points="32,38 54,27 54,47 32,58" fill="url(#goldRight)" stroke="#ca8a04" strokeWidth="0.8" />

      {/* Vertical ribbon on left facet */}
      <polygon points="19,31.5 24,34 24,54 19,51.5" fill="url(#ribbonGlow)" />
      {/* Vertical ribbon on right facet */}
      <polygon points="40,34 45,31.5 45,51.5 40,54" fill="url(#ribbonGlow)" />

      {/* Lid top facet */}
      <polygon points="32,15 55,25 32,35 9,25" fill="url(#goldTop)" stroke="#fef08a" strokeWidth="0.9" />
      {/* Lid front left lip */}
      <polygon points="9,25 32,35 32,39 9,29" fill="url(#goldLeft)" />
      {/* Lid front right lip */}
      <polygon points="32,35 55,25 55,29 32,39" fill="url(#goldRight)" />

      {/* Lid ribbons crossing */}
      <polygon points="30,16 34,18 34,36 30,34" fill="url(#ribbonGlow)" opacity="0.95" />
      <polygon points="11,26 32,17 34,18 13,27" fill="url(#ribbonGlow)" opacity="0.95" />

      {/* Top ribbon bow */}
      <path
        d="M32 15 C26 7 17 8 21 14 C25 18 32 16 32 16"
        fill="url(#goldTop)"
        stroke="#fef08a"
        strokeWidth="1.2"
      />
      <path
        d="M32 15 C38 7 47 8 43 14 C39 18 32 16 32 16"
        fill="url(#goldTop)"
        stroke="#fef08a"
        strokeWidth="1.2"
      />
      <circle cx="32" cy="15" r="2.8" fill="#fffbeb" stroke="#ca8a04" strokeWidth="0.8" />
    </svg>
  );
}

/** Holly branches with snow dusting and ruby red berries */
function HollySprig({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 120 70"
      className={`h-11 w-20 sm:h-14 sm:w-28 drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)] ${
        flip ? '-scale-x-100' : ''
      }`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Pine branch needles */}
      <g stroke="#14532d" strokeWidth="2.5" strokeLinecap="round">
        <path d="M10 50 Q35 30 70 20" />
        <path d="M22 45 L15 32" stroke="#166534" />
        <path d="M30 40 L26 24" stroke="#15803d" />
        <path d="M38 35 L38 18" stroke="#166534" />
        <path d="M48 30 L52 14" stroke="#15803d" />
        <path d="M58 26 L66 12" stroke="#22c55e" />
        <path d="M68 22 L80 12" stroke="#15803d" />
      </g>
      {/* Secondary pine needle layer */}
      <g stroke="#15803d" strokeWidth="2" strokeLinecap="round">
        <path d="M20 48 L14 40" />
        <path d="M28 42 L22 30" />
        <path d="M36 37 L34 22" />
        <path d="M46 32 L48 18" />
        <path d="M56 28 L62 16" stroke="#22c55e" />
      </g>
      {/* Snow dust on pine needles */}
      <g stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" opacity="0.85">
        <path d="M15 32 L18 36" />
        <path d="M26 24 L29 29" />
        <path d="M38 18 L40 23" />
        <path d="M52 14 L54 19" />
        <path d="M66 12 L68 17" />
      </g>

      {/* Holly leaves */}
      <path
        d="M62 30 C58 24 64 16 72 20 C78 16 85 22 82 28 C88 32 82 40 76 38 C70 42 62 38 62 30 Z"
        fill="#14532d"
        stroke="#22c55e"
        strokeWidth="1.2"
      />
      <path
        d="M78 32 C74 26 80 18 88 22 C94 18 101 24 98 30 C104 34 98 42 92 40 C86 44 78 40 78 32 Z"
        fill="#166534"
        stroke="#22c55e"
        strokeWidth="1.2"
      />

      {/* Glossy red berries */}
      <g>
        <circle cx="70" cy="34" r="5.2" fill="#991b1b" stroke="#7f1d1d" strokeWidth="0.8" />
        <circle cx="70" cy="34" r="4.6" fill="#dc2626" />
        <ellipse cx="68.5" cy="32" rx="1.6" ry="1" fill="#ffffff" opacity="0.85" />

        <circle cx="79" cy="36" r="5.6" fill="#991b1b" stroke="#7f1d1d" strokeWidth="0.8" />
        <circle cx="79" cy="36" r="5" fill="#dc2626" />
        <ellipse cx="77.2" cy="33.8" rx="1.8" ry="1.1" fill="#ffffff" opacity="0.85" />

        <circle cx="74" cy="43" r="4.8" fill="#991b1b" stroke="#7f1d1d" strokeWidth="0.8" />
        <circle cx="74" cy="43" r="4.2" fill="#ef4444" />
        <ellipse cx="72.6" cy="41.2" rx="1.5" ry="0.9" fill="#ffffff" opacity="0.85" />
      </g>
    </svg>
  );
}

/** Ornate red silk ribbon bow for the bottom center */
function FestiveRibbonBow() {
  return (
    <svg
      viewBox="0 0 160 64"
      className="h-10 w-28 sm:h-12 sm:w-36 drop-shadow-[0_4px_12px_rgba(0,0,0,0.7)]"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="ribbonRed" x1="0" y1="0" x2="160" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7f1d1d" />
          <stop offset="25%" stopColor="#dc2626" />
          <stop offset="50%" stopColor="#ef4444" />
          <stop offset="75%" stopColor="#dc2626" />
          <stop offset="100%" stopColor="#7f1d1d" />
        </linearGradient>
        <linearGradient id="ribbonDark" x1="0" y1="0" x2="0" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#991b1b" />
          <stop offset="100%" stopColor="#450a0a" />
        </linearGradient>
      </defs>

      {/* Hanging left tail */}
      <path
        d="M74 24 Q50 42 38 58 Q48 56 56 62 Q66 44 76 28 Z"
        fill="url(#ribbonDark)"
        stroke="#ca8a04"
        strokeWidth="0.6"
      />
      {/* Hanging right tail */}
      <path
        d="M86 24 Q110 42 122 58 Q112 56 104 62 Q94 44 84 28 Z"
        fill="url(#ribbonDark)"
        stroke="#ca8a04"
        strokeWidth="0.6"
      />

      {/* Left loop */}
      <path
        d="M80 20 C62 2 30 6 36 22 C42 36 68 28 80 22 Z"
        fill="url(#ribbonRed)"
        stroke="#fef08a"
        strokeWidth="0.9"
      />
      {/* Right loop */}
      <path
        d="M80 20 C98 2 130 6 124 22 C118 36 92 28 80 22 Z"
        fill="url(#ribbonRed)"
        stroke="#fef08a"
        strokeWidth="0.9"
      />

      {/* Center knot */}
      <ellipse
        cx="80"
        cy="21"
        rx="8.5"
        ry="7"
        fill="url(#ribbonRed)"
        stroke="#fde047"
        strokeWidth="1.2"
      />
      <circle cx="80" cy="21" r="3" fill="#ca8a04" opacity="0.4" />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/*                               MAIN COMPONENT                               */
/* -------------------------------------------------------------------------- */

export function SettingsModal({
  open,
  cameraMode,
  onToggleDomeView,
  slices,
  removeSortedItem,
  onClose,
  onUpdateSlices,
  onRestoreDefaults,
  onToggleRemoveSortedItem,
}: SettingsModalProps) {
  const [newLabel, setNewLabel] = useState('');

  if (!open) return null;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newLabel.trim();
    if (!trimmed) return;
    const paletteItem = FESTIVE_PALETTE[slices.length % FESTIVE_PALETTE.length];
    onUpdateSlices([
      ...slices,
      {
        id: `item-${Date.now()}`,
        label: trimmed,
        color: paletteItem.bg,
        textColor: paletteItem.text,
      },
    ]);
    setNewLabel('');
  };

  const handleRemove = (id: string) => {
    if (slices.length <= 2) return;
    onUpdateSlices(slices.filter((s) => s.id !== id));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 backdrop-blur-sm bg-black/65 select-none overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="roleta-natalina-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      {/* Outer Glow & Ornate Gold Double-Border Frame */}
      <div className="relative my-auto w-full max-w-4xl rounded-[28px] border-2 border-amber-300/80 bg-gradient-to-b from-[#091b24]/95 via-[#071720]/95 to-[#051118]/95 p-4 sm:p-7 text-slate-100 shadow-[0_0_45px_rgba(245,158,11,0.22),inset_0_1px_3px_rgba(255,255,255,0.35),0_25px_60px_rgba(0,0,0,0.85)] ring-1 ring-amber-400/40">
        {/* Top-Left Holly Sprig */}
        <div className="pointer-events-none absolute -top-5 -left-4 sm:-top-7 sm:-left-6 z-20">
          <HollySprig />
        </div>

        {/* Top-Right Holly Sprig */}
        <div className="pointer-events-none absolute -top-5 -right-4 sm:-top-7 sm:-right-6 z-20">
          <HollySprig flip />
        </div>

        {/* Top Header Bar */}
        <div className="relative mb-4 flex items-center justify-between pb-2">
          {/* Left Spacer for balance */}
          <div className="w-10 sm:w-12 shrink-0" />

          {/* Center Title with 3D Golden Present */}
          <div className="flex items-center justify-center gap-3 text-center">
            <GoldenGiftBox />
            <div>
              <h2
                id="roleta-natalina-title"
                className="font-serif text-2xl sm:text-3xl lg:text-[32px] font-extrabold tracking-wide bg-gradient-to-b from-[#fffbeb] via-[#fde047] to-[#d97706] bg-clip-text text-transparent drop-shadow-[0_2px_10px_rgba(217,119,6,0.45)]"
              >
                Roleta Natalina
              </h2>
              <div className="mt-0.5 flex items-center justify-center gap-2 font-cormorant text-xs sm:text-sm font-semibold italic text-[#fef3c7]/85 tracking-wider">
                <span className="text-amber-300/70 text-[10px]">❄</span>
                <span>— Personalize sua experiência na vila —</span>
                <span className="text-amber-300/70 text-[10px]">❄</span>
              </div>
            </div>
          </div>

          {/* Close Button: Circular Gold Ring with Red Inset */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar menu"
            className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-full border-2 border-amber-300/85 bg-gradient-to-b from-[#4a1216] via-[#300a0e] to-[#1a0507] text-amber-200 shadow-[0_0_14px_rgba(245,158,11,0.35)] transition-all hover:scale-105 hover:brightness-110 active:scale-95 cursor-pointer"
          >
            <X className="h-4 w-4 sm:h-4.5 sm:w-4.5 stroke-[2.5]" />
          </button>
        </div>

        {/* Main 2-Column Grid */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* ================================================================ */}
          {/* LEFT COLUMN: CONTROLES DA VILA                                   */}
          {/* ================================================================ */}
          <section className="flex flex-col justify-between rounded-2xl border border-amber-400/35 bg-[#081a24]/75 p-4 sm:p-5 backdrop-blur-sm shadow-[inset_0_1px_1px_rgba(255,255,255,0.1),0_8px_24px_rgba(0,0,0,0.5)]">
            <div>
              {/* Header */}
              <div className="mb-3.5 flex items-center gap-2 font-serif text-sm font-bold tracking-wider text-amber-200">
                <Gamepad2 className="h-4.5 w-4.5 text-amber-300" />
                <span>CONTROLES DA VILA</span>
              </div>

              {/* SECTION: DENTRO DO DOMO */}
              <div className="mb-3">
                <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                  <Home className="h-3.5 w-3.5 text-amber-300" />
                  <span>DENTRO DO DOMO</span>
                </div>
                <div className="space-y-1 text-xs">
                  <div className="flex items-center justify-between border-b border-amber-400/15 py-1.5">
                    <div className="flex items-center gap-2 text-slate-200">
                      <User className="h-3.5 w-3.5 text-slate-300" />
                      <span>Andar pela vila</span>
                    </div>
                    <kbd className="rounded-full border border-amber-400/40 bg-[#09222e] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-amber-100 shadow-[inset_0_1px_2px_rgba(0,0,0,0.5)]">
                      W A S D / Setas
                    </kbd>
                  </div>

                  <div className="flex items-center justify-between border-b border-amber-400/15 py-1.5">
                    <div className="flex items-center gap-2 text-slate-200">
                      <Zap className="h-3.5 w-3.5 text-slate-300" />
                      <span>Correr</span>
                    </div>
                    <kbd className="rounded-full border border-amber-400/40 bg-[#09222e] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-amber-100 shadow-[inset_0_1px_2px_rgba(0,0,0,0.5)]">
                      Shift
                    </kbd>
                  </div>

                  <div className="flex items-center justify-between border-b border-amber-400/15 py-1.5">
                    <div className="flex items-center gap-2 text-slate-200">
                      <Footprints className="h-3.5 w-3.5 text-slate-300" />
                      <span>Pular</span>
                    </div>
                    <kbd className="rounded-full border border-amber-400/40 bg-[#09222e] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-amber-100 shadow-[inset_0_1px_2px_rgba(0,0,0,0.5)]">
                      Espaço
                    </kbd>
                  </div>

                  <div className="flex items-center justify-between border-b border-amber-400/15 py-1.5">
                    <div className="flex items-center gap-2 text-slate-200">
                      <span className="h-2.5 w-2.5 rounded-full bg-white shadow-[0_0_5px_#ffffff]" />
                      <span>Mirar e jogar bola de neve</span>
                    </div>
                    <kbd className="rounded-full border border-amber-400/40 bg-[#09222e] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-amber-100 shadow-[inset_0_1px_2px_rgba(0,0,0,0.5)]">
                      Mouse + Clique Esq.
                    </kbd>
                  </div>

                  {/* Sair do Domo row - clickable action */}
                  <div
                    onClick={() => {
                      if (cameraMode === 'firstPerson') {
                        onToggleDomeView();
                      }
                    }}
                    title="Clique para alternar ou pressione Q"
                    className={`flex items-center justify-between py-1.5 transition-colors rounded-lg px-1 ${
                      cameraMode === 'firstPerson'
                        ? 'bg-amber-400/10 hover:bg-amber-400/20 cursor-pointer'
                        : 'opacity-70'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-slate-200">
                      <LogOut className="h-3.5 w-3.5 text-amber-300" />
                      <span className="font-medium">Sair do domo</span>
                      {cameraMode === 'firstPerson' && (
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_#34d399]" />
                      )}
                    </div>
                    <kbd className="rounded-full border border-amber-400/50 bg-[#0c2b3a] px-2.5 py-0.5 font-mono text-[10px] font-bold text-amber-200 shadow-sm">
                      Q
                    </kbd>
                  </div>
                </div>
              </div>

              {/* SECTION: FORA DO DOMO */}
              <div>
                <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                  <TreePine className="h-3.5 w-3.5 text-amber-300" />
                  <span>FORA DO DOMO</span>
                </div>
                <div className="space-y-1 text-xs">
                  {/* Entrar no Domo row - clickable action */}
                  <div
                    onClick={() => {
                      if (cameraMode === 'outside') {
                        onToggleDomeView();
                      }
                    }}
                    title="Clique para alternar ou pressione Q"
                    className={`flex items-center justify-between border-b border-amber-400/15 py-1.5 transition-colors rounded-lg px-1 ${
                      cameraMode === 'outside'
                        ? 'bg-amber-400/10 hover:bg-amber-400/20 cursor-pointer'
                        : 'opacity-70'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-slate-200">
                      <LogIn className="h-3.5 w-3.5 text-amber-300" />
                      <span className="font-medium">Entrar no domo</span>
                      {cameraMode === 'outside' && (
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_#34d399]" />
                      )}
                    </div>
                    <kbd className="rounded-full border border-amber-400/50 bg-[#0c2b3a] px-2.5 py-0.5 font-mono text-[10px] font-bold text-amber-200 shadow-sm">
                      Q
                    </kbd>
                  </div>

                  <div className="flex items-center justify-between border-b border-amber-400/15 py-1.5">
                    <div className="flex items-center gap-2 text-slate-200">
                      <Camera className="h-3.5 w-3.5 text-slate-300" />
                      <span>Girar câmera e zoom</span>
                    </div>
                    <kbd className="rounded-full border border-amber-400/40 bg-[#09222e] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-amber-100 shadow-[inset_0_1px_2px_rgba(0,0,0,0.5)]">
                      Arrastar Esq. / Scroll
                    </kbd>
                  </div>

                  <div className="flex items-center justify-between border-b border-amber-400/15 py-1.5">
                    <div className="flex items-center gap-2 text-slate-200">
                      <Globe className="h-3.5 w-3.5 text-slate-300" />
                      <span>Chacoalhar globo</span>
                    </div>
                    <kbd className="rounded-full border border-amber-400/40 bg-[#09222e] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-amber-100 shadow-[inset_0_1px_2px_rgba(0,0,0,0.5)]">
                      Botão Dir. / Shift + Arrastar
                    </kbd>
                  </div>

                  <div className="flex items-center justify-between py-1.5">
                    <div className="flex items-center gap-2 text-slate-200">
                      <RotateCw className="h-3.5 w-3.5 text-slate-300" />
                      <span>Girar roleta</span>
                    </div>
                    <kbd className="rounded-full border border-amber-400/40 bg-[#09222e] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-amber-100 shadow-[inset_0_1px_2px_rgba(0,0,0,0.5)]">
                      Espaço / B / Clique
                    </kbd>
                  </div>
                </div>
              </div>
            </div>

            {/* DICA DA VILA BOX */}
            <div className="mt-3.5 rounded-xl border border-amber-400/35 bg-gradient-to-r from-[#0b2533]/85 via-[#071c26]/85 to-[#0b2533]/85 p-3 shadow-inner">
              <div className="mb-1 flex items-center gap-2 font-serif text-xs font-bold text-amber-300">
                <Snowflake className="h-3.5 w-3.5 text-amber-300" />
                <span>DICA DA VILA</span>
              </div>
              <p className="font-cormorant text-xs italic leading-relaxed text-[#fef3c7]/90">
                Girar e fechar o prêmio: acerte uma bola de neve no centro da roleta para girar e escolher um prêmio!
              </p>
            </div>
          </section>

          {/* ================================================================ */}
          {/* RIGHT COLUMN: SUA LISTA DE PRÊMIOS                               */}
          {/* ================================================================ */}
          <section className="flex flex-col justify-between rounded-2xl border border-amber-400/35 bg-[#081a24]/75 p-4 sm:p-5 backdrop-blur-sm shadow-[inset_0_1px_1px_rgba(255,255,255,0.1),0_8px_24px_rgba(0,0,0,0.5)]">
            <div className="flex min-h-0 flex-1 flex-col">
              {/* Header */}
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2 font-serif text-sm font-bold tracking-wider text-amber-200">
                  <Trophy className="h-4.5 w-4.5 text-amber-300" />
                  <span>SUA LISTA DE PRÊMIOS</span>
                </div>
                <span className="rounded-full border border-amber-400/50 bg-gradient-to-r from-[#7a1217] to-[#99171f] px-3 py-0.5 text-xs font-bold text-amber-100 shadow-inner">
                  {slices.length} itens
                </span>
              </div>

              {/* Remover item após sorteio Toggle */}
              <div className="mb-3 flex items-center justify-between border-b border-amber-400/15 pb-2.5">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-100">
                  <Snowflake className="h-3.5 w-3.5 text-amber-300" />
                  <span>Remover item após sorteio</span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={removeSortedItem}
                  onClick={() => onToggleRemoveSortedItem(!removeSortedItem)}
                  className={`relative inline-flex h-5 w-10 shrink-0 cursor-pointer rounded-full border border-amber-300/60 transition-colors duration-200 ease-in-out focus:outline-none ${
                    removeSortedItem
                      ? 'bg-gradient-to-r from-amber-500 to-amber-400 shadow-[0_0_10px_rgba(245,158,11,0.5)]'
                      : 'bg-[#091f28]'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-gradient-to-b from-[#fffbeb] to-amber-200 shadow-md ring-0 transition duration-200 ease-in-out ${
                      removeSortedItem ? 'translate-x-5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>

              {/* Add item form */}
              <form onSubmit={handleAdd} className="mb-3 flex items-center gap-2">
                <input
                  type="text"
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  placeholder="Ex.: Trocar presente com alguém..."
                  maxLength={60}
                  className="flex-1 rounded-xl border border-amber-400/35 bg-[#05131a]/90 px-3.5 py-1.5 text-xs text-[#fff8ec] placeholder:text-slate-400 focus:border-amber-300 focus:outline-none shadow-inner"
                />
                <button
                  type="submit"
                  disabled={!newLabel.trim()}
                  className="flex items-center gap-1 rounded-xl border border-amber-300/60 bg-gradient-to-r from-[#701015] via-[#91161d] to-[#701015] px-3.5 py-1.5 text-xs font-semibold text-amber-100 shadow-md transition-all hover:brightness-115 active:scale-95 disabled:opacity-40 whitespace-nowrap cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5 text-amber-200" />
                  <span>Adicionar prêmio</span>
                </button>
              </form>

              {/* Prizes List */}
              <div className="max-h-[220px] min-h-[140px] flex-1 space-y-1 overflow-y-auto pr-1">
                {slices.map((slice) => (
                  <div
                    key={slice.id}
                    className="flex items-center justify-between gap-3 border-b border-amber-400/15 py-1.5 text-xs transition-colors hover:bg-amber-400/5 rounded-lg px-1.5"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className="h-3.5 w-3.5 shrink-0 rounded-full border border-white/40 shadow-sm"
                        style={{ backgroundColor: slice.color }}
                      />
                      <span className="truncate text-slate-100 font-medium">{slice.label}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemove(slice.id)}
                      disabled={slices.length <= 2}
                      title={slices.length <= 2 ? 'Mínimo de 2 itens' : 'Remover prêmio'}
                      className="shrink-0 text-slate-400 transition-colors hover:text-red-400 disabled:opacity-30 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom Footer Row */}
            <div className="mt-4 flex items-center justify-between border-t border-amber-400/20 pt-3">
              <button
                type="button"
                onClick={onRestoreDefaults}
                className="flex items-center gap-1.5 text-xs font-medium text-amber-200/90 transition-colors hover:text-amber-100 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5 text-amber-300" />
                <span>Restaurar lista padrão</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="flex items-center gap-2 rounded-full border-2 border-amber-300/85 bg-gradient-to-r from-[#7a1217] via-[#a31a22] to-[#7a1217] px-6 py-2 text-sm font-bold text-amber-100 shadow-[0_0_18px_rgba(245,158,11,0.35)] transition-all hover:brightness-115 active:scale-95 cursor-pointer"
              >
                <Gift className="h-4 w-4 text-amber-300" />
                <span>Concluir</span>
              </button>
            </div>
          </section>
        </div>

        {/* Bottom Center Red Ribbon Bow */}
        <div className="pointer-events-none absolute -bottom-5 sm:-bottom-6 left-1/2 -translate-x-1/2 z-20">
          <FestiveRibbonBow />
        </div>
      </div>
    </div>
  );
}
