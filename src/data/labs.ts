import { extraLabs } from "./labs.generated"

export type LabModuleId =
  | "git"
  | "docker"
  | "orchestration"
  | "saas"
  | "cms"
  | "virt"
  | "linux"
  | "storage"

export interface LabStep {
  text: string
  code?: string
}

export interface Lab {
  id: string
  code: string
  module: LabModuleId
  title: string
  goal: string
  summary: string
  tools: string[]
  estimatedMinutes: number
  tasks: string[]
  steps: LabStep[]
  criteria: string[]
  questions: string[]
  sourceTitle?: string
  sourceFile?: string
}

export interface LabModule {
  id: LabModuleId
  title: string
  short: string
  description: string
}

export const MODULES: LabModule[] = [
  {
    id: "git",
    title: "Git и версионирование",
    short: "Git",
    description:
      "Базовый инструмент курса: настройка, история, ветки, конфликты и работа с GitHub.",
  },
  {
    id: "docker",
    title: "Docker и контейнеры",
    short: "Docker",
    description:
      "Образы, Dockerfile, тома и сети — от hello world до приложения на Node.js.",
  },
  {
    id: "orchestration",
    title: "Оркестрация контейнеров",
    short: "Swarm",
    description:
      "Docker Swarm: реплики, узлы БД и веб-серверов, устойчивость к падению.",
  },
  {
    id: "saas",
    title: "Облачные сервисы и БД",
    short: "SaaS",
    description:
      "Dropbox API, деплой на Heroku и развёртывание MongoDB на Ubuntu.",
  },
  {
    id: "cms",
    title: "CMS в облаке",
    short: "CMS",
    description: "WordPress: установка на локальный сервер, контент и плагины.",
  },
  {
    id: "virt",
    title: "Виртуализация",
    short: "Виртуализация",
    description: "VirtualBox и Hyper-V: создание и запуск виртуальных машин.",
  },
  {
    id: "linux",
    title: "Администрирование Linux",
    short: "Linux",
    description:
      "Команды, права, сеть, целостность и шифрование данных, нагрузочное тестирование.",
  },
  {
    id: "storage",
    title: "Облачные хранилища",
    short: "Хранилища",
    description: "Яндекс.Диск: синхронизация, публикация и совместная работа.",
  },
]

const gitLabs: Lab[] = [
  {
    id: "git-setup",
    code: "Git-01",
    module: "git",
    title: "Первоначальная настройка Git",
    goal: "Настроить Git после установки, инициализировать репозиторий в проектной папке и сделать первый коммит, разобравшись с состояниями файлов.",
    summary: "user.name и e-mail, git init, индекс и первые два коммита.",
    tools: ["Git", "Git Bash"],
    estimatedMinutes: 60,
    tasks: [
      "Создать папку с инициалами студента и инициализировать в ней репозиторий.",
      "Указать имя и e-mail локально, без опции --global.",
      "Создать my_first_file.txt и добавить его в индекс.",
      "Сделать первый коммит.",
      "Дописать строку «test row» и создать my_second_file.txt, проиндексировать изменения.",
      "Сделать второй коммит и показать историю преподавателю.",
    ],
    steps: [
      {
        text: "Перейти в папку лабораторной и создать каталог с инициалами.",
        code: "cd /path/to/lab\nmkdir IPP && cd IPP",
      },
      { text: "Инициализировать репозиторий.", code: "git init" },
      {
        text: "Задать автора коммитов только для этого репозитория.",
        code: 'git config user.name "Ivanov Petr"\ngit config user.email "ipp@example.com"',
      },
      {
        text: "Создать первый файл и проиндексировать его.",
        code: 'echo "hello git" > my_first_file.txt\ngit add my_first_file.txt',
      },
      {
        text: "Зафиксировать первый коммит и проверить состояние.",
        code: 'git commit -m "add my_first_file.txt"\ngit status',
      },
      {
        text: "Изменить первый файл, добавить второй и проиндексировать оба.",
        code: 'echo "test row" >> my_first_file.txt\necho "second file" > my_second_file.txt\ngit add .',
      },
      {
        text: "Сделать второй коммит и посмотреть историю.",
        code: 'git commit -m "add test row and second file"\ngit log --oneline',
      },
    ],
    criteria: [
      "Репозиторий создан в папке с инициалами студента.",
      "Настройки user.name и user.email заданы локально.",
      "В истории ровно два коммита с корректными сообщениями.",
      "Студент объясняет разницу между untracked, modified и staged.",
    ],
    questions: [
      "Чем локальные настройки отличаются от настроек с --global?",
      "Что такое индекс (staging area) и зачем он нужен?",
      "Почему Git не хранит пустые каталоги?",
    ],
    sourceTitle: "Лабораторные работы по Git",
    sourceFile: "materials/git-labs.docx",
  },
  {
    id: "git-ignore-diff",
    code: "Git-02",
    module: "git",
    title: "Игнорирование, сравнение, удаление и перемещение",
    goal: "Научиться исключать лишние файлы из репозитория, сравнивать изменения и управлять файлами средствами Git.",
    summary: ".gitignore, git diff, git rm и git mv на практике.",
    tools: ["Git", "Git Bash"],
    estimatedMinutes: 60,
    tasks: [
      "Создать папку temp и папку log с файлами main.html и some.tmp.",
      "Настроить .gitignore: игнорировать temp и файлы *.tmp из log.",
      "Закоммитить .gitignore.",
      "Внести в my_first_file.txt строки «row to index» и «row no index», проиндексировав только первую.",
      "Посмотреть индексированные и неиндексированные изменения через git diff.",
      "Удалить my_first_file.txt и зафиксировать удаление.",
      "Переименовать my_second_file.txt в my_first_file.txt и зафиксировать переименование.",
    ],
    steps: [
      {
        text: "Создать структуру каталогов и файлов.",
        code: "mkdir -p temp log\ncd log && touch main.html some.tmp && cd ..",
      },
      {
        text: "Добавить правила игнорирования.",
        code: "printf 'temp/\\nlog/*.tmp\\n' > .gitignore",
      },
      {
        text: "Закоммитить .gitignore.",
        code: 'git add .gitignore && git commit -m "add .gitignore"',
      },
      {
        text: "Проверить, какие файлы Git больше не видит.",
        code: "git status --ignored",
      },
      {
        text: "Сравнить индекс и рабочую копию.",
        code: 'echo "row to index" >> my_first_file.txt\ngit add my_first_file.txt\necho "row no index" >> my_first_file.txt\ngit diff\ngit diff --staged',
      },
      {
        text: "Удалить и переименовать файлы с фиксацией в истории.",
        code: 'git rm my_first_file.txt\ngit commit -m "remove my_first_file.txt"\ngit mv my_second_file.txt my_first_file.txt\ngit commit -m "rename second file"',
      },
    ],
    criteria: [
      "Временные файлы и каталоги не попадают в индекс.",
      "Коммит игнорирования и коммит удаления присутствуют в истории.",
      "Студент показывает разницу между git diff и git diff --staged.",
    ],
    questions: [
      "Какие правила применяются к шаблонам в .gitignore?",
      "Как исключить файл только из индекса, но оставить на диске?",
      "Что делает git mv с историей файла?",
    ],
    sourceTitle: "Лабораторные работы по Git",
    sourceFile: "materials/git-labs.docx",
  },
  {
    id: "git-log",
    code: "Git-03",
    module: "git",
    title: "Просмотр истории коммитов",
    goal: "Освоить git log: фильтрацию, форматирование вывода и просмотр изменений по каждому коммиту.",
    summary: "git log -p, -2, --oneline, --author, --grep и --stat.",
    tools: ["Git", "Git Bash"],
    estimatedMinutes: 45,
    tasks: [
      "Вывести историю всеми способами: кратко, с диффом и с ограничением количества.",
      "Найти коммиты конкретного автора за последний месяц.",
      "Найти коммиты, в сообщении которых встречается слово my.",
      "Вывести все коммиты в формате «короткий хеш, автор, комментарий».",
      "Вывести информацию о первом коммите вместе с дельтой.",
    ],
    steps: [
      {
        text: "Посмотреть историю в разных представлениях.",
        code: "git log\ngit log -2\ngit log -p\ngit log --oneline --graph",
      },
      {
        text: "Отфильтровать по автору и периоду.",
        code: 'git log --author="Ivanov" --since="1 month ago"',
      },
      {
        text: "Найти коммиты по слову в сообщении.",
        code: 'git log --grep="my"',
      },
      {
        text: "Задать собственный формат вывода.",
        code: 'git log --pretty=format:"%h | %an | %s"',
      },
      {
        text: "Показать первый коммит с изменениями.",
        code: "git log --reverse -1 -p",
      },
    ],
    criteria: [
      "Показано не менее пяти вариантов выборки истории.",
      "Формат вывода содержит короткий хеш, автора и сообщение.",
      "Студент объясняет назначение параметров -p, -2 и --grep.",
    ],
    questions: [
      "В каком порядке по умолчанию выводятся коммиты?",
      "Чем git log отличается от git show?",
      "Как ограничить вывод историей конкретного файла?",
    ],
    sourceTitle: "Лабораторные работы по Git",
    sourceFile: "materials/git-labs.docx",
  },
  {
    id: "git-amend-tags",
    code: "Git-04",
    module: "git",
    title: "Отмена изменений. Работа с метками",
    goal: "Научиться переписывать последний коммит, удалять файлы из индекса и ставить лёгкие и аннотированные метки.",
    summary: "git commit --amend, git restore, аннотированные и лёгкие теги.",
    tools: ["Git", "Git Bash"],
    estimatedMinutes: 50,
    tasks: [
      "Создать три файла: 1.txt, 2.txt, 3.txt.",
      "Проиндексировать 1.txt и сделать коммит «add 1.txt file».",
      "Проиндексировать 2.txt и 3.txt, затем убрать 2.txt из индекса.",
      "Переписать коммит с комментарием «add 1.txt and 3.txt».",
      "Поставить аннотированную метку v0.01 на текущий коммит.",
      "Создать лёгкую метку на первый коммит репозитория.",
    ],
    steps: [
      {
        text: "Создать файлы и первый коммит.",
        code: 'touch 1.txt 2.txt 3.txt\ngit add 1.txt\ngit commit -m "add 1.txt file"',
      },
      {
        text: "Добавить два файла и убрать один из индекса.",
        code: "git add 2.txt 3.txt\ngit restore --staged 2.txt\ngit status",
      },
      {
        text: "Переписать последний коммит.",
        code: 'git commit --amend -m "add 1.txt and 3.txt"',
      },
      {
        text: "Поставить метки разных типов.",
        code: 'git tag -a v0.01 -m "first release"\ngit tag light-first $(git rev-list --max-parents=0 HEAD)\ngit tag',
      },
    ],
    criteria: [
      "Коммит содержит только 1.txt и 3.txt.",
      "Метка v0.01 аннотированная, с сообщением.",
      "Студент объясняет, чем отличается --amend от нового коммита.",
    ],
    questions: [
      "Почему переписывать опубликованные коммиты опасно?",
      "Чем аннотированная метка отличается от лёгкой?",
      "Как удалить файл из индекса, не удаляя его с диска?",
    ],
    sourceTitle: "Лабораторные работы по Git",
    sourceFile: "materials/git-labs.docx",
  },
  {
    id: "git-branches",
    code: "Git-05",
    module: "git",
    title: "Ветвление. Конфликты",
    goal: "Научиться создавать ветки, сливать их, удалять и разрешать конфликты вручную и через git mergetool.",
    summary: "Ветки, merge, конфликт в одном файле и Meld для второго.",
    tools: ["Git", "Git Bash", "Meld"],
    estimatedMinutes: 75,
    tasks: [
      "Создать ветку my_first_branch, добавить в ней файл и вернуться в master.",
      "Создать ветку new_branch и изменить в ней 1.txt.",
      "Слить my_first_branch и new_branch с master, затем удалить ветки.",
      "Создать branch_1 и branch_2 с разными правками файлов 1.txt и 3.txt.",
      "Слить branch_2 в branch_1 и разрешить конфликт 1.txt вручную.",
      "Разрешить конфликт 3.txt через git mergetool с утилитой Meld.",
    ],
    steps: [
      {
        text: "Создать ветку и коммит в ней.",
        code: 'git branch my_first_branch\ngit checkout my_first_branch\ntouch in_branch.txt\ngit add in_branch.txt\ngit commit -m "add file in branch"',
      },
      {
        text: "Вернуться в master и слить ветки.",
        code: "git checkout master\ngit merge my_first_branch\ngit branch -d my_first_branch",
      },
      {
        text: "Подготовить конфликтующие ветки.",
        code: 'git branch branch_1\ngit branch branch_2\ngit checkout branch_1\nprintf "fix in 1.txt\\n" > 1.txt\nprintf "fix in 3.txt\\n" > 3.txt\ngit commit -am "fix in branch 1"',
      },
      {
        text: "Слить branch_2 в branch_1 и увидеть конфликт.",
        code: 'git checkout branch_2\nprintf "My fix in 1.txt\\n" > 1.txt\nprintf "My fix in 3.txt\\n" > 3.txt\ngit commit -am "my fix in branch 2"\ngit checkout branch_1\ngit merge branch_2',
      },
      {
        text: "Разрешить конфликты: 1.txt вручную, 3.txt — через mergetool.",
        code: "git mergetool --tool=meld 3.txt\ngit add 1.txt 3.txt\ngit commit -m \"resolve merge conflicts\"",
      },
    ],
    criteria: [
      "Обе ветки слиты, конфликты разрешены осознанно.",
      "Итоговые файлы не содержат маркеров <<<<<<<.",
      "Студент показывает граф истории с точками ветвления.",
    ],
    questions: [
      "Что такое fast-forward merge?",
      "Как прервать слияние и вернуться к исходному состоянию?",
      "Чем rebase отличается от merge?",
    ],
    sourceTitle: "Лабораторные работы по Git",
    sourceFile: "materials/git-labs.docx",
  },
  {
    id: "git-stash",
    code: "Git-06",
    module: "git",
    title: "Прятанье изменений (stash)",
    goal: "Научиться откладывать незакоммиченные изменения, возвращать их и переносить в новую ветку.",
    summary: "git stash, stash pop --index и stash branch.",
    tools: ["Git", "Git Bash"],
    estimatedMinutes: 40,
    tasks: [
      "Проверить, какие ветки уже слиты с master, и удалить слитые.",
      "Создать ветку work и перейти в неё.",
      "Изменить 1.txt и спрятать изменения.",
      "Вернуть изменения с опцией --index.",
      "Развернуть спрятанные изменения в новую ветку.",
    ],
    steps: [
      {
        text: "Найти и удалить слитые ветки.",
        code: "git branch --merged master\ngit branch --merged master | grep -v master | xargs git branch -d",
      },
      {
        text: "Спрятать изменения в новой ветке.",
        code: 'git checkout -b work\necho "wip" >> 1.txt\ngit stash push -m "wip 1.txt"\ngit stash list',
      },
      {
        text: "Вернуть изменения вместе с индексом.",
        code: "git stash pop --index",
      },
      {
        text: "Перенести stash в отдельную ветку.",
        code: "git stash push -m \"another wip\"\ngit stash branch feature-from-stash",
      },
    ],
    criteria: [
      "Изменения не потеряны и возвращены с сохранением индекса.",
      "Показан список stash-записей.",
      "Студент объясняет разницу между pop и apply.",
    ],
    questions: [
      "Куда Git сохраняет спрятанные изменения?",
      "Что произойдёт при конфликте во время pop?",
      "Зачем нужна опция --index?",
    ],
    sourceTitle: "Лабораторные работы по Git",
    sourceFile: "materials/git-labs.docx",
  },
  {
    id: "git-remote",
    code: "Git-07",
    module: "git",
    title: "Работа с удалённым репозиторием",
    goal: "Настроить доступ к GitHub по SSH, связать локальный репозиторий с удалённым и синхронизировать изменения.",
    summary: "git remote, push, clone и проверка истории в удалённом репозитории.",
    tools: ["Git", "GitHub", "OpenSSH"],
    estimatedMinutes: 50,
    tasks: [
      "Зарегистрироваться на github.com и настроить SSH-доступ.",
      "Создать пустой репозиторий на GitHub.",
      "Связать локальный репозиторий с удалённым.",
      "Отправить коммиты в удалённый репозиторий и проверить их на сайте.",
    ],
    steps: [
      {
        text: "Сгенерировать SSH-ключ и скопировать публичную часть.",
        code: 'ssh-keygen -t ed25519 -C "ipp@example.com"\ncat ~/.ssh/id_ed25519.pub',
      },
      {
        text: "Добавить ключ в GitHub: Settings → SSH and GPG keys → New SSH key.",
        code: "ssh -T git@github.com",
      },
      {
        text: "Связать локальный репозиторий с удалённым и отправить изменения.",
        code: 'git remote add origin git@github.com:username/cloud-labs.git\ngit branch -M master\ngit push -u origin master',
      },
      {
        text: "Проверить синхронизацию.",
        code: "git remote -v\ngit log --oneline origin/master",
      },
    ],
    criteria: [
      "GitHub принимает подключение по SSH.",
      "Коммиты видны в веб-интерфейсе репозитория.",
      "Ветка master отслеживает origin/master.",
    ],
    questions: [
      "Чем git clone отличается от git remote add?",
      "Что делает флаг -u при push?",
      "Как разрешить конфликт при pull?",
    ],
    sourceTitle: "Лабораторные работы по Git",
    sourceFile: "materials/git-labs.docx",
  },
]

const dockerLabs: Lab[] = [
  {
    id: "docker-hello",
    code: "Docker-01",
    module: "docker",
    title: "Hello World: первый контейнер",
    goal: "Запустить готовый образ, разобраться с фоновым режимом, портами, томами и интерактивной оболочкой.",
    summary: "docker run, ps, inspect, logs, проброс портов и том для Redis.",
    tools: ["Docker", "Redis", "Linux"],
    estimatedMinutes: 45,
    tasks: [
      "Найти и запустить образ Redis в фоновом режиме.",
      "Посмотреть список контейнеров, их параметры и логи.",
      "Запустить Redis с пробросом порта 6379 на хост.",
      "Смонтировать каталог /opt/docker/data/redis внутрь контейнера.",
      "Запустить интерактивную оболочку Ubuntu и выполнить команду ps.",
    ],
    steps: [
      {
        text: "Найти и запустить образ.",
        code: "docker search redis\ndocker run -d redis\ndocker ps",
      },
      {
        text: "Изучить контейнер и его логи.",
        code: "docker inspect <container-id>\ndocker logs <container-id>",
      },
      {
        text: "Пробросить порт и дать контейнеру имя.",
        code: "docker run -d --name redisHostPort -p 6379:6379 redis:latest",
      },
      {
        text: "Подключить каталог хоста как хранилище данных.",
        code: "docker run -d --name redisMapped -v /opt/docker/data/redis:/data redis",
      },
      {
        text: "Поработать внутри контейнера.",
        code: "docker run ubuntu ps\ndocker run -it ubuntu bash",
      },
    ],
    criteria: [
      "Контейнер запускается в фоне и виден в docker ps.",
      "Порт 6379 доступен с хоста.",
      "Данные Redis сохраняются в каталоге хоста после перезапуска.",
    ],
    questions: [
      "Что означает флаг -d?",
      "Чем -p 6379:6379 отличается от -p 127.0.0.1:6379:6379?",
      "Для чего нужен флаг -it?",
    ],
    sourceTitle: "Лабораторный практикум по Docker",
    sourceFile: "materials/docker-labs.docx",
  },
  {
    id: "docker-html",
    code: "Docker-02",
    module: "docker",
    title: "HTML-страница в контейнере",
    goal: "Собрать первый образ из Dockerfile на базе nginx:alpine и отдать статическую страницу через контейнер.",
    summary: "Dockerfile из двух строк, build -t и запуск на 80 порту.",
    tools: ["Docker", "nginx", "curl"],
    estimatedMinutes: 40,
    tasks: [
      "Создать index.html и Dockerfile на базе nginx:alpine.",
      "Собрать образ с именем webserver-image:v1.",
      "Запустить контейнер с пробросом 80 порта.",
      "Проверить ответ сервера через curl.",
    ],
    steps: [
      {
        text: "Создать Dockerfile рядом с index.html.",
        code: "FROM nginx:alpine\nCOPY . /usr/share/nginx/html",
      },
      {
        text: "Собрать образ и посмотреть список образов.",
        code: "docker build -t webserver-image:v1 .\ndocker images",
      },
      {
        text: "Запустить контейнер и проверить ответ.",
        code: "docker run -d -p 80:80 webserver-image:v1\ncurl http://localhost",
      },
    ],
    criteria: [
      "Образ собирается без ошибок.",
      "Страница открывается по адресу хоста.",
      "Студент объясняет назначение строк FROM и COPY.",
    ],
    questions: [
      "Почему базовый образ лучше фиксировать тегом, а не latest?",
      "Что произойдёт, если порт 80 уже занят?",
      "Чем COPY отличается от ADD?",
    ],
    sourceTitle: "Лабораторный практикум по Docker",
    sourceFile: "materials/docker-labs.docx",
  },
  {
    id: "docker-build",
    code: "Docker-03",
    module: "docker",
    title: "Сборка собственных образов",
    goal: "Разобрать полный Dockerfile: базовый образ, COPY, EXPOSE, CMD и пересборка образа.",
    summary: "nginx:1.11-alpine, EXPOSE 80 и CMD с выключенным демоном.",
    tools: ["Docker", "nginx"],
    estimatedMinutes: 50,
    tasks: [
      "Создать Dockerfile на базе nginx:1.11-alpine.",
      "Скопировать index.html в /usr/share/nginx/html/index.html.",
      "Открыть порт 80 и задать CMD с выключенным демоном nginx.",
      "Собрать образ my-nginx-image и запустить его.",
      "Проверить ответ через curl -i.",
    ],
    steps: [
      {
        text: "Собрать Dockerfile целиком.",
        code: 'FROM nginx:1.11-alpine\nCOPY index.html /usr/share/nginx/html/index.html\nEXPOSE 80\nCMD ["nginx", "-g", "daemon off;"]',
      },
      {
        text: "Собрать образ и запустить контейнер.",
        code: "docker build -t my-nginx-image:latest .\ndocker run -d -p 80:80 my-nginx-image:latest",
      },
      {
        text: "Проверить заголовки ответа.",
        code: "curl -i http://localhost",
      },
    ],
    criteria: [
      "Образ собран из собственного Dockerfile.",
      "Контейнер отвечает на 80 порту.",
      "Студент объясняет разницу между EXPOSE и -p.",
    ],
    questions: [
      "Зачем нужен CMD, если есть базовый образ?",
      "Что произойдёт при ошибке в одной из инструкций сборки?",
      "Как уменьшить размер итогового образа?",
    ],
    sourceTitle: "Лабораторный практикум по Docker",
    sourceFile: "materials/docker-labs.docx",
  },
  {
    id: "docker-node",
    code: "Docker-04",
    module: "docker",
    title: "Приложение Node.js в контейнере",
    goal: "Развернуть Express-приложение в контейнере, используя кэш слоёв npm install и переменные окружения.",
    summary: "node:10-alpine, WORKDIR, COPY package.json и запуск на 3000 порту.",
    tools: ["Docker", "Node.js", "npm"],
    estimatedMinutes: 60,
    tasks: [
      "Создать Dockerfile на базе node:10-alpine с рабочим каталогом /src/app.",
      "Скопировать package.json и выполнить npm install.",
      "Скопировать исходный код, открыть порт 3000 и задать CMD [«npm», «start»].",
      "Собрать и запустить контейнер, проверить ответ curl.",
      "Запустить второй контейнер с переменной NODE_ENV=production.",
    ],
    steps: [
      {
        text: "Собрать Dockerfile.",
        code: 'FROM node:10-alpine\nRUN mkdir -p /src/app\nWORKDIR /src/app\nCOPY package.json /src/app/package.json\nRUN npm install\nCOPY . /src/app\nEXPOSE 3000\nCMD ["npm", "start"]',
      },
      {
        text: "Собрать и запустить приложение.",
        code: "docker build -t my-nodejs-app .\ndocker run -d --name my-running-app -p 3000:3000 my-nodejs-app\ncurl http://localhost:3000",
      },
      {
        text: "Запустить production-вариант с переменной окружения.",
        code: "docker run -d --name my-production-running-app -e NODE_ENV=production -p 3001:3000 my-nodejs-app",
      },
    ],
    criteria: [
      "Приложение отвечает на 3000 порту.",
      "При изменении только исходного кода слой npm install берётся из кэша.",
      "Переменная NODE_ENV видна внутри контейнера.",
    ],
    questions: [
      "Почему package.json копируется отдельно от остального кода?",
      "Как передать несколько переменных окружения?",
      "Что такое WORKDIR?",
    ],
    sourceTitle: "Лабораторный практикум по Docker",
    sourceFile: "materials/docker-labs.docx",
  },
  {
    id: "docker-onbuild",
    code: "Docker-05",
    module: "docker",
    title: "Оптимизация через ONBUILD",
    goal: "Научиться откладывать выполнение инструкций до момента, когда образ используется как базовый.",
    summary: "ONBUILD-триггеры и переиспользуемая сборка Node.js.",
    tools: ["Docker", "Node.js"],
    estimatedMinutes: 45,
    tasks: [
      "Создать образ с инструкциями ONBUILD COPY и ONBUILD RUN npm install.",
      "Использовать этот образ как базовый в дочернем Dockerfile.",
      "Убедиться, что дочерняя сборка выполняется быстро за счёт готовых слоёв.",
      "Проверить работу приложения через curl.",
    ],
    steps: [
      {
        text: "Описать базовый образ с ONBUILD.",
        code: 'FROM node:7\nRUN mkdir -p /usr/src/app\nWORKDIR /usr/src/app\nONBUILD COPY package.json /usr/src/app/\nONBUILD RUN npm install\nONBUILD COPY . /usr/src/app\nCMD ["npm", "start"]',
      },
      {
        text: "Собрать дочерний образ на его основе.",
        code: "FROM my-nodejs-app:onbuild\nEXPOSE 3000\ndocker build -t my-nodejs-app .",
      },
      {
        text: "Запустить и проверить.",
        code: "docker run -d --name my-running-app -p 3000:3000 my-nodejs-app\ncurl http://localhost:3000",
      },
    ],
    criteria: [
      "ONBUILD-инструкции срабатывают только при наследовании.",
      "Время дочерней сборки заметно меньше первичной.",
    ],
    questions: [
      "Когда именно выполняются ONBUILD-инструкции?",
      "Почему ONBUILD усложняет отладку сборки?",
    ],
    sourceTitle: "Лабораторный практикум по Docker",
    sourceFile: "materials/docker-labs.docx",
  },
  {
    id: "docker-ignore",
    code: "Docker-06",
    module: "docker",
    title: "Игнорирование файлов при сборке",
    goal: "Защитить конфиденциальные файлы от попадания в образ и ускорить сборку с помощью .dockerignore.",
    summary: "passwords.txt, .git и node_modules не должны попадать в контекст.",
    tools: ["Docker"],
    estimatedMinutes: 40,
    tasks: [
      "Собрать образ с файлом passwords.txt и убедиться, что он попал в контейнер.",
      "Добавить passwords.txt в .dockerignore и пересобрать образ.",
      "Создать большой файл, замерить время сборки, затем исключить его.",
      "Исключить .git и node_modules из контекста сборки.",
    ],
    steps: [
      {
        text: "Показать проблему: файл пароля внутри образа.",
        code: 'echo "secret" > passwords.txt\ndocker build -t password .\ndocker run password ls /app',
      },
      {
        text: "Исключить файл и пересобрать.",
        code: "echo passwords.txt >> .dockerignore\ndocker build -t nopassword .\ndocker run nopassword ls /app",
      },
      {
        text: "Исключить крупные и служебные каталоги.",
        code: "printf '.git\\nnode_modules\\nbig-temp-file.img\\n' >> .dockerignore\ndocker build -t no-large-file-context .",
      },
    ],
    criteria: [
      "Секретный файл отсутствует в образе.",
      "Время сборки с .dockerignore меньше.",
      "Студент объясняет, как .dockerignore связан с контекстом сборки.",
    ],
    questions: [
      "Что входит в контекст сборки?",
      "Как безопасно передавать секреты в контейнер?",
      "Почему node_modules не нужно копировать в образ?",
    ],
    sourceTitle: "Лабораторный практикум по Docker",
    sourceFile: "materials/docker-labs.docx",
  },
  {
    id: "docker-data",
    code: "Docker-07",
    module: "docker",
    title: "Контейнеры данных",
    goal: "Научиться хранить и переносить данные между контейнерами через выделенный data-контейнер.",
    summary: "docker create -v, docker cp, --volumes-from и export/import.",
    tools: ["Docker", "busybox", "Ubuntu"],
    estimatedMinutes: 45,
    tasks: [
      "Создать контейнер данных на базе busybox с томом /config.",
      "Скопировать в него файл config.conf.",
      "Подключить том к другому контейнеру через --volumes-from.",
      "Экспортировать и импортировать контейнер данных через tar-архив.",
    ],
    steps: [
      {
        text: "Создать контейнер данных и наполнить его.",
        code: "docker create -v /config --name dataContainer busybox\nprintf 'key=value\\n' > config.conf\ndocker cp config.conf dataContainer:/config/",
      },
      {
        text: "Использовать данные в другом контейнере.",
        code: "docker run --volumes-from dataContainer ubuntu ls /config",
      },
      {
        text: "Перенести контейнер данных на другую машину.",
        code: "docker export dataContainer > dataContainer.tar\ndocker import dataContainer.tar",
      },
    ],
    criteria: [
      "Файл config.conf виден из второго контейнера.",
      "Экспорт и импорт контейнера выполнены без ошибок.",
    ],
    questions: [
      "Почему data-контейнер не виден в docker ps?",
      "Чем docker export отличается от docker save?",
      "Когда удобнее использовать именованные тома?",
    ],
    sourceTitle: "Лабораторный практикум по Docker",
    sourceFile: "materials/docker-labs.docx",
  },
  {
    id: "docker-links",
    code: "Docker-08",
    module: "docker",
    title: "Связывание контейнеров через Links",
    goal: "Организовать сетевое взаимодействие приложения и хранилища через --link и разобраться с переменными окружения.",
    summary: "redis-server, alias, /etc/hosts и проверка ping.",
    tools: ["Docker", "Redis", "Alpine"],
    estimatedMinutes: 45,
    tasks: [
      "Запустить контейнер redis-server.",
      "Создать link из Alpine-контейнера с псевдонимом redis.",
      "Вывести переменные окружения и файл /etc/hosts связанного контейнера.",
      "Проверить связь командой ping и подключиться redis-cli.",
    ],
    steps: [
      {
        text: "Запустить Redis и создать link.",
        code: "docker run -d --name redis-server redis\ndocker run --link redis-server:redis alpine env\ndocker run --link redis-server:redis alpine cat /etc/hosts",
      },
      {
        text: "Проверить сетевую доступность.",
        code: "docker run --link redis-server:redis alpine ping -c 1 redis",
      },
      {
        text: "Подключиться к Redis по псевдониму.",
        code: "docker run -it --link redis-server:redis redis redis-cli -h redis",
      },
    ],
    criteria: [
      "Контейнеры видят друг друга по псевдониму.",
      "Переменные окружения link объяснены.",
    ],
    questions: [
      "Какие переменные окружения создаёт link?",
      "Почему link считается устаревшим подходом?",
    ],
    sourceTitle: "Лабораторный практикум по Docker",
    sourceFile: "materials/docker-labs.docx",
  },
  {
    id: "docker-networks",
    code: "Docker-09",
    module: "docker",
    title: "Сети Docker и встроенный DNS",
    goal: "Создать пользовательскую сеть, подключить к ней контейнеры и настроить обнаружение по именам.",
    summary: "docker network create/connect, alias и встроенный DNS 127.0.0.11.",
    tools: ["Docker", "Redis", "Alpine"],
    estimatedMinutes: 50,
    tasks: [
      "Создать сеть backend-network и запустить в ней Redis.",
      "Проверить, что встроенный DNS резолвит имя redis.",
      "Создать frontend-network и подключить к ней существующий контейнер.",
      "Добавить псевдоним db и отключить контейнер от сети.",
    ],
    steps: [
      {
        text: "Создать сеть и запустить контейнер.",
        code: "docker network create backend-network\ndocker run -d --name=redis --net=backend-network redis",
      },
      {
        text: "Убедиться, что работает DNS, а не /etc/hosts.",
        code: "docker run --net=backend-network alpine cat /etc/resolv.conf\ndocker run --net=backend-network alpine ping -c 1 redis",
      },
      {
        text: "Подключить контейнер к второй сети и задать alias.",
        code: "docker network create frontend-network\ndocker network connect --alias db frontend-network redis\ndocker network inspect frontend-network",
      },
      {
        text: "Отключить контейнер и посмотреть список сетей.",
        code: "docker network disconnect frontend-network redis\ndocker network ls",
      },
    ],
    criteria: [
      "Имя redis резолвится внутри пользовательской сети.",
      "Alias db работает как дополнительное имя.",
      "Студент объясняет разницу между link и network.",
    ],
    questions: [
      "Почему встроенный DNS доступен по адресу 127.0.0.11?",
      "Как контейнер может быть в двух сетях одновременно?",
      "Что происходит с DNS при отключении от сети?",
    ],
    sourceTitle: "Лабораторный практикум по Docker",
    sourceFile: "materials/docker-labs.docx",
  },
  {
    id: "docker-volumes",
    code: "Docker-10",
    module: "docker",
    title: "Хранение данных в томах",
    goal: "Научиться сохранять данные Redis на хосте, использовать --volumes-from и монтировать тома только для чтения.",
    summary: "Bind mount, shared volumes и режим ro.",
    tools: ["Docker", "Redis", "Ubuntu"],
    estimatedMinutes: 50,
    tasks: [
      "Запустить Redis с томом /docker/redis-data:/data и включённым appendonly.",
      "Записать данные и убедиться, что AOF-файл появился на хосте.",
      "Подключить том к контейнеру Ubuntu через --volumes-from.",
      "Смонтировать том в режиме только для чтения и проверить ошибку записи.",
    ],
    steps: [
      {
        text: "Запустить Redis с томом.",
        code: "docker run -v /docker/redis-data:/data --name r1 -d redis redis-server --appendonly yes",
      },
      {
        text: "Записать данные и проверить каталог хоста.",
        code: "cat data | docker exec -i r1 redis-cli --pipe\nls /docker/redis-data",
      },
      {
        text: "Поделиться томом с другим контейнером.",
        code: "docker run --volumes-from r1 -it ubuntu ls /data",
      },
      {
        text: "Смонтировать только для чтения.",
        code: "docker run -v /docker/redis-data:/data:ro -it ubuntu sh -c 'echo test > /data/x'",
      },
    ],
    criteria: [
      "Данные Redis сохраняются после удаления контейнера.",
      "Tom доступен второму контейнеру.",
      "Попытка записи в ro-том завершается ошибкой Read-only file system.",
    ],
    questions: [
      "Чем named volume отличается от bind mount?",
      "Когда нужен режим ro?",
      "Как очистить неиспользуемые тома?",
    ],
    sourceTitle: "Лабораторный практикум по Docker",
    sourceFile: "materials/docker-labs.docx",
  },
]

const orchestrationLabs: Lab[] = [
  {
    id: "swarm-farm",
    code: "Swarm-01",
    module: "orchestration",
    title: "Swarm-ферма: python + redis",
    goal: "Построить устойчивое приложение на Docker Swarm: один узел с БД и несколько веб-узлов с репликами Python-приложения.",
    summary: "Метки узлов, реплики веб-сервера и отказоустойчивость фермы.",
    tools: ["Docker Swarm", "Python", "Redis", "DockerHub"],
    estimatedMinutes: 120,
    tasks: [
      "Собрать образ Python-приложения, обращающегося к Redis, и опубликовать его на DockerHub.",
      "Инициализировать swarm-ферму и назначить один узел «узлом БД» через метку.",
      "Разместить контейнер Redis только на узле БД.",
      "Запустить минимум три реплики веб-сервера на остальных узлах.",
      "Продемонстрировать ответ приложения на 80 порту и устойчивость к падению одной реплики.",
    ],
    steps: [
      {
        text: "Собрать и опубликовать образ приложения.",
        code: "docker build -t username/py-redis:1.0 .\ndocker push username/py-redis:1.0",
      },
      {
        text: "Пометить узел БД и создать стек.",
        code: "docker node update --label-add role=db node1\ndocker node ls",
      },
      {
        text: "Описать сервисы: redis на узле БД, приложение с тремя репликами.",
        code: 'docker service create --name redis --constraint "node.labels.role==db" redis\ndocker service create --name web --replicas 3 --publish 80:80 username/py-redis:1.0',
      },
      {
        text: "Проверить распределение реплик и устойчивость.",
        code: "docker service ps web\ndocker ps -q --filter name=web | xargs -r docker kill",
      },
    ],
    criteria: [
      "БД запущена только на помеченном узле.",
      "В ферме не менее трёх реплик веб-сервера.",
      "После остановки одной реплики сервис продолжает отвечать на 80 порту.",
    ],
    questions: [
      "Как Swarm перезапускает упавшую реплику?",
      "Зачем нужны метки узлов?",
      "Чем docker service отличается от docker run?",
    ],
    sourceTitle: "Лабораторная работа №3. Основы контейнерной виртуализации",
    sourceFile: "materials/swarm.docx",
  },
]

export const labs: Lab[] = [
  ...gitLabs,
  ...dockerLabs,
  ...orchestrationLabs,
  ...extraLabs,
]

export function labById(id: string): Lab | undefined {
  return labs.find((lab) => lab.id === id)
}

export function moduleLabs(moduleId: LabModuleId): Lab[] {
  return labs.filter((lab) => lab.module === moduleId)
}

export function moduleTitle(moduleId: LabModuleId): string {
  return MODULES.find((module) => module.id === moduleId)?.title ?? moduleId
}
