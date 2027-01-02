import dayjs from "dayjs"

/** Weekly norm used by the heatmap (ReportHeatMapRepository on the backend). */
const HOURS_PER_WEEK = 10

type Period = { startDate: string | Date; endDate: string | Date }
type YearTotals = { totalWorked?: number | null; totalRequired?: number | null }

export type LeaveCoverage = {
    /** Hours the leave has to be covered with. */
    needed: number
    /** Overtime that is still free for it, 0 when there is a debt. */
    available: number
    /** Hours owed already, before the leave. They are part of the shortage. */
    debt: number
    shortage: number
}

const round = (value: number) => Math.round(value * 10) / 10
const daysBetween = (from: dayjs.Dayjs, to: dayjs.Dayjs) => Math.max(0, to.diff(from, "day") + 1)
const toHours = (days: number) => (days / 7) * HOURS_PER_WEEK

/**
 * Overtime that can pay for leave: this year's balance plus last year's, be it a surplus or a debt.
 */
export const getOvertimeBalance = (currentYear: YearTotals, previousYear?: YearTotals | null) => {
    const difference = (year?: YearTotals | null) => (year?.totalWorked ?? 0) - (year?.totalRequired ?? 0)
    return round(difference(currentYear) + difference(previousYear))
}

/**
 * The norm for leave days stays due, and overtime pays for it.
 * `balance` (see getOvertimeBalance) already includes the norm for every day up to today, so leave days that have passed are
 * added back, and accepted leave that is still ahead is set aside.
 */
export const getLeaveCoverage = (
    leave: Period,
    balance: number,
    acceptedLeaves: Period[] = [],
    now: string | Date = new Date()
): LeaveCoverage => {
    const today = dayjs(now).startOf("day")
    const start = dayjs(leave.startDate).startOf("day")
    const end = dayjs(leave.endDate).startOf("day")
    // The balance covers two years, so leave that began last year is charged from there.
    const balanceStart = today.startOf("year").subtract(1, "year")

    const chargedDays = daysBetween(
        start.isBefore(balanceStart) ? balanceStart : start,
        end.isAfter(today) ? today : end
    )
    const reservedDays = acceptedLeaves.reduce((sum, item) => {
        const from = dayjs(item.startDate).startOf("day")
        return sum + daysBetween(from.isAfter(today) ? from : today.add(1, "day"), dayjs(item.endDate).startOf("day"))
    }, 0)

    const needed = toHours(daysBetween(start, end))
    const free = balance + toHours(chargedDays) - toHours(reservedDays)

    return {
        needed: round(needed),
        available: round(Math.max(0, free)),
        debt: round(Math.max(0, -free)),
        shortage: round(Math.max(0, needed - free)),
    }
}
