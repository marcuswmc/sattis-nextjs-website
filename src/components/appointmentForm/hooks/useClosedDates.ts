import { useCallback, useEffect, useRef, useState } from "react";
import { addMonths, format, startOfMonth } from "date-fns";

/**
 * Dias fechados de um profissional, pedidos à API mês a mês.
 * O calendário mostra dias dos meses vizinhos, por isso carrega também o anterior e o seguinte.
 */
export function useClosedDates(professionalId: string, month: Date) {
  // "yyyy-MM" → dias fechados, só do profissional atual
  const [closedByMonth, setClosedByMonth] = useState<Record<string, Set<string>>>({});
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const loaded = useRef<{ professionalId: string; months: Set<string> }>({
    professionalId: "",
    months: new Set(),
  });

  const visibleMonth = format(month, "yyyy-MM");

  useEffect(() => {
    if (!professionalId) return;

    if (loaded.current.professionalId !== professionalId) {
      loaded.current = { professionalId, months: new Set() };
      setClosedByMonth({});
    }
    const cache = loaded.current;
    setFailed(false);

    const currentMonth = format(new Date(), "yyyy-MM");
    const first = startOfMonth(new Date(`${visibleMonth}-01T00:00:00`));
    const wanted = [-1, 0, 1]
      .map((offset) => format(addMonths(first, offset), "yyyy-MM"))
      .filter((m) => m >= currentMonth && !cache.months.has(m));

    wanted.forEach(async (m) => {
      cache.months.add(m); // evita pedidos repetidos
      try {
        const params = new URLSearchParams({ professionalId, month: m });
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/availability/days?${params}`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data: { closedDates: string[] } = await response.json();
        if (loaded.current !== cache) return; // entretanto mudou de profissional
        setClosedByMonth((prev) => ({ ...prev, [m]: new Set(data.closedDates) }));
      } catch (error) {
        console.error("Erro ao buscar os dias fechados:", error);
        cache.months.delete(m);
        if (loaded.current === cache && m === visibleMonth) setFailed(true);
      }
    });
  }, [professionalId, visibleMonth, attempt]);

  /** Dias passados, fechados, ou de um mês ainda por carregar. */
  const isDateDisabled = useCallback(
    (date: Date) => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (date < today) return true;
      const day = format(date, "yyyy-MM-dd");
      return closedByMonth[day.slice(0, 7)]?.has(day) ?? true;
    },
    [closedByMonth]
  );

  return {
    isDateDisabled,
    loading: !closedByMonth[visibleMonth] && !failed,
    failed,
    retry: useCallback(() => setAttempt((n) => n + 1), []),
  };
}
