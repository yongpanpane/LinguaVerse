/**
 * DynamicDifficultyEngine - 动态难度引擎
 * 
 * 基于Krashen的i+1假说(1985)的现代化升级 - i+δ模型
 * 通过三维指标动态调整学习难度
 * 
 * 公式: 难度值 = i + δ
 * 其中 δ = w₁×δ_速度 + w₂×δ_表现 + w₃×δ_疲劳 + w₄×δ_参与
 * 
 * 创建日期: 2025-11-13
 * 版本: 1.0
 * 作者: LinguaVerse AI
 */

class DynamicDifficultyEngine {
  /**
   * 构造函数 - 初始化权重配置
   */
  constructor() {
    // 各维度权重配置
    this.weights = {
      speed: 0.30,      // 学习速度维度权重 (30%)
      performance: 0.40, // 性能表现维度权重 (40%)
      fatigue: 0.20,     // 疲劳度维度权重 (20%)
      engagement: 0.10   // 参与度维度权重 (10%)
    };

    // Delta值的范围限制
    this.deltaRange = {
      min: -0.2,  // 最小降低幅度
      max: 0.5    // 最大提升幅度
    };

    // 基准值配置
    this.baselines = {
      wordsPerDay: 10,           // 基准学习速度: 每天10个单词
      accuracyTarget: 0.75,      // 目标准确率: 75%
      responseTimeIdeal: 3000,   // 理想响应时间: 3秒
      sessionDurationOptimal: 45 // 最佳学习时长: 45分钟
    };

    // 历史记录
    this.difficultyHistory = [];
    this.adjustmentReasons = [];
  }

  /**
   * 计算学习速度维度的Delta值
   * 
   * @param {number} wordsLearnedPerDay - 用户每天学习的单词数
   * @param {number} baselineWPD - 基准单词数 (默认10)
   * @returns {number} 速度Delta值 (-0.2 到 0.5)
   * 
   * 逻辑:
   * - 学习速度 > 2倍基准: +0.5 (学习很快，大幅提高难度)
   * - 学习速度 > 1.5倍: +0.3 (学习快，适度提高)
   * - 学习速度正常: -0.05 到 +0.1 (微调)
   * - 学习速度 < 0.5倍: -0.2 (学习慢，降低难度)
   */
  calculateSpeedDelta(wordsLearnedPerDay, baselineWPD = null) {
    const baseline = baselineWPD || this.baselines.wordsPerDay;
    const speedRatio = wordsLearnedPerDay / baseline;

    let delta;
    if (speedRatio > 2.0) {
      delta = 0.5;
    } else if (speedRatio > 1.5) {
      delta = 0.3;
    } else if (speedRatio > 1.0) {
      delta = 0.1;
    } else if (speedRatio > 0.7) {
      delta = -0.05;
    } else if (speedRatio > 0.5) {
      delta = -0.1;
    } else {
      delta = -0.2;
    }

    return {
      delta: delta,
      speedRatio: Math.round(speedRatio * 100) / 100,
      wordsLearnedPerDay: wordsLearnedPerDay,
      baseline: baseline,
      interpretation: this._interpretSpeedDelta(speedRatio)
    };
  }

  /**
   * 计算性能表现维度的Delta值
   * 
   * @param {number} accuracyRate - 答题准确率 (0-1)
   * @param {number} responseTime - 平均响应时间 (毫秒)
   * @returns {number} 性能Delta值 (-0.3 到 0.3)
   * 
   * 逻辑:
   * - 准确率很高(>95%): +0.3 (掌握很好，提高难度)
   * - 准确率高(85-95%): +0.1 (适度提高)
   * - 准确率适中(60-85%): 0 (维持)
   * - 准确率低(<60%): -0.3 (降低难度)
   * - 响应时间过快(<1秒): -0.05 (可能是猜测)
   */
  calculatePerformanceDelta(accuracyRate, responseTime) {
    // 验证输入
    if (accuracyRate < 0 || accuracyRate > 1) {
      throw new Error('准确率必须在0到1之间');
    }

    let accuracyDelta = 0;

    // 根据准确率调整
    if (accuracyRate > 0.95) {
      accuracyDelta = 0.3;
    } else if (accuracyRate > 0.85) {
      accuracyDelta = 0.1;
    } else if (accuracyRate >= 0.60) {
      accuracyDelta = 0;
    } else {
      accuracyDelta = -0.3;
    }

    // 响应时间修正（防止用户过快猜测）
    const timeDelta = responseTime < 1000 ? -0.05 : 0;

    const totalDelta = accuracyDelta + timeDelta;

    return {
      delta: totalDelta,
      accuracyRate: Math.round(accuracyRate * 100) / 100,
      responseTime: responseTime,
      accuracyDelta: accuracyDelta,
      timeDelta: timeDelta,
      interpretation: this._interpretPerformanceDelta(accuracyRate, responseTime)
    };
  }

  /**
   * 计算疲劳度维度的Delta值
   * 
   * @param {number} sessionDurationMinutes - 当前学习持续时间 (分钟)
   * @param {number} breakTakenMinutes - 已休息时间 (分钟)
   * @returns {number} 疲劳Delta值 (-0.2 到 0)
   * 
   * 逻辑:
   * - 持续学习 > 120分钟: -0.2 (疲劳很重)
   * - 持续学习 > 90分钟: -0.15 (疲劳较重)
   * - 持续学习 > 60分钟: -0.1 (有疲劳)
   * - 持续学习 > 45分钟: -0.05 (轻微疲劳)
   * - 持续学习 <= 45分钟: 0 (无疲劳)
   */
  calculateFatigueDelta(sessionDurationMinutes, breakTakenMinutes = 0) {
    // 考虑休息对疲劳的缓解
    const effectiveDuration = Math.max(0, sessionDurationMinutes - breakTakenMinutes * 0.5);

    let delta;
    if (effectiveDuration > 120) {
      delta = -0.2;
    } else if (effectiveDuration > 90) {
      delta = -0.15;
    } else if (effectiveDuration > 60) {
      delta = -0.1;
    } else if (effectiveDuration > 45) {
      delta = -0.05;
    } else {
      delta = 0;
    }

    return {
      delta: delta,
      sessionDurationMinutes: sessionDurationMinutes,
      breakTakenMinutes: breakTakenMinutes,
      effectiveDuration: Math.round(effectiveDuration),
      interpretation: this._interpretFatigueDelta(effectiveDuration),
      shouldTakeBreak: effectiveDuration > 60
    };
  }

  /**
   * 计算参与度维度的Delta值
   * 
   * @param {number} interactionFrequency - 交互频率 (次/分钟)
   * @param {number} completionRate - 任务完成率 (0-1)
   * @returns {number} 参与Delta值 (-0.1 到 0.2)
   */
  calculateEngagementDelta(interactionFrequency, completionRate = 1.0) {
    // 参与度评分 (0-1)
    const engagementScore = (interactionFrequency / 10 * 0.6 + completionRate * 0.4);
    
    let delta;
    if (engagementScore > 0.8) {
      delta = 0.2;  // 参与度高，可以增加难度
    } else if (engagementScore > 0.5) {
      delta = 0;    // 参与度适中
    } else {
      delta = -0.1; // 参与度低，降低难度
    }

    return {
      delta: delta,
      engagementScore: Math.round(engagementScore * 100) / 100,
      interactionFrequency: interactionFrequency,
      completionRate: completionRate,
      interpretation: this._interpretEngagementDelta(engagementScore)
    };
  }

  /**
   * 计算综合Delta值
   * 
   * @param {object} metrics - 用户学习指标
   * @param {number} metrics.wordsLearnedPerDay - 每天学习单词数
   * @param {number} metrics.accuracyRate - 准确率 (0-1)
   * @param {number} metrics.responseTime - 响应时间 (毫秒)
   * @param {number} metrics.sessionDurationMinutes - 学习时长 (分钟)
   * @param {number} metrics.breakTakenMinutes - 休息时长 (分钟)
   * @param {number} metrics.interactionFrequency - 交互频率 (次/分钟)
   * @param {number} metrics.completionRate - 完成率 (0-1)
   * @returns {object} 包含综合Delta和详细分解的对象
   */
  calculateDelta(metrics) {
    // 验证必需参数
    const requiredParams = ['wordsLearnedPerDay', 'accuracyRate', 'responseTime', 'sessionDurationMinutes'];
    for (const param of requiredParams) {
      if (metrics[param] === undefined) {
        throw new Error(`缺少必需参数: ${param}`);
      }
    }

    // 计算各维度Delta
    const speedResult = this.calculateSpeedDelta(metrics.wordsLearnedPerDay);
    const perfResult = this.calculatePerformanceDelta(metrics.accuracyRate, metrics.responseTime);
    const fatigueResult = this.calculateFatigueDelta(
      metrics.sessionDurationMinutes, 
      metrics.breakTakenMinutes || 0
    );
    const engagementResult = this.calculateEngagementDelta(
      metrics.interactionFrequency || 5,
      metrics.completionRate || 1.0
    );

    // 加权计算总Delta
    const weightedSpeed = speedResult.delta * this.weights.speed;
    const weightedPerf = perfResult.delta * this.weights.performance;
    const weightedFatigue = fatigueResult.delta * this.weights.fatigue;
    const weightedEngagement = engagementResult.delta * this.weights.engagement;

    const totalDelta = weightedSpeed + weightedPerf + weightedFatigue + weightedEngagement;

    // 限制Delta在合理范围内
    const clampedDelta = Math.min(
      this.deltaRange.max, 
      Math.max(this.deltaRange.min, totalDelta)
    );

    const result = {
      totalDelta: Math.round(clampedDelta * 100) / 100,
      breakdown: {
        speed: {
          delta: speedResult.delta,
          weighted: Math.round(weightedSpeed * 100) / 100,
          weight: this.weights.speed,
          details: speedResult
        },
        performance: {
          delta: perfResult.delta,
          weighted: Math.round(weightedPerf * 100) / 100,
          weight: this.weights.performance,
          details: perfResult
        },
        fatigue: {
          delta: fatigueResult.delta,
          weighted: Math.round(weightedFatigue * 100) / 100,
          weight: this.weights.fatigue,
          details: fatigueResult
        },
        engagement: {
          delta: engagementResult.delta,
          weighted: Math.round(weightedEngagement * 100) / 100,
          weight: this.weights.engagement,
          details: engagementResult
        }
      },
      timestamp: Date.now()
    };

    // 保存历史记录
    this.difficultyHistory.push(result);
    if (this.difficultyHistory.length > 100) {
      this.difficultyHistory.shift();
    }

    return result;
  }

  /**
   * 计算推荐的新难度值
   * 
   * @param {number} baselineLevel - 基准难度级别 (i值)
   * @param {object} metrics - 用户学习指标
   * @returns {object} 推荐难度和详细理由
   */
  getRecommendedDifficulty(baselineLevel, metrics) {
    const deltaResult = this.calculateDelta(metrics);
    const newDifficulty = baselineLevel + deltaResult.totalDelta;

    // 生成人类可读的理由
    const reasoning = this.generateReasoning(deltaResult, metrics);

    const recommendation = {
      currentLevel: baselineLevel,
      recommendedLevel: Math.round(newDifficulty * 100) / 100,
      delta: deltaResult.totalDelta,
      change: deltaResult.totalDelta > 0 ? 'increase' : deltaResult.totalDelta < 0 ? 'decrease' : 'maintain',
      reasoning: reasoning,
      breakdown: deltaResult.breakdown,
      confidence: this._calculateConfidence(deltaResult),
      timestamp: Date.now()
    };

    // 保存调整理由
    this.adjustmentReasons.push({
      recommendation: recommendation,
      timestamp: Date.now()
    });
    if (this.adjustmentReasons.length > 50) {
      this.adjustmentReasons.shift();
    }

    return recommendation;
  }

  /**
   * 生成人类可读的难度调整理由
   * 
   * @param {object} deltaResult - Delta计算结果
   * @param {object} metrics - 用户指标
   * @returns {array} 理由列表
   */
  generateReasoning(deltaResult, metrics) {
    const reasons = [];

    // 学习速度理由
    if (Math.abs(deltaResult.breakdown.speed.weighted) > 0.05) {
      reasons.push(deltaResult.breakdown.speed.details.interpretation);
    }

    // 性能表现理由
    if (Math.abs(deltaResult.breakdown.performance.weighted) > 0.05) {
      reasons.push(deltaResult.breakdown.performance.details.interpretation);
    }

    // 疲劳度理由
    if (deltaResult.breakdown.fatigue.details.shouldTakeBreak) {
      reasons.push(deltaResult.breakdown.fatigue.details.interpretation);
    }

    // 参与度理由
    if (Math.abs(deltaResult.breakdown.engagement.weighted) > 0.02) {
      reasons.push(deltaResult.breakdown.engagement.details.interpretation);
    }

    // 如果没有显著变化
    if (reasons.length === 0) {
      reasons.push('当前学习状态良好，维持现有难度');
    }

    return reasons;
  }

  /**
   * 获取难度调整历史
   * 
   * @param {number} limit - 最多返回的记录数
   * @returns {array} 历史记录
   */
  getDifficultyHistory(limit = 20) {
    return this.difficultyHistory.slice(-limit);
  }

  /**
   * 获取统计摘要
   * 
   * @returns {object} 统计信息
   */
  getStatisticsSummary() {
    const deltas = this.difficultyHistory.map(h => h.totalDelta);
    
    return {
      totalAdjustments: this.difficultyHistory.length,
      avgDelta: deltas.length > 0 ? 
        Math.round((deltas.reduce((a, b) => a + b, 0) / deltas.length) * 100) / 100 : 0,
      maxIncrease: deltas.length > 0 ? Math.max(...deltas) : 0,
      maxDecrease: deltas.length > 0 ? Math.min(...deltas) : 0,
      weights: this.weights,
      deltaRange: this.deltaRange
    };
  }

  // ========== 私有辅助方法 ==========

  _interpretSpeedDelta(speedRatio) {
    if (speedRatio > 2.0) {
      return '学习速度很快 (+0.5难度)';
    } else if (speedRatio > 1.5) {
      return '学习速度较快 (+0.3难度)';
    } else if (speedRatio > 1.0) {
      return '学习速度正常偏快 (+0.1难度)';
    } else if (speedRatio > 0.7) {
      return '学习速度正常偏慢 (-0.05难度)';
    } else if (speedRatio > 0.5) {
      return '学习速度较慢 (-0.1难度)';
    } else {
      return '学习速度很慢，建议降低难度 (-0.2难度)';
    }
  }

  _interpretPerformanceDelta(accuracyRate, responseTime) {
    let baseMsg = '';
    if (accuracyRate > 0.95) {
      baseMsg = '答题准确率很高 (+0.3难度)';
    } else if (accuracyRate > 0.85) {
      baseMsg = '答题准确率高 (+0.1难度)';
    } else if (accuracyRate >= 0.60) {
      baseMsg = '答题准确率适中 (维持难度)';
    } else {
      baseMsg = '答题准确率低，建议降低难度 (-0.3难度)';
    }

    if (responseTime < 1000) {
      baseMsg += '，但响应过快可能存在猜测 (-0.05难度)';
    }

    return baseMsg;
  }

  _interpretFatigueDelta(effectiveDuration) {
    if (effectiveDuration > 120) {
      return '学习时间过长(>2小时)，疲劳度很高，强烈建议休息 (-0.2难度)';
    } else if (effectiveDuration > 90) {
      return '学习时间较长(>1.5小时)，疲劳度较高，建议休息 (-0.15难度)';
    } else if (effectiveDuration > 60) {
      return '学习时间超过1小时，有疲劳感 (-0.1难度)';
    } else if (effectiveDuration > 45) {
      return '学习时间接近最佳时长，轻微疲劳 (-0.05难度)';
    } else {
      return '学习时间适中，无明显疲劳';
    }
  }

  _interpretEngagementDelta(engagementScore) {
    if (engagementScore > 0.8) {
      return '参与度很高，可以适当增加挑战 (+0.2难度)';
    } else if (engagementScore > 0.5) {
      return '参与度适中 (维持难度)';
    } else {
      return '参与度较低，建议降低难度以提高兴趣 (-0.1难度)';
    }
  }

  _calculateConfidence(deltaResult) {
    // 基于各维度的一致性计算置信度
    const deltas = [
      deltaResult.breakdown.speed.delta,
      deltaResult.breakdown.performance.delta,
      deltaResult.breakdown.fatigue.delta,
      deltaResult.breakdown.engagement.delta
    ];

    const avgDelta = deltas.reduce((a, b) => a + b, 0) / deltas.length;
    const variance = deltas.reduce((sum, d) => sum + Math.pow(d - avgDelta, 2), 0) / deltas.length;
    
    // 方差越小，置信度越高
    const confidence = Math.max(0, Math.min(1, 1 - variance));

    return Math.round(confidence * 100) / 100;
  }
}

// 导出模块
if (typeof module !== 'undefined' && module.exports) {
  module.exports = DynamicDifficultyEngine;
}
