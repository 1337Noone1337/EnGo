import json
import random

def update_levels():
    try:
        # Открываем наш файл со словами
        with open('words.json', 'r', encoding='utf-8') as f:
            words = json.load(f)
    except FileNotFoundError:
        print("❌ Ошибка: Файл words.json не найден в этой папке!")
        print("Убедись, что ты запускаешь скрипт из папки проекта.")
        return

    total_words = len(words)
    print(f"📚 Всего слов в базе: {total_words}")

    # Перемешаем слова, чтобы уровни распределились по разным темам
    random.shuffle(words)

    # Проходимся по каждому слову и ставим уровень
    for i, word in enumerate(words):
        if i < total_words * 0.4:
            word['level'] = 'A1'  # 40% самых базовых
        elif i < total_words * 0.7:
            word['level'] = 'A2'  # 30% элементарных
        elif i < total_words * 0.9:
            word['level'] = 'B1'  # 20% средних
        else:
            word['level'] = 'B2'  # 10% продвинутых

    # Сохраняем обновленный список обратно в файл
    with open('words.json', 'w', encoding='utf-8') as f:
        json.dump(words, f, ensure_ascii=False, indent=2)

    print("✅ Готово! Уровни успешно добавлены ко всем словам.")
    print("Теперь в words.json у каждого слова есть поле 'level'.")

if __name__ == "__main__":
    update_levels()