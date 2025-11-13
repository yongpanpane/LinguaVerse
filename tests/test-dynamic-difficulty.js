/**
 * DynamicDifficultyEngine 单元测试
 * 
 * 测试覆盖：
 * 1. 学习速度Delta计算
 * 2. 性能表现Delta计算
 * 3. 疲劳度Delta计算
 * 4. 参与度Delta计算
 * 5. 综合Delta计算
 * 6. 推荐难度生成
 */

const DynamicDifficultyEngine = require('../src/core/dynamic-difficulty-engine.js');

// 简单的测试框架
class TestRunner {
  constructor(name) {
    this.name = name;
    this.passed = 0;
    this.failed = 0;
  }

  test(description, testFn) {
    try {
      testFn();
      this.passed++;
      console.log(`✅ ${description}`);
    } catch (error) {
      this.failed++;
      console.log(`❌ ${description}`);
      console.log(`   错误: ${error.message}`);
    }
  }

  assert(condition, message) {
    if (!condition) {
      throw new Error(message || '断言失败');
    }
  }

  assertEquals(actual, expected, message) {
    if (actual !== expected) {
      throw new Error(message || `期望 ${expected}, 实际 ${actual}`);
    }
  }

  assertNear(actual, expected, tolerance = 0.01, message) {
    if (Math.abs(actual - expected) > tolerance) {
      throw new Error(message || `期望 ${expected}±${tolerance}, 实际 ${actual}`);
    }
  }

  summary() {
    console.log(`\n========== ${this.name} 测试总结 ==========`);
    console.log(`通过: ${this.passed}`);
    console.log(`失败: ${this.failed}`);
    console.log(`总计: ${this.passed + this.failed}`);
    console.log(`成功率: ${((this.passed / (this.passed + this.failed)) * 100).toFixed(2)}%`);
  }
}

// 运行测试
function runTests() {
  const runner = new TestRunner('DynamicDifficultyEngine');

  console.log('\n========== 开始测试 DynamicDifficultyEngine ==========\n');

  // 测试1: 学习速度Delta
  runner.test('学习速度 - 很快(>2倍基准)', () => {
    const engine = new DynamicDifficultyEngine();
    const result = engine.calculateSpeedDelta(25, 10); // 2.5倍基准
    runner.assertEquals(result.delta, 0.5, '应返回+0.5');
    runner.assertNear(result.speedRatio, 2.5, 0.01, '速度比应为2.5');
  });

  runner.test('学习速度 - 较快(1.5-2倍)', () => {
    const engine = new DynamicDifficultyEngine();
    const result = engine.calculateSpeedDelta(17, 10); // 1.7倍基准
    runner.assertEquals(result.delta, 0.3, '应返回+0.3');
  });

  runner.test('学习速度 - 正常偏快(1.0-1.5倍)', () => {
    const engine = new DynamicDifficultyEngine();
    const result = engine.calculateSpeedDelta(12, 10); // 1.2倍基准
    runner.assertEquals(result.delta, 0.1, '应返回+0.1');
  });

  runner.test('学习速度 - 正常偏慢(0.7-1.0倍)', () => {
    const engine = new DynamicDifficultyEngine();
    const result = engine.calculateSpeedDelta(8, 10); // 0.8倍基准
    runner.assertEquals(result.delta, -0.05, '应返回-0.05');
  });

  runner.test('学习速度 - 较慢(0.5-0.7倍)', () => {
    const engine = new DynamicDifficultyEngine();
    const result = engine.calculateSpeedDelta(6, 10); // 0.6倍基准
    runner.assertEquals(result.delta, -0.1, '应返回-0.1');
  });

  runner.test('学习速度 - 很慢(<0.5倍)', () => {
    const engine = new DynamicDifficultyEngine();
    const result = engine.calculateSpeedDelta(4, 10); // 0.4倍基准
    runner.assertEquals(result.delta, -0.2, '应返回-0.2');
  });

  // 测试2: 性能表现Delta
  runner.test('性能表现 - 准确率很高(>95%)', () => {
    const engine = new DynamicDifficultyEngine();
    const result = engine.calculatePerformanceDelta(0.96, 3000);
    runner.assertEquals(result.delta, 0.3, '应返回+0.3');
  });

  runner.test('性能表现 - 准确率高(85-95%)', () => {
    const engine = new DynamicDifficultyEngine();
    const result = engine.calculatePerformanceDelta(0.88, 3000);
    runner.assertEquals(result.delta, 0.1, '应返回+0.1');
  });

  runner.test('性能表现 - 准确率适中(60-85%)', () => {
    const engine = new DynamicDifficultyEngine();
    const result = engine.calculatePerformanceDelta(0.70, 3000);
    runner.assertEquals(result.delta, 0, '应返回0');
  });

  runner.test('性能表现 - 准确率低(<60%)', () => {
    const engine = new DynamicDifficultyEngine();
    const result = engine.calculatePerformanceDelta(0.50, 3000);
    runner.assertEquals(result.delta, -0.3, '应返回-0.3');
  });

  runner.test('性能表现 - 响应时间过快(<1秒)', () => {
    const engine = new DynamicDifficultyEngine();
    const result = engine.calculatePerformanceDelta(0.95, 500);
    runner.assertEquals(result.timeDelta, -0.05, '应有-0.05的时间惩罚');
    runner.assertNear(result.delta, 0.25, 0.01, '总Delta应为0.3-0.05=0.25');
  });

  runner.test('性能表现 - 准确率超出范围抛出错误', () => {
    const engine = new DynamicDifficultyEngine();
    try {
      engine.calculatePerformanceDelta(1.5, 3000);
      runner.assert(false, '应该抛出错误');
    } catch (error) {
      runner.assert(error.message.includes('准确率'), '错误消息应提及准确率');
    }
  });

  // 测试3: 疲劳度Delta
  runner.test('疲劳度 - 无疲劳(<=45分钟)', () => {
    const engine = new DynamicDifficultyEngine();
    const result = engine.calculateFatigueDelta(40, 0);
    runner.assertEquals(result.delta, 0, '应返回0');
    runner.assertEquals(result.shouldTakeBreak, false, '不应建议休息');
  });

  runner.test('疲劳度 - 轻微疲劳(45-60分钟)', () => {
    const engine = new DynamicDifficultyEngine();
    const result = engine.calculateFatigueDelta(50, 0);
    runner.assertEquals(result.delta, -0.05, '应返回-0.05');
  });

  runner.test('疲劳度 - 有疲劳(60-90分钟)', () => {
    const engine = new DynamicDifficultyEngine();
    const result = engine.calculateFatigueDelta(75, 0);
    runner.assertEquals(result.delta, -0.1, '应返回-0.1');
    runner.assertEquals(result.shouldTakeBreak, true, '应建议休息');
  });

  runner.test('疲劳度 - 疲劳较重(90-120分钟)', () => {
    const engine = new DynamicDifficultyEngine();
    const result = engine.calculateFatigueDelta(100, 0);
    runner.assertEquals(result.delta, -0.15, '应返回-0.15');
  });

  runner.test('疲劳度 - 疲劳很重(>120分钟)', () => {
    const engine = new DynamicDifficultyEngine();
    const result = engine.calculateFatigueDelta(130, 0);
    runner.assertEquals(result.delta, -0.2, '应返回-0.2');
  });

  runner.test('疲劳度 - 休息可缓解疲劳', () => {
    const engine = new DynamicDifficultyEngine();
    const resultNoBreak = engine.calculateFatigueDelta(90, 0);
    const resultWithBreak = engine.calculateFatigueDelta(90, 20);
    runner.assert(resultWithBreak.delta > resultNoBreak.delta, '休息后疲劳度应降低');
  });

  // 测试4: 参与度Delta
  runner.test('参与度 - 高参与度', () => {
    const engine = new DynamicDifficultyEngine();
    const result = engine.calculateEngagementDelta(10, 0.9);
    runner.assertEquals(result.delta, 0.2, '高参与度应返回+0.2');
  });

  runner.test('参与度 - 适中参与度', () => {
    const engine = new DynamicDifficultyEngine();
    const result = engine.calculateEngagementDelta(6, 0.7);
    runner.assertEquals(result.delta, 0, '适中参与度应返回0');
  });

  runner.test('参与度 - 低参与度', () => {
    const engine = new DynamicDifficultyEngine();
    const result = engine.calculateEngagementDelta(2, 0.3);
    runner.assertEquals(result.delta, -0.1, '低参与度应返回-0.1');
  });

  // 测试5: 综合Delta计算
  runner.test('综合Delta - 所有维度正常', () => {
    const engine = new DynamicDifficultyEngine();
    const metrics = {
      wordsLearnedPerDay: 10,
      accuracyRate: 0.75,
      responseTime: 3000,
      sessionDurationMinutes: 40,
      breakTakenMinutes: 0,
      interactionFrequency: 5,
      completionRate: 1.0
    };
    const result = engine.calculateDelta(metrics);
    runner.assert(result.totalDelta >= -0.2 && result.totalDelta <= 0.5, 
      'Delta应在范围内');
    runner.assert(result.breakdown, '应包含分解信息');
  });

  runner.test('综合Delta - 学习表现优秀', () => {
    const engine = new DynamicDifficultyEngine();
    const metrics = {
      wordsLearnedPerDay: 20,  // 2倍基准
      accuracyRate: 0.96,      // >95%
      responseTime: 3000,
      sessionDurationMinutes: 30,
      interactionFrequency: 10
    };
    const result = engine.calculateDelta(metrics);
    runner.assert(result.totalDelta > 0, '优秀表现应提高难度');
  });

  runner.test('综合Delta - 学习困难', () => {
    const engine = new DynamicDifficultyEngine();
    const metrics = {
      wordsLearnedPerDay: 4,   // 0.4倍基准
      accuracyRate: 0.55,      // <60%
      responseTime: 5000,
      sessionDurationMinutes: 30
    };
    const result = engine.calculateDelta(metrics);
    runner.assert(result.totalDelta < 0, '学习困难应降低难度');
  });

  runner.test('综合Delta - 过度疲劳', () => {
    const engine = new DynamicDifficultyEngine();
    const metrics = {
      wordsLearnedPerDay: 10,
      accuracyRate: 0.75,
      responseTime: 3000,
      sessionDurationMinutes: 150  // 2.5小时
    };
    const result = engine.calculateDelta(metrics);
    runner.assert(result.breakdown.fatigue.delta < 0, '过度疲劳应降低难度');
  });

  runner.test('综合Delta - 缺少必需参数抛出错误', () => {
    const engine = new DynamicDifficultyEngine();
    try {
      engine.calculateDelta({
        wordsLearnedPerDay: 10
        // 缺少其他必需参数
      });
      runner.assert(false, '应该抛出错误');
    } catch (error) {
      runner.assert(error.message.includes('缺少必需参数'), '错误消息应提及缺少参数');
    }
  });

  // 测试6: 推荐难度生成
  runner.test('推荐难度 - 正常学习者', () => {
    const engine = new DynamicDifficultyEngine();
    const metrics = {
      wordsLearnedPerDay: 10,
      accuracyRate: 0.75,
      responseTime: 3000,
      sessionDurationMinutes: 40
    };
    const recommendation = engine.getRecommendedDifficulty(2.0, metrics);
    runner.assert(recommendation.currentLevel === 2.0, '应记录当前级别');
    runner.assert(recommendation.recommendedLevel !== undefined, '应有推荐级别');
    runner.assert(recommendation.reasoning.length > 0, '应有调整理由');
  });

  runner.test('推荐难度 - 提高难度', () => {
    const engine = new DynamicDifficultyEngine();
    const metrics = {
      wordsLearnedPerDay: 20,
      accuracyRate: 0.95,
      responseTime: 2000,
      sessionDurationMinutes: 30
    };
    const recommendation = engine.getRecommendedDifficulty(2.0, metrics);
    runner.assertEquals(recommendation.change, 'increase', '应建议提高难度');
    runner.assert(recommendation.delta > 0, 'Delta应为正数');
  });

  runner.test('推荐难度 - 降低难度', () => {
    const engine = new DynamicDifficultyEngine();
    const metrics = {
      wordsLearnedPerDay: 5,
      accuracyRate: 0.55,
      responseTime: 5000,
      sessionDurationMinutes: 30
    };
    const recommendation = engine.getRecommendedDifficulty(2.0, metrics);
    runner.assertEquals(recommendation.change, 'decrease', '应建议降低难度');
    runner.assert(recommendation.delta < 0, 'Delta应为负数');
  });

  runner.test('推荐难度 - 维持难度', () => {
    const engine = new DynamicDifficultyEngine();
    const metrics = {
      wordsLearnedPerDay: 10,
      accuracyRate: 0.75,
      responseTime: 3000,
      sessionDurationMinutes: 40
    };
    const recommendation = engine.getRecommendedDifficulty(2.0, metrics);
    runner.assertNear(recommendation.delta, 0, 0.1, 'Delta应接近0');
  });

  // 测试7: 历史记录
  runner.test('历史记录 - 正确保存难度历史', () => {
    const engine = new DynamicDifficultyEngine();
    const metrics = {
      wordsLearnedPerDay: 10,
      accuracyRate: 0.75,
      responseTime: 3000,
      sessionDurationMinutes: 40
    };
    
    engine.calculateDelta(metrics);
    engine.calculateDelta(metrics);
    engine.calculateDelta(metrics);
    
    const history = engine.getDifficultyHistory(10);
    runner.assertEquals(history.length, 3, '应有3条历史记录');
  });

  runner.test('历史记录 - 限制最大100条', () => {
    const engine = new DynamicDifficultyEngine();
    const metrics = {
      wordsLearnedPerDay: 10,
      accuracyRate: 0.75,
      responseTime: 3000,
      sessionDurationMinutes: 40
    };
    
    for (let i = 0; i < 150; i++) {
      engine.calculateDelta(metrics);
    }
    
    const history = engine.getDifficultyHistory(200);
    runner.assert(history.length <= 100, '历史记录不应超过100条');
  });

  // 测试8: 统计摘要
  runner.test('统计摘要 - 返回正确的统计信息', () => {
    const engine = new DynamicDifficultyEngine();
    const metrics = {
      wordsLearnedPerDay: 10,
      accuracyRate: 0.75,
      responseTime: 3000,
      sessionDurationMinutes: 40
    };
    
    engine.calculateDelta(metrics);
    
    const stats = engine.getStatisticsSummary();
    runner.assertEquals(stats.totalAdjustments, 1, '应有1次调整记录');
    runner.assert(stats.weights, '应包含权重信息');
    runner.assert(stats.deltaRange, '应包含Delta范围信息');
  });

  // 测试9: 权重配置
  runner.test('权重配置 - 权重总和为1.0', () => {
    const engine = new DynamicDifficultyEngine();
    const totalWeight = engine.weights.speed + 
                       engine.weights.performance + 
                       engine.weights.fatigue + 
                       engine.weights.engagement;
    runner.assertNear(totalWeight, 1.0, 0.001, '权重总和应为1.0');
  });

  // 显示测试总结
  runner.summary();
}

// 执行测试
runTests();
