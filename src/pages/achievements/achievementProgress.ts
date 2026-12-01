import { AchievementDto } from "src/shared/api/AchievementsApiService"

/** Points needed to fill one level bar (same currency as ledger balance). */
export const POINTS_PER_LEVEL = 200

export type ProgressRankTone = "bronze" | "silver" | "gold" | "champion"

export type ProgressRank = {
    id: string
    min: number
    /** i18n key suffix under pages.achievements.progressRanks.* */
    key: string
    tone: ProgressRankTone
}

/** Named rank bands by balance — same points, not a second currency. */
export const PROGRESS_RANKS: ProgressRank[] = [
    { id: "bronze1", min: 0, key: "bronze1", tone: "bronze" },
    { id: "bronze2", min: 150, key: "bronze2", tone: "bronze" },
    { id: "bronze3", min: 300, key: "bronze3", tone: "bronze" },
    { id: "silver1", min: 500, key: "silver1", tone: "silver" },
    { id: "silver2", min: 750, key: "silver2", tone: "silver" },
    { id: "gold1", min: 1000, key: "gold1", tone: "gold" },
    { id: "gold2", min: 1500, key: "gold2", tone: "gold" },
    { id: "champion", min: 2500, key: "champion", tone: "champion" },
]

export type BalanceProgress = {
    level: number
    intoLevel: number
    levelTarget: number
    toNextLevel: number
    rank: ProgressRank
    nextRank: ProgressRank | null
    toNextRank: number | null
    rankProgress: number
    rankTarget: number
}

export function balanceProgress(balance: number): BalanceProgress {
    const safe = Math.max(0, Math.floor(balance))
    const level = Math.floor(safe / POINTS_PER_LEVEL) + 1
    const intoLevel = safe % POINTS_PER_LEVEL
    const toNextLevel = POINTS_PER_LEVEL - intoLevel

    let rank = PROGRESS_RANKS[0]
    for (const candidate of PROGRESS_RANKS) {
        if (safe >= candidate.min) rank = candidate
    }
    const rankIndex = PROGRESS_RANKS.findIndex((r) => r.id === rank.id)
    const nextRank = rankIndex >= 0 ? PROGRESS_RANKS[rankIndex + 1] ?? null : null
    const rankTarget = nextRank ? nextRank.min - rank.min : POINTS_PER_LEVEL
    const rankProgress = nextRank ? Math.min(rankTarget, safe - rank.min) : rankTarget
    const toNextRank = nextRank ? Math.max(0, nextRank.min - safe) : null

    return {
        level,
        intoLevel,
        levelTarget: POINTS_PER_LEVEL,
        toNextLevel,
        rank,
        nextRank,
        toNextRank,
        rankProgress,
        rankTarget,
    }
}

export type ProgressStats = {
    reports: number
    weeks: number
    reputation: number
}

export function progressStats(achievements: AchievementDto[], balance: number): ProgressStats {
    const byId = Object.fromEntries(achievements.map((a) => [a.id, a]))
    const reports =
        byId.clean_report_10?.progress ??
        byId.clean_report_5?.progress ??
        byId.clean_report?.progress ??
        (byId.first_accepted?.unlocked ? 1 : 0)
    const weeks =
        byId.weekly_streak_12?.progress ??
        byId.weekly_streak_4?.progress ??
        byId.weekly_habit?.progress ??
        0
    return {
        reports: Math.max(0, reports ?? 0),
        weeks: Math.max(0, weeks ?? 0),
        reputation: Math.max(0, Math.floor(balance)),
    }
}
