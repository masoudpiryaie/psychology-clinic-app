import { Badge } from "@/components/ui/badge";

export function SectionHeading({ kicker, title, description }: { kicker?: string; title: string; description?: string }) {
  return (
    <div className="mb-5 space-y-3 md:mb-8">
      {kicker ? <Badge variant="mint">{kicker}</Badge> : null}
      <h2 className="text-2xl font-black tracking-tight md:text-4xl">{title}</h2>
      {description ? <p className="max-w-2xl text-sm leading-7 text-muted-foreground md:text-base">{description}</p> : null}
    </div>
  );
}
