import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dir = path.join(__dirname, 'src/content/defenders');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.md'));

const suspicious = [];

files.forEach(file => {
  const content = fs.readFileSync(path.join(dir, file), 'utf-8');
  const parsed = matter(content);
  const data = parsed.data;
  const body = parsed.content.trim().substring(0, 200);

  const surname = data.surname || '';

  // Check for suspicious patterns
  const isSuspicious =
    /^(Народився|Загинув|Батьки|Потрібно|Так|Навчався|Приклад|Саме|Старший|Ііі|Пту|Спту|Зош|Аес|Фоп|Досааф|Нвк|Рму|Сфг|Длг|Artkleber)$/i.test(surname) ||
    /^[IVX]+$/i.test(surname) ||  // Roman numerals
    (surname.length <= 3 && surname === surname.toUpperCase() && surname !== surname.toLowerCase()); // Short uppercase

  if (isSuspicious) {
    suspicious.push({
      file,
      surname,
      givenName: data.givenName,
      patronymic: data.patronymic,
      bookPageStart: data.bookPageStart,
      bookPageEnd: data.bookPageEnd,
      bodyPreview: body
    });
  }
});

console.log(JSON.stringify(suspicious, null, 2));