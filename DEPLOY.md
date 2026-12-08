# Как выложить ServerWatch на сервер

Инструкция рассчитана на человека, который раньше не подключался к серверу.
Все команды можно копировать целиком. Строки, которые нужно заменить, отмечены
`<угловыми скобками>`.

---

## 1. Что спросить у преподавателя

Без этих данных подключиться не получится. Минимальный набор:

| Что нужно | Пример | Зачем |
| --- | --- | --- |
| IP-адрес или домен | `203.0.113.10`, `vm123.course.ru` | Куда подключаться |
| Порт SSH | `22` (иногда `2222`) | По какому порту пускает сервер |
| Логин | `root`, `student`, `ubuntu` | Под кем входить |
| Пароль или SSH-ключ | пароль / файл `.pem`, `.ppk` | Чем подтверждать вход |
| Есть ли `sudo` | да / нет | Сможете ли ставить nginx |
| Можно ли ставить Docker | да / нет | Какой вариант деплоя выбрать |
| Открыт ли порт 80 наружу | да / нет | Будет ли сайт виден в браузере |

Готовый текст сообщения:

> Здравствуйте! Для сдачи работы нужно развернуть сайт на выданном сервере.
> Подскажите, пожалуйста: IP и порт SSH, логин, пароль или ключ, ОС сервера,
> есть ли права sudo и можно ли использовать Docker? Нужно ли открывать порт 80
> и есть ли домен, который надо привязать?

---

## 2. Первое подключение к серверу

### Windows 10/11 — встроенный SSH

1. Нажмите `Win`, введите `PowerShell`, откройте его.
2. Выполните:

```powershell
ssh <логин>@<IP-сервера>
```

Например: `ssh root@203.0.113.10`.

3. При первом подключении появится вопрос про отпечаток ключа —
   напишите `yes` и нажмите Enter.
4. Введите пароль. **Символы пароля не отображаются** — это нормально,
   просто вставьте/наберите пароль и нажмите Enter.

Если SSH на нестандартном порту:

```powershell
ssh -p 2222 <логин>@<IP-сервера>
```

Если выдан ключ-файл (например `key.pem`):

```powershell
ssh -i "C:\Users\Владимир\Downloads\key.pem" <логин>@<IP-сервера>
```

> На Windows права на файл ключа иногда приходится ослабить:
> `icacls "C:\путь\key.pem" /inheritance:r /grant:r "$env:USERNAME:R"`

### PuTTY (если SSH не работает)

Скачайте PuTTY, в поле Host Name введите IP, Port — порт SSH, нажмите Open.
Логин и пароль вводятся в открывшемся чёрном окне.

### Проверка, что вы на месте

```bash
whoami          # под кем вы вошли
hostname        # имя сервера
cat /etc/os-release | head -3   # версия Linux
```

Если видите приглашение вида `root@server:~#` — всё получилось.

---

## 3. Вариант А. nginx + готовые файлы (проще всего)

Этот вариант не требует Docker и интернета на сервере: сайт собирается на вашем
компьютере, на сервер заливаются только готовые файлы.

### 3.1. Собрать сайт на своём компьютере

В PowerShell:

```powershell
cd "C:\Users\Vladimir\Documents\deepseek-harness\default-workspace\serverwatch"
npm install
npm run build
```

Появится папка `dist` — это и есть готовый сайт.

### 3.2. Установить nginx на сервере

В окне SSH-подключения:

```bash
sudo apt update
sudo apt install -y nginx
sudo systemctl enable --now nginx
```

Проверка: `sudo systemctl status nginx` — должно быть `active (running)`.
Если открыть `http://<IP>` в браузере, увидите заглушку nginx — значит сервер
доступен.

### 3.3. Залить файлы сайта

Откройте **второе** окно PowerShell (первое оставьте с SSH) и выполните:

```powershell
cd "C:\Users\Vladimir\Documents\deepseek-harness\default-workspace\serverwatch"
scp -r .\dist\* <логин>@<IP-сервера>:/tmp/serverwatch-site
```

Затем в окне SSH подготовьте каталог и распакуйте туда файлы:

```bash
sudo mkdir -p /var/www/serverwatch
sudo cp -r /tmp/serverwatch-site/* /var/www/serverwatch/
sudo chown -R www-data:www-data /var/www/serverwatch
rm -rf /tmp/serverwatch-site
```

> Если `scp` ругается на порт, добавьте `-P 2222` (заглавная P).
> Если выдан ключ, добавьте `-i "C:\путь\key.pem"`.

### 3.4. Настроить nginx на каталог сайта

Скопируйте блок целиком в SSH-окно и нажмите Enter:

```bash
sudo tee /etc/nginx/sites-available/serverwatch > /dev/null <<'EOF'
server {
    listen 80;
    listen [::]:80;
    server_name _;

    root /var/www/serverwatch;
    index index.html;
    charset utf-8;

    gzip on;
    gzip_types text/plain text/css application/javascript application/json image/svg+xml;

    location /assets/ {
        expires 30d;
        add_header Cache-Control "public, immutable";
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
EOF

sudo ln -sf /etc/nginx/sites-available/serverwatch /etc/nginx/sites-enabled/serverwatch
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl reload nginx
```

`nginx -t` должен ответить `syntax is ok` и `test is successful`.

### 3.5. Открыть порт (если включён firewall)

```bash
sudo ufw status
```

Если статус `active`, разрешите веб-трафик:

```bash
sudo ufw allow 'Nginx Full'
sudo ufw allow OpenSSH
```

### 3.6. Проверить

В браузере: `http://<IP-сервера>`.

Должен открыться дашборд ServerWatch с двумя разделами —
«Мониторинг» и «Лабораторные». Если открылась заглушка nginx, значит конфиг
не применился; если ошибка 403 — проверьте права на `/var/www/serverwatch`.

---

## 4. Вариант Б. Docker (если преподаватель разрешил)

На сервере:

```bash
# установка Docker (одна команда, нужен интернет)
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker $USER
newgrp docker
```

Загрузите проект на сервер. Проще всего — архивом:

```powershell
# на своём компьютере, из папки serverwatch
tar -czf serverwatch-src.tar.gz --exclude=node_modules --exclude=dist .
scp .\serverwatch-src.tar.gz <логин>@<IP-сервера>:/tmp/
```

На сервере:

```bash
mkdir -p ~/serverwatch && cd ~/serverwatch
tar -xzf /tmp/serverwatch-src.tar.gz
docker compose up -d --build
docker compose ps
```

Сайт откроется на `http://<IP>`. Обновление после правок:

```bash
docker compose up -d --build
```

Остановить: `docker compose down`.

> Если `docker compose` не найден, проверьте `docker compose version`.
> В старых установках команда называется `docker-compose`.

---

## 5. Обновление сайта после правок

1. На своём компьютере: `npm run build`.
2. Залить заново:

```powershell
scp -r .\dist\* <логин>@<IP-сервера>:/tmp/serverwatch-site
```

3. На сервере:

```bash
sudo rm -rf /var/www/serverwatch/*
sudo cp -r /tmp/serverwatch-site/* /var/www/serverwatch/
sudo chown -R www-data:www-data /var/www/serverwatch
rm -rf /tmp/serverwatch-site
```

Кэш браузера можно сбросить через `Ctrl+F5`.

Или одной командой со своего компьютера:

```powershell
.\deploy\deploy.ps1 -ServerHost <IP-сервера> -User <логин>
```

---

## 6. Если что-то не работает

| Симптом | Причина | Что делать |
| --- | --- | --- |
| `Connection refused` | неверный IP/порт или сервер выключен | уточнить данные, попробовать `ping <IP>` |
| `Permission denied (publickey)` | не тот логин или ключ | проверить логин, путь к ключу, права на файл ключа |
| `Host key verification failed` | сменился ключ сервера | `ssh-keygen -R <IP>` и подключиться заново |
| Браузер: `сайт недоступен` | закрыт порт 80 | `sudo ufw allow 'Nginx Full'`, проверить у преподавателя |
| Открывается заглушка nginx | не подключён конфиг сайта | повторить шаг 3.4, `sudo nginx -t` |
| `403 Forbidden` | нет прав на файлы | `sudo chown -R www-data:www-data /var/www/serverwatch` |
| Белый экран, в консоли 404 на `/assets/...` | файлы залиты не в тот каталог | проверить `ls /var/www/serverwatch/assets` |
| `npm: command not found` | Node.js не установлен локально | установить Node.js LTS с nodejs.org |

---

## 8. Если дали панель управления, а не SSH

Бывает, что преподаватель выдаёт не сервер с SSH, а хостинг с панелью
(cPanel, ISPmanager, Beget, Timeweb и т.п.). Тогда деплой делается через
файловый менеджер:

1. Соберите сайт: `npm run build`.
2. Готовый архив лежит рядом: `serverwatch-site.zip` (в нём содержимое `dist`).
3. В панели откройте «Файловый менеджер» и каталог сайта
   (обычно `public_html`, `www` или `domains/<домен>/public_html`).
4. Загрузите `serverwatch-site.zip` и распакуйте прямо в этот каталог.
5. Проверьте структуру: `index.html`, `assets/`, `materials/` должны лежать
   в корне каталога сайта, а не во вложенной папке `dist`.
6. Откройте домен в браузере.

Сборка использует относительные пути (`base: './'`), поэтому сайт работает и в
корне домена, и в подкаталоге вида `http://host/~student/`.

---

## 9. Чек-лист перед сдачей

- [ ] `npm run build` проходит без ошибок.
- [ ] Сайт открывается по ссылке с чужого устройства (не только с вашего).
- [ ] Работают оба раздела: «Мониторинг» и «Лабораторные».
- [ ] В каталоге видно 35 работ, поиск и фильтры по модулям работают.
- [ ] На странице работы открываются артефакты: вывод команд, файлы,
      методичка (PDF/DOCX).
- [ ] Вы можете назвать команды, которыми развёрнут сайт
      (`scp`, `nginx -t`, `systemctl reload nginx` или `docker compose up -d`).

---

## 10. Что показать преподавателю

1. Ссылку `http://<IP-сервера>` — открывается дашборд.
2. Раздел «Лабораторные»: каталог из 35 работ, поиск и фильтры.
3. Любую работу: цель, задания-чеклист, команды с кнопкой «копировать»,
   критерии и вложенную методичку (PDF/DOCX).
4. Отметку задания и работы — прогресс сохраняется и виден в шапке.
5. Как это развёрнуто: `nginx` + статика (или Docker-контейнер), команды
   из этой инструкции.
