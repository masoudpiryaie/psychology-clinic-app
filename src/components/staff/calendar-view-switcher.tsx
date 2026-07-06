import Link from "next/link";
import { CalendarView, toDateInputValue } from "@/lib/date-range";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function CalendarViewSwitcher({ basePath, view, date }: { basePath: string; view: CalendarView; date?: string }) {
  const currentDate = date || toDateInputValue();
  const views: Array<{ value: CalendarView; label: string }> = [
    { value: "day", label: "روزانه" },
    { value: "week", label: "هفتگی" },
    { value: "month", label: "ماهیانه" }
  ];

  return (
    <div className="flex flex-col gap-3 rounded-3xl bg-white/70 p-4 dark:bg-white/5 md:flex-row md:items-center md:justify-between">
      <div className="flex flex-wrap gap-2">
        {views.map((item) => (
          <Button key={item.value} asChild size="sm" variant={view === item.value ? "default" : "outline"}>
            <Link href={`${basePath}?view=${item.value}&date=${currentDate}`}>{item.label}</Link>
          </Button>
        ))}
      </div>
      <form action={basePath} className="flex gap-2">
        <input type="hidden" name="view" value={view} />
        <Input type="date" name="date" defaultValue={currentDate} />
        <Button type="submit" size="sm" variant="soft">نمایش</Button>
      </form>
    </div>
  );
}
