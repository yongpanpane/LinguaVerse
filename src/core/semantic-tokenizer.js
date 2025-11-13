/**
 * SemanticTokenizer - 语义单位分割器
 *
 * 功能：将英文句子分割为有意义的语义单位（semantic units）
 *
 * 理论基础：
 * - Chunk理论（Miller, 1956）：人类工作记忆容量为7±2个chunk
 * - Lexical Units（词汇单位）：最小的有意义语言单位
 *
 * @author LinguaVerse Team
 * @version 1.0.0
 */

class SemanticTokenizer {
  constructor() {
    // 词性标注规则（简化版）
    this.partOfSpeechRules = {
      // 冠词
      articles: ['a', 'an', 'the'],

      // 介词
      prepositions: ['in', 'on', 'at', 'to', 'for', 'with', 'from', 'by', 'about', 'of', 'into', 'onto', 'upon'],

      // 连词
      conjunctions: ['and', 'but', 'or', 'so', 'yet', 'for', 'nor', 'because', 'although', 'if', 'when', 'while'],

      // 助动词
      auxiliaries: ['am', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
                     'have', 'has', 'had', 'do', 'does', 'did',
                     'will', 'would', 'shall', 'should', 'can', 'could', 'may', 'might', 'must'],

      // 代词
      pronouns: ['i', 'you', 'he', 'she', 'it', 'we', 'they', 'me', 'him', 'her', 'us', 'them',
                 'my', 'your', 'his', 'her', 'its', 'our', 'their',
                 'mine', 'yours', 'hers', 'ours', 'theirs',
                 'this', 'that', 'these', 'those'],

      // 疑问词
      interrogatives: ['what', 'where', 'when', 'why', 'who', 'whom', 'whose', 'which', 'how']
    };

    // 常见短语模式
    this.phrasePatterns = [
      // 动词短语
      { pattern: /\b(look|take|make|get|put|turn|come|go|give|bring)\s+(up|down|in|out|on|off|away|back|over|through)\b/gi, type: 'phrasal_verb' },

      // 固定搭配
      { pattern: /\b(at\s+least|at\s+most|in\s+fact|of\s+course|by\s+the\s+way|as\s+well|as\s+if)\b/gi, type: 'fixed_phrase' },

      // 时间表达
      { pattern: /\b(in\s+the\s+morning|at\s+night|on\s+Monday|last\s+week|next\s+year)\b/gi, type: 'time_expression' }
    ];
  }

  /**
   * 将句子分割为语义单位
   *
   * @param {string} sentence - 原始英文句子
   * @returns {Array<Object>} 语义单位数组
   */
  tokenize(sentence) {
    if (!sentence || typeof sentence !== 'string') {
      throw new Error('输入必须是非空字符串');
    }

    // 1. 标准化句子
    const normalizedSentence = this._normalizeSentence(sentence);

    // 2. 识别固定短语（优先处理）
    const phraseTokens = this._extractPhrases(normalizedSentence);

    // 3. 分割剩余部分为单词
    const wordTokens = this._splitIntoWords(normalizedSentence, phraseTokens);

    // 4. 合并并排序所有token
    const allTokens = [...phraseTokens, ...wordTokens].sort((a, b) => a.startPos - b.startPos);

    // 5. 标注词性和重要性
    const annotatedTokens = this._annotateTokens(allTokens);

    return annotatedTokens;
  }

  /**
   * 标准化句子（去除多余空格、统一标点等）
   */
  _normalizeSentence(sentence) {
    return sentence
      .trim()
      .replace(/\s+/g, ' ')  // 多个空格替换为单个空格
      .replace(/\s+([.,!?;:])/g, '$1');  // 标点前的空格
  }

  /**
   * 提取固定短语
   */
  _extractPhrases(sentence) {
    const phrases = [];

    for (const patternObj of this.phrasePatterns) {
      const { pattern, type } = patternObj;
      let match;

      // 重置正则表达式的lastIndex
      pattern.lastIndex = 0;

      while ((match = pattern.exec(sentence)) !== null) {
        phrases.push({
          text: match[0],
          type: type,
          startPos: match.index,
          endPos: match.index + match[0].length,
          isPhrase: true
        });
      }
    }

    return phrases;
  }

  /**
   * 分割为单词（跳过已识别的短语）
   */
  _splitIntoWords(sentence, phraseTokens) {
    const words = [];
    const phraseRanges = phraseTokens.map(p => [p.startPos, p.endPos]);

    // 按空格和标点分割
    const rawTokens = sentence.split(/(\s+|[.,!?;:])/);
    let currentPos = 0;

    for (const token of rawTokens) {
      if (!token || /^\s+$/.test(token)) {
        currentPos += token.length;
        continue;
      }

      // 检查是否在短语范围内
      const inPhrase = phraseRanges.some(([start, end]) =>
        currentPos >= start && currentPos < end
      );

      if (!inPhrase && /\w+/.test(token)) {
        words.push({
          text: token,
          type: 'word',
          startPos: currentPos,
          endPos: currentPos + token.length,
          isPhrase: false
        });
      }

      currentPos += token.length;
    }

    return words;
  }

  /**
   * 标注token的词性和学习重要性
   */
  _annotateTokens(tokens) {
    return tokens.map(token => {
      const lowerText = token.text.toLowerCase();

      // 确定词性
      let partOfSpeech = 'noun';  // 默认为名词
      let importance = 'high';     // 默认为高重要性

      if (token.isPhrase) {
        partOfSpeech = token.type;
        importance = 'high';  // 短语通常重要
      } else if (this.partOfSpeechRules.articles.includes(lowerText)) {
        partOfSpeech = 'article';
        importance = 'low';
      } else if (this.partOfSpeechRules.prepositions.includes(lowerText)) {
        partOfSpeech = 'preposition';
        importance = 'low';
      } else if (this.partOfSpeechRules.conjunctions.includes(lowerText)) {
        partOfSpeech = 'conjunction';
        importance = 'low';
      } else if (this.partOfSpeechRules.auxiliaries.includes(lowerText)) {
        partOfSpeech = 'auxiliary';
        importance = 'medium';
      } else if (this.partOfSpeechRules.pronouns.includes(lowerText)) {
        partOfSpeech = 'pronoun';
        importance = 'medium';
      } else if (this.partOfSpeechRules.interrogatives.includes(lowerText)) {
        partOfSpeech = 'interrogative';
        importance = 'high';
      }

      return {
        ...token,
        partOfSpeech,
        importance,
        learningValue: this._calculateLearningValue(partOfSpeech, importance, token.text)
      };
    });
  }

  /**
   * 计算学习价值（0-1之间）
   */
  _calculateLearningValue(partOfSpeech, importance, text) {
    const baseValues = {
      'high': 1.0,
      'medium': 0.6,
      'low': 0.3
    };

    let value = baseValues[importance] || 0.5;

    // 调整因素：词长度（更长的词通常更重要）
    if (text.length > 8) {
      value = Math.min(1.0, value + 0.1);
    }

    // 调整因素：首字母大写（可能是专有名词）
    if (text[0] === text[0].toUpperCase() && text.length > 1) {
      value = Math.min(1.0, value + 0.15);
    }

    return Math.round(value * 100) / 100;
  }

  /**
   * 获取统计信息
   */
  getStatistics(tokens) {
    const stats = {
      totalTokens: tokens.length,
      phrases: tokens.filter(t => t.isPhrase).length,
      words: tokens.filter(t => !t.isPhrase).length,
      highImportance: tokens.filter(t => t.importance === 'high').length,
      mediumImportance: tokens.filter(t => t.importance === 'medium').length,
      lowImportance: tokens.filter(t => t.importance === 'low').length,
      avgLearningValue: tokens.reduce((sum, t) => sum + t.learningValue, 0) / tokens.length
    };

    return stats;
  }
}

// 导出模块
if (typeof module !== 'undefined' && module.exports) {
  module.exports = SemanticTokenizer;
}
