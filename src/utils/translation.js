/**
 * Translates text between English and Indonesian using MyMemory API.
 * 
 * @param {string} text - Text to translate
 * @param {'en'|'id'} fromLang - Source language code
 * @param {'en'|'id'} toLang - Target language code
 * @returns {Promise<string>} - The translated text
 */
export async function translateText(text, fromLang, toLang) {
    if (!text || !text.trim()) return '';

    // API Pair Format: source|target
    const pair = `${fromLang}|${toLang}`;

    // Helper to translate a single small chunk
    const translateChunk = async (chunk) => {
        try {
            const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(chunk)}&langpair=${pair}`;
            const response = await fetch(url);

            if (!response.ok) throw new Error('Network response was not ok');

            const data = await response.json();

            // Status 200 = Success (Reliable match)
            // Status 2xx = Success (Machine translation)
            if (data.responseStatus === 200 || (data.responseStatus >= 200 && data.responseStatus < 300)) {
                return data.responseData.translatedText;
            } else {
                console.warn("Translation API Warning for chunk:", chunk, data.responseDetails);
                return chunk; // Fallback
            }
        } catch (error) {
            console.error("Translation Chunk Error:", error);
            return chunk;
        }
    };

    // MyMemory has a limit of around 500 chars per request for free usage.
    // We strictly limit chunks to 450 chars to be safe.
    const MAX_CHUNK_SIZE = 450;

    // Split text into sentences/segments to maintain context
    // Regex matches sentence endings or newlines, keeping the delimiter.
    const rawSegments = text.match(/[^.!?\n]+[.!?\n]*|.+/g) || [text];

    // Group segments into chunks that fit within MAX_CHUNK_SIZE
    const chunks = [];
    let currentChunk = "";

    for (const segment of rawSegments) {
        if ((currentChunk + segment).length > MAX_CHUNK_SIZE) {
            if (currentChunk) chunks.push(currentChunk);
            currentChunk = segment;
        } else {
            currentChunk += segment;
        }
    }
    if (currentChunk) chunks.push(currentChunk);

    // Translate chunks sequentially to avoid rate limiting
    const results = [];
    for (const chunk of chunks) {
        // Small delay to be polite to the API
        if (results.length > 0) await new Promise(r => setTimeout(r, 300));

        const translated = await translateChunk(chunk.trim());
        results.push(translated);
    }

    // Join with spaces. Note: This might lose specific newline formatting in some cases,
    // but the segments logic tries to preserve them in the text flow.
    // However, since we trimmed chunks for the API, we join with space.
    return results.join(' ');
}
