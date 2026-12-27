import { ReportDto, ReportFilter, UserInfoDto } from "@rds-network/portal-api-axios"
import dayjs from "dayjs"
import { ReportApiService } from "src/shared/api/ReportApiService"
import { UserApiService } from "src/shared/api/user/UserApiService"
import { fetchMaterialStatus, isReadableMaterialLink, MaterialStatus } from "src/shared/report/material"

const PAGE_SIZE = 300
const PARALLEL = 5

type Names = {
    status: (code: string) => string
    program: (code?: string | null) => string
    project: (code?: string | null) => string
}

const HEADERS = [
    "Дата сдачи", "Неделя", "Статус отчёта", "Волонтёр", "Программа", "Проект", "Дата работы", "Задача", "Описание", "Часы",
    "Результат", "Файлов", "Заказчик", "Модератор", "Замечания", "Статус материала", "Дней в статусе", "Срок задания", "Материал изменён",
    "Вид работы", "Отчёт", "ID отчёта",
] // prettier-ignore

/** Ячейка CSV. Апостроф не даёт Excel принять текст волонтёра за формулу. */
const cell = (value: unknown): string => {
    const text = value === null || value === undefined ? "" : String(value)
    const safe = typeof value === "string" && /^[=+\-@\t]/.test(text) ? "'" + text : text
    return `"${safe.replace(/"/g, '""')}"`
}

async function loadAll(filter: ReportFilter, onProgress: (done: number, total: number) => void): Promise<ReportDto[]> {
    // Фильтр по неделе может вернуть отчёт несколько раз — по числу задач
    const byId = new Map<string, ReportDto>()
    for (let pageNumber = 0; ; pageNumber++) {
        const { data } = await ReportApiService.getReports(
            { pageNumber, pageSize: PAGE_SIZE, sort: ["createTime;desc"] },
            filter
        )
        ;(data.content ?? []).forEach((report) => byId.set(report.id, report))
        const pages = data.page?.totalPages ?? 1
        onProgress(Math.min(pageNumber + 1, pages), pages)
        if (pageNumber + 1 >= pages) return [...byId.values()]
    }
}

async function loadMaterials(links: string[]): Promise<Map<string, MaterialStatus>> {
    const result = new Map<string, MaterialStatus>()
    const queue = [...new Set(links)]
    const worker = async () => {
        for (let link = queue.pop(); link; link = queue.pop()) {
            // Сайт не ответил — колонка останется пустой, выгрузка из-за этого не срывается
            const status = await fetchMaterialStatus(link).catch(() => null)
            if (status) result.set(link, status)
        }
    }
    await Promise.all(Array.from({ length: PARALLEL }, worker))
    return result
}

/** Все отчёты по фильтру списка: строка — одна задача. Открывается в Excel, подходит и для разбора в ИИ. */
export async function exportReports(
    filter: ReportFilter,
    names: Names,
    onProgress: (done: number, total: number) => void
): Promise<{ csv: string; reports: number }> {
    const reports = await loadAll(filter, onProgress)
    const tasks = reports.flatMap((report) => report.tasks ?? [])
    const logins = new Set(
        [...reports.flatMap((r) => [r.user, r.moderator]), ...tasks.map((t) => t.customer)].filter(
            (x): x is string => !!x
        )
    )
    const [users, materials] = await Promise.all([
        logins.size
            ? UserApiService.resolveUsers([...logins]).then((r) => r.data)
            : Promise.resolve([] as UserInfoDto[]),
        loadMaterials(tasks.map((task) => task.result ?? "").filter(isReadableMaterialLink)),
    ])
    const fullName = new Map(users.map((user) => [user.username, user.fullName]))
    const person = (login?: string | null) => (login ? fullName.get(login) || login : "")

    const lines = [HEADERS.map(cell).join(";")]
    for (const report of reports) {
        const notes = (report.notes ?? []).map((note) => note.text).join(" | ")
        for (const task of report.tasks ?? []) {
            const material = task.result ? materials.get(task.result) : undefined
            const found = material?.found ? material : null
            lines.push(
                [
                    dayjs(report.createTime).format("YYYY-MM-DD"), report.week, names.status(report.status ?? ""), person(report.user),
                    names.program(report.program), names.project(report.project), task.date, task.name, task.description,
                    String(Math.round((task.timeSpent / 60) * 10) / 10).replace(".", ","), task.result, task.files?.length ?? 0,
                    person(task.customer), person(report.moderator), notes, found?.status, found?.status_days, found?.due, found?.updated,
                    found?.item ? (found.item.kind === "file" ? `Файл: ${found.item.title}` : `Заключение редактора, слов: ${found.item.words}`) : "",
                    `${window.location.origin}/report/${report.id}`, report.id,
                ] // prettier-ignore
                    .map(cell)
                    .join(";")
            )
        }
    }
    return { csv: "\uFEFF" + lines.join("\r\n"), reports: reports.length }
}

export const downloadCsv = (csv: string, name: string) => {
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }))
    const link = document.createElement("a")
    link.href = url
    link.download = name
    document.body.appendChild(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
}
