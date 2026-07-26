import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Home, Bot, TrendingUp, AlertTriangle, ChevronLeft, HelpCircle,
  ArrowUpRight, ArrowDownRight, Plane, Sparkles, Check, X, Info,
  RefreshCw, Globe, Minus, Bell, Wifi, ShieldAlert, Landmark, Skull,
} from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, XAxis, Tooltip,
} from "recharts";

/*
  SEEBAN — focused MVP
  4 core features only:
  1. Budgeting & Goal Tracking   (Αρχική)
  2. AI Financial Coach          (Coach)
  3. InvestLab (virtual money)   (InvestLab)
  4. Historical Crisis Simulations (Κρίσεις)
  Cut: university leagues, scholarships, daily challenges, leaderboards, badges.
*/

/* ---------------------------------------------------------------------- */
/*  LIVE MARKET DATA (fetched from the web via the Claude API)             */
/* ---------------------------------------------------------------------- */

function extractJson(text) {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("Δεν βρέθηκε JSON στην απάντηση.");
  return JSON.parse(text.slice(start, end + 1));
}

async function fetchMarketPulse() {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: 1200,
      system:
        "Είσαι οικονομικός αναλυτής μιας εφαρμογής fintech. Αναζήτησε στο διαδίκτυο τα πιο πρόσφατα, σημερινά οικονομικά νέα και δεδομένα αγοράς (μετοχές, δείκτες, κρυπτονομίσματα, επιτόκια, βασικοί δείκτες οικονομίας). Απάντησε ΑΠΟΚΛΕΙΣΤΙΚΑ με ένα αντικείμενο JSON, χωρίς markdown, χωρίς περιττό κείμενο πριν ή μετά. Δομή: {\"summary\": string (2-3 προτάσεις στα ελληνικά που περιγράφουν το σημερινό κλίμα των αγορών), \"news\": [{\"headline\": string (σύντομος τίτλος στα ελληνικά), \"analysis\": string (1-2 προτάσεις ανάλυση/σημασία στα ελληνικά, χωρίς αυτολεξεί αντιγραφή κειμένου πηγής), \"sentiment\": \"up\" ή \"down\" ή \"neutral\", \"source\": string (όνομα πηγής)}]}. Δώσε 4 έως 5 στοιχεία στο news, με πραγματικά, επίκαιρα γεγονότα.",
      messages: [
        {
          role: "user",
          content:
            "Δώσε μου μια εμπεριστατωμένη σύνοψη της σημερινής οικονομικής κατάστασης και τα σημαντικότερα νέα των αγορών.",
        },
      ],
      tools: [{ type: "web_search_20250305", name: "web_search" }],
    }),
  });

  if (!response.ok) throw new Error("Η υπηρεσία δεδομένων δεν απάντησε.");
  const data = await response.json();
  const text = (data.content || [])
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("\n");
  return extractJson(text);
}

function useMarketPulse() {
  const [pulse, setPulse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    fetchMarketPulse()
      .then(setPulse)
      .catch((e) => setError(e.message || "Κάτι πήγε στραβά."))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { pulse, loading, error, reload: load };
}

/* ---------------------------------------------------------------------- */
/*  MOCK DATA                                                              */
/* ---------------------------------------------------------------------- */

const balanceHistory = [
  { m: "Ιαν", v: 3820 }, { m: "Φεβ", v: 3910 }, { m: "Μαρ", v: 3760 },
  { m: "Απρ", v: 4050 }, { m: "Μάι", v: 4180 }, { m: "Ιουν", v: 4350 },
];

const spendingHistory = [
  { m: "Ιαν", v: 1180 }, { m: "Φεβ", v: 1340 }, { m: "Μαρ", v: 1010 },
  { m: "Απρ", v: 1275 }, { m: "Μάι", v: 1155 }, { m: "Ιουν", v: 1230 },
];

const holdings = [
  { name: "Apple", ticker: "AAPL", value: 2450, chg: 5.6, color: "#9CA3AF", icon: "🍎", crypto: false },
  { name: "S&P 500 ETF", ticker: "VOO", value: 2180, chg: 3.2, color: "#60A5FA", icon: "📈", crypto: false },
  { name: "Tesla", ticker: "TSLA", value: 1520, chg: 12.1, color: "#F87171", icon: "⚡", crypto: false },
  { name: "Bitcoin", ticker: "BTC", value: 1850, chg: -1.9, color: "#F59E0B", icon: "₿", crypto: true },
  { name: "Cash", ticker: "", value: 2000, chg: 0, color: "#34D399", icon: "💶", crypto: false },
];

const crisisScenarios = [
  {
    id: "2008",
    year: "2008",
    title: "Παγκόσμια Οικονομική Κρίση",
    tagColor: "rose",
    icon: Skull,
    duration: "18 λεπτά",
    rating: "12,543",
    intro: "Η κατάρρευση της Lehman Brothers πυροδότησε την χειρότερη χρηματοπιστωτική κρίση από το 1929.",
    lessons: ["Αιτίες της κρίσης στεγαστικών δανείων", "Πώς κατέρρευσαν οι τράπεζες", "Επιπτώσεις σε μετοχές & ομόλογα", "Πώς να προστατεύσεις το χαρτοφυλάκιό σου"],
  },
  {
    id: "covid",
    year: "2020",
    title: "COVID-19 Crash",
    tagColor: "cyan",
    icon: ShieldAlert,
    duration: "12 λεπτά",
    rating: "9,204",
    intro: "Ο S&P 500 έχασε το 34% της αξίας του σε μόλις 33 ημέρες — η ταχύτερη πτώση αγοράς στην ιστορία.",
    lessons: ["Πώς η αβεβαιότητα κινεί τις αγορές", "Γιατί η ανάκαμψη ήταν εξίσου γρήγορη", "Ο ρόλος των κεντρικών τραπεζών", "Διαφοροποίηση σε περιόδους σοκ"],
  },
  {
    id: "greek",
    year: "2010",
    title: "Ελληνική Κρίση Χρέους",
    tagColor: "amber",
    icon: Landmark,
    duration: "20 λεπτά",
    rating: "10,871",
    intro: "Η Ελλάδα βρέθηκε στο επίκεντρο της κρίσης χρέους της Ευρωζώνης, με βαθιά ύφεση και capital controls.",
    lessons: ["Πώς συσσωρεύεται δημόσιο χρέος", "Τι σημαίνουν τα μνημόνια", "Επιπτώσεις σε καταθέσεις & τράπεζες", "Μαθήματα για προσωπική οικονομία σε κρίση"],
  },
];

/* ---------------------------------------------------------------------- */
/*  UI PRIMITIVES                                                          */
/* ---------------------------------------------------------------------- */

function Card({ children, className = "", onClick }) {
  return (
    <div
      onClick={onClick}
      className={`rounded-lg bg-[#0a0a0a] border border-white/[0.07] p-4 shadow-[0_8px_20px_-16px_rgba(0,0,0,0.8)] ${className}`}
    >
      {children}
    </div>
  );
}

function GlowCard({ children, className = "" }) {
  return (
    <div className={`rounded-lg p-[1px] bg-gradient-to-br from-emerald-400/40 via-emerald-400/10 to-transparent ${className}`}>
      <div className="rounded-lg bg-[#050505] p-4 relative overflow-hidden">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/60 to-transparent animate-[scan_4s_ease-in-out_infinite]" />
        {children}
      </div>
    </div>
  );
}

function Label({ children, className = "" }) {
  return (
    <div className={`text-[10px] uppercase tracking-[0.12em] font-mono font-semibold text-zinc-600 ${className}`}>
      {children}
    </div>
  );
}

function GradientButton({ children, onClick, className = "" }) {
  return (
    <button
      onClick={onClick}
      className={`w-full rounded-md py-3 font-bold text-sm text-black bg-gradient-to-r from-emerald-400 to-cyan-400 shadow-[0_0_24px_-6px_rgba(16,185,129,0.6)] hover:brightness-110 active:scale-[0.98] transition ${className}`}
    >
      {children}
    </button>
  );
}

function AiButton({ children, onClick, className = "" }) {
  return (
    <button
      onClick={onClick}
      className={`w-full rounded-md py-3 font-bold text-sm text-white bg-gradient-to-r from-violet-500 to-fuchsia-600 shadow-[0_0_24px_-6px_rgba(139,92,246,0.5)] hover:brightness-110 active:scale-[0.98] transition ${className}`}
    >
      {children}
    </button>
  );
}

function GhostButton({ children, onClick, className = "" }) {
  return (
    <button
      onClick={onClick}
      className={`w-full rounded-md py-3 font-semibold text-sm text-zinc-300 bg-white/[0.03] border border-white/[0.08] hover:bg-white/[0.07] active:scale-[0.98] transition ${className}`}
    >
      {children}
    </button>
  );
}

function TopBar({ title, onBack, right, subtitle }) {
  return (
    <div className="flex items-center justify-between px-5 pt-4 pb-3">
      <div className="flex items-center gap-2">
        {onBack && (
          <button onClick={onBack} className="text-zinc-400 hover:text-white -ml-1 p-1">
            <ChevronLeft size={20} />
          </button>
        )}
        <div>
          <div className="font-display text-[15px] font-bold text-white tracking-tight">{title}</div>
          {subtitle && <div className="text-[10px] text-zinc-600 font-mono uppercase tracking-wider">{subtitle}</div>}
        </div>
      </div>
      <div className="text-zinc-500">{right}</div>
    </div>
  );
}

function Pct({ value }) {
  const up = value > 0;
  const down = value < 0;
  return (
    <span
      className={`inline-flex items-center gap-0.5 text-[11px] font-semibold font-mono ${
        up ? "text-emerald-400" : down ? "text-rose-400" : "text-zinc-500"
      }`}
    >
      {up ? <ArrowUpRight size={12} /> : down ? <ArrowDownRight size={12} /> : <Minus size={12} />}
      {up ? "+" : ""}
      {value.toFixed(1)}%
    </span>
  );
}

function SentimentBadge({ sentiment }) {
  const map = {
    up: { label: "Θετικό", cls: "bg-emerald-400/10 text-emerald-300 border-emerald-400/30", Icon: ArrowUpRight },
    down: { label: "Αρνητικό", cls: "bg-rose-400/10 text-rose-300 border-rose-400/30", Icon: ArrowDownRight },
    neutral: { label: "Ουδέτερο", cls: "bg-zinc-400/10 text-zinc-300 border-zinc-400/30", Icon: Minus },
  };
  const s = map[sentiment] || map.neutral;
  const { Icon } = s;
  return (
    <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${s.cls}`}>
      <Icon size={10} /> {s.label}
    </span>
  );
}

function Sparkline({ data }) {
  return (
    <div className="h-16 -mx-1">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 4, right: 4, left: 4, bottom: 0 }}>
          <defs>
            <linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10B981" stopOpacity={0.5} />
              <stop offset="100%" stopColor="#10B981" stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area type="monotone" dataKey="v" stroke="#10B981" strokeWidth={2} fill="url(#sparkFill)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

/* fake status bar for phone realism */
function StatusBar() {
  return (
    <div className="h-8 px-6 flex items-center justify-between bg-black text-white shrink-0">
      <span className="font-mono text-[11px] font-semibold tracking-wide">09:41</span>
      <div className="flex items-center gap-1.5">
        <div className="flex items-end gap-[2px] h-2.5">
          {[3, 5, 7, 9].map((h, i) => (
            <div key={i} className="w-[3px] bg-white rounded-sm" style={{ height: `${h}px` }} />
          ))}
        </div>
        <Wifi size={12} strokeWidth={2.5} />
        <div className="w-5 h-2.5 rounded-[2px] border border-white/70 relative ml-0.5">
          <div className="absolute inset-[1.5px] right-[3px] bg-white rounded-[1px]" />
          <div className="absolute -right-[3px] top-[3px] w-[2px] h-[4px] bg-white/70 rounded-r-sm" />
        </div>
      </div>
    </div>
  );
}

/* ticker tape — scrolling strip of the user's holdings, terminal-style */
function TickerTape() {
  const items = [...holdings.filter((h) => h.ticker), { ticker: "FX", chg: 0.3 }, { ticker: "XAU", chg: 0.6 }];
  const loop = [...items, ...items];
  return (
    <div className="h-7 overflow-hidden bg-black border-y border-emerald-500/[0.12] flex items-center shrink-0">
      <div className="flex items-center gap-2 pl-3 pr-3 border-r border-white/10 shrink-0">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
        <span className="text-[9px] font-mono font-bold tracking-widest text-emerald-400">LIVE</span>
      </div>
      <div className="flex items-center gap-5 px-4 whitespace-nowrap animate-[ticker_22s_linear_infinite]">
        {loop.map((it, i) => (
          <span key={i} className="flex items-center gap-1.5 font-mono text-[10px] tracking-tight">
            <span className="text-zinc-500 font-semibold">{it.ticker}</span>
            <span className={it.chg > 0 ? "text-emerald-400" : it.chg < 0 ? "text-rose-400" : "text-zinc-400"}>
              {it.chg > 0 ? "▲" : it.chg < 0 ? "▼" : "•"} {it.chg > 0 ? "+" : ""}
              {it.chg.toFixed(1)}%
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

/* editable inline fields — tap to edit, Enter/blur to save, Esc to cancel */
function EditableAmount({ value, onChange, className = "", prefix = "€" }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(String(value));
  const inputRef = useRef(null);

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editing]);

  const commit = () => {
    const n = parseFloat(draft.replace(",", "."));
    if (!isNaN(n) && n >= 0) onChange(n);
    else setDraft(String(value));
    setEditing(false);
  };

  if (editing) {
    return (
      <span onClick={(e) => e.stopPropagation()} className="inline-flex items-center gap-0.5">
        <span>{prefix}</span>
        <input
          ref={inputRef}
          type="number"
          inputMode="decimal"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter") commit();
            if (e.key === "Escape") {
              setDraft(String(value));
              setEditing(false);
            }
          }}
          className={`bg-white/[0.06] border border-emerald-400/50 rounded-md px-1.5 py-0.5 w-24 outline-none text-white ${className}`}
        />
      </span>
    );
  }

  return (
    <span
      onClick={(e) => {
        e.stopPropagation();
        setDraft(String(value));
        setEditing(true);
      }}
      title="Πάτησε για επεξεργασία"
      className={`cursor-pointer border-b border-dashed border-white/20 hover:border-emerald-400/70 transition ${className}`}
    >
      {prefix}
      {value.toLocaleString()}
    </span>
  );
}

function EditableText({ value, onChange, className = "" }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const inputRef = useRef(null);

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editing]);

  const commit = () => {
    const v = draft.trim();
    onChange(v.length ? v : value);
    setEditing(false);
  };

  if (editing) {
    return (
      <input
        ref={inputRef}
        type="text"
        value={draft}
        onClick={(e) => e.stopPropagation()}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") commit();
          if (e.key === "Escape") {
            setDraft(value);
            setEditing(false);
          }
        }}
        className={`bg-white/[0.06] border border-emerald-400/50 rounded-md px-1.5 py-0.5 outline-none text-white ${className}`}
      />
    );
  }

  return (
    <span
      onClick={(e) => {
        e.stopPropagation();
        setDraft(value);
        setEditing(true);
      }}
      title="Πάτησε για επεξεργασία"
      className={`cursor-pointer border-b border-dashed border-white/20 hover:border-emerald-400/70 transition ${className}`}
    >
      {value}
    </span>
  );
}

/* ---------------------------------------------------------------------- */
/*  BOTTOM NAV — exactly the 4 core features                               */
/* ---------------------------------------------------------------------- */

const NAV_ITEMS = [
  { key: "home", label: "Αρχική", icon: Home },
  { key: "coach", label: "Coach", icon: Bot },
  { key: "investlab", label: "InvestLab", icon: TrendingUp },
  { key: "crisis", label: "Κρίσεις", icon: AlertTriangle },
];

function BottomNav({ active, onSelect }) {
  return (
    <div className="absolute bottom-0 left-0 right-0 px-3 pb-3 pt-2 bg-gradient-to-t from-black via-black/95 to-transparent">
      <div className="flex items-center justify-between rounded-lg bg-[#0a0a0a] border border-white/[0.07] px-2 py-2">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.key;
          return (
            <button
              key={item.key}
              onClick={() => onSelect(item.key)}
              className="flex-1 flex flex-col items-center gap-0.5 py-1 rounded-lg transition"
            >
              <Icon size={18} strokeWidth={2.2} className={isActive ? "text-emerald-400" : "text-zinc-600"} />
              <span className={`text-[9px] font-medium ${isActive ? "text-emerald-400" : "text-zinc-600"}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/*  SCREENS                                                                */
/* ---------------------------------------------------------------------- */

function LandingScreen({ onStart }) {
  return (
    <div className="h-full flex flex-col items-center justify-center px-8 text-center bg-[radial-gradient(circle_at_50%_15%,#0a1f18_0%,#000_60%)]">
      <div className="relative w-24 h-24 mb-6">
        <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-cyan-400 to-violet-600 blur-xl opacity-40" />
        <div className="relative w-full h-full rounded-full bg-gradient-to-tr from-cyan-400 via-blue-500 to-violet-600 flex items-center justify-center">
          <Sparkles size={34} className="text-white" />
        </div>
      </div>
      <h1 className="font-display text-3xl font-bold text-white tracking-tight">seeban</h1>
      <p className="text-[10px] tracking-[0.3em] text-emerald-400/80 mt-1 font-semibold font-mono">
        BUDGET · COACH · INVEST · LEARN
      </p>
      <p className="text-zinc-500 text-sm mt-6 leading-relaxed max-w-[260px]">
        AI πλατφόρμα προσωπικών οικονομικών: έξυπνο budgeting, εικονικές επενδύσεις και ιστορικές κρίσεις — χωρίς ρίσκο πραγματικών χρημάτων.
      </p>
      <GradientButton onClick={onStart} className="mt-8">ΞΕΚΙΝΗΣΕ</GradientButton>
      <button className="text-zinc-600 text-xs mt-4">
        Έχεις ήδη λογαριασμό; <span className="text-emerald-400 font-semibold">Σύνδεση</span>
      </button>
    </div>
  );
}

function PulseTeaser({ pulse, loading, error, onOpen }) {
  return (
    <Card className="mt-3 bg-gradient-to-br from-[#0a0f0d] to-[#0a0a0a] cursor-pointer" onClick={onOpen}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-emerald-400/10 flex items-center justify-center">
            <Globe size={14} className="text-emerald-400" />
          </div>
          <div className="text-white text-sm font-semibold">Market Pulse</div>
          <span className="flex items-center gap-1 text-[9px] text-emerald-400 font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> LIVE
          </span>
        </div>
        <ChevronLeft size={14} className="text-zinc-600 rotate-180" />
      </div>
      {loading && <div className="text-zinc-500 text-xs animate-pulse">Άντληση δεδομένων αγοράς από το διαδίκτυο…</div>}
      {error && !loading && <div className="text-rose-400 text-xs">Δεν φορτώθηκαν τα νέα. Πάτησε για να ξαναδοκιμάσεις.</div>}
      {pulse && !loading && <p className="text-zinc-400 text-xs leading-relaxed line-clamp-3">{pulse.summary}</p>}
    </Card>
  );
}

/* ---- 1. Budgeting & Goal Tracking (Αρχική) ---- */
function HomeScreen({
  goToGoal, goToNews, goToCoach, goToCrisis, banner,
  income, setIncome, expenses, goalName, setGoalName, goalTarget, setGoalTarget, goalSaved, goalProgress,
  autoSave, setAutoSave, onBell,
}) {
  const net = income - expenses;
  return (
    <div className="px-5 pt-4 pb-28 overflow-y-auto h-full no-scrollbar">
      <div className="flex items-center justify-between mb-5">
        <div>
          <div className="font-display text-lg font-bold text-white">Καλημέρα, Αλέξανδρε 👋</div>
          <div className="text-zinc-500 text-xs mt-0.5">Έτοιμος να χτίσεις το μέλλον σου;</div>
        </div>
        <button onClick={onBell} className="w-9 h-9 rounded-full bg-white/[0.04] border border-white/10 flex items-center justify-center">
          <Bell size={16} className="text-zinc-300" />
        </button>
      </div>

      {banner}

      <GlowCard>
        <div className="flex items-center justify-between">
          <div>
            <Label>Συνολικό Υπόλοιπο</Label>
            <div
              className="font-display text-3xl font-bold text-white mt-1 font-mono tabular-nums"
              style={{ textShadow: "0 0 24px rgba(16,185,129,0.35)" }}
            >
              €4,350.00
            </div>
          </div>
          <Pct value={8.2} />
        </div>
        <Sparkline data={balanceHistory} />
      </GlowCard>

      <Card className="mt-3 !p-0 grid grid-cols-3 divide-x divide-white/[0.07]">
        <div className="p-3">
          <EditableAmount value={income} onChange={setIncome} className="text-emerald-400 text-[13px] font-bold font-mono" />
          <Label className="mt-1">Έσοδα</Label>
        </div>
        <div className="p-3">
          <div className="text-rose-400 text-[13px] font-bold font-mono">€{expenses.toLocaleString()}</div>
          <Label className="mt-1">Έξοδα</Label>
        </div>
        <div className="p-3">
          <div className="text-cyan-300 text-[13px] font-bold font-mono">€{net.toLocaleString()}</div>
          <Label className="mt-1">Καθαρό</Label>
        </div>
      </Card>

      <Card className="mt-3 cursor-pointer" onClick={goToGoal}>
        <div className="flex items-center justify-between mb-2">
          <Label>Στόχος Αποταμίευσης</Label>
          <span className="text-emerald-400 font-semibold font-mono text-xs">{goalProgress}%</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-violet-500/15 flex items-center justify-center">
            <Plane size={16} className="text-violet-300" />
          </div>
          <div className="flex-1">
            <EditableText value={goalName} onChange={setGoalName} className="text-white text-sm font-semibold" />
            <div className="text-zinc-500 text-[11px] font-mono">
              €{goalSaved.toLocaleString()} από <EditableAmount value={goalTarget} onChange={setGoalTarget} className="text-zinc-400 text-[11px]" />
            </div>
          </div>
        </div>
        <div className="h-1.5 rounded-full bg-white/[0.06] mt-3 overflow-hidden">
          <div className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400" style={{ width: `${goalProgress}%` }} />
        </div>
      </Card>

      <Label className="mt-5 mb-2">Έξοδα 6 Μηνών</Label>
      <Card>
        <div className="h-28">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={spendingHistory}>
              <XAxis dataKey="m" tick={{ fill: "#52525b", fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: "#0a0a0a", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, fontSize: 11 }}
                labelStyle={{ color: "#a1a1aa" }}
                formatter={(v) => [`€${v}`, "Έξοδα"]}
              />
              <Bar dataKey="v" radius={[5, 5, 0, 0]} fill="#10B981" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/[0.06]">
          <div>
            <div className="text-white text-sm font-semibold">Αυτόματη Αποταμίευση</div>
            <div className="text-zinc-500 text-[11px] mt-0.5">Μεταφέρει €320/μήνα στους στόχους σου.</div>
          </div>
          <button
            onClick={() => setAutoSave(!autoSave)}
            className={`w-11 h-6 rounded-full p-0.5 transition shrink-0 ${autoSave ? "bg-emerald-500" : "bg-white/10"}`}
          >
            <div className={`w-5 h-5 rounded-full bg-white transition ${autoSave ? "translate-x-5" : "translate-x-0"}`} />
          </button>
        </div>
      </Card>

      <Card className="mt-3 bg-gradient-to-br from-[#150e2e] to-[#0a0a0a] cursor-pointer" onClick={goToCoach}>
        <div className="flex items-center gap-2 mb-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-violet-500 to-fuchsia-600 flex items-center justify-center">
            <Bot size={15} className="text-white" />
          </div>
          <div className="text-white text-sm font-semibold">AI Coach</div>
        </div>
        <p className="text-zinc-400 text-xs leading-relaxed">
          Ανάλυσα τα έξοδά σου και βρήκα προσωποποιημένες προτάσεις για να φτάσεις τον στόχο σου πιο γρήγορα.
        </p>
        <GhostButton className="mt-3 !py-2 !text-xs">Θέλω να δω την ανάλυση</GhostButton>
      </Card>

      <Card className="mt-3 cursor-pointer" onClick={goToCrisis}>
        <div className="flex items-center gap-2 mb-2.5">
          <div className="w-8 h-8 rounded-lg bg-rose-500/10 flex items-center justify-center">
            <AlertTriangle size={15} className="text-rose-300" />
          </div>
          <div className="text-white text-sm font-semibold">Ιστορικές Προσομοιώσεις</div>
        </div>
        <div className="flex gap-2">
          {crisisScenarios.map((c) => (
            <span key={c.id} className="text-[10px] font-mono px-2 py-1 rounded-md bg-white/[0.04] border border-white/[0.07] text-zinc-400">
              {c.year}
            </span>
          ))}
        </div>
      </Card>
    </div>
  );
}

/* ---- 2. AI Financial Coach ---- */
function CoachScreen({ pulse, pulseLoading, income, setIncome, expenses, goalName, goalTarget, goalSaved, holdingsData, goToCrisis }) {
  const [applied, setApplied] = useState(null);

  const foodSpend = 430;
  const foodPct = Math.max(1, Math.round((foodSpend / income) * 100));
  const reducedPct = Math.max(1, foodPct - 10);
  const recommendedSavingsPct = 15;
  const recommendedAmount = Math.round(income * (recommendedSavingsPct / 100));

  const totalPortfolio = holdingsData.reduce((sum, h) => sum + h.value, 0);
  const cryptoValue = holdingsData.filter((h) => h.crypto).reduce((sum, h) => sum + h.value, 0);
  const cryptoPct = Math.round((cryptoValue / totalPortfolio) * 100);

  return (
    <div className="px-5 pt-4 pb-28 overflow-y-auto h-full no-scrollbar">
      <div className="flex flex-col items-center text-center mb-4">
        <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-violet-500 to-fuchsia-600 flex items-center justify-center mb-2">
          <Bot size={28} className="text-white" />
        </div>
        <div className="font-display text-white font-bold">AI Financial Coach</div>
        <div className="text-zinc-500 text-[11px]">Προσωποποιημένη ανάλυση με βάση τα δεδομένα σου</div>
      </div>

      <Label className="mb-2">Ανάλυση Εξόδων</Label>
      <Card>
        <p className="text-zinc-200 text-[13px] leading-relaxed">
          Ξοδεύεις το <span className="text-amber-300 font-mono font-bold">{foodPct}%</span> του εισοδήματός σου σε φαγητό εκτός σπιτιού.
          Αν μειώσεις το ποσοστό στο <span className="text-emerald-400 font-mono font-bold">{reducedPct}%</span>, θα φτάσεις τον στόχο
          «{goalName}» περίπου <span className="text-emerald-400 font-bold">6 μήνες νωρίτερα</span>.
        </p>
      </Card>

      <Label className="mt-4 mb-2">Πρόταση Αποταμίευσης</Label>
      <Card>
        <p className="text-zinc-200 text-[13px] leading-relaxed">
          Με βάση το εισόδημά σου (<span className="font-mono">€{income.toLocaleString()}</span>), προτείνω να αποταμιεύεις{" "}
          <span className="text-cyan-300 font-mono font-bold">{recommendedSavingsPct}%</span> κάθε μήνα — περίπου{" "}
          <span className="text-cyan-300 font-mono font-bold">€{recommendedAmount.toLocaleString()}</span>.
        </p>
      </Card>

      <Label className="mt-4 mb-2">Ανάλυση Χαρτοφυλακίου</Label>
      <Card className="cursor-pointer" onClick={goToCrisis}>
        <p className="text-zinc-200 text-[13px] leading-relaxed">
          Το <span className="text-amber-300 font-mono font-bold">{cryptoPct}%</span> του InvestLab χαρτοφυλακίου σου είναι σε crypto.
          Θέλεις να δεις πώς θα επηρεαζόσουν σε μια ιστορική πτώση αγοράς;
        </p>
        <div className="text-emerald-400 text-xs font-semibold mt-2 flex items-center gap-1">
          Δες τις προσομοιώσεις <ChevronLeft size={12} className="rotate-180" />
        </div>
      </Card>

      {applied === null ? (
        <div className="flex gap-2 mt-4">
          <AiButton onClick={() => setApplied(true)}>Ναι, εφάρμοσέ τες ✨</AiButton>
          <GhostButton onClick={() => setApplied(false)}>Όχι, ευχαριστώ</GhostButton>
        </div>
      ) : applied ? (
        <Card className="mt-4 border-emerald-400/30 bg-emerald-400/[0.05]">
          <div className="flex items-center gap-2 text-emerald-300 text-sm font-semibold">
            <Check size={16} /> Οι προτάσεις εφαρμόστηκαν!
          </div>
          <div className="text-zinc-500 text-[11px] mt-1 font-mono">Εκτιμώμενη εξοικονόμηση: €115/μήνα</div>
        </Card>
      ) : (
        <Card className="mt-4 border-white/10">
          <div className="text-zinc-500 text-xs">Εντάξει, θα σου θυμίζω τις προτάσεις αργότερα.</div>
        </Card>
      )}

      <div className="text-zinc-500 text-xs font-semibold mt-5 mb-2 flex items-center gap-1.5">
        <Globe size={12} /> Τι λένε οι αγορές σήμερα
      </div>
      <Card>
        {pulseLoading && <div className="text-zinc-500 text-xs animate-pulse">Αναζήτηση στο διαδίκτυο…</div>}
        {!pulseLoading && pulse && <p className="text-zinc-400 text-xs leading-relaxed">{pulse.summary}</p>}
        {!pulseLoading && !pulse && <p className="text-zinc-600 text-xs">Δεν υπάρχουν διαθέσιμα δεδομένα αυτή τη στιγμή.</p>}
      </Card>
    </div>
  );
}

/* ---- 3. InvestLab (virtual money) ---- */
function InvestLabScreen({ banner, showBanner, pulse, pulseLoading, goToNews, goToCrisis }) {
  const [range, setRange] = useState("1M");
  const totalPortfolio = holdings.reduce((sum, h) => sum + h.value, 0);
  const cryptoValue = holdings.filter((h) => h.crypto).reduce((sum, h) => sum + h.value, 0);
  const cryptoPct = Math.round((cryptoValue / totalPortfolio) * 100);

  return (
    <div className="px-5 pt-4 pb-28 overflow-y-auto h-full no-scrollbar">
      <div className="flex items-center justify-between mb-1">
        <Label>Εικονικό Χαρτοφυλάκιο</Label>
        <HelpCircle size={16} className="text-zinc-600" />
      </div>
      <div
        className="font-display text-3xl font-bold text-white font-mono tabular-nums"
        style={{ textShadow: "0 0 24px rgba(16,185,129,0.35)" }}
      >
        €10,000.00
      </div>
      <Pct value={14.7} />

      <div className="flex gap-1 mt-3">
        {["1D", "1W", "1M", "3M", "ALL"].map((r) => (
          <button
            key={r}
            onClick={() => setRange(r)}
            className={`text-[10px] px-2.5 py-1 rounded-full font-semibold font-mono ${range === r ? "bg-emerald-400/15 text-emerald-300" : "text-zinc-600"}`}
          >
            {r}
          </button>
        ))}
      </div>
      <Card className="mt-3 !p-3">
        <Sparkline data={balanceHistory} />
      </Card>

      {banner}

      <Card className="mt-3 cursor-pointer border-amber-400/20 bg-amber-400/[0.03]" onClick={goToCrisis}>
        <div className="flex items-start gap-2">
          <AlertTriangle size={15} className="text-amber-300 mt-0.5 shrink-0" />
          <p className="text-zinc-300 text-xs leading-relaxed">
            <span className="text-amber-300 font-mono font-bold">{cryptoPct}%</span> του χαρτοφυλακίου σου είναι σε crypto.
            Δες πώς θα άντεχε σε ιστορική πτώση αγοράς.
          </p>
        </div>
      </Card>

      <PulseTeaser pulse={pulse} loading={pulseLoading} error={null} onOpen={goToNews} />

      <Label className="mt-4 mb-2">Επενδύσεις</Label>
      <div className="space-y-2">
        {holdings.map((h) => (
          <Card key={h.name} className="!p-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center text-sm"
                style={{ backgroundColor: `${h.color}22` }}
              >
                {h.icon}
              </div>
              <div>
                <div className="text-white text-[13px] font-semibold">
                  {h.name} {h.ticker && <span className="text-zinc-500 font-normal font-mono">({h.ticker})</span>}
                </div>
                <Pct value={h.chg} />
              </div>
            </div>
            <div className="text-white text-[13px] font-bold font-mono">€{h.value.toLocaleString()}</div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-2 mt-4">
        <GradientButton onClick={() => showBanner("Η εντολή αγοράς καταχωρήθηκε ✅")} className="!py-2.5 !text-xs">Αγορά</GradientButton>
        <GhostButton onClick={() => showBanner("Η εντολή πώλησης καταχωρήθηκε ✅")} className="!py-2.5 !text-xs">Πώληση</GhostButton>
        <GhostButton onClick={() => showBanner("Η ανάλυση χαρτοφυλακίου ενημερώθηκε")} className="!py-2.5 !text-xs">Ανάλυση</GhostButton>
      </div>
    </div>
  );
}

/* ---- 4. Historical Crisis Simulations ---- */
function CrisisHubScreen({ onOpenScenario }) {
  return (
    <div className="px-5 pt-4 pb-28 overflow-y-auto h-full no-scrollbar">
      <div className="mb-4">
        <div className="font-display text-lg font-bold text-white">Ιστορικές Κρίσεις</div>
        <div className="text-zinc-500 text-xs">Μάθε ζώντας τις — χωρίς ρίσκο πραγματικών χρημάτων</div>
      </div>

      <div className="space-y-3">
        {crisisScenarios.map((c) => {
          const Icon = c.icon;
          const tagCls =
            c.tagColor === "rose" ? "text-rose-300 bg-rose-500/10" :
            c.tagColor === "cyan" ? "text-cyan-300 bg-cyan-500/10" :
            "text-amber-300 bg-amber-500/10";
          return (
            <Card key={c.id} className="cursor-pointer" onClick={() => onOpenScenario(c.id)}>
              <div className="flex items-center gap-3">
                <div className={`w-11 h-11 rounded-lg flex items-center justify-center ${tagCls}`}>
                  <Icon size={20} />
                </div>
                <div className="flex-1">
                  <div className="font-display text-lg font-bold text-white font-mono">{c.year}</div>
                  <div className="text-zinc-400 text-xs font-medium">{c.title}</div>
                </div>
                <ChevronLeft size={16} className="text-zinc-600 rotate-180" />
              </div>
              <div className="flex items-center gap-4 mt-3 text-[10px] text-zinc-500 font-mono">
                <span>⏱ {c.duration}</span>
                <span className="flex items-center gap-1 text-amber-300">★★★★☆ {c.rating}</span>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function CrisisDetailScreen({ scenario, onBack }) {
  const [started, setStarted] = useState(false);
  const Icon = scenario.icon;
  const glowCls =
    scenario.tagColor === "rose" ? "from-rose-600/20" :
    scenario.tagColor === "cyan" ? "from-cyan-600/20" :
    "from-amber-600/20";
  const textCls =
    scenario.tagColor === "rose" ? "text-rose-300" :
    scenario.tagColor === "cyan" ? "text-cyan-300" :
    "text-amber-300";

  return (
    <div className="h-full overflow-y-auto no-scrollbar pb-8">
      <TopBar title={scenario.title} onBack={onBack} right={<Info size={16} />} />
      <div className="px-5">
        <Card className="!p-0 overflow-hidden">
          <div className={`h-24 bg-gradient-to-br ${glowCls} to-[#0a0a0a] flex items-center px-4 gap-3`}>
            <Icon size={26} className={textCls} />
            <div>
              <div className="font-display text-2xl font-bold text-white font-mono">{scenario.year}</div>
              <div className={`text-xs font-semibold ${textCls}`}>{scenario.title}</div>
            </div>
          </div>
        </Card>

        <div className="flex items-center gap-4 mt-3 text-[11px] text-zinc-500 font-mono">
          <span>⏱ {scenario.duration}</span>
          <span className="flex items-center gap-1 text-amber-300">★★★★☆ {scenario.rating}</span>
        </div>

        <Card className="mt-3">
          <p className="text-zinc-300 text-xs leading-relaxed">{scenario.intro}</p>
        </Card>

        <div className="text-white text-sm font-semibold mt-4 mb-2">Τι θα μάθεις</div>
        <Card>
          <ul className="space-y-2 text-xs text-zinc-300">
            {scenario.lessons.map((t) => (
              <li key={t} className="flex items-center gap-2">
                <Check size={13} className="text-emerald-400 shrink-0" /> {t}
              </li>
            ))}
          </ul>
        </Card>

        {!started ? (
          <GradientButton className="mt-4" onClick={() => setStarted(true)}>Ξεκίνα την Προσομοίωση</GradientButton>
        ) : (
          <Card className="mt-4 border-cyan-400/30 bg-cyan-400/[0.05]">
            <div className="text-cyan-300 text-sm font-semibold">Η προσομοίωση ξεκίνησε 🚀</div>
            <div className="text-zinc-500 text-[11px] mt-1 font-mono">
              Έτος {scenario.year} · Εικονικό χαρτοφυλάκιο €10,000 · Ο AI θα εξηγεί κάθε επιλογή σου
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}

function GoalScreen({ onBack, goalName, setGoalName, goalTarget, setGoalTarget, goalSaved, goalProgress }) {
  const remaining = Math.max(0, goalTarget - goalSaved);
  return (
    <div className="h-full overflow-y-auto no-scrollbar pb-8">
      <TopBar title="Στόχος" onBack={onBack} right="Πάτησε για επεξεργασία" />
      <div className="px-5">
        <Card className="!p-0 overflow-hidden">
          <div className="h-28 bg-gradient-to-br from-violet-600/30 to-emerald-500/10 flex items-center justify-center">
            <Plane size={30} className="text-white/80" />
          </div>
          <div className="p-4">
            <EditableText value={goalName} onChange={setGoalName} className="text-white font-semibold" />
            <div className="text-zinc-500 text-[11px] mt-0.5 font-mono">
              €{goalSaved.toLocaleString()} από <EditableAmount value={goalTarget} onChange={setGoalTarget} className="text-zinc-400 text-[11px]" />
            </div>
            <div className="h-1.5 rounded-full bg-white/[0.06] mt-3 overflow-hidden">
              <div className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400" style={{ width: `${goalProgress}%` }} />
            </div>
            <div className="text-emerald-400 text-xs font-bold mt-1 font-mono">{goalProgress}%</div>
          </div>
        </Card>

        <div className="grid grid-cols-2 gap-2 mt-3">
          <Card className="!p-3">
            <div className="text-zinc-500 text-[10px]">Προθεσμία</div>
            <div className="text-white text-xs font-semibold mt-0.5 font-mono">20 Οκτ 2026</div>
          </Card>
          <Card className="!p-3">
            <div className="text-zinc-500 text-[10px]">Υπολείπονται</div>
            <div className="text-white text-xs font-semibold mt-0.5 font-mono">€{remaining.toLocaleString()}</div>
          </Card>
        </div>

        <Card className="mt-3">
          <div className="text-white text-sm font-semibold mb-2">Πρόταση AI</div>
          <p className="text-zinc-400 text-xs leading-relaxed">
            Αν συνεχίσεις έτσι, θα πετύχεις τον στόχο σου 23 μέρες νωρίτερα!
          </p>
        </Card>

        <GradientButton className="mt-4">Πρόσθεσε χρήματα</GradientButton>
      </div>
    </div>
  );
}

function NewsScreen({ onBack, pulse, loading, error, reload }) {
  return (
    <div className="h-full overflow-y-auto no-scrollbar pb-8">
      <TopBar
        title="Market Pulse"
        onBack={onBack}
        subtitle="Ζωντανή ανάλυση από το διαδίκτυο"
        right={
          <button onClick={reload} className="p-1.5 rounded-lg hover:bg-white/5">
            <RefreshCw size={15} className={loading ? "animate-spin text-emerald-400" : "text-zinc-400"} />
          </button>
        }
      />
      <div className="px-5">
        <div className="flex items-center gap-1.5 text-[10px] text-emerald-400 font-mono mb-3">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> LIVE · ενημερώνεται από αναζήτηση στο διαδίκτυο
        </div>

        {loading && (
          <Card className="animate-pulse">
            <div className="h-3 w-3/4 bg-white/10 rounded mb-2" />
            <div className="h-3 w-1/2 bg-white/10 rounded" />
          </Card>
        )}

        {error && !loading && (
          <Card className="border-rose-400/30 bg-rose-400/[0.05]">
            <div className="flex items-center gap-2 text-rose-300 text-sm font-semibold">
              <AlertTriangle size={15} /> Δεν κατάφερα να αντλήσω νέα
            </div>
            <div className="text-zinc-500 text-[11px] mt-1">{error}</div>
            <GhostButton className="mt-3 !text-xs !py-2" onClick={reload}>Δοκίμασε ξανά</GhostButton>
          </Card>
        )}

        {pulse && !loading && (
          <>
            <Card className="border-emerald-400/20 bg-emerald-400/[0.03]">
              <div className="text-emerald-400 text-[10px] uppercase tracking-[0.12em] font-mono font-semibold mb-1.5">Σημερινό Κλίμα Αγοράς</div>
              <p className="text-zinc-300 text-[13px] leading-relaxed">{pulse.summary}</p>
            </Card>

            <Label className="mt-4 mb-2">Σημαντικότερα Νέα</Label>
            <div className="space-y-2">
              {(pulse.news || []).map((item, i) => (
                <Card key={i}>
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <div className="text-white text-[13px] font-semibold leading-snug flex-1">{item.headline}</div>
                    <SentimentBadge sentiment={item.sentiment} />
                  </div>
                  <p className="text-zinc-400 text-xs leading-relaxed">{item.analysis}</p>
                  {item.source && <div className="text-zinc-600 text-[10px] mt-2 font-mono">Πηγή: {item.source}</div>}
                </Card>
              ))}
            </div>
          </>
        )}

        <div className="text-zinc-600 text-[10px] text-center mt-5 leading-relaxed">
          Η ανάλυση δημιουργείται από AI με βάση αποτελέσματα αναζήτησης στο διαδίκτυο και μπορεί να περιέχει ανακρίβειες.
          Δεν αποτελεί επενδυτική συμβουλή.
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/*  APP SHELL                                                              */
/* ---------------------------------------------------------------------- */

export default function SeebanApp() {
  const [screen, setScreen] = useState("landing");
  const [returnTab, setReturnTab] = useState("home");
  const [autoSave, setAutoSave] = useState(true);
  const [bannerMsg, setBannerMsg] = useState(null);
  const [activeCrisis, setActiveCrisis] = useState(null);

  const [income, setIncome] = useState(2150);
  const expenses = 1230;
  const [goalName, setGoalName] = useState("Ταξίδι Ιαπωνία 🇯🇵");
  const [goalTarget, setGoalTarget] = useState(2500);
  const goalSaved = 920;
  const goalProgress = Math.min(100, Math.round((goalSaved / Math.max(1, goalTarget)) * 100));

  const { pulse, loading: pulseLoading, error: pulseError, reload: reloadPulse } = useMarketPulse();

  const showBanner = (msg) => {
    setBannerMsg(msg);
    setTimeout(() => setBannerMsg(null), 2200);
  };

  const bannerEl = bannerMsg && (
    <div className="mb-3 px-3 py-2 rounded-lg bg-emerald-400/10 border border-emerald-400/30 text-emerald-200 text-[11px] font-medium flex items-center gap-2">
      <Check size={13} /> {bannerMsg}
    </div>
  );

  const isMainTab = ["home", "coach", "investlab", "crisis"].includes(screen);

  const openSub = (target) => {
    if (isMainTab) setReturnTab(screen);
    setScreen(target);
  };

  const openScenario = (id) => {
    setActiveCrisis(crisisScenarios.find((c) => c.id === id));
    setScreen("crisis-detail");
  };

  return (
    <div className="min-h-screen w-full bg-black flex items-center justify-center p-6 font-body relative overflow-hidden">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap');
        .font-display { font-family: 'Space Grotesk', sans-serif; }
        .font-body { font-family: 'Inter', sans-serif; }
        .font-mono { font-family: 'JetBrains Mono', monospace; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        .line-clamp-3 { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
        @keyframes ticker { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
        @keyframes scan { 0%, 100% { opacity: 0; transform: translateY(0); } 50% { opacity: 1; transform: translateY(60px); } }
        .tabular-nums { font-variant-numeric: tabular-nums; }
      `}</style>

      <div
        className="fixed inset-0 pointer-events-none -z-10 opacity-[0.05]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(16,185,129,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(16,185,129,0.6) 1px, transparent 1px)",
          backgroundSize: "36px 36px",
        }}
      />
      <div className="fixed top-[-15%] left-[-10%] w-[560px] h-[560px] rounded-full bg-emerald-600/[0.12] blur-[150px] pointer-events-none -z-10" />
      <div className="fixed bottom-[-15%] right-[-10%] w-[560px] h-[560px] rounded-full bg-cyan-600/[0.12] blur-[150px] pointer-events-none -z-10" />

      <div className="relative w-[380px] h-[780px] rounded-[2rem] border-[6px] border-[#0d0d0d] bg-black overflow-hidden shadow-[0_0_0_1px_rgba(16,185,129,0.15),0_30px_90px_-20px_rgba(0,0,0,0.9)]">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-[#0d0d0d] rounded-b-2xl z-20" />

        <div className="relative w-full h-full flex flex-col">
          <StatusBar />
          {isMainTab && <TickerTape />}

          <div className="flex-1 min-h-0">
            {screen === "landing" && <LandingScreen onStart={() => setScreen("home")} />}

            {screen === "home" && (
              <HomeScreen
                goToGoal={() => openSub("goal")}
                goToNews={() => openSub("news")}
                goToCoach={() => setScreen("coach")}
                goToCrisis={() => setScreen("crisis")}
                banner={bannerEl}
                income={income}
                setIncome={setIncome}
                expenses={expenses}
                goalName={goalName}
                setGoalName={setGoalName}
                goalTarget={goalTarget}
                setGoalTarget={setGoalTarget}
                goalSaved={goalSaved}
                goalProgress={goalProgress}
                autoSave={autoSave}
                setAutoSave={setAutoSave}
                onBell={() => showBanner("Δεν υπάρχουν νέες ειδοποιήσεις")}
              />
            )}

            {screen === "coach" && (
              <CoachScreen
                pulse={pulse}
                pulseLoading={pulseLoading}
                income={income}
                setIncome={setIncome}
                expenses={expenses}
                goalName={goalName}
                goalTarget={goalTarget}
                goalSaved={goalSaved}
                holdingsData={holdings}
                goToCrisis={() => setScreen("crisis")}
              />
            )}

            {screen === "investlab" && (
              <InvestLabScreen
                banner={bannerEl}
                showBanner={showBanner}
                pulse={pulse}
                pulseLoading={pulseLoading}
                goToNews={() => openSub("news")}
                goToCrisis={() => setScreen("crisis")}
              />
            )}

            {screen === "crisis" && <CrisisHubScreen onOpenScenario={openScenario} />}
            {screen === "crisis-detail" && activeCrisis && (
              <CrisisDetailScreen scenario={activeCrisis} onBack={() => setScreen("crisis")} />
            )}

            {screen === "goal" && (
              <GoalScreen
                onBack={() => setScreen(returnTab)}
                goalName={goalName}
                setGoalName={setGoalName}
                goalTarget={goalTarget}
                setGoalTarget={setGoalTarget}
                goalSaved={goalSaved}
                goalProgress={goalProgress}
              />
            )}
            {screen === "news" && (
              <NewsScreen
                onBack={() => setScreen(returnTab)}
                pulse={pulse}
                loading={pulseLoading}
                error={pulseError}
                reload={reloadPulse}
              />
            )}
          </div>

          {isMainTab && <BottomNav active={screen} onSelect={setScreen} />}
        </div>
      </div>
    </div>
  );
}
