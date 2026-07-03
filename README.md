# 🎯 LeetCode Daily 5

每天从 LeetCode 精选题库中随机抽取 **5 道题**，帮你养成每日刷题习惯。

## 为什么做这个工具

刷 LeetCode 最大的障碍不是题目难，而是 **决策疲劳**——打开网站面对几千道题不知道选哪道，纠结半天最后刷了 0 道。这个工具把「选什么题」这件事自动化：

- 🎲 **不用自己选题**：每天打开就是 5 道，直接开始写
- 📅 **日期锁定**：同一天永远是同样的 5 道，不会因为犹豫反复刷新；第二天自动换题
- 📖 **不用来回跳转**：题目描述、方法签名、测试用例都在一个页面，不用在 LeetCode 和 IDE 之间切来切去
- 💾 **写一半不怕丢**：代码自动保存到浏览器，第二天还能接着写
- ⚖️ **难度有保障**：每天 1 道 Hard + 3 道 Easy/Medium + 1 道 Top 150，不会全是简单题自欺欺人

## 优劣分析

### ✅ 优势

| 方面 | 说明 |
|------|------|
| 零选择成本 | 打开即写，消除「今天刷哪道」的心理内耗 |
| 双模式 | IDEA 本地写 + 浏览器写，满足不同场景 |
| 离线可用 | Web 页面纯静态，没网也能看题写代码 |
| 日拱一卒 | 每天 5 道，一年 1825 道次，远超大部分人的刷题量 |
| 题库精准 | Hot 100 + Top 150，面试覆盖率极高 |
| 数据完整 | 中文描述 + 方法签名 + 测试用例，写题前不需要查任何资料 |

### ⚠️ 局限

| 方面 | 说明 |
|------|------|
| 没有在线判题 | 写完代码需要手动复制到 LeetCode 提交，不能本地跑测试 |
| 题库固定 | 158 道是精选池不是全量，如果你想刷某个冷门题需要手动加 |
| 随机不可控 | 每天固定 5 道，不能临时换（可以点「重新随机」，但那就打破了日期一致性） |
| Hard 占比低 | 每天只有 1 道 Hard，如果想主攻难题需要自己额外加练 |
| 无进度追踪 | 不会记录你哪道过了哪道没过，需要自己在 LeetCode 上看提交状态 |
| 单语言 | 目前只有 Java 模板，写其他语言需要手动改 |

### 💡 建议使用方式

1. 每天打开 `web/index.html` 或 IDEA 跑 `Main.java`
2. 花 1-2 小时写完 5 道
3. 复制代码到 LeetCode 提交，看通过率
4. 没过的题目在 LeetCode 上调试、看题解
5. 每周回顾本周没过的题，重新写一遍

## 选题策略

| 来源 | 数量 | 说明 |
|------|------|------|
| 🔥 Hot 100 困难 | 1 道 | 每天挑战一道难题 |
| 🔥 Hot 100 简单/中等 | 3 道 | 巩固核心算法 |
| ⭐ Top Interview 150 | 1 道 | 拓宽题型覆盖 |

同一日期永远返回相同的 5 道题，第二天自动切换。

## 题库

- **Hot 100**：100 道（对齐 LeetCode 官方「热题 100」）
- **Top 150**：58 道（去重后补充）
- **总计**：158 道
- 每道题包含：中文题目描述、Java 方法签名、测试用例、难度、分类、来源标签

## 两种使用方式

### 方式一：IDEA 中运行

```bash
# 在 IDEA 中运行 Main.java，或命令行：
mvn compile exec:java -Dexec.mainClass="com.jyk.Main"
```

运行后：
- 控制台打印今日 5 道题（彩色输出，含 LeetCode 链接）
- 在 `src/main/java/com/jyk/solution/` 下生成 5 个 `Solution{id}.java` 模板文件
- 每个文件已包含：题目描述、方法签名、测试用例（JavaDoc 中）

### 方式二：浏览器打开

```bash
# 直接双击打开
web/index.html
```

功能：
- 📋 左侧题目列表，点击切换
- 📖 中文题目描述
- 🧪 测试用例展示
- 💻 代码编辑器（支持 Tab 缩进、行号）
- 💾 代码自动保存到浏览器（localStorage）
- 🌙/☀️ 暗色/亮色主题切换
- 📋 写完后一键复制代码，到 LeetCode 粘贴提交
- ⌨️ 快捷键：`Ctrl+1~5` 切题、`Ctrl+S` 保存、`Ctrl+Shift+C` 复制

## 项目结构

```
leetcode/
├── pom.xml                          # Maven (Java 17 + Jackson)
├── src/main/
│   ├── java/com/jyk/
│   │   ├── Main.java                # CLI 入口
│   │   ├── model/Problem.java       # 数据模型 (Java 17 record)
│   │   ├── pool/ProblemPool.java    # 题目池加载器
│   │   ├── selector/DailySelector.java  # 日期种子随机算法
│   │   ├── generator/SolutionGenerator.java  # Solution 文件生成
│   │   └── solution/                # 每日生成的答题模板 (gitignore)
│   └── resources/problems.json      # 题库数据 (158 题)
└── web/
    ├── index.html                   # 刷题页面
    ├── css/style.css                # 样式 (暗色/亮色主题)
    └── js/
        ├── problems.js              # 题库 (JS 格式, 自动同步)
        └── app.js                   # 页面逻辑
```

## 题目数据字段

每道题包含以下信息：

| 字段 | 说明 | 示例 |
|------|------|------|
| `id` | LeetCode 题号 | 1 |
| `title` | 英文标题 | "Two Sum" |
| `titleCn` | 中文标题 | "两数之和" |
| `titleSlug` | URL 标识 | "two-sum" |
| `difficulty` | 难度 | "Easy" / "Medium" / "Hard" |
| `topic` | 算法分类 | "Array" |
| `source` | 来源 | "hot100" / "top150" |
| `descriptionCn` | 中文题目描述 | 题目要求简述 |
| `starterCode` | Java 方法签名 | `public int[] twoSum(...)` |
| `testCases` | 测试用例 | 示例输入 → 预期输出 |

## 同步数据

题库的权威数据源是 `src/main/resources/problems.json`。

`web/js/problems.js` 由以下命令自动生成：

```bash
node -e "const d=require('./src/main/resources/problems.json'); require('fs').writeFileSync('web/js/problems.js', 'const PROBLEMS = '+JSON.stringify(d)+';')"
```

## 技术栈

- Java 17, Maven, Jackson
- 纯静态 HTML/CSS/JS（零依赖，`file://` 直接打开）
- 日期种子确定性随机（Fisher-Yates 算法）
