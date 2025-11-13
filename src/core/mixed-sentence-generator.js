/**
 * MixedSentenceGenerator - 混合句子生成器
 *
 * 功能：基于信息熵和CEFR等级生成中英混合句子
 *
 * 理论基础：
 * - Code-switching Theory: 语码转换理论
 * - Information Entropy: Shannon信息熵
 * - Comprehensible Input (Krashen): 可理解性输入
 *
 * 实现流程：
 * 1. 分割句子为语义单位
 * 2. 计算每个单位的学习价值
 * 3. 根据熵值决定哪些单位用中文/英文
 * 4. 保证关键词优先用英文，辅助词用中文
 *
 * @author LinguaVerse Team
 * @version 1.0.0
 */

const SemanticTokenizer = require('./semantic-tokenizer.js');
const ValueEstimator = require('./value-estimator.js');
const EntropyCalculator = require('./entropy-calculator.js');

class MixedSentenceGenerator {
  constructor() {
    this.tokenizer = new SemanticTokenizer();
    this.valueEstimator = new ValueEstimator();
    this.entropyCalculator = new EntropyCalculator();

    // 翻译词典（简化版 - 生产环境应使用完整API）
    this.translationDict = this._initializeTranslationDict();

    // 统计信息
    this.stats = {
      totalGenerated: 0,
      avgEntropyDeviation: 0,
      lastGeneration: null
    };
  }

  /**
   * 初始化翻译词典
   */
  _initializeTranslationDict() {
    return new Map([
      // 冠词
      ['the', '这个/那个'],
      ['a', '一个'],
      ['an', '一个'],

      // 代词
      ['i', '我'],
      ['you', '你'],
      ['he', '他'],
      ['she', '她'],
      ['it', '它'],
      ['we', '我们'],
      ['they', '他们'],

      // 介词
      ['in', '在...里'],
      ['on', '在...上'],
      ['at', '在'],
      ['to', '到/向'],
      ['for', '为了'],
      ['with', '和/用'],
      ['from', '从'],
      ['by', '通过/被'],
      ['about', '关于'],
      ['of', '...的'],

      // 连词
      ['and', '和'],
      ['but', '但是'],
      ['or', '或者'],
      ['so', '所以'],
      ['because', '因为'],

      // 助动词
      ['am', '是'],
      ['is', '是'],
      ['are', '是'],
      ['was', '是(过去)'],
      ['were', '是(过去)'],
      ['have', '有'],
      ['has', '有'],
      ['had', '有(过去)'],
      ['do', '做'],
      ['does', '做'],
      ['did', '做(过去)'],
      ['will', '将'],
      ['would', '会'],
      ['can', '能'],
      ['could', '能(过去)'],
      ['may', '可能'],
      ['might', '可能(过去)'],
      ['must', '必须'],
      ['should', '应该'],

      // 常用动词
      ['go', 'go(去)'],
      ['come', 'come(来)'],
      ['make', 'make(制作)'],
      ['take', 'take(拿)'],
      ['get', 'get(得到)'],
      ['see', 'see(看)'],
      ['know', 'know(知道)'],
      ['think', 'think(思考)'],
      ['say', 'say(说)'],
      ['tell', 'tell(告诉)'],

      // 常用名词
      ['time', 'time(时间)'],
      ['people', 'people(人们)'],
      ['year', 'year(年)'],
      ['way', 'way(方式)'],
      ['day', 'day(天)'],
      ['thing', 'thing(事物)'],
      ['man', 'man(男人)'],
      ['woman', 'woman(女人)'],
      ['child', 'child(孩子)'],

      // 常用形容词
      ['good', 'good(好的)'],
      ['new', 'new(新的)'],
      ['first', 'first(第一)'],
      ['last', 'last(最后)'],
      ['long', 'long(长的)'],
      ['great', 'great(伟大的)'],
      ['little', 'little(小的)'],
      ['own', 'own(自己的)']
    ]);
  }

  /**
   * 生成混合句子
   *
   * @param {string} englishSentence - 原始英文句子
   * @param {number} targetEntropy - 目标熵值 (0-1)
   * @param {string} cefrLevel - CEFR等级
   * @param {Object} options - 可选参数
   * @returns {Object} 生成结果
   */
  generate(englishSentence, targetEntropy = 0.90, cefrLevel = 'B1', options = {}) {
    if (!englishSentence || typeof englishSentence !== 'string') {
      throw new Error('英文句子必须是非空字符串');
    }

    if (targetEntropy < 0 || targetEntropy > 1) {
      throw new Error('目标熵值必须在0-1之间');
    }

    // 步骤1: 语义分割
    const tokens = this.tokenizer.tokenize(englishSentence);

    // 步骤2: 价值评估
    const valueEstimates = this.valueEstimator.estimateBatch(tokens, cefrLevel, targetEntropy);

    // 步骤3: 混合策略决策
    const mixingDecisions = this._decideMixingStrategy(
      tokens,
      valueEstimates,
      targetEntropy,
      options
    );

    // 步骤4: 生成混合句子
    const mixedSentence = this._constructMixedSentence(tokens, mixingDecisions);

    // 步骤5: 计算实际熵值
    const actualEntropy = this._calculateActualEntropy(mixingDecisions);

    // 步骤6: 生成元数据
    const metadata = this._generateMetadata(
      tokens,
      valueEstimates,
      mixingDecisions,
      targetEntropy,
      actualEntropy,
      cefrLevel
    );

    // 更新统计
    this._updateStatistics(targetEntropy, actualEntropy);

    return {
      original: englishSentence,
      mixed: mixedSentence,
      targetEntropy,
      actualEntropy,
      entropyDeviation: Math.abs(targetEntropy - actualEntropy),
      cefrLevel,
      metadata
    };
  }

  /**
   * 决定混合策略
   */
  _decideMixingStrategy(tokens, valueEstimates, targetEntropy, options) {
    const decisions = [];

    // 获取混合比例
    const mixRatio = this.entropyCalculator.getMixRatio(targetEntropy);
    const englishPercent = mixRatio.english.percent / 100;

    // 按价值排序
    const sortedEstimates = [...valueEstimates].sort((a, b) => b.finalValue - a.finalValue);

    // 计算应该有多少token用英文
    const targetEnglishCount = Math.round(tokens.length * englishPercent);

    // 选择价值最高的N个token用英文
    const englishTokens = new Set(
      sortedEstimates
        .slice(0, targetEnglishCount)
        .map(ve => ve.token)
    );

    // 为每个token做决策
    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];
      const estimate = valueEstimates[i];
      const useEnglish = englishTokens.has(token.text);

      decisions.push({
        token: token.text,
        useEnglish,
        translation: useEnglish ? null : this._translate(token.text),
        value: estimate.finalValue,
        reasoning: estimate.reasoning
      });
    }

    return decisions;
  }

  /**
   * 翻译单词/短语
   */
  _translate(text) {
    const lowerText = text.toLowerCase();

    // 查找词典
    if (this.translationDict.has(lowerText)) {
      return this.translationDict.get(lowerText);
    }

    // 未找到，保留英文但标注
    return `${text}(?)`;
  }

  /**
   * 构建混合句子
   */
  _constructMixedSentence(tokens, decisions) {
    const parts = [];

    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];
      const decision = decisions[i];

      if (decision.useEnglish) {
        // 使用英文
        parts.push(token.text);
      } else {
        // 使用中文翻译
        parts.push(decision.translation);
      }
    }

    // 简单拼接（生产环境需要更智能的拼接逻辑）
    return parts.join(' ').replace(/\s+([.,!?;:])/g, '$1');
  }

  /**
   * 计算实际熵值
   */
  _calculateActualEntropy(decisions) {
    const englishCount = decisions.filter(d => d.useEnglish).length;
    const chineseCount = decisions.length - englishCount;

    if (chineseCount === 0 || englishCount === 0) {
      return 0;
    }

    const total = decisions.length;
    const pChinese = chineseCount / total;
    const pEnglish = englishCount / total;

    const entropy = -(pChinese * Math.log2(pChinese) + pEnglish * Math.log2(pEnglish));

    return Math.round(entropy * 100) / 100;
  }

  /**
   * 生成元数据
   */
  _generateMetadata(tokens, valueEstimates, decisions, targetEntropy, actualEntropy, cefrLevel) {
    const englishTokens = decisions.filter(d => d.useEnglish);
    const chineseTokens = decisions.filter(d => !d.useEnglish);

    return {
      tokenCount: tokens.length,
      englishTokens: englishTokens.length,
      chineseTokens: chineseTokens.length,
      englishPercent: Math.round((englishTokens.length / tokens.length) * 100),
      chinesePercent: Math.round((chineseTokens.length / tokens.length) * 100),
      avgTokenValue: Math.round(
        (valueEstimates.reduce((sum, ve) => sum + ve.finalValue, 0) / valueEstimates.length) * 100
      ) / 100,
      highValueTokens: valueEstimates.filter(ve => ve.finalValue >= 0.7).length,
      entropyAccuracy: Math.round((1 - Math.abs(targetEntropy - actualEntropy)) * 100),
      cefrLevel,
      keyTokens: englishTokens.slice(0, 5).map(d => d.token),
      supportTokens: chineseTokens.slice(0, 5).map(d => ({
        english: d.token,
        chinese: d.translation
      }))
    };
  }

  /**
   * 更新统计信息
   */
  _updateStatistics(targetEntropy, actualEntropy) {
    this.stats.totalGenerated++;

    const deviation = Math.abs(targetEntropy - actualEntropy);
    this.stats.avgEntropyDeviation =
      (this.stats.avgEntropyDeviation * (this.stats.totalGenerated - 1) + deviation) /
      this.stats.totalGenerated;

    this.stats.lastGeneration = new Date().toISOString();
  }

  /**
   * 批量生成
   */
  generateBatch(sentences, targetEntropy, cefrLevel, options = {}) {
    return sentences.map(sentence => this.generate(sentence, targetEntropy, cefrLevel, options));
  }

  /**
   * 获取统计摘要
   */
  getStatisticsSummary() {
    return {
      totalGenerated: this.stats.totalGenerated,
      avgEntropyDeviation: Math.round(this.stats.avgEntropyDeviation * 1000) / 1000,
      avgEntropyAccuracy: Math.round((1 - this.stats.avgEntropyDeviation) * 100) + '%',
      lastGeneration: this.stats.lastGeneration
    };
  }
}

// 导出模块
if (typeof module !== 'undefined' && module.exports) {
  module.exports = MixedSentenceGenerator;
}
