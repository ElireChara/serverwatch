import DropboxPanel from "./DropboxPanel"

export default function DropboxView() {
  return (
    <section className="space-y-5">
      <div>
        <p className="eyebrow">Артефакт лабораторной работы</p>
        <h1 className="page-title">Dropbox</h1>
        <p className="mt-1.5 text-sm text-slate-500">
          Аккаунт и квота, папки и файлы, загрузка, скачивание и публичные
          ссылки — прямо из дашборда.
        </p>
      </div>

      <div className="panel p-4 sm:p-5">
        <DropboxPanel />
      </div>
    </section>
  )
}
