/**
 * 混合句子生成器演示
 *
 * 展示如何使用MixedSentenceGenerator创建自适应的中英混合学习内容
 */

const MixedSentenceGenerator = require('../src/core/mixed-sentence-generator.js');

console.log('\n==========  混合句子生成器演示 ==========\n');

// 初始化生成器
const generator = new MixedSentenceGenerator();

// 演示场景1: 不同CEFR等级的学习者看到不同的混合句子
console.log('========== 场景1: CEFR等级适配 ==========\n');

const sentence1 = 'I love reading books in the library every weekend';

// A1初学者 (97% 中文 + 3% 英文)
console.log('【A1初学者】');
const a1Result = generator.generate(sentence1, 0.97, 'A1');
console.log(`原句: ${a1Result.original}`);
console.log(`混合: ${a1Result.mixed}`);
console.log(`熵值: ${a1Result.actualEntropy} (目标: ${a1Result.targetEntropy})`);
console.log(`比例: ${a1Result.metadata.englishPercent}% 英文 + ${a1Result.metadata.chinesePercent}% 中文\n`);

// B1中级学习者 (90% 中文 + 10% 英文)
console.log('【B1中级学习者】');
const b1Result = generator.generate(sentence1, 0.90, 'B1');
console.log(`原句: ${b1Result.original}`);
console.log(`混合: ${b1Result.mixed}`);
console.log(`熵值: ${b1Result.actualEntropy} (目标: ${b1Result.targetEntropy})`);
console.log(`比例: ${b1Result.metadata.englishPercent}% 英文 + ${b1Result.metadata.chinesePercent}% 中文\n`);

// C2高级学习者 (30% 中文 + 70% 英文)
console.log('【C2高级学习者】');
const c2Result = generator.generate(sentence1, 0.30, 'C2');
console.log(`原句: ${c2Result.original}`);
console.log(`混合: ${c2Result.mixed}`);
console.log(`熵值: ${c2Result.actualEntropy} (目标: ${c2Result.targetEntropy})`);
console.log(`比例: ${c2Result.metadata.englishPercent}% 英文 + ${c2Result.metadata.chinesePercent}% 中文\n`);

// 演示场景2: 日常对话场景
console.log('\n========== 场景2: 日常对话学习 ==========\n');

const dialogue = [
  'Hello, how are you today?',
  'I am fine, thank you very much.',
  'What are you going to do this weekend?',
  'I will go to the park with my friends.'
];

console.log('【B1学习者的对话学习】\n');
dialogue.forEach((line, index) => {
  const result = generator.generate(line, 0.90, 'B1');
  console.log(`${index + 1}. 原句: ${result.original}`);
  console.log(`   混合: ${result.mixed}`);
  console.log(`   关键词: ${result.metadata.keyTokens.join(', ')}\n`);
});

// 演示场景3: 新闻阅读场景
console.log('========== 场景3: 新闻文章学习 ==========\n');

const newsArticle = [
  'The weather will be sunny tomorrow.',
  'Many people will go out for activities.',
  'Please remember to bring water and sunscreen.'
];

console.log('【B2学习者的新闻阅读】\n');
newsArticle.forEach((line, index) => {
  const result = generator.generate(line, 0.70, 'B2');
  console.log(`${index + 1}. ${result.mixed}`);
  console.log(`   [熵值: ${result.actualEntropy}, 英文: ${result.metadata.englishPercent}%]\n`);
});

// 演示场景4: 批量生成与统计
console.log('========== 场景4: 批量生成与分析 ==========\n');

const learningMaterials = [
  'Good morning, everyone.',
  'Today we will learn about animals.',
  'The cat is a very cute animal.',
  'Dogs are our best friends.',
  'Birds can fly in the sky.'
];

console.log('【为A2学习者批量生成学习材料】\n');
const batchResults = generator.generateBatch(learningMaterials, 0.94, 'A2');

batchResults.forEach((result, index) => {
  console.log(`${index + 1}. ${result.mixed}`);
});

console.log('\n批量生成统计:');
const avgEntropy = batchResults.reduce((sum, r) => sum + r.actualEntropy, 0) / batchResults.length;
const avgEnglishPercent = batchResults.reduce((sum, r) => sum + r.metadata.englishPercent, 0) / batchResults.length;
console.log(`  平均熵值: ${avgEntropy.toFixed(2)}`);
console.log(`  平均英文占比: ${avgEnglishPercent.toFixed(1)}%`);
console.log(`  总句子数: ${batchResults.length}`);

// 演示场景5: 逐步提升难度
console.log('\n========== 场景5: 逐步提升难度 ==========\n');

const practicePhases = [
  { week: 1, entropy: 0.97, level: 'A1', desc: '第1周 - 几乎全中文辅助' },
  { week: 4, entropy: 0.94, level: 'A2', desc: '第4周 - 适度增加英文' },
  { week: 8, entropy: 0.90, level: 'B1', desc: '第8周 - 显著提升英文' },
  { week: 12, entropy: 0.70, level: 'B2', desc: '第12周 - 英文为主' }
];

const progressSentence = 'I want to learn English very well';

console.log('【同一句子的学习进度演变】\n');
practicePhases.forEach(phase => {
  const result = generator.generate(progressSentence, phase.entropy, phase.level);
  console.log(`${phase.desc}`);
  console.log(`  ${result.mixed}`);
  console.log(`  [英文: ${result.metadata.englishPercent}%, 熵值: ${result.actualEntropy}]\n`);
});

// 演示场景6: 元数据分析
console.log('========== 场景6: 详细元数据分析 ==========\n');

const analysisSentence = 'The quick brown fox jumps over the lazy dog';
const analysisResult = generator.generate(analysisSentence, 0.90, 'B1');

console.log(`原句: ${analysisResult.original}`);
console.log(`混合: ${analysisResult.mixed}\n`);

console.log('【详细分析】');
console.log(`  Token总数: ${analysisResult.metadata.tokenCount}`);
console.log(`  英文tokens: ${analysisResult.metadata.englishTokens} (${analysisResult.metadata.englishPercent}%)`);
console.log(`  中文tokens: ${analysisResult.metadata.chineseTokens} (${analysisResult.metadata.chinesePercent}%)`);
console.log(`  高价值tokens: ${analysisResult.metadata.highValueTokens}`);
console.log(`  平均token价值: ${analysisResult.metadata.avgTokenValue}`);
console.log(`  熵值准确度: ${analysisResult.metadata.entropyAccuracy}%`);
console.log(`  目标熵值: ${analysisResult.targetEntropy}`);
console.log(`  实际熵值: ${analysisResult.actualEntropy}`);
console.log(`  熵值偏差: ${analysisResult.entropyDeviation.toFixed(3)}`);

console.log('\n【关键学习词汇】');
console.log(`  ${analysisResult.metadata.keyTokens.join(', ')}`);

console.log('\n【辅助支持词汇】');
analysisResult.metadata.supportTokens.forEach(token => {
  console.log(`  ${token.english} → ${token.chinese}`);
});

// 系统统计
console.log('\n========== 系统统计信息 ==========\n');

const systemStats = generator.getStatisticsSummary();
console.log('生成器统计:');
console.log(`  总生成次数: ${systemStats.totalGenerated}`);
console.log(`  平均熵值偏差: ${systemStats.avgEntropyDeviation}`);
console.log(`  平均熵值准确度: ${systemStats.avgEntropyAccuracy}`);
console.log(`  最后生成时间: ${systemStats.lastGeneration}`);

// 应用建议
console.log('\n========== 应用建议 ==========\n');

console.log('1. **初学者 (A1-A2)**:');
console.log('   - 使用高熵值 (0.94-0.97)');
console.log('   - 大量中文辅助理解');
console.log('   - 关注高频词汇的英文形式');

console.log('\n2. **中级学习者 (B1-B2)**:');
console.log('   - 使用中等熵值 (0.70-0.90)');
console.log('   - 平衡中英文混合');
console.log('   - 逐步减少中文依赖');

console.log('\n3. **高级学习者 (C1-C2)**:');
console.log('   - 使用低熵值 (0.30-0.50)');
console.log('   - 以英文为主，中文点缀');
console.log('   - 只在难词和专业术语处提供中文');

console.log('\n4. **自适应策略**:');
console.log('   - 根据学习者表现动态调整熵值');
console.log('   - 准确率高时降低熵值（增加英文）');
console.log('   - 遇到困难时提高熵值（增加中文）');
console.log('   - 定期评估并更新CEFR等级');

console.log('\n========== 演示完成 ==========\n');
