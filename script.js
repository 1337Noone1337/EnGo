// ================== КОНСТАНТЫ И ПРОГРЕСС ==================
const STORAGE_KEY = 'engoProgressV4'; 
const INTERVALS = [0, 1, 3, 7, 14, 30]; 

let progress = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {
  items: {},       
  lastDate: null,
  theme: 'words',  
  streak: 1,
  userName: "", 
  unlockedAchievements: [],
  level: null,
  dailyGoal: 10 
};

// Защита для старых пользователей
if (!progress.unlockedAchievements) progress.unlockedAchievements = [];
if (!progress.userName) progress.userName = "";
if (progress.level === undefined) progress.level = null;
if (!progress.dailyGoal) progress.dailyGoal = 10;

function saveProgress() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

// Фильтрация слов по уровню и теме
function getFilteredPool() {
  let pool = allWords;

  if (progress.theme === 'words') pool = pool.filter(w => w.type === 'word');
  else if (progress.theme === 'phrases') pool = pool.filter(w => w.type === 'phrase');
  else if (progress.theme !== 'all') pool = pool.filter(w => w.theme === progress.theme);

  if (progress.level) {
    pool = pool.filter(w => (w.level || 'A1') === progress.level);
  }

  if (pool.length === 0 && progress.theme !== 'all') {
    return allWords.filter(w => w.theme === progress.theme);
  }

  return pool;
}

// Выбор слов для сессии
function getSessionWords() {
  const today = todayStr();
  const pool = getFilteredPool();
  const limit = progress.dailyGoal || 10; 

  let due = pool.filter(w => {
    const item = progress.items[w.en];
    return item && item.nextReview <= today && item.level < 5;
  });

  if (due.length < limit) {
    const newWords = pool.filter(w => !progress.items[w.en]);
    due = due.concat(newWords);
  }

  return due.sort(() => Math.random() - 0.5).slice(0, limit);
}

function updateWordLevel(en, isCorrect) {
  if (!progress.items[en]) {
    progress.items[en] = { level: 0, nextReview: todayStr() };
  }

  let level = progress.items[en].level;

  if (isCorrect) {
    level = Math.min(level + 1, 5); 
  } else {
    level = Math.max(level - 1, 0); 
  }

  const daysToAdd = INTERVALS[level] || 1;
  const nextDate = new Date();
  nextDate.setDate(nextDate.getDate() + daysToAdd);

  progress.items[en] = {
    level: level,
    nextReview: nextDate.toISOString().slice(0, 10)
  };
  saveProgress();
}

// ================== ЭЛЕМЕНТЫ ==================
const card = document.getElementById('card');
const showAnswerBtn = document.getElementById('showAnswerBtn');
const nextWordBtn = document.getElementById('nextWordBtn');
const speakBtn = document.getElementById('speakBtn');
const listenBtn = document.getElementById('listenBtn');

const cardMode = document.getElementById('cardMode');
const testMode = document.getElementById('testMode');
const chatMode = document.getElementById('chatMode');

const modeCardsBtn = document.getElementById('modeCardsBtn');
const modeTestBtn = document.getElementById('modeTestBtn');
const modeChatBtn = document.getElementById('modeChatBtn');

const dirEnRuBtn = document.getElementById('dirEnRuBtn');
const dirRuEnBtn = document.getElementById('dirRuEnBtn');

const typeWordsBtn = document.getElementById('typeWordsBtn');
const typePhrasesBtn = document.getElementById('typePhrasesBtn');

const typeAnswerBox = document.getElementById('typeAnswer');
const typeInput = document.getElementById('typeInput');
const checkTypeBtn = document.getElementById('checkTypeBtn');
const toggleTypeBtn = document.getElementById('toggleTypeBtn');
const testOptionsBox = document.getElementById('testOptions');
const nextTestBtn = document.getElementById('nextTestBtn');
const testQuestion = document.getElementById('testQuestion');

const progressFill = document.getElementById('progressFill');
const themeBtn = document.getElementById('themeBtn');

const themeSelectBtn = document.getElementById('themeSelectBtn');
const themeMenu = document.getElementById('themeMenu');
const currentThemeLabel = document.getElementById('currentThemeLabel');

const chatContainer = document.getElementById('chatContainer');
const chatInput = document.getElementById('chatInput');
const chatSendBtn = document.getElementById('chatSendBtn');
const chatMicBtn = document.getElementById('chatMicBtn');

const profileBtn = document.getElementById('profileBtn');
const profileModal = document.getElementById('profileModal');
const userNameInput = document.getElementById('userNameInput');
const saveProfileBtn = document.getElementById('saveProfileBtn');
const profileLevelSelect = document.getElementById('profileLevelSelect');
const profileGoalSelect = document.getElementById('profileGoalSelect');

const achievementsBtn = document.getElementById('achievementsBtn');
const achievementsModal = document.getElementById('achievementsModal');
const achievementsListEl = document.getElementById('achievementsList');

const onboardingModal = document.getElementById('onboardingModal');
const stepLevel = document.getElementById('stepLevel');
const stepCount = document.getElementById('stepCount');

// ================== СОСТОЯНИЕ ==================
let sessionWords = [];
let cardIndex = 0;
let showingAnswer = false;
let direction = 'en-ru';
let typeMode = false;
let testQueue = [];
let testCurrent = null;

// ================== СТАТИСТИКА ==================
function updateStats() {
  const pool = getFilteredPool();
  const learned = pool.filter(w => progress.items[w.en]?.level === 5).length;
  const inProgress = pool.filter(w => {
    const item = progress.items[w.en];
    return item && item.level > 0 && item.level < 5;
  }).length;
  const percent = pool.length > 0 ? Math.round((learned / pool.length) * 100) : 0;

  document.getElementById('statLearned').textContent = learned;
  document.getElementById('statToday').textContent = inProgress;
  document.getElementById('statPercent').textContent = percent + '%';
  progressFill.style.width = percent + '%';

  const streakText = document.getElementById('streakText');
  if (streakText) {
    const streak = progress.streak || 1;
    streakText.textContent = `Серия: ${streak} ${dayWord(streak)}`;
  }

  checkAchievements(); 
}

function dayWord(n) {
  if (n % 10 === 1 && n % 100 !== 11) return 'день';
  if ([2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100)) return 'дня';
  return 'дней';
}

// ================== ВЫПАДАЮЩЕЕ МЕНЮ ТЕМ ==================
function renderThemes() {
  themeMenu.innerHTML = ''; 
  let activeLabel = "🌍 Все темы";

  Object.entries(themes).forEach(([key, { label }]) => {
    if (key === 'words' || key === 'phrases') return; 

    const btn = document.createElement('button');
    btn.className = 'theme-option' + (progress.theme === key ? ' active' : '');
    btn.textContent = label;
    
    if (progress.theme === key) activeLabel = label;

    btn.addEventListener('click', () => {
      progress.theme = key;
      saveProgress();
      currentThemeLabel.textContent = activeLabel;
      themeMenu.style.display = 'none';
      startSession();
    });
    
    themeMenu.appendChild(btn);
  });

  currentThemeLabel.textContent = activeLabel;
}

themeSelectBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  const isHidden = themeMenu.style.display === 'none';
  themeMenu.style.display = isHidden ? 'grid' : 'none';
});

document.addEventListener('click', (e) => {
  if (!themeSelectBtn.contains(e.target) && !themeMenu.contains(e.target)) {
    themeMenu.style.display = 'none';
  }
});

// ================== ЗАПУСК СЕССИИ ==================
function startSession() {
  sessionWords = getSessionWords();
  cardIndex = 0;
  showingAnswer = false;
  renderThemes();
  updateStats();
  renderCard();
  if (testMode.style.display === 'block') {
    buildTestQueue();
    renderTest();
  }
}

// ================== КАРТОЧКИ ==================
function renderCard() {
  if (sessionWords.length === 0) {
    card.textContent = "🎉 На сегодня всё! Возвращайся завтра.";
    return;
  }
  const word = sessionWords[cardIndex % sessionWords.length];
  
  let extraInfo = "";
  if (word.v2 && word.v3) {
    extraInfo = `<div style="font-size: 16px; color: var(--text-muted); margin-top: 10px; font-weight: 400;">V2: ${word.v2} | V3: ${word.v3}</div>`;
  }

  if (showingAnswer) {
    card.innerHTML = direction === 'en-ru'
      ? `<div>${word.en} — ${word.ru}</div>${extraInfo}`
      : `<div>${word.ru} — ${word.en}</div>${extraInfo}`;
  } else {
    card.innerHTML = direction === 'en-ru' ? word.en : word.ru;
  }
}

showAnswerBtn.addEventListener('click', () => {
  showingAnswer = true;
  renderCard();
});

nextWordBtn.addEventListener('click', () => {
  if (sessionWords.length === 0) return;
  cardIndex++;
  showingAnswer = false;
  renderCard();
});

speakBtn.addEventListener('click', () => {
  if (sessionWords.length === 0) return;
  const word = sessionWords[cardIndex % sessionWords.length];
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
    if (sessionWords.length === 0) return;
    const target = sessionWords[cardIndex % sessionWords.length].en.toLowerCase();

    if (spokenText === target) {
      card.textContent = "✅ Отлично! Правильно!";
      updateWordLevel(target, true);
      updateStats();
    } else {
      card.textContent = `❌ Ты сказал: "${spokenText}". Попробуй ещё!`;
    }
    setTimeout(() => { showingAnswer = false; renderCard(); }, 2000);
    listenBtn.textContent = '🎤 Сказать';
  };

  recognition.onerror = () => {
    listenBtn.textContent = '🎤 Сказать';
    card.textContent = "Ошибка распознавания.";
  };
  recognition.onend = () => {
    listenBtn.textContent = '🎤 Сказать';
  };
} else {
  listenBtn.disabled = true;
  listenBtn.textContent = "Голос не поддерживается";
}

// ================== ТЕСТ ==================
function buildTestQueue() {
  testQueue = [...sessionWords].sort(() => Math.random() - 0.5);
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
    testQuestion.textContent = "🎉 Тест пройден!";
    return;
  }

  testCurrent = testQueue[0];
  testQuestion.textContent = direction === 'en-ru' ? testCurrent.en : testCurrent.ru;

  if (typeMode) return;

  const correctAnswer = direction === 'en-ru' ? testCurrent.ru : testCurrent.en;
  const wrongOptions = getFilteredPool()
    .filter(w => (direction === 'en-ru' ? w.ru !== testCurrent.ru : w.en !== testCurrent.en))
    .sort(() => Math.random() - 0.5)
    .slice(0, 2)
    .map(w => direction === 'en-ru' ? w.ru : w.en);

  const options = [...wrongOptions, correctAnswer].sort(() => Math.random() - 0.5);

  options.forEach(option => {
    const btn = document.createElement('button');
    btn.textContent = option;
    btn.addEventListener('click', () => {
      const isCorrect = option === correctAnswer;
      if (isCorrect) {
        btn.classList.add('correct');
        updateWordLevel(testCurrent.en, true);
      } else {
        btn.classList.add('wrong');
        updateWordLevel(testCurrent.en, false);
        [...testOptionsBox.children].forEach(b => {
          if (b.textContent === correctAnswer) b.classList.add('correct');
        });
      }
      updateStats();
      testQueue.shift();
      nextTestBtn.style.display = 'inline-block';
      [...testOptionsBox.children].forEach(b => b.disabled = true);
    });
    testOptionsBox.appendChild(btn);
  });
}

nextTestBtn.addEventListener('click', renderTest);

function checkTypedAnswer() {
  if (!testCurrent) return;
  const correctAnswer = direction === 'en-ru'
    ? testCurrent.ru.toLowerCase().trim()
    : testCurrent.en.toLowerCase().trim();
  const userAnswer = typeInput.value.toLowerCase().trim();

  if (userAnswer === correctAnswer) {
    typeInput.classList.add('correct');
    typeInput.classList.remove('wrong');
    updateWordLevel(testCurrent.en, true);
    testQueue.shift();
    nextTestBtn.style.display = 'inline-block';
    typeInput.disabled = true;
    checkTypeBtn.disabled = true;
  } else {
    typeInput.classList.add('wrong');
    typeInput.classList.remove('correct');
    updateWordLevel(testCurrent.en, false);
  }
  updateStats();
}

checkTypeBtn.addEventListener('click', checkTypedAnswer);
typeInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') checkTypedAnswer();
});

// ================== ПЕРЕКЛЮЧЕНИЕ РЕЖИМОВ ==================
modeCardsBtn.addEventListener('click', () => {
  cardMode.style.display = 'block';
  testMode.style.display = 'none';
  chatMode.style.display = 'none';
  modeCardsBtn.classList.add('active');
  modeTestBtn.classList.remove('active');
  modeChatBtn.classList.remove('active');
});

modeTestBtn.addEventListener('click', () => {
  cardMode.style.display = 'none';
  testMode.style.display = 'block';
  chatMode.style.display = 'none';
  modeTestBtn.classList.add('active');
  modeCardsBtn.classList.remove('active');
  modeChatBtn.classList.remove('active');
  buildTestQueue();
  renderTest();
});

modeChatBtn.addEventListener('click', () => {
  cardMode.style.display = 'none';
  testMode.style.display = 'none';
  chatMode.style.display = 'flex';
  modeChatBtn.classList.add('active');
  modeCardsBtn.classList.remove('active');
  modeTestBtn.classList.remove('active');
  startChat();
});

// ================== НАПРАВЛЕНИЕ ==================
dirEnRuBtn.addEventListener('click', () => {
  direction = 'en-ru';
  dirEnRuBtn.classList.add('active');
  dirRuEnBtn.classList.remove('active');
  renderCard();
  if (testMode.style.display === 'block') renderTest();
});

dirRuEnBtn.addEventListener('click', () => {
  direction = 'ru-en';
  dirRuEnBtn.classList.add('active');
  dirEnRuBtn.classList.remove('active');
  renderCard();
  if (testMode.style.display === 'block') renderTest();
});

// ================== СЛОВА / ФРАЗЫ ==================
typeWordsBtn.addEventListener('click', () => {
  progress.theme = 'words';
  typeWordsBtn.classList.add('active');
  typePhrasesBtn.classList.remove('active');
  startSession();
});

typePhrasesBtn.addEventListener('click', () => {
  progress.theme = 'phrases';
  typePhrasesBtn.classList.add('active');
  typeWordsBtn.classList.remove('active');
  startSession();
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

// ================== ТЁМНАЯ ТЕМА ==================
function applyTheme(isDark) {
  // Применяем класс и к html, и к body
  document.documentElement.classList.toggle('dark', isDark);
  document.body.classList.toggle('dark', isDark);
  
  themeBtn.textContent = isDark ? '☀️' : '🌙';
  localStorage.setItem('darkMode', isDark ? '1' : '0');

  // Меняем цвет верхней панели телефона (статус-бара)
  const metaThemeColor = document.querySelector('meta[name="theme-color"]');
  if (metaThemeColor) {
    metaThemeColor.setAttribute('content', isDark ? '#0b1020' : '#6366f1');
  }
}

themeBtn.addEventListener('click', () => {
  applyTheme(!document.body.classList.contains('dark'));
});

// ================== СТРИК ==================
function updateStreak() {
  const today = todayStr();
  const lastVisit = localStorage.getItem('lastVisit');
  if (lastVisit) {
    const diffDays = Math.floor((new Date(today) - new Date(lastVisit)) / (1000 * 60 * 60 * 24));
    if (diffDays === 1) {
      progress.streak = (progress.streak || 1) + 1;
    } else if (diffDays > 1) {
      progress.streak = 1;
    }
  } else {
    progress.streak = 1;
  }
  localStorage.setItem('lastVisit', today);
  saveProgress();
}

// ================== РЕЖИМ БЕСЕДЫ (ИИ) ==================
const PROXY_URL = "https://engo-proxy.ilyaflesh2006.workers.dev"; 
let chatHistory = [];

function addChatMessage(text, sender) {
  const msg = document.createElement('div');
  msg.className = `chat-message ${sender}`;
  msg.textContent = text;
  chatContainer.appendChild(msg);
  chatContainer.scrollTop = chatContainer.scrollHeight;
}

function startChat() {
  chatContainer.innerHTML = '';
  chatHistory = [];
  setTimeout(() => {
    const name = progress.userName ? `, ${progress.userName}` : "";
    const greeting = `Hello${name}! I'm your English practice partner. What is your name?`;
    addChatMessage(greeting, 'ai');
    chatHistory.push({ role: "model", parts: [{ text: greeting }] });
  }, 500);
}

async function handleChatResponse() {
  const text = chatInput.value.trim();
  if (!text) return;
  
  addChatMessage(text, 'user');
  chatInput.value = '';
  
  chatSendBtn.disabled = true;
  chatSendBtn.textContent = 'Думает...';

  try {
    const response = await fetch(PROXY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: text,
        history: chatHistory
      })
    });

    const data = await response.json();
    if (data.error) throw new Error(data.error.message || "Ошибка прокси");

    const aiText = data.candidates[0].content.parts[0].text;
    
    chatHistory.push({ role: "user", parts: [{ text: text }] });
    chatHistory.push({ role: "model", parts: [{ text: aiText }] });
    
    addChatMessage(aiText, 'ai');

  } catch (error) {
    console.error("Ошибка ИИ:", error);
    addChatMessage("Sorry, I have a connection problem. Try again later.", 'ai');
  } finally {
    chatSendBtn.disabled = false;
    chatSendBtn.textContent = 'Отправить';
  }
}

chatSendBtn.addEventListener('click', handleChatResponse);
chatInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') handleChatResponse();
});

if (SpeechRecognition) {
  const chatRecognition = new SpeechRecognition();
  chatRecognition.lang = 'en-US';
  chatRecognition.interimResults = false;

  chatMicBtn.addEventListener('click', () => {
    chatRecognition.start();
    chatMicBtn.textContent = '🎤 ...';
  });

  chatRecognition.onresult = (event) => {
    const spokenText = event.results[0][0].transcript;
    chatInput.value = spokenText;
    chatMicBtn.textContent = '🎤';
    handleChatResponse(); 
  };

  chatRecognition.onerror = () => {
    chatMicBtn.textContent = '🎤';
  };
  chatRecognition.onend = () => {
    chatMicBtn.textContent = '🎤';
  };
}

// ================== ПРОФИЛЬ ПОЛЬЗОВАТЕЛЯ ==================
profileBtn.addEventListener('click', () => {
  userNameInput.value = progress.userName || "";
  profileLevelSelect.value = progress.level || "A1";
  profileGoalSelect.value = progress.dailyGoal || 10;
  
  profileModal.style.display = 'flex';
});

saveProfileBtn.addEventListener('click', () => {
  progress.userName = userNameInput.value.trim();
  
  const newLevel = profileLevelSelect.value;
  const newGoal = parseInt(profileGoalSelect.value);
  
  if (progress.level !== newLevel || progress.dailyGoal !== newGoal) {
    progress.level = newLevel;
    progress.dailyGoal = newGoal;
    progress.todayWords = []; 
  }

  saveProgress();
  profileModal.style.display = 'none';
  
  startSession();
  
  if (progress.userName) {
    alert(`Настройки сохранены, ${progress.userName}! 👋`);
  } else {
    alert(`Настройки сохранены! 👋`);
  }
});

// ================== ДОСТИЖЕНИЯ ==================
const achievementsList = [
  { id: "first_word", icon: "🌱", title: "Первый шаг", desc: "Выучи 1 слово", check: (learned, streak) => learned >= 1 },
  { id: "ten_words", icon: "🔟", title: "Десятка", desc: "Выучи 10 слов", check: (learned, streak) => learned >= 10 },
  { id: "fifty_words", icon: "🏅", title: "Полсотни", desc: "Выучи 50 слов", check: (learned, streak) => learned >= 50 },
  { id: "hundred_words", icon: "💯", title: "Сотня", desc: "Выучи 100 слов", check: (learned, streak) => learned >= 100 },
  { id: "thousand_words", icon: "🏆", title: "Тысячник", desc: "Выучи 1000 слов", check: (learned, streak) => learned >= 1000 },
  { id: "streak_3", icon: "🔥", title: "В ритме", desc: "Учись 3 дня подряд", check: (learned, streak) => streak >= 3 },
  { id: "streak_7", icon: "⚡", title: "Неделя силы", desc: "Учись 7 дней подряд", check: (learned, streak) => streak >= 7 },
  { id: "streak_30", icon: "👑", title: "Месяц дисциплины", desc: "Учись 30 дней подряд", check: (learned, streak) => streak >= 30 }
];

function checkAchievements() {
  const learned = Object.values(progress.items).filter(item => item.level === 5).length;
  const streak = progress.streak || 1;
  let newUnlocked = false;

  achievementsList.forEach(ach => {
    if (!progress.unlockedAchievements.includes(ach.id) && ach.check(learned, streak)) {
      progress.unlockedAchievements.push(ach.id);
      newUnlocked = true;
    }
  });

  if (newUnlocked) saveProgress();
}

function renderAchievements() {
  achievementsListEl.innerHTML = '';
  const learned = Object.values(progress.items).filter(item => item.level === 5).length;
  const streak = progress.streak || 1;

  achievementsList.forEach(ach => {
    const isUnlocked = progress.unlockedAchievements.includes(ach.id) || ach.check(learned, streak);
    
    const div = document.createElement('div');
    div.className = 'achievement-item' + (isUnlocked ? '' : ' locked');
    
    div.innerHTML = `
      <div class="achievement-icon">${ach.icon}</div>
      <div class="achievement-info">
        <div class="achievement-title">${ach.title}</div>
        <div class="achievement-desc">${ach.desc}</div>
      </div>
    `;
    achievementsListEl.appendChild(div);
  });
}

achievementsBtn.addEventListener('click', () => {
  renderAchievements();
  achievementsModal.style.display = 'flex';
});

// ================== ОНБОРДИНГ ==================
function setUserLevel(level) {
  progress.level = level;
  saveProgress();
  
  stepLevel.style.display = 'none';
  stepCount.style.display = 'block';
}

function setDailyGoal(count) {
  progress.dailyGoal = count;
  saveProgress();
  
  onboardingModal.style.display = 'none';
  
  progress.todayWords = []; 
  startSession();
}

function checkOnboarding() {
  if (!progress.level) {
    onboardingModal.style.display = 'flex';
    stepLevel.style.display = 'block';
    stepCount.style.display = 'none';
  }
}

// ================== ЗАПУСК ==================
window.addEventListener('wordsLoaded', () => {
  applyTheme(localStorage.getItem('darkMode') === '1');
  updateStreak();
  checkOnboarding(); 
  startSession();
});