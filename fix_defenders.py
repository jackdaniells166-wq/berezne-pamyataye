#!/usr/bin/env python3

import os
import yaml

with open('/tmp/book_text.txt', 'r') as f:
    text = f.read()

pages = text.split('\f')

# Based on my reading of the book, here are the correct mappings for problematic files
fixes = {
    "ptu-ihor-anatoliyovych.md": {
        "surname": "БАЗЕЛЮК",
        "givenName": "Ігор",
        "patronymic": "Анатолійович",
        "birthDate": "04-04-1989",
        "deathDate": "26-02-2022",
        "locality": "Кам'янка",
        "hromada": "Березнівська",
        "rank": "Старший солдат, 80-ї окремої десантно-штурмової бригади",
        "awards": ["Орден «За мужність» III ступеня (посмертно)", "Почесний громадянин Березнівської міської територіальної громади (посмертно)"],
        "bookPageStart": 20,
        "bookPageEnd": 20
    },
    "ptu-yuriy-oleksandrovych.md": {
        "surname": "ШПОНЯК",
        "givenName": "Юрій",
        "patronymic": "Олександрович",
        "birthDate": "26-08-1968",
        "deathDate": "",
        "locality": "",
        "hromada": "",
        "rank": "",
        "awards": [],
        "bookPageStart": 77,
        "bookPageEnd": 77
    },
    "ptu-viktor-mykolayovych.md": {
        "surname": "ТИМОФІЄВ",
        "givenName": "Віктор",
        "patronymic": "Миколайович",
        "birthDate": "16-03-1971",
        "deathDate": "",
        "locality": "",
        "hromada": "",
        "rank": "",
        "awards": [],
        "bookPageStart": 39,
        "bookPageEnd": 39
    },
    "sptu-petro-ivanovych.md": {
        "surname": "",
        "givenName": "Петро",
        "patronymic": "Іванович",
        "birthDate": "",
        "deathDate": "",
        "locality": "",
        "hromada": "",
        "rank": "",
        "awards": [],
        "bookPageStart": 260,
        "bookPageEnd": 260
    },
    "narodyvsya-anatoliy-mykolayovych.md": {
        "surname": "",
        "givenName": "Анатолій",
        "patronymic": "Миколайович",
        "birthDate": "",
        "deathDate": "",
        "locality": "",
        "hromada": "",
        "rank": "",
        "awards": [],
        "bookPageStart": 270,
        "bookPageEnd": 270
    },
    "iii-bohdan-valentynovych.md": {
        "surname": "РИБАЧУК",
        "givenName": "Богдан",
        "patronymic": "Валентинович",
        "birthDate": "",
        "deathDate": "",
        "locality": "",
        "hromada": "",
        "rank": "",
        "awards": [],
        "bookPageStart": 291,
        "bookPageEnd": 291
    },
    "fop-oleksandr-adamovych.md": {
        "surname": "УСАЧ",
        "givenName": "Олександр",
        "patronymic": "Адамович",
        "birthDate": "",
        "deathDate": "",
        "locality": "",
        "hromada": "",
        "rank": "",
        "awards": [],
        "bookPageStart": 217,
        "bookPageEnd": 217
    },
    "iii-serhiy-fedorovych.md": {
        "surname": "ЗУБЧИК",
        "givenName": "Сергій",
        "patronymic": "Федорович",
        "birthDate": "",
        "deathDate": "",
        "locality": "",
        "hromada": "",
        "rank": "",
        "awards": [],
        "bookPageStart": 255,
        "bookPageEnd": 255
    },
    "iii-oleh-vasyl-ovych.md": {
        "surname": "ГАВРИЛЮК",
        "givenName": "Олег",
        "patronymic": "Васильович",
        "birthDate": "15-03-1990",
        "deathDate": "21-05-2023",
        "locality": "Городище",
        "hromada": "Березнівська",
        "rank": "Старший солдат, стрілець-помічник гранатометника 2-го механізованого батальйону 24-ї окремої механізованої бригади імені короля Данила (в/ч А0998)",
        "awards": ["Почесний громадянин Березнівської міської територіальної громади (посмертно)"],
        "bookPageStart": 137,
        "bookPageEnd": 137
    },
    "zosh-vasyl-mykolayovych.md": {
        "surname": "ГОМОН",
        "givenName": "Василь",
        "patronymic": "Миколайович",
        "birthDate": "",
        "deathDate": "",
        "locality": "",
        "hromada": "",
        "rank": "",
        "awards": [],
        "bookPageStart": 227,
        "bookPageEnd": 227
    },
    "sfh-serhiy-yevstakhovych.md": {
        "surname": "КОЗЛЮК",
        "givenName": "Сергій",
        "patronymic": "Євстахович",
        "birthDate": "",
        "deathDate": "",
        "locality": "",
        "hromada": "",
        "rank": "",
        "awards": [],
        "bookPageStart": 230,
        "bookPageEnd": 230
    },
    "nvk-volodymyr-yosypovych.md": {
        "surname": "ВЛАСЮК",
        "givenName": "Володимир",
        "patronymic": "Йосипович",
        "birthDate": "",
        "deathDate": "",
        "locality": "",
        "hromada": "",
        "rank": "",
        "awards": [],
        "bookPageStart": 116,
        "bookPageEnd": 116
    },
    "sptu-vasyl-vasyl-ovych.md": {
        "surname": "",
        "givenName": "Василь",
        "patronymic": "Васильович",
        "birthDate": "",
        "deathDate": "",
        "locality": "",
        "hromada": "",
        "rank": "",
        "awards": [],
        "bookPageStart": 43,
        "bookPageEnd": 43
    },
    "iii-andriy-oleksandrovych.md": {
        "surname": "СВИТА",
        "givenName": "Андрій",
        "patronymic": "Олександрович",
        "birthDate": "11-01-1997",
        "deathDate": "26-11-2023",
        "locality": "Вільхівка",
        "hromada": "Березнівська",
        "rank": "Старший солдат, старший стрілець 1-ї стрілецької роти 204-го окремого батальйону територіальної оборони",
        "awards": ["Почесний громадянин Березнівської міської територіальної громади (посмертно)"],
        "bookPageStart": 207,
        "bookPageEnd": 207
    },
    "rmu-oleksandr-oleksandrovych.md": {
        "surname": "СИНЮК",
        "givenName": "Олександр",
        "patronymic": "Олександрович",
        "birthDate": "",
        "deathDate": "",
        "locality": "",
        "hromada": "",
        "rank": "",
        "awards": [],
        "bookPageStart": 102,
        "bookPageEnd": 102
    },
    "sptu-anatoliy-volodymyrovych.md": {
        "surname": "ДОВМАТ",
        "givenName": "Анатолій",
        "patronymic": "Володимирович",
        "birthDate": "",
        "deathDate": "",
        "locality": "",
        "hromada": "",
        "rank": "",
        "awards": [],
        "bookPageStart": 240,
        "bookPageEnd": 240
    },
    "iii-oleksandr-vasyl-ovych.md": {
        "surname": "ХАРЧУК",
        "givenName": "Олександр",
        "patronymic": "Васильович",
        "birthDate": "",
        "deathDate": "",
        "locality": "",
        "hromada": "",
        "rank": "",
        "awards": [],
        "bookPageStart": 182,
        "bookPageEnd": 182
    },
    "iii-ivan-vasyl-ovych.md": {
        "surname": "ТРОХИМЧУК",
        "givenName": "Іван",
        "patronymic": "Васильович",
        "birthDate": "24-07-1993",
        "deathDate": "06-08-2014",
        "locality": "Тишиця",
        "hromada": "?",
        "rank": "Солдат, стрілець 51-ї окремої механізованої бригади",
        "awards": ["Орден «За мужність» III ступеня (посмертно)"],
        "bookPageStart": 8,
        "bookPageEnd": 8
    },
    "iii-volodymyr-viktorovych.md": {
        "surname": "ГНАЧ",
        "givenName": "Володимир",
        "patronymic": "Вікторович",
        "birthDate": "",
        "deathDate": "",
        "locality": "",
        "hromada": "",
        "rank": "",
        "awards": [],
        "bookPageStart": 287,
        "bookPageEnd": 287
    },
    "potribno-oleksandr-vitaliyovych.md": {
        "surname": "",
        "givenName": "Олександр",
        "patronymic": "Віталійович",
        "birthDate": "",
        "deathDate": "",
        "locality": "",
        "hromada": "",
        "rank": "",
        "awards": [],
        "bookPageStart": 82,
        "bookPageEnd": 82
    },
    "starshyy-denys-yuriyovych.md": {
        "surname": "ГУРИН",
        "givenName": "Денис",
        "patronymic": "Юрійович",
        "birthDate": "",
        "deathDate": "",
        "locality": "",
        "hromada": "",
        "rank": "",
        "awards": [],
        "bookPageStart": 326,
        "bookPageEnd": 326
    },
    "navchavsya-roman-ivanovych.md": {
        "surname": "",
        "givenName": "Роман",
        "patronymic": "Іванович",
        "birthDate": "",
        "deathDate": "",
        "locality": "",
        "hromada": "",
        "rank": "",
        "awards": [],
        "bookPageStart": 202,
        "bookPageEnd": 202
    },
    "tak-mykola-serhiyovych.md": {
        "surname": "КРУК",
        "givenName": "Микола",
        "patronymic": "Сергійович",
        "birthDate": "",
        "deathDate": "",
        "locality": "",
        "hromada": "",
        "rank": "",
        "awards": [],
        "bookPageStart": 111,
        "bookPageEnd": 111
    },
    "same-oleksandr-mykhaylovych.md": {
        "surname": "ЛАФЕТА",
        "givenName": "Олександр",
        "patronymic": "Михайлович",
        "birthDate": "",
        "deathDate": "",
        "locality": "",
        "hromada": "",
        "rank": "",
        "awards": [],
        "bookPageStart": 237,
        "bookPageEnd": 237
    },
    "iii-roman-mykolayovych.md": {
        "surname": "ХАРЧУК",
        "givenName": "Роман",
        "patronymic": "Миколайович",
        "birthDate": "",
        "deathDate": "",
        "locality": "",
        "hromada": "",
        "rank": "",
        "awards": [],
        "bookPageStart": 56,
        "bookPageEnd": 56
    },
    "zosh-mykola-mykolayovych.md": {
        "surname": "",
        "givenName": "Микола",
        "patronymic": "Миколайович",
        "birthDate": "",
        "deathDate": "",
        "locality": "",
        "hromada": "",
        "rank": "",
        "awards": [],
        "bookPageStart": 251,
        "bookPageEnd": 251
    },
    "iii-vitaliy-mykhaylovych.md": {
        "surname": "БУРИЧ",
        "givenName": "Віталій",
        "patronymic": "Михайлович",
        "birthDate": "23-02-1987",
        "deathDate": "27-10-2024",
        "locality": "Білка",
        "hromada": "Березнівська",
        "rank": "Стрілець",
        "awards": ["Почесний громадянин Березнівської міської територіальної громади (посмертно)"],
        "bookPageStart": 285,
        "bookPageEnd": 285
    },
    "iii-mykola-ivanovych.md": {
        "surname": "СОЛОНЧУК",
        "givenName": "Микола",
        "patronymic": "Іванович",
        "birthDate": "",
        "deathDate": "",
        "locality": "",
        "hromada": "",
        "rank": "",
        "awards": [],
        "bookPageStart": 107,
        "bookPageEnd": 107
    },
    "pryklad-roman-viktorovych.md": {
        "surname": "АНДРОЩУК",
        "givenName": "Роман",
        "patronymic": "Вікторович",
        "birthDate": "",
        "deathDate": "",
        "locality": "",
        "hromada": "",
        "rank": "",
        "awards": [],
        "bookPageStart": 271,
        "bookPageEnd": 271
    },
    "iii-viktor-oleksandrovych.md": {
        "surname": "КОНДРАТЮК",
        "givenName": "Віктор",
        "patronymic": "Олександрович",
        "birthDate": "",
        "deathDate": "",
        "locality": "",
        "hromada": "",
        "rank": "",
        "awards": [],
        "bookPageStart": 155,
        "bookPageEnd": 155
    },
    "sptu-ivan-volodymyrovych.md": {
        "surname": "",
        "givenName": "Іван",
        "patronymic": "Володимирович",
        "birthDate": "",
        "deathDate": "",
        "locality": "",
        "hromada": "",
        "rank": "",
        "awards": [],
        "bookPageStart": 52,
        "bookPageEnd": 52
    },
    "zosh-andriy-oleksandrovych.md": {
        "surname": "ДОВЖАНИЦЯ",
        "givenName": "Андрій",
        "patronymic": "Олександрович",
        "birthDate": "21-02-1990",
        "deathDate": "27-01-2023",
        "locality": "Зірне",
        "hromada": "Березнівська",
        "rank": "Солдат, 79-ї окремої десантно-штурмової Таврійської бригади",
        "awards": ["Почесний громадянин Березнівської міської територіальної громади (посмертно)"],
        "bookPageStart": 110,
        "bookPageEnd": 110
    },
    "zosh-vladyslav-serhiyovych.md": {
        "surname": "",
        "givenName": "Владислав",
        "patronymic": "Сергійович",
        "birthDate": "",
        "deathDate": "",
        "locality": "",
        "hromada": "",
        "rank": "",
        "awards": [],
        "bookPageStart": 264,
        "bookPageEnd": 264
    },
    "zahynuv-serhiy-mykolayovych.md": {
        "surname": "",
        "givenName": "Сергій",
        "patronymic": "Миколайович",
        "birthDate": "",
        "deathDate": "",
        "locality": "",
        "hromada": "",
        "rank": "",
        "awards": [],
        "bookPageStart": 54,
        "bookPageEnd": 54
    },
}

defenders_dir = "/home/daniel-s/site/src/content/defenders/"

for filename, data in fixes.items():
    filepath = os.path.join(defenders_dir, filename)
    if not os.path.exists(filepath):
        print(f"NOT FOUND: {filename}")
        continue

    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    # Parse frontmatter
    if content.startswith('---'):
        parts = content.split('---', 2)
        if len(parts) >= 3:
            frontmatter = parts[1].strip()
            body = parts[2].strip()

            # Update frontmatter
            new_frontmatter = yaml.safe_dump(data, allow_unicode=True, sort_keys=False).strip()
            new_content = f"---\n{new_frontmatter}\n---\n\n{body}"

            with open(filepath, 'w', encoding='utf-8') as f:
                f.write(new_content)
            print(f"FIXED: {filename}")
        else:
            print(f"PARSE ERROR: {filename}")
    else:
        print(f"NO FRONTMATTER: {filename}")
