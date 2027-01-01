import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import { springSoft } from "./lib/motion";
import Lenis from "lenis";
import { nextDeparture, type Ticket, type View } from "./data/routes";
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
    catch { /* storage unavailable; ticket lives in session */ }
  };
  const [waIncoming, setWaIncoming] = useState<string | null>(null);
  const reduce = useReducedMotion();

  /* Lenis smooth scrolling, off under prefers-reduced-motion. */
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.09 });
    let raf = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); lenis.destroy(); };
  }, []);

  const menuNext = useMemo(() => {
    const n = nextDeparture(routeIdx);
    return `Next bus ${n.time} to ${n.route.short} · Uyo`;
  }, [routeIdx]);

  const navigate = (v: View) => {
    setView(v);
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <MotionConfig reducedMotion="user">
      <Header view={view} menuNext={menuNext} onNavigate={navigate} />
      <main>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={view}
            initial={{ opacity: 0, y: reduce ? 0 : 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduce ? 0 : -10 }}
            transition={reduce ? { duration: 0 } : springSoft}>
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
