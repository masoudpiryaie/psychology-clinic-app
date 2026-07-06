export type CalendarView = "day" | "week" | "month";

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function getCalendarRange(view: CalendarView, value?: string) {
  const base = value ? new Date(`${value}T00:00:00`) : new Date();
  const start = startOfDay(base);
  let end: Date;

  if (view === "week") {
    const day = start.getDay();
    const diffToMonday = day === 0 ? -6 : 1 - day;
    start.setDate(start.getDate() + diffToMonday);
    end = new Date(start);
    end.setDate(start.getDate() + 7);
  } else if (view === "month") {
    start.setDate(1);
    end = new Date(start.getFullYear(), start.getMonth() + 1, 1);
  } else {
    end = new Date(start);
    end.setDate(start.getDate() + 1);
  }

  return { start, end };
}

export function toDateInputValue(date = new Date()) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}
