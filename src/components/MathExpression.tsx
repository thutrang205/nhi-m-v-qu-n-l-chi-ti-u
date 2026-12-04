import { useMemo } from "react";
import katex from "katex";

interface MathExpressionProps {
  latex: string;
  displayMode?: boolean;
  className?: string;
}

export function MathExpression({
  latex,
  displayMode = false,
  className = "",
}: MathExpressionProps) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode,
        throwOnError: false,
        strict: false,
      });
    } catch {
      return latex;
    }
  }, [latex, displayMode]);

  return (
    <span
      className={`inline-block align-middle ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
