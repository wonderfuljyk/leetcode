/**
 * LeetCode Daily 5 — 应用逻辑
 *
 * 选题策略:
 *   Hot 100 困难 × 1  +  Hot 100 简单/中等 × 3  +  Top 150 × 1
 *
 * 功能: 日期确定性随机 / 中文界面 / 来源标签 / localStorage 持久化 / 暗色亮色主题
 */

;(function () {
  'use strict';

  const COUNT = 5;
  const LS_PREFIX = 'leetcode-daily';
  const LS_THEME = `${LS_PREFIX}-theme`;

  let todayProblems = [];
  let activeIndex = 0;

  const $  = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  const problemList    = $('.problem-list');
  const problemTitle   = $('.problem-name');
  const problemTitleEn = $('.problem-title-en');
  const problemId      = $('.problem-id');
  const problemUrl     = $('.problem-url');
  const problemUrlCn   = $('.problem-url-cn');
  const difficultyBadge = $('.difficulty-badge');
  const topicTag       = $('.topic-tag');
  const sourceBadge    = $('.source-badge');
  const descContent    = $('.description-content');
  const testcaseContent = $('.testcase-content');
  const codeEditor     = $('.code-editor');
  const lineNumbers    = $('.line-numbers');
  const dateLabel      = $('.header-date');
  const themeToggle    = $('.theme-toggle');
  const toast          = $('.toast');
  const reshuffleBtn   = $('#btn-reshuffle');
  const copyBtn        = $('#btn-copy');
  const saveBtn        = $('#btn-save');
  const resetBtn       = $('#btn-reset');

  // ── Mulberry32 PRNG ────────────────────────────────────────────
  function mulberry32(seed) {
    return function () {
      seed |= 0;
      seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ── 日期工具 ──────────────────────────────────────────────────
  function todayKey() {
    const d = new Date();
    return d.getFullYear() + '-' +
      String(d.getMonth() + 1).padStart(2, '0') + '-' +
      String(d.getDate()).padStart(2, '0');
  }

  function epochDay() {
    const d = new Date();
    return Math.floor(
      Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000
    );
  }

  // ── 选题: 1 Hard hot100 + 3 E/M hot100 + 1 top150 ────────────
  function selectProblems(pool, baseSeed) {
    const hot100   = pool.filter(p => p.source === 'hot100');
    const top150   = pool.filter(p => p.source === 'top150');
    const hotHard  = hot100.filter(p => p.difficulty === 'Hard');
    const hotEM    = hot100.filter(p => p.difficulty !== 'Hard');

    const rng0 = mulberry32(baseSeed);
    const rng1 = mulberry32(baseSeed + 1);
    const rng2 = mulberry32(baseSeed + 2);

    // 1 Hard from Hot 100
    const hardIdx = Math.floor(rng0() * hotHard.length);
    const p1 = hotHard[hardIdx];

    // 3 Easy/Medium from Hot 100 (partial Fisher-Yates)
    const emIndices = hotEM.map((_, i) => i);
    for (let i = 0; i < 3; i++) {
      const j = i + Math.floor(rng1() * (emIndices.length - i));
      [emIndices[i], emIndices[j]] = [emIndices[j], emIndices[i]];
    }
    const p234 = emIndices.slice(0, 3).map(i => hotEM[i]);

    // 1 from Top 150
    const topIdx = Math.floor(rng2() * top150.length);
    const p5 = top150[topIdx];

    return [p1, ...p234, p5];
  }

  // ── localStorage ──────────────────────────────────────────────
  function storageKey(problemId) {
    return `${LS_PREFIX}-${todayKey()}-${problemId}`;
  }

  function loadCode(problemId) {
    return localStorage.getItem(storageKey(problemId)) || '';
  }

  function saveCode(problemId, code) {
    if (code.trim()) {
      localStorage.setItem(storageKey(problemId), code);
    } else {
      localStorage.removeItem(storageKey(problemId));
    }
  }

  // ── Toast ─────────────────────────────────────────────────────
  let toastTimer;
  function showToast(msg) {
    clearTimeout(toastTimer);
    toast.textContent = msg;
    toast.classList.add('show');
    toastTimer = setTimeout(() => toast.classList.remove('show'), 1800);
  }

  // ── 行号 ──────────────────────────────────────────────────────
  function updateLineNumbers() {
    const lines = codeEditor.value.split('\n').length;
    const currentCount = lineNumbers.children.length;
    if (lines === currentCount) return;
    lineNumbers.innerHTML = '';
    for (let i = 0; i < Math.max(lines, 20); i++) {
      const span = document.createElement('span');
      span.textContent = i + 1;
      lineNumbers.appendChild(span);
    }
  }

  function syncScroll() {
    lineNumbers.scrollTop = codeEditor.scrollTop;
  }

  // ── 渲染题目详情 ─────────────────────────────────────────────
  function renderDetail(index) {
    activeIndex = index;
    const p = todayProblems[index];
    if (!p) return;

    problemId.textContent = '#' + p.id;
    problemTitle.textContent = p.titleCn;
    problemTitleEn.textContent = p.title;
    problemUrl.href = 'https://leetcode.com/problems/' + p.titleSlug + '/';
    problemUrlCn.href = 'https://leetcode.cn/problems/' + p.titleSlug + '/';

    // 难度徽章
    difficultyBadge.textContent = p.difficulty === 'Easy' ? '简单' :
                                  p.difficulty === 'Medium' ? '中等' : '困难';
    difficultyBadge.className = 'difficulty-badge ' + p.difficulty.toLowerCase();

    // 主题标签
    topicTag.textContent = p.topic;

    // 来源徽章
    if (p.source === 'hot100') {
      sourceBadge.textContent = '🔥 Hot 100';
      sourceBadge.className = 'source-badge source-hot100';
    } else {
      sourceBadge.textContent = '⭐ Top 150';
      sourceBadge.className = 'source-badge source-top150';
    }

    // 题目描述
    descContent.textContent = p.descriptionCn || '(暂无描述，请点击上方链接查看)';

    // 测试用例
    testcaseContent.textContent = p.testCases || '(暂无测试用例)';

    // 高亮卡片
    $$('.problem-card').forEach((card, i) => {
      card.classList.toggle('active', i === index);
    });

    // 恢复保存的代码 或 使用初始代码模板
    const saved = loadCode(p.id);
    if (saved) {
      codeEditor.value = saved;
    } else {
      const starter = p.starterCode || '    // TODO: 实现解法\n';
      // 类设计题（如 LRUCache）已自带 class 定义，直接使用；方法题包装为 Solution 类
      if (starter.trim().startsWith('class ')) {
        codeEditor.value = starter + '\n';
      } else {
        codeEditor.value = 'class Solution {\n' + starter + '\n}\n';
      }
    }
    updateLineNumbers();
  }

  // ── 渲染题目列表 ─────────────────────────────────────────────
  function renderProblemList() {
    problemList.innerHTML = todayProblems
      .map((p, i) => {
        const diffLabel = p.difficulty === 'Easy' ? '简单' :
                          p.difficulty === 'Medium' ? '中等' : '困难';
        const sourceLabel = p.source === 'hot100' ? '🔥 Hot 100' : '⭐ Top 150';
        const sourceCls   = p.source === 'hot100' ? 'source-hot100' : 'source-top150';
        return `
        <div class="problem-card ${i === 0 ? 'active' : ''}" data-index="${i}">
          <div class="card-header">
            <span class="card-number">#${p.id}</span>
            <span class="source-badge-sm ${sourceCls}">${sourceLabel}</span>
          </div>
          <div class="card-title">${escapeHtml(p.titleCn)}</div>
          <div class="card-title-en">${escapeHtml(p.title)}</div>
          <div class="card-meta">
            <span class="difficulty-badge ${p.difficulty.toLowerCase()}">${diffLabel}</span>
            <span class="topic-tag">${escapeHtml(p.topic)}</span>
          </div>
        </div>`;
      })
      .join('');

    $$('.problem-card').forEach(card => {
      card.addEventListener('click', () => {
        const idx = parseInt(card.dataset.index, 10);
        renderDetail(idx);
      });
    });
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // ── 初始化 ────────────────────────────────────────────────────
  function init(seedOverride) {
    const seed = seedOverride ?? epochDay();
    todayProblems = selectProblems(PROBLEMS, seed);
    activeIndex = 0;

    dateLabel.textContent = todayKey();
    renderProblemList();
    renderDetail(0);
    updateLineNumbers();
    codeEditor.focus();
  }

  // ── 事件: 编辑器输入 ─────────────────────────────────────────
  codeEditor.addEventListener('input', () => {
    updateLineNumbers();
    syncScroll();
  });

  codeEditor.addEventListener('scroll', syncScroll);

  // ── Tab 缩进 ─────────────────────────────────────────────────
  codeEditor.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = codeEditor.selectionStart;
      const end   = codeEditor.selectionEnd;
      codeEditor.value =
        codeEditor.value.substring(0, start) + '    ' + codeEditor.value.substring(end);
      codeEditor.selectionStart = codeEditor.selectionEnd = start + 4;
      updateLineNumbers();
    }
  });

  // ── 快捷键 ────────────────────────────────────────────────────
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && !e.altKey && !e.metaKey) {
      const num = parseInt(e.key, 10);
      if (num >= 1 && num <= COUNT) {
        e.preventDefault();
        renderDetail(num - 1);
        codeEditor.focus();
      }
      if (e.key === 's') {
        e.preventDefault();
        const p = todayProblems[activeIndex];
        saveCode(p.id, codeEditor.value);
        showToast('✓ 代码已保存');
      }
      if (e.key === 'C' && e.shiftKey) {
        e.preventDefault();
        copyCode();
      }
    }
  });

  // ── 按钮 ─────────────────────────────────────────────────────
  function copyCode() {
    const code = codeEditor.value || '// 暂无代码';
    navigator.clipboard.writeText(code).then(() => {
      showToast('📋 代码已复制，去 LeetCode 粘贴提交吧');
    }).catch(() => {
      codeEditor.select();
      document.execCommand('copy');
      showToast('📋 代码已复制');
    });
  }

  copyBtn.addEventListener('click', copyCode);

  saveBtn.addEventListener('click', () => {
    const p = todayProblems[activeIndex];
    saveCode(p.id, codeEditor.value);
    showToast('✓ 代码已保存');
  });

  resetBtn.addEventListener('click', () => {
    if (codeEditor.value.trim() && !confirm('确定要重置为初始代码吗？你的修改将丢失。')) return;
    const p = todayProblems[activeIndex];
    const starter = p.starterCode || '    // TODO: 实现解法\n';
    if (starter.trim().startsWith('class ')) {
      codeEditor.value = starter + '\n';
    } else {
      codeEditor.value = 'class Solution {\n' + starter + '\n}\n';
    }
    saveCode(p.id, '');
    updateLineNumbers();
    showToast('🔄 代码已重置为初始模板');
  });

  reshuffleBtn.addEventListener('click', () => {
    if (codeEditor.value.trim() && !confirm('重新随机会丢失未保存的代码，确定吗？')) return;
    const override = epochDay() + Math.floor(Math.random() * 10000) + 1;
    init(override);
    showToast('🎲 已重新随机选题');
    codeEditor.focus();
  });

  // ── 主题 ─────────────────────────────────────────────────────
  function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    themeToggle.textContent = theme === 'light' ? '☀️' : '🌙';
    localStorage.setItem(LS_THEME, theme);
  }

  const savedTheme = localStorage.getItem(LS_THEME) || 'dark';
  setTheme(savedTheme);

  themeToggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    setTheme(current === 'dark' ? 'light' : 'dark');
  });

  // ── 启动 ─────────────────────────────────────────────────────
  init();
})();
