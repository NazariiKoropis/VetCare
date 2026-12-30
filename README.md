# VetCare

Вебзастосунок для управління ветеринарною клінікою: каталог послуг і лікарів, онлайн-запис за 15-хвилинними слотами, картки тварин, електронні медичні протоколи з приватними вкладеннями та панель адміністрування.

## Демонстрація

[Відеоогляд застосунку на YouTube](https://youtu.be/Brv_bRasMps)

## Основні можливості

- **Публічна частина:** каталог послуг із фільтрацією за категоріями та ціною, список ветеринарів за спеціалізаціями й рейтингом, профілі лікарів із графіком змін та відгуками.
- **Кабінет клієнта (`CLIENT`):** керування профілями тварин (фото, вид, порода, вага, мікрочіп), покроковий запис на прийом із підбором вільних слотів, скасування записів, перегляд медкарт і завантаження результатів обстежень, відгуки про лікарів після завершених візитів.
- **Кабінет ветеринара (`VET`):** перегляд власного розкладу та записів, зміна статусів візитів, створення й редагування медичних протоколів (анамнез, діагноз, план лікування, призначення, до 5 файлів-вкладень), історія пацієнтів.
- **Панель адміністратора (`ADMIN`):** статистика клініки, керування користувачами та ролями, довідники послуг, категорій, тегів і видів тварин, профілі лікарів, одиночне й пакетне формування робочих змін, диспетчеризація записів і модерація відгуків.

## Стек

- **Backend (`server/`):** Node.js 22 (ESM), Express 4, Prisma 6, PostgreSQL 16, Zod 4, Argon2, JWT (access + `httpOnly` refresh cookie), Multer, Helmet, `express-rate-limit`.
- **Frontend (`client/`):** React 19, Vite 8, Tailwind CSS 4, React Router 7, TanStack Query 5, Zustand 5, React Hook Form + Zod, Axios.
- **Інфраструктура:** Docker Compose (`postgres:16-alpine`, Node.js API, Nginx reverse proxy для SPA, `/api/` і `/uploads/`).

## Структура проєкту

```text
VetCare/
├── client/                 # React SPA + Nginx конфігурація
│   ├── src/
│   │   ├── api/            # HTTP-клієнт та модулі запитів
│   │   ├── components/     # UI-примітиви, лейаути та доменні компоненти
│   │   ├── hooks/          # React Query хуки
│   │   ├── pages/          # Сторінки за зонами (public, auth, client, vet, admin)
│   │   ├── schemas/        # Zod-схеми форм
│   │   └── store/          # Zustand стори (auth, booking)
│   ├── Dockerfile
│   └── nginx.conf
├── server/                 # Express REST API (routes -> controllers -> services)
│   ├── prisma/
│   │   ├── migrations/     # SQL-міграції Prisma
│   │   ├── schema.prisma   # Схема БД (14 таблиць)
│   │   ├── seed.js         # Ідемпотентний скрипт наповнення БД
│   │   ├── seed-data.js    # Демо-дані
│   │   └── seed-assets.js  # Перевірка та очищення файлів в uploads/
│   ├── src/
│   │   ├── configs/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   └── validations/
│   ├── uploads/            # Завантажені файли (vets/, pets/, records/)
│   └── Dockerfile
├── docker/
│   └── init-dump.sql       # SQL-дамп для автоініціалізації БД у Docker
└── docker-compose.yml
```

## Запуск через Docker

1. Створіть файли змінних середовища з прикладів:

```bash
cp .env.example .env
cp server/.env.example server/.env
```

2. Заповніть `.env` у корені (наприклад, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`) та `server/.env` (`DATABASE_URL`, `SECRET_KEY_JWT_ACCESS`, `SECRET_KEY_JWT_REFRESH`, `CLIENT_URL`, `CLINIC_TIMEZONE`).

3. Запустіть контейнери:

```bash
docker compose up -d --build
```

На порожньому volume `pgdata` PostgreSQL автоматично імпортує `docker/init-dump.sql`, після чого сервер застосує перевірку міграцій (`prisma migrate deploy`) і стартує.

- Фронтенд (Nginx): `http://localhost:8080`
- Backend API: `http://localhost:4000` (healthcheck: `/api/health`)
- PostgreSQL: `localhost:5433`

Для повного перестворення БД із дампу:

```bash
docker compose down -v && docker compose up -d --build
```

## Локальна розробка (без Docker для Node/Vite)

Потрібні Node.js 22+ і запущений PostgreSQL (можна підняти лише контейнер БД: `docker compose up -d postgres`).

```bash
npm install
npm install --prefix server
npm install --prefix client
```

Застосування міграцій та наповнення тестовими даними:

```bash
npm --prefix server run prisma:generate
npm --prefix server run prisma:migrate
npm --prefix server run prisma:seed
```

Щоб очистити БД і пересідати демо-дані з нуля:

```bash
npm --prefix server run prisma:seed:reset
```

Запуск сервера й клієнта одночасно:

```bash
npm run dev
```

Доступні скрипти:
- `npm run dev` — паралельний запуск `server` (nodemon) і `client` (Vite)
- `npm --prefix client run lint` / `npm --prefix client run build` — перевірка ESLint і збірка фронтенду
- `npm --prefix server run studio` — Prisma Studio

## Демо-акаунти (після імпорту дампу або `prisma:seed`)

Пароль для всіх демо-акаунтів за замовчуванням: `VetCare2026!` (можна змінити через `SEED_DEMO_PASSWORD`).

- **Адміністратор:** `admin@vetcare.ua`, `dispatcher@vetcare.ua`
- **Ветеринар:** `olena.kovalenko@vetcare.ua`, `andrii.shevchenko@vetcare.ua`, `iryna.bondarenko@vetcare.ua`
- **Клієнт:** `client@vetcare.ua`, `vasyl.chumak@example.ua`

## Завантаження файлів

Файли зберігаються в `server/uploads/` (у Docker змонтовано до `/app/uploads`):
- `uploads/vets/` та `uploads/pets/` — публічні зображення (`.jpg`, `.png`, `.webp`, до 5 МБ), віддаються статично.
- `uploads/records/` — приватні вкладення медкарт (`.jpg`, `.png`, `.webp`, `.pdf`, до 10 МБ, до 5 файлів на протокол), доступні лише авторизованим користувачам із правами доступу через `GET /api/medical-records/attachments/:filename`.
