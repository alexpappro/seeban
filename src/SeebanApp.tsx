import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Home, Bot, TrendingUp, AlertTriangle, ChevronLeft, HelpCircle,
  ArrowUpRight, ArrowDownRight, Plane, Check, RefreshCw, Globe,
  Minus, Bell, Wifi, ShieldAlert, Landmark, Skull, MoreHorizontal,
  Settings, Award, Star, Zap, BookOpen, ChevronRight, Search,
  Wallet, TrendingDown, RotateCcw, Clock,
} from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, XAxis, Tooltip,
} from "recharts";

/* ---------------------------------------------------------------------- */
/*  TYPES                                                                  */
/* ---------------------------------------------------------------------- */
interface MarketNewsItem {
  headline: string;
  analysis: string;
  sentiment: "up" | "down" | "neutral";
  source?: string;
}
interface MarketPulse { summary: string; news: MarketNewsItem[]; }
interface Holding { name: string; ticker: string; value: number; chg: number; color: string; icon: string; crypto: boolean; }
interface CrisisStock { ticker: string; name: string; icon: string; color: string; }
interface CrisisEvent { month: string; headline: string; returns: Record<string, number>; }
type CrisisCategory = "financial" | "pandemic" | "sovereign" | "tech" | "commodity" | "geopolitical";
interface CrisisScenario {
  id: string; year: string; title: string; tagColor: "rose" | "cyan" | "amber" | "violet" | "emerald" | "sky";
  icon: React.ElementType; duration: string; rating: string; intro: string; lessons: string[];
  category: CrisisCategory; stocks: CrisisStock[]; timeline: CrisisEvent[];
}

/* ---------------------------------------------------------------------- */
/*  LIVE MARKET DATA                                                       */
/* ---------------------------------------------------------------------- */
function extractJson(text: string): MarketPulse {
  const start = text.indexOf("{"), end = text.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("Δεν βρέθηκε JSON.");
  return JSON.parse(text.slice(start, end + 1));
}
async function fetchMarketPulse(): Promise<MarketPulse> {
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: "claude-sonnet-4-6", max_tokens: 1200, system: "Οικονομικός αναλυτής fintech. Αναζήτησε σημερινά νέα. Απάντησε ΜΟΝΟ με JSON: {\"summary\": string, \"news\": [{\"headline\": string, \"analysis\": string, \"sentiment\": \"up\"|\"down\"|\"neutral\", \"source\": string}]}. 4-5 items.", messages: [{ role: "user", content: "Σημερινή οικονομική κατάσταση." }], tools: [{ type: "web_search_20250305", name: "web_search" }] }),
  });
  if (!r.ok) throw new Error("Σφάλμα υπηρεσίας.");
  const data = await r.json();
  return extractJson((data.content || []).filter((b: {type:string}) => b.type === "text").map((b: {text:string}) => b.text).join("\n"));
}
function useMarketPulse() {
  const [pulse, setPulse] = useState<MarketPulse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(() => { setLoading(true); setError(null); fetchMarketPulse().then(setPulse).catch((e: Error) => setError(e.message)).finally(() => setLoading(false)); }, []);
  useEffect(() => { load(); }, [load]);
  return { pulse, loading, error, reload: load };
}

/* ---------------------------------------------------------------------- */
/*  MOCK DATA                                                              */
/* ---------------------------------------------------------------------- */
const balanceHistory = [
  { m: "Ιαν", v: 3820, e: 1180, s: 320 }, { m: "Φεβ", v: 3910, e: 1340, s: 320 },
  { m: "Μαρ", v: 3760, e: 1010, s: 320 }, { m: "Απρ", v: 4050, e: 1275, s: 320 },
  { m: "Μάι", v: 4180, e: 1155, s: 320 }, { m: "Ιουν", v: 4350, e: 1230, s: 320 },
];
const holdings: Holding[] = [
  { name: "Apple", ticker: "AAPL", value: 2450, chg: 5.6, color: "#9CA3AF", icon: "🍎", crypto: false },
  { name: "S&P 500 ETF", ticker: "VOO", value: 2180, chg: 3.2, color: "#60A5FA", icon: "📈", crypto: false },
  { name: "Tesla", ticker: "TSLA", value: 1520, chg: 12.1, color: "#F87171", icon: "⚡", crypto: false },
  { name: "Bitcoin", ticker: "BTC", value: 1850, chg: -1.9, color: "#F59E0B", icon: "₿", crypto: true },
  { name: "Cash", ticker: "", value: 2000, chg: 0, color: "#34D399", icon: "💶", crypto: false },
];
const crisisScenarios: CrisisScenario[] = [
  {
    id: "2008", year: "2008", title: "Παγκόσμια Οικονομική Κρίση", tagColor: "rose", icon: Skull, duration: "18 λεπτά", rating: "12,543",
    category: "financial",
    intro: "Η κατάρρευση της Lehman Brothers πυροδότησε την χειρότερη χρηματοπιστωτική κρίση από το 1929.",
    lessons: ["Αιτίες της κρίσης στεγαστικών δανείων", "Πώς κατέρρευσαν οι τράπεζες", "Επιπτώσεις σε μετοχές & ομόλογα", "Πώς να προστατεύσεις το χαρτοφυλάκιό σου"],
    stocks: [
      { ticker: "LEH", name: "Lehman Bros", icon: "🏦", color: "#fb7185" },
      { ticker: "AIG", name: "AIG", icon: "🛡️", color: "#60a5fa" },
      { ticker: "GS", name: "Goldman Sachs", icon: "💼", color: "#fbbf24" },
      { ticker: "XOM", name: "Exxon", icon: "🛢️", color: "#34d399" },
      { ticker: "SPY", name: "S&P 500 ETF", icon: "📈", color: "#a78bfa" },
    ],
    timeline: [
      { month: "Σεπ 08", headline: "Lehman Brothers κηρύσσει πτώχευση — σοκ στις αγορές", returns: { LEH: -100, AIG: -60.8, GS: -12.3, XOM: -9.1, SPY: -8.5 } },
      { month: "Οκτ 08", headline: "Πανικός, S&P -17% — AIG διασώζεται με $150 δις", returns: { LEH: 0, AIG: -45.2, GS: -28.9, XOM: -19.7, SPY: -16.9 } },
      { month: "Νοέ 08", headline: "Citi Group κινδυνεύει — φόβοι systemic collapse", returns: { LEH: 0, AIG: -33.1, GS: -7.2, XOM: -14.4, SPY: -7.5 } },
      { month: "Δεκ 08", headline: "Fed κόβει rates στο 0% — πρώτα σημάδια σταθεροποίησης", returns: { LEH: 0, AIG: -22.6, GS: 8.9, XOM: 2.1, SPY: 0.8 } },
      { month: "Ιαν 09", headline: "Χειρότερος Ιανουάριος — φόβος ύφεσης", returns: { LEH: 0, AIG: -41.0, GS: -18.4, XOM: -8.2, SPY: -8.6 } },
      { month: "Μαρ 09", headline: "Το bottom — S&P αγγίζει 666, έναρξη ανάκαμψης", returns: { LEH: 0, AIG: -29.4, GS: 15.2, XOM: 7.1, SPY: 8.5 } },
      { month: "Μάιος 09", headline: "Η αγορά επιβεβαιώνει την ανάκαμψη", returns: { LEH: 0, AIG: 12.4, GS: 9.8, XOM: 6.3, SPY: 5.6 } },
    ],
  },
  {
    id: "covid", year: "2020", title: "COVID-19 Crash", tagColor: "cyan", icon: ShieldAlert, duration: "12 λεπτά", rating: "9,204",
    category: "pandemic",
    intro: "Ο S&P 500 έχασε το 34% της αξίας του σε μόλις 33 ημέρες.",
    lessons: ["Πώς η αβεβαιότητα κινεί τις αγορές", "Γιατί η ανάκαμψη ήταν εξίσου γρήγορη", "Ο ρόλος των κεντρικών τραπεζών", "Διαφοροποίηση σε περιόδους σοκ"],
    stocks: [
      { ticker: "AAPL", name: "Apple", icon: "🍎", color: "#9ca3af" },
      { ticker: "TSLA", name: "Tesla", icon: "⚡", color: "#f87171" },
      { ticker: "ZM", name: "Zoom", icon: "📹", color: "#60a5fa" },
      { ticker: "BA", name: "Boeing", icon: "✈️", color: "#fbbf24" },
      { ticker: "SPY", name: "S&P 500 ETF", icon: "📈", color: "#a78bfa" },
    ],
    timeline: [
      { month: "Φεβ 20", headline: "Πρώτα κρούσματα εκτός Κίνας — αγορές σε συναγερμό", returns: { AAPL: -9.4, TSLA: -6.1, ZM: 14.2, BA: -13.2, SPY: -8.4 } },
      { month: "Μαρ 20", headline: "Πανικός, S&P -34% σε 33 ημέρες, circuit breakers", returns: { AAPL: -12.5, TSLA: -22.1, ZM: 28.5, BA: -40.1, SPY: -12.5 } },
      { month: "Απρ 20", headline: "Fed: 0% rates + QE — αγορές αναπηδούν", returns: { AAPL: 15.3, TSLA: 38.2, ZM: 22.1, BA: 14.8, SPY: 12.7 } },
      { month: "Μάιος 20", headline: "Άνοιγμα οικονομιών, αισιοδοξία επιστρέφει", returns: { AAPL: 7.2, TSLA: 21.4, ZM: 8.6, BA: -7.3, SPY: 4.5 } },
      { month: "Ιουν 20", headline: "V-shaped recovery — Nasdaq σε νέα υψηλά", returns: { AAPL: 12.8, TSLA: 29.1, ZM: -3.4, BA: 1.2, SPY: 1.8 } },
      { month: "Αύγ 20", headline: "Tech rally — AAPL & TSLA εκτοξεύονται", returns: { AAPL: 21.5, TSLA: 74.1, ZM: -8.2, BA: -6.5, SPY: 7.0 } },
    ],
  },
  {
    id: "greek", year: "2010", title: "Ελληνική Κρίση Χρέους", tagColor: "amber", icon: Landmark, duration: "20 λεπτά", rating: "10,871",
    category: "sovereign",
    intro: "Η Ελλάδα βρέθηκε στο επίκεντρο της κρίσης χρέους της Ευρωζώνης.",
    lessons: ["Πώς συσσωρεύεται δημόσιο χρέος", "Τι σημαίνουν τα μνημόνια", "Επιπτώσεις σε καταθέσεις & τράπεζες", "Μαθήματα για προσωπική οικονομία σε κρίση"],
    stocks: [
      { ticker: "ALPHA", name: "Alpha Bank", icon: "🏦", color: "#f87171" },
      { ticker: "PIRAI", name: "Piraeus", icon: "🏛️", color: "#fbbf24" },
      { ticker: "OPAP", name: "OPAP", icon: "🎰", color: "#a78bfa" },
      { ticker: "EEE", name: "ΔΕΗ", icon: "⚡", color: "#fbbf24" },
      { ticker: "DAX", name: "DAX ETF", icon: "🇩🇪", color: "#34d399" },
    ],
    timeline: [
      { month: "Μάιος 10", headline: "Moody's υποβαθμίζει ελληνικό χρέος — junk status", returns: { ALPHA: -18.2, PIRAI: -22.4, OPAP: -8.1, EEE: -6.5, DAX: -4.2 } },
      { month: "Ιουν 10", headline: "Διασώτηση €110 δις από ΕΕ & ΔΝΤ — πρώτο μνημόνιο", returns: { ALPHA: -28.5, PIRAI: -32.1, OPAP: -12.4, EEE: -10.2, DAX: -2.1 } },
      { month: "Σεπ 10", headline: "Τραπεζικές μετοχές σε ελεύθερη πτώση", returns: { ALPHA: -15.4, PIRAI: -19.8, OPAP: -4.8, EEE: -7.5, DAX: 1.2 } },
      { month: "Νοέ 10", headline: "Ιρλανδία ζητά διάσωση — μετάδοση σε Ευρωζώνη", returns: { ALPHA: -12.1, PIRAI: -14.5, OPAP: -5.5, EEE: -3.2, DAX: -5.4 } },
      { month: "Ιούλ 11", headline: "Δεύτερο μνημόνιο, PSI + κούρεμα 50%", returns: { ALPHA: -32.4, PIRAI: -38.2, OPAP: -8.2, EEE: -12.1, DAX: -7.5 } },
      { month: "Μαρ 12", headline: "Ολοκλήρωση PSI — πρώτη ανάσα για τις αγορές", returns: { ALPHA: 8.5, PIRAI: 4.5, OPAP: 12.4, EEE: 4.5, DAX: 3.8 } },
    ],
  },
  {
    id: "dotcom", year: "2000", title: "Dot-com Bust", tagColor: "violet", icon: TrendingDown, duration: "16 λεπτά", rating: "8,127",
    category: "tech",
    intro: "Η φούσκα των εταιρειών διαδικτύου έσκασε τον Μάρτιο του 2000, διαγράφοντας $5 τρις αξίας.",
    lessons: ["Πώς δημιουργούνται φούστες", "Valuation metrics που προστατεύουν", "Γιατί οι εταιρείες κερδών με επιβιώνουν", "Timing vs time in the market"],
    stocks: [
      { ticker: "MSFT", name: "Microsoft", icon: "🪟", color: "#60a5fa" },
      { ticker: "CSCO", name: "Cisco", icon: "🌐", color: "#34d399" },
      { ticker: "AMZN", name: "Amazon", icon: "📦", color: "#fbbf24" },
      { ticker: "PETS", name: "Pets.com", icon: "🐾", color: "#fb7185" },
      { ticker: "SPY", name: "S&P 500 ETF", icon: "📈", color: "#a78bfa" },
    ],
    timeline: [
      { month: "Μαρ 00", headline: "Nasdaq κορυφή 5048 — φούσκα διαδικτύου στο ζενίθ", returns: { MSFT: -14.2, CSCO: -8.1, AMZN: -12.4, PETS: 18.5, SPY: -4.2 } },
      { month: "Απρ 00", headline: "Πώληση tech — αρχίζει η κατάρρευση", returns: { MSFT: -22.4, CSCO: -18.5, AMZN: -24.1, PETS: -32.4, SPY: -7.5 } },
      { month: "Ιούλ 00", headline: "Pets.com κλείνει — dead cat bounce", returns: { MSFT: -8.5, CSCO: -12.4, AMZN: -15.2, PETS: -100, SPY: -1.6 } },
      { month: "Δεκ 00", headline: "Nasdaq -50% από την κορυφή", returns: { MSFT: -18.2, CSCO: -24.5, AMZN: -22.1, PETS: 0, SPY: -3.4 } },
      { month: "Μαρ 01", headline: "Φόβοι ύφεσης — Fed κόβει rates", returns: { MSFT: 4.2, CSCO: -8.5, AMZN: 12.4, PETS: 0, SPY: -6.2 } },
      { month: "Σεπ 01", headline: "9/11 — διπλό σοκ στις αγορές", returns: { MSFT: -10.5, CSCO: -18.2, AMZN: -22.4, PETS: 0, SPY: -8.4 } },
      { month: "Οκτ 02", headline: "Nasdaq bottom — -78% από την κορυφή", returns: { MSFT: 8.4, CSCO: -4.2, AMZN: 18.5, PETS: 0, SPY: 8.5 } },
    ],
  },
  {
    id: "oil2014", year: "2014", title: "Oil Price Collapse", tagColor: "amber", icon: TrendingDown, duration: "14 λεπτά", rating: "7,521",
    category: "commodity",
    intro: "Το αργό πετρέλαιο έπεσε από $115 σε $30 σε 18 μήνες — πλήττοντας ενεργειακές μετοχές.",
    lessons: ["Πώς η προσφορά-ζήτηση κινεί εμπορεύματα", "Γεωπολιτική και πετρέλαιο", "Κατάρρευση energy sector", "Hedging σε commodity risk"],
    stocks: [
      { ticker: "XOM", name: "Exxon", icon: "🛢️", color: "#34d399" },
      { ticker: "CVX", name: "Chevron", icon: "⛽", color: "#fbbf24" },
      { ticker: "BP", name: "BP", icon: "🛢️", color: "#34d399" },
      { ticker: "TSLA", name: "Tesla", icon: "⚡", color: "#f87171" },
      { ticker: "SPY", name: "S&P 500 ETF", icon: "📈", color: "#a78bfa" },
    ],
    timeline: [
      { month: "Ιούν 14", headline: "Brent στα $115 — κορυφή πετρελαίου", returns: { XOM: 2.1, CVX: 1.8, BP: 3.2, TSLA: 4.5, SPY: 2.4 } },
      { month: "Νοέ 14", headline: "OPEC αρνείται να κόψει παραγωγή — oil σε ελεύθερη πτώση", returns: { XOM: -8.4, CVX: -7.2, BP: -12.5, TSLA: 8.4, SPY: 2.1 } },
      { month: "Δεκ 14", headline: "Oil $60 — ενεργειακές μετοχές σε πανικό", returns: { XOM: -12.4, CVX: -14.5, BP: -18.2, TSLA: 12.5, SPY: -0.3 } },
      { month: "Μαρ 15", headline: "Oil $50 — φόβοι για energy defaults", returns: { XOM: -8.5, CVX: -6.4, BP: -10.1, TSLA: 4.8, SPY: -1.8 } },
      { month: "Αύγ 15", headline: "Oil $40 — China slowdown φόβοι", returns: { XOM: -15.2, CVX: -12.8, BP: -16.4, TSLA: 8.2, SPY: -6.2 } },
      { month: "Ιαν 16", headline: "Oil $30 — bottom της αγοράς", returns: { XOM: -7.4, CVX: -8.2, BP: -11.5, TSLA: 18.4, SPY: -5.0 } },
      { month: "Δεκ 16", headline: "OPEC κόβει παραγωγή — oil ανακάμπτει", returns: { XOM: 14.2, CVX: 16.5, BP: 18.4, TSLA: -4.2, SPY: 1.8 } },
    ],
  },
  {
    id: "brexit", year: "2016", title: "Brexit Shock", tagColor: "sky", icon: Globe, duration: "10 λεπτά", rating: "6,834",
    category: "geopolitical",
    intro: "Το Brexit referendum προκάλεσε άμεσο σοκ — η στερλίνα σε ιστορικό χαμηλό, FTSE 100 σε ελεύθερη πτώση.",
    lessons: ["Πώς τα πολιτικά γεγονότα κινούν τις αγορές", "Νομισματικό ρίσκο", "Flight to safety", "Κατανοώντας safe haven assets"],
    stocks: [
      { ticker: "HSBC", name: "HSBC", icon: "🏦", color: "#f87171" },
      { ticker: "BARC", name: "Barclays", icon: "🏛️", color: "#60a5fa" },
      { ticker: "BATS", name: "British Am. Tobacco", icon: "🚬", color: "#fbbf24" },
      { ticker: "GLD", name: "Gold ETF", icon: "🥇", color: "#fbbf24" },
      { ticker: "SPY", name: "S&P 500 ETF", icon: "📈", color: "#a78bfa" },
    ],
    timeline: [
      { month: "Ιούν 16", headline: "Brexit vote — Leave κερδίζει, σοκ στις αγορές", returns: { HSBC: -8.5, BARC: -17.5, BATS: -3.2, GLD: 4.8, SPY: -3.6 } },
      { month: "Ιούλ 16", headline: "Στερλίνα σε 30χρονο χαμηλό, Bank of England παρεμβαίνει", returns: { HSBC: 2.4, BARC: -4.5, BATS: 8.4, GLD: 2.1, SPY: 3.5 } },
      { month: "Αύγ 16", headline: "BoE κόβει rates στο 0.25% — QE", returns: { HSBC: 4.2, BARC: 2.1, BATS: 5.4, GLD: -2.4, SPY: 0.5 } },
      { month: "Οκτ 16", headline: "Sterling flash crash — Asia session", returns: { HSBC: -3.4, BARC: -5.2, BATS: -1.8, GLD: 1.5, SPY: -2.1 } },
      { month: "Φεβ 17", headline: "May ενεργοποιεί Article 50 — αβεβαιότητα", returns: { HSBC: 5.4, BARC: 8.4, BATS: 4.2, GLD: -1.8, SPY: 3.8 } },
    ],
  },
  {
    id: "asian1997", year: "1997", title: "Ασιατική Κρίση", tagColor: "rose", icon: AlertTriangle, duration: "15 λεπτά", rating: "5,921",
    category: "financial",
    intro: "Η κατάρρευση του baht της Ταϊλάνδης πυροδότησε κρίση που σάρωσε την Ασία — $600 δις εξαφανίστηκαν.",
    lessons: ["Currency pegs και speculators", "Hot money flows", "IMF bailouts", "Contagion effect"],
    stocks: [
      { ticker: "BBL", name: "Bangkok Bank", icon: "🏦", color: "#f87171" },
      { ticker: "JPM", name: "JPMorgan", icon: "💼", color: "#60a5fa" },
      { ticker: "AAPL", name: "Apple", icon: "🍎", color: "#9ca3af" },
      { ticker: "GLD", name: "Gold ETF", icon: "🥇", color: "#fbbf24" },
      { ticker: "SPY", name: "S&P 500 ETF", icon: "📈", color: "#a78bfa" },
    ],
    timeline: [
      { month: "Ιούλ 97", headline: "Thailand devalues baht — αρχίζει η κρίση", returns: { BBL: -32.4, JPM: -2.4, AAPL: 4.2, GLD: -1.2, SPY: 1.8 } },
      { month: "Αύγ 97", headline: "Contagion σε Indonesia, Malaysia, Φιλιππίνες", returns: { BBL: -28.5, JPM: -4.5, AAPL: -3.2, GLD: 2.4, SPY: -5.4 } },
      { month: "Οκτ 97", headline: "Hong Kong under attack — Hang Seng -23% σε 4 μέρες", returns: { BBL: -18.4, JPM: -5.4, AAPL: -8.5, GLD: 3.2, SPY: -7.2 } },
      { month: "Ιαν 98", headline: "IMF bailout $17 δις στην Ταϊλάνδη — σκληρές συνθήκες", returns: { BBL: -22.4, JPM: 2.4, AAPL: 8.4, GLD: -2.1, SPY: 1.0 } },
      { month: "Μάιος 98", headline: "Indonesia: Suharo παραιτείται — ρευματικός πανικός", returns: { BBL: -15.2, JPM: -3.2, AAPL: 4.5, GLD: 4.8, SPY: -1.8 } },
      { month: "Αύγ 98", headline: "Russia defaults — LTCM κρίση", returns: { BBL: -8.4, JPM: -12.5, AAPL: -14.2, GLD: 8.4, SPY: -14.5 } },
      { month: "Μαρ 99", headline: "Ανάκαμψη — tech rally ξεκινά", returns: { BBL: 24.5, JPM: 8.4, AAPL: 18.5, GLD: -2.4, SPY: 4.0 } },
    ],
  },
  {
    id: "inflation2022", year: "2022", title: "Inflation & Rate Hikes", tagColor: "emerald", icon: TrendingUp, duration: "13 λεπτά", rating: "4,712",
    category: "financial",
    intro: "Ο πληθωρισμός στο 9.1% ανάγκασε τη Fed να ανεβάσει rates 5x — tech και crypto σε δωμάτιο βασανιστηρίων.",
    lessons: ["Πώς τα rates επηρεάζουν valuations", "Growth vs Value σε inflation", "Crypto correlation με tech", "Duration risk"],
    stocks: [
      { ticker: "AAPL", name: "Apple", icon: "🍎", color: "#9ca3af" },
      { ticker: "META", name: "Meta", icon: "👥", color: "#60a5fa" },
      { ticker: "BTC", name: "Bitcoin", icon: "₿", color: "#fbbf24" },
      { ticker: "XOM", name: "Exxon", icon: "🛢️", color: "#34d399" },
      { ticker: "SPY", name: "S&P 500 ETF", icon: "📈", color: "#a78bfa" },
    ],
    timeline: [
      { month: "Ιαν 22", headline: "Fed: πρώτο rate hike — tech σε πίεση", returns: { AAPL: -4.2, META: -8.4, BTC: -16.8, XOM: 8.4, SPY: -5.2 } },
      { month: "Μαρ 22", headline: "Πληθωρισμός 8.5% — Fed +50bp", returns: { AAPL: 4.2, META: -12.5, BTC: -10.4, XOM: 12.4, SPY: 3.8 } },
      { month: "Ιούν 22", headline: "CPI 9.1% — κορυφή πληθωρισμού, crypto collapse", returns: { AAPL: -8.4, META: -14.2, BTC: -38.5, XOM: -8.2, SPY: -8.4 } },
      { month: "Σεπ 22", headline: "Fed +75bp — τρίτη συνεχόμενη αύξηση", returns: { AAPL: -12.4, META: -8.5, BTC: -3.2, XOM: 14.5, SPY: -9.2 } },
      { month: "Νοέ 22", headline: "CPI δροσίζει — αγορές αναπηδούν", returns: { AAPL: 14.8, META: 28.4, BTC: 8.4, XOM: 4.2, SPY: 5.4 } },
      { month: "Ιαν 23", headline: "Inflation δροσίζει — tech rally", returns: { AAPL: 8.4, META: 22.5, BTC: 38.4, XOM: -4.2, SPY: 6.2 } },
    ],
  },
  {
    id: "svb2023", year: "2023", title: "SVB & Banking Crisis", tagColor: "rose", icon: Landmark, duration: "11 λεπτά", rating: "3,892",
    category: "financial",
    intro: "Silicon Valley Bank κατέρρευσε σε 36 ώρες — $42 δις withdrawals σε μια μέρα, μεγαλύτερη τραπεζική κατάρρευση από το 2008.",
    lessons: ["Duration mismatch σε τράπεζες", "Deposit flight και social media", "Systemic vs idiosyncratic risk", "Fed backstop (BTFP)"],
    stocks: [
      { ticker: "SIVB", name: "SVB Financial", icon: "🏦", color: "#fb7185" },
      { ticker: "JPM", name: "JPMorgan", icon: "💼", color: "#60a5fa" },
      { ticker: "CS", name: "Credit Suisse", icon: "🏛️", color: "#f87171" },
      { ticker: "AAPL", name: "Apple", icon: "🍎", color: "#9ca3af" },
      { ticker: "SPY", name: "S&P 500 ETF", icon: "📈", color: "#a78bfa" },
    ],
    timeline: [
      { month: "Μαρ 23", headline: "SVB καταρρέει — FDIC αναλαμβάνει, $42B withdrawals", returns: { SIVB: -100, JPM: -4.5, CS: -12.4, AAPL: -3.2, SPY: -1.5 } },
      { month: "Μαρ 23b", headline: "Signature Bank κλείνει — φόβοι systemic", returns: { SIVB: 0, JPM: 2.4, CS: -18.5, AAPL: 4.2, SPY: 1.8 } },
      { month: "Απρ 23", headline: "Fed: BTFP backstop — αγορές ηρεμούν", returns: { SIVB: 0, JPM: 4.2, CS: -8.4, AAPL: 5.4, SPY: 1.5 } },
      { month: "Ιούν 23", headline: "Credit Suisse εξαγοράζεται από UBS — forced merger", returns: { SIVB: 0, JPM: 3.2, CS: -50, AAPL: 4.8, SPY: 4.8 } },
      { month: "Ιούλ 23", headline: "Fed pause — tech rally, AI boom", returns: { SIVB: 0, JPM: 2.1, CS: 0, AAPL: 12.4, SPY: 3.2 } },
    ],
  },
];

const crisisCategories: { id: CrisisCategory | "all"; label: string }[] = [
  { id: "all", label: "Όλες" },
  { id: "financial", label: "Οικονομικές" },
  { id: "tech", label: "Tech" },
  { id: "pandemic", label: "Πανδημίες" },
  { id: "sovereign", label: "Εθνικές" },
  { id: "commodity", label: "Εμπορεύματα" },
  { id: "geopolitical", label: "Γεωπολιτικές" },
];

/* ---------------------------------------------------------------------- */
/*  UI PRIMITIVES                                                          */
/* ---------------------------------------------------------------------- */

function GlassCard({ children, className = "", onClick, glow }: { children: React.ReactNode; className?: string; onClick?: () => void; glow?: "violet" | "cyan" | "rose" | "amber" }) {
  const glowMap = { violet: "hover:shadow-[0_0_20px_-5px_rgba(124,58,237,0.35)] hover:border-violet-500/30", cyan: "hover:shadow-[0_0_20px_-5px_rgba(6,182,212,0.3)] hover:border-cyan-500/30", rose: "hover:shadow-[0_0_20px_-5px_rgba(244,63,94,0.3)] hover:border-rose-500/30", amber: "hover:shadow-[0_0_20px_-5px_rgba(245,158,11,0.3)] hover:border-amber-500/30" };
  return (
    <div onClick={onClick} className={`rounded-2xl bg-white/[0.03] backdrop-blur-sm border border-white/[0.07] p-4 transition-all duration-300 ${glow ? glowMap[glow] : ""} ${onClick ? "cursor-pointer" : ""} ${className}`}>
      {children}
    </div>
  );
}

function NeonCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`relative rounded-2xl overflow-hidden ${className}`}>
      {/* Gradient border */}
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-violet-500/40 via-transparent to-cyan-500/20 p-[1px]">
        <div className="w-full h-full rounded-2xl bg-[#0b0d1f]" />
      </div>
      {/* Content */}
      <div className="relative p-4 rounded-2xl bg-gradient-to-br from-violet-950/40 via-[#0b0d1f] to-cyan-950/20">
        {/* Top shimmer line */}
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-400/60 to-transparent" />
        {/* Glow bleed top */}
        <div className="absolute -top-8 left-1/2 -translate-x-1/2 w-40 h-16 rounded-full bg-violet-600/15 blur-2xl pointer-events-none" />
        <div className="relative z-10">{children}</div>
      </div>
    </div>
  );
}

function TickerBadge({ label, color, size = 36, className = "" }: { label: string; color: string; size?: number; className?: string }) {
  const text = label ? label.slice(0, 2).toUpperCase() : "€";
  const fontSize = Math.round(size * 0.34);
  return (
    <div
      className={`rounded-full flex items-center justify-center font-mono font-bold text-white shrink-0 ${className}`}
      style={{
        width: size, height: size, fontSize,
        backgroundColor: `${color}1f`,
        border: `1px solid ${color}55`,
        color: color,
        letterSpacing: "0.02em",
        boxShadow: `inset 0 0 12px ${color}10`,
      }}
    >
      {text}
    </div>
  );
}

function StarRating({ rating = 4, count, className = "" }: { rating?: number; count?: string; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 text-amber-300 ${className}`}>
      <span className="flex items-center gap-0.5">
        {[0, 1, 2, 3, 4].map((i) => (
          <Star
            key={i}
            size={10}
            strokeWidth={2}
            className={i < rating ? "fill-amber-400 text-amber-400" : "fill-transparent text-amber-400/30"}
          />
        ))}
      </span>
      {count && <span className="font-mono text-[10px] text-slate-500 ml-0.5">{count}</span>}
    </span>
  );
}

function Label({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`text-[10px] uppercase tracking-[0.16em] font-mono font-semibold text-slate-500 ${className}`}>{children}</div>;
}

function PrimaryBtn({ children, onClick, className = "", size = "md" }: { children: React.ReactNode; onClick?: () => void; className?: string; size?: "sm" | "md" }) {
  return (
    <button onClick={onClick} className={`w-full rounded-xl font-bold text-white bg-gradient-to-r from-violet-600 via-violet-500 to-purple-500 shadow-[0_0_28px_-4px_rgba(124,58,237,0.55),inset_0_1px_0_rgba(255,255,255,0.1)] hover:shadow-[0_0_36px_-4px_rgba(124,58,237,0.7)] hover:brightness-110 active:scale-[0.98] transition-all duration-200 ${size === "sm" ? "py-2.5 text-xs" : "py-3.5 text-[13px]"} ${className}`}>
      {children}
    </button>
  );
}

function GhostBtn({ children, onClick, className = "", size = "md" }: { children: React.ReactNode; onClick?: () => void; className?: string; size?: "sm" | "md" }) {
  return (
    <button onClick={onClick} className={`w-full rounded-xl font-semibold text-slate-300 bg-white/[0.04] border border-white/[0.08] hover:bg-white/[0.07] hover:border-white/[0.14] active:scale-[0.98] transition-all duration-200 ${size === "sm" ? "py-2.5 text-xs" : "py-3.5 text-[13px]"} ${className}`}>
      {children}
    </button>
  );
}

function HomeBackBtn({ onHome }: { onHome: () => void }) {
  return (
    <button
      onClick={onHome}
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-violet-500/10 border border-violet-500/20 text-violet-400 text-[11px] font-semibold hover:bg-violet-500/20 transition-all active:scale-95"
      title="Αρχική"
    >
      <Home size={13} />
      <span>Αρχική</span>
    </button>
  );
}

function TopBar({ title, onBack, onHome, right, subtitle }: { title: string; onBack?: () => void; onHome: () => void; right?: React.ReactNode; subtitle?: string }) {
  return (
    <div className="flex items-center justify-between px-4 pt-5 pb-3 shrink-0">
      <div className="flex items-center gap-2">
        {onBack && (
          <button
            onClick={onBack}
            className="w-9 h-9 rounded-xl bg-white/[0.05] border border-white/[0.08] flex items-center justify-center text-slate-300 hover:bg-white/[0.10] hover:text-white active:scale-95 transition-all shrink-0"
            title="Πίσω"
          >
            <ChevronLeft size={18} />
          </button>
        )}
        <div>
          <div className="text-[14px] font-bold text-white tracking-tight leading-tight">{title}</div>
          {subtitle && <div className="text-[9px] text-slate-500 font-mono uppercase tracking-wider mt-0.5">{subtitle}</div>}
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <HomeBackBtn onHome={onHome} />
        {right && <div className="text-slate-500">{right}</div>}
      </div>
    </div>
  );
}

function Pct({ value }: { value: number }) {
  const up = value > 0, down = value < 0;
  return (
    <span className={`inline-flex items-center gap-0.5 text-[11px] font-semibold font-mono ${up ? "text-emerald-400" : down ? "text-rose-400" : "text-slate-500"}`}>
      {up ? <ArrowUpRight size={12} /> : down ? <ArrowDownRight size={12} /> : <Minus size={12} />}
      {up ? "+" : ""}{value.toFixed(1)}%
    </span>
  );
}

function SentimentBadge({ sentiment }: { sentiment: string }) {
  const m: Record<string, { label: string; cls: string; Icon: React.ElementType }> = {
    up: { label: "Θετικό", cls: "bg-emerald-400/10 text-emerald-300 border-emerald-400/25", Icon: ArrowUpRight },
    down: { label: "Αρνητικό", cls: "bg-rose-400/10 text-rose-300 border-rose-400/25", Icon: ArrowDownRight },
    neutral: { label: "Ουδέτερο", cls: "bg-slate-400/10 text-slate-300 border-slate-400/25", Icon: Minus },
  };
  const s = m[sentiment] || m.neutral;
  return <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${s.cls}`}><s.Icon size={10} /> {s.label}</span>;
}

function AreaSparkline({ data, color = "#A78BFA" }: { data: { m: string; v: number }[]; color?: string }) {
  const fillId = `fill_${color.replace("#", "")}`;
  return (
    <div className="h-16 -mx-1">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 4, right: 4, left: 4, bottom: 0 }}>
          <defs>
            <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.35} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area type="monotone" dataKey="v" stroke={color} strokeWidth={2} fill={`url(#${fillId})`} dot={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

function StatusBar() {
  return (
    <div className="h-8 px-6 flex items-center justify-between shrink-0" style={{ background: "rgba(7,8,22,0.95)" }}>
      <span className="font-mono text-[11px] font-semibold text-slate-300">09:41</span>
      <div className="flex items-center gap-1.5">
        <div className="flex items-end gap-[2px] h-2.5">{[3, 5, 7, 9].map((h, i) => <div key={i} className="w-[3px] bg-slate-300 rounded-sm" style={{ height: `${h}px` }} />)}</div>
        <Wifi size={11} strokeWidth={2.5} className="text-slate-300" />
        <div className="w-5 h-2.5 rounded-[2px] border border-slate-300/70 relative ml-0.5">
          <div className="absolute inset-[1.5px] right-[3px] bg-slate-300 rounded-[1px]" />
          <div className="absolute -right-[3px] top-[3px] w-[2px] h-[4px] bg-slate-300/70 rounded-r-sm" />
        </div>
      </div>
    </div>
  );
}

function TickerTape() {
  const items = [...holdings.filter(h => h.ticker), { ticker: "EUR/USD", chg: 0.12, name: "", value: 0, color: "", icon: "", crypto: false }, { ticker: "XAU/USD", chg: 0.63, name: "", value: 0, color: "", icon: "", crypto: false }];
  const loop = [...items, ...items];
  return (
    <div className="h-7 overflow-hidden border-b border-violet-500/[0.08] flex items-center shrink-0" style={{ background: "rgba(7,8,22,0.9)" }}>
      <div className="flex items-center gap-2 pl-3 pr-3 border-r border-violet-500/[0.15] shrink-0">
        <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse shadow-[0_0_6px_rgba(167,139,250,0.8)]" />
        <span className="text-[9px] font-mono font-bold tracking-[0.2em] text-violet-400">LIVE</span>
      </div>
      <div className="flex items-center gap-6 px-4 whitespace-nowrap animate-[ticker_28s_linear_infinite]">
        {loop.map((it, i) => (
          <span key={i} className="flex items-center gap-1.5 font-mono text-[10px]">
            <span className="text-slate-500 font-semibold">{it.ticker}</span>
            <span className={it.chg > 0 ? "text-emerald-400" : it.chg < 0 ? "text-rose-400" : "text-slate-500"}>
              {it.chg > 0 ? "▲" : it.chg < 0 ? "▼" : "—"} {it.chg > 0 ? "+" : ""}{it.chg.toFixed(2)}%
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

function EditableAmount({ value, onChange, className = "", prefix = "€" }: { value: number; onChange: (v: number) => void; className?: string; prefix?: string }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(String(value));
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { if (editing) { ref.current?.focus(); ref.current?.select(); } }, [editing]);
  const commit = () => { const n = parseFloat(draft.replace(",", ".")); if (!isNaN(n) && n >= 0) onChange(n); else setDraft(String(value)); setEditing(false); };
  if (editing) return <span onClick={e => e.stopPropagation()} className="inline-flex items-center gap-0.5"><span>{prefix}</span><input ref={ref} type="number" inputMode="decimal" value={draft} onChange={e => setDraft(e.target.value)} onBlur={commit} onKeyDown={e => { if (e.key === "Enter") commit(); if (e.key === "Escape") { setDraft(String(value)); setEditing(false); } }} className={`bg-violet-500/10 border border-violet-500/40 rounded-lg px-1.5 py-0.5 w-24 outline-none text-white ${className}`} /></span>;
  return <span onClick={e => { e.stopPropagation(); setDraft(String(value)); setEditing(true); }} className={`cursor-pointer border-b border-dashed border-white/20 hover:border-violet-400/60 transition ${className}`}>{prefix}{value.toLocaleString()}</span>;
}

function EditableText({ value, onChange, className = "" }: { value: string; onChange: (v: string) => void; className?: string }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { if (editing) { ref.current?.focus(); ref.current?.select(); } }, [editing]);
  const commit = () => { const v = draft.trim(); onChange(v.length ? v : value); setEditing(false); };
  if (editing) return <input ref={ref} type="text" value={draft} onClick={e => e.stopPropagation()} onChange={e => setDraft(e.target.value)} onBlur={commit} onKeyDown={e => { if (e.key === "Enter") commit(); if (e.key === "Escape") { setDraft(value); setEditing(false); } }} className={`bg-violet-500/10 border border-violet-500/40 rounded-lg px-1.5 py-0.5 outline-none text-white w-full ${className}`} />;
  return <span onClick={e => { e.stopPropagation(); setDraft(value); setEditing(true); }} className={`cursor-pointer border-b border-dashed border-white/20 hover:border-violet-400/60 transition ${className}`}>{value}</span>;
}

/* ---------------------------------------------------------------------- */
/*  ORBITAL GLOBE                                                          */
/* ---------------------------------------------------------------------- */
function OrbitalGlobe() {
  return (
    <div className="relative w-48 h-48 flex items-center justify-center" style={{ perspective: "600px" }}>
      {/* Outer ambient glow */}
      <div className="absolute inset-0 rounded-full bg-violet-600/15 blur-3xl" />
      {/* Ring 1 */}
      <div className="absolute w-44 h-44 rounded-full border border-sky-400/20" style={{ transform: "rotateX(72deg) rotateZ(15deg)" }}>
        <div className="absolute top-0 left-1/2 w-2 h-2 rounded-full bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.8)] -translate-x-1/2 -translate-y-1/2" />
      </div>
      {/* Ring 2 */}
      <div className="absolute w-40 h-40 rounded-full border border-violet-400/25" style={{ transform: "rotateX(76deg) rotateZ(-50deg)" }}>
        <div className="absolute bottom-0 right-0 w-1.5 h-1.5 rounded-full bg-violet-400 shadow-[0_0_8px_rgba(167,139,250,0.8)]" />
      </div>
      {/* Ring 3 */}
      <div className="absolute w-36 h-36 rounded-full border border-cyan-400/15" style={{ transform: "rotateX(80deg) rotateZ(80deg)" }}>
        <div className="absolute top-1/2 left-0 w-1.5 h-1.5 rounded-full bg-cyan-300 shadow-[0_0_6px_rgba(103,232,249,0.7)] -translate-y-1/2" />
      </div>
      {/* Core sphere */}
      <div className="relative w-[72px] h-[72px] rounded-full overflow-hidden shadow-[0_0_48px_rgba(124,58,237,0.5),0_0_80px_rgba(14,165,233,0.2)]">
        <div className="absolute inset-0 bg-gradient-to-br from-sky-300 via-violet-600 to-purple-900" />
        <div className="absolute top-3 left-4 w-9 h-5 rounded-full bg-violet-300/30 blur-sm" />
        <div className="absolute bottom-3 right-3 w-6 h-4 rounded-full bg-sky-300/25 blur-sm" />
        <div className="absolute top-1.5 left-2.5 w-5 h-3 rounded-full bg-white/30 blur-[2px]" />
      </div>
      {/* Floating dots */}
      {[{ top: "8%", left: "20%", c: "bg-sky-400 shadow-[0_0_6px_rgba(56,189,248,0.9)]" }, { top: "72%", left: "74%", c: "bg-violet-400 shadow-[0_0_6px_rgba(167,139,250,0.9)]" }, { top: "48%", left: "3%", c: "bg-cyan-300 shadow-[0_0_5px_rgba(103,232,249,0.8)]" }, { top: "22%", left: "78%", c: "bg-purple-300 shadow-[0_0_5px_rgba(196,181,253,0.8)]" }, { top: "82%", left: "22%", c: "bg-sky-300 shadow-[0_0_5px_rgba(125,211,252,0.8)]" }].map((d, i) => (
        <div key={i} className={`absolute w-1.5 h-1.5 rounded-full ${d.c}`} style={{ top: d.top, left: d.left }} />
      ))}
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/*  BOTTOM NAV                                                             */
/* ---------------------------------------------------------------------- */
const NAV_ITEMS = [
  { key: "home", label: "Αρχική", icon: Home },
  { key: "explore", label: "Explore", icon: Search },
  { key: "coach", label: "Coach", icon: Bot },
  { key: "investlab", label: "InvestLab", icon: TrendingUp },
  { key: "more", label: "Περισσότερα", icon: MoreHorizontal },
];

function BottomNav({ active, onSelect }: { active: string; onSelect: (k: string) => void }) {
  return (
    <div className="absolute bottom-0 left-0 right-0 border-t border-white/[0.05] px-1 pb-2 pt-1.5 shrink-0" style={{ background: "rgba(7,8,22,0.97)", backdropFilter: "blur(20px)" }}>
      <div className="flex items-center justify-between">
        {NAV_ITEMS.map(item => {
          const Icon = item.icon;
          const isActive = active === item.key;
          return (
            <button key={item.key} onClick={() => onSelect(item.key)} className="flex-1 flex flex-col items-center gap-0.5 py-1.5 relative transition">
              {isActive && <div className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[2px] rounded-full bg-gradient-to-r from-violet-500 to-purple-400 shadow-[0_0_8px_rgba(124,58,237,0.8)]" />}
              <div className={`w-9 h-6 rounded-lg flex items-center justify-center transition-all ${isActive ? "bg-violet-500/15" : ""}`}>
                <Icon size={17} strokeWidth={2} className={`transition-colors ${isActive ? "text-violet-400" : "text-slate-600"}`} />
              </div>
              <span className={`text-[9px] font-medium transition-colors ${isActive ? "text-violet-400" : "text-slate-600"}`}>{item.label}</span>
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

function LandingScreen({ onStart }: { onStart: () => void }) {
  return (
    <div className="h-full flex flex-col items-center justify-center px-8 text-center relative overflow-hidden">
      <div className="absolute top-[-15%] left-1/2 -translate-x-1/2 w-96 h-96 rounded-full bg-violet-900/20 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[5%] left-1/2 -translate-x-1/2 w-72 h-72 rounded-full bg-sky-900/12 blur-[80px] pointer-events-none" />
      {/* Grid overlay */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.04]" style={{ backgroundImage: "linear-gradient(rgba(167,139,250,1) 1px, transparent 1px), linear-gradient(90deg, rgba(167,139,250,1) 1px, transparent 1px)", backgroundSize: "28px 28px" }} />
      <OrbitalGlobe />
      <h1 className="text-[38px] font-black text-white tracking-[-0.04em] mt-4 lowercase" style={{ fontFamily: "'Space Grotesk', sans-serif", textShadow: "0 0 40px rgba(167,139,250,0.3)" }}>seeban</h1>
      <p className="text-[9px] tracking-[0.3em] text-violet-400/70 mt-1.5 font-mono uppercase">AI · Finance · Growth · Future</p>
      <p className="text-slate-500 text-[13px] mt-5 leading-relaxed max-w-[230px]">Χτίζουμε μαζί το<br />οικονομικό σου σύμπαν.</p>
      <PrimaryBtn onClick={onStart} className="mt-8 max-w-[200px]">ΞΕΚΙΝΗΣΕ</PrimaryBtn>
      <button className="text-slate-600 text-[11px] mt-3.5">
        Έχεις ήδη λογαριασμό; <span className="text-violet-400 font-semibold">Σύνδεση</span>
      </button>
    </div>
  );
}

/* ---- Home ---- */
interface HomeScreenProps {
  goToGoal: () => void; goToNews: () => void; goToCoach: () => void; goToCrisis: () => void;
  banner: React.ReactNode; income: number; setIncome: (v: number) => void; expenses: number;
  goalName: string; setGoalName: (v: string) => void; goalTarget: number; setGoalTarget: (v: number) => void;
  goalSaved: number; goalProgress: number; autoSave: boolean; setAutoSave: (v: boolean) => void; onBell: () => void;
}

function HomeScreen({ goToGoal, goToNews, goToCoach, goToCrisis, banner, income, setIncome, expenses, goalName, setGoalName, goalTarget, setGoalTarget, goalSaved, goalProgress, autoSave, setAutoSave, onBell }: HomeScreenProps) {
  const net = income - expenses;
  return (
    <div className="px-4 pt-4 pb-24 overflow-y-auto h-full no-scrollbar">
      <div className="flex items-center justify-between mb-4">
        <span className="text-[22px] font-black text-white lowercase tracking-[-0.03em]" style={{ fontFamily: "'Space Grotesk', sans-serif", textShadow: "0 0 24px rgba(167,139,250,0.35)" }}>seeban</span>
        <button onClick={onBell} className="w-9 h-9 rounded-xl bg-white/[0.04] border border-white/[0.07] flex items-center justify-center hover:bg-white/[0.07] transition">
          <Bell size={16} className="text-slate-400" />
        </button>
      </div>
      <div className="text-white font-semibold text-[15px] mb-0.5">Καλημέρα, Αλέξανδρε</div>
      <div className="text-slate-500 text-xs mb-4">Έτοιμος να χτίσεις το μέλλον σου;</div>

      {banner}

      <NeonCard>
        <Label>Συνολικό Υπόλοιπο</Label>
        <div className="font-mono text-[32px] font-black text-white mt-1 tabular-nums" style={{ textShadow: "0 0 32px rgba(167,139,250,0.4)" }}>€4,350.00</div>
        <div className="flex items-center gap-2 mt-0.5"><Pct value={8.2} /><span className="text-slate-600 text-[10px] font-mono">από τον προηγούμενο μήνα</span></div>
        <AreaSparkline data={balanceHistory} color="#A78BFA" />
      </NeonCard>

      <div className="grid grid-cols-3 gap-2 mt-3">
        {[
          { label: "Έσοδα", pct: "+12%", color: "text-emerald-400", el: <EditableAmount value={income} onChange={setIncome} className="text-emerald-400 text-[13px] font-bold font-mono" /> },
          { label: "Έξοδα", pct: "-6%", color: "text-rose-400", el: <div className="text-rose-400 text-[13px] font-bold font-mono">€{expenses.toLocaleString()}</div> },
          { label: "Αποταμίευση", pct: "+19%", color: "text-sky-400", el: <div className="text-sky-400 text-[13px] font-bold font-mono">€{net > 0 ? net.toLocaleString() : 0}</div> },
        ].map((s, i) => (
          <GlassCard key={i} className="!p-3">{s.el}<Label className="mt-1">{s.label}</Label><div className={`text-[10px] font-mono mt-0.5 ${s.color}`}>{s.pct}</div></GlassCard>
        ))}
      </div>

      <GlassCard className="mt-3" onClick={goToGoal} glow="violet">
        <div className="flex items-center justify-between mb-2"><Label>Στόχος Αποταμίευσης</Label><span className="text-violet-400 text-xs font-bold font-mono">{goalProgress}%</span></div>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-500/15 border border-violet-500/20 flex items-center justify-center shrink-0"><Plane size={18} className="text-violet-300" /></div>
          <div className="flex-1 min-w-0">
            <EditableText value={goalName} onChange={setGoalName} className="text-white text-sm font-semibold" />
            <div className="text-slate-500 text-[11px] font-mono mt-0.5">€{goalSaved.toLocaleString()} από <EditableAmount value={goalTarget} onChange={setGoalTarget} className="text-slate-400 text-[11px]" /></div>
          </div>
        </div>
        <div className="h-1.5 rounded-full bg-white/[0.05] mt-3 overflow-hidden">
          <div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400 transition-all duration-700 shadow-[0_0_8px_rgba(124,58,237,0.5)]" style={{ width: `${goalProgress}%` }} />
        </div>
      </GlassCard>

      <GlassCard className="mt-3">
        <div className="flex items-center justify-between">
          <div><div className="text-white text-sm font-semibold">Αυτόματη Αποταμίευση</div><div className="text-slate-500 text-[11px] mt-0.5">€320/μήνα αυτόματα στους στόχους σου.</div></div>
          <button onClick={() => setAutoSave(!autoSave)} className={`w-12 h-6 rounded-full p-0.5 transition-all duration-300 shrink-0 ${autoSave ? "bg-violet-500 shadow-[0_0_12px_rgba(124,58,237,0.5)]" : "bg-white/10"}`}>
            <div className={`w-5 h-5 rounded-full bg-white shadow transition-transform duration-300 ${autoSave ? "translate-x-6" : "translate-x-0"}`} />
          </button>
        </div>
      </GlassCard>

      <GlassCard className="mt-3 bg-gradient-to-br from-violet-950/50 via-transparent to-transparent" onClick={goToCoach} glow="violet">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-600 to-purple-500 flex items-center justify-center shadow-[0_0_16px_rgba(124,58,237,0.5)]"><Bot size={16} className="text-white" /></div>
          <div><div className="text-white text-sm font-semibold">AI Coach</div><div className="text-slate-500 text-[10px]">Οικονομικός Σύμβουλος</div></div>
        </div>
        <p className="text-slate-400 text-xs leading-relaxed">Θέλεις να δεις την ανάλυση των δαπανών σου;</p>
      </GlassCard>

      <GlassCard className="mt-3" onClick={goToCrisis} glow="rose">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-9 h-9 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center shrink-0"><BookOpen size={16} className="text-rose-300" /></div>
          <div className="text-white text-sm font-semibold">Ιστορικές Κρίσεις</div>
        </div>
        <div className="flex gap-2">{crisisScenarios.map(c => <span key={c.id} className="text-[10px] font-mono px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/[0.07] text-slate-400">{c.year}</span>)}</div>
      </GlassCard>

      <GlassCard className="mt-3" onClick={goToNews} glow="cyan">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-sky-500/10 border border-sky-500/15 flex items-center justify-center"><Globe size={13} className="text-sky-400" /></div>
          <div className="text-white text-sm font-semibold">Market Pulse</div>
          <span className="flex items-center gap-1 text-[9px] text-emerald-400 font-mono ml-1"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_6px_rgba(52,211,153,0.8)]" /> LIVE</span>
          <ChevronRight size={13} className="text-slate-600 ml-auto" />
        </div>
      </GlassCard>
    </div>
  );
}

/* ---- Explore ---- */
function ExploreScreen({ goHome, goToGoal, goToCrisis }: { goHome: () => void; goToGoal: () => void; goToCrisis: () => void }) {
  const [range, setRange] = useState("6M");
  return (
    <div className="px-4 pb-24 overflow-y-auto h-full no-scrollbar">
      <div className="flex items-center justify-between pt-4 mb-4">
        <div className="text-white text-lg font-bold">Explore</div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">{["6M","1Y","ALL"].map(r => <button key={r} onClick={() => setRange(r)} className={`text-[10px] px-2.5 py-1 rounded-lg font-semibold font-mono transition ${r === range ? "bg-violet-500/20 text-violet-300 border border-violet-500/25" : "text-slate-600"}`}>{r}</button>)}</div>
          <HomeBackBtn onHome={goHome} />
        </div>
      </div>

      <NeonCard>
        <Label className="mb-1">Επισκόπηση 6 Μηνών</Label>
        <div className="text-slate-500 text-[10px] mb-2">Εισπράξεις · Έξοδα · Αποταμιεύσεις</div>
        <div className="font-mono text-2xl font-bold text-white" style={{ textShadow: "0 0 20px rgba(167,139,250,0.35)" }}>€5,430</div>
        <div className="flex items-center gap-1.5 mt-0.5 mb-3"><ArrowUpRight size={13} className="text-emerald-400" /><span className="text-emerald-400 text-xs font-mono">+23%</span><span className="text-slate-600 text-[10px]">vs. προηγ. 6 μήνες</span></div>
        <div className="h-36 -mx-1">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={balanceHistory} barGap={3}>
              <XAxis dataKey="m" tick={{ fill: "#475569", fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "#0b0d1f", border: "1px solid rgba(124,58,237,0.2)", borderRadius: 10, fontSize: 11 }} labelStyle={{ color: "#94a3b8" }} />
              <Bar dataKey="v" name="Έσοδα" fill="#7C3AED" radius={[4, 4, 0, 0]} />
              <Bar dataKey="e" name="Έξοδα" fill="#F43F5E" radius={[4, 4, 0, 0]} />
              <Bar dataKey="s" name="Αποταμίευση" fill="#10B981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="flex items-center gap-4 mt-2">{[{c:"bg-violet-500",l:"Έσοδα"},{c:"bg-rose-500",l:"Έξοδα"},{c:"bg-emerald-500",l:"Αποταμίευση"}].map(x => <div key={x.l} className="flex items-center gap-1.5"><div className={`w-2 h-2 rounded-full ${x.c}`}/><span className="text-[10px] text-slate-500">{x.l}</span></div>)}</div>
      </NeonCard>

      <GlassCard className="mt-3" onClick={goToGoal} glow="violet">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-violet-500/15 flex items-center justify-center"><Plane size={18} className="text-violet-300" /></div>
            <div><div className="text-white text-sm font-semibold">Ταξίδι Ιαπωνία</div><div className="text-slate-500 text-[11px] font-mono">€920 / €2,500 · 37%</div></div>
          </div>
          <ChevronRight size={14} className="text-slate-600" />
        </div>
      </GlassCard>

      <Label className="mt-4 mb-2">Ιστορικές Κρίσεις</Label>
      {crisisScenarios.slice(0, 2).map(c => {
        const Icon = c.icon;
        const cls = c.tagColor === "rose" ? "text-rose-300 bg-rose-500/10 border-rose-500/20" : c.tagColor === "cyan" ? "text-cyan-300 bg-cyan-500/10 border-cyan-500/20" : "text-amber-300 bg-amber-500/10 border-amber-500/20";
        return <GlassCard key={c.id} className="mt-2" onClick={goToCrisis} glow={c.tagColor}><div className="flex items-center gap-3"><div className={`w-9 h-9 rounded-xl border flex items-center justify-center ${cls}`}><Icon size={16} /></div><div><div className="text-white text-sm font-bold font-mono">{c.year}</div><div className="text-slate-400 text-xs">{c.title}</div></div><ChevronRight size={14} className="text-slate-600 ml-auto" /></div></GlassCard>;
      })}
    </div>
  );
}

/* ---- Coach ---- */
interface CoachScreenProps {
  goHome: () => void; pulse: MarketPulse | null; pulseLoading: boolean; income: number; expenses: number;
  goalName: string; goalTarget: number; goalSaved: number; holdingsData: Holding[]; goToCrisis: () => void;
}

function CoachScreen({ goHome, pulse, pulseLoading, income, goalName, holdingsData, goToCrisis }: CoachScreenProps) {
  const [applied, setApplied] = useState<boolean | null>(null);
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<{ role: "user" | "ai"; text: string }[]>([
    { role: "ai", text: "Ανάλυσα τα έξοδά σου τον τελευταίο μήνα και βρήκα 3 έξυπνες βελτιώσεις." }
  ]);

  const foodPct = Math.max(1, Math.round((430 / income) * 100));
  const savingsAmt = Math.round(income * 0.15);
  const cryptoPct = Math.round((holdingsData.filter(h => h.crypto).reduce((s, h) => s + h.value, 0) / holdingsData.reduce((s, h) => s + h.value, 0)) * 100);

  const sendChat = () => {
    const t = chatInput.trim(); if (!t) return;
    setChatMessages(prev => [...prev, { role: "user", text: t }, { role: "ai", text: "Βάσει των οικονομικών σου δεδομένων, συνιστώ αποταμίευση τουλάχιστον 15% του εισοδήματος κάθε μήνα." }]);
    setChatInput("");
  };

  return (
    <div className="px-4 pb-24 overflow-y-auto h-full no-scrollbar">
      <div className="flex items-center justify-between pt-4 mb-4">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="absolute inset-0 rounded-full bg-violet-600/30 blur-xl" />
            <div className="relative w-12 h-12 rounded-full bg-gradient-to-br from-violet-600 to-purple-500 flex items-center justify-center shadow-[0_0_32px_rgba(124,58,237,0.55)]"><Bot size={22} className="text-white" /></div>
          </div>
          <div><div className="text-white font-bold text-[15px]">AI Coach</div><div className="text-slate-500 text-[10px]">Οικονομικός Σύμβουλος</div></div>
        </div>
        <HomeBackBtn onHome={goHome} />
      </div>

      <Label className="mb-2">Top 3 Προτάσεις</Label>
      <NeonCard>
        <div className="space-y-3">
          {[{ n: 1, t: "Μείωσε τα έξοδα καφέ", d: "~€40/μήνα", e: "☕" }, { n: 2, t: "Συνδρομές που δεν χρησιμοποιείς", d: "~€25/μήνα", e: "📺" }, { n: 3, t: "Παραγγελίες φαγητού", d: "~€60/μήνα", e: "🍕" }].map(p => (
            <div key={p.n} className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-lg bg-violet-500/15 border border-violet-500/20 flex items-center justify-center shrink-0 font-bold text-[11px] text-violet-400">{p.n}</div>
              <div className="flex-1"><div className="text-white text-[13px] font-medium">{p.t}</div><div className="text-slate-500 text-[11px] font-mono">{p.d}</div></div>
              <span className="text-lg">{p.e}</span>
            </div>
          ))}
        </div>
      </NeonCard>

      <div className="mt-3 mb-1">
        <div className="text-slate-400 text-[11px] text-center mb-2.5">Θέλεις να εφαρμόσεις αυτές τις προτάσεις;</div>
        {applied === null ? (
          <div className="flex gap-2">
            <PrimaryBtn onClick={() => setApplied(true)} size="sm">Ναι, εφάρμοσέ τες</PrimaryBtn>
            <GhostBtn onClick={() => setApplied(false)} size="sm">Όχι, ευχαριστώ</GhostBtn>
          </div>
        ) : applied ? (
          <GlassCard className="border-emerald-400/20 bg-emerald-400/[0.04]">
            <div className="flex items-center gap-2 text-emerald-300 text-sm font-semibold"><Check size={15} /> Εφαρμόστηκαν!</div>
            <div className="text-slate-500 text-[11px] mt-0.5 font-mono">Εκτιμώμενη εξοικονόμηση: €115/μήνα</div>
          </GlassCard>
        ) : <GlassCard><div className="text-slate-500 text-xs">Εντάξει, θα σου θυμίζω αργότερα.</div></GlassCard>}
      </div>

      <div className="mt-4 space-y-2 max-h-40 overflow-y-auto no-scrollbar">
        {chatMessages.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[85%] rounded-2xl px-3 py-2 text-xs leading-relaxed ${m.role === "user" ? "bg-violet-500/20 text-violet-100 border border-violet-500/25" : "bg-white/[0.04] text-slate-300 border border-white/[0.06]"}`}>{m.text}</div>
          </div>
        ))}
      </div>
      <div className="flex gap-2 mt-2">
        <input type="text" value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={e => e.key === "Enter" && sendChat()}
          placeholder="Γράψε κάτι..."
          className="flex-1 bg-white/[0.03] border border-white/[0.07] rounded-xl px-3 py-2.5 text-xs text-white placeholder-slate-600 outline-none focus:border-violet-500/40 transition" />
        <button onClick={sendChat} className="w-10 h-10 rounded-xl bg-violet-500/15 border border-violet-500/20 flex items-center justify-center hover:bg-violet-500/25 transition">
          <ChevronRight size={16} className="text-violet-400" />
        </button>
      </div>

      <Label className="mt-4 mb-2">Ανάλυση</Label>
      <GlassCard className="mb-2"><div className="text-slate-200 text-[13px] leading-relaxed">Ξοδεύεις <span className="text-amber-300 font-mono font-bold">{foodPct}%</span> σε φαγητό εκτός. Αν μειώσεις στο <span className="text-emerald-400 font-mono font-bold">{Math.max(1, foodPct - 10)}%</span>, φτάνεις τον στόχο «{goalName}» <span className="text-white font-semibold">6 μήνες νωρίτερα</span>.</div></GlassCard>
      <GlassCard className="mb-2"><div className="text-slate-200 text-[13px] leading-relaxed">Αποταμίευσε <span className="text-sky-300 font-mono font-bold">15%</span>/μήνα — <span className="text-sky-300 font-mono font-bold">€{savingsAmt.toLocaleString()}</span> ανά μήνα.</div></GlassCard>
      <GlassCard onClick={goToCrisis} glow="rose"><div className="text-slate-200 text-[13px] leading-relaxed"><span className="text-amber-300 font-mono font-bold">{cryptoPct}%</span> σε crypto. Δες πώς αντέχει σε ιστορική πτώση.</div><div className="text-violet-400 text-xs font-semibold mt-1.5 flex items-center gap-1">Προσομοίωση <ChevronRight size={11} /></div></GlassCard>

      {(pulse || pulseLoading) && <>
        <Label className="mt-4 mb-2">Αγορές Σήμερα</Label>
        <GlassCard>{pulseLoading ? <div className="text-slate-500 text-xs animate-pulse">Αναζήτηση…</div> : pulse ? <p className="text-slate-400 text-xs leading-relaxed">{pulse.summary}</p> : null}</GlassCard>
      </>}
    </div>
  );
}

/* ---- InvestLab ---- */
interface InvestLabScreenProps {
  goHome: () => void; banner: React.ReactNode; showBanner: (m: string) => void;
  pulse: MarketPulse | null; pulseLoading: boolean; goToNews: () => void; goToCrisis: () => void;
}

function InvestLabScreen({ goHome, banner, showBanner, pulse, pulseLoading, goToNews, goToCrisis }: InvestLabScreenProps) {
  const [range, setRange] = useState("1M");
  const cryptoPct = Math.round((holdings.filter(h => h.crypto).reduce((s, h) => s + h.value, 0) / holdings.reduce((s, h) => s + h.value, 0)) * 100);

  return (
    <div className="px-4 pb-24 overflow-y-auto h-full no-scrollbar">
      <div className="flex items-center justify-between pt-4 mb-2">
        <div><Label>Εικονικό Χαρτοφυλάκιο</Label><div className="flex items-center gap-2 mt-0.5"><HelpCircle size={12} className="text-slate-600" /></div></div>
        <HomeBackBtn onHome={goHome} />
      </div>
      <div className="font-mono text-[32px] font-black text-white tabular-nums" style={{ textShadow: "0 0 32px rgba(56,189,248,0.35)" }}>€10,000.00</div>
      <div className="flex items-center gap-2 mb-3"><Pct value={14.7} /><span className="text-slate-600 text-[10px] font-mono">συνολική απόδοση</span></div>

      <div className="flex gap-1 mb-3">{["1D","1W","1M","3M","1Y","ALL"].map(r => <button key={r} onClick={() => setRange(r)} className={`text-[10px] px-2 py-1 rounded-lg font-semibold font-mono transition ${r === range ? "bg-violet-500/20 text-violet-300 border border-violet-500/25" : "text-slate-600 hover:text-slate-400"}`}>{r}</button>)}</div>

      <GlassCard className="!p-3"><AreaSparkline data={balanceHistory} color="#38BDF8" /></GlassCard>

      {banner}

      <GlassCard className="mt-3" onClick={goToCrisis} glow="amber">
        <div className="flex items-start gap-2"><AlertTriangle size={14} className="text-amber-300 mt-0.5 shrink-0" /><div className="text-slate-300 text-xs leading-relaxed"><span className="text-amber-300 font-mono font-bold">{cryptoPct}%</span> σε crypto. Δες πώς αντέχει σε ιστορική πτώση.</div></div>
      </GlassCard>

      <GlassCard className="mt-3" onClick={goToNews} glow="cyan">
        <div className="flex items-center gap-2 mb-1.5">
          <div className="w-6 h-6 rounded-lg bg-sky-500/10 flex items-center justify-center"><Globe size={12} className="text-sky-400" /></div>
          <div className="text-white text-sm font-semibold">Market Pulse</div>
          <span className="flex items-center gap-1 text-[9px] text-emerald-400 font-mono"><span className="w-1 h-1 rounded-full bg-emerald-400 animate-pulse" /> LIVE</span>
          <ChevronRight size={12} className="text-slate-600 ml-auto" />
        </div>
        {pulseLoading && <div className="text-slate-500 text-xs animate-pulse">Φόρτωση…</div>}
        {!pulseLoading && pulse && <p className="text-slate-400 text-xs leading-relaxed line-clamp-2">{pulse.summary}</p>}
      </GlassCard>

      <Label className="mt-4 mb-2">Επενδύσεις</Label>
      <div className="space-y-2">
        {holdings.map(h => (
          <GlassCard key={h.name} className="!p-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <TickerBadge label={h.ticker} color={h.color} size={36} />
              <div><div className="text-white text-[13px] font-semibold">{h.name} {h.ticker && <span className="text-slate-500 font-normal font-mono text-[11px]">({h.ticker})</span>}</div><Pct value={h.chg} /></div>
            </div>
            <div className="text-white text-[13px] font-bold font-mono">€{h.value.toLocaleString()}</div>
          </GlassCard>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-2 mt-4">
        <PrimaryBtn onClick={() => showBanner("Αγορά καταχωρήθηκε")} size="sm">Αγορά</PrimaryBtn>
        <GhostBtn onClick={() => showBanner("Πώληση καταχωρήθηκε")} size="sm">Πώληση</GhostBtn>
        <GhostBtn onClick={() => showBanner("Ανάλυση ενημερώθηκε")} size="sm">Ανάλυση</GhostBtn>
      </div>
    </div>
  );
}

/* ---- Crisis Hub ---- */
const tagColorMap: Record<CrisisScenario["tagColor"], { cls: string; glow: "rose" | "cyan" | "amber" | "violet" | "emerald" | "sky"; from: string }> = {
  rose: { cls: "text-rose-300 bg-rose-500/10 border-rose-500/20", glow: "rose", from: "from-rose-900/40" },
  cyan: { cls: "text-cyan-300 bg-cyan-500/10 border-cyan-500/20", glow: "cyan", from: "from-cyan-900/40" },
  amber: { cls: "text-amber-300 bg-amber-500/10 border-amber-500/20", glow: "amber", from: "from-amber-900/40" },
  violet: { cls: "text-violet-300 bg-violet-500/10 border-violet-500/20", glow: "violet", from: "from-violet-900/40" },
  emerald: { cls: "text-emerald-300 bg-emerald-500/10 border-emerald-500/20", glow: "cyan", from: "from-emerald-900/40" },
  sky: { cls: "text-sky-300 bg-sky-500/10 border-sky-500/20", glow: "cyan", from: "from-sky-900/40" },
};
function CrisisHubScreen({ goHome, onOpenScenario }: { goHome: () => void; onOpenScenario: (id: string) => void }) {
  const [filter, setFilter] = useState<CrisisCategory | "all">("all");
  const filtered = filter === "all" ? crisisScenarios : crisisScenarios.filter(c => c.category === filter);
  return (
    <div className="px-4 pb-24 overflow-y-auto h-full no-scrollbar">
      <div className="flex items-center justify-between pt-4 mb-4">
        <div><div className="text-white text-lg font-bold">Ιστορικές Κρίσεις</div><div className="text-slate-500 text-xs mt-0.5">Μάθε χωρίς ρίσκο πραγματικών χρημάτων</div></div>
        <HomeBackBtn onHome={goHome} />
      </div>
      {/* Category filter */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar mb-4 -mx-4 px-4">
        {crisisCategories.map(cat => (
          <button
            key={cat.id}
            onClick={() => setFilter(cat.id)}
            className={`shrink-0 px-3 py-1.5 rounded-full text-[11px] font-semibold transition-all ${filter === cat.id ? "bg-violet-500 text-white shadow-[0_0_16px_-4px_rgba(124,58,237,0.5)]" : "bg-white/[0.04] border border-white/[0.07] text-slate-400 hover:text-violet-300 hover:border-violet-500/30"}`}
          >
            {cat.label}
          </button>
        ))}
      </div>
      <div className="space-y-3">
        {filtered.map(c => {
          const Icon = c.icon;
          const tc = tagColorMap[c.tagColor];
          return (
            <GlassCard key={c.id} onClick={() => onOpenScenario(c.id)} glow={tc.glow}>
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center ${tc.cls}`}><Icon size={22} /></div>
                <div className="flex-1 min-w-0"><div className="font-mono text-2xl font-black text-white">{c.year}</div><div className="text-slate-400 text-xs font-medium truncate">{c.title}</div></div>
                <ChevronRight size={16} className="text-slate-600" />
              </div>
              <div className="flex items-center gap-5 mt-3 text-[10px] text-slate-500 font-mono"><span className="flex items-center gap-1"><Clock size={10} className="text-slate-500" />{c.duration}</span><StarRating rating={4} count={c.rating} /><span className="text-slate-600">·</span><span>{c.stocks.length} μετοχές</span></div>
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
}

/* ---- Crisis simulation engine ---- */
const INITIAL_CASH = 10000;
interface Holding { ticker: string; shares: number; }
interface SimTurn {
  month: string; headline: string;
  portfolioBefore: number; portfolioAfter: number;
  cashBefore: number; cashAfter: number;
  holdingsBefore: Holding[]; holdingsAfter: Holding[];
  returns: Record<string, number>;
  trades: { ticker: string; action: "buy" | "sell"; amount: number }[];
}
interface StockPrice { ticker: string; price: number; }

function buildInitialPrices(scenario: CrisisScenario): Record<string, number> {
  const prices: Record<string, number> = {};
  scenario.stocks.forEach((s, i) => { prices[s.ticker] = 100 + i * 17; });
  return prices;
}
function computePrices(scenario: CrisisScenario, turnIdx: number, basePrices: Record<string, number>): Record<string, number> {
  const prices: Record<string, number> = { ...basePrices };
  for (let i = 0; i < turnIdx; i++) {
    const ev = scenario.timeline[i];
    Object.keys(prices).forEach(t => { if (ev.returns[t] !== undefined) prices[t] *= (1 + ev.returns[t] / 100); });
  }
  return prices;
}
function holdingsValue(holdings: Holding[], prices: Record<string, number>): number {
  return holdings.reduce((sum, h) => sum + h.shares * (prices[h.ticker] || 0), 0);
}
function portfolioTotal(cash: number, holdings: Holding[], prices: Record<string, number>): number {
  return cash + holdingsValue(holdings, prices);
}

function CrisisDetailScreen({ scenario, onBack, goHome }: { scenario: CrisisScenario; onBack: () => void; goHome: () => void }) {
  const [phase, setPhase] = useState<"intro" | "news" | "trade" | "done">("intro");
  const [turnIdx, setTurnIdx] = useState(0);
  const [cash, setCash] = useState(INITIAL_CASH);
  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [history, setHistory] = useState<SimTurn[]>([]);
  const [pendingTrades, setPendingTrades] = useState<Record<string, number>>({});
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);

  const Icon = scenario.icon;
  const tc = tagColorMap[scenario.tagColor];
  const basePrices = React.useMemo(() => buildInitialPrices(scenario), [scenario]);
  const currentPrices = computePrices(scenario, turnIdx, basePrices);
  const portfolio = portfolioTotal(cash, holdings, currentPrices);
  const currentEvent = scenario.timeline[turnIdx];
  const isLastTurn = turnIdx === scenario.timeline.length - 1;

  const fmt = (n: number) => `€${n.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
  const fmt2 = (n: number) => `€${n.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;

  const reset = () => {
    setPhase("intro"); setTurnIdx(0); setCash(INITIAL_CASH); setHoldings([]);
    setHistory([]); setPendingTrades({}); setAiAnalysis(null); setAiLoading(false); setAiError(null); setFlash(null);
  };

  const startSim = () => { setPhase("news"); };

  const goToTrading = () => { setPendingTrades({}); setPhase("trade"); };

  const setTradeAmount = (ticker: string, amount: number) => {
    setPendingTrades(prev => ({ ...prev, [ticker]: amount }));
  };

  const applyTrades = () => {
    if (phase !== "trade" || !currentEvent) return;
    const trades: { ticker: string; action: "buy" | "sell"; amount: number }[] = [];
    let newCash = cash;
    const newHoldings = holdings.map(h => ({ ...h }));
    const stockMap: Record<string, number> = {};
    newHoldings.forEach((h, i) => { stockMap[h.ticker] = i; });

    Object.entries(pendingTrades).forEach(([ticker, amount]) => {
      if (amount === 0) return;
      const price = currentPrices[ticker] || 0;
      if (amount > 0) {
        if (amount > newCash) return;
        newCash -= amount;
        const shares = amount / price;
        if (stockMap[ticker] !== undefined) newHoldings[stockMap[ticker]].shares += shares;
        else { newHoldings.push({ ticker, shares }); stockMap[ticker] = newHoldings.length - 1; }
        trades.push({ ticker, action: "buy", amount });
      } else {
        const sellAmount = -amount;
        const idx = stockMap[ticker];
        if (idx === undefined) return;
        const held = newHoldings[idx];
        const heldValue = held.shares * price;
        const actualSell = Math.min(sellAmount, heldValue);
        if (actualSell <= 0) return;
        newCash += actualSell;
        held.shares -= actualSell / price;
        trades.push({ ticker, action: "sell", amount: actualSell });
      }
    });

    const portfolioBefore = portfolio;
    const cashBefore = cash;
    const holdingsBefore = holdings;
    const portfolioAfterTrades = newCash + holdingsValue(newHoldings, currentPrices);

    // Apply market moves
    const nextPrices = computePrices(scenario, turnIdx + 1, basePrices);
    const portfolioAfter = newCash + holdingsValue(newHoldings, nextPrices);

    const turn: SimTurn = {
      month: currentEvent.month, headline: currentEvent.headline,
      portfolioBefore, portfolioAfter,
      cashBefore, cashAfter: newCash,
      holdingsBefore, holdingsAfter: newHoldings.filter(h => h.shares > 0.0001),
      returns: currentEvent.returns,
      trades,
    };
    setCash(newCash);
    setHoldings(turn.holdingsAfter);
    setHistory(h => [...h, turn]);

    const totalReturn = portfolioAfter - portfolioBefore;
    setFlash(`${totalReturn >= 0 ? "+" : ""}${fmt(totalReturn)}`);
    setTimeout(() => setFlash(null), 1600);

    setPendingTrades({});
    if (isLastTurn) { setPhase("done"); }
    else { setTurnIdx(i => i + 1); setPhase("news"); }
  };

  const fetchAIAnalysis = useCallback(async () => {
    if (aiAnalysis || aiLoading) return;
    setAiLoading(true); setAiError(null);
    try {
      const tradesSummary = history.map(h => {
        const tradesStr = h.trades.length === 0 ? "Καμία κίνηση (hold)" : h.trades.map(t => `${t.action === "buy" ? "Αγόρασε" : "Πούλησε"} ${t.ticker} €${t.amount.toFixed(0)}`).join(", ");
        const ret = h.portfolioAfter - h.portfolioBefore;
        return `${h.month}: ${h.headline} | ${tradesStr} | Αποτέλεσμα: €${ret.toFixed(0)}`;
      }).join("\n");
      const finalPnl = portfolio - INITIAL_CASH;
      const prompt = `Αναλύσε την απόδοση ενός επενδυτή σε προσομοίωση της κρίσης "${scenario.title}" (${scenario.year}).
Αρχικό κεφάλαιο: €${INITIAL_CASH}. Τελικό: €${fmt(portfolio)}. Κέρδος/ζημία: €${fmt(finalPnl)}.
Αποφάσεις ανά μήνα:
${tradesSummary}

Δώσε σε 3-4 σύντομες προτάσεις (στα Ελληνικά) ανάλυση: τι έκανε καλά, τι κακά, και τι θα μπορούσε να κάνει καλύτερα. Μην χρησιμοποιήσεις bullet points, μόνο flowing text. Ξεκίνα απευθείας με την ανάλυση.`;
      const r = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "claude-sonnet-4-6", max_tokens: 500, messages: [{ role: "user", content: prompt }] }),
      });
      if (!r.ok) throw new Error("Σφάλμα υπηρεσίας.");
      const data = await r.json();
      const text = (data.content || []).filter((b: { type: string }) => b.type === "text").map((b: { text: string }) => b.text).join("\n");
      setAiAnalysis(text);
    } catch (e) {
      setAiError((e as Error).message || "Σφάλμα");
    } finally {
      setAiLoading(false);
    }
  }, [history, portfolio, scenario, aiAnalysis, aiLoading]);

  /* INTRO PHASE */
  if (phase === "intro") {
    return (
      <div className="h-full overflow-y-auto no-scrollbar pb-6">
        <TopBar title={scenario.title} onBack={onBack} onHome={goHome} />
        <div className="px-4">
          <GlassCard className="!p-0 overflow-hidden mb-3">
            <div className={`h-28 bg-gradient-to-br ${tc.from} to-transparent flex items-center px-5 gap-4`}>
              <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center ${tc.cls}`}><Icon size={24} /></div>
              <div><div className="font-mono text-3xl font-black text-white">{scenario.year}</div><div className={`text-xs font-semibold ${tc.cls.split(" ")[0]}`}>{scenario.title}</div></div>
            </div>
          </GlassCard>
          <div className="flex items-center gap-5 text-[11px] text-slate-500 font-mono mb-3"><span className="flex items-center gap-1"><Clock size={10} className="text-slate-500" />{scenario.duration}</span><StarRating rating={4} count={scenario.rating} /></div>
          <GlassCard className="mb-3"><p className="text-slate-300 text-xs leading-relaxed">{scenario.intro}</p></GlassCard>
          <div className="text-white text-sm font-semibold mb-2">Τι θα μάθεις</div>
          <GlassCard className="mb-4"><ul className="space-y-2">{scenario.lessons.map(t => <li key={t} className="flex items-center gap-2 text-xs text-slate-300"><Check size={13} className="text-emerald-400 shrink-0" />{t}</li>)}</ul></GlassCard>
          <GlassCard className="mb-4 border-violet-500/20 bg-violet-500/[0.04]">
            <div className="flex items-center gap-2 text-violet-300 text-xs font-semibold mb-2"><Wallet size={14} /> Εικονικό Χαρτοφυλάκιο</div>
            <div className="flex items-center justify-between">
              <div><div className="text-white font-mono text-2xl font-black">{fmt(INITIAL_CASH)}</div><div className="text-slate-500 text-[10px] font-mono mt-0.5">100% μετρητά — εσύ αποφασίζεις</div></div>
              <div className="text-right"><div className="text-slate-400 text-[10px] font-mono uppercase tracking-wider">Περίοδος</div><div className="text-white text-sm font-semibold mt-0.5">{scenario.timeline.length} γύροι</div></div>
            </div>
          </GlassCard>
          <div className="text-white text-sm font-semibold mb-2">Διαθέσιμες μετοχές</div>
          <div className="grid grid-cols-2 gap-2 mb-4">
            {scenario.stocks.map(s => (
              <div key={s.ticker} className="flex items-center gap-2 p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                <TickerBadge label={s.ticker} color={s.color} size={32} />
                <div className="min-w-0"><div className="text-white text-xs font-semibold truncate">{s.name}</div><div className="text-slate-500 text-[10px] font-mono">{s.ticker}</div></div>
              </div>
            ))}
          </div>
          <PrimaryBtn onClick={startSim}>Ξεκίνα την Προσομοίωση</PrimaryBtn>
        </div>
      </div>
    );
  }

  /* DONE PHASE */
  if (phase === "done") {
    const bhPortfolio = INITIAL_CASH * scenario.stocks.reduce((acc, s) => {
      const totalRet = scenario.timeline.reduce((r, e) => r * (1 + (e.returns[s.ticker] || 0) / 100), 1);
      return acc + (1 / scenario.stocks.length) * totalRet;
    }, 0);
    const pnl = portfolio - INITIAL_CASH;
    const bhPnl = bhPortfolio - INITIAL_CASH;
    const beat = pnl > bhPnl;
    const chartData = [{ m: "Αρχή", v: INITIAL_CASH }, ...history.map(h => ({ m: h.month, v: h.portfolioAfter }))];

    return (
      <div className="h-full overflow-y-auto no-scrollbar pb-6">
        <TopBar title="Αποτελέσματα" onBack={onBack} onHome={goHome} />
        <div className="px-4">
          <GlassCard className={`mb-3 ${pnl >= 0 ? "border-emerald-500/20 bg-emerald-500/[0.04]" : "border-rose-500/20 bg-rose-500/[0.04]"}`}>
            <div className="text-center py-2">
              <div className={`text-[10px] font-mono uppercase tracking-wider ${pnl >= 0 ? "text-emerald-400" : "text-rose-400"}`}>Τελικό Χαρτοφυλάκιο</div>
              <div className="text-white font-mono text-3xl font-black mt-1">{fmt(portfolio)}</div>
              <div className={`text-sm font-bold font-mono mt-1 ${pnl >= 0 ? "text-emerald-400" : "text-rose-400"}`}>{pnl >= 0 ? "+" : ""}{fmt(pnl)} ({((pnl / INITIAL_CASH) * 100).toFixed(1)}%)</div>
            </div>
          </GlassCard>

          <GlassCard className="mb-3">
            <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500 mb-2">Πορεία Χαρτοφυλακίου</div>
            <div className="h-32 -mx-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 5, right: 5, left: 5, bottom: 0 }}>
                  <defs>
                    <linearGradient id="simGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={pnl >= 0 ? "#34d399" : "#fb7185"} stopOpacity={0.4} />
                      <stop offset="100%" stopColor={pnl >= 0 ? "#34d399" : "#fb7185"} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="m" tick={{ fill: "#64748b", fontSize: 9 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: "#0b0d1f", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, fontSize: 11 }} labelStyle={{ color: "#94a3b8" }} formatter={(v: number) => [fmt(v), "Χαρτοφυλάκιο"]} />
                  <Area type="monotone" dataKey="v" stroke={pnl >= 0 ? "#34d399" : "#fb7185"} strokeWidth={2} fill="url(#simGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>

          <GlassCard className="mb-3">
            <div className="flex items-center justify-between mb-2">
              <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500">Vs. Equal-Weight Buy &amp; Hold</div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${beat ? "bg-emerald-500/15 text-emerald-300" : "bg-rose-500/15 text-rose-300"}`}>{beat ? "ΚΕΡΔΙΣΕΣ" : "ΕΧΑΣΕΣ"}</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><div className="text-slate-500 text-[10px] font-mono">Εσύ</div><div className={`text-sm font-bold font-mono ${pnl >= 0 ? "text-emerald-400" : "text-rose-400"}`}>{pnl >= 0 ? "+" : ""}{fmt(pnl)}</div></div>
              <div><div className="text-slate-500 text-[10px] font-mono">Buy &amp; Hold</div><div className={`text-sm font-bold font-mono ${bhPnl >= 0 ? "text-emerald-400" : "text-rose-400"}`}>{bhPnl >= 0 ? "+" : ""}{fmt(bhPnl)}</div></div>
            </div>
          </GlassCard>

          {/* AI Analysis */}
          <GlassCard className="mb-3 border-violet-500/20 bg-violet-500/[0.03]">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-6 h-6 rounded-lg bg-violet-500/15 flex items-center justify-center"><Bot size={12} className="text-violet-300" /></div>
              <div className="text-violet-300 text-xs font-semibold">AI Ανάλυση Στρατηγικής</div>
            </div>
            {aiLoading && <div className="flex items-center gap-2 text-slate-400 text-xs"><RefreshCw size={12} className="animate-spin" /> Αναλύει τις αποφάσεις σου…</div>}
            {aiError && <div className="text-rose-400 text-xs">{aiError}</div>}
            {aiAnalysis && <p className="text-slate-300 text-xs leading-relaxed">{aiAnalysis}</p>}
            {!aiAnalysis && !aiLoading && !aiError && (
              <button onClick={fetchAIAnalysis} className="text-violet-300 text-xs font-semibold hover:text-violet-200 transition">Πάρε ανάλυση από AI →</button>
            )}
          </GlassCard>

          <div className="text-white text-sm font-semibold mb-2">Ιστορικό Αποφάσεων</div>
          <div className="space-y-2 mb-4">
            {history.map((h, i) => (
              <div key={i} className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-10 text-[10px] font-mono text-slate-500 shrink-0">{h.month}</div>
                  <div className="flex-1 min-w-0 text-[11px] text-slate-300 truncate">{h.headline}</div>
                </div>
                <div className="flex items-center justify-between pl-12">
                  <div className="text-[10px] font-mono">
                    {h.trades.length === 0 ? <span className="text-slate-500">Καμία κίνηση</span> : (
                      <span className="space-x-1.5">
                        {h.trades.map((t, j) => (
                          <span key={j} className={`flex items-center gap-0.5 ${t.action === "buy" ? "text-sky-300" : "text-amber-300"}`}>{t.action === "buy" ? <ArrowUpRight size={10} /> : <ArrowDownRight size={10} />}{t.ticker} €{t.amount.toFixed(0)}</span>
                        ))}
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] font-mono text-white">{fmt(h.portfolioAfter)}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button onClick={reset} className="flex items-center justify-center gap-1.5 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-slate-300 text-xs font-semibold hover:bg-white/[0.08] transition"><RotateCcw size={13} /> Ξαναπαίξε</button>
            <PrimaryBtn size="sm" onClick={onBack}>Όλες οι κρίσεις</PrimaryBtn>
          </div>
        </div>
      </div>
    );
  }

  /* NEWS PHASE — show event, then go to trading */
  if (phase === "news") {
    const avgRet = Object.values(currentEvent.returns).reduce((a, b) => a + b, 0) / Object.keys(currentEvent.returns).length;
    const positive = avgRet >= 0;
    return (
      <div className="h-full overflow-y-auto no-scrollbar pb-6">
        <TopBar title={scenario.title} onBack={onBack} onHome={goHome} />
        <div className="px-4">
          {/* Progress dots */}
          <div className="flex items-center gap-1.5 mb-3">
            {scenario.timeline.map((_, i) => (
              <div key={i} className={`h-1 flex-1 rounded-full transition-all ${i < turnIdx ? "bg-violet-500" : i === turnIdx ? "bg-violet-400" : "bg-white/[0.08]"}`} />
            ))}
          </div>

          <GlassCard className="mb-3">
            <div className="flex items-center justify-between mb-2">
              <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500">Χαρτοφυλάκιο</div>
              <div className="text-[10px] font-mono text-slate-500">Μήνας {turnIdx + 1} / {scenario.timeline.length}</div>
            </div>
            <div className="flex items-end justify-between">
              <div>
                <div className="text-white font-mono text-2xl font-black">{fmt(portfolio)}</div>
                <div className="flex items-center gap-3 mt-1 text-[10px] font-mono">
                  <span className="text-slate-400">Μετρητά: <span className="text-white">{fmt(cash)}</span></span>
                  <span className="text-slate-400">Μετοχές: <span className="text-white">{fmt(holdingsValue(holdings, currentPrices))}</span></span>
                </div>
              </div>
              {flash && <div className={`text-xl font-black font-mono ${flash.startsWith("+") ? "text-emerald-400" : "text-rose-400"}`}>{flash}</div>}
            </div>
          </GlassCard>

          {/* News event */}
          <GlassCard className={`mb-4 ${positive ? "border-emerald-500/15" : "border-rose-500/20"}`}>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[10px] font-mono text-slate-500">{currentEvent.month}</span>
              <span className={`text-[10px] font-mono font-bold ${positive ? "text-emerald-400" : "text-rose-400"}`}>Μέσος {positive ? "+" : ""}{avgRet.toFixed(1)}%</span>
            </div>
            <div className="flex items-start gap-2 mb-3">
              <AlertTriangle size={14} className={`mt-0.5 shrink-0 ${positive ? "text-emerald-400" : "text-rose-400"}`} />
              <p className="text-slate-200 text-xs leading-relaxed">{currentEvent.headline}</p>
            </div>
            {/* Per-stock returns preview */}
            <div className="space-y-1 pt-2 border-t border-white/[0.06]">
              {scenario.stocks.map(s => {
                const r = currentEvent.returns[s.ticker] || 0;
                const isDead = r === -100;
                return (
                  <div key={s.ticker} className="flex items-center justify-between text-[10px] font-mono">
                    <span className="text-slate-400 flex items-center gap-1.5"><span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: s.color }} />{s.ticker}</span>
                    <span className={isDead ? "text-rose-500 font-bold" : r >= 0 ? "text-emerald-400" : "text-rose-400"}>{isDead ? "ΧΑΛΑΣΕ" : `${r >= 0 ? "+" : ""}${r.toFixed(1)}%`}</span>
                  </div>
                );
              })}
            </div>
          </GlassCard>

          <PrimaryBtn onClick={goToTrading}>Πήγαινε στις αγορές →</PrimaryBtn>
        </div>
      </div>
    );
  }

  /* TRADE PHASE — buy/sell individual stocks */
  const totalPending = Object.values(pendingTrades).reduce((a, b) => a + b, 0);
  const pendingBuys = Object.values(pendingTrades).filter(v => v > 0).reduce((a, b) => a + b, 0);
  const cashAfterPending = cash - pendingBuys;
  const canConfirm = Math.abs(totalPending) > 0.01 && cashAfterPending >= -0.01;

  return (
    <div className="h-full overflow-y-auto no-scrollbar pb-6">
      <TopBar title={scenario.title} onBack={() => setPhase("news")} onHome={goHome} />
      <div className="px-4">
        <div className="flex items-center gap-1.5 mb-3">
          {scenario.timeline.map((_, i) => (
            <div key={i} className={`h-1 flex-1 rounded-full transition-all ${i < turnIdx ? "bg-violet-500" : i === turnIdx ? "bg-violet-400" : "bg-white/[0.08]"}`} />
          ))}
        </div>

        <GlassCard className="mb-3">
          <div className="flex items-center justify-between mb-2">
            <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500">Διαθέσιμο</div>
            <div className="text-[10px] font-mono text-slate-500">{currentEvent.month}</div>
          </div>
          <div className="text-white font-mono text-2xl font-black">{fmt(cash)}</div>
          {pendingBuys > 0 && <div className="text-[10px] font-mono text-amber-300 mt-1">Μετά trades: {fmt(cashAfterPending)}</div>}
        </GlassCard>

        <div className="text-white text-sm font-semibold mb-2">Αγόρασε ή πούλησε μετοχές</div>
        <div className="space-y-2 mb-4">
          {scenario.stocks.map(s => {
            const price = currentPrices[s.ticker] || 0;
            const holding = holdings.find(h => h.ticker === s.ticker);
            const heldValue = holding ? holding.shares * price : 0;
            const pending = pendingTrades[s.ticker] || 0;
            const isBankrupt = price === 0;
            const nextRet = currentEvent.returns[s.ticker] || 0;
            return (
              <GlassCard key={s.ticker} className="!p-3">
                <div className="flex items-center gap-3 mb-2">
                  <TickerBadge label={s.ticker} color={s.color} size={36} />
                  <div className="flex-1 min-w-0">
                    <div className="text-white text-xs font-semibold truncate">{s.name}</div>
                    <div className="text-slate-500 text-[10px] font-mono">{s.ticker} · {fmt2(price)}{holding && <span className="text-slate-600"> · {holding.shares.toFixed(2)} μετοχές</span>}</div>
                  </div>
                  <div className="text-right">
                    <div className={`text-[10px] font-mono font-bold ${nextRet >= 0 ? "text-emerald-400" : "text-rose-400"}`}>{nextRet >= 0 ? "+" : ""}{nextRet.toFixed(1)}%</div>
                    {heldValue > 0 && <div className="text-[10px] font-mono text-slate-400 mt-0.5">Έχεις: {fmt(heldValue)}</div>}
                  </div>
                </div>
                {isBankrupt ? (
                  <div className="text-center text-[10px] font-mono text-rose-500 py-2">Καταρρεύθηκε — μη διαπραγματεύσιμη</div>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setTradeAmount(s.ticker, -Math.min(100, heldValue))}
                      disabled={heldValue <= 0}
                      className="px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-300 text-[11px] font-semibold disabled:opacity-30 hover:bg-amber-500/20 transition active:scale-95"
                    >Πούλησε €100</button>
                    <button
                      onClick={() => setTradeAmount(s.ticker, -heldValue)}
                      disabled={heldValue <= 0}
                      className="px-2 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-300 text-[10px] font-semibold disabled:opacity-30 hover:bg-amber-500/20 transition active:scale-95"
                    >Max</button>
                    <div className="flex-1 text-center">
                      {pending !== 0 ? (
                        <span className={`text-xs font-mono font-bold ${pending > 0 ? "text-sky-300" : "text-amber-300"}`}>{pending > 0 ? "+" : ""}{fmt(Math.abs(pending))}</span>
                      ) : <span className="text-[10px] font-mono text-slate-600">Καμία κίνηση</span>}
                    </div>
                    <button
                      onClick={() => setTradeAmount(s.ticker, Math.min(100, cash))}
                      disabled={cash < 100}
                      className="px-2 py-1.5 rounded-lg bg-sky-500/10 border border-sky-500/20 text-sky-300 text-[10px] font-semibold disabled:opacity-30 hover:bg-sky-500/20 transition active:scale-95"
                    >Max</button>
                    <button
                      onClick={() => setTradeAmount(s.ticker, 100)}
                      disabled={cash < 100}
                      className="px-3 py-1.5 rounded-lg bg-sky-500/10 border border-sky-500/20 text-sky-300 text-[11px] font-semibold disabled:opacity-30 hover:bg-sky-500/20 transition active:scale-95"
                    >Αγόρασε €100</button>
                  </div>
                )}
              </GlassCard>
            );
          })}
        </div>

        <PrimaryBtn onClick={applyTrades} className={!canConfirm ? "opacity-40 pointer-events-none" : ""}>
          {canConfirm ? `Επόμενος μήνας →` : "Κάνε μια κίνηση ή προχώρα"}
        </PrimaryBtn>
        <button onClick={() => { setPendingTrades({}); applyTrades(); }} className="w-full mt-2 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06] text-slate-400 text-xs font-semibold hover:bg-white/[0.06] transition">Προχώρα χωρίς κίνηση (hold)</button>
      </div>
    </div>
  );
}

/* ---- More ---- */
function MoreScreen({ goHome }: { goHome: () => void }) {
  const badges = [
    { icon: Star, label: "First Step", cls: "text-amber-300 bg-amber-500/10 border-amber-500/20" },
    { icon: TrendingUp, label: "Investor", cls: "text-sky-300 bg-sky-500/10 border-sky-500/20" },
    { icon: Zap, label: "Saver", cls: "text-emerald-300 bg-emerald-500/10 border-emerald-500/20" },
    { icon: BookOpen, label: "Analyst", cls: "text-violet-300 bg-violet-500/10 border-violet-500/20" },
    { icon: Award, label: "Crisis Survivor", cls: "text-rose-300 bg-rose-500/10 border-rose-500/20" },
  ];
  return (
    <div className="px-4 pb-24 overflow-y-auto h-full no-scrollbar">
      <div className="flex items-center justify-between pt-4 mb-4">
        <div className="text-white text-lg font-bold">Προφίλ</div>
        <div className="flex items-center gap-2">
          <HomeBackBtn onHome={goHome} />
          <button className="w-8 h-8 rounded-xl bg-white/[0.04] border border-white/[0.07] flex items-center justify-center"><Settings size={14} className="text-slate-400" /></button>
        </div>
      </div>

      <NeonCard>
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-600 to-purple-500 flex items-center justify-center text-xl font-black text-white shadow-[0_0_24px_rgba(124,58,237,0.45)]">Α</div>
          <div className="flex-1">
            <div className="text-white font-bold text-[15px]">Αλέξανδρος Π.</div>
            <div className="text-slate-500 text-[11px] font-mono">Level 12</div>
            <div className="mt-2">
              <div className="flex items-center justify-between text-[10px] font-mono mb-1"><span className="text-slate-500">XP Progress</span><span className="text-violet-400">2,450 / 6,000</span></div>
              <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden"><div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-purple-400 shadow-[0_0_8px_rgba(124,58,237,0.5)]" style={{ width: "41%" }} /></div>
            </div>
          </div>
        </div>
      </NeonCard>

      <div className="grid grid-cols-3 gap-2 mt-3">
        {[{ l: "Ημέρες σερί", v: "12" }, { l: "Συνολικό XP", v: "12,450" }, { l: "Προκλήσεις", v: "28" }].map(s => (
          <GlassCard key={s.l} className="!p-3 text-center">
            <div className="text-white font-bold text-base font-mono" style={{ textShadow: "0 0 12px rgba(167,139,250,0.3)" }}>{s.v}</div>
            <Label className="mt-1 text-center">{s.l}</Label>
          </GlassCard>
        ))}
      </div>

      <div className="flex items-center justify-between mt-4 mb-2"><Label>Επιτεύγματα</Label><button className="text-violet-400 text-[10px] font-semibold">Όλα</button></div>
      <div className="flex gap-3 flex-wrap">
        {badges.map(b => { const Icon = b.icon; return (
          <div key={b.label} className="flex flex-col items-center gap-1.5">
            <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center ${b.cls}`}><Icon size={20} /></div>
            <span className="text-[9px] text-slate-500 font-mono text-center w-14 leading-tight">{b.label}</span>
          </div>
        );})}
      </div>

      <Label className="mt-5 mb-2">Ρυθμίσεις</Label>
      {["Λογαριασμός", "Ειδοποιήσεις", "Ιδιωτικότητα", "Βοήθεια"].map(item => (
        <GlassCard key={item} className="mb-2 !py-3 flex items-center justify-between" onClick={() => {}} glow="violet">
          <span className="text-slate-300 text-sm">{item}</span><ChevronRight size={15} className="text-slate-600" />
        </GlassCard>
      ))}
    </div>
  );
}

/* ---- Goal ---- */
function GoalScreen({ onBack, goHome, goalName, setGoalName, goalTarget, setGoalTarget, goalSaved, goalProgress }: {
  onBack: () => void; goHome: () => void; goalName: string; setGoalName: (v: string) => void;
  goalTarget: number; setGoalTarget: (v: number) => void; goalSaved: number; goalProgress: number;
}) {
  const remaining = Math.max(0, goalTarget - goalSaved);

  return (
    <div className="h-full overflow-y-auto no-scrollbar pb-6">
      <TopBar title="Στόχος Αποταμίευσης" onBack={onBack} onHome={goHome} />
      <div className="px-4">
        <GlassCard className="!p-0 overflow-hidden mb-3">
          <div className="h-28 bg-gradient-to-br from-violet-900/50 via-purple-900/30 to-transparent flex items-center justify-center relative overflow-hidden">
            <div className="absolute inset-0 opacity-[0.05]" style={{ backgroundImage: "linear-gradient(rgba(167,139,250,1) 1px, transparent 1px), linear-gradient(90deg, rgba(167,139,250,1) 1px, transparent 1px)", backgroundSize: "20px 20px" }} />
            <Plane size={36} className="text-violet-300/80 relative z-10" />
          </div>
          <div className="p-4">
            <EditableText value={goalName} onChange={setGoalName} className="text-white font-bold text-base" />
            <div className="text-slate-500 text-[11px] mt-0.5 font-mono">
              €{goalSaved.toLocaleString()} από <EditableAmount value={goalTarget} onChange={setGoalTarget} className="text-slate-400 text-[11px]" />
            </div>
            <div className="h-1.5 rounded-full bg-white/[0.05] mt-3 overflow-hidden">
              <div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400 shadow-[0_0_8px_rgba(124,58,237,0.5)] transition-all duration-700" style={{ width: `${goalProgress}%` }} />
            </div>
            <div className="text-violet-400 text-xs font-bold mt-1 font-mono">{goalProgress}%</div>
          </div>
        </GlassCard>
        <div className="grid grid-cols-2 gap-2 mb-3">
          <GlassCard className="!p-3"><Label>Προθεσμία</Label><div className="text-white text-sm font-semibold mt-1 font-mono">30 Μαΐου 2025</div></GlassCard>
          <GlassCard className="!p-3"><Label>Υπολείπεται</Label><div className="text-white text-sm font-semibold mt-1 font-mono">€{remaining.toLocaleString()}</div></GlassCard>
          <GlassCard className="!p-3 col-span-2"><Label>Πρόταση AI</Label><p className="text-slate-400 text-xs leading-relaxed mt-1">Αν συνεχίσεις έτσι, θα πετύχεις τον στόχο 23 μέρες νωρίτερα.</p></GlassCard>
        </div>
      </div>
    </div>
  );
}

/* ---- News ---- */
function NewsScreen({ onBack, goHome, pulse, loading, error, reload }: {
  onBack: () => void; goHome: () => void; pulse: MarketPulse | null; loading: boolean; error: string | null; reload: () => void;
}) {
  return (
    <div className="h-full overflow-y-auto no-scrollbar pb-6">
      <TopBar
        title="Market Pulse"
        onBack={onBack}
        onHome={goHome}
        subtitle="Ζωντανή ανάλυση αγορών"
        right={<button onClick={reload} className="w-8 h-8 rounded-xl bg-white/[0.04] border border-white/[0.07] flex items-center justify-center hover:bg-white/[0.08] transition"><RefreshCw size={13} className={loading ? "animate-spin text-violet-400" : "text-slate-500"} /></button>}
      />
      <div className="px-4">
        <div className="flex items-center gap-1.5 text-[10px] text-emerald-400 font-mono mb-3"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_6px_rgba(52,211,153,0.8)]" /> LIVE · αναζήτηση στο διαδίκτυο</div>
        {loading && <GlassCard className="animate-pulse"><div className="h-3 w-3/4 bg-white/10 rounded mb-2" /><div className="h-3 w-1/2 bg-white/10 rounded" /></GlassCard>}
        {error && !loading && (
          <GlassCard className="border-rose-400/20 bg-rose-400/[0.03]">
            <div className="flex items-center gap-2 text-rose-300 text-sm font-semibold"><AlertTriangle size={14} /> Σφάλμα φόρτωσης</div>
            <div className="text-slate-500 text-[11px] mt-1">{error}</div>
            <GhostBtn className="mt-3" size="sm" onClick={reload}>Δοκίμασε ξανά</GhostBtn>
          </GlassCard>
        )}
        {pulse && !loading && <>
          <NeonCard className="mb-4">
            <Label className="mb-1.5">Σημερινό Κλίμα</Label>
            <p className="text-slate-200 text-[13px] leading-relaxed">{pulse.summary}</p>
          </NeonCard>
          <Label className="mb-2">Σημαντικότερα Νέα</Label>
          <div className="space-y-2">
            {(pulse.news || []).map((item, i) => (
              <GlassCard key={i}>
                <div className="flex items-start justify-between gap-2 mb-1.5"><div className="text-white text-[13px] font-semibold leading-snug flex-1">{item.headline}</div><SentimentBadge sentiment={item.sentiment} /></div>
                <p className="text-slate-400 text-xs leading-relaxed">{item.analysis}</p>
                {item.source && <div className="text-slate-600 text-[10px] mt-2 font-mono">Πηγή: {item.source}</div>}
              </GlassCard>
            ))}
          </div>
        </>}
        <div className="text-slate-700 text-[10px] text-center mt-5">Δεν αποτελεί επενδυτική συμβουλή.</div>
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
  const [bannerMsg, setBannerMsg] = useState<string | null>(null);
  const [activeCrisis, setActiveCrisis] = useState<CrisisScenario | null>(null);

  const [income, setIncome] = useState(2150);
  const expenses = 1230;
  const [goalName, setGoalName] = useState("Ταξίδι Ιαπωνία");
  const [goalTarget, setGoalTarget] = useState(2500);
  const goalSaved = 920;
  const goalProgress = Math.min(100, Math.round((goalSaved / Math.max(1, goalTarget)) * 100));

  const { pulse, loading: pulseLoading, error: pulseError, reload: reloadPulse } = useMarketPulse();

  const showBanner = (msg: string) => { setBannerMsg(msg); setTimeout(() => setBannerMsg(null), 2500); };
  const goHome = () => setScreen("home");

  const bannerEl = bannerMsg ? (
    <div className="mb-3 px-3 py-2.5 rounded-xl bg-violet-500/10 border border-violet-500/20 text-violet-200 text-[11px] font-medium flex items-center gap-2 shadow-[0_0_16px_rgba(124,58,237,0.15)]">
      <Check size={12} className="text-violet-400" /> {bannerMsg}
    </div>
  ) : null;

  const isMainTab = ["home", "explore", "coach", "investlab", "more"].includes(screen);

  const openSub = (target: string) => { if (isMainTab) setReturnTab(screen); setScreen(target); };
  const openScenario = (id: string) => { setActiveCrisis(crisisScenarios.find(c => c.id === id) || null); setScreen("crisis-detail"); };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 font-body" style={{ background: "#020308" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700;800&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap');
        .font-body { font-family: 'Inter', sans-serif; }
        .font-mono { font-family: 'JetBrains Mono', monospace; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        .line-clamp-2 { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
        .tabular-nums { font-variant-numeric: tabular-nums; }
        @keyframes ticker { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
      `}</style>

      {/* Page-level ambient */}
      <div className="fixed top-[-20%] left-[15%] w-[600px] h-[600px] rounded-full bg-violet-950/40 blur-[140px] pointer-events-none" />
      <div className="fixed bottom-[-15%] right-[10%] w-[500px] h-[500px] rounded-full bg-sky-950/30 blur-[120px] pointer-events-none" />

      {/* Phone frame */}
      <div
        className="relative w-[375px] h-[780px] rounded-[2.5rem] overflow-hidden"
        style={{
          background: "#070816",
          boxShadow: "0 0 0 1px rgba(124,58,237,0.18), 0 0 0 2px rgba(0,0,0,0.8), 0 50px 120px -20px rgba(0,0,0,0.95), inset 0 0 0 1px rgba(255,255,255,0.04)",
        }}
      >
        {/* Notch */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-28 h-6 bg-black rounded-b-2xl z-20" />
        {/* Inner phone glow rim */}
        <div className="absolute inset-0 rounded-[2.5rem] pointer-events-none z-10" style={{ boxShadow: "inset 0 0 60px rgba(124,58,237,0.04)" }} />
        {/* Background grid */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.025]" style={{ backgroundImage: "linear-gradient(rgba(167,139,250,1) 1px, transparent 1px), linear-gradient(90deg, rgba(167,139,250,1) 1px, transparent 1px)", backgroundSize: "32px 32px" }} />

        <div className="relative w-full h-full flex flex-col" style={{ background: "transparent" }}>
          <StatusBar />
          {isMainTab && <TickerTape />}

          <div className="flex-1 min-h-0 overflow-hidden">
            {screen === "landing" && <LandingScreen onStart={() => setScreen("home")} />}

            {screen === "home" && (
              <HomeScreen
                goToGoal={() => openSub("goal")} goToNews={() => openSub("news")}
                goToCoach={() => setScreen("coach")} goToCrisis={() => setScreen("crisis")}
                banner={bannerEl} income={income} setIncome={setIncome} expenses={expenses}
                goalName={goalName} setGoalName={setGoalName} goalTarget={goalTarget} setGoalTarget={setGoalTarget}
                goalSaved={goalSaved} goalProgress={goalProgress} autoSave={autoSave} setAutoSave={setAutoSave}
                onBell={() => showBanner("Δεν υπάρχουν νέες ειδοποιήσεις")}
              />
            )}

            {screen === "explore" && <ExploreScreen goHome={goHome} goToGoal={() => openSub("goal")} goToCrisis={() => openSub("crisis")} />}

            {screen === "coach" && (
              <CoachScreen goHome={goHome} pulse={pulse} pulseLoading={pulseLoading} income={income} expenses={expenses}
                goalName={goalName} goalTarget={goalTarget} goalSaved={goalSaved}
                holdingsData={holdings} goToCrisis={() => openSub("crisis")} />
            )}

            {screen === "investlab" && (
              <InvestLabScreen goHome={goHome} banner={bannerEl} showBanner={showBanner} pulse={pulse} pulseLoading={pulseLoading}
                goToNews={() => openSub("news")} goToCrisis={() => openSub("crisis")} />
            )}

            {screen === "more" && <MoreScreen goHome={goHome} />}

            {screen === "crisis" && <CrisisHubScreen goHome={goHome} onOpenScenario={openScenario} />}

            {screen === "crisis-detail" && activeCrisis && (
              <CrisisDetailScreen scenario={activeCrisis} onBack={() => setScreen("crisis")} goHome={goHome} />
            )}

            {screen === "goal" && (
              <GoalScreen onBack={() => setScreen(returnTab)} goHome={goHome}
                goalName={goalName} setGoalName={setGoalName}
                goalTarget={goalTarget} setGoalTarget={setGoalTarget}
                goalSaved={goalSaved} goalProgress={goalProgress} />
            )}

            {screen === "news" && (
              <NewsScreen onBack={() => setScreen(returnTab)} goHome={goHome}
                pulse={pulse} loading={pulseLoading} error={pulseError} reload={reloadPulse} />
            )}
          </div>

          {isMainTab && <BottomNav active={screen} onSelect={setScreen} />}
        </div>
      </div>
    </div>
  );
}
