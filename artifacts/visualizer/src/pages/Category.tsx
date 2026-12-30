import { Link, useParams } from "wouter";
import { ChevronRight, Home } from "lucide-react";
import { categoryForPath, CONTENT_CATEGORIES } from "@/data/content/categories";
import ContentCatalog from "@/components/ContentCatalog";
import NotFound from "./not-found";

export default function Category() {
  const params = useParams<{ cat: string }>();
  const category = categoryForPath(params.cat ?? "");
  if (!category) return <NotFound />;
  const config = CONTENT_CATEGORIES[category];
  return <div className="max-w-5xl mx-auto space-y-4 sm:space-y-6">
    <nav aria-label="현재 위치" className="flex items-center gap-1.5 text-sm text-muted-foreground">
      <Link href="/" className="flex items-center gap-1"><Home size={13}/>홈</Link><ChevronRight size={13}/><span aria-current="page">{config.label}</span>
    </nav>
    <header className="space-y-2">
      <h1 className={`text-2xl sm:text-3xl font-bold ${config.color}`}>{config.label}</h1>
      <p className="text-sm leading-relaxed text-muted-foreground">{config.description}</p>
    </header>
    <ContentCatalog key={category} category={category}/>
  </div>;
}
