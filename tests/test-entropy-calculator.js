/**
 * EntropyCalculator 单元测试
 * 
 * 测试覆盖：
 * 1. 基本熵值计算
 * 2. CEFR等级映射
 * 3. 反馈调整
 * 4. 混合比例计算
 * 5. 边界条件处理
 */

const EntropyCalculator = require('../src/core/entropy-calculator.js');

// 简单的测试框架
class TestRunner {
  constructor(name) {
    this.name = name;
    this.passed = 0;
    this.failed = 0;
    this.tests = [];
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
  const runner = new TestRunner('EntropyCalculator');

  console.log('\n========== 开始测试 EntropyCalculator ==========\n');

  // 测试1: 基本熵值计算
  runner.test('基本熵值计算 - 50/50混合', () => {
    const calculator = new EntropyCalculator();
    const entropy = calculator.calculateEntropy(50, 50);
    runner.assertNear(entropy, 1.0, 0.01, '50/50混合应该产生接近1.0的熵值');
  });

  runner.test('基本熵值计算 - 100/0完全中文', () => {
    const calculator = new EntropyCalculator();
    const entropy = calculator.calculateEntropy(100, 0);
    runner.assertEquals(entropy, 0, '100/0应该产生0熵值');
  });

  runner.test('基本熵值计算 - 0/100完全英文', () => {
    const calculator = new EntropyCalculator();
    const entropy = calculator.calculateEntropy(0, 100);
    runner.assertEquals(entropy, 0, '0/100应该产生0熵值');
  });

  runner.test('基本熵值计算 - 90/10混合(A1级别)', () => {
    const calculator = new EntropyCalculator();
    const entropy = calculator.calculateEntropy(97, 3);
    runner.assertNear(entropy, 0.97, 0.5, 'A1级别混合应接近0.97');
  });

  // 测试2: CEFR等级映射
  runner.test('CEFR映射 - A1级别', () => {
    const calculator = new EntropyCalculator();
    const config = calculator.getTargetEntropyByCEFR('A1');
    runner.assertEquals(config.targetEntropy, 0.97, 'A1目标熵值应为0.97');
    runner.assertEquals(config.chinesePercent, 97, 'A1中文占比应为97%');
    runner.assertEquals(config.englishPercent, 3, 'A1英文占比应为3%');
  });

  runner.test('CEFR映射 - B1级别', () => {
    const calculator = new EntropyCalculator();
    const config = calculator.getTargetEntropyByCEFR('B1');
    runner.assertEquals(config.targetEntropy, 0.90, 'B1目标熵值应为0.90');
    runner.assertEquals(config.chinesePercent, 90, 'B1中文占比应为90%');
    runner.assertEquals(config.englishPercent, 10, 'B1英文占比应为10%');
  });

  runner.test('CEFR映射 - C2级别', () => {
    const calculator = new EntropyCalculator();
    const config = calculator.getTargetEntropyByCEFR('C2');
    runner.assertEquals(config.targetEntropy, 0.30, 'C2目标熵值应为0.30');
    runner.assertEquals(config.chinesePercent, 30, 'C2中文占比应为30%');
    runner.assertEquals(config.englishPercent, 70, 'C2英文占比应为70%');
  });

  runner.test('CEFR映射 - 无效等级返回默认B1', () => {
    const calculator = new EntropyCalculator();
    const config = calculator.getTargetEntropyByCEFR('XYZ');
    runner.assertEquals(config.targetEntropy, 0.90, '无效等级应返回B1默认值');
  });

  // 测试3: 反馈调整
  runner.test('反馈调整 - 难度太高降低熵值', () => {
    const calculator = new EntropyCalculator();
    const result = calculator.adjustEntropyByFeedback(0.90, -0.5, 0.1);
    runner.assert(result.newEntropy < 0.90, '难度太高应该降低熵值');
    runner.assertNear(result.adjustment, -0.05, 0.01, '调整幅度应接近-0.05');
  });

  runner.test('反馈调整 - 难度太低提高熵值', () => {
    const calculator = new EntropyCalculator();
    const result = calculator.adjustEntropyByFeedback(0.70, 0.5, 0.1);
    runner.assert(result.newEntropy > 0.70, '难度太低应该提高熵值');
    runner.assertNear(result.adjustment, 0.05, 0.01, '调整幅度应接近0.05');
  });

  runner.test('反馈调整 - 边界值不超过0.99', () => {
    const calculator = new EntropyCalculator();
    const result = calculator.adjustEntropyByFeedback(0.95, 1.0, 0.1);
    runner.assert(result.newEntropy <= 0.99, '熵值不应超过0.99');
  });

  runner.test('反馈调整 - 边界值不低于0.1', () => {
    const calculator = new EntropyCalculator();
    const result = calculator.adjustEntropyByFeedback(0.15, -1.0, 0.1);
    runner.assert(result.newEntropy >= 0.1, '熵值不应低于0.1');
  });

  // 测试4: 混合比例计算
  runner.test('混合比例 - 0.90熵值', () => {
    const calculator = new EntropyCalculator();
    const ratio = calculator.getMixRatio(0.90);
    runner.assertEquals(ratio.chinese.percent, 90, '中文应为90%');
    runner.assertEquals(ratio.english.percent, 10, '英文应为10%');
  });

  runner.test('混合比例 - 0.50熵值', () => {
    const calculator = new EntropyCalculator();
    const ratio = calculator.getMixRatio(0.50);
    runner.assertEquals(ratio.chinese.percent, 50, '中文应为50%');
    runner.assertEquals(ratio.english.percent, 50, '英文应为50%');
  });

  // 测试5: 边界条件
  runner.test('边界条件 - 负权重抛出错误', () => {
    const calculator = new EntropyCalculator();
    try {
      calculator.calculateEntropy(-10, 50);
      runner.assert(false, '应该抛出错误');
    } catch (error) {
      runner.assert(error.message.includes('负数'), '错误消息应提及负数');
    }
  });

  runner.test('边界条件 - 零总权重抛出错误', () => {
    const calculator = new EntropyCalculator();
    try {
      calculator.calculateEntropy(0, 0);
      runner.assert(false, '应该抛出错误');
    } catch (error) {
      runner.assert(error.message.includes('总权重'), '错误消息应提及总权重');
    }
  });

  runner.test('边界条件 - 反馈分数超出范围抛出错误', () => {
    const calculator = new EntropyCalculator();
    try {
      calculator.adjustEntropyByFeedback(0.9, 1.5, 0.1);
      runner.assert(false, '应该抛出错误');
    } catch (error) {
      runner.assert(error.message.includes('反馈分数'), '错误消息应提及反馈分数');
    }
  });

  // 测试6: 历史记录
  runner.test('历史记录 - 正确保存熵值历史', () => {
    const calculator = new EntropyCalculator();
    calculator.calculateEntropy(90, 10);
    calculator.calculateEntropy(80, 20);
    calculator.calculateEntropy(70, 30);
    
    const history = calculator.getEntropyHistory(10);
    runner.assertEquals(history.length, 3, '应该有3条历史记录');
  });

  runner.test('历史记录 - 限制最大100条', () => {
    const calculator = new EntropyCalculator();
    for (let i = 0; i < 150; i++) {
      calculator.calculateEntropy(90, 10);
    }
    
    const history = calculator.getEntropyHistory(200);
    runner.assert(history.length <= 100, '历史记录不应超过100条');
  });

  // 测试7: 趋势分析
  runner.test('趋势分析 - 识别上升趋势', () => {
    const calculator = new EntropyCalculator();
    calculator.calculateEntropy(90, 10);  // ~0.47
    calculator.calculateEntropy(70, 30);  // ~0.88
    calculator.calculateEntropy(50, 50);  // 1.0
    
    const trend = calculator.getEntropTrend(86400000);
    runner.assertEquals(trend.trend, 'increasing', '应识别为上升趋势');
  });

  // 测试8: 统计摘要
  runner.test('统计摘要 - 返回正确的统计信息', () => {
    const calculator = new EntropyCalculator();
    calculator.calculateEntropy(90, 10);
    calculator.adjustEntropyByFeedback(0.9, 0.1, 0.1);
    
    const stats = calculator.getStatisticsSummary();
    runner.assert(stats.totalCalculations > 0, '应有计算次数记录');
    runner.assertEquals(stats.feedbackCount, 1, '应有1次反馈记录');
    runner.assert(stats.availableLevels.length === 6, '应有6个CEFR等级');
  });

  // 显示测试总结
  runner.summary();
}

// 执行测试
runTests();
