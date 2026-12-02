export function formatRupiah(amount: number): string {
  const rounded = Math.round(amount);
  const abs = Math.abs(rounded);
  const formatted = abs.toLocaleString('id-ID');
  return rounded < 0 ? `-Rp ${formatted}` : `Rp ${formatted}`;
}

export function formatAngka(amount: number): string {
  return Math.round(amount).toLocaleString('id-ID');
}

export function formatSingkat(amount: number): string {
  if (amount >= 1_000_000 && amount % 100_000 === 0) {
    const jt = amount / 1_000_000;
    return `${jt}jt`;
  }
  if (amount >= 1000 && amount % 1000 === 0) {
    return `${amount / 1000}rb`;
  }
  return formatAngka(amount);
}

/**
 * Parses Indonesian Rupiah shorthand or formatted numbers:
 * "100rb" -> 100000, "2,5rb" -> 2500, "20.000" -> 20000, "100k" -> 100000, "1jt" -> 1000000
 */
export function parseRupiahInput(raw: string): number {
  if (!raw) return 0;
  let cleaned = raw.trim().toLowerCase();
  cleaned = cleaned.replace(/^rp\.?\s*/i, '').replace(/\s+/g, '');

  if (!cleaned) return 0;

  const multiplierMatch = cleaned.match(/^([0-9.,]+)(rb|ribu|k|jt|juta)$/);
  if (multiplierMatch) {
    const numPart = multiplierMatch[1];
    const unit = multiplierMatch[2];
    const multiplier = unit === 'jt' || unit === 'juta' ? 1_000_000 : 1_000;

    // Handle "2.5rb" or "2,5rb" vs "1.000rb"
    let normalized = numPart;
    if (/^\d{1,3}(\.\d{3})+$/.test(numPart)) {
      normalized = numPart.replace(/\./g, '');
    } else {
      normalized = numPart.replace(/,/g, '.');
    }

    const parsed = parseFloat(normalized);
    return Number.isFinite(parsed) ? Math.round(parsed * multiplier) : 0;
  }

  // Pure numeric string possibly with Indonesian thousand dots or commas
  const digitsOnly = cleaned.replace(/[^0-9]/g, '');
  if (!digitsOnly) return 0;
  const value = parseInt(digitsOnly, 10);
  return Number.isFinite(value) ? value : 0;
}

export interface ParsedItemEntry {
  name: string;
  price: number;
  qty: number;
}

function capitalizeWords(text: string): string {
  return text
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

const STOPWORDS = new Set(['beli', 'tambah', 'dan', 'plus', 'sama', 'terus', 'bayar']);

/**
 * Parses natural cashier text such as:
 * "Beli garam 5rb gula 20rb jajan 32rb telur 25rb"
 * "2x garam 5rb, gula 20.000"
 * "15000"
 */
export function parseSmartItemsInput(input: string): ParsedItemEntry[] {
  const text = input.trim();
  if (!text) return [];

  // Match optional qty + price tokens: e.g. "5rb", "20.000", "2,5rb", "100k", "15000"
  const priceTokenRegex = /(?:rp\.?\s*)?(\d+(?:[.,]\d+)*)\s*(rb|ribu|k|jt|juta)?(?=\s|$|,|;|\+|\n)/gi;
  const results: ParsedItemEntry[] = [];

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = priceTokenRegex.exec(text)) !== null) {
    const fullPriceToken = match[0];
    const matchStart = match.index;

    // Check if this number is actually a quantity prefix like "2x" or "2*"
    const afterChar = text.slice(matchStart + fullPriceToken.length, matchStart + fullPriceToken.length + 1);
    if ((afterChar === 'x' || afterChar === 'X' || afterChar === '*') && !match[2]) {
      continue;
    }

    const rawBefore = text.slice(lastIndex, matchStart);
    lastIndex = matchStart + fullPriceToken.length;

    const price = parseRupiahInput(fullPriceToken);
    if (price <= 0) continue;

    // Extract qty like "2x" or "x2" from segment before price
    let qty = 1;
    let nameSegment = rawBefore.replace(/^[\s,;+&-]+|[\s,;+&-]+$/g, '');

    const qtyPrefixMatch = nameSegment.match(/(?:^|\s)(\d+)\s*[x*]\s*/i);
    if (qtyPrefixMatch) {
      const parsedQty = parseInt(qtyPrefixMatch[1], 10);
      if (parsedQty > 0 && parsedQty < 1000) {
        qty = parsedQty;
        nameSegment = nameSegment.replace(qtyPrefixMatch[0], ' ').trim();
      }
    } else {
      const qtySuffixMatch = nameSegment.match(/\s*[x*]\s*(\d+)$/i);
      if (qtySuffixMatch) {
        const parsedQty = parseInt(qtySuffixMatch[1], 10);
        if (parsedQty > 0 && parsedQty < 1000) {
          qty = parsedQty;
          nameSegment = nameSegment.slice(0, qtySuffixMatch.index).trim();
        }
      }
    }

    // Strip leading conversational filler words ("beli", "dan", etc.)
    const words = nameSegment.split(/\s+/).filter(Boolean);
    while (words.length > 0 && STOPWORDS.has(words[0].toLowerCase())) {
      words.shift();
    }

    const finalName = words.length > 0 ? capitalizeWords(words.join(' ')) : '';

    results.push({
      name: finalName,
      price,
      qty,
    });
  }

  return results;
}
