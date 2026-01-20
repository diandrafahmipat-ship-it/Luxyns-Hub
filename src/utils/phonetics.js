export const PHONETIC_MAP = {
    'A': 'Ayam',
    'B': 'Bebek',
    'C': 'Cicak',
    'D': 'Domba',
    'E': 'Elang',
    'F': 'Feri',
    'G': 'Gajah',
    'H': 'Harimau',
    'I': 'Ikan',
    'J': 'Jangkrik',
    'K': 'Kambing',
    'L': 'Lalat',
    'M': 'Monyet',
    'N': 'Nyamuk',
    'O': 'Onta',
    'P': 'Panda',
    'Q': 'Qari',
    'R': 'Rusa',
    'S': 'Sapi',
    'T': 'Tikus',
    'U': 'Udang',
    'V': 'Vespa',
    'W': 'Wortel',
    'X': 'X-ray',
    'Y': 'Yoyo',
    'Z': 'Zebra'
};

/**
 * Transforms text to phonetic representation if enabled.
 * Only transforms single letters (case insensitive) that match keys in PHONETIC_MAP.
 * e.g. "A" -> "Ayam", "1. B" -> "1. Bebek", "Ayam" -> "Ayam" (unchanged)
 * 
 * @param {string} text 
 * @param {boolean} enabled 
 * @param {Object} [customMap] - Optional custom mapping for A-Z
 * @returns {string}
 */
export function getTextToSpeak(text, enabled, customMap = {}) {
    if (!enabled || !text) return text;

    // Merge default map with custom map (custom overrides default)
    const mapToUse = { ...PHONETIC_MAP, ...customMap };

    return text.split(/(\b[a-zA-Z]\b)/).map(part => {
        const key = part.toUpperCase();
        if (mapToUse[key]) {
            return mapToUse[key];
        }
        return part;
    }).join('');
}
