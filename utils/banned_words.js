import BANNED_WORDS_DATA from '../static/content/banned_words.json';
const bannedWords = BANNED_WORDS_DATA.keywords || [];

/**
 * 检查内容是否包含违禁词。
 * @param {string} content - 需要检查的文本内容。
 * @returns {string | null} 找到的第一个违禁词，如果没有找到则返回 null。
 */
export function checkBannedWords(content) {
    if (!content || bannedWords.length === 0) {
        return null;
    }

    const lowerContent = content.toLowerCase();
    for (const word of bannedWords) {
        if (lowerContent.includes(word.toLowerCase())) {
            return word; // 返回找到的第一个违禁词
        }
    }
    return null;
}

// 违禁词导入状态
export const isBannedWordsLoaded = bannedWords.length > 0;