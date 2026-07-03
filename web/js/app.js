/**
 * LeetCode Daily 5 — 应用逻辑
 *
 * 选题: 1 Hard hot100 + 3 E/M hot100 + 1 top150
 * 功能: 日期导航 / CodeMirror 编辑器 / 进度追踪 / 打卡 / localStorage
 */

;(function () {
  'use strict';

  const COUNT = 5;
  const LS_PREFIX = 'leetcode-daily';
  const LS_THEME = LS_PREFIX + '-theme';

  // ── 状态 ──────────────────────────────────────────────────────
  let viewDate = new Date();       // 当前查看的日期
  let todayProblems = [];
  let activeIndex = 0;
  let editor;

  const $  = s => document.querySelector(s);
  const $$ = s => document.querySelectorAll(s);

  const problemList     = $('.problem-list');
  const problemTitle    = $('.problem-name');
  const problemTitleEn  = $('.problem-title-en');
  const problemId       = $('.problem-id');
  const problemUrl      = $('.problem-url');
  const problemUrlCn    = $('.problem-url-cn');
  const difficultyBadge = $('.difficulty-badge');
  const topicTag        = $('.topic-tag');
  const sourceBadge     = $('.source-badge');
  const descContent     = $('.description-content');
  const testcaseContent = $('.testcase-content');
  const dateDisplay     = $('#date-display');
  const sidebarTitle    = $('#sidebar-title');
  const progressBar     = $('#progress-bar');
  const streakInfo      = $('#streak-info');
  const doneBtn         = $('#btn-done');
  const btnPrev         = $('#btn-prev');
  const btnNext         = $('#btn-next');
  const btnToday        = $('#btn-today');
  const reshuffleBtn    = $('#btn-reshuffle');
  const copyBtn         = $('#btn-copy');
  const saveBtn         = $('#btn-save');
  const resetBtn        = $('#btn-reset');
  const themeToggle     = $('.theme-toggle');
  const toast           = $('.toast');

  // ── PRNG ──────────────────────────────────────────────────────
  function mulberry32(seed) {
    return function() {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  // ── 日期工具 ──────────────────────────────────────────────────
  function fmtDate(d) {
    return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
  }
  function epochDay(d) {
    return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
  }
  function isToday(d) {
    const t = new Date();
    return d.getFullYear() === t.getFullYear() && d.getMonth() === t.getMonth() && d.getDate() === t.getDate();
  }
  function cloneDate(d) { return new Date(d.getTime()); }

  // ── 选题 ──────────────────────────────────────────────────────
  function selectForDate(date, pool) {
    const seed = epochDay(date);
    const hot100 = pool.filter(p => p.source === 'hot100');
    const top150 = pool.filter(p => p.source === 'top150');
    const hotHard = hot100.filter(p => p.difficulty === 'Hard');
    const hotEM = hot100.filter(p => p.difficulty !== 'Hard');
    const r0 = mulberry32(seed), r1 = mulberry32(seed+1), r2 = mulberry32(seed+2);
    const p1 = hotHard[Math.floor(r0() * hotHard.length)];
    const ei = hotEM.map((_,i) => i);
    for (let i=0;i<3;i++) { const j=i+Math.floor(r1()*(ei.length-i)); [ei[i],ei[j]]=[ei[j],ei[i]]; }
    const p234 = ei.slice(0,3).map(i => hotEM[i]);
    const p5 = top150[Math.floor(r2() * top150.length)];
    return [p1, ...p234, p5];
  }

  // ── localStorage ──────────────────────────────────────────────
  function codeKey(dateStr, pid) { return LS_PREFIX + '-' + dateStr + '-' + pid; }
  function doneKey(dateStr, pid) { return LS_PREFIX + '-done-' + dateStr + '-' + pid; }
  function loadCode(dateStr, pid) { return localStorage.getItem(codeKey(dateStr, pid)) || ''; }
  function saveCode(dateStr, pid, code) {
    if (code.trim()) localStorage.setItem(codeKey(dateStr, pid), code);
    else localStorage.removeItem(codeKey(dateStr, pid));
  }
  function isDoneDate(dateStr, pid) { return localStorage.getItem(doneKey(dateStr, pid)) === '1'; }
  function toggleDoneDate(dateStr, pid) {
    const k = doneKey(dateStr, pid);
    localStorage.getItem(k) === '1' ? localStorage.removeItem(k) : localStorage.setItem(k, '1');
  }

  // ── 进度 ──────────────────────────────────────────────────────
  function updateProgress() {
    const ds = fmtDate(viewDate);
    const done = todayProblems.filter(p => isDoneDate(ds, p.id)).length;
    progressBar.textContent = '完成: ' + done + '/' + COUNT;
    progressBar.className = 'header-progress' + (done === COUNT ? ' all-done' : '');

    let streak = 0;
    for (let i = 0; i < 365; i++) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const dk = fmtDate(d);
      const dc = todayProblems.filter(p => isDoneDate(dk, p.id)).length;
      if (dc >= COUNT) streak++; else break;
    }
    streakInfo.textContent = streak > 0 ? '🔥 连续 ' + streak + ' 天' : '';
  }

  // ── Toast ─────────────────────────────────────────────────────
  let toastTimer;
  function showToast(msg) {
    clearTimeout(toastTimer);
    toast.textContent = msg; toast.classList.add('show');
    toastTimer = setTimeout(() => toast.classList.remove('show'), 1800);
  }

  // ── 渲染详情 ──────────────────────────────────────────────────
  function renderDetail(index) {
    activeIndex = index;
    const p = todayProblems[index];
    if (!p) return;
    const ds = fmtDate(viewDate);

    problemId.textContent = '#' + p.id;
    problemTitle.textContent = p.titleCn;
    problemTitleEn.textContent = p.title;
    problemUrl.href = 'https://leetcode.com/problems/' + p.titleSlug + '/';
    problemUrlCn.href = 'https://leetcode.cn/problems/' + p.titleSlug + '/';
    difficultyBadge.textContent = p.difficulty === 'Easy' ? '简单' : p.difficulty === 'Medium' ? '中等' : '困难';
    difficultyBadge.className = 'difficulty-badge ' + p.difficulty.toLowerCase();
    topicTag.textContent = p.topic;
    if (p.source === 'hot100') { sourceBadge.textContent = '🔥 Hot 100'; sourceBadge.className = 'source-badge source-hot100'; }
    else { sourceBadge.textContent = '⭐ Top 150'; sourceBadge.className = 'source-badge source-top150'; }
    descContent.textContent = p.descriptionCn || '(暂无描述)';
    testcaseContent.textContent = p.testCases || '(暂无测试用例)';

    const dd = isDoneDate(ds, p.id);
    doneBtn.textContent = dd ? '✅ 已完成' : '⭐ 标记完成';
    doneBtn.className = 'done-btn' + (dd ? ' is-done' : '');

    const saved = loadCode(ds, p.id);
    if (saved) { editor.setValue(saved); }
    else {
      const s = p.starterCode || '    // TODO\n';
      editor.setValue(s.trim().startsWith('class ') ? s + '\n' : 'class Solution {\n' + s + '\n}\n');
    }

    $$('.problem-card').forEach((c, i) => c.classList.toggle('active', i === index));
    updateProgress();
  }

  // ── 渲染列表 ──────────────────────────────────────────────────
  function renderProblemList() {
    const ds = fmtDate(viewDate);
    problemList.innerHTML = todayProblems.map((p, i) => {
      const dl = p.difficulty === 'Easy' ? '简单' : p.difficulty === 'Medium' ? '中等' : '困难';
      const sl = p.source === 'hot100' ? '🔥 Hot 100' : '⭐ Top 150';
      const sc = p.source === 'hot100' ? 'source-hot100' : 'source-top150';
      const dd = isDoneDate(ds, p.id);
      return '<div class="problem-card' + (i===0?' active':'') + (dd?' card-done':'') + '" data-index="' + i + '">'
        + '<div class="card-header"><span class="card-number">#' + p.id + '</span>'
        + '<span class="source-badge-sm ' + sc + '">' + sl + '</span>'
        + (dd ? '<span class="card-done-icon">✅</span>' : '') + '</div>'
        + '<div class="card-title">' + esc(p.titleCn) + '</div>'
        + '<div class="card-title-en">' + esc(p.title) + '</div>'
        + '<div class="card-meta"><span class="difficulty-badge ' + p.difficulty.toLowerCase() + '">' + dl + '</span>'
        + '<span class="topic-tag">' + esc(p.topic) + '</span></div></div>';
    }).join('');
    $$('.problem-card').forEach(c => c.addEventListener('click', () => renderDetail(+c.dataset.index)));
  }

  function esc(s) { const d = document.createElement('div'); d.textContent = s; return d.innerHTML; }

  // ── 日期导航 ──────────────────────────────────────────────────
  function goToDate(d) {
    viewDate = cloneDate(d);
    const ds = fmtDate(viewDate);
    dateDisplay.textContent = '📅 ' + ds;
    sidebarTitle.textContent = isToday(viewDate) ? '📋 今日题目' : ('📋 ' + ds + ' 题目');
    btnToday.style.display = isToday(viewDate) ? 'none' : 'inline-block';
    reshuffleBtn.style.display = isToday(viewDate) ? '' : 'none';

    todayProblems = selectForDate(viewDate, PROBLEMS);
    activeIndex = 0;
    renderProblemList();
    renderDetail(0);
    updateProgress();
    editor.focus();
  }

  btnPrev.addEventListener('click', () => { const d = cloneDate(viewDate); d.setDate(d.getDate()-1); goToDate(d); });
  btnNext.addEventListener('click', () => {
    const d = cloneDate(viewDate); d.setDate(d.getDate()+1);
    if (d.getTime() > new Date().setHours(23,59,59,999)) { showToast('不能查看未来日期'); return; }
    goToDate(d);
  });
  btnToday.addEventListener('click', () => goToDate(new Date()));

  // ── 键盘: 左右箭头切换日期 ──────────────────────────────────
  document.addEventListener('keydown', e => {
    if (e.target.tagName === 'TEXTAREA' || e.target.classList.contains('CodeMirror')) return; // 不在编辑器里才响应
    if (e.key === 'ArrowLeft' && !e.ctrlKey && !e.altKey && !e.metaKey) { btnPrev.click(); }
    if (e.key === 'ArrowRight' && !e.ctrlKey && !e.altKey && !e.metaKey) { btnNext.click(); }
  });

  // ── 标记完成 ──────────────────────────────────────────────────
  doneBtn.addEventListener('click', () => {
    const p = todayProblems[activeIndex];
    const ds = fmtDate(viewDate);
    toggleDoneDate(ds, p.id);
    updateProgress();
    renderProblemList();
    const dd = isDoneDate(ds, p.id);
    doneBtn.textContent = dd ? '✅ 已完成' : '⭐ 标记完成';
    doneBtn.className = 'done-btn' + (dd ? ' is-done' : '');
    showToast(dd ? '✅ 已标记完成！' : '已取消完成标记');
  });

  // ── 快捷键 ────────────────────────────────────────────────────
  document.addEventListener('keydown', e => {
    if (!e.ctrlKey || e.altKey || e.metaKey) return;
    const n = parseInt(e.key, 10);
    if (n >= 1 && n <= COUNT) { e.preventDefault(); renderDetail(n - 1); editor.focus(); }
    if (e.key === 's') { e.preventDefault(); save(); }
    if (e.key === 'Enter') { e.preventDefault(); doneBtn.click(); }
  });

  // ── 按钮 ─────────────────────────────────────────────────────
  function save() {
    const p = todayProblems[activeIndex];
    saveCode(fmtDate(viewDate), p.id, editor.getValue());
    showToast('✓ 代码已保存');
  }
  function copyCode() {
    navigator.clipboard.writeText(editor.getValue()).then(
      () => showToast('📋 代码已复制，去 LeetCode 提交吧'),
      () => showToast('📋 复制失败，请手动选择')
    );
  }
  copyBtn.addEventListener('click', copyCode);
  saveBtn.addEventListener('click', save);
  resetBtn.addEventListener('click', () => {
    if (editor.getValue().trim() && !confirm('确定要重置为初始代码吗？')) return;
    const p = todayProblems[activeIndex];
    const s = p.starterCode || '    // TODO\n';
    editor.setValue(s.trim().startsWith('class ') ? s + '\n' : 'class Solution {\n' + s + '\n}\n');
    saveCode(fmtDate(viewDate), p.id, '');
    showToast('🔄 已重置');
  });
  reshuffleBtn.addEventListener('click', () => {
    if (!isToday(viewDate)) return;
    if (editor.getValue().trim() && !confirm('重新随机会丢失未保存的代码，确定吗？')) return;
    const override = epochDay(viewDate) + Math.floor(Math.random() * 10000) + 1;
    viewDate = new Date();
    todayProblems = selectProblemsWithSeed(PROBLEMS, override);
    activeIndex = 0;
    renderProblemList();
    renderDetail(0);
    updateProgress();
    showToast('🎲 已重新随机选题');
    editor.focus();
  });
  function selectProblemsWithSeed(pool, seed) {
    const hot100 = pool.filter(p => p.source === 'hot100');
    const top150 = pool.filter(p => p.source === 'top150');
    const hotHard = hot100.filter(p => p.difficulty === 'Hard');
    const hotEM = hot100.filter(p => p.difficulty !== 'Hard');
    const r0 = mulberry32(seed), r1 = mulberry32(seed+1), r2 = mulberry32(seed+2);
    const p1 = hotHard[Math.floor(r0() * hotHard.length)];
    const ei = hotEM.map((_,i) => i);
    for (let i=0;i<3;i++) { const j=i+Math.floor(r1()*(ei.length-i)); [ei[i],ei[j]]=[ei[j],ei[i]]; }
    return [p1, ...ei.slice(0,3).map(i => hotEM[i]), top150[Math.floor(r2() * top150.length)]];
  }

  // ── CodeMirror ────────────────────────────────────────────────
  editor = CodeMirror(document.getElementById('code-editor'), {
    value: '', mode: 'text/x-java', theme: 'material-darker',
    lineNumbers: true, matchBrackets: true, autoCloseBrackets: true,
    indentUnit: 4, tabSize: 4, indentWithTabs: false,
    extraKeys: { Tab: cm => cm.replaceSelection('    ') }
  });
  new ResizeObserver(() => editor.refresh()).observe(document.querySelector('.editor-container'));

  // ── 主题 ─────────────────────────────────────────────────────
  function setTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    themeToggle.textContent = t === 'light' ? '☀️' : '🌙';
    localStorage.setItem(LS_THEME, t);
    if (editor) editor.setOption('theme', t === 'light' ? 'default' : 'material-darker');
  }
  setTheme(localStorage.getItem(LS_THEME) || 'dark');
  themeToggle.addEventListener('click', () => {
    setTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  });

  // ── 启动 ─────────────────────────────────────────────────────
  goToDate(new Date());
})();
