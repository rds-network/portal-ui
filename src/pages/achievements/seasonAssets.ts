export const SEASON_BANNER = "/assets/season/season-participation-banner.png"
export const SEASON_GOLD_MEDAL = "/assets/season/gold-medal.png"
export const SEASON_SILVER_MEDAL = "/assets/season/silver-medal.png"
export const SEASON_BRONZE_MEDAL = "/assets/season/bronze-medal.png"
export const SEASON_GOAL_MOUNTAIN = "/assets/season/goal-mountain.png"
export const SEASON_STAR_LAURELS = "/assets/season/star-laurels.png"
export const SEASON_GIFT = "/assets/season/gift.png"
export const SEASON_LAUREL = "/assets/season/laurel-leaves.png"

export const podiumMedalSrc = (index: number): string => {
    if (index === 0) return SEASON_GOLD_MEDAL
    if (index === 1) return SEASON_SILVER_MEDAL
    return SEASON_BRONZE_MEDAL
}
