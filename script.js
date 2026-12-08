// ================== ДАННЫЕ И ПРОГРЕСС ==================
const WORDS_PER_DAY = 5;
const STORAGE_KEY = 'englishProgressV2';

let progress = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {
  learned: [],
  todayWords: [],
  lastDate: null,
  theme: 'all',
  streak: 1,
};

function saveProgress() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

// Слова выбранной темы
function getThemeWords() {
  if (progress.theme === 'all') return allWords;
  return allWords.filter(w => w.theme === progress.theme);
}

// Выбираем 5 новых слов на сегодня
function pickTodayWords() {
  const today = todayStr();
  if (progress.lastDate !== today || progress.todayWords.length === 0) {
    const pool = getThemeWords();
    const unlearned = pool
      .filter(w => !progress.learned.includes(w.en))
      .slice(0, WORDS_PER_DAY);

    const chosen = unlearned.length > 0
      ? unlearned
      : [...pool].sort(() => Math.random() - 0.5).slice(0, WORDS_PER_DAY);

    progress.todayWords = chosen.map(w => w.en);
    progress.lastDate = today;
    saveProgress();
  }
}

function getTodayWords() {
  return progress.todayWords
    .map(en => allWords.find(w => w.en === en))
    .filter(Boolean);
}

function markLearned(en) {
  if (!progress.learned.includes(en)) {
    progress.learned.push(en);
    saveProgress();
  }
}

// ================== ЭЛЕМЕНТЫ ==================
const card = document.getElementById('card');
const showAnswerBtn = document.getElementById('showAnswerBtn');
const nextWordBtn = document.getElementById('nextWordBtn');
const speakBtn = document.getElementById('speakBtn');
const listenBtn = document.getElementById('listenBtn');

const cardMode = document.getElementById('cardMode');
const testMode = document.getElementById('testMode');
const modeCardsBtn = document.getElementById('modeCardsBtn');
const modeTestBtn = document.getElementById('modeTestBtn');

const dirEnRuBtn = document.getElementById('dirEnRuBtn');
const dirRuEnBtn = document.getElementById('dirRuEnBtn');

const typeAnswerBox = document.getElementById('typeAnswer');
const typeInput = document.getElementById('typeInput');
const checkTypeBtn = document.getElementById('checkTypeBtn');
const toggleTypeBtn = document.getElementById('toggleTypeBtn');
const testOptionsBox = document.getElementById('testOptions');
const nextTestBtn = document.getElementById('nextTestBtn');
const testQuestion = document.getElementById('testQuestion');

const progressFill = document.getElementById('progressFill');
const themesBox = document.getElementById('themes');
const themeBtn = document.getElementById('themeBtn');

// ================== СОСТОЯНИЕ ==================
let cardIndex = 0;
let showingAnswer = false;
let direction = 'en-ru';
let typeMode = false;
let testQueue = [];
let testCurrent = null;

// ================== СТАТИСТИКА ==================
function updateStats() {
  const total = getThemeWords().length;
  const learned = progress.learned.filter(en =>
    getThemeWords().some(w => w.en === en)
  ).length;
  const today = progress.todayWords.length;
  const percent = total > 0 ? Math.round((learned / total) * 100) : 0;

  document.getElementById('statLearned').textContent = learned;
  document.getElementById('statToday').textContent = today;
  document.getElementById('statPercent').textContent = percent + '%';
  progressFill.style.width = percent + '%';

  const streakText = document.getElementById('streakText');
  if (streakText) {
    const streak = progress.streak || 1;
    streakText.textContent = `Серия: ${streak} ${dayWord(streak)}`;
  }
}

function dayWord(n) {
  if (n % 10 === 1 && n % 100 !== 11) return 'день';
  if ([2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100)) return 'дня';
  return 'дней';
}

// ================== ТЕМЫ ==================
function renderThemes() {
  themesBox.innerHTML = '';
  Object.entries(themes).forEach(([key, { label }]) => {
    const chip = document.createElement('button');
    chip.className = 'theme-chip' + (progress.theme === key ? ' active' : '');
    chip.textContent = label;
    chip.addEventListener('click', () => {
      progress.theme = key;
      progress.todayWords = [];
      progress.lastDate = null;
      saveProgress();
      pickTodayWords();
      cardIndex = 0;
      showingAnswer = false;
      renderThemes();
      updateStats();
      renderCard();
      if (testMode.style.display === 'block') {
        buildTestQueue();
        renderTest();
      }
    });
    themesBox.appendChild(chip);
  });
}

// ================== РЕЖИМ КАРТОЧЕК ==================
function renderCard() {
  const words = getTodayWords();
  if (words.length === 0) {
    card.textContent = "🎉 Все слова выучены! Отдыхай.";
    return;
  }
  const word = words[cardIndex % words.length];

  if (showingAnswer) {
    card.textContent = direction === 'en-ru'
      ? `${word.en} — ${word.ru}`
      : `${word.ru} — ${word.en}`;
  } else {
    card.textContent = direction === 'en-ru' ? word.en : word.ru;
  }
}

showAnswerBtn.addEventListener('click', () => {
  showingAnswer = true;
  renderCard();
});

nextWordBtn.addEventListener('click', () => {
  const words = getTodayWords();
  if (words.length === 0) return;
  markLearned(words[cardIndex % words.length].en);
  cardIndex++;
  showingAnswer = false;
  updateStats();
  renderCard();
});

speakBtn.addEventListener('click', () => {
  const words = getTodayWords();
  if (words.length === 0) return;
  const word = words[cardIndex % words.length];
  const utterance = new SpeechSynthesisUtterance(word.en);
  utterance.lang = 'en-US';
  utterance.rate = 0.9;
  speechSynthesis.speak(utterance);
});

// ================== ГОЛОС ==================
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SpeechRecognition) {
  const recognition = new SpeechRecognition();
  recognition.lang = 'en-US';
  recognition.interimResults = false;

  listenBtn.addEventListener('click', () => {
    recognition.start();
    listenBtn.textContent = '🎤 Слушаю...';
  });

  recognition.onresult = (event) => {
    const spokenText = event.results[0][0].transcript.toLowerCase().trim();
    const words = getTodayWords();
    if (words.length === 0) return;
    const target = words[cardIndex % words.length].en.toLowerCase();

    if (spokenText === target) {
      card.textContent = "✅ Отлично! Правильно!";
      markLearned(target);
      updateStats();
    } else {
      card.textContent = `❌ Ты сказал: "${spokenText}". Попробуй ещё!`;
    }
    setTimeout(() => { showingAnswer = false; renderCard(); }, 2000);
    listenBtn.textContent = '🎤 Сказать слово';
  };

  recognition.onerror = () => {
    listenBtn.textContent = '🎤 Сказать слово';
    card.textContent = "Ошибка распознавания. Проверь микрофон.";
  };
  recognition.onend = () => {
    listenBtn.textContent = '🎤 Сказать слово';
  };
} else {
  listenBtn.disabled = true;
  listenBtn.textContent = "Голос не поддерживается";
}

// ================== ТЕСТ ==================
function buildTestQueue() {
  testQueue = [...getTodayWords()].sort(() => Math.random() - 0.5);
}

function renderTest() {
  nextTestBtn.style.display = 'none';
  testOptionsBox.innerHTML = '';

  if (typeInput) {
    typeInput.value = '';
    typeInput.disabled = false;
    typeInput.classList.remove('correct', 'wrong');
    checkTypeBtn.disabled = false;
  }

  if (testQueue.length === 0) {
    testQuestion.textContent = "🎉 Тест пройден! Все слова выучены.";
    return;
  }

  testCurrent = testQueue[0];
  testQuestion.textContent = direction === 'en-ru' ? testCurrent.en : testCurrent.ru;

  if (typeMode) return;

  const correctAnswer = direction === 'en-ru' ? testCurrent.ru : testCurrent.en;
  const wrongOptions = getThemeWords()
    .filter(w => (direction === 'en-ru' ? w.ru !== testCurrent.ru : w.en !== testCurrent.en))
    .sort(() => Math.random() - 0.5)
    .slice(0, 2)
    .map(w => direction === 'en-ru' ? w.ru : w.en);

  const options = [...wrongOptions, correctAnswer].sort(() => Math.random() - 0.5);

  options.forEach(option => {
    const btn = document.createElement('button');
    btn.textContent = option;
    btn.addEventListener('click', () => {
      if (option === correctAnswer) {
        btn.classList.add('correct');
        markLearned(testCurrent.en);
        updateStats();
        testQueue.shift();
        nextTestBtn.style.display = 'inline-block';
        [...testOptionsBox.children].forEach(b => b.disabled = true);
      } else {
        btn.classList.add('wrong');
        btn.disabled = true;
      }
    });
    testOptionsBox.appendChild(btn);
  });
}

nextTestBtn.addEventListener('click', renderTest);

// ================== ПЕРЕКЛЮЧЕНИЕ РЕЖИМОВ ==================
modeCardsBtn.addEventListener('click', () => {
  cardMode.style.display = 'block';
  testMode.style.display = 'none';
  modeCardsBtn.classList.add('active');
  modeTestBtn.classList.remove('active');
});

modeTestBtn.addEventListener('click', () => {
  cardMode.style.display = 'none';
  testMode.style.display = 'block';
  modeTestBtn.classList.add('active');
  modeCardsBtn.classList.remove('active');
  buildTestQueue();
  renderTest();
});

// ================== НАПРАВЛЕНИЕ ==================
dirEnRuBtn.addEventListener('click', () => {
  direction = 'en-ru';
  dirEnRuBtn.classList.add('active');
  dirRuEnBtn.classList.remove('active');
  showingAnswer = false;
  cardIndex = 0;
  renderCard();
  if (testMode.style.display === 'block') {
    buildTestQueue();
    renderTest();
  }
});

dirRuEnBtn.addEventListener('click', () => {
  direction = 'ru-en';
  dirRuEnBtn.classList.add('active');
  dirEnRuBtn.classList.remove('active');
  showingAnswer = false;
  cardIndex = 0;
  renderCard();
  if (testMode.style.display === 'block') {
    buildTestQueue();
    renderTest();
  }
});

// ================== ВВОД ==================
toggleTypeBtn.addEventListener('click', () => {
  typeMode = !typeMode;
  if (typeMode) {
    toggleTypeBtn.textContent = '🔘 Выбор варианта';
    testOptionsBox.style.display = 'none';
    typeAnswerBox.style.display = 'flex';
  } else {
    toggleTypeBtn.textContent = '✍️ Написать';
    testOptionsBox.style.display = 'flex';
    typeAnswerBox.style.display = 'none';
  }
  buildTestQueue();
  renderTest();
});

function checkTypedAnswer() {
  if (!testCurrent) return;

  const correctAnswer = direction === 'en-ru'
    ? testCurrent.ru.toLowerCase().trim()
    : testCurrent.en.toLowerCase().trim();

  const userAnswer = typeInput.value.toLowerCase().trim();

  if (userAnswer === correctAnswer) {
    typeInput.classList.add('correct');
    typeInput.classList.remove('wrong');
    markLearned(testCurrent.en);
    updateStats();
    testQueue.shift();
    nextTestBtn.style.display = 'inline-block';
    typeInput.disabled = true;
    checkTypeBtn.disabled = true;
  } else {
    typeInput.classList.add('wrong');
    typeInput.classList.remove('correct');
  }
}

checkTypeBtn.addEventListener('click', checkTypedAnswer);
typeInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') checkTypedAnswer();
});

// ================== ТЁМНАЯ ТЕМА ==================
function applyTheme(isDark) {
  document.body.classList.toggle('dark', isDark);
  themeBtn.textContent = isDark ? '☀️' : '🌙';
  localStorage.setItem('darkMode', isDark ? '1' : '0');
}

themeBtn.addEventListener('click', () => {
  applyTheme(!document.body.classList.contains('dark'));
});

// ================== СТРИК ==================
function updateStreak() {
  const today = todayStr();
  const lastVisit = localStorage.getItem('lastVisit');

  if (lastVisit) {
    const diffDays = Math.floor(
      (new Date(today) - new Date(lastVisit)) / (1000 * 60 * 60 * 24)
    );
    if (diffDays === 0) {
      // Заходил сегодня — ничего не меняем
    } else if (diffDays === 1) {
      progress.streak = (progress.streak || 1) + 1;
    } else {
      progress.streak = 1;
    }
  } else {
    progress.streak = 1;
  }

  localStorage.setItem('lastVisit', today);
  saveProgress();
}

// ================== ЗАПУСК ==================
applyTheme(localStorage.getItem('darkMode') === '1');
updateStreak();
renderThemes();
pickTodayWords();
updateStats();
renderCard();