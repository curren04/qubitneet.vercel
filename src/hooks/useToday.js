import { useEffect, useState } from "react";
import { todayIST } from "@/lib/istTime";

// Current Asia/Kolkata date; re-evaluated every minute and when the app is reopened or refocused.
export default function useToday() {
  const [today, setToday] = useState(() => todayIST());
  useEffect(() => {
    const update = () => setToday(todayIST());
    const timer = window.setInterval(update, 60000);
    document.addEventListener("visibilitychange", update);
    window.addEventListener("focus", update);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
      window.removeEventListener("focus", update);
    };
  }, []);
  return today;
}