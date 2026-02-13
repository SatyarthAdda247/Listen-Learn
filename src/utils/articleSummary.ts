/**
 * Extracts and formats article summary text for Text-to-Speech
 * Optimized for clear, concise audio delivery
 */

export interface ArticleSummary {
    text: string;
    keyPoints: string[];
}

/**
 * Generates a spoken summary from article content
 * @param title - Article title
 * @param mainContent - Main article paragraphs
 * @param keyPoints - Key exam points
 * @returns Formatted text optimized for TTS
 */
export const generateArticleSummary = (
    title: string,
    mainContent: string[],
    keyPoints: string[]
): ArticleSummary => {
    // Clean and format the title
    const cleanTitle = cleanTextForSpeech(title);

    // Take the first 2-3 paragraphs for the summary
    const summaryParagraphs = mainContent.slice(0, 2).map(cleanTextForSpeech);

    // Format key points for speech
    const formattedKeyPoints = keyPoints.map((point, index) => {
        const cleanPoint = cleanTextForSpeech(point);
        return `Point ${index + 1}: ${cleanPoint}`;
    });

    // Combine into a cohesive summary
    const summaryText = [
        `Here's your AI summary: ${cleanTitle}.`,
        ...summaryParagraphs,
        'Key points for exams:',
        ...formattedKeyPoints,
    ].join(' ');

    return {
        text: summaryText,
        keyPoints: formattedKeyPoints,
    };
};

/**
 * Cleans text for better speech synthesis
 * - Removes HTML tags
 * - Expands common abbreviations
 * - Normalizes punctuation
 * - Removes special characters that don't translate well to speech
 */
export const cleanTextForSpeech = (text: string): string => {
    return text
        // Remove HTML tags
        .replace(/<[^>]*>/g, '')
        // Remove markdown bold/italic
        .replace(/\*\*([^*]+)\*\*/g, '$1')
        .replace(/\*([^*]+)\*/g, '$1')
        // Expand common abbreviations
        .replace(/\bFeb\b/g, 'February')
        .replace(/\bJan\b/g, 'January')
        .replace(/\bMar\b/g, 'March')
        .replace(/\bApr\b/g, 'April')
        .replace(/\bJun\b/g, 'June')
        .replace(/\bJul\b/g, 'July')
        .replace(/\bAug\b/g, 'August')
        .replace(/\bSep\b/g, 'September')
        .replace(/\bOct\b/g, 'October')
        .replace(/\bNov\b/g, 'November')
        .replace(/\bDec\b/g, 'December')
        // Handle numbers with commas
        .replace(/(\d),(\d)/g, '$1$2')
        // Normalize whitespace
        .replace(/\s+/g, ' ')
        .trim();
};

/**
 * Pre-defined article summary for the Winter Olympics article
 */
export const winterOlympicsSummary = generateArticleSummary(
    "Who's Leading the Medal Race at Milan 2026? Live Winter Olympics 2026 Medal Tracker",
    [
        "The 2026 Winter Olympics have officially begun in Milan, Italy, and the competition is already delivering exciting medal moments. As of February 9, 2026, the Games have completed 16 events, producing 48 medals across disciplines. Early action has seen strong performances from traditional winter sports powerhouses as well as surprise contenders.",
        "The biathlon and cross-country skiing events have seen fierce competition, with Scandinavian nations asserting dominance. Norway's athletes have already secured multiple golds, continuing their legacy as a winter sports powerhouse. Meanwhile, host nation Italy has thrilled home crowds with strong showings in short track speed skating.",
    ],
    [
        "2026 Winter Olympics are being held in Milan-Cortina, Italy",
        "16 events completed with 48 medals awarded by February 9",
        "Norway leads the early medal tally",
        "Italy performing well in short track speed skating",
    ]
);
