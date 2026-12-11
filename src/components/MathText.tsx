import React from 'react';
import katex from 'katex';

interface MathTextProps {
  text: string;
  className?: string;
}

function renderInlineFormatted(segment: string, keyPrefix: string): React.ReactNode[] {
  // Support **bold** segments inside prose
  const boldParts = segment.split(/(\*\*[^*]+\*\*)/g);
  return boldParts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={`${keyPrefix}-b-${idx}`} className="font-semibold text-espresso">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={`${keyPrefix}-t-${idx}`}>{part}</React.Fragment>;
  });
}

export const MathText: React.FC<MathTextProps> = ({ text, className = '' }) => {
  // Split on $$...$$ or $...$
  const tokens = text.split(/(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g);

  return (
    <span className={className}>
      {tokens.map((token, idx) => {
        if (token.startsWith('$$') && token.endsWith('$$')) {
          const tex = token.slice(2, -2).trim();
          try {
            const html = katex.renderToString(tex, {
              displayMode: true,
              throwOnError: false,
            });
            return (
              <span
                key={idx}
                className="block my-1.5"
                dangerouslySetInnerHTML={{ __html: html }}
              />
            );
          } catch {
            return <span key={idx}>{token}</span>;
          }
        }
        if (token.startsWith('$') && token.endsWith('$')) {
          const tex = token.slice(1, -1).trim();
          try {
            const html = katex.renderToString(tex, {
              displayMode: false,
              throwOnError: false,
            });
            return (
              <span
                key={idx}
                className="inline-block align-baseline"
                dangerouslySetInnerHTML={{ __html: html }}
              />
            );
          } catch {
            return <span key={idx}>{token}</span>;
          }
        }
        return (
          <React.Fragment key={idx}>
            {renderInlineFormatted(token, `seg-${idx}`)}
          </React.Fragment>
        );
      })}
    </span>
  );
};

export const FormulaBox: React.FC<{ formula: string }> = ({ formula }) => {
  let html = '';
  try {
    html = katex.renderToString(formula, {
      displayMode: true,
      throwOnError: false,
    });
  } catch {
    html = formula;
  }

  return (
    <div
      className="rounded-2xl bg-cream-soft border border-border-warm px-4 py-2.5 text-espresso overflow-x-auto"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};
