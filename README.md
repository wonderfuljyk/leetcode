# 🎯 LeetCode Daily 5

每天从 LeetCode 精选题库中随机抽取 **5 道题**，帮你养成每日刷题习惯。

## 为什么做这个工具

刷 LeetCode 最大的障碍不是题目难，而是 **决策疲劳**——打开网站面对几千道题不知道选哪道，纠结半天最后刷了 0 道。这个工具把「选什么题」这件事自动化：

- 🎲 **不用自己选题**：每天打开就是 5 道，直接开始写
- 📅 **日期锁定**：同一天永远是同样的 5 道，第二天自动换题；支持回溯任意历史日期
- 📖 **不用来回跳转**：题目描述、方法签名、测试用例都在一个页面
- 🧪 **写完就能判**：生成的 Solution 文件自带 `main` 方法，IDEA 里点运行直接看 ✅/❌
- 💾 **写一半不怕丢**：代码自动保存到 localStorage，第二天接着写
- ⚖️ **难度有保障**：每天 1 道 Hard + 3 道 Easy/Medium + 1 道 Top 150

## 选题策略

| 来源 | 数量 | 说明 |
|------|------|------|
| 🔥 Hot 100 困难 | 1 道 | 每天挑战一道难题 |
| 🔥 Hot 100 简单/中等 | 3 道 | 巩固核心算法 |
| ⭐ Top Interview 150 | 1 道 | 拓宽题型覆盖 |

同一日期永远返回相同的 5 道题。选题算法是日期确定性随机（Fisher-Yates），无后端、无数据库。

## 题库

- **Hot 100**：100 道（对齐 LeetCode 官方「热题 100」）
- **Top 150**：58 道（去重后补充）
- **总计**：158 道
- 每道题包含：中文题目描述、Java 方法签名、2~3 组测试用例、难度、算法分类、来源标签

## 两种使用方式

### 方式一：IDEA 中运行（推荐）

```bash
mvn compile exec:java -Dexec.mainClass="com.jyk.Main"
```

运行后：
- 控制台彩色打印今日 5 道题（含中英文 LeetCode 链接）
- 在 `src/main/java/com/jyk/solution/` 下生成 5 个 `Solution{id}.java`
- 每个文件已包含：题目描述（JavaDoc）、方法签名、测试用例、**可运行的 main 判题方法**
- **在 IDEA 里直接点运行，main 方法自动调用你的解法并对比测试用例输出 ✅/❌**

### 方式二：浏览器打开

```bash
# 直接双击打开
web/index.html
```

功能一览：

| 功能 | 说明 |
|------|------|
| 📋 题目列表 | 左侧 5 道题卡片，点击切换 |
| 📖 题目描述 | 中文题意说明，不用跳转 LeetCode |
| 🧪 测试用例 | 示例输入 → 预期输出，写代码前先看懂 |
| 🎨 代码编辑器 | CodeMirror，Java 语法高亮、括号匹配、自动缩进 |
| 📅 日期导航 | ◀▶ 切换任意历史日期，回溯以前的题目和代码 |
| ✅ 进度追踪 | 标记完成/未完成，自动计算连续打卡天数 |
| 💾 自动保存 | 代码和完成状态存 localStorage，刷新不丢失 |
| 🌙/☀️ 主题 | 暗色/亮色一键切换，编辑器主题同步 |
| 📋 一键复制 | 复制代码到剪贴板，粘贴到 LeetCode 提交 |
| ⌨️ 快捷键 | `Ctrl+1~5` 切题、`Ctrl+S` 保存、`Ctrl+Enter` 标记完成、`←→` 切换日期 |

## 项目结构

```
leetcode/
├── pom.xml
├── README.md
├── src/main/
│   ├── java/com/jyk/
│   │   ├── Main.java                    # CLI 入口
│   │   ├── model/Problem.java           # 数据模型 (Java 17 record)
│   │   ├── pool/ProblemPool.java        # 题目池加载
│   │   ├── selector/DailySelector.java  # 日期种子随机
│   │   ├── generator/
│   │   │   ├── SolutionGenerator.java   # Solution 文件生成
│   │   │   └── TestCodeGenerator.java   # main 方法判题代码生成
│   │   └── solution/                    # 每日生成的答题模板
│   └── resources/problems.json          # 题库 (158 题，权威数据源)
└── web/
    ├── index.html                       # 刷题页面
    ├── css/style.css
    └── js/
        ├── problems.js                  # 题库 (JS 格式)
        └── app.js                       # 页面逻辑
```

## 题目数据字段

| 字段 | 说明 | 示例 |
|------|------|------|
| `id` | LeetCode 题号 | 1 |
| `title` | 英文标题 | "Two Sum" |
| `titleCn` | 中文标题 | "两数之和" |
| `titleSlug` | URL 标识 | "two-sum" |
| `difficulty` | 难度 | "Easy" / "Medium" / "Hard" |
| `topic` | 算法分类 | "Array" |
| `source` | 来源 | "hot100" / "top150" |
| `descriptionCn` | 中文题目描述 | 1~3 句话说明题意 |
| `starterCode` | Java 方法签名 | `public int[] twoSum(...)` |
| `testCases` | 测试用例 | 示例输入 → 预期输出 |

## 数据同步

题库权威数据源是 `src/main/resources/problems.json`。修改后运行以下命令同步到 Web 端：

```bash
node -e "const d=require('./src/main/resources/problems.json'); require('fs').writeFileSync('web/js/problems.js', 'const PROBLEMS = '+JSON.stringify(d)+';')"
```

## 技术栈

- Java 17, Maven, Jackson
- CodeMirror 5 (CDN) — Java 语法高亮
- 纯静态 HTML/CSS/JS — `file://` 协议直接打开
- 日期种子确定性随机 — 无后端、无数据库

## 当前局限与可优化方向

| 问题 | 严重程度 | 说明 |
|------|----------|------|
| Solution 缺 import | ⭐⭐⭐ | 生成的 `Solution{id}.java` 中 `ListNode`、`TreeNode`、`List` 等缺少 import，IDE 里显示红色波浪线。需根据 starterCode 自动推断并添加 |
| 题库固定 158 道 | ⭐⭐⭐ | 面试高频基本覆盖，日常够用 2~3 个月，刷完后需手动扩充 |
| 无思路提示 | ⭐⭐⭐ | 卡住时只能去 LeetCode 看题解，加一句「解题关键词」能降低门槛 |
| 数据双写 | ⭐⭐ | `problems.json` 和 `problems.js` 本质相同，需脚本同步 |
| 无导出备份 | ⭐⭐ | 换浏览器/清缓存后代码丢失，需 JSON 导出/导入功能 |
| 单语言 | ⭐⭐ | 只有 Java 模板 |
| 无单元测试 | ⭐ | `DailySelector` 等核心逻辑缺少 test case |
| 无法按 topic 筛选 | ⭐ | 想集中刷 DP 或 Tree 需要手动翻 |

### 已解决（从局限列表中移除）

| 问题 | 解决方案 |
|------|----------|
| ~~无进度追踪~~ | ✅ 标记完成 + 连续打卡天数 |
| ~~代码编辑器简陋~~ | ✅ CodeMirror 语法高亮 + 括号匹配 + 自动缩进 |
| ~~无法看历史题目~~ | ✅ ◀▶ 日期导航，任意历史日期回溯 |
| ~~Hot 100 不准确~~ | ✅ 对齐 LeetCode 官方「热题 100」，恰好 100 道 |
