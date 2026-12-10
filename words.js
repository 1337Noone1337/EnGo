let allWords = [];

const themes = {
  all: { label: "🌍 Все" },
  words: { label: "📖 Слова" },
  phrases: { label: "💬 Фразы" },
  food: { label: "🍎 Еда" },
  animals: { label: "🐾 Животные" },
  home: { label: "🏠 Дом" },
  verbs: { label: "🏃 Глаголы" },
  adjectives: { label: "🎨 Прилагательные" },
  family: { label: "👨‍👩‍👧 Семья" },
  transport: { label: "🚗 Транспорт" },
  clothes: { label: "👕 Одежда" },
  weather: { label: "🌦 Погода" },
  work: { label: "💼 Работа" },
  health: { label: "🏥 Здоровье" },
  professions: { label: "👨‍💼 Профессии" },
  nature: { label: "🌿 Природа" },
  emotions: { label: "😊 Эмоции" },
  tech: { label: "💻 Технологии" },
  action_verbs: { label: "🏃‍♂️ Действия" },
  travel_city: { label: "✈️ Путешествия" },
  food_rest: { label: "🍽️ Рестораны" },
  numbers_time: { label: "🕐 Числа и Время" },
  communication: { label: "🗣️ Общение" },
  business_edu: { label: "🎓 Учеба и Бизнес" },
  tech_ext: { label: "💻 Технологии 2.0" },
  sports_hobby: { label: "⚽ Спорт и Хобби" },
  art_culture: { label: "🎨 Искусство" },
  personality: { label: "🧠 Характер" },
  medicine: { label: "🏥 Медицина" },
  nature_eco: { label: "🌍 Природа и Экология" }
};

async function loadWords() {
  try {
    const response = await fetch('words.json');
    allWords = await response.json();
    window.dispatchEvent(new Event('wordsLoaded'));
  } catch (error) {
    console.error('Ошибка загрузки слов:', error);
    alert('Не удалось загрузить базу слов. Проверьте соединение.');
  }
}

loadWords();