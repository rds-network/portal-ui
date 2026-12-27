import { ReportFilter } from "@rds-network/portal-api-axios"
import { RequestHttp } from "src/shared/http/RequestHttp"

export type ReportReviewFinding = {
    kind: "WAITING" | "NOT_FIXED" | "NO_PROOF" | "WRONG_LINK" | "REPEATED"
    reportId: string
    username: string
    fullName: string
    detail: string
}

export type ReportReview = {
    reviewed: number
    total: number
    people: number
    minutes: number
    findings: ReportReviewFinding[]
    summary: string | null
}

/** Не входит в сгенерированный клиент: замечания по правилам и вывод ИИ по отчётам из фильтра. */
export const reviewReports = async (filter: ReportFilter): Promise<ReportReview> =>
    (await RequestHttp.post<ReportReview>("/reports/review", filter)).data
