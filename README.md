# ServerWatch · облачные лабораторные

Учебный веб-дашборд по курсу «Облачные технологии»: панель мониторинга сервера
плюс витрина артефактов выполненных лабораторных и практических работ.

Стек: React 19, TypeScript, Vite 8, Tailwind CSS 4, Recharts, lucide-react.
Сборка — статический сайт (`dist/`), который можно отдать любым веб-сервером
или nginx-контейнером.

## Быстрый старт

```powershell
npm install       # один раз
npm run dev       # разработка: http://127.0.0.1:5173
npm run build     # production-сборка в dist/
npm run preview   # локальная проверка собранного сайта
npm run typecheck # проверка типов
```

## Что внутри

| Раздел | Что показывает |
| --- | --- |
| `#/monitor/live` | Live-метрики сервера: CPU, RAM, диск, сеть, uptime |
| `#/monitor/day` | Сводка за день и графики по часам |
| `#/monitor/calendar` | Календарь за месяц и матрица нагрузки |
| `#/labs` | Каталог работ: статус, число артефактов, поиск и фильтры |
| `#/labs/<id>` | Артефакты работы: реальный вывод команд, файлы, ссылки, методичка |

Артефакты лежат в `public/artifacts/<код-лабы>/`, статусы и описания —
в `src/data/artifacts.ts`. Серверная часть и база данных не нужны.

## Структура

```
src/
  App.tsx                 маршрутизация разделов
  data/labs.ts            список и метаданные всех работ
  data/artifacts.ts       статусы и артефакты выполненных работ
  hooks/useHashRoute.ts   хеш-навигация без react-router
  components/
    Topbar.tsx            шапка и счётчик выполненных работ
    MonitorView.tsx       обёртка над Live / День / Календарь
    LabsView.tsx          каталог работ, поиск, фильтры по модулям
    LabDetail.tsx         страница работы с артефактами
    ArtifactList.tsx      раскрывающиеся выводы команд и файлы
    ui.tsx                ProgressBar, CodeBlock, иконки модулей
public/materials/         методички (PDF/DOCX)
public/artifacts/         артефакты выполненных работ (вывод команд, файлы)
deploy/                   nginx.conf и скрипт деплоя
```

## Как выложить на сервер

Подробная пошаговая инструкция для новичка — в [DEPLOY.md](DEPLOY.md).
Коротко:

- **Render (PaaS):** создать Blueprint из `render.yaml` — статика соберётся из
  GitHub и получит публичный адрес.
- **Docker:** `docker compose up -d --build` на сервере.
- **Без Docker:** собрать локально, залить `dist/` в `/var/www/serverwatch`,
  отдать каталог через nginx.
- **Скрипт:** `.\deploy\deploy.ps1 -ServerHost <IP> -User <логин>`.

## Лабораторные работы

35 работ в 8 модулях:

- Git — 7 работ: настройка, .gitignore и diff, история, amend и метки,
  ветки и конфликты, stash, GitHub.
- Docker — 10 работ: первый контейнер, Dockerfile, образы, Node.js, ONBUILD,
  .dockerignore, data-контейнеры, links, сети, тома.
- Docker Swarm — 1 работа: ферма python + redis с репликами.
- Облачные сервисы и БД — Dropbox API, Heroku, MongoDB.
- CMS — WordPress: установка и наполнение сайта.
- Виртуализация — VirtualBox и Hyper-V.
- Linux — 9 практик: команды, файловые системы, права, сеть, сканирование,
  целостность, шифрование, нагрузочное тестирование, восстановление данных.
- Облачные хранилища — Яндекс.Диск.
