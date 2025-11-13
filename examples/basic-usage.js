/**
 * LinguaVerse 基础使用示例
 * 
 * 演示如何使用EntropyCalculator和DynamicDifficultyEngine
 * 创建一个简单的自适应学习系统
 */

const EntropyCalculator = require('../src/core/entropy-calculator.js');
const DynamicDifficultyEngine = require('../src/core/dynamic-difficulty-engine.js');

// ==========  模拟学习场景 ==========

console.log('\n==========  LinguaVerse 自适应学习演示 ==========\n');

// 1. 初始化系统
const entropyCalc = new EntropyCalculator();
const difficultyEngine = new DynamicDifficultyEngine();

// 2. 学习者初始档案
const learnerProfile = {
  name: '张三',
  cefrLevel: 'B1',           // 中级水平
  currentDifficulty: 2.0,     // 基准难度 i=2
  sessionCount: 0,
  totalWordsLearned: 0
};

console.log(`学习者: ${learnerProfile.name}`);
console.log(`CEFR等级: ${learnerProfile.cefrLevel}`);
console.log(`当前难度: ${learnerProfile.currentDifficulty}`);

// 3. 获取目标熵值和混合比例
const targetConfig = entropyCalc.getTargetEntropyByCEFR(learnerProfile.cefrLevel);
console.log(`\n--- 内容生成参数 ---`);
console.log(`目标熵值: ${targetConfig.targetEntropy}`);
console.log(`混合比例: ${targetConfig.chinesePercent}% 中文 + ${targetConfig.englishPercent}% 英文`);
console.log(`等级描述: ${targetConfig.description}`);

const mixRatio = entropyCalc.getMixRatio(targetConfig.targetEntropy);
console.log(`生成指南: ${mixRatio.description}`);

// 4. 模拟第一次学习会话
console.log(`\n========== 第1次学习会话 ==========`);

const session1Metrics = {
  wordsLearnedPerDay: 10,
  accuracyRate: 0.75,
  responseTime: 3000,
  sessionDurationMinutes: 40,
  breakTakenMinutes: 0,
  interactionFrequency: 5,
  completionRate: 1.0
};

console.log(`学习指标:`);
console.log(`  每天学习单词: ${session1Metrics.wordsLearnedPerDay}个`);
console.log(`  准确率: ${(session1Metrics.accuracyRate * 100).toFixed(1)}%`);
console.log(`  响应时间: ${session1Metrics.responseTime}ms`);
console.log(`  学习时长: ${session1Metrics.sessionDurationMinutes}分钟`);

// 计算难度调整
const recommendation1 = difficultyEngine.getRecommendedDifficulty(
  learnerProfile.currentDifficulty,
  session1Metrics
);

console.log(`\n难度调整建议:`);
console.log(`  当前难度: ${recommendation1.currentLevel}`);
console.log(`  推荐难度: ${recommendation1.recommendedLevel}`);
console.log(`  Delta值: ${recommendation1.delta}`);
console.log(`  调整方向: ${recommendation1.change}`);
console.log(`  置信度: ${(recommendation1.confidence * 100).toFixed(1)}%`);
console.log(`\n调整理由:`);
recommendation1.reasoning.forEach((reason, i) => {
  console.log(`  ${i + 1}. ${reason}`);
});

// 更新学习者档案
learnerProfile.currentDifficulty = recommendation1.recommendedLevel;
learnerProfile.sessionCount += 1;
learnerProfile.totalWordsLearned += session1Metrics.wordsLearnedPerDay;

// 5. 模拟第二次学习会话 - 表现优秀
console.log(`\n========== 第2次学习会话 (表现优秀) ==========`);

const session2Metrics = {
  wordsLearnedPerDay: 18,    // 学习速度提高
  accuracyRate: 0.92,        // 准确率提高
  responseTime: 2500,        // 响应时间缩短
  sessionDurationMinutes: 35,
  interactionFrequency: 8,
  completionRate: 1.0
};

console.log(`学习指标:`);
console.log(`  每天学习单词: ${session2Metrics.wordsLearnedPerDay}个 (提高80%)`);
console.log(`  准确率: ${(session2Metrics.accuracyRate * 100).toFixed(1)}% (提高17%)`);
console.log(`  响应时间: ${session2Metrics.responseTime}ms (缩短17%)`);

const recommendation2 = difficultyEngine.getRecommendedDifficulty(
  learnerProfile.currentDifficulty,
  session2Metrics
);

console.log(`\n难度调整建议:`);
console.log(`  当前难度: ${recommendation2.currentLevel}`);
console.log(`  推荐难度: ${recommendation2.recommendedLevel}`);
console.log(`  Delta值: ${recommendation2.delta} (应提高难度)`);
console.log(`\n调整理由:`);
recommendation2.reasoning.forEach((reason, i) => {
  console.log(`  ${i + 1}. ${reason}`);
});

// 更新档案
learnerProfile.currentDifficulty = recommendation2.recommendedLevel;
learnerProfile.sessionCount += 1;
learnerProfile.totalWordsLearned += session2Metrics.wordsLearnedPerDay;

// 6. 模拟第三次学习会话 - 学习疲劳
console.log(`\n========== 第3次学习会话 (学习疲劳) ==========`);

const session3Metrics = {
  wordsLearnedPerDay: 12,
  accuracyRate: 0.68,        // 准确率下降
  responseTime: 4500,        // 响应时间变慢
  sessionDurationMinutes: 95, // 学习时间过长
  breakTakenMinutes: 0,
  interactionFrequency: 3,
  completionRate: 0.7
};

console.log(`学习指标:`);
console.log(`  每天学习单词: ${session3Metrics.wordsLearnedPerDay}个`);
console.log(`  准确率: ${(session3Metrics.accuracyRate * 100).toFixed(1)}% (下降)`);
console.log(`  响应时间: ${session3Metrics.responseTime}ms (变慢)`);
console.log(`  学习时长: ${session3Metrics.sessionDurationMinutes}分钟 (过长!)`);

const recommendation3 = difficultyEngine.getRecommendedDifficulty(
  learnerProfile.currentDifficulty,
  session3Metrics
);

console.log(`\n难度调整建议:`);
console.log(`  当前难度: ${recommendation3.currentLevel}`);
console.log(`  推荐难度: ${recommendation3.recommendedLevel}`);
console.log(`  Delta值: ${recommendation3.delta} (应降低难度)`);
console.log(`\n⚠️  调整理由:`);
recommendation3.reasoning.forEach((reason, i) => {
  console.log(`  ${i + 1}. ${reason}`);
});

// 特别提示疲劳警告
const fatigueResult = difficultyEngine.calculateFatigueDelta(
  session3Metrics.sessionDurationMinutes,
  session3Metrics.breakTakenMinutes
);
if (fatigueResult.shouldTakeBreak) {
  console.log(`\n💤 系统建议: ${fatigueResult.interpretation}`);
  console.log(`   请休息至少15分钟后再继续学习！`);
}

// 更新档案
learnerProfile.currentDifficulty = recommendation3.recommendedLevel;
learnerProfile.sessionCount += 1;
learnerProfile.totalWordsLearned += session3Metrics.wordsLearnedPerDay;

// 7. 根据用户反馈调整熵值
console.log(`\n========== 用户反馈处理 ==========`);

// 假设用户在第3次会话后反馈内容太难
const userFeedback = -0.4;  // -1到1之间，负数表示难度太高
console.log(`用户反馈分数: ${userFeedback} (内容难度过高)`);

const entropyAdjustment = entropyCalc.adjustEntropyByFeedback(
  targetConfig.targetEntropy,
  userFeedback,
  0.1
);

console.log(`\n熵值调整:`);
console.log(`  原熵值: ${entropyAdjustment.previousEntropy}`);
console.log(`  新熵值: ${entropyAdjustment.newEntropy}`);
console.log(`  调整幅度: ${entropyAdjustment.adjustment.toFixed(3)}`);
console.log(`  调整理由: ${entropyAdjustment.reason}`);

// 查看新的混合比例
const newMixRatio = entropyCalc.getMixRatio(entropyAdjustment.newEntropy);
console.log(`\n新的混合比例:`);
console.log(`  中文: ${newMixRatio.chinese.displayPercent}`);
console.log(`  英文: ${newMixRatio.english.displayPercent}`);
console.log(`  描述: ${newMixRatio.description}`);

// 8. 学习进度总结
console.log(`\n========== 学习进度总结 ==========`);
console.log(`学习者: ${learnerProfile.name}`);
console.log(`总学习会话: ${learnerProfile.sessionCount}次`);
console.log(`累计学习单词: ${learnerProfile.totalWordsLearned}个`);
console.log(`初始难度: 2.0 → 当前难度: ${learnerProfile.currentDifficulty.toFixed(2)}`);

// 9. 系统统计信息
console.log(`\n========== 系统统计 ==========`);

const entropyStats = entropyCalc.getStatisticsSummary();
console.log(`熵值引擎:`);
console.log(`  总计算次数: ${entropyStats.totalCalculations}`);
console.log(`  反馈调整次数: ${entropyStats.feedbackCount}`);
console.log(`  支持的CEFR等级: ${entropyStats.availableLevels.join(', ')}`);

const difficultyStats = difficultyEngine.getStatisticsSummary();
console.log(`\n难度引擎:`);
console.log(`  总调整次数: ${difficultyStats.totalAdjustments}`);
console.log(`  平均Delta: ${difficultyStats.avgDelta}`);
console.log(`  最大提升: +${difficultyStats.maxIncrease}`);
console.log(`  最大降低: ${difficultyStats.maxDecrease}`);

// 10. 趋势分析
console.log(`\n========== 趋势分析 ==========`);

const entropyTrend = entropyCalc.getEntropTrend(86400000); // 24小时
console.log(`熵值趋势:`);
console.log(`  平均熵值: ${entropyTrend.avgEntropy || 'N/A'}`);
console.log(`  趋势: ${entropyTrend.trend}`);
console.log(`  数据点数: ${entropyTrend.dataPoints || 0}`);

// 11. 下一步建议
console.log(`\n========== 下一步学习建议 ==========`);

const currentEntropy = entropyAdjustment.newEntropy;
const currentDifficulty = learnerProfile.currentDifficulty;

console.log(`1. 内容难度: ${currentDifficulty.toFixed(2)}`);
console.log(`2. 混合比例: ${newMixRatio.chinese.displayPercent} 中文, ${newMixRatio.english.displayPercent} 英文`);
console.log(`3. 学习时长建议: 30-45分钟/次，每小时休息10-15分钟`);
console.log(`4. 学习目标: 每天${Math.round(10 * (currentDifficulty / 2))}个新单词`);
console.log(`5. 进度目标: 在当前难度保持80%准确率后，再提升难度`);

console.log(`\n========== 演示完成 ==========\n`);

// 12. 导出学习档案
console.log(`导出学习档案 (JSON格式):`);
const exportData = {
  learner: learnerProfile,
  currentConfig: {
    entropy: currentEntropy,
    difficulty: currentDifficulty,
    mixRatio: newMixRatio,
    cefrLevel: learnerProfile.cefrLevel
  },
  statistics: {
    entropy: entropyStats,
    difficulty: difficultyStats
  },
  timestamp: new Date().toISOString()
};

console.log(JSON.stringify(exportData, null, 2));
