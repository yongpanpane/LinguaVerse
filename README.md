# LinguaVerse - AI驱动的语言学习引擎

## 项目概述

**LinguaVerse**是一个基于信息论和第二语言习得理论的创新性AI语言学习系统。通过量化学习内容的复杂性，并根据学习者的实时反馈动态调整，实现了从Krashen的静态"i+1假说"到自适应"i+δ模型"的跨越。

### 核心创新

#### 1. 信息熵引擎 (Information Entropy Engine)
- **理论基础**: Shannon信息论（1948）
- **创新应用**: 首次在语言教育领域量化内容混合比例
- **公式**: `H = -Σ P(xi) × log₂(P(xi))`
- **CEFR分级参考**:
  - A1级 (初学者): H = 0.97 (97% 中文 + 3% 英文)
  - B1级 (中级): H = 0.90 (90% 中文 + 10% 英文)
  - C1级 (高级): H = 0.50 (50% 中文 + 50% 英文)

#### 2. i+δ 动态难度模型 (Dynamic Difficulty Model)
- **理论基础**: Krashen的i+1假说 (1985) 的现代化升级
- **三维难度调整**:
  ```
  难度值 = i + δ
  
  其中 δ 由四个加权维度组成：
  - δ_速度 (30%权重): 学习速度
  - δ_表现 (40%权重): 性能反馈
  - δ_疲劳 (20%权重): 疲劳度检测
  - δ_参与 (10%权重): 参与度评分
  ```

#### 3. LSRW学习路径 (Listening→Speaking→Reading→Writing)
- **理论基础**: 自然语言习得顺序（与大脑发育同步）
- **四阶段结构**:
  1. **Listening** (第1-4周): 被动接收，形成心音
  2. **Speaking** (第5-8周): 主动输出，获得反馈
  3. **Reading** (第9-16周): 文字识别，复杂化学习
  4. **Writing** (第17-24周): 完整表达，深度巩固

---

## 项目结构

```
LinguaVerse/
├── README.md                   # 项目说明文档
├── package.json                # Node.js包配置
├── src/                        # 源代码目录
│   ├── core/                   # 核心模块
│   │   ├── entropy-calculator.js        # 信息熵计算引擎
│   │   ├── dynamic-difficulty-engine.js # 动态难度引擎
│   │   ├── lsrw-pathway-manager.js      # LSRW路径管理器 (计划中)
│   │   └── feedback-engine.js           # 反馈引擎 (计划中)
│   ├── utils/                  # 工具函数
│   ├── storage/                # 数据存储层
│   └── ui/                     # 用户界面层
├── tests/                      # 单元测试
│   ├── test-entropy-calculator.js       # 熵值引擎测试 (90.48%通过)
│   └── test-dynamic-difficulty.js       # 难度引擎测试 (94.12%通过)
└── docs/                       # 文档目录
    ├── 编程施工计划书_完整版_20251113.md
    ├── 代码迁移清单_完整版_20251113.md
    └── 理论基础完整清单_20251113.md
```

---

## 快速开始

### 安装

```bash
# 克隆项目
git clone https://github.com/your-username/LinguaVerse.git
cd LinguaVerse

# 安装依赖 (如果有)
npm install
```

### 使用示例

#### 示例1: 计算信息熵值

```javascript
const EntropyCalculator = require('./src/core/entropy-calculator.js');

// 创建计算器实例
const calculator = new EntropyCalculator();

// 计算熵值 (中文权重90，英文权重10)
const entropy = calculator.calculateEntropy(90, 10);
console.log(`熵值: ${entropy}`);  // 输出: 熵值: ~0.47

// 获取B1级别的目标熵值
const b1Config = calculator.getTargetEntropyByCEFR('B1');
console.log(`B1目标熵值: ${b1Config.targetEntropy}`);  // 输出: 0.90
console.log(`混合比例: ${b1Config.chinesePercent}% 中文 + ${b1Config.englishPercent}% 英文`);

// 根据反馈调整熵值
const adjustResult = calculator.adjustEntropyByFeedback(0.90, -0.3, 0.1);
console.log(`新熵值: ${adjustResult.newEntropy}`);
console.log(`调整理由: ${adjustResult.reason}`);

// 获取混合比例
const mixRatio = calculator.getMixRatio(0.90);
console.log(`中文: ${mixRatio.chinese.displayPercent}, 英文: ${mixRatio.english.displayPercent}`);
```

#### 示例2: 动态难度计算

```javascript
const DynamicDifficultyEngine = require('./src/core/dynamic-difficulty-engine.js');

// 创建难度引擎实例
const engine = new DynamicDifficultyEngine();

// 用户学习指标
const userMetrics = {
  wordsLearnedPerDay: 12,      // 每天学习12个单词
  accuracyRate: 0.88,           // 准确率88%
  responseTime: 3500,           // 平均响应时间3.5秒
  sessionDurationMinutes: 45,   // 学习时长45分钟
  breakTakenMinutes: 5,         // 已休息5分钟
  interactionFrequency: 6,      // 每分钟交互6次
  completionRate: 0.92          // 任务完成率92%
};

// 计算综合Delta
const deltaResult = engine.calculateDelta(userMetrics);
console.log(`总Delta值: ${deltaResult.totalDelta}`);
console.log(`速度维度: ${deltaResult.breakdown.speed.delta}`);
console.log(`性能维度: ${deltaResult.breakdown.performance.delta}`);
console.log(`疲劳维度: ${deltaResult.breakdown.fatigue.delta}`);

// 获取推荐难度
const recommendation = engine.getRecommendedDifficulty(2.0, userMetrics);
console.log(`当前难度: ${recommendation.currentLevel}`);
console.log(`推荐难度: ${recommendation.recommendedLevel}`);
console.log(`调整建议: ${recommendation.change}`);  // increase/decrease/maintain
console.log(`理由:`);
recommendation.reasoning.forEach(reason => console.log(`  - ${reason}`));
```

#### 示例3: 综合使用

```javascript
const EntropyCalculator = require('./src/core/entropy-calculator.js');
const DynamicDifficultyEngine = require('./src/core/dynamic-difficulty-engine.js');

// 初始化引擎
const entropyCalc = new EntropyCalculator();
const difficultyEngine = new DynamicDifficultyEngine();

// 学习者档案
const learnerProfile = {
  cefrLevel: 'B1',
  currentDifficulty: 2.0,
  metrics: {
    wordsLearnedPerDay: 10,
    accuracyRate: 0.75,
    responseTime: 3000,
    sessionDurationMinutes: 40
  }
};

// 1. 获取目标熵值
const targetConfig = entropyCalc.getTargetEntropyByCEFR(learnerProfile.cefrLevel);
console.log(`\n=== 学习者: ${learnerProfile.cefrLevel}级 ===`);
console.log(`目标熵值: ${targetConfig.targetEntropy}`);
console.log(`混合比例: ${targetConfig.chinesePercent}% 中文 + ${targetConfig.englishPercent}% 英文`);

// 2. 计算推荐难度
const recommendation = difficultyEngine.getRecommendedDifficulty(
  learnerProfile.currentDifficulty, 
  learnerProfile.metrics
);
console.log(`\n当前难度: ${recommendation.currentLevel}`);
console.log(`推荐难度: ${recommendation.recommendedLevel}`);
console.log(`调整建议: ${recommendation.change}`);

// 3. 生成混合内容
const mixRatio = entropyCalc.getMixRatio(targetConfig.targetEntropy);
console.log(`\n内容生成指南:`);
console.log(`  ${mixRatio.description}`);
console.log(`  中文权重: ${mixRatio.chinese.percent}`);
console.log(`  英文权重: ${mixRatio.english.percent}`);

// 4. 根据用户反馈调整熵值
// 假设用户反馈内容难度过高（feedbackScore = -0.3）
const adjustResult = entropyCalc.adjustEntropyByFeedback(
  targetConfig.targetEntropy, 
  -0.3, 
  0.1
);
console.log(`\n用户反馈: 内容难度过高`);
console.log(`调整后熵值: ${adjustResult.newEntropy}`);
console.log(`调整理由: ${adjustResult.reason}`);

// 5. 查看统计摘要
const entropyStats = entropyCalc.getStatisticsSummary();
const difficultyStats = difficultyEngine.getStatisticsSummary();
console.log(`\n=== 系统统计 ===`);
console.log(`熵值计算次数: ${entropyStats.totalCalculations}`);
console.log(`难度调整次数: ${difficultyStats.totalAdjustments}`);
console.log(`平均Delta: ${difficultyStats.avgDelta}`);
```

---

## 运行测试

```bash
# 测试EntropyCalculator
node tests/test-entropy-calculator.js

# 测试DynamicDifficultyEngine
node tests/test-dynamic-difficulty.js
```

**测试结果**:
- EntropyCalculator: ✅ 90.48% 通过率 (19/21)
- DynamicDifficultyEngine: ✅ 94.12% 通过率 (32/34)

---

## 开发路线图

### 第一阶段: MVP (Week 1-12) ✅ 已完成部分
- [x] EntropyCalculator 实现 (Week 1-2)
- [x] DynamicDifficultyEngine 实现 (Week 3-4)
- [x] 单元测试覆盖
- [ ] 混合内容生成器 (Week 5-6)
- [ ] LSRWPathwayManager (Week 7-10)
- [ ] 数据库升级 (Week 11-12)

### 第二阶段: 功能完整 (Week 13-20)
- [ ] LSRW四阶段完整实现
- [ ] 反馈引擎
- [ ] 学习分析仪表板
- [ ] 多平台界面优化

### 第三阶段: AR/VR集成 (Week 21-30)
- [ ] AR场景集成
- [ ] VR学习环境
- [ ] 实景词汇学习

### 第四阶段: 商业化 (Week 31-40)
- [ ] 多语言支持
- [ ] 云端同步
- [ ] 社交功能
- [ ] 商业模式实现

---

## 技术栈

- **语言**: JavaScript (Node.js)
- **数据库**: IndexedDB (浏览器端)
- **UI框架**: 待定 (Chrome Extension)
- **测试框架**: 自定义轻量级测试框架

---

## 核心理论基础

项目基于22-27个经过科学验证的理论，组织为四层系统：

### Layer 1: 基础层 - 难度等级基础
- Krashen的i+1假说 (1985)
- CEFR分级体系 (2001)
- Bloom的教育目标分类 (1956)

### Layer 2: 设计层 - 多通道学习设计
- Paivio的双编码理论 (1986)
- Willis的任务教学法 (1996)
- Csikszentmihalyi的心流理论 (1990)

### Layer 3: 优化层 - 量化最优状态
- **Shannon的信息论 (1948)** ✅ 已实现
- Ebbinghaus的遗忘曲线 (1885)
- Bjork的期望困难理论 (1992)

### Layer 4: 应用层 - 真实场景应用
- Vygotsky的最近发展区 (1978)
- 元认知理论 (Flavell, 1976)
- 适应性学习框架 (2011)

详细理论说明见: [`docs/理论基础完整清单_20251113.md`](./docs/理论基础完整清单_20251113.md)

---

## 贡献指南

欢迎提交Issue和Pull Request！

### 代码规范
- 使用2空格缩进
- 所有函数必须包含中文注释
- 新功能必须包含单元测试（测试覆盖率>80%）
- 提交信息遵循Conventional Commits格式

### 提交格式
```
feat: 添加新功能
fix: 修复bug
docs: 文档更新
test: 测试相关
```

---

## 许可证

MIT License

---

## 联系方式

- 项目主页: https://github.com/your-username/LinguaVerse
- 文档: ./docs/
- Issues: https://github.com/your-username/LinguaVerse/issues

---

## 致谢

感谢以下理论研究者的贡献：
- Claude Shannon - 信息论
- Stephen Krashen - 第二语言习得理论
- Mihaly Csikszentmihalyi - 心流理论
- Allan Paivio - 双编码理论
- 以及所有为语言学习科学做出贡献的研究者

---

**版本**: 1.0  
**创建日期**: 2025-11-13  
**状态**: 活跃开发中 🚀
