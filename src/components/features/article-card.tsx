import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export function ArticleCard({ post }: { post: any }) {
  return (
    <Link href={`/blog/${post.slug}`}>
      <Card className="group h-full glass-card transition hover:-translate-y-1 hover:shadow-glass">
        <CardContent className="p-5">
          <Badge variant="mint">{post.blog_categories?.name || "سلامت روان"}</Badge>
          <h3 className="mt-4 line-clamp-2 text-lg font-black leading-7">{post.title}</h3>
          <p className="mt-3 line-clamp-3 text-sm leading-7 text-muted-foreground">{post.excerpt}</p>
          <div className="mt-5 flex items-center gap-2 text-sm font-semibold text-primary">
            خواندن مقاله <ArrowLeft className="h-4 w-4 transition group-hover:-translate-x-1" />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
