import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import katex from 'katex';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(__dirname, '../src/data');

// Exact answer keys transcribed directly from the 3 PDF key tables:
// Part 1 (p. 17), Part 2 (p. 17), Part 3 (p. 18)
const EXPECTED_KEYS = {
  1: {
    history: ['A','B','C','A','B','B','B','B','C','B','B','A','C','B','A','B','B','C','A','C'],
    math:    ['C','C','C','C','C','B','C','A','C','B'],
  },
  2: {
    history: ['A','C','B','B','B','B','A','B','A','C','B','C','C','B','A','B','A','B','C','B'],
    math:    ['B','B','C','C','B','C','C','B','C','B'],
  },
  3: {
    history: ['C','B','B','A','A','A','B','B','B','B','B','B','B','A','B','B','A','B','A','B'],
    math:    ['C','C','C','B','C','C','D','B','C','C'],
  },
  4: {
    history: ['B','A','C','A','B','C','B','A','B','C','B','A','C','B','D','A','B','C','B','A'],
    math:    ['C','D','B','A','C','B','B','C','C','B'],
  },
  5: {
    history: ['A','C','B','A','D','B','C','B','A','C','B','C','A','D','B','B','A','C','B','D'],
    math:    ['B','B','C','D','C','B','C','C','A','B'],
  },
  6: {
    history: ['A','B','C','A','B','C','B','C','A','B','A','C','B','B','D','B','C','A','D','B'],
    math:    ['B','A','B','C','C','B','C','B','C','D'],
  },
  7: {
    history: ['A','B','C','A','A','B','B','A','B','C','A','C','B','B','A','A','C','B','C','A'],
    math:    ['B','C','C','B','B','C','C','D','C','C'],
  },
  8: {
    history: ['A','B','A','B','A','B','B','C','C','B','A','B','B','B','A','B','B','C','C','C'],
    math:    ['B','B','A','D','C','B','B','B','C','B'],
  },
  9: {
    history: ['A','C','A','A','A','B','A','A','A','B','A','A','C','B','B','B','A','A','B','A'],
    math:    ['C','B','C','A','B','C','B','A','B','A'],
  },
};

const errors = [];
const validOptionKeys = ['A', 'B', 'C', 'D'];
let katexChecks = 0;

function loadJson(filename) {
  const fullPath = path.join(dataDir, filename);
  const raw = fs.readFileSync(fullPath, 'utf8');
  return JSON.parse(raw);
}

function validateKatexInString(val, label) {
  const tokens = val.split(/(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g);
  for (const token of tokens) {
    if (token.startsWith('$$') && token.endsWith('$$')) {
      katexChecks++;
      try {
        katex.renderToString(token.slice(2, -2).trim(), {
          displayMode: true,
          throwOnError: true,
        });
      } catch (err) {
        errors.push(`KaTeX display error at ${label}: ${err.message} in ${token}`);
      }
    } else if (token.startsWith('$') && token.endsWith('$')) {
      katexChecks++;
      try {
        katex.renderToString(token.slice(1, -1).trim(), {
          displayMode: false,
          throwOnError: true,
        });
      } catch (err) {
        errors.push(`KaTeX inline error at ${label}: ${err.message} in ${token}`);
      }
    }
  }
}

function checkString(val, label, checkMath = false) {
  if (typeof val !== 'string' || val.trim().length === 0) {
    errors.push(`Empty or invalid string at ${label}`);
    return;
  }
  const hasControlChar = Array.from(val).some((ch) => {
    const code = ch.charCodeAt(0);
    return code < 32 && code !== 10 && code !== 13;
  });
  if (hasControlChar) {
    errors.push(`Control character found at ${label}: ${JSON.stringify(val)}`);
  }
  if (/TODO|FIXME|заглушка/i.test(val)) {
    errors.push(`Placeholder text found at ${label}`);
  }
  if (checkMath) {
    validateKatexInString(val, label);
  }
}

const historyAll = [
  ...loadJson('history-part1.json'),
  ...loadJson('history-part2.json'),
  ...loadJson('history-part3.json'),
];

const mathAll = [
  ...loadJson('math-part1.json'),
  ...loadJson('math-part2.json'),
  ...loadJson('math-part3.json'),
];

// Verify History
if (historyAll.length !== 9) {
  errors.push(`Expected 9 history variants, found ${historyAll.length}`);
}

const seenHistoryIds = new Set();
const seenContextIds = new Set();
let totalHistoryQuestions = 0;
let totalContexts = 0;

for (let v = 1; v <= 9; v++) {
  const variant = historyAll.find((item) => item.variant === v);
  if (!variant) {
    errors.push(`Missing history variant ${v}`);
    continue;
  }
  if (!Array.isArray(variant.contexts) || variant.contexts.length !== 2) {
    errors.push(`History variant ${v}: expected 2 contexts`);
  } else {
    variant.contexts.forEach((ctx, idx) => {
      totalContexts++;
      if (seenContextIds.has(ctx.id)) {
        errors.push(`Duplicate context id ${ctx.id}`);
      }
      seenContextIds.add(ctx.id);
      checkString(ctx.title, `history v${v} ctx${idx + 1} title`);
      checkString(ctx.text, `history v${v} ctx${idx + 1} text`);
      if (ctx.text.trim().length < 100) {
        errors.push(`History v${v} ctx${idx + 1} text suspiciously short (${ctx.text.length})`);
      }
    });
  }

  if (!Array.isArray(variant.questions) || variant.questions.length !== 20) {
    errors.push(`History variant ${v}: expected 20 questions, found ${variant.questions?.length}`);
    continue;
  }

  for (let qNum = 1; qNum <= 20; qNum++) {
    const q = variant.questions.find((item) => item.number === qNum);
    if (!q) {
      errors.push(`History variant ${v}: missing question ${qNum}`);
      continue;
    }
    totalHistoryQuestions++;
    if (seenHistoryIds.has(q.id)) {
      errors.push(`Duplicate history question id ${q.id}`);
    }
    seenHistoryIds.add(q.id);
    checkString(q.text, `history v${v} q${qNum} text`);

    for (const key of validOptionKeys) {
      checkString(q.options?.[key], `history v${v} q${qNum} option ${key}`);
    }
    if (!validOptionKeys.includes(q.correct)) {
      errors.push(`History v${v} q${qNum} invalid correct key: ${q.correct}`);
    }
    const expectedKey = EXPECTED_KEYS[v].history[qNum - 1];
    if (q.correct !== expectedKey) {
      errors.push(`History v${v} q${qNum} key mismatch: got ${q.correct}, expected ${expectedKey}`);
    }

    if (qNum >= 11 && qNum <= 15) {
      const ctx1 = variant.contexts?.[0];
      if (!ctx1 || q.contextId !== ctx1.id) {
        errors.push(`History v${v} q${qNum} should link to context 1 (${ctx1?.id}), got ${q.contextId}`);
      }
    } else if (qNum >= 16 && qNum <= 20) {
      const ctx2 = variant.contexts?.[1];
      if (!ctx2 || q.contextId !== ctx2.id) {
        errors.push(`History v${v} q${qNum} should link to context 2 (${ctx2?.id}), got ${q.contextId}`);
      }
    } else if (q.contextId) {
      errors.push(`History v${v} q${qNum} (single) unexpectedly has contextId ${q.contextId}`);
    }
  }
}

// Verify Math
if (mathAll.length !== 9) {
  errors.push(`Expected 9 math variants, found ${mathAll.length}`);
}

const seenMathIds = new Set();
let totalMathQuestions = 0;
let totalMathExplanations = 0;

for (let v = 1; v <= 9; v++) {
  const variant = mathAll.find((item) => item.variant === v);
  if (!variant) {
    errors.push(`Missing math variant ${v}`);
    continue;
  }
  if (!Array.isArray(variant.questions) || variant.questions.length !== 10) {
    errors.push(`Math variant ${v}: expected 10 questions, found ${variant.questions?.length}`);
    continue;
  }

  for (let idx = 0; idx < 10; idx++) {
    const qNum = 21 + idx;
    const q = variant.questions.find((item) => item.number === qNum);
    if (!q) {
      errors.push(`Math variant ${v}: missing question ${qNum}`);
      continue;
    }
    totalMathQuestions++;
    if (seenMathIds.has(q.id)) {
      errors.push(`Duplicate math question id ${q.id}`);
    }
    seenMathIds.add(q.id);
    checkString(q.text, `math v${v} q${qNum} text`, true);

    for (const key of validOptionKeys) {
      checkString(q.options?.[key], `math v${v} q${qNum} option ${key}`, true);
    }
    if (!validOptionKeys.includes(q.correct)) {
      errors.push(`Math v${v} q${qNum} invalid correct key: ${q.correct}`);
    }
    const expectedKey = EXPECTED_KEYS[v].math[idx];
    if (q.correct !== expectedKey) {
      errors.push(`Math v${v} q${qNum} key mismatch: got ${q.correct}, expected ${expectedKey}`);
    }

    const exp = q.explanation;
    if (!exp) {
      errors.push(`Math v${v} q${qNum} missing explanation`);
    } else {
      checkString(exp.topic, `math v${v} q${qNum} explanation.topic`, true);
      if (exp.formula) {
        checkString(exp.formula, `math v${v} q${qNum} explanation.formula`, false);
        katexChecks++;
        try {
          katex.renderToString(exp.formula, { displayMode: true, throwOnError: true });
        } catch (err) {
          errors.push(`KaTeX formula error at math v${v} q${qNum}: ${err.message}`);
        }
      }
      checkString(exp.logic, `math v${v} q${qNum} explanation.logic`, true);
      if (!Array.isArray(exp.steps) || exp.steps.length < 2) {
        errors.push(`Math v${v} q${qNum} explanation.steps must have at least 2 detailed steps`);
      } else {
        exp.steps.forEach((step, sIdx) => {
          checkString(step, `math v${v} q${qNum} explanation.steps[${sIdx}]`, true);
        });
        totalMathExplanations++;
      }
    }
  }
}

console.log('=== VERIFICATION SUMMARY ===');
console.log(`History variants: ${historyAll.length}/9`);
console.log(`History contexts: ${totalContexts}/18`);
console.log(`History questions: ${totalHistoryQuestions}/180`);
console.log(`Math variants: ${mathAll.length}/9`);
console.log(`Math questions: ${totalMathQuestions}/90`);
console.log(`Math explanations: ${totalMathExplanations}/90`);
console.log(`KaTeX formulas verified: ${katexChecks}`);
console.log(`Total questions verified: ${totalHistoryQuestions + totalMathQuestions}/270`);

if (errors.length > 0) {
  console.error('\nERRORS FOUND:');
  for (const err of errors) console.error(' - ' + err);
  process.exit(1);
} else {
  console.log('\nALL CHECKS PASSED 100%!');
}
