/** Maps achievement catalog ids to PNG art under /assets/achievements. */
export const ACHIEVEMENT_BADGE_ART: Record<string, string> = {
    weekly_habit: "/assets/achievements/na-svyazi.png",
    weekly_streak_4: "/assets/achievements/stability.png",
    weekly_streak_12: "/assets/achievements/constancy.png",
    face_of_service: "/assets/achievements/profile-face.png",
    first_accepted: "/assets/achievements/first-accepted-report.png",
    clean_report: "/assets/achievements/no-remarks.png",
    clean_report_5: "/assets/achievements/accurate-volunteer.png",
    clean_report_10: "/assets/achievements/reporting-excellence.png",
    curator_thanks: "/assets/achievements/curator-thanks.png",
    curator_thanks_5: "/assets/achievements/curator-trust.png",
    manager_thanks: "/assets/achievements/manager-thanks.png",
    positive_score: "/assets/achievements/positive-balance.png",
    ranking_listed: "/assets/achievements/in-rating.png",
    ranking_bronze: "/assets/achievements/bronze-rating.png",
    ranking_silver: "/assets/achievements/silver-rating.png",
    ranking_gold: "/assets/achievements/rating-champion.png",
    ekomapa_bronze: "/assets/achievements/bronze-month.png",
    ekomapa_silver: "/assets/achievements/silver-month.png",
    ekomapa_gold: "/assets/achievements/month-champion.png",
}

export const achievementBadgeSrc = (id: string): string | undefined => ACHIEVEMENT_BADGE_ART[id]
