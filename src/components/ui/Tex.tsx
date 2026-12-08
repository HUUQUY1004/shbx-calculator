import { useMemo } from "react";
import { renderTex } from "@/lib/tex";

interface TexProps {
  tex: string;
  display?: boolean;
  className?: string;
}

export function Tex({ tex, display = false, className }: TexProps) {
  const html = useMemo(() => renderTex(tex, display), [tex, display]);
  const Tag = display ? "div" : "span";
  return <Tag className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}
