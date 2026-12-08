export type ArtifactKind = "text" | "file" | "link" | "image"

export interface Artifact {
  kind: ArtifactKind
  title: string
  src: string
  note?: string
}

export interface LabEvidence {
  status: "done" | "pending"
  date?: string
  where?: string
  result?: string
  artifacts: Artifact[]
}

const DONE_DATE = "2026-12-08"
const LOCAL = "Локально · Windows, Git 2.53"

function text(title: string, file: string, note?: string): Artifact {
  return { kind: "text", title, src: `artifacts/${file}`, note }
}

function doc(title: string, file: string): Artifact {
  return { kind: "file", title, src: `artifacts/${file}` }
}

export const evidence: Record<string, LabEvidence> = {
  "git-setup": {
    status: "done",
    date: DONE_DATE,
    where: LOCAL,
    result:
      "Репозиторий инициализирован, автор настроен локально, сделаны два коммита.",
    artifacts: [
      text("git init", "git-01/01-init.txt"),
      text("Локальные настройки", "git-01/02-config.txt"),
      text("Первый коммит", "git-01/04-commit-first.txt"),
      text("Второй коммит", "git-01/06-commit-second.txt"),
      text("Итоговое состояние", "git-01/07-final-state.txt"),
      doc(".git/config", "git-01/git-config.txt"),
    ],
  },
  "git-ignore-diff": {
    status: "done",
    date: DONE_DATE,
    where: LOCAL,
    result:
      "Временные файлы исключены, показана разница индекса и рабочей копии, файл удалён и переименован через Git.",
    artifacts: [
      text("Правила .gitignore", "git-02/01-ignore-rules.txt"),
      text("git diff", "git-02/03-diff-worktree.txt"),
      text("git diff --staged", "git-02/04-diff-staged.txt"),
      text("git rm", "git-02/06-remove.txt"),
      text("git mv", "git-02/07-rename.txt"),
      text("История изменений", "git-02/08-history.txt"),
      doc(".gitignore", "git-02/.gitignore"),
    ],
  },
  "git-log": {
    status: "done",
    date: DONE_DATE,
    where: LOCAL,
    result:
      "Освоены варианты git log: краткий, с диффом, по автору, по слову и в своём формате.",
    artifacts: [
      text("git log", "git-03/01-log.txt"),
      text("git log -2", "git-03/02-log-2.txt"),
      text("Граф истории", "git-03/04-oneline-graph.txt"),
      text("Фильтр по автору", "git-03/05-author.txt"),
      text("Фильтр по сообщению", "git-03/06-grep.txt"),
      text("Свой формат", "git-03/07-format.txt"),
      text("Первый коммит", "git-03/09-first-commit.txt"),
    ],
  },
  "git-amend-tags": {
    status: "done",
    date: DONE_DATE,
    where: LOCAL,
    result:
      "Последний коммит переписан через --amend, поставлены аннотированная и лёгкая метки.",
    artifacts: [
      text("git commit --amend", "git-04/04-amend.txt"),
      text("Метки", "git-04/05-tag.txt"),
      text("git show v0.01", "git-04/06-show-tag.txt"),
      text("История с метками", "git-04/07-log-decorate.txt"),
    ],
  },
  "git-branches": {
    status: "done",
    date: DONE_DATE,
    where: LOCAL,
    result:
      "Ветки созданы и слиты; два конфликта разрешены вручную (Meld в системе не установлен).",
    artifacts: [
      text("Создание ветки", "git-05/01-branch-first.txt"),
      text("Слияние", "git-05/02-merge-first.txt"),
      text("Конфликт", "git-05/04-conflict.txt"),
      text("Файлы с конфликтом", "git-05/05-conflict-files.txt"),
      text("git mergetool (Meld отсутствует)", "git-05/06-mergetool.txt"),
      text("Разрешение конфликта", "git-05/07-resolve.txt"),
      text("Итоговый граф", "git-05/08-final-graph.txt"),
      text("Итоговые файлы", "git-05/09-final-files.txt"),
    ],
  },
  "git-stash": {
    status: "done",
    date: DONE_DATE,
    where: LOCAL,
    result:
      "Изменения спрятаны и возвращены с индексом, отдельный stash перенесён в новую ветку.",
    artifacts: [
      text("Слитые ветки", "git-06/01-merged.txt"),
      text("git stash", "git-06/02-stash.txt"),
      text("stash pop --index", "git-06/03-pop-index.txt"),
      text("stash branch", "git-06/04-stash-branch.txt"),
      text("Ветки", "git-06/05-branches.txt"),
    ],
  },
  "saas-dropbox": {
    status: "done",
    date: "2026-12-09",
    where: "Дашборд + Dropbox API (браузер)",
    result:
      "В дашборд встроена рабочая панель Dropbox: аккаунт и квота, папки, загрузка и скачивание файлов, публичная ссылка и поиск. Операции проверены на реальном аккаунте.",
    artifacts: [
      text("Подключение аккаунта", "dropbox/01-account.txt"),
      text("Квота хранилища", "dropbox/02-space.txt"),
      text("Создание папки", "dropbox/03-create-folder.txt"),
      text("Загрузка файла", "dropbox/04-upload.txt"),
      text("Список файлов", "dropbox/05-list.txt"),
      text("Публичная ссылка", "dropbox/06-share-link.txt"),
      {
        kind: "link",
        title: "Файл в Dropbox по публичной ссылке",
        src: "https://www.dropbox.com/scl/fi/e91g723p9gag8on456t96/hello-from-dashboard.txt?rlkey=lvunj0595o1wpl4jec10l2zy5&dl=0",
      },
    ],
  },
  "git-remote": {
    status: "done",
    date: DONE_DATE,
    where: "Локально · bare-репозиторий вместо GitHub",
    result:
      "Настроен удалённый репозиторий, выполнен push и проверен clone. GitHub не использовался: нет аккаунта, поэтому удалённый репозиторий создан локально.",
    artifacts: [
      text("Создание bare-репозитория", "git-07/01-bare-remote.txt"),
      text("git remote", "git-07/02-remote-add.txt"),
      text("git push", "git-07/03-push.txt"),
      text("История origin/master", "git-07/04-remote-log.txt"),
      text("git clone", "git-07/05-clone.txt"),
      text("История клона", "git-07/06-clone-log.txt"),
    ],
  },
}

export function evidenceFor(labId: string): LabEvidence | undefined {
  return evidence[labId]
}

export function isDone(labId: string): boolean {
  return evidence[labId]?.status === "done"
}

export const doneCount = Object.values(evidence).filter(
  (item) => item.status === "done",
).length
