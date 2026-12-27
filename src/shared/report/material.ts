/** Код проекта «Гайды (new.russian.rs)». Та же проверка на бэкенде — MaterialLinkPolicy. */
export const GUIDES_PROJECT = "GUIDEBOOK"

const MATERIAL_LINK = /^https?:\/\/(www\.)?russian\.rs\/(guides|blog|laws)\/[^/?#\s]+\/?([?#]\S*)?$/i

/** Ссылка на материал или работу над ним (?work=…), внесённые в систему russian.rs, а не на файл в облаке. */
export const isMaterialLink = (link: string): boolean => MATERIAL_LINK.test(link.trim())

/** То же и для прежнего адреса new.russian.rs: в новых отчётах он не принимается, но в сданных раньше статус показываем. */
export const isReadableMaterialLink = (link: string): boolean =>
    isMaterialLink(link.trim().replace(/^(https?:\/\/)new\./i, "$1"))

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
