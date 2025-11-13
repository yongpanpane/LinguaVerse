/**
 * ValueEstimator - 学习价值评估器
 *
 * 功能：评估每个语义单位对当前学习者的价值
 *
 * 理论基础：
 * - Zone of Proximal Development (Vygotsky, 1978): 最近发展区理论
 * - Input Hypothesis (Krashen, 1985): i+1假说
 * - Lexical Frequency Theory: 词频理论
 *
 * @author LinguaVerse Team
 * @version 1.0.0
 */

class ValueEstimator {
  constructor() {
    // 词频数据库（简化版 - 基于BNC/COCA语料库）
    this.frequencyDatabase = this._initializeFrequencyDatabase();

    // CEFR等级词汇映射
    this.cefrLevels = {
      'A1': { minFrequency: 1, maxFrequency: 1000, targetWords: 500 },
      'A2': { minFrequency: 501, maxFrequency: 2000, targetWords: 1000 },
      'B1': { minFrequency: 1001, maxFrequency: 4000, targetWords: 2000 },
      'B2': { minFrequency: 2001, maxFrequency: 8000, targetWords: 4000 },
      'C1': { minFrequency: 4001, maxFrequency: 15000, targetWords: 8000 },
      'C2': { minFrequency: 8001, maxFrequency: 30000, targetWords: 15000 }
    };
  }

  /**
   * 初始化词频数据库（简化版）
   */
  _initializeFrequencyDatabase() {
    // 高频词（1-100）
    const highFreqWords = [
      'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'i',
      'it', 'for', 'not', 'on', 'with', 'he', 'as', 'you', 'do', 'at',
      'this', 'but', 'his', 'by', 'from', 'they', 'we', 'say', 'her', 'she',
      'or', 'an', 'will', 'my', 'one', 'all', 'would', 'there', 'their', 'what',
      'so', 'up', 'out', 'if', 'about', 'who', 'get', 'which', 'go', 'me',
      'when', 'make', 'can', 'like', 'time', 'no', 'just', 'him', 'know', 'take',
      'people', 'into', 'year', 'your', 'good', 'some', 'could', 'them', 'see', 'other',
      'than', 'then', 'now', 'look', 'only', 'come', 'its', 'over', 'think', 'also',
      'back', 'after', 'use', 'two', 'how', 'our', 'work', 'first', 'well', 'way',
      'even', 'new', 'want', 'because', 'any', 'these', 'give', 'day', 'most', 'us'
    ];

    const db = new Map();

    // 添加高频词（频率1-100）
    highFreqWords.forEach((word, index) => {
      db.set(word.toLowerCase(), {
        frequency: index + 1,
        cefrLevel: 'A1',
        commonality: 'very_high'
      });
    });

    return db;
  }

  /**
   * 评估token的学习价值
   *
   * @param {Object} token - 语义单位对象
   * @param {string} cefrLevel - 学习者CEFR等级
   * @param {number} currentEntropy - 当前熵值
   * @returns {Object} 价值评估结果
   */
  estimateValue(token, cefrLevel = 'B1', currentEntropy = 0.90) {
    if (!token || !token.text) {
      throw new Error('Token对象必须包含text属性');
    }

    // 1. 基础学习价值（从tokenizer获得）
    const baseValue = token.learningValue || 0.5;

    // 2. 词频调整
    const frequencyAdjustment = this._calculateFrequencyAdjustment(token.text, cefrLevel);

    // 3. CEFR适配度
    const cefrFit = this._calculateCEFRFit(token.text, cefrLevel);

    // 4. 熵值相关性（当前难度下的优先级）
    const entropyRelevance = this._calculateEntropyRelevance(token, currentEntropy);

    // 5. 综合计算最终价值（加权平均）
    const finalValue = (
      baseValue * 0.25 +
      frequencyAdjustment * 0.30 +
      cefrFit * 0.30 +
      entropyRelevance * 0.15
    );

    return {
      token: token.text,
      baseValue: Math.round(baseValue * 100) / 100,
      frequencyAdjustment: Math.round(frequencyAdjustment * 100) / 100,
      cefrFit: Math.round(cefrFit * 100) / 100,
      entropyRelevance: Math.round(entropyRelevance * 100) / 100,
      finalValue: Math.round(finalValue * 100) / 100,
      shouldLearnInEnglish: this._shouldLearnInEnglish(finalValue, currentEntropy),
      reasoning: this._generateReasoning(token, finalValue, cefrLevel)
    };
  }

  /**
   * 计算词频调整因子
   */
  _calculateFrequencyAdjustment(text, cefrLevel) {
    const lowerText = text.toLowerCase();
    const wordData = this.frequencyDatabase.get(lowerText);

    if (!wordData) {
      // 未知词，假设是中低频词
      return 0.7;
    }

    const { frequency } = wordData;
    const levelConfig = this.cefrLevels[cefrLevel];

    // 如果词频在当前等级范围内，价值高
    if (frequency >= levelConfig.minFrequency && frequency <= levelConfig.maxFrequency) {
      return 0.9;
    }

    // 如果词频过低（太简单），价值低
    if (frequency < levelConfig.minFrequency) {
      return 0.3;
    }

    // 如果词频过高（太难），价值中等（适度挑战）
    if (frequency > levelConfig.maxFrequency && frequency < levelConfig.maxFrequency * 1.5) {
      return 0.7;
    }

    // 太难，价值低
    return 0.4;
  }

  /**
   * 计算CEFR适配度
   */
  _calculateCEFRFit(text, cefrLevel) {
    const lowerText = text.toLowerCase();
    const wordData = this.frequencyDatabase.get(lowerText);

    if (!wordData) {
      // 未知词，假设适配度中等
      return 0.6;
    }

    const wordCEFR = wordData.cefrLevel;
    const cefrOrder = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
    const wordIndex = cefrOrder.indexOf(wordCEFR);
    const learnerIndex = cefrOrder.indexOf(cefrLevel);

    // 完美匹配
    if (wordIndex === learnerIndex) {
      return 1.0;
    }

    // 略高一级（i+1）
    if (wordIndex === learnerIndex + 1) {
      return 0.9;
    }

    // 低一级（复习）
    if (wordIndex === learnerIndex - 1) {
      return 0.5;
    }

    // 太低（已掌握）
    if (wordIndex < learnerIndex - 1) {
      return 0.2;
    }

    // 太高（超出能力）
    return 0.3;
  }

  /**
   * 计算熵值相关性
   */
  _calculateEntropyRelevance(token, currentEntropy) {
    // 熵值越高，说明英文占比越高，应该优先选择重要的词用英文

    // 如果是高重要性token
    if (token.importance === 'high') {
      // 熵值高时，高重要性词应该用英文（相关性高）
      return currentEntropy;
    }

    // 如果是低重要性token
    if (token.importance === 'low') {
      // 熵值高时，低重要性词可以用中文（相关性低）
      return 1 - currentEntropy;
    }

    // 中等重要性
    return 0.5;
  }

  /**
   * 判断是否应该用英文学习
   */
  _shouldLearnInEnglish(finalValue, currentEntropy) {
    // 基于熵值的阈值
    // 熵值越低（越多中文），阈值越高（越难用英文）
    const threshold = 0.5 + (1 - currentEntropy) * 0.3;

    return finalValue >= threshold;
  }

  /**
   * 生成推理说明
   */
  _generateReasoning(token, finalValue, cefrLevel) {
    const reasons = [];

    if (token.importance === 'high') {
      reasons.push('高重要性词汇，学习价值高');
    } else if (token.importance === 'low') {
      reasons.push('功能性词汇，可用中文辅助');
    }

    const wordData = this.frequencyDatabase.get(token.text.toLowerCase());
    if (wordData) {
      if (wordData.cefrLevel === cefrLevel) {
        reasons.push(`匹配${cefrLevel}等级词汇`);
      } else {
        reasons.push(`${wordData.cefrLevel}等级词汇`);
      }
    }

    if (token.isPhrase) {
      reasons.push('固定短语，整体学习');
    }

    return reasons.join('；');
  }

  /**
   * 批量评估tokens
   */
  estimateBatch(tokens, cefrLevel, currentEntropy) {
    return tokens.map(token => this.estimateValue(token, cefrLevel, currentEntropy));
  }

  /**
   * 获取推荐学习的tokens
   */
  getRecommendedTokens(valueEstimates, limit = 10) {
    return valueEstimates
      .filter(ve => ve.shouldLearnInEnglish)
      .sort((a, b) => b.finalValue - a.finalValue)
      .slice(0, limit);
  }
}

// 导出模块
if (typeof module !== 'undefined' && module.exports) {
  module.exports = ValueEstimator;
}
