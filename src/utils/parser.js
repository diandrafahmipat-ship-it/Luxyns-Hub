/**
 * Parses raw input text into a structured list of answer items.
 * Supports:
 * - Numbered lists (1. ans, 2. ans)
 * - Newline separated lists
 * - Comma separated lists
 * 
 * @param {string} text 
 * @returns {Array<{id: number, text: string, original: string}>}
 */
export function parseInput(text) {
    if (!text) return [];

    // Normalize newlines and commas to a common separator
    // We want to split by newline OR comma, but be careful of commas inside text if strictly numbered
    // For now, simple split logic: 
    // If text has newlines, prioritize newlines. 
    // If text is single line but has commas, split by commas.

    let items = [];
    const hasNewlines = text.includes('\n');

    if (hasNewlines) {
        items = text.split('\n');
    } else if (text.includes(',')) {
        items = text.split(',');
    } else {
        items = [text];
    }

    const parsed = items
        .map((item) => item.trim())
        .filter((item) => item.length > 0)
        .map((item, index) => {
            // Try to detect explicit numbering like "1. ", "1) ", "No. 1 "
            // Regex: ^(no\.?|nomor)?\s*(\d+)[\.\)\-\s]+\s*(.*)$
            // But simple is better: remove leading digits and separators

            const match = item.match(/^(\d+)[\.\)\-\s]+(.+)$/);

            let finalId = index + 1;
            let finalText = item;

            if (match) {
                // explicit number found
                finalId = parseInt(match[1]);
                finalText = match[2].trim();
            } else {
                // Check for cases like "tiga ayam" (three chicken) which implies index 3? 
                // User example: "tiga ayam, empat domba"
                // Regex for written numbers is hard, let's stick to auto-increment for now unless digit is found.
                // Wait, user example "tiga ayam" might be "3. ayam". 
                // "tiga" is "three". 
                // Let's check if the string STARTS with a number word is too complex for MVP.
                // User's example "1.ayam" is clear. "tiga ayam" is ambiguous (is it answer "tiga ayam" or #3 "ayam"?).
                // Given "ayam, bebek, tiga ayam", maybe "tiga ayam" IS the answer?
                // Ah, "empat domba". 
                // "ayam, bebek, tiga ayam, empat domba" -> 1. Ayam, 2. Bebek, 3. Ayam (explicitly 'tiga'??), 4. Domba.
                // Or maybe user meant "3. ayam". "Tiga" = 3. 
                // Let's stick to digit parsing for specific IDs, and auto-increment for others.
            }

            return {
                id: finalId,
                text: finalText,
                original: item
            };
        });

    // Re-indexing might be needed if user mixes numbered and non-numbered?
    // User: "1.ayam 2.bebek" -> ids 1, 2.
    // User: "ayam, bebek" -> ids 1, 2.
    // We should trust the explicit ID if present, but fallback to index + 1 if completely missing?
    // Let's ensure sequential consistency if mainly auto-generated.

    return parsed;
}
