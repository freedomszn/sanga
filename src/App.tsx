import { useEffect, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { hashToPage, pageToHash, type Page } from "./lib/nav";
import { Book } from "./views/Book";
import { Home } from "./views/Home";
import { RouteDetails } from "./views/RouteDetails";
import { Routes } from "./views/Routes";
import { Tickets } from "./views/Tickets";
import { TravelInformation } from "./views/TravelInformation";

export default function App() {
  const [page, setPage] = useState<Page>(() => hashToPage(location.hash));

  useEffect(() => {
    const onHash = () => setPage(hashToPage(location.hash));
    addEventListener("hashchange", onHash);
    return () => removeEventListener("hashchange", onHash);
  }, []);

  function go(next: Page) {
    const hash = pageToHash(next);
    if (location.hash === hash) setPage(next);
    else location.hash = hash;
    window.scrollTo({ top: 0 });
  }

  const key = pageToHash(page);
  return (
    <MotionConfig reducedMotion="user">
      <Header page={page} go={go} />
      <AnimatePresence mode="wait">
        <motion.div
          key={key}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        >
          {page.name === "home" && <Home go={go} />}
          {page.name === "routes" && <Routes go={go} />}
          {page.name === "route" && <RouteDetails id={page.id} go={go} />}
          {page.name === "book" && <Book routeId={page.routeId} go={go} />}
          {page.name === "tickets" && <Tickets go={go} />}
          {page.name === "info" && <TravelInformation go={go} />}
        </motion.div>
      </AnimatePresence>
      <Footer go={go} />
    </MotionConfig>
  );
}
