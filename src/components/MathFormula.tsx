import { useMemo } from 'react';
import katex from 'katex';

interface MathFormulaProps {
  latex: string;
  display?: boolean;
  className?: string;
}

export function MathFormula({ latex, display = false, className = '' }: MathFormulaProps) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode: display,
        throwOnError: false,
        strict: false,
      });
    } catch {
      return '';
    }
  }, [latex, display]);

  if (!html) {
    return (
      <code dir="ltr" className={`font-mono text-sm ${className}`}>
        {latex}
      </code>
    );
  }

  return (
    <span
      dir="ltr"
      className={`${display ? 'math-block-ltr block' : 'math-ltr'} ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
