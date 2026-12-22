#!/usr/bin/env python3

with open('/tmp/book_text.txt', 'r') as f:
    text = f.read()

pages = text.split('\f')

# Search for specific names from problematic files
# We'll search for givenName + patronymic combinations

problematic = [
    # (surname_guess, givenName, patronymic, expected_page)
    ("?", "Ігор", "Анатолійович", 20),  # ptu-ihor-anatoliyovych
    ("?", "Юрій", "Олександрович", "?"),  # ptu-yuriy-oleksandrovych
    ("?", "Віктор", "Миколайович", "?"),  # ptu-viktor-mykolayovych
    ("?", "Петро", "Іванович", "?"),  # sptu-petro-ivanovych
    ("?", "Анатолій", "Миколайович", "?"),  # narodyvsya-anatoliy-mykolayovych
    ("?", "Богдан", "Валентинович", "?"),  # iii-bohdan-valentynovych
    ("?", "Олександр", "Адамович", "?"),  # fop-oleksandr-adamovych
    ("?", "Сергій", "Федорович", "?"),  # iii-serhiy-fedorovych
    ("?", "Олег", "Васильович", 137),  # iii-oleh-vasyl-ovych (already fixed: Гаврилюк)
    ("?", "Василь", "Миколайович", "?"),  # zosh-vasyl-mykolayovych
    ("?", "Сергій", "Євстахович", "?"),  # sfh-serhiy-yevstakhovych
    ("?", "Володимир", "Йосипович", "?"),  # nvk-volodymyr-yosypovych
    ("?", "Василь", "Васильович", "?"),  # sptu-vasyl-vasyl-ovych
    ("?", "Андрій", "Олександрович", 207),  # iii-andriy-oleksandrovych (already fixed: Свита)
    ("?", "Олександр", "Олександрович", "?"),  # rmu-oleksandr-oleksandrovych
    ("?", "Анатолій", "Володимирович", "?"),  # sptu-anatoliy-volodymyrovych
    ("?", "Олександр", "Васильович", "?"),  # iii-oleksandr-vasyl-ovych
    ("?", "Віктор", "Миколайович", "?"),  # ptu-viktor-mykolayovych
    ("?", "Іван", "Васильович", "?"),  # iii-ivan-vasyl-ovych
    ("?", "Володимир", "Вікторович", "?"),  # iii-volodymyr-viktorovych
    ("?", "Олександр", "Віталійович", "?"),  # potribno-oleksandr-vitaliyovych
    ("?", "Денис", "Юрійович", "?"),  # starshyy-denys-yuriyovych
    ("?", "Роман", "Іванович", "?"),  # navchavsya-roman-ivanovych
    ("?", "Микола", "Сергійович", "?"),  # tak-mykola-serhiyovych
    ("?", "Олександр", "Михайлович", "?"),  # same-oleksandr-mykhaylovych
    ("?", "Роман", "Миколайович", "?"),  # iii-roman-mykolayovych
    ("?", "Микола", "Миколайович", "?"),  # zosh-mykola-mykolayovych
    ("?", "Віталій", "Михайлович", "?"),  # iii-vitaliy-mykhaylovych (already fixed: Бурич)
    ("?", "Микола", "Іванович", "?"),  # iii-mykola-ivanovych
    ("?", "Роман", "Вікторович", "?"),  # pryklad-roman-viktorovych
    ("?", "Віктор", "Олександрович", "?"),  # iii-viktor-oleksandrovych
    ("?", "Іван", "Володимирович", "?"),  # sptu-ivan-volodymyrovych
    ("?", "Ігор", "Анатолійович", "?"),  # ptu-ihor-anatoliyovych (duplicate)
    ("?", "Андрій", "Олександрович", 110),  # zosh-andriy-oleksandrovych (already found: Довжаниця)
    ("?", "Владислав", "Сергійович", "?"),  # zosh-vladyslav-serhiyovych
    ("?", "Сергій", "Миколайович", "?"),  # zahynuv-serhiy-mykolayovych
]

# Search for each combination in the text
for surname, given, patronymic, page in problematic:
    # Search for "GivenName Patronymic" pattern
    search_term = f"{given} {patronymic}"
    found = False
    for i, page_text in enumerate(pages):
        if search_term in page_text:
            # Find the surname - look for ALL CAPS surname before the name
            lines = page_text.split('\n')
            for j, line in enumerate(lines):
                if search_term in line:
                    # Look backwards for ALL CAPS surname
                    for k in range(max(0, j-5), j):
                        if lines[k].isupper() and len(lines[k].strip()) > 2:
                            surname = lines[k].strip()
                            break
                    print(f"{given} {patronymic}: SURNAME={surname} (page {i+1})")
                    found = True
                    break
            if found:
                break
    if not found:
        print(f"{given} {patronymic}: NOT FOUND")