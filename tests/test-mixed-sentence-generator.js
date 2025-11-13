/**
 * MixedSentenceGenerator 综合测试
 *
 * 测试覆盖：
 * 1. SemanticTokenizer - 语义分割
 * 2. ValueEstimator - 价值评估
 * 3. MixedSentenceGenerator - 混合生成
 * 4. 集成测试 - 端到端流程
 */

const SemanticTokenizer = require('../src/core/semantic-tokenizer.js');
const ValueEstimator = require('../src/core/value-estimator.js');
const MixedSentenceGenerator = require('../src/core/mixed-sentence-generator.js');

// 测试框架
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

  assertNear(actual, expected, tolerance = 0.1, message) {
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
  const runner = new TestRunner('混合句子生成器');

  console.log('\n========== 开始测试 MixedSentenceGenerator ==========\n');

  // ========== SemanticTokenizer 测试 ==========
  console.log('--- SemanticTokenizer 测试 ---\n');

  runner.test('基本分词 - 简单句子', () => {
    const tokenizer = new SemanticTokenizer();
    const tokens = tokenizer.tokenize('I love programming');
    runner.assert(tokens.length === 3, '应该有3个token');
    runner.assertEquals(tokens[0].text, 'I', '第一个token应该是I');
    runner.assertEquals(tokens[1].text, 'love', '第二个token应该是love');
  });

  runner.test('词性标注 - 冠词识别', () => {
    const tokenizer = new SemanticTokenizer();
    const tokens = tokenizer.tokenize('The cat is sleeping');
    const theToken = tokens.find(t => t.text.toLowerCase() === 'the');
    runner.assertEquals(theToken.partOfSpeech, 'article', 'the应该被标注为冠词');
    runner.assertEquals(theToken.importance, 'low', 'the应该是低重要性');
  });

  runner.test('词性标注 - 介词识别', () => {
    const tokenizer = new SemanticTokenizer();
    const tokens = tokenizer.tokenize('The book on the table');
    const onToken = tokens.find(t => t.text.toLowerCase() === 'on');
    runner.assertEquals(onToken.partOfSpeech, 'preposition', 'on应该被标注为介词');
  });

  runner.test('短语识别 - 动词短语', () => {
    const tokenizer = new SemanticTokenizer();
    const tokens = tokenizer.tokenize('Please look up the word');
    const phraseToken = tokens.find(t => t.isPhrase);
    runner.assert(phraseToken !== undefined, '应该识别出短语');
    runner.assert(phraseToken.text.includes('look up'), '应该识别出look up');
  });

  runner.test('学习价值计算 - 高重要性词', () => {
    const tokenizer = new SemanticTokenizer();
    const tokens = tokenizer.tokenize('The beautiful flower');
    const flowerToken = tokens.find(t => t.text === 'flower');
    runner.assert(flowerToken.learningValue > 0.7, '名词应该有较高学习价值');
  });

  runner.test('统计信息 - 正确统计', () => {
    const tokenizer = new SemanticTokenizer();
    const tokens = tokenizer.tokenize('I will take it back tomorrow');
    const stats = tokenizer.getStatistics(tokens);
    runner.assert(stats.totalTokens > 0, '应该有token统计');
    runner.assert(stats.avgLearningValue >= 0 && stats.avgLearningValue <= 1, '平均学习价值应在0-1之间');
  });

  // ========== ValueEstimator 测试 ==========
  console.log('\n--- ValueEstimator 测试 ---\n');

  runner.test('价值评估 - 基础评估', () => {
    const estimator = new ValueEstimator();
    const token = { text: 'book', learningValue: 0.8, importance: 'high' };
    const result = estimator.estimateValue(token, 'B1', 0.90);
    runner.assert(result.finalValue > 0, '最终价值应该大于0');
    runner.assert(result.finalValue <= 1, '最终价值不应该超过1');
  });

  runner.test('价值评估 - 高频词识别', () => {
    const estimator = new ValueEstimator();
    const token = { text: 'the', learningValue: 0.3, importance: 'low' };
    const result = estimator.estimateValue(token, 'A1', 0.97);
    runner.assert(result.frequencyAdjustment < 0.5, '高频词应有低频率调整值');
  });

  runner.test('价值评估 - 推荐学习判断', () => {
    const estimator = new ValueEstimator();
    const highValueToken = { text: 'programming', learningValue: 0.9, importance: 'high' };
    const lowValueToken = { text: 'the', learningValue: 0.2, importance: 'low' };

    const highResult = estimator.estimateValue(highValueToken, 'B1', 0.90);
    const lowResult = estimator.estimateValue(lowValueToken, 'B1', 0.90);

    runner.assert(
      highResult.shouldLearnInEnglish || !lowResult.shouldLearnInEnglish,
      '高价值词更应该用英文学习'
    );
  });

  runner.test('批量评估 - 正确处理数组', () => {
    const estimator = new ValueEstimator();
    const tokens = [
      { text: 'I', learningValue: 0.3, importance: 'low' },
      { text: 'love', learningValue: 0.8, importance: 'high' },
      { text: 'you', learningValue: 0.3, importance: 'low' }
    ];

    const results = estimator.estimateBatch(tokens, 'B1', 0.90);
    runner.assertEquals(results.length, 3, '应该返回3个评估结果');
  });

  runner.test('推荐tokens - 选择高价值词', () => {
    const estimator = new ValueEstimator();
    const estimates = [
      { token: 'the', finalValue: 0.3, shouldLearnInEnglish: false },
      { token: 'book', finalValue: 0.8, shouldLearnInEnglish: true },
      { token: 'programming', finalValue: 0.9, shouldLearnInEnglish: true }
    ];

    const recommended = estimator.getRecommendedTokens(estimates, 5);
    runner.assert(recommended.length > 0, '应该有推荐的tokens');
    runner.assert(recommended[0].finalValue >= 0.8, '推荐的第一个token应该有高价值');
  });

  // ========== MixedSentenceGenerator 测试 ==========
  console.log('\n--- MixedSentenceGenerator 测试 ---\n');

  runner.test('基本生成 - 简单句子', () => {
    const generator = new MixedSentenceGenerator();
    const result = generator.generate('I love programming', 0.90, 'B1');

    runner.assert(result.original === 'I love programming', '原始句子应保留');
    runner.assert(result.mixed && result.mixed.length > 0, '应该生成混合句子');
    runner.assert(result.metadata !== undefined, '应该有元数据');
  });

  runner.test('熵值控制 - 高熵值(更多英文)', () => {
    const generator = new MixedSentenceGenerator();
    const lowEntropyResult = generator.generate('I love programming', 0.30, 'C2');
    const highEntropyResult = generator.generate('I love programming', 0.90, 'A1');

    runner.assert(
      lowEntropyResult.metadata.englishPercent >= highEntropyResult.metadata.englishPercent,
      '高CEFR等级(低熵值)应该有更多英文'
    );
  });

  runner.test('CEFR适配 - A1级别(更多中文)', () => {
    const generator = new MixedSentenceGenerator();
    const result = generator.generate('The cat is on the table', 0.97, 'A1');

    runner.assert(result.cefrLevel === 'A1', 'CEFR等级应该记录');
    runner.assert(result.metadata.chinesePercent > 50, 'A1级别应该有更多中文');
  });

  runner.test('CEFR适配 - C2级别(更多英文)', () => {
    const generator = new MixedSentenceGenerator();
    const result = generator.generate('The cat is on the table', 0.30, 'C2');

    runner.assert(result.cefrLevel === 'C2', 'CEFR等级应该记录');
    runner.assert(result.metadata.englishPercent > 50, 'C2级别应该有更多英文');
  });

  runner.test('熵值准确性 - 实际熵值接近目标', () => {
    const generator = new MixedSentenceGenerator();
    const result = generator.generate(
      'I love programming and creating new things',
      0.80,
      'B1'
    );

    runner.assertNear(result.actualEntropy, result.targetEntropy, 0.3, '实际熵值应接近目标');
  });

  runner.test('元数据完整性 - 包含所有必要信息', () => {
    const generator = new MixedSentenceGenerator();
    const result = generator.generate('I love programming', 0.90, 'B1');
    const meta = result.metadata;

    runner.assert(meta.tokenCount > 0, '应该有token计数');
    runner.assert(meta.englishTokens !== undefined, '应该有英文token数');
    runner.assert(meta.chineseTokens !== undefined, '应该有中文token数');
    runner.assert(meta.avgTokenValue !== undefined, '应该有平均价值');
    runner.assert(meta.keyTokens !== undefined, '应该有关键tokens');
  });

  runner.test('批量生成 - 处理多个句子', () => {
    const generator = new MixedSentenceGenerator();
    const sentences = [
      'I love programming',
      'The cat is sleeping',
      'We will go tomorrow'
    ];

    const results = generator.generateBatch(sentences, 0.90, 'B1');
    runner.assertEquals(results.length, 3, '应该生成3个结果');
  });

  runner.test('统计信息 - 正确累计', () => {
    const generator = new MixedSentenceGenerator();
    generator.generate('I love programming', 0.90, 'B1');
    generator.generate('The cat is sleeping', 0.90, 'B1');

    const stats = generator.getStatisticsSummary();
    runner.assertEquals(stats.totalGenerated, 2, '应该记录2次生成');
    runner.assert(stats.avgEntropyDeviation >= 0, '平均偏差应该非负');
  });

  // ========== 边界条件测试 ==========
  console.log('\n--- 边界条件测试 ---\n');

  runner.test('边界条件 - 空句子抛出错误', () => {
    const generator = new MixedSentenceGenerator();
    try {
      generator.generate('', 0.90, 'B1');
      runner.assert(false, '应该抛出错误');
    } catch (error) {
      runner.assert(error.message.includes('非空'), '错误消息应提及非空');
    }
  });

  runner.test('边界条件 - 熵值超出范围抛出错误', () => {
    const generator = new MixedSentenceGenerator();
    try {
      generator.generate('I love you', 1.5, 'B1');
      runner.assert(false, '应该抛出错误');
    } catch (error) {
      runner.assert(error.message.includes('0-1'), '错误消息应提及0-1范围');
    }
  });

  runner.test('边界条件 - 单词句子正常处理', () => {
    const generator = new MixedSentenceGenerator();
    const result = generator.generate('Hello', 0.90, 'B1');
    runner.assert(result.mixed && result.mixed.length > 0, '单词句子应能正常处理');
  });

  runner.test('边界条件 - 长句子正常处理', () => {
    const generator = new MixedSentenceGenerator();
    const longSentence = 'I really love programming because it allows me to create amazing things and solve interesting problems every day';
    const result = generator.generate(longSentence, 0.90, 'B1');
    runner.assert(result.metadata.tokenCount > 10, '长句子应该被正确分割');
  });

  // ========== 集成测试 ==========
  console.log('\n--- 集成测试 ---\n');

  runner.test('集成 - 完整工作流程', () => {
    const generator = new MixedSentenceGenerator();

    // A1学习者
    const a1Result = generator.generate(
      'The quick brown fox jumps over the lazy dog',
      0.97,
      'A1'
    );

    // B1学习者
    const b1Result = generator.generate(
      'The quick brown fox jumps over the lazy dog',
      0.90,
      'B1'
    );

    // C2学习者
    const c2Result = generator.generate(
      'The quick brown fox jumps over the lazy dog',
      0.30,
      'C2'
    );

    // 验证：A1应该有最多中文，C2应该有最多英文
    runner.assert(
      a1Result.metadata.chinesePercent > b1Result.metadata.chinesePercent,
      'A1应该比B1有更多中文'
    );
    runner.assert(
      b1Result.metadata.chinesePercent > c2Result.metadata.chinesePercent,
      'B1应该比C2有更多中文'
    );
  });

  runner.test('集成 - 实际使用场景模拟', () => {
    const generator = new MixedSentenceGenerator();

    // 模拟B1学习者学习一段对话
    const dialogue = [
      'Hello, how are you?',
      'I am fine, thank you.',
      'What are you doing today?',
      'I will go to the library.'
    ];

    const results = generator.generateBatch(dialogue, 0.90, 'B1');

    runner.assertEquals(results.length, 4, '应该生成4个混合句子');

    // 所有结果应该有合理的熵值
    results.forEach(result => {
      runner.assert(result.actualEntropy >= 0 && result.actualEntropy <= 1, '熵值应在合理范围');
    });
  });

  // 显示测试总结
  runner.summary();

  // 显示示例输出
  console.log('\n========== 示例输出 ==========\n');

  const generator = new MixedSentenceGenerator();
  const exampleResult = generator.generate(
    'I love reading books in the library',
    0.90,
    'B1'
  );

  console.log('原始句子:', exampleResult.original);
  console.log('混合句子:', exampleResult.mixed);
  console.log('目标熵值:', exampleResult.targetEntropy);
  console.log('实际熵值:', exampleResult.actualEntropy);
  console.log('熵值偏差:', exampleResult.entropyDeviation.toFixed(3));
  console.log('\n元数据:');
  console.log('  Token总数:', exampleResult.metadata.tokenCount);
  console.log('  英文tokens:', exampleResult.metadata.englishTokens, `(${exampleResult.metadata.englishPercent}%)`);
  console.log('  中文tokens:', exampleResult.metadata.chineseTokens, `(${exampleResult.metadata.chinesePercent}%)`);
  console.log('  熵值准确度:', exampleResult.metadata.entropyAccuracy + '%');
  console.log('  关键词汇:', exampleResult.metadata.keyTokens.join(', '));
}

// 执行测试
runTests();
