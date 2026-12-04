// Deterministic mathematical validation for equations, solutions, and constraints

export interface LinearEquationCoeffs {
  a: number;
  b: number;
  c: number;
}

/**
 * Parses a linear equation string in variables x and y into canonical form: a*x + b*y = c.
 * Accepts variations like:
 * - "2x + 3y = 210"
 * - "3y + 2x = 210"
 * - "210 = 2x + 3y"
 * - "2*x + 3*y = 210"
 * - "x + y = 4"
 * - "2x + 3y - 210 = 0"
 */
export function parseLinearEquation(rawInput: string): LinearEquationCoeffs | null {
  if (!rawInput || typeof rawInput !== "string") return null;

  // Normalize unicode minus, whitespace, multiplication symbols, Vietnamese comma decimal
  let normalized = rawInput
    .trim()
    .toLowerCase()
    .replace(/−|–/g, "-")
    .replace(/×|·|\*/g, "")
    .replace(/,/g, ".")
    .replace(/\s+/g, "");

  if (!normalized.includes("=")) return null;
  // Reject inequalities when expecting strict equality
  if (normalized.includes("<") || normalized.includes(">")) return null;

  const sides = normalized.split("=");
  if (sides.length !== 2 || !sides[0] || !sides[1]) return null;

  const parseSide = (expr: string): { a: number; b: number; k: number } | null => {
    // Reject invalid characters
    if (!/^[0-9xy.+\-]+$/.test(expr)) return null;

    // Ensure leading sign for tokenization
    const signed = expr[0] === "+" || expr[0] === "-" ? expr : `+${expr}`;
    const terms = signed.match(/[+-][^+-]+/g);
    if (!terms) return null;

    // Reconstruct check to make sure nothing was skipped
    if (terms.join("") !== signed) return null;

    let a = 0;
    let b = 0;
    let k = 0;

    for (const term of terms) {
      if (term.endsWith("x")) {
        const coeffStr = term.slice(0, -1);
        if (coeffStr === "+" || coeffStr === "") a += 1;
        else if (coeffStr === "-") a -= 1;
        else {
          const val = Number(coeffStr);
          if (!Number.isFinite(val)) return null;
          a += val;
        }
      } else if (term.endsWith("y")) {
        const coeffStr = term.slice(0, -1);
        if (coeffStr === "+" || coeffStr === "") b += 1;
        else if (coeffStr === "-") b -= 1;
        else {
          const val = Number(coeffStr);
          if (!Number.isFinite(val)) return null;
          b += val;
        }
      } else {
        const val = Number(term);
        if (!Number.isFinite(val)) return null;
        k += val;
      }
    }

    return { a, b, k };
  };

  const left = parseSide(sides[0]);
  const right = parseSide(sides[1]);
  if (!left || !right) return null;

  // Move variables to left, constants to right: (left.a - right.a)x + (left.b - right.b)y = right.k - left.k
  return {
    a: left.a - right.a,
    b: left.b - right.b,
    c: right.k - left.k,
  };
}

/**
 * Checks whether an entered equation is mathematically equivalent to target a*x + b*y = c
 * (allowing scalar multiples like -2x - 3y = -210 or 4x + 6y = 420, or swapping sides).
 */
export function isEquivalentLinearEquation(
  input: string,
  target: LinearEquationCoeffs
): { match: boolean; scaledByThousand?: boolean } {
  const parsed = parseLinearEquation(input);
  if (!parsed) return { match: false };

  const eps = 1e-6;
  const checkMultiple = (a: number, b: number, c: number, t: LinearEquationCoeffs): boolean => {
    let ratio: number | null = null;
    if (Math.abs(t.a) > eps) {
      ratio = a / t.a;
    } else if (Math.abs(t.b) > eps) {
      ratio = b / t.b;
    } else if (Math.abs(t.c) > eps) {
      ratio = c / t.c;
    }
    if (ratio === null || Math.abs(ratio) < eps) return false;

    return (
      Math.abs(a - ratio * t.a) < eps &&
      Math.abs(b - ratio * t.b) < eps &&
      Math.abs(c - ratio * t.c) < eps
    );
  };

  if (checkMultiple(parsed.a, parsed.b, parsed.c, target)) {
    return { match: true };
  }

  // Helpful hint check if student wrote 210000 instead of 210 when x, y are in thousand VND
  if (
    checkMultiple(parsed.a, parsed.b, parsed.c, {
      a: target.a,
      b: target.b,
      c: target.c * 1000,
    })
  ) {
    return { match: false, scaledByThousand: true };
  }

  return { match: false };
}

/**
 * Checks if two entered equations match a target 2-equation system in either order.
 */
export function checkEquationSystem(
  eq1Input: string,
  eq2Input: string,
  target1: LinearEquationCoeffs,
  target2: LinearEquationCoeffs
): {
  valid: boolean;
  eq1Ok: boolean;
  eq2Ok: boolean;
  scaledWarning: boolean;
} {
  const r11 = isEquivalentLinearEquation(eq1Input, target1);
  const r12 = isEquivalentLinearEquation(eq1Input, target2);
  const r21 = isEquivalentLinearEquation(eq2Input, target1);
  const r22 = isEquivalentLinearEquation(eq2Input, target2);

  if (r11.match && r22.match) {
    return { valid: true, eq1Ok: true, eq2Ok: true, scaledWarning: false };
  }
  if (r12.match && r21.match) {
    return { valid: true, eq1Ok: true, eq2Ok: true, scaledWarning: false };
  }

  const scaledWarning = Boolean(
    r11.scaledByThousand || r12.scaledByThousand || r21.scaledByThousand || r22.scaledByThousand
  );

  return {
    valid: false,
    eq1Ok: r11.match || r12.match,
    eq2Ok: r21.match || r22.match,
    scaledWarning,
  };
}

/**
 * Parses numeric input supporting Vietnamese comma decimals ("1,5" -> 1.5) and spaces.
 */
export function parseNumericInput(raw: string): number | null {
  if (!raw || typeof raw !== "string") return null;
  const cleaned = raw.trim().replace(/\./g, (m, offset, str) => {
    // If pattern looks like thousand separator e.g. 50.000, strip dot; if decimal e.g. 1.5, keep dot
    const after = str.slice(offset + 1);
    return after.length === 3 && /^\d{3}$/.test(after) ? "" : m;
  }).replace(/,/g, ".").replace(/\s+/g, "");
  if (!/^-?\d+(\.\d+)?$/.test(cleaned)) return null;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
}

export function approxEqual(a: number, b: number, epsilon = 1e-4): boolean {
  return Math.abs(a - b) <= epsilon;
}

/**
 * Checks Mission 4 cost condition allowing either `50x + 90y = 300` or `50x + 90y <= 300`
 */
export function checkBudgetConditionInput(rawInput: string): {
  valid: boolean;
  scaledWarning?: boolean;
} {
  const cleaned = rawInput
    .trim()
    .toLowerCase()
    .replace(/−|–/g, "-")
    .replace(/×|·|\*/g, "")
    .replace(/,/g, ".")
    .replace(/≤/g, "<=")
    .replace(/≥/g, ">=")
    .replace(/\s+/g, "");

  if (cleaned.includes("<=")) {
    const asEq = cleaned.replace("<=", "=");
    const res = isEquivalentLinearEquation(asEq, { a: 50, b: 90, c: 300 });
    return { valid: res.match, scaledWarning: res.scaledByThousand };
  }
  const eqRes = isEquivalentLinearEquation(cleaned, { a: 50, b: 90, c: 300 });
  return { valid: eqRes.match, scaledWarning: eqRes.scaledByThousand };
}
