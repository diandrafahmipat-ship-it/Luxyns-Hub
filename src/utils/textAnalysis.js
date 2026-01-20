/**
 * Analyzes text to extract segments for rendering and logical structures for sync.
 * @param {string} text 
 * @returns {Object} { segments, words, sentences }
 */
export function analyzeText(text) {
    if (!text) return { segments: [], words: [], sentences: [] };

    const segments = [];
    const words = []; // Flat list of word matching the segments order where type is 'word'

    // 1. Tokenize into Segments (Words vs Text/Delimiters)
    // We use a regex that identifies "words" and captures the rest.
    // Enhanced regex to handle simple punctuation boundaries.
    const wordRegex = /\w+(?:'\w+)?/g;

    let lastIndex = 0;
    let match;

    while ((match = wordRegex.exec(text)) !== null) {
        // Content before the word
        if (match.index > lastIndex) {
            segments.push({
                type: 'text',
                text: text.slice(lastIndex, match.index),
                index: lastIndex
            });
        }

        // The Word
        const wordObj = {
            type: 'word',
            text: match[0],
            index: match.index,
            endIndex: match.index + match[0].length,
            // Logic ref: The i-th word in 'words' array corresponds to this segment
            wordIndex: words.length
        };

        segments.push(wordObj);
        words.push(wordObj);

        lastIndex = match.index + match[0].length;
    }

    // Remaining trail
    if (lastIndex < text.length) {
        segments.push({
            type: 'text',
            text: text.slice(lastIndex),
            index: lastIndex
        });
    }

    // 2. Analyze Sentences (grouping words)
    // We look for sentence terminators in the 'segments' of type 'text'.
    // Or we scan the raw text and map ranges. A simpler heuristic:
    // Iterate words, check the text segment immediately following it for [.!?]

    const sentences = [];
    let currentStart = 0;

    for (let i = 0; i < words.length; i++) {
        const word = words[i];

        // Find segment following this word
        // In 'segments' array, this word is at some index.
        const segmentIdx = segments.indexOf(word);
        const nextSegment = segments[segmentIdx + 1];

        let isSentenceEnd = false;

        // If next segment is punctuation containing . ! or ?
        if (nextSegment && nextSegment.type === 'text') {
            if (/[.!?]/.test(nextSegment.text)) {
                isSentenceEnd = true;
            }
        }

        // Also end if last word
        if (i === words.length - 1) {
            isSentenceEnd = true;
        }

        if (isSentenceEnd) {
            sentences.push({
                start: currentStart, // Index in 'words' array
                end: i,             // Inclusive
                count: (i - currentStart) + 1
            });
            currentStart = i + 1;
        }
    }

    return { segments, words, sentences };
}
