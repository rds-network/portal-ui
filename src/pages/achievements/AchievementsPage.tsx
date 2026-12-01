import { Anchor, Button, Group, Loader, Tabs, Text, TextInput, Title } from "@mantine/core"
import { notifications } from "@mantine/notifications"
import {
    IconCalendarEvent,
    IconCheck,
    IconFileSpreadsheet,
    IconFileText,
    IconFileTypePdf,
    IconGift,
    IconLock,
    IconMedal,
    IconStar,
    IconChartBar,
    IconTrophy,
    IconUsers,
} from "@tabler/icons-react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import dayjs from "dayjs"
import React, { useMemo, useState } from "react"
import { FormattedMessage, useIntl } from "react-intl"
import {
    AchievementDto,
    AchievementsApiService,
    PointEventDto,
    PointLeaderDto,
} from "src/shared/api/AchievementsApiService"
import { yearReviewDefaultYear, YearReviewApiService } from "src/shared/api/YearReviewApiService"
import { Link } from "react-router"
import yearReviewClasses from "src/pages/yearReview/YearReviewPage.module.scss"
import { PointMissionApiService, PointMissionDto } from "src/shared/api/PointMissionApiService"
import {
    exportLeaderboardCsv,
    exportLeaderboardPdf,
    LEADERBOARD_EXPORT_LIMIT,
} from "src/shared/docs/leaderboardExport"
import { setDocumentTitleByLocale } from "src/shared/hooks/useDocumentTitle"
import { MissionVisualCover, MissionVisualMark } from "src/shared/missions/missionVisuals"
import { SuccessNotification } from "src/shared/notifications/SuccessNotification"
import { achievementBadgeSrc } from "./achievementBadgeArt"
import { balanceProgress, progressStats } from "./achievementProgress"
import {
    podiumMedalSrc,
    SEASON_BANNER,
    SEASON_BRONZE_MEDAL,
    SEASON_GOAL_MOUNTAIN,
    SEASON_GOLD_MEDAL,
    SEASON_SILVER_MEDAL,
} from "./seasonAssets"
import classes from "./AchievementsPage.module.scss"

const CATEGORY_ORDER = ["presence", "onboarding", "reports", "gratitude", "trust", "ranking"] as const

/** Milestone / status badges: +N on the card is a cumulative total, not an extra ledger award. */
const INDICATOR_ONLY_BADGE_IDS = new Set([
    "weekly_streak_4",
    "weekly_streak_12",
    "clean_report_5",
    "clean_report_10",
    "curator_thanks_5",
    "positive_score",
    "ranking_listed",
    "ranking_bronze",
    "ranking_silver",
    "ranking_gold",
    "ekomapa_bronze",
    "ekomapa_silver",
    "ekomapa_gold",
])

const showsAwardPoints = (item: AchievementDto) => !INDICATOR_ONLY_BADGE_IDS.has(item.id)

const categoryLabelId = (category: string) => {
    switch (category) {
        case "presence":
            return "pages.achievements.categories.presence"
        case "onboarding":
            return "pages.achievements.categories.onboarding"
        case "reports":
            return "pages.achievements.categories.reports"
        case "gratitude":
            return "pages.achievements.categories.gratitude"
        case "trust":
            return "pages.achievements.categories.trust"
        case "ranking":
            return "pages.achievements.categories.ranking"
        default:
            return "pages.achievements.categories.other"
    }
}

const SHOWCASE_PREVIEW = [
    { key: "book", cost: 200, stock: 5 },
    { key: "coffee", cost: 100, stock: null as number | null },
    { key: "masterclass", cost: 300, stock: null },
    { key: "subscription", cost: 500, stock: null },
] as const

const MissionCard: React.FC<{
    mission: PointMissionDto
    busy: boolean
    onClaim: (id: string) => void
    onSubmit: (id: string, proofText: string) => void
}> = ({ mission, busy, onClaim, onSubmit }) => {
    const intl = useIntl()
    const [proof, setProof] = useState(mission.proofText || "")
    const isCover = (mission.visualType || "").toUpperCase() === "COVER" && !!mission.imageUrl
    const needsReview = mission.requiresReview !== false
    const status = (mission.submissionStatus || "").toUpperCase()
    const pending = status === "PENDING"
    const rejected = status === "REJECTED"
    const done = !!mission.claimed || status === "APPROVED"

    return (
        <article className={classes.missionCard}>
            <MissionVisualCover
                visualType={mission.visualType}
                imageUrl={mission.imageUrl}
                coverClassName={classes.missionCover}
            />
            <div className={classes.missionBody}>
                <div className={classes.missionHead}>
                    {!isCover && (
                        <MissionVisualMark
                            visualType={mission.visualType}
                            visualKey={mission.visualKey}
                            imageUrl={mission.imageUrl}
                            size={56}
                        />
                    )}
                    <div className={classes.missionText}>
                        <div className={classes.cardTitle}>{mission.title}</div>
                        <div className={classes.missionPts}>
                            <span className={classes.missionPtsStar}>
                                <IconStar size={12} />
                            </span>
                            <FormattedMessage
                                id="pages.achievements.missionPoints"
                                values={{ points: mission.points }}
                            />
                        </div>
                        {mission.description && (
                            <div className={classes.cardDesc}>{mission.description}</div>
                        )}
                    </div>
                </div>
                <div className={classes.missionActions}>
                    {mission.link && (
                        <Button
                            component="a"
                            href={mission.link}
                            target="_blank"
                            rel="noreferrer"
                            size="sm"
                            variant="outline"
                            className={classes.outlineBtn}
                            fullWidth
                        >
                            <FormattedMessage id="pages.achievements.missionOpen" />
                        </Button>
                    )}

                    {needsReview && !done && !pending && (
                        <>
                            <TextInput
                                size="sm"
                                label={
                                    mission.proofLabel ||
                                    intl.formatMessage({ id: "pages.achievements.missionProofDefault" })
                                }
                                placeholder={intl.formatMessage({
                                    id: "pages.achievements.missionProofPlaceholder",
                                })}
                                value={proof}
                                onChange={(e) => setProof(e.currentTarget.value)}
                                error={
                                    rejected
                                        ? mission.rejectReason ||
                                          intl.formatMessage({ id: "pages.achievements.missionRejected" })
                                        : undefined
                                }
                            />
                            <Button
                                size="sm"
                                className={classes.primaryBtn}
                                disabled={busy || proof.trim().length < 2}
                                loading={busy}
                                onClick={() => onSubmit(mission.id, proof.trim())}
                                fullWidth
                            >
                                <FormattedMessage id="pages.achievements.missionSubmit" />
                            </Button>
                        </>
                    )}

                    {needsReview && pending && (
                        <Text size="sm" c="dimmed" ta="center">
                            <FormattedMessage id="pages.achievements.missionPending" />
                            {mission.proofText ? `: ${mission.proofText}` : ""}
                        </Text>
                    )}

                    {needsReview && done && (
                        <Button size="sm" variant="light" color="gray" disabled fullWidth>
                            <FormattedMessage id="pages.achievements.missionDone" />
                        </Button>
                    )}

                    {!needsReview && (
                        <Button
                            size="sm"
                            className={done ? undefined : classes.primaryBtn}
                            variant={done ? "light" : "filled"}
                            color={done ? "gray" : undefined}
                            disabled={done || busy}
                            loading={busy}
                            onClick={() => onClaim(mission.id)}
                            fullWidth
                        >
                            {done
                                ? intl.formatMessage({ id: "pages.achievements.missionDone" })
                                : intl.formatMessage({ id: "pages.achievements.missionClaim" })}
                        </Button>
                    )}
                </div>
            </div>
        </article>
    )
}

const HISTORY_LIMIT = 200

const ProgressPanel: React.FC<{
    balance: number
    achievements: AchievementDto[]
    recent: PointEventDto[]
    boardPlace: number | null
    boardTotal: number | null
}> = ({ balance, achievements, recent, boardPlace, boardTotal }) => {
    const intl = useIntl()
    const prog = useMemo(() => balanceProgress(balance), [balance])
    const stats = useMemo(() => progressStats(achievements, balance), [achievements, balance])
    const recentSlice = recent.slice(0, 4)
    const rankArt =
        prog.rank.key.startsWith("gold") || prog.rank.key === "champion"
            ? achievementBadgeSrc("ranking_gold")
            : prog.rank.key.startsWith("silver")
              ? achievementBadgeSrc("ranking_silver")
              : achievementBadgeSrc("ranking_bronze")
    const levelPct = Math.min(100, Math.round((prog.intoLevel / prog.levelTarget) * 100))
    const rankPct = Math.min(100, Math.round((prog.rankProgress / Math.max(1, prog.rankTarget)) * 100))
    const rankToneClass = {
        bronze: classes.rankTone_bronze,
        silver: classes.rankTone_silver,
        gold: classes.rankTone_gold,
        champion: classes.rankTone_champion,
    }[prog.rank.tone]
    const rankTextClass = {
        bronze: classes.rankText_bronze,
        silver: classes.rankText_silver,
        gold: classes.rankText_gold,
        champion: classes.rankText_champion,
    }[prog.rank.tone]

    return (
        <section className={classes.progressPanel}>
            <div className={classes.progressHead}>
                <div>
                    <div className={classes.progressTitle}>
                        <FormattedMessage id="pages.achievements.progressTitle" />
                    </div>
                    <div className={classes.progressSubtitle}>
                        <FormattedMessage
                            id="pages.achievements.progressSubtitle"
                            values={{
                                rank: intl.formatMessage({
                                    id: `pages.achievements.progressRanks.${prog.rank.key}`,
                                }),
                            }}
                        />
                    </div>
                </div>
                {boardPlace != null && boardTotal != null && (
                    <div className={classes.progressBoard}>
                        <FormattedMessage
                            id="pages.achievements.progressBoardPlace"
                            values={{ rank: boardPlace, total: boardTotal }}
                        />
                    </div>
                )}
            </div>

            <div className={classes.progressTop}>
                <div className={classes.progressLevel}>
                    <div className={classes.levelBadge} aria-hidden>
                        <span>{prog.level}</span>
                    </div>
                    <div className={classes.progressLevelMeta}>
                        <div className={classes.progressLabel}>
                            <FormattedMessage
                                id="pages.achievements.progressLevel"
                                values={{ level: prog.level }}
                            />
                        </div>
                        <div className={classes.progressBarTrack}>
                            <div className={classes.progressBarFill} style={{ width: `${levelPct}%` }} />
                        </div>
                        <div className={classes.progressBarCaption}>
                            <FormattedMessage
                                id="pages.achievements.progressLevelBar"
                                values={{ current: prog.intoLevel, target: prog.levelTarget }}
                            />
                        </div>
                    </div>
                </div>

                <div className={classes.progressRankCard}>
                    <div className={classes.progressLabel}>
                        <FormattedMessage id="pages.achievements.progressRankLabel" />
                    </div>
                    <div className={`${classes.progressRankPill} ${rankToneClass}`}>
                        {rankArt ? (
                            <img src={rankArt} alt="" className={classes.progressRankArt} />
                        ) : (
                            <span className={classes.progressRankFallback}>
                                <IconTrophy size={28} />
                            </span>
                        )}
                        <span className={classes.progressRankName}>
                            <FormattedMessage
                                id={`pages.achievements.progressRanks.${prog.rank.key}`}
                            />
                        </span>
                    </div>
                </div>

                <div className={classes.progressStats}>
                    <div className={classes.progressStat}>
                        <IconFileText size={18} />
                        <FormattedMessage
                            id="pages.achievements.progressStatReports"
                            values={{ count: stats.reports }}
                        />
                    </div>
                    <div className={classes.progressStat}>
                        <IconCalendarEvent size={18} />
                        <FormattedMessage
                            id="pages.achievements.progressStatWeeks"
                            values={{ count: stats.weeks }}
                        />
                    </div>
                    <div className={classes.progressStat}>
                        <IconUsers size={18} />
                        <FormattedMessage
                            id="pages.achievements.progressStatReputation"
                            values={{ points: stats.reputation }}
                        />
                    </div>
                </div>
            </div>

            <div className={classes.progressFooter}>
                <div className={classes.progressFooterCol}>
                    <div className={classes.progressFooterLabel}>
                        <FormattedMessage id="pages.achievements.progressXpLabel" />
                    </div>
                    <div className={classes.progressFooterValue}>
                        <FormattedMessage
                            id="pages.achievements.progressLevelBar"
                            values={{ current: prog.intoLevel, target: prog.levelTarget }}
                        />
                    </div>
                    <div className={classes.progressBarTrackDark}>
                        <div className={classes.progressBarFillTeal} style={{ width: `${levelPct}%` }} />
                    </div>
                    <div className={classes.progressFooterHint}>
                        <FormattedMessage
                            id="pages.achievements.progressToNextLevel"
                            values={{ points: prog.toNextLevel }}
                        />
                    </div>
                </div>
                <div className={classes.progressFooterCol}>
                    <div className={classes.progressFooterLabel}>
                        <FormattedMessage id="pages.achievements.progressRankLabel" />
                    </div>
                    <div className={classes.progressFooterRankRow}>
                        <IconTrophy size={36} className={classes.progressFooterTrophy} />
                        <div>
                            <div className={`${classes.progressFooterValue} ${rankTextClass}`}>
                                <FormattedMessage
                                    id={`pages.achievements.progressRanks.${prog.rank.key}`}
                                />
                            </div>
                            <div className={classes.progressFooterHint}>
                                {prog.nextRank ? (
                                    <FormattedMessage
                                        id="pages.achievements.progressNextRank"
                                        values={{
                                            rank: intl.formatMessage({
                                                id: `pages.achievements.progressRanks.${prog.nextRank.key}`,
                                            }),
                                            points: prog.toNextRank ?? 0,
                                        }}
                                    />
                                ) : (
                                    <FormattedMessage id="pages.achievements.progressRankMax" />
                                )}
                            </div>
                        </div>
                    </div>
                    <div className={classes.progressBarTrackDark}>
                        <div className={classes.progressBarFillGold} style={{ width: `${rankPct}%` }} />
                    </div>
                </div>
                <div className={classes.progressFooterRecent}>
                    <div className={classes.progressFooterLabel}>
                        <FormattedMessage id="pages.achievements.recentTitle" />
                    </div>
                    {recentSlice.length === 0 ? (
                        <div className={classes.progressFooterHint}>
                            <FormattedMessage id="pages.achievements.historyEmpty" />
                        </div>
                    ) : (
                        <ul className={classes.progressRecentList}>
                            {recentSlice.map((ev, i) => (
                                <li key={`${ev.code}-${ev.createdAt}-${i}`}>
                                    <span>{ev.title || ev.code}</span>
                                    <strong>
                                        {ev.points > 0 ? `+${ev.points}` : ev.points}
                                    </strong>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
            <div className={classes.progressNote}>
                <FormattedMessage id="pages.achievements.progressNote" />
            </div>
        </section>
    )
}

const HistorySummary: React.FC<{ recent: PointEventDto[]; balance: number }> = ({ recent, balance }) => {
    const sum = recent.reduce((acc, ev) => acc + ev.points, 0)
    const start = dayjs().startOf("month")
    const monthRows = recent.filter(
        (ev) => dayjs(ev.createdAt).isAfter(start) || dayjs(ev.createdAt).isSame(start)
    )
    const plus = monthRows.reduce((acc, ev) => acc + (ev.points > 0 ? ev.points : 0), 0)
    const minus = monthRows.reduce((acc, ev) => acc + (ev.points < 0 ? ev.points : 0), 0)
    const truncated = recent.length >= HISTORY_LIMIT && sum !== balance

    return (
        <div className={classes.historySummary}>
            <div>
                <FormattedMessage id="pages.achievements.historySum" values={{ sum, balance }} />
            </div>
            <div>
                <FormattedMessage id="pages.achievements.historyMonth" values={{ plus, minus }} />
            </div>
            {truncated && (
                <div>
                    <FormattedMessage id="pages.achievements.historyTruncated" values={{ count: recent.length }} />
                </div>
            )}
        </div>
    )
}

const AchievementsPage: React.FC = () => {
    const intl = useIntl()
    const queryClient = useQueryClient()
    const [tab, setTab] = useState<string | null>("overview")
    setDocumentTitleByLocale("pages.achievements.title")

    const { data, isLoading, isError } = useQuery({
        queryKey: ["achievements", "me"],
        queryFn: () => AchievementsApiService.me(),
        staleTime: 60_000,
    })

    const { data: missions = [] } = useQuery({
        queryKey: ["point-missions"],
        queryFn: () => PointMissionApiService.listActive(),
        staleTime: 30_000,
        enabled: !!data,
    })

    const reviewYear = yearReviewDefaultYear()
    const { data: yearReview } = useQuery({
        queryKey: ["year-review", reviewYear],
        queryFn: () => YearReviewApiService.get(reviewYear),
        staleTime: 60_000,
        enabled: !!data,
    })

    const { data: board, isFetching: boardLoading } = useQuery({
        queryKey: ["achievements", "leaderboard"],
        queryFn: () => AchievementsApiService.leaderboard(100),
        staleTime: 60_000,
        enabled: !!data && (tab === "leaderboard" || tab === "overview"),
    })

    const podium = useMemo(() => (board?.leaders ?? []).slice(0, 3), [board?.leaders])
    const topTenRest = useMemo(() => (board?.leaders ?? []).slice(3, 10), [board?.leaders])
    const restLeaders = useMemo(
        () => (board?.fullList ? (board.leaders ?? []).slice(10) : []),
        [board?.fullList, board?.leaders]
    )
    const showMeBar = Boolean(board?.me && !board.leaders.some((l) => l.isMe))
    const canExport = Boolean(board?.fullList)
    const seasonGoal = useMemo(() => {
        const leaders = board?.leaders ?? []
        if (leaders.length === 0) return null
        const cutoffLeader = leaders[Math.min(9, leaders.length - 1)]
        const cutoff = cutoffLeader?.points ?? 0
        const myPoints = board?.me?.points ?? data?.balance ?? 0
        const myRank = board?.me?.rank ?? null
        const inTop10 = myRank != null && myRank <= 10
        const gap = inTop10 ? 0 : Math.max(0, cutoff - myPoints)
        const pct = cutoff <= 0 ? 100 : Math.min(100, Math.round((myPoints / cutoff) * 100))
        return { cutoff, myPoints, myRank, inTop10, gap, pct }
    }, [board, data?.balance])

    const exportMutation = useMutation({
        mutationFn: async (format: "csv" | "pdf") => {
            const full = await AchievementsApiService.leaderboard(LEADERBOARD_EXPORT_LIMIT)
            const leaders = full?.leaders ?? []
            if (leaders.length === 0) {
                throw new Error(intl.formatMessage({ id: "pages.achievements.leaderboardEmpty" }))
            }
            const labels = {
                title: intl.formatMessage({ id: "pages.achievements.exportTitle" }),
                place: intl.formatMessage({ id: "pages.achievements.leaderboardPlace" }),
                name: intl.formatMessage({ id: "pages.achievements.leaderboardName" }),
                email: intl.formatMessage({ id: "pages.achievements.exportEmail" }),
                telegram: intl.formatMessage({ id: "pages.achievements.exportTelegram" }),
                points: intl.formatMessage({ id: "pages.achievements.leaderboardPoints" }),
                total: intl.formatMessage({ id: "pages.achievements.exportTotal" }),
            }
            if (format === "csv") {
                exportLeaderboardCsv(leaders, labels)
            } else {
                exportLeaderboardPdf(leaders, labels)
            }
            return leaders.length
        },
        onSuccess: (count) => {
            notifications.show(
                SuccessNotification(
                    <Text size="sm">
                        <FormattedMessage id="pages.achievements.exportDone" values={{ count }} />
                    </Text>,
                    null
                )
            )
        },
        onError: (err) => {
            notifications.show({
                color: "red",
                message:
                    err instanceof Error
                        ? err.message
                        : intl.formatMessage({ id: "pages.achievements.exportFailed" }),
            })
        },
    })

    const { mutate: claimMission, isPending: claiming } = useMutation({
        mutationFn: (id: string) => PointMissionApiService.claim(id),
        onSuccess: (result) => {
            queryClient.invalidateQueries({ queryKey: ["point-missions"] })
            queryClient.invalidateQueries({ queryKey: ["achievements", "me"] })
            notifications.show(
                SuccessNotification(
                    <Text size="sm">
                        {result.alreadyClaimed
                            ? intl.formatMessage({ id: "pages.achievements.missionAlready" })
                            : intl.formatMessage(
                                  { id: "pages.achievements.missionClaimed" },
                                  { points: result.points }
                              )}
                    </Text>,
                    null
                )
            )
        },
    })

    const { mutate: submitMission, isPending: submitting } = useMutation({
        mutationFn: ({ id, proofText }: { id: string; proofText: string }) =>
            PointMissionApiService.submit(id, proofText),
        onSuccess: (result) => {
            queryClient.invalidateQueries({ queryKey: ["point-missions"] })
            notifications.show(
                SuccessNotification(
                    <Text size="sm">
                        {result.alreadyClaimed
                            ? intl.formatMessage({ id: "pages.achievements.missionAlready" })
                            : intl.formatMessage({ id: "pages.achievements.missionSubmitted" })}
                    </Text>,
                    null
                )
            )
        },
    })

    const missionBusy = claiming || submitting

    const byCategory = useMemo(() => {
        const list = data?.achievements ?? []
        const map = new Map<string, AchievementDto[]>()
        for (const item of list) {
            const key = item.category || "other"
            const bucket = map.get(key) ?? []
            bucket.push(item)
            map.set(key, bucket)
        }
        const ordered: Array<[string, AchievementDto[]]> = CATEGORY_ORDER.filter((c) => map.has(c)).map(
            (c) => [c, map.get(c)!]
        )
        for (const [key, items] of map) {
            if (!(CATEGORY_ORDER as readonly string[]).includes(key)) {
                ordered.push([key, items])
            }
        }
        return ordered
    }, [data?.achievements])

    const unlockedBadges = useMemo(
        () => (data?.achievements ?? []).filter((a) => a.unlocked).slice(0, 8),
        [data?.achievements]
    )

    const monthEarned = useMemo(() => {
        if (!data?.recent?.length) return 0
        const start = dayjs().startOf("month")
        return data.recent
            .filter((ev) => dayjs(ev.createdAt).isAfter(start) || dayjs(ev.createdAt).isSame(start))
            .reduce((sum, ev) => sum + (ev.points > 0 ? ev.points : 0), 0)
    }, [data?.recent])

    const overviewMissions = missions.slice(0, 3)

    if (isLoading) {
        return (
            <div className={classes.root} data-tour-id="achievements-root">
                <Loader size="sm" />
            </div>
        )
    }

    if (isError || !data) {
        return (
            <div className={classes.root} data-tour-id="achievements-root">
                <Title order={2}>
                    <FormattedMessage id="pages.achievements.title" />
                </Title>
                <div className={classes.unavailable}>
                    <FormattedMessage id="pages.achievements.unavailable" />
                </div>
            </div>
        )
    }

    return (
        <div className={classes.root} data-tour-id="achievements-root">
            <div>
                <Title order={2}>
                    <FormattedMessage id="pages.achievements.title" />
                </Title>
                <Text c="dimmed" size="sm" mt={4}>
                    <FormattedMessage id="pages.achievements.description" />
                </Text>
            </div>

            {yearReview?.ready && (
                <div className={yearReviewClasses.banner}>
                    <div className={yearReviewClasses.bannerText}>
                        <div className={yearReviewClasses.bannerTitle}>
                            <FormattedMessage
                                id="pages.yearReview.bannerTitle"
                                values={{ year: reviewYear }}
                            />
                        </div>
                        <div className={yearReviewClasses.bannerHint}>
                            {yearReview.eligibility.eligible ? (
                                <FormattedMessage id="pages.yearReview.bannerCertificate" />
                            ) : (
                                <FormattedMessage id="pages.yearReview.bannerHint" />
                            )}
                        </div>
                    </div>
                    <Button component={Link} to={`/my/year-review/${reviewYear}`} color="teal">
                        <FormattedMessage id="pages.yearReview.open" />
                    </Button>
                </div>
            )}

            <div className={classes.heroRow}>
                <div className={`${classes.heroCard} ${classes.heroBalance}`}>
                    <div className={classes.heroIcon}>
                        <IconStar size={22} />
                    </div>
                    <div>
                        <div className={classes.heroLabel}>
                            <FormattedMessage id="pages.achievements.balanceCardLabel" />
                        </div>
                        <div className={classes.heroValue}>
                            <FormattedMessage
                                id="pages.achievements.balanceCardValue"
                                values={{ points: data.balance }}
                            />
                        </div>
                    </div>
                </div>
                <div className={classes.heroCard}>
                    <div className={`${classes.heroIcon} ${classes.heroIconSoft}`}>
                        <IconChartBar size={22} />
                    </div>
                    <div>
                        <div className={classes.heroLabel}>
                            <FormattedMessage id="pages.achievements.monthCardLabel" />
                        </div>
                        <div className={classes.heroValueDark}>
                            <FormattedMessage
                                id="pages.achievements.monthCardValue"
                                values={{ points: monthEarned }}
                            />
                        </div>
                        <div className={classes.heroHint}>
                            <FormattedMessage id="pages.achievements.monthCardHint" />
                        </div>
                    </div>
                </div>
                <div className={classes.heroCard}>
                    <div className={`${classes.heroIcon} ${classes.heroIconGold}`}>
                        <IconMedal size={22} />
                    </div>
                    <div className={classes.heroAchievements}>
                        <div className={classes.heroLabel}>
                            <FormattedMessage id="pages.achievements.badgesCardLabel" />
                        </div>
                        <div className={classes.heroValueDark}>
                            <FormattedMessage
                                id="pages.achievements.badgesCardValue"
                                values={{ count: data.unlockedCount }}
                            />
                        </div>
                        {unlockedBadges.length > 0 && (
                            <div className={classes.badgeStrip}>
                                {unlockedBadges.map((badge) => {
                                    const art = achievementBadgeSrc(badge.id)
                                    return (
                                        <span
                                            key={badge.id}
                                            className={classes.badgeDot}
                                            title={badge.title}
                                        >
                                            {art ? (
                                                <img src={art} alt="" className={classes.badgeDotArt} />
                                            ) : (
                                                <IconCheck size={12} />
                                            )}
                                        </span>
                                    )
                                })}
                            </div>
                        )}
                        <div className={classes.heroHint}>
                            <FormattedMessage id="pages.achievements.badgesForever" />
                        </div>
                    </div>
                </div>
            </div>

            <Tabs value={tab} onChange={setTab} className={classes.tabs}>
                <Tabs.List>
                    <Tabs.Tab value="overview">
                        <FormattedMessage id="pages.achievements.tabs.overview" />
                    </Tabs.Tab>
                    <Tabs.Tab value="leaderboard" leftSection={<IconChartBar size={14} />}>
                        <FormattedMessage id="pages.achievements.tabs.leaderboard" />
                    </Tabs.Tab>
                    <Tabs.Tab value="missions">
                        <FormattedMessage id="pages.achievements.tabs.missions" />
                    </Tabs.Tab>
                    <Tabs.Tab value="showcase">
                        <FormattedMessage id="pages.achievements.tabs.showcase" />
                    </Tabs.Tab>
                    <Tabs.Tab value="history">
                        <FormattedMessage id="pages.achievements.tabs.history" />
                    </Tabs.Tab>
                </Tabs.List>

                <Tabs.Panel value="overview" pt="md">
                    <ProgressPanel
                        balance={data.balance}
                        achievements={data.achievements}
                        recent={data.recent}
                        boardPlace={board?.me?.rank ?? null}
                        boardTotal={board?.totalParticipants ?? null}
                    />
                    <div className={classes.statsRow}>
                        <div className={classes.statCard}>
                            <span className={classes.statLabel}>
                                <FormattedMessage id="pages.achievements.weekLabel" />
                            </span>
                            <span
                                className={`${classes.statValue} ${
                                    data.thisWeekVisited ? classes.ok : classes.warn
                                }`}
                            >
                                {data.thisWeekVisited
                                    ? intl.formatMessage({ id: "pages.achievements.weekVisited" })
                                    : intl.formatMessage({ id: "pages.achievements.weekMissed" })}
                            </span>
                            <span className={classes.statHint}>
                                <FormattedMessage id="pages.achievements.weekHint" />
                            </span>
                        </div>
                        <div className={classes.statCard}>
                            <span className={classes.statLabel}>
                                <FormattedMessage id="pages.achievements.inboxLabel" />
                            </span>
                            <span className={classes.statValue}>
                                <FormattedMessage
                                    id="pages.achievements.inboxValue"
                                    values={{
                                        delivered: data.inbox.delivered,
                                        sent: data.inbox.sent,
                                    }}
                                />
                            </span>
                            <span className={classes.statHint}>
                                <FormattedMessage
                                    id="pages.achievements.inboxPending"
                                    values={{ pending: data.inbox.pending }}
                                />
                            </span>
                        </div>
                    </div>

                    {overviewMissions.length > 0 && (
                        <section className={classes.section}>
                            <div className={classes.sectionHead}>
                                <div className={classes.sectionTitle}>
                                    <FormattedMessage id="pages.achievements.missionsTitle" />
                                </div>
                                {missions.length > 3 && (
                                    <button
                                        type="button"
                                        className={classes.linkBtn}
                                        onClick={() => setTab("missions")}
                                    >
                                        <FormattedMessage id="pages.achievements.allMissions" />
                                    </button>
                                )}
                            </div>
                            <Text size="sm" c="dimmed" mb={4}>
                                <FormattedMessage id="pages.achievements.missionsHint" />
                            </Text>
                            <div className={classes.missions}>
                                {overviewMissions.map((m) => (
                                    <MissionCard
                                        key={m.id}
                                        mission={m}
                                        busy={missionBusy}
                                        onClaim={claimMission}
                                        onSubmit={(id, proofText) => submitMission({ id, proofText })}
                                    />
                                ))}
                            </div>
                        </section>
                    )}

                    <section className={classes.section}>
                        <div className={classes.sectionHead}>
                            <div className={classes.sectionTitle}>
                                <FormattedMessage id="pages.achievements.showcasePreviewTitle" />
                            </div>
                            <button
                                type="button"
                                className={classes.linkBtn}
                                onClick={() => setTab("showcase")}
                            >
                                <FormattedMessage id="pages.achievements.tabs.showcase" />
                            </button>
                        </div>
                        <div className={classes.showcaseGrid}>
                            {SHOWCASE_PREVIEW.slice(0, 4).map((item) => {
                                const shortfall = Math.max(0, item.cost - data.balance)
                                const canAfford = shortfall === 0
                                return (
                                    <article key={item.key} className={classes.rewardCard}>
                                        <div className={classes.rewardIcon}>
                                            <IconGift size={22} />
                                        </div>
                                        <div className={classes.cardTitle}>
                                            <FormattedMessage
                                                id={`pages.achievements.showcaseItems.${item.key}`}
                                            />
                                        </div>
                                        <div className={classes.rewardCost}>
                                            <FormattedMessage
                                                id="pages.achievements.showcaseCost"
                                                values={{ points: item.cost }}
                                            />
                                        </div>
                                        {item.stock != null && (
                                            <div className={classes.rewardStock}>
                                                <FormattedMessage
                                                    id="pages.achievements.showcaseStock"
                                                    values={{ count: item.stock }}
                                                />
                                            </div>
                                        )}
                                        <Button size="sm" disabled fullWidth mt="auto">
                                            {canAfford
                                                ? intl.formatMessage({
                                                      id: "pages.achievements.showcaseSoon",
                                                  })
                                                : intl.formatMessage(
                                                      { id: "pages.achievements.showcaseShort" },
                                                      { points: shortfall }
                                                  )}
                                        </Button>
                                    </article>
                                )
                            })}
                        </div>
                        <Text size="sm" c="dimmed" mt={8}>
                            <FormattedMessage id="pages.achievements.showcaseComing" />
                        </Text>
                    </section>

                    {byCategory.map(([category, items]) => (
                        <section key={category} className={classes.section}>
                            <div className={classes.sectionTitle}>
                                <FormattedMessage id={categoryLabelId(category)} />
                            </div>
                            <div className={classes.grid}>
                                {items.map((item) => {
                                    const art = achievementBadgeSrc(item.id)
                                    return (
                                        <article
                                            key={item.id}
                                            className={`${classes.card} ${
                                                item.unlocked
                                                    ? classes.cardUnlocked
                                                    : classes.cardLocked
                                            }`}
                                        >
                                            {showsAwardPoints(item) && (
                                                <span className={classes.points}>
                                                    {item.points >= 0
                                                        ? `+${item.points}`
                                                        : item.points}
                                                </span>
                                            )}
                                            <div className={classes.cardBody}>
                                                <div
                                                    className={`${classes.artWrap} ${
                                                        item.unlocked
                                                            ? classes.artUnlocked
                                                            : classes.artLocked
                                                    }`}
                                                >
                                                    {art ? (
                                                        <img
                                                            src={art}
                                                            alt=""
                                                            className={classes.art}
                                                            draggable={false}
                                                        />
                                                    ) : item.unlocked ? (
                                                        <IconCheck size={28} />
                                                    ) : (
                                                        <IconLock size={24} />
                                                    )}
                                                    {!item.unlocked && art && (
                                                        <span className={classes.lockBadge}>
                                                            <IconLock size={12} />
                                                        </span>
                                                    )}
                                                </div>
                                                <div className={classes.cardText}>
                                                    <div className={classes.cardTitle}>
                                                        {item.title}
                                                    </div>
                                                    <div className={classes.cardDesc}>
                                                        {item.description}
                                                    </div>
                                                    {item.target != null && item.target > 1 && (
                                                        <div className={classes.progress}>
                                                            <FormattedMessage
                                                                id="pages.achievements.progress"
                                                                values={{
                                                                    progress: item.progress ?? 0,
                                                                    target: item.target,
                                                                }}
                                                            />
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </article>
                                    )
                                })}
                            </div>
                        </section>
                    ))}

                    <div className={classes.footerNote}>
                        <FormattedMessage id="pages.achievements.howItWorks" />
                    </div>
                </Tabs.Panel>

                <Tabs.Panel value="leaderboard" pt="md">
                    <div className={classes.seasonBanner}>
                        <img src={SEASON_BANNER} alt="" className={classes.seasonBannerImg} />
                        <div className={classes.seasonBannerOverlay}>
                            <div className={classes.seasonBannerTitle}>
                                <FormattedMessage id="pages.achievements.seasonTitle" />
                            </div>
                            {seasonGoal && (
                                <div className={classes.seasonBannerCard}>
                                    {seasonGoal.inTop10 ? (
                                        <FormattedMessage
                                            id="pages.achievements.seasonInTop10"
                                            values={{ rank: seasonGoal.myRank ?? "—" }}
                                        />
                                    ) : (
                                        <FormattedMessage
                                            id="pages.achievements.seasonToTop10"
                                            values={{
                                                points: seasonGoal.gap,
                                                cutoff: seasonGoal.cutoff,
                                            }}
                                        />
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className={classes.leaderboardToolbar}>
                        <Text className={classes.leaderboardHint}>
                            <FormattedMessage id="pages.achievements.leaderboardHint" />
                        </Text>
                        {canExport && (
                            <Group gap="xs" wrap="wrap">
                                <Button
                                    size="compact-sm"
                                    variant="light"
                                    leftSection={<IconFileSpreadsheet size={14} />}
                                    loading={exportMutation.isPending && exportMutation.variables === "csv"}
                                    disabled={exportMutation.isPending}
                                    onClick={() => exportMutation.mutate("csv")}
                                >
                                    <FormattedMessage id="pages.achievements.exportCsv" />
                                </Button>
                                <Button
                                    size="compact-sm"
                                    variant="light"
                                    leftSection={<IconFileTypePdf size={14} />}
                                    loading={exportMutation.isPending && exportMutation.variables === "pdf"}
                                    disabled={exportMutation.isPending}
                                    onClick={() => exportMutation.mutate("pdf")}
                                >
                                    <FormattedMessage id="pages.achievements.exportPdf" />
                                </Button>
                            </Group>
                        )}
                    </div>
                    {boardLoading && !board ? (
                        <Loader size="sm" />
                    ) : !board || board.leaders.length === 0 ? (
                        <Text size="sm" c="dimmed">
                            <FormattedMessage id="pages.achievements.leaderboardEmpty" />
                        </Text>
                    ) : (
                        <>
                            {seasonGoal && (
                                <section className={classes.seasonPath}>
                                    <div className={classes.seasonPathHead}>
                                        <div className={classes.sectionTitle}>
                                            <FormattedMessage id="pages.achievements.seasonPathTitle" />
                                        </div>
                                        <div className={classes.seasonPathPts}>
                                            {seasonGoal.myPoints}
                                        </div>
                                    </div>
                                    <div className={classes.seasonTrack}>
                                        <div
                                            className={classes.seasonTrackFill}
                                            style={{ width: `${seasonGoal.pct}%` }}
                                        />
                                        <img
                                            src={SEASON_BRONZE_MEDAL}
                                            alt=""
                                            className={`${classes.seasonTrackMedal} ${classes.seasonTrackMedalBronze}`}
                                        />
                                        <img
                                            src={SEASON_SILVER_MEDAL}
                                            alt=""
                                            className={`${classes.seasonTrackMedal} ${classes.seasonTrackMedalSilver}`}
                                        />
                                        <img
                                            src={SEASON_GOLD_MEDAL}
                                            alt=""
                                            className={`${classes.seasonTrackMedal} ${classes.seasonTrackMedalGold}`}
                                        />
                                    </div>
                                    <div className={classes.seasonTrackLabels}>
                                        <span>
                                            <FormattedMessage id="pages.achievements.seasonMarkerStart" />
                                        </span>
                                        <span>
                                            <FormattedMessage
                                                id="pages.achievements.seasonMarkerTop10"
                                                values={{ points: seasonGoal.cutoff }}
                                            />
                                        </span>
                                    </div>
                                </section>
                            )}

                            {podium.length > 0 && (
                                <div className={classes.podium}>
                                    {podium.map((row, index) => (
                                        <div
                                            key={row.username}
                                            className={`${classes.podiumCard} ${
                                                index === 0
                                                    ? classes.podiumGold
                                                    : index === 1
                                                      ? classes.podiumSilver
                                                      : classes.podiumBronze
                                            }`}
                                        >
                                            <img
                                                src={podiumMedalSrc(index)}
                                                alt=""
                                                className={classes.podiumMedal}
                                            />
                                            <div className={classes.podiumPlace}>
                                                <FormattedMessage
                                                    id={
                                                        index === 0
                                                            ? "pages.achievements.podiumGold"
                                                            : index === 1
                                                              ? "pages.achievements.podiumSilver"
                                                              : "pages.achievements.podiumBronze"
                                                    }
                                                />
                                            </div>
                                            <div className={classes.podiumName}>
                                                <Anchor
                                                    href={`/profile/${row.username}`}
                                                    target="_blank"
                                                    className={classes.leaderLink}
                                                >
                                                    {row.fullName}
                                                </Anchor>
                                                {row.isMe ? " · " : ""}
                                                {row.isMe && (
                                                    <FormattedMessage id="pages.achievements.leaderboardYou" />
                                                )}
                                            </div>
                                            <div className={classes.podiumPts}>{row.points}</div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            <div className={classes.seasonGrid}>
                                <div className={classes.seasonMain}>
                                    {(topTenRest.length > 0 || restLeaders.length > 0) && (
                                        <table className={classes.leaderTable}>
                                            <thead>
                                                <tr>
                                                    <th>
                                                        <FormattedMessage id="pages.achievements.leaderboardPlace" />
                                                    </th>
                                                    <th>
                                                        <FormattedMessage id="pages.achievements.leaderboardName" />
                                                    </th>
                                                    <th style={{ textAlign: "right" }}>
                                                        <FormattedMessage id="pages.achievements.leaderboardPoints" />
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {[...topTenRest, ...restLeaders].map(
                                                    (row: PointLeaderDto) => (
                                                        <tr
                                                            key={row.username}
                                                            className={
                                                                row.isMe ? classes.leaderMe : undefined
                                                            }
                                                        >
                                                            <td className={classes.leaderRank}>
                                                                #{row.rank}
                                                            </td>
                                                            <td>
                                                                <Anchor
                                                                    href={`/profile/${row.username}`}
                                                                    target="_blank"
                                                                    className={classes.leaderLink}
                                                                >
                                                                    {row.fullName}
                                                                </Anchor>
                                                                {row.isMe
                                                                    ? ` (${intl.formatMessage({
                                                                          id: "pages.achievements.leaderboardYou",
                                                                      })})`
                                                                    : ""}
                                                            </td>
                                                            <td className={classes.leaderPts}>
                                                                {row.points}
                                                            </td>
                                                        </tr>
                                                    )
                                                )}
                                            </tbody>
                                        </table>
                                    )}
                                    {showMeBar && board.me && (
                                        <div className={classes.meBar}>
                                            <span>
                                                <FormattedMessage
                                                    id="pages.achievements.leaderboardMyRank"
                                                    values={{
                                                        rank: board.me.rank,
                                                        total: board.totalParticipants,
                                                    }}
                                                />
                                            </span>
                                            <strong>{board.me.points}</strong>
                                        </div>
                                    )}
                                </div>
                                {seasonGoal && (
                                    <aside className={classes.seasonCta}>
                                        <img
                                            src={SEASON_GOAL_MOUNTAIN}
                                            alt=""
                                            className={classes.seasonCtaArt}
                                        />
                                        <div className={classes.seasonCtaTitle}>
                                            {seasonGoal.inTop10 ? (
                                                <FormattedMessage
                                                    id="pages.achievements.seasonCtaIn"
                                                    values={{ rank: seasonGoal.myRank ?? "—" }}
                                                />
                                            ) : (
                                                <FormattedMessage
                                                    id="pages.achievements.seasonCtaGap"
                                                    values={{ points: seasonGoal.gap }}
                                                />
                                            )}
                                        </div>
                                        <div className={classes.seasonCtaHint}>
                                            <FormattedMessage id="pages.achievements.seasonCtaHint" />
                                        </div>
                                    </aside>
                                )}
                            </div>
                        </>
                    )}
                </Tabs.Panel>

                <Tabs.Panel value="missions" pt="md">
                    {missions.length === 0 ? (
                        <Text c="dimmed" size="sm">
                            <FormattedMessage id="pages.achievements.missionsEmpty" />
                        </Text>
                    ) : (
                        <>
                            <Text size="sm" c="dimmed" mb="sm">
                                <FormattedMessage id="pages.achievements.missionsHint" />
                            </Text>
                            <div className={classes.missions}>
                                {missions.map((m) => (
                                    <MissionCard
                                        key={m.id}
                                        mission={m}
                                        busy={missionBusy}
                                        onClaim={claimMission}
                                        onSubmit={(id, proofText) => submitMission({ id, proofText })}
                                    />
                                ))}
                            </div>
                        </>
                    )}
                </Tabs.Panel>

                <Tabs.Panel value="showcase" pt="md">
                    <div className={classes.showcaseBanner}>
                        <IconGift size={28} />
                        <div>
                            <div className={classes.sectionTitle}>
                                <FormattedMessage id="pages.achievements.showcaseTitle" />
                            </div>
                            <Text size="sm" c="dimmed" mt={4}>
                                <FormattedMessage id="pages.achievements.showcaseComing" />
                            </Text>
                        </div>
                    </div>
                    <div className={classes.showcaseGrid}>
                        {SHOWCASE_PREVIEW.map((item) => {
                            const shortfall = Math.max(0, item.cost - data.balance)
                            const canAfford = shortfall === 0
                            return (
                                <article key={item.key} className={classes.rewardCard}>
                                    <div className={classes.rewardIcon}>
                                        <IconGift size={22} />
                                    </div>
                                    <div className={classes.cardTitle}>
                                        <FormattedMessage
                                            id={`pages.achievements.showcaseItems.${item.key}`}
                                        />
                                    </div>
                                    <div className={classes.rewardCost}>
                                        <FormattedMessage
                                            id="pages.achievements.showcaseCost"
                                            values={{ points: item.cost }}
                                        />
                                    </div>
                                    {item.stock != null && (
                                        <div className={classes.rewardStock}>
                                            <FormattedMessage
                                                id="pages.achievements.showcaseStock"
                                                values={{ count: item.stock }}
                                            />
                                        </div>
                                    )}
                                    <Button size="sm" disabled fullWidth mt="auto">
                                        {canAfford
                                            ? intl.formatMessage({
                                                  id: "pages.achievements.showcaseSoon",
                                              })
                                            : intl.formatMessage(
                                                  { id: "pages.achievements.showcaseShort" },
                                                  { points: shortfall }
                                              )}
                                    </Button>
                                </article>
                            )
                        })}
                    </div>
                </Tabs.Panel>

                <Tabs.Panel value="history" pt="md">
                    <div className={classes.historyRules}>
                        <FormattedMessage id="pages.achievements.historyRules" />
                    </div>
                    {data.recent.length === 0 ? (
                        <Text c="dimmed" size="sm">
                            <FormattedMessage id="pages.achievements.historyEmpty" />
                        </Text>
                    ) : (
                        <>
                            <HistorySummary recent={data.recent} balance={data.balance} />
                            <div className={classes.recent}>
                                {data.recent.map((ev, idx) => (
                                    <div
                                        key={`${ev.code}-${ev.refId}-${idx}`}
                                        className={classes.recentRow}
                                    >
                                        <span className={classes.recentTitle}>{ev.title || ev.code}</span>
                                        <span
                                            className={
                                                ev.points >= 0
                                                    ? classes.recentPtsPos
                                                    : classes.recentPtsNeg
                                            }
                                        >
                                            {ev.points >= 0 ? `+${ev.points}` : ev.points}
                                        </span>
                                        <span className={classes.recentDate}>
                                            {dayjs(ev.createdAt).format("DD.MM.YYYY HH:mm")}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                </Tabs.Panel>
            </Tabs>
        </div>
    )
}

export default AchievementsPage
