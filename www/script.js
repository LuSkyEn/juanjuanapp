const STORAGE_KEY = "study-reward-clock:v1";
const THEME_TOKENS = window.APP_THEMES || {};
const THEME_KEYS = Object.keys(THEME_TOKENS);

const defaultState = {
  theme: THEME_KEYS[0] || "doraemon",
  settings: {
    goalHours: 40,
    rewardAmount: 200,
    dreamName: "未设置",
    dreamAmount: 2999,
  },
  records: {},
  expenses: [],
};

const state = loadState();

let timerStartedAt = null;
let elapsedMs = 0;
let viewDate = new Date();
let frameId = null;

const cardTrack = document.getElementById("card-track");
const cardDots = Array.from(document.querySelectorAll(".card-dot"));
const featureCards = Array.from(document.querySelectorAll(".feature-card"));
const themeSelect = document.getElementById("theme-select");
const themePills = document.getElementById("theme-pills");
const timerButton = document.getElementById("timer-button");
const timerButtonText = document.getElementById("timer-button-text");
const timerLabel = document.getElementById("timer-label");
const timerValue = document.getElementById("timer-value");
const timerHint = document.getElementById("timer-hint");
const sessionAmount = document.getElementById("session-amount");
const todayDuration = document.getElementById("today-duration");
const monthDuration = document.getElementById("month-duration");
const goalHoursInput = document.getElementById("goal-hours");
const rewardAmountInput = document.getElementById("reward-amount");
const dreamForm = document.getElementById("dream-form");
const dreamNameInput = document.getElementById("dream-name");
const dreamAmountInput = document.getElementById("dream-amount");
const expenseForm = document.getElementById("expense-form");
const expenseAmountInput = document.getElementById("expense-amount");
const expenseNoteInput = document.getElementById("expense-note");
const expenseDetailButton = document.getElementById("expense-detail-button");
const settingsForm = document.getElementById("settings-form");
const progressText = document.getElementById("progress-text");
const progressFill = document.getElementById("progress-fill");
const earnedAmount = document.getElementById("earned-amount");
const rewardStatus = document.getElementById("reward-status");
const monthExpense = document.getElementById("month-expense");
const netAmount = document.getElementById("net-amount");
const netStatus = document.getElementById("net-status");
const dreamTitle = document.getElementById("dream-title");
const dreamEarned = document.getElementById("dream-earned");
const dreamProgressFill = document.getElementById("dream-progress-fill");
const dreamStatus = document.getElementById("dream-status");
const dreamNameDisplay = document.getElementById("dream-name-display");
const dreamMonthsLeft = document.getElementById("dream-months-left");
const dreamPercent = document.getElementById("dream-percent");
const milestoneProgress = document.getElementById("milestone-progress");
const milestonePoints = Array.from(document.querySelectorAll(".milestone-point[data-stage]"));
const expenseCount = document.getElementById("expense-count");
const expenseList = document.getElementById("expense-list");
const expenseItemTemplate = document.getElementById("expense-item-template");
const calendarTitle = document.getElementById("calendar-title");
const calendarGrid = document.getElementById("calendar-grid");
const dayCellTemplate = document.getElementById("day-cell-template");
const prevMonthButton = document.getElementById("prev-month");
const nextMonthButton = document.getElementById("next-month");
const rewardBurst = document.getElementById("reward-burst");
const burstAmount = document.getElementById("burst-amount");

init();

function init() {
  initThemeOptions();
  applyTheme(state.theme);
  fillSettings();
  bindEvents();
  renderAll();
  updateCardVisualState(0);
}

function initThemeOptions() {
  if (!THEME_KEYS.length) {
    themeSelect.innerHTML = '<option value="doraemon">默认主题</option>';
    if (themePills) {
      themePills.innerHTML = '<button class="theme-pill is-active" type="button" data-theme="doraemon">默认主题</button>';
    }
    return;
  }

  themeSelect.innerHTML = THEME_KEYS
    .map((key) => `<option value="${key}">${THEME_TOKENS[key].label}</option>`)
    .join("");

  if (themePills) {
    themePills.innerHTML = THEME_KEYS
      .map((key) => `<button class="theme-pill" type="button" data-theme="${key}">${THEME_TOKENS[key].label}</button>`)
      .join("");
  }
}

function bindEvents() {
  cardDots.forEach((dot) => {
    dot.addEventListener("click", () => {
      const index = Number(dot.dataset.index) || 0;
      scrollToCard(index);
    });
  });

  cardTrack.addEventListener("scroll", handleCardTrackScroll, { passive: true });
  window.addEventListener("resize", () => updateCardVisualState(getClosestCardIndex()));

  themeSelect.addEventListener("change", (event) => {
    setTheme(event.target.value);
  });

  themePills?.addEventListener("click", (event) => {
    const button = event.target.closest(".theme-pill");
    if (!button) {
      return;
    }

    setTheme(button.dataset.theme);
  });

  timerButton.addEventListener("click", toggleTimer);

  settingsForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const goalHours = Math.max(1, Number(goalHoursInput.value) || defaultState.settings.goalHours);
    const rewardAmount = Math.max(0, Number(rewardAmountInput.value) || 0);

    state.settings.goalHours = goalHours;
    state.settings.rewardAmount = rewardAmount;
    persistState();
    renderAll();
  });

  dreamForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const dreamName = dreamNameInput.value.trim() || defaultState.settings.dreamName;
    const dreamAmount = Math.max(0, Number(dreamAmountInput.value) || 0);
    state.settings.dreamName = dreamName;
    state.settings.dreamAmount = dreamAmount;
    persistState();
    renderAll();
  });

  expenseForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const amount = Math.max(0, Number(expenseAmountInput.value) || 0);
    const note = expenseNoteInput.value.trim() || "未命名消费";
    if (!amount) {
      return;
    }

    state.expenses.unshift({
      id: `${Date.now()}`,
      amount,
      note,
      date: new Date().toISOString(),
    });

    expenseAmountInput.value = "";
    expenseNoteInput.value = "";
    persistState();
    renderAll();
  });

  expenseList.addEventListener("click", (event) => {
    const button = event.target.closest(".expense-delete");
    if (!button) {
      return;
    }

    const item = button.closest(".expense-item");
    const expenseId = item?.dataset.id;
    if (!expenseId) {
      return;
    }

    state.expenses = state.expenses.filter((expense) => expense.id !== expenseId);
    persistState();
    renderAll();
  });

  expenseDetailButton.addEventListener("click", () => {
    scrollToCard(2);
  });

  prevMonthButton.addEventListener("click", () => {
    viewDate = new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1);
    renderCalendar();
  });

  nextMonthButton.addEventListener("click", () => {
    viewDate = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1);
    renderCalendar();
  });
}

function toggleTimer() {
  if (frameId) {
    stopTimer();
  } else {
    startTimer();
  }
}

function startTimer() {
  timerStartedAt = Date.now();
  const tick = () => {
    elapsedMs = Date.now() - timerStartedAt;
    renderAll();
    frameId = window.requestAnimationFrame(tick);
  };
  frameId = window.requestAnimationFrame(tick);

  timerButton.classList.add("running");
  sessionAmount.classList.add("is-live");
  timerButtonText.textContent = "结束学习";
  timerLabel.textContent = "正在专注中";
  timerHint.textContent = "保持节奏，完成本月目标";
  renderTimer();
}

function stopTimer() {
  const sessionMs = Date.now() - timerStartedAt;
  window.cancelAnimationFrame(frameId);
  frameId = null;
  timerStartedAt = null;
  elapsedMs = 0;

  appendRecord(getDateKey(new Date()), sessionMs);
  persistState();

  timerButton.classList.remove("running");
  sessionAmount.classList.remove("is-live");
  timerButtonText.textContent = "开始学习";
  timerLabel.textContent = "本次学习已记录";
  timerHint.textContent = "点击按钮开始下一次学习";

  renderAll();
  showRewardBurst(sessionMs);
}

function appendRecord(dateKey, ms) {
  const safeMs = Math.max(0, Math.floor(ms));
  state.records[dateKey] = (state.records[dateKey] || 0) + safeMs;
}

function renderAll() {
  renderTimer();
  renderSummary();
  renderCalendar();
}

function renderTimer() {
  const todayKey = getDateKey(new Date());
  const todayMs = state.records[todayKey] || 0;
  const activeMs = frameId ? elapsedMs : 0;

  timerValue.textContent = formatClock(activeMs);
  sessionAmount.textContent = `¥${calculateSessionReward(activeMs).toFixed(4)}`;
  todayDuration.textContent = formatDuration(todayMs + activeMs);
  monthDuration.textContent = formatMonthDuration(getMonthTotalMs(new Date()) + activeMs);
}

function renderSummary() {
  const now = new Date();
  const activeMs = frameId ? elapsedMs : 0;
  const monthlyMs = getMonthTotalMs(now) + activeMs;
  const goalMs = state.settings.goalHours * 60 * 60 * 1000;
  const progress = goalMs > 0 ? Math.min(100, (monthlyMs / goalMs) * 100) : 0;
  const completed = monthlyMs >= goalMs;
  const grossAmount = goalMs > 0
    ? Math.min(state.settings.rewardAmount, state.settings.rewardAmount * (monthlyMs / goalMs))
    : 0;
  const expenseTotal = getCurrentMonthExpenseTotal();
  const amount = Math.max(grossAmount - expenseTotal, 0);

  goalHoursInput.value = state.settings.goalHours;
  rewardAmountInput.value = state.settings.rewardAmount;
  dreamNameInput.value = state.settings.dreamName;
  dreamAmountInput.value = state.settings.dreamAmount;
  progressText.textContent = `${progress.toFixed(progress === 100 ? 0 : 1)}%`;
  progressFill.style.width = `${progress}%`;
  if (earnedAmount) {
    earnedAmount.textContent = `¥${grossAmount.toFixed(2)}`;
  }
  if (rewardStatus) {
    rewardStatus.textContent = completed
      ? `本月目标已完成，可获得 ¥${state.settings.rewardAmount}`
      : `当前已累计奖励，距离完成还差 ${formatDuration(Math.max(goalMs - monthlyMs, 0))}`;
  }
  if (monthExpense) {
    monthExpense.textContent = `¥${expenseTotal.toFixed(2)}`;
  }
  if (netAmount) {
    netAmount.textContent = `¥${amount.toFixed(2)}`;
  }
  if (netStatus) {
    netStatus.textContent = expenseTotal > 0 ? "已扣除消费" : "当前暂无扣减";
  }

  renderDreamSummary();
  renderExpenseList();
}

function renderCalendar() {
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const maxMs = getMaxDailyMs(year, month);

  calendarTitle.textContent = `${year}年${month + 1}月`;
  calendarGrid.innerHTML = "";

  const offset = (firstDay.getDay() + 6) % 7;
  const totalCells = offset + lastDay.getDate();
  const cellCount = Math.ceil(totalCells / 7) * 7;

  for (let index = 0; index < cellCount; index += 1) {
    const fragment = dayCellTemplate.content.cloneNode(true);
    const cell = fragment.querySelector(".day-cell");
    const number = fragment.querySelector(".day-number");
    const duration = fragment.querySelector(".day-duration");
    const dayNumber = index - offset + 1;

    if (dayNumber < 1 || dayNumber > lastDay.getDate()) {
      cell.classList.add("is-empty");
      number.textContent = "";
      duration.textContent = "";
    } else {
      const currentDate = new Date(year, month, dayNumber);
      const key = getDateKey(currentDate);
      const ms = state.records[key] || 0;
      const isToday = key === getDateKey(new Date());

      number.textContent = dayNumber;
      duration.textContent = ms ? formatDuration(ms) : "未学习";
      applyHeatLevel(cell, ms, maxMs);

      if (isToday) {
        cell.classList.add("is-today");
      }
    }

    calendarGrid.appendChild(fragment);
  }
}

function applyTheme(theme) {
  const themeKey = THEME_TOKENS[theme] ? theme : (THEME_KEYS[0] || theme);
  const tokens = THEME_TOKENS[themeKey]?.tokens || {};

  document.body.dataset.theme = themeKey;
  themeSelect.value = themeKey;
  Array.from(themePills?.querySelectorAll(".theme-pill") || []).forEach((button) => {
    button.classList.toggle("is-active", button.dataset.theme === themeKey);
  });

  Object.entries(tokens).forEach(([token, value]) => {
    document.documentElement.style.setProperty(token, value);
  });
}

function setTheme(theme) {
  state.theme = theme;
  applyTheme(theme);
  persistState();
}

function fillSettings() {
  goalHoursInput.value = state.settings.goalHours;
  rewardAmountInput.value = state.settings.rewardAmount;
  dreamNameInput.value = state.settings.dreamName;
  dreamAmountInput.value = state.settings.dreamAmount;
}

function getMonthTotalMs(date) {
  const prefix = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
  return Object.entries(state.records)
    .filter(([key]) => key.startsWith(prefix))
    .reduce((sum, [, ms]) => sum + ms, 0);
}

function formatClock(ms) {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = String(Math.floor(totalSeconds / 3600)).padStart(2, "0");
  const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, "0");
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${hours}:${minutes}:${seconds}`;
}

function formatDuration(ms) {
  const totalMinutes = Math.max(0, Math.floor(ms / 60000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0) {
    return `${minutes}分钟`;
  }

  if (minutes === 0) {
    return `${hours}小时`;
  }

  return `${hours}小时${minutes}分钟`;
}

function formatMonthDuration(ms) {
  const totalHours = ms / (60 * 60 * 1000);
  return `${totalHours.toFixed(totalHours >= 10 ? 0 : 1)}小时`;
}

function getDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return cloneDefaultState();
    }

    const parsed = JSON.parse(raw);
    const parsedGoalHours = Number(parsed.settings?.goalHours);
    const parsedRewardAmount = Number(parsed.settings?.rewardAmount);
    const parsedDreamAmount = Number(parsed.settings?.dreamAmount);

    return {
      theme: parsed.theme && THEME_TOKENS[parsed.theme] ? parsed.theme : defaultState.theme,
      settings: {
        goalHours: Number.isFinite(parsedGoalHours) && parsedGoalHours > 0 ? parsedGoalHours : defaultState.settings.goalHours,
        rewardAmount: Number.isFinite(parsedRewardAmount) && parsedRewardAmount >= 0 ? parsedRewardAmount : defaultState.settings.rewardAmount,
        dreamName: parsed.settings?.dreamName || defaultState.settings.dreamName,
        dreamAmount: Number.isFinite(parsedDreamAmount) && parsedDreamAmount >= 0 ? parsedDreamAmount : defaultState.settings.dreamAmount,
      },
      records: parsed.records || {},
      expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [],
    };
  } catch (error) {
    return cloneDefaultState();
  }
}

function persistState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function cloneDefaultState() {
  return JSON.parse(JSON.stringify(defaultState));
}

function calculateSessionReward(activeMs) {
  const goalMs = state.settings.goalHours * 60 * 60 * 1000;
  if (!goalMs || state.settings.rewardAmount <= 0) {
    return 0;
  }

  const amountPerMs = state.settings.rewardAmount / goalMs;
  return Math.min(state.settings.rewardAmount, activeMs * amountPerMs);
}

function scrollToCard(index) {
  const card = featureCards[index];
  if (!card) {
    return;
  }

  cardTrack.scrollTo({
    left: card.offsetLeft - getTrackInset(),
    behavior: "smooth",
  });
  updateCardVisualState(index);
}

function handleCardTrackScroll() {
  updateCardVisualState(getClosestCardIndex());
}

function updateActiveDot(forcedIndex) {
  const index = typeof forcedIndex === "number" ? forcedIndex : getClosestCardIndex();

  cardDots.forEach((dot, dotIndex) => {
    dot.classList.toggle("is-active", dotIndex === index);
  });
}

function updateCardVisualState(index) {
  updateActiveDot(index);
  featureCards.forEach((card, cardIndex) => {
    card.classList.toggle("is-active", cardIndex === index);
  });
}

function getClosestCardIndex() {
  if (!featureCards.length) {
    return 0;
  }

  const viewportCenter = cardTrack.scrollLeft + getTrackInset() + (cardTrack.clientWidth / 2);
  let closestIndex = 0;
  let closestDistance = Number.POSITIVE_INFINITY;

  featureCards.forEach((card, index) => {
    const center = card.offsetLeft + (card.offsetWidth / 2);
    const distance = Math.abs(center - viewportCenter);
    if (distance < closestDistance) {
      closestDistance = distance;
      closestIndex = index;
    }
  });

  return closestIndex;
}

function getTrackInset() {
  const styles = window.getComputedStyle(cardTrack);
  return Number.parseFloat(styles.paddingLeft || "0") || 0;
}

function renderDreamSummary() {
  const dreamAmount = Math.max(0, state.settings.dreamAmount);
  const totalEarned = calculateLifetimeEarned();
  const dreamProgress = dreamAmount > 0 ? Math.min(100, (totalEarned / dreamAmount) * 100) : 0;
  const remaining = Math.max(dreamAmount - totalEarned, 0);
  const monthlyReward = Math.max(0, state.settings.rewardAmount);
  const remainingMonths = monthlyReward > 0 ? Math.ceil(remaining / monthlyReward) : 0;

  dreamTitle.textContent = "梦想金额进度";
  dreamEarned.innerHTML = `<span class="dream-earned-current">¥${totalEarned.toFixed(0)}</span><span class="dream-earned-divider"> / </span><span class="dream-earned-goal">¥${dreamAmount.toFixed(0)}</span>`;
  dreamProgressFill.style.width = `${dreamProgress}%`;
  if (dreamNameDisplay) {
    dreamNameDisplay.textContent = state.settings.dreamName || defaultState.settings.dreamName;
  }
  if (dreamMonthsLeft) {
    dreamMonthsLeft.textContent = remaining <= 0 ? "已完成" : `${remainingMonths || 0}个月`;
  }
  dreamPercent.textContent = `${dreamProgress.toFixed(dreamProgress >= 100 ? 0 : 1)}%`;
  if (milestoneProgress) {
    milestoneProgress.style.width = `${dreamProgress}%`;
  }
  milestonePoints.forEach((point) => {
    const stage = Number(point.dataset.stage) || 0;
    point.classList.toggle("is-active", dreamProgress >= stage);
  });
  dreamStatus.textContent = dreamAmount <= 0
    ? "设置一个长期目标，让每个月的努力都能累积起来。"
    : remaining <= 0
      ? "梦想金额已经攒够了。"
      : `距离梦想金额还差 ¥${remaining.toFixed(2)}，按当前月奖励估算约 ${remainingMonths || 0} 个月。`;
}

function calculateLifetimeEarned() {
  const goalMs = state.settings.goalHours * 60 * 60 * 1000;
  if (!goalMs || state.settings.rewardAmount <= 0) {
    return 0;
  }

  const grouped = new Map();
  Object.entries(state.records).forEach(([dateKey, ms]) => {
    const monthKey = dateKey.slice(0, 7);
    grouped.set(monthKey, (grouped.get(monthKey) || 0) + ms);
  });

  const expenseGrouped = new Map();
  state.expenses.forEach((item) => {
    const monthKey = String(item.date).slice(0, 7);
    expenseGrouped.set(monthKey, (expenseGrouped.get(monthKey) || 0) + Number(item.amount || 0));
  });

  return Array.from(grouped.entries()).reduce((sum, [monthKey, monthMs]) => {
    const grossEarned = Math.min(state.settings.rewardAmount, state.settings.rewardAmount * (monthMs / goalMs));
    const netEarned = Math.max(grossEarned - (expenseGrouped.get(monthKey) || 0), 0);
    return sum + netEarned;
  }, 0);
}

function renderExpenseList() {
  const currentExpenses = getCurrentMonthExpenses();
  expenseCount.textContent = `${currentExpenses.length}笔`;
  expenseList.innerHTML = "";

  if (!currentExpenses.length) {
    expenseList.innerHTML = '<p class="expense-empty">本月还没有消费记录。</p>';
    return;
  }

  currentExpenses.forEach((item) => {
    const fragment = expenseItemTemplate.content.cloneNode(true);
    const entry = fragment.querySelector(".expense-item");
    entry.dataset.id = item.id;
    fragment.querySelector(".expense-item-note").textContent = item.note;
    fragment.querySelector(".expense-item-date").textContent = formatExpenseDate(item.date);
    fragment.querySelector(".expense-item-amount").textContent = `-¥${Number(item.amount).toFixed(2)}`;
    expenseList.appendChild(fragment);
  });
}

function showRewardBurst(sessionMs) {
  const reward = calculateSessionReward(sessionMs);
  if (reward <= 0) {
    return;
  }

  const minutes = Math.max(1, Math.floor(sessionMs / 60000));
  burstAmount.textContent = `+¥${reward.toFixed(4)}`;
  rewardBurst.querySelector("p").textContent = `本次专注 ${minutes} 分钟，奖励已入账`;
  rewardBurst.classList.add("is-visible");
  window.setTimeout(() => {
    rewardBurst.classList.remove("is-visible");
  }, 1600);
}

function getMaxDailyMs(year, month) {
  let maxMs = 0;

  Object.entries(state.records).forEach(([dateKey, ms]) => {
    const [recordYear, recordMonth] = dateKey.split("-");
    if (Number(recordYear) === year && Number(recordMonth) === month + 1) {
      maxMs = Math.max(maxMs, ms);
    }
  });

  return maxMs;
}

function applyHeatLevel(cell, ms, maxMs) {
  cell.classList.remove("heat-1", "heat-2", "heat-3", "heat-4");
  if (!ms || !maxMs) {
    return;
  }

  const ratio = ms / maxMs;
  if (ratio >= 0.75) {
    cell.classList.add("heat-4");
  } else if (ratio >= 0.5) {
    cell.classList.add("heat-3");
  } else if (ratio >= 0.25) {
    cell.classList.add("heat-2");
  } else {
    cell.classList.add("heat-1");
  }
}

function getCurrentMonthExpenses() {
  const now = new Date();
  const prefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  return state.expenses.filter((item) => String(item.date).startsWith(prefix));
}

function getCurrentMonthExpenseTotal() {
  return getCurrentMonthExpenses().reduce((sum, item) => sum + Number(item.amount || 0), 0);
}

function formatExpenseDate(value) {
  const date = new Date(value);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${month}-${day} ${hours}:${minutes}`;
}
