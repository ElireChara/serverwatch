import YandexDiskPanel from "./YandexDiskPanel"

export default function DiskView() {
  return (
    <section className="space-y-5">
      <div>
        <p className="eyebrow">Артефакт лабораторной работы</p>
        <h1 className="page-title">Яндекс.Диск</h1>
        <p className="mt-1.5 text-sm text-slate-500">
          Файлы, папки, загрузка и публичные ссылки — прямо из дашборда, без
          перехода в веб-интерфейс.
        </p>
      </div>

      <div className="panel p-4 sm:p-5">
        <YandexDiskPanel />
      </div>
    </section>
  )
}
