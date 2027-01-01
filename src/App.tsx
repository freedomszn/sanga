import { useState } from "react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import type { Ticket, View } from "./data/routes";
import { Header, Footer } from "./components/Header";
import { Book } from "./views/Book";
import { CompanyView, TicketView, WhatsAppView } from "./views/Other";

export default function App() {
  const [view, setView] = useState<View>("book");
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
    setView(v);
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };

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
