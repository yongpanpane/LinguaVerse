/**
 * EntropyCalculator - 信息熵计算引擎
 * 
 * 基于Shannon信息论(1948)，量化中英文混合比例
 * 公式: H = -Σ P(xi) × log₂(P(xi))
 * 
 * 创建日期: 2025-11-13
 * 版本: 1.0
 * 作者: LinguaVerse AI
 */

class EntropyCalculator {
  /**
   * 构造函数 - 初始化CEFR级别的目标熵值映射表
   */
  constructor() {
    // CEFR级别对应的目标熵值和学习目标
    this.cefrEntropyMap = {
      'A1': { entropy: 0.97, description: '初学者', chinesePercent: 97, englishPercent: 3 },
      'A2': { entropy: 0.94, description: '初级', chinesePercent: 94, englishPercent: 6 },
      'B1': { entropy: 0.90, description: '中级', chinesePercent: 90, englishPercent: 10 },
      'B2': { entropy: 0.70, description: '中高级', chinesePercent: 70, englishPercent: 30 },
      'C1': { entropy: 0.50, description: '高级', chinesePercent: 50, englishPercent: 50 },
      'C2': { entropy: 0.30, description: '精通', chinesePercent: 30, englishPercent: 70 }
    };

    // 日志记录
    this.entropyHistory = [];
    this.feedbackCount = 0;
    this.lastAdjustmentTime = null;
  }

  /**
   * 计算信息熵值
   * 
   * @param {number} chineseWeight - 中文的权重(相对值)
   * @param {number} englishWeight - 英文的权重(相对值)
   * @returns {number} 熵值 (0-1范围)
   * 
   * 公式: H = -Σ P(xi) × log₂(P(xi))
   * 其中 P(xi) 是事件i(中文或英文)的概率
   */
  calculateEntropy(chineseWeight, englishWeight) {
    // 验证输入
    if (chineseWeight < 0 || englishWeight < 0) {
      throw new Error('权重值不能为负数');
    }

    const totalWeight = chineseWeight + englishWeight;
    if (totalWeight === 0) {
      throw new Error('总权重不能为0');
    }

    // 计算概率
    const P_chinese = chineseWeight / totalWeight;
    const P_english = englishWeight / totalWeight;

    // 计算信息熵
    let H = 0;
    
    if (P_chinese > 0) {
      H -= P_chinese * Math.log2(P_chinese);
    }
    
    if (P_english > 0) {
      H -= P_english * Math.log2(P_english);
    }

    // 限制熵值在0-1范围内
    const normalizedEntropy = Math.min(1, Math.max(0, H));

    // 记录熵值变化历史(最多保留100条)
    this.entropyHistory.push({
      entropy: normalizedEntropy,
      chineseWeight,
      englishWeight,
      timestamp: Date.now()
    });
    if (this.entropyHistory.length > 100) {
      this.entropyHistory.shift();
    }

    return normalizedEntropy;
  }

  /**
   * 根据CEFR等级获取目标熵值
   * 
   * @param {string} cefrLevel - CEFR等级 (A1, A2, B1, B2, C1, C2)
   * @returns {object} 包含熵值和详细信息的对象
   * 
   * CEFR分级:
   * - A1: 初学者 (97% 中文 + 3% 英文)
   * - A2: 初级 (94% 中文 + 6% 英文)
   * - B1: 中级 (90% 中文 + 10% 英文)
   * - B2: 中高级 (70% 中文 + 30% 英文)
   * - C1: 高级 (50% 中文 + 50% 英文)
   * - C2: 精通 (30% 中文 + 70% 英文)
   */
  getTargetEntropyByCEFR(cefrLevel) {
    const cefrConfig = this.cefrEntropyMap[cefrLevel];

    if (!cefrConfig) {
      // 如果等级不在预定义列表中，返回B1作为默认值
      console.warn(`CEFR等级 "${cefrLevel}" 不被识别，使用默认B1等级`);
      return this.cefrEntropyMap['B1'];
    }

    return {
      cefrLevel: cefrLevel,
      targetEntropy: cefrConfig.entropy,
      description: cefrConfig.description,
      chinesePercent: cefrConfig.chinesePercent,
      englishPercent: cefrConfig.englishPercent
    };
  }

  /**
   * 根据学习反馈动态调整熵值
   * 
   * @param {number} currentEntropy - 当前熵值
   * @param {number} feedbackScore - 反馈分数 (-1到1)
   *                                  负数: 难度太高，需要更多中文
   *                                  正数: 难度太低，需要更多英文
   * @param {number} adjustmentFactor - 调整因子 (默认0.1，范围0.01-0.3)
   * @returns {object} 包含新熵值和调整信息的对象
   */
  adjustEntropyByFeedback(currentEntropy, feedbackScore, adjustmentFactor = 0.1) {
    // 验证输入
    if (feedbackScore < -1 || feedbackScore > 1) {
      throw new Error('反馈分数必须在-1到1之间');
    }

    if (adjustmentFactor < 0.01 || adjustmentFactor > 0.3) {
      console.warn('调整因子超出推荐范围，已自动修正');
      adjustmentFactor = Math.max(0.01, Math.min(0.3, adjustmentFactor));
    }

    // 计算调整幅度
    // 负反馈(难度太高): 增加中文比例，降低熵值
    // 正反馈(难度太低): 增加英文比例，提高熵值
    const adjustment = feedbackScore * adjustmentFactor;
    const newEntropy = currentEntropy + adjustment;

    // 限制熵值在合理范围内 (0.1-0.99)
    const clampedEntropy = Math.min(0.99, Math.max(0.1, newEntropy));

    // 记录反馈
    this.feedbackCount += 1;
    this.lastAdjustmentTime = Date.now();

    return {
      previousEntropy: currentEntropy,
      newEntropy: clampedEntropy,
      adjustment: clampedEntropy - currentEntropy,
      feedbackScore: feedbackScore,
      adjustmentFactor: adjustmentFactor,
      feedbackCount: this.feedbackCount,
      reason: this._generateAdjustmentReason(feedbackScore, clampedEntropy - currentEntropy)
    };
  }

  /**
   * 获取中英混合比例
   * 
   * @param {number} targetEntropy - 目标熵值
   * @returns {object} 中英文的百分比混合比例
   * 
   * 说明:
   * - 熵值=0: 完全中文 (100% 中文)
   * - 熵值=0.5: 平衡混合 (50% 中文, 50% 英文)
   * - 熵值=1: 完全英文 (0% 中文, 100% 英文)
   */
  getMixRatio(targetEntropy) {
    // 验证输入
    if (targetEntropy < 0 || targetEntropy > 1) {
      throw new Error('目标熵值必须在0到1之间');
    }

    // 计算百分比
    // 由于熵值反映的是混合度，我们使用线性映射
    // H = 0 时，中文100%，英文0%
    // H = 1 时，中文0%，英文100%
    const englishPercent = (1 - targetEntropy) * 100;
    const chinesePercent = targetEntropy * 100;

    return {
      targetEntropy: targetEntropy,
      chinese: {
        percent: Math.round(chinesePercent * 100) / 100,
        displayPercent: `${Math.round(chinesePercent)}%`
      },
      english: {
        percent: Math.round(englishPercent * 100) / 100,
        displayPercent: `${Math.round(englishPercent)}%`
      },
      description: this._generateMixDescription(chinesePercent)
    };
  }

  /**
   * 获取熵值变化历史
   * 
   * @param {number} limit - 最多返回的历史记录数 (默认20)
   * @returns {array} 熵值历史数据
   */
  getEntropyHistory(limit = 20) {
    return this.entropyHistory.slice(-limit);
  }

  /**
   * 计算平均熵值变化趋势
   * 
   * @param {number} windowSize - 时间窗口大小 (毫秒)
   * @returns {object} 趋势分析数据
   */
  getEntropTrend(windowSize = 86400000) { // 默认24小时
    const now = Date.now();
    const recentHistory = this.entropyHistory.filter(
      record => (now - record.timestamp) < windowSize
    );

    if (recentHistory.length === 0) {
      return {
        trend: 'insufficient_data',
        message: '数据不足，无法计算趋势'
      };
    }

    const entropies = recentHistory.map(r => r.entropy);
    const avgEntropy = entropies.reduce((a, b) => a + b, 0) / entropies.length;
    const firstEntropy = entropies[0];
    const lastEntropy = entropies[entropies.length - 1];
    const change = lastEntropy - firstEntropy;

    return {
      avgEntropy: Math.round(avgEntropy * 100) / 100,
      minEntropy: Math.min(...entropies),
      maxEntropy: Math.max(...entropies),
      change: Math.round(change * 100) / 100,
      trend: change > 0.05 ? 'increasing' : change < -0.05 ? 'decreasing' : 'stable',
      dataPoints: recentHistory.length
    };
  }

  /**
   * 生成调整理由的人类可读描述
   * 
   * @private
   * @param {number} feedbackScore - 反馈分数
   * @param {number} adjustment - 实际调整值
   * @returns {string} 理由描述
   */
  _generateAdjustmentReason(feedbackScore, adjustment) {
    if (feedbackScore < -0.5) {
      return '学习者反馈内容难度过高，增加中文比例以降低难度';
    } else if (feedbackScore < 0) {
      return '学习者反馈有些许困难，轻微增加中文比例';
    } else if (feedbackScore === 0) {
      return '学习者反馈难度适当，维持当前混合比例';
    } else if (feedbackScore < 0.5) {
      return '学习者反馈内容偏简单，轻微增加英文比例';
    } else {
      return '学习者反馈内容过于简单，增加英文比例以提高难度';
    }
  }

  /**
   * 生成混合描述
   * 
   * @private
   * @param {number} chinesePercent - 中文百分比
   * @returns {string} 描述
   */
  _generateMixDescription(chinesePercent) {
    if (chinesePercent > 90) {
      return '以中文为主，少量英文辅助（初学者级别）';
    } else if (chinesePercent > 70) {
      return '中文占主导，英文辅助学习（初级级别）';
    } else if (chinesePercent > 50) {
      return '中英文平衡，逐步过渡（中级级别）';
    } else if (chinesePercent > 30) {
      return '英文占主导，中文辅助理解（中高级级别）';
    } else {
      return '以英文为主，少量中文辅助（高级级别）';
    }
  }

  /**
   * 获取统计摘要
   * 
   * @returns {object} 熵值计算的统计摘要
   */
  getStatisticsSummary() {
    return {
      totalCalculations: this.entropyHistory.length,
      feedbackCount: this.feedbackCount,
      lastAdjustmentTime: this.lastAdjustmentTime ? new Date(this.lastAdjustmentTime).toISOString() : null,
      availableLevels: Object.keys(this.cefrEntropyMap)
    };
  }
}

// 导出模块
if (typeof module !== 'undefined' && module.exports) {
  module.exports = EntropyCalculator;
}
