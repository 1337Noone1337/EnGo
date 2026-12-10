import json

def add_verb_forms():
    # Словарь неправильных глаголов (Топ-100 самых важных)
    irregular_verbs = {
        "be": ["was/were", "been"], "have": ["had", "had"], "do": ["did", "done"],
        "say": ["said", "said"], "go": ["went", "gone"], "get": ["got", "got"],
        "make": ["made", "made"], "know": ["knew", "known"], "think": ["thought", "thought"],
        "take": ["took", "taken"], "see": ["saw", "seen"], "come": ["came", "come"],
        "want": ["wanted", "wanted"], "use": ["used", "used"], "find": ["found", "found"],
        "give": ["gave", "given"], "tell": ["told", "told"], "work": ["worked", "worked"],
        "call": ["called", "called"], "try": ["tried", "tried"], "ask": ["asked", "asked"],
        "need": ["needed", "needed"], "feel": ["felt", "felt"], "become": ["became", "become"],
        "leave": ["left", "left"], "put": ["put", "put"], "mean": ["meant", "meant"],
        "keep": ["kept", "kept"], "let": ["let", "let"], "begin": ["began", "begun"],
        "seem": ["seemed", "seemed"], "help": ["helped", "helped"], "talk": ["talked", "talked"],
        "turn": ["turned", "turned"], "start": ["started", "started"], "show": ["showed", "shown"],
        "hear": ["heard", "heard"], "play": ["played", "played"], "run": ["ran", "run"],
        "move": ["moved", "moved"], "like": ["liked", "liked"], "live": ["lived", "lived"],
        "believe": ["believed", "believed"], "hold": ["held", "held"], "bring": ["brought", "brought"],
        "happen": ["happened", "happened"], "write": ["wrote", "written"], "provide": ["provided", "provided"],
        "sit": ["sat", "sat"], "stand": ["stood", "stood"], "lose": ["lost", "lost"],
        "pay": ["paid", "paid"], "meet": ["met", "met"], "include": ["included", "included"],
        "continue": ["continued", "continued"], "set": ["set", "set"], "learn": ["learnt/learned", "learnt/learned"],
        "change": ["changed", "changed"], "lead": ["led", "led"], "understand": ["understood", "understood"],
        "watch": ["watched", "watched"], "follow": ["followed", "followed"], "stop": ["stopped", "stopped"],
        "create": ["created", "created"], "speak": ["spoke", "spoken"], "read": ["read", "read"],
        "spend": ["spent", "spent"], "grow": ["grew", "grown"], "open": ["opened", "opened"],
        "walk": ["walked", "walked"], "win": ["won", "won"], "offer": ["offered", "offered"],
        "remember": ["remembered", "remembered"], "love": ["loved", "loved"], "consider": ["considered", "considered"],
        "appear": ["appeared", "appeared"], "buy": ["bought", "bought"], "wait": ["waited", "waited"],
        "serve": ["served", "served"], "die": ["died", "died"], "send": ["sent", "sent"],
        "expect": ["expected", "expected"], "build": ["built", "built"], "stay": ["stayed", "stayed"],
        "fall": ["fell", "fallen"], "cut": ["cut", "cut"], "reach": ["reached", "reached"],
        "kill": ["killed", "killed"], "remain": ["remained", "remained"], "sleep": ["slept", "slept"],
        "eat": ["ate", "eaten"], "drink": ["drank", "drunk"], "fly": ["flew", "flown"],
        "swim": ["swam", "swum"], "teach": ["taught", "taught"], "catch": ["caught", "caught"],
        "throw": ["threw", "thrown"], "forget": ["forgot", "forgotten"], "choose": ["chose", "chosen"],
        "drive": ["drove", "driven"], "ride": ["rode", "ridden"], "break": ["broke", "broken"]
    }

    try:
        with open('words.json', 'r', encoding='utf-8') as f:
            words = json.load(f)
    except FileNotFoundError:
        print("❌ Ошибка: Файл words.json не найден!")
        return

    count = 0
    for word in words:
        # Проверяем только те слова, которые помечены как глаголы (theme == 'verbs' или 'action_verbs')
        # ИЛИ если английское слово есть в нашем словаре неправильных глаголов
        if word.get('theme') in ['verbs', 'action_verbs'] or word['en'] in irregular_verbs:
            
            # Если это неправильный глагол, берем формы из словаря
            if word['en'] in irregular_verbs:
                v2, v3 = irregular_verbs[word['en']]
            else:
                # Если глагол правильный, добавляем -ed (упрощенная логика)
                v2 = word['en'] + "ed"
                v3 = v2
            
            # Добавляем формы в JSON
            word['v2'] = v2
            word['v3'] = v3
            count += 1

    with open('words.json', 'w', encoding='utf-8') as f:
        json.dump(words, f, ensure_ascii=False, indent=2)

    print(f"✅ Готово! Обновлено глаголов: {count}")
    print("Теперь у глаголов есть поля 'v2' (Past Simple) и 'v3' (Past Participle).")

if __name__ == "__main__":
    add_verb_forms()