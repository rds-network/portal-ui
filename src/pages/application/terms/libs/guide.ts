import { Locale } from "src/shared/constants/Locales"
import { guide as en } from "./guide.en"
import { guide as ru } from "./guide.ru"
import { guide as sr } from "./guide.sr"
import type { GuideContent } from "./types"

export const guides: Record<Locale, GuideContent> = {
    [Locale.RU]: ru,
    [Locale.EN]: en,
    [Locale.SR]: sr,
}
