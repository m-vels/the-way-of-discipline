# Technical Map — Путь Дисциплины (the-way-of-dicsipline_v0.0.6)

## 1. Стек и развёртывание
- **Формат:** Single-File Vanilla HTML/CSS/JS (`index.html`) + PWA-манифест (`manifest.json`). Без сборщиков, фреймворков и внешнего бэкенда.
- **Хостинг:** GitHub Pages (статическая раздача из корня ветки `main`).
- **Целевая платформа:** iOS Safari PWA (запуск с экрана «Домой» в режиме `standalone`), обновление в обход кэша через `forceAppUpdate()`.

## 2. Хранение данных
- **Основное хранилище:** `localStorage['pult_v3']` (JSON-строка состояния `S`). Ключи миграции: `['pult_v2', 'pult_v1', 'pult', 'put_discipliny_v2']`.
- **Резервное зеркало:** `IndexedDB` (`put_discipliny_db`, objectStore `state`, key `current`). Записывается при каждом `persist()`, читается при старте только если `localStorage` пуст.
- **Формат экспорта:** `DPV4:` + JSON со словарём токенов `d` для сжатия ключей в `days`. Поддерживает импорт `DPV4:`, `DPV2:`, `RPG1:` и сырого JSON `v1`/`v3`.

## 3. Схема состояния `S` (`version: 4`)
- `sk`: массив направлений (`id`, `n`, `t`: `'b'|'e'|'c'`, `a`, `l`, `x`, `on`).
- `days`: словарь `{ 'YYYY-MM-DD': { r, c, n, rest, nb, pk, m, fj, cl, ed } }` (где `m` — дневные метрики направления, `fj` — Фаджр вовремя, `cl` — время закрытия базы, `ed` — маркер правки задним числом).
- `buys`: история покупок и списаний (`i`, `k`, `t`, `c`, `d`, `u`, `category`, `real`, `mins`, `kind`).
- `wishes`: пользовательские цели в магазине (от `200` монет).
- `goal`: закреплённая цель-копилка `{ title, cost, pinnedAt }` или `null`.
- `screen`: `{ weeks, allowance, baseline, startMon }` (в неделях учитывается `studyVideo` — учебный YouTube вычитается из развлекательного).
- `ex`, `att`: расширенный журнал аттестаций по шкале 0–7 (`grade`, `grade2`, `examiner2`, `isRetake`, `parentId`, `weakSpots`, `closedSpots`).
- `logs`: ручной журнал достижений по направлениям (`skId`, `type`, `date`, `count`, `note`).
- `preds`, `geoSummaries`: журнал геополитических прогнозов (`open`/`true`/`false`) и недельные сводки мира.
- `ach`, `anti`: прогресс достижений и анти-достижений (базовый каркас Этапа 1; полный каталог на 55 линеек, 12 тайных, 12 испытаний месяца и 9 пар анти-ачивок запланирован на Этапы 3–4).
- `settings`: `{ coinsForReligion, realCap, strict, allowanceTarget, fajrTrack, quranMem, antiEmbellish }`.
- `bk`, `up`: метки времени последнего бэкапа и обновления.

## 4. Ключевые функции и инварианты
- `mk()`, `conv()`, `norm()`: создание и нормализация состояния (строго идемпотентны).
- `st(d)`, `G()`, `WK()`: расчёт дневного/общего/недельного XP, монет, серий (`run`) и рангов (`RK`).
- `calcMetrics()`, `openDirDetail()`, `saveDirMetric()`, `addManualLog()`: агрегация количественных метрик `d.m` и ведение журнала достижений `S.logs`.
- `attEffectiveGrade()`, `saveAtt()`, `calcPredStats()`, `addPrediction()`, `saveGeoSummary()`: аттестации 0–7, прогнозы и недельные сводки.
- `WI(k)`, `alwAt(targetMon)`, `fee()`, `rawFee()`, `sr()`, `rf()`, `isRefundLocked()`, `openSundayReview()`: расчёт лимитов и штрафа за экранное время, защита от обхода через инвентарь и воскресный обзор.
- `dl()`, `copyBkCode()`, `shareBkFile()`, `openRestoreModal()`, `checkRestoreCode()`, `ul()`, `packBackup()`, `unpackBackup()`, `forceAppUpdate()`: модальный экспорт/импорт бэкапов (копирование строки `DPV4:` и выбор файла) и сброс кэша.
- `stt()`: встроенный набор из 24 юнит-тестов (№ 1–18, 21–26; запускается с флагом `TS = 1`, не затирает `localStorage`/`IndexedDB`).

## 5. Правила работы с кодом для ИИ-инженера
1. При точечных правках выдавать минимальные патчи с точными якорями замены (либо полный монолитный `index.html` от `<!DOCTYPE html>` до `</html>`, если пользователь явно запросил целый файл).
2. Не менять структуру ключей схемы `version: 4` без обратной совместимости в `norm()` и `unpackBackup()`.
3. На каждое изменение логики добавлять или обновлять тест в `stt()`, не ломая существующие 23 теста.
