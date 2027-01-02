import { useEffect, useState } from "react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import type { Ticket, View } from "./data/routes";
import { Header, Footer } from "./components/Header";
import { Book } from "./views/Book";
import { Schedule } from "./views/Schedule";
import { CompanyView, TicketView, WhatsAppView } from "./views/Other";

const PATHS: Record<View, string> = {
  book: "/", schedule: "/schedule", ticket: "/ticket",
  whatsapp: "/whatsapp", company: "/company",
};
const viewFromPath = (path: string): View => {
  if (path === "/timetable") return "schedule"; // legacy link
  return (Object.entries(PATHS).find(([, p]) => p === path)?.[0] as View)
    ?? "book";
};

export default function App() {
  const [view, setView] = useState<View>(() =>
    viewFromPath(window.location.pathname));
  const [routeIdx, setRouteIdx] = useState(0);
  const [day, setDay] = useState(0);
  const [ticket, setTicket] = useState<Ticket | null>(() => {
    try {
      const raw = localStorage.getItem("sanga-ticket");
      return raw ? (JSON.parse(raw) as Ticket) : null;
    } catch { return null; }
  });
  const saveTicket = (t: Ticket) => {
    setTicket(t);
    try { localStorage.setItem("sanga-ticket", JSON.stringify(t)); }
    catch { /* ticket lives in session */ }
  };
  const [waIncoming, setWaIncoming] = useState<string | null>(null);
  const reduce = useReducedMotion();

  const navigate = (v: View) => {
    if (window.location.pathname !== PATHS[v]) {
      window.history.pushState(null, "", PATHS[v]);
    }
    setView(v);
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };

  useEffect(() => {
    const onPop = () => {
      setView(viewFromPath(window.location.pathname));
      window.scrollTo({ top: 0, behavior: "auto" });
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <Header view={view} onNavigate={navigate} />
      <main>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={view}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.3 }}>
            {view === "book" && (
              <Book routeIdx={routeIdx} day={day} ticket={ticket}
                onRoute={setRouteIdx} onDay={setDay} onTicket={saveTicket}
                onWhatsAppBook={(msg) => {
                  setWaIncoming(`${msg} · ${Date.now()}`);
                  navigate("whatsapp");
                }} />
            )}
            {view === "schedule" && <Schedule />}
            {view === "ticket" && <TicketView ticket={ticket} />}
            {view === "whatsapp" && (
              <WhatsAppView onTicket={saveTicket}
                incoming={waIncoming?.replace(/ · \d+$/, "") ?? null} />
            )}
            {view === "company" && <CompanyView ticket={ticket} />}
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer onNavigate={navigate} />
    </MotionConfig>
  );
}
