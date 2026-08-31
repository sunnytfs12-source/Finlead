// utils.js or anywhere
export function extractFinancial(text) {
    if (!text) return { raw: null, usdMillions: 0, currency: 'USD', originalValue: 0 };

    const lowerText = text.toLowerCase();

    // Master regex that captures: [optional currency] [number] [unit] [optional context]
    const masterPattern = /(\$|£|€|¥|usd|gbp|eur)\s*([\d,.]+)\s*(trillion|billion|million|bn|m|tn)/gi;

    let match = masterPattern.exec(lowerText);
    if (!match) {
        // Fallback: try without currency symbol first
        const fallback = /(?:aum|assets|revenue|managing)[\s:]*\s*\$?\s*([\d,.]+)\s*(trillion|billion|million|bn|m|tn)/i.exec(text);
        if (!fallback) return { raw: null, usdMillions: 0, currency: 'USD', originalValue: 0 };
        match = ['$', fallback[1], fallback[2]]; // fake match array
    }

    const rawSymbol = match[1].toUpperCase();
    let currency = 'USD';
    if (['£', 'GBP'].includes(rawSymbol)) currency = 'GBP';
    else if (['€', 'EUR'].includes(rawSymbol)) currency = 'EUR';
    else if (['¥', 'JPY'].includes(rawSymbol)) currency = 'JPY';
    else currency = 'USD';

    // Clean number (handle commas and dots)
    let num = parseFloat(match[2].replace(/,/g, '').replace(/\s/g, ''));

    // Handle unit
    const unit = match[3].toLowerCase();
    if (unit.includes('trillion') || unit.includes('tn')) num *= 1_000_000;
    else if (unit.includes('billion') || unit.includes('bn') || unit.includes('b')) num *= 1_000;
    // million → ×1

    // Current approximate exchange rates (July 2025)
    const rates = { USD: 1, GBP: 1.33, EUR: 1.09, JPY: 0.0067 };
    const usdMillions = Math.round(num * (rates[currency] || 1));

    return {
        raw: match[0],                    // exact text found
        usdMillions: usdMillions,         // converted to USD millions
        originalValue: num,               // original number before unit
        originalUnit: unit.includes('trillion') ? 'trillion' : 
                      unit.includes('billion') || unit.includes('bn') ? 'billion' : 'million',
        currency: currency,               // detected currency
        currencySymbol: rawSymbol === 'USD' ? '$' : 
                        rawSymbol === 'GBP' ? '£' : 
                        rawSymbol === 'EUR' ? '€' : 
                        rawSymbol === 'JPY' ? '¥' : '$',
        confidence: 'high'
    };
}