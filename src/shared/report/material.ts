import { useQuery } from "@tanstack/react-query"
import { ProgramCuratorApiService } from "src/shared/api/ProgramCuratorApiService"

/**
 * Проекты, где результат — материал в нашей системе: гайды, законы, «Углавном» (ARTICLES) и Академия.
 * Та же проверка на бэкенде — MaterialLinkPolicy.
 */
const MATERIAL_PROJECTS = ["GUIDEBOOK", "LAWS", "ARTICLES", "TRAINING", "COURSE_UPLOAD", "LANGUAGE_COURSES"]

/** Программы без материалов в системе: работа для их кураторов проверяется по любым ссылкам. */
const FREE_LINK_PROGRAMS = ["IT", "DESIGN", "URBANISM"]

const RUSSIAN_RS_LINK = /^https?:\/\/(www\.)?russian\.rs\/(guides|blog|laws)\/[^/?#\s]+\/?([?#]\S*)?$/i

const MATERIAL_LINKS = [
    RUSSIAN_RS_LINK,
    /^https?:\/\/(www\.)?russian\.rs\/obuchenie(\/\S*|[?#]\S*)?$/i,
    /^https?:\/\/(www\.)?uglavnom\.rs\/[^?#\s]+([?#]\S*)?$/i,
    /^https?:\/\/academy\.russian\.rs\/[^?#\s]+([?#]\S*)?$/i,
]

export const isMaterialProject = (code?: string | null): boolean => !!code && MATERIAL_PROJECTS.includes(code)

/** Ссылка на материал или работу над ним (?work=…), внесённые в нашу систему, а не на файл в облаке. */
export const isMaterialLink = (link: string): boolean => MATERIAL_LINKS.some((pattern) => pattern.test(link.trim()))

const withoutNew = (link: string) => link.trim().replace(/^(https?:\/\/)new\./i, "$1")

/** То же и для прежнего адреса new.russian.rs: в новых отчётах он не принимается, но в сданных раньше годится. */
export const isReadableMaterialLink = (link: string): boolean => isMaterialLink(withoutNew(link))

/** Этап и сроки отдаёт только russian.rs, у «Углавном» и Академии такого сервиса нет. */
export const hasMaterialStatus = (link: string): boolean => RUSSIAN_RS_LINK.test(withoutNew(link))

/** Заказчики, которым можно сдать любую ссылку: все их программы — из FREE_LINK_PROGRAMS. */
export const useFreeLinkCustomers = (enabled: boolean) => {
    const { data, isSuccess } = useQuery({
        queryKey: ["program-curators", "approvers"],
        queryFn: () => ProgramCuratorApiService.approvers(),
        enabled,
    })
    const programs = new Map<string, string[]>()
    data?.forEach((row) => {
        const login = row.username.toLowerCase()
        programs.set(login, [...(programs.get(login) ?? []), row.programCode ?? ""])
    })
    const isFree = (customer?: string | null): boolean => {
        const codes = programs.get((customer ?? "").toLowerCase())
        return !!codes && codes.every((code) => FREE_LINK_PROGRAMS.includes(code))
    }
    return { ready: !enabled || isSuccess, isFree }
}

export type MaterialStatus =
    | { found: false; reason: "bad_link" | "closed" | "deleted" | "error" }
    | {
          found: true
          id: number
          title: string
          status: string
          on_site: boolean
          status_days: number
          /** false — точная дата смены статуса неизвестна, дней не меньше status_days */
          status_exact: boolean
          created: string | null
          updated: string | null
          published: string | null
          chars: number
          due: string | null
          /** Кто работал за последние 45 дней: роль и объём, без имён */
          work?: { day: string; role: string; written: number; fixed: number }[]
          /** Ссылка вела на заключение редактора или файл из карточки материала */
          item?: {
              kind: "review" | "file"
              title: string
              link: string
              author: string
              verdict: string
              day: string
              items: number
              done: number
              words: number
          }
      }

export const fetchMaterialStatus = async (link: string): Promise<MaterialStatus> => {
    const url = "https://russian.rs/material_status_api.php?url=" + encodeURIComponent(link.trim())
    const response = await fetch(url, { credentials: "omit" })
    if (!response.ok) throw new Error(`material status: ${response.status}`)
    return (await response.json()) as MaterialStatus
}

export const materialOfficeLink = (id: number): string => `https://russian.rs/office/board/?edit=${id}`
