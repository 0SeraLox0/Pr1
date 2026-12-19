document.addEventListener('DOMContentLoaded', () => {
  const STORAGE_KEY = 'clicker_game_state_v1';

  // Начальное состояние игры
  const defaultState = {
    score: 0,
    totalClicks: 0,
    clickPower: 1,
    upgradeCost: 10,
    autoPower: 0,
    autoUpgradeCost: 25,
    unlockedAchievements: [],
  };

  // Достижения (рубежи по очкам)
  const achievements = [
    { id: 'in_game', threshold: 50, text: 'Ты в деле! Набрано 50 очков.' },
    { id: 'centurion', threshold: 100, text: 'Сотня! Так держать — уже 100 очков.' },
    { id: 'pro', threshold: 500, text: 'Настоящий кликер-мастер: 500 очков!' },
  ];

  // Загружаем сохранённый прогресс из localStorage
  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        return { ...defaultState, unlockedAchievements: [] };
      }
      const parsed = JSON.parse(saved);
      return {
        ...defaultState,
        ...parsed,
        unlockedAchievements: Array.isArray(parsed.unlockedAchievements)
          ? parsed.unlockedAchievements
          : [],
      };
    } catch {
      return { ...defaultState, unlockedAchievements: [] };
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Если localStorage недоступен, игра продолжит работать без сохранения
    }
  }

  let state = loadState();

  // Поиск DOM-элементов
  const scoreEl = document.getElementById('score');
  const clickBtn = document.getElementById('click-btn');
  const clickPowerBadgeEl = document.getElementById('click-power-badge');
  const totalClicksEl = document.getElementById('total-clicks');
  const clickPowerEl = document.getElementById('click-power');
  const autoPowerEl = document.getElementById('auto-power');

  const upgradeBtn = document.getElementById('upgrade-btn');
  const upgradeCostEl = document.getElementById('upgrade-cost');
  const autoUpgradeBtn = document.getElementById('auto-upgrade-btn');
  const autoUpgradeCostEl = document.getElementById('auto-upgrade-cost');

  const achievementsContainer = document.querySelector('#achievements-container');
  const resetBtn = document.getElementById('reset-btn');

  // Склонение слова "очко"
  function formatPoints(value) {
    const abs = Math.abs(value) % 100;
    const last = abs % 10;
    if (abs > 10 && abs < 20) return `${value} очков`;
    if (last === 1) return `${value} очко`;
    if (last >= 2 && last <= 4) return `${value} очка`;
    return `${value} очков`;
  }

  // Добавление плашки достижения в DOM
  function renderAchievement(achievement) {
    const msg = document.createElement('div');
    msg.textContent = achievement.text;
    msg.classList.add('achievement');
    achievementsContainer.appendChild(msg);
  }

  // Восстанавливаем ранее открытые достижения
  function renderSavedAchievements() {
    achievementsContainer.innerHTML = '';
    achievements.forEach((achievement) => {
      if (state.unlockedAchievements.includes(achievement.id)) {
        renderAchievement(achievement);
      }
    });
  }

  // Проверка новых достижений
  function checkAchievements() {
    achievements.forEach((achievement) => {
      const alreadyUnlocked = state.unlockedAchievements.includes(achievement.id);
      if (!alreadyUnlocked && state.score >= achievement.threshold) {
        state.unlockedAchievements.push(achievement.id);
        renderAchievement(achievement);
      }
    });
  }

  // Короткая анимация счётчика очков при клике
  function animateScore() {
    scoreEl.classList.remove('bump');
    // Перезапуск CSS-анимации
    void scoreEl.offsetWidth;
    scoreEl.classList.add('bump');
    setTimeout(() => {
      scoreEl.classList.remove('bump');
    }, 100);
  }

  // Обновление всего интерфейса на основе состояния
  function updateUI() {
    scoreEl.textContent = state.score;
    totalClicksEl.textContent = state.totalClicks;
    clickPowerEl.textContent = state.clickPower;
    autoPowerEl.textContent = state.autoPower;
    clickPowerBadgeEl.textContent = `+${state.clickPower} за клик`;

    upgradeCostEl.textContent = formatPoints(state.upgradeCost);
    const canBuyUpgrade = state.score >= state.upgradeCost;
    upgradeBtn.disabled = !canBuyUpgrade;
    upgradeBtn.classList.toggle('active', canBuyUpgrade);

    autoUpgradeCostEl.textContent = formatPoints(state.autoUpgradeCost);
    const canBuyAuto = state.score >= state.autoUpgradeCost;
    autoUpgradeBtn.disabled = !canBuyAuto;
    autoUpgradeBtn.classList.toggle('active', canBuyAuto);
  }

  // Обработчик основного клика
  clickBtn.addEventListener('click', () => {
    state.score += state.clickPower;
    state.totalClicks += 1;
    checkAchievements();
    updateUI();
    animateScore();
    saveState();
  });

  // Покупка улучшения силы клика
  upgradeBtn.addEventListener('click', () => {
    if (state.score < state.upgradeCost) return;

    state.score -= state.upgradeCost;
    state.clickPower += 1;
    state.upgradeCost *= 2;

    updateUI();
    saveState();
  });

  // Покупка автоклика (+1 очко в секунду)
  autoUpgradeBtn.addEventListener('click', () => {
    if (state.score < state.autoUpgradeCost) return;

    state.score -= state.autoUpgradeCost;
    state.autoPower += 1;
    state.autoUpgradeCost *= 2;

    updateUI();
    saveState();
  });

  // Сброс прогресса
  resetBtn.addEventListener('click', () => {
    const confirmed = window.confirm('Сбросить весь прогресс игры?');
    if (!confirmed) return;

    state = { ...defaultState, unlockedAchievements: [] };
    localStorage.removeItem(STORAGE_KEY);
    achievementsContainer.innerHTML = '';
    updateUI();
  });

  // Таймер автоклика: каждую секунду добавляет autoPower к очкам
  setInterval(() => {
    if (state.autoPower <= 0) return;

    state.score += state.autoPower;
    checkAchievements();
    updateUI();
    saveState();
  }, 1000);

  // Первичная отрисовка при загрузке страницы
  renderSavedAchievements();
  updateUI();
});
