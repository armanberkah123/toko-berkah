import type { CalcOperator, CalcToken } from '../types';
import { formatAngka } from './currency';

export function isOperator(token: CalcToken): token is CalcOperator {
  return token === '+' || token === '-' || token === '×';
}

/**
 * Safely evaluates an arithmetic token array with standard precedence (× before + and -).
 */
export function evaluateTokens(tokens: CalcToken[]): number {
  if (tokens.length === 0) return 0;

  // Drop trailing operator if present
  const clean = isOperator(tokens[tokens.length - 1])
    ? tokens.slice(0, -1)
    : [...tokens];

  if (clean.length === 0) return 0;

  // Pass 1: Multiplication
  const afterMul: CalcToken[] = [];
  let i = 0;
  while (i < clean.length) {
    const token = clean[i];
    if (token === '×' && afterMul.length > 0 && i + 1 < clean.length) {
      const left = afterMul.pop();
      const right = clean[i + 1];
      if (typeof left === 'number' && typeof right === 'number') {
        afterMul.push(left * right);
        i += 2;
        continue;
      }
    }
    afterMul.push(token);
    i += 1;
  }

  // Pass 2: Addition and Subtraction
  let result = typeof afterMul[0] === 'number' ? afterMul[0] : 0;
  for (let j = 1; j < afterMul.length; j += 2) {
    const op = afterMul[j];
    const val = afterMul[j + 1];
    if (typeof val !== 'number') break;
    if (op === '+') result += val;
    else if (op === '-') result -= val;
  }

  return Math.max(0, Math.round(result));
}

export function formatTokensExpression(tokens: CalcToken[], currentDigits: string): string {
  const parts = tokens.map((token) =>
    typeof token === 'number' ? formatAngka(token) : token
  );
  if (currentDigits) {
    parts.push(formatAngka(Number(currentDigits)));
  }
  return parts.join(' ');
}
