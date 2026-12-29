import { Avatar, Badge, Box, Button, Checkbox, Flex, HoverCard, Text } from "@mantine/core"
import { notifications } from "@mantine/notifications"
import { VolunteerHeatMapItem } from "@rds-network/portal-api-axios"
import { IconBell, IconCheckupList, IconUser, IconUserOff } from "@tabler/icons-react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import dayjs, { Dayjs } from "dayjs"
import React, { useMemo, useState } from "react"
import { FormattedMessage, useIntl } from "react-intl"
import { useNavigate } from "react-router"
import { usePrograms } from "src/app/providers/ProgramsProvider"
import { heatmapReportsPath, rememberHeatmapReturn } from "src/pages/heatmap/lib/openWeekReports"
import { InboxApiService } from "src/shared/api/InboxApiService"
import { ProgramCuratorApiService } from "src/shared/api/ProgramCuratorApiService"
import { dissolutionQueueOf, secondaryProgramCodesOf } from "src/shared/api/user/UserApiService"
import { SuccessNotification } from "src/shared/notifications/SuccessNotification"
import { getLocalizedName } from "src/shared/utils/getLocalName"
import { weekFullyOnLeave } from "src/shared/utils/leaveWeek"
import { formatContractEnd, hasActiveAssociatedContract, latestContractEnd } from "src/shared/utils/latestContractEnd"
import { locales } from "../lib/locales"
import classes from "./VolunteerReportHeatmap.module.scss"

export interface WeekInfo {
    date: dayjs.Dayjs
    weekNumber: number
}

interface VolunteerRowProps {
    volunteer: VolunteerHeatMapItem
    weeks: WeekInfo[]
    year: number
    isSelected: boolean
    onVolunteerSelect: (volunteerId: number) => void
    onNotifyVolunteer?: (username: string, name: string) => void
    startDate: Dayjs
    warningCount?: number
    canManageActions?: boolean
    canOpenReports?: boolean
    /** Active heatmap program filter — to mark people matched via secondary. */
    filterProgramCode?: string | null
}

const VolunteerRowComponent: React.FC<VolunteerRowProps> = ({
    volunteer,
    weeks,
    year,
    isSelected,
    onVolunteerSelect,
    onNotifyVolunteer,
    startDate,
    warningCount = 0,
    canManageActions = true,
    canOpenReports = true,
    filterProgramCode = null,
}) => {
    const intl = useIntl()
    const navigate = useNavigate()
    const queryClient = useQueryClient()
    const programs = usePrograms()

    // Map weekNumber -> weekInfo
    const weekByNumber = useMemo(() => {
        const map = new Map<number, (typeof volunteer.weeks)[number]>()
        for (const w of volunteer.weeks) map.set(w.week, w)
        return map
    }, [volunteer.weeks])

    const { mutate: cancelWarning, isPending: cancelling } = useMutation({
        mutationFn: () =>
            InboxApiService.cancelOverdueWarning(volunteer.volunteerInfo.username, {
                reason: "Снято администратором: отчёты не успели проверить",
            }),
        onSuccess: (result) => {
            notifications.show(
                SuccessNotification(
                    <Text size="sm">
                        <FormattedMessage
                            id={locales.cancelWarningDone}
                            values={{ name: result.fullName, count: result.warningCount }}
                        />
                    </Text>,
                    null
                )
            )
            queryClient.invalidateQueries({ queryKey: ["overdue-counts"] })
            queryClient.invalidateQueries({ queryKey: ["overdue-warnings"] })
            queryClient.invalidateQueries({ queryKey: ["report-overdue"] })
            queryClient.invalidateQueries({ queryKey: ["report-overdue-notices"] })
            queryClient.invalidateQueries({ queryKey: ["inbox"] })
            queryClient.invalidateQueries({ queryKey: ["inbox-unread"] })
        },
    })

    const programDescription = (() => {
        const program = volunteer.volunteerInfo.program
            ? getLocalizedName(volunteer.volunteerInfo.program, intl.locale)
            : null
        const project = volunteer.volunteerInfo.project
            ? getLocalizedName(volunteer.volunteerInfo.project, intl.locale)
            : null

        if (program && project) {
            if (program === project) return program
            return `${program} • ${project}`
        }
        if (program) return program
        return ""
    })()

    const secondaryCodes = secondaryProgramCodesOf(volunteer.volunteerInfo)
    const secondaryLabels = useMemo(
        () =>
            secondaryCodes.map((code) => {
                const program = programs.find((item) => item.code.toUpperCase() === code.toUpperCase())
                return program ? getLocalizedName(program, intl.locale) : code
            }),
        [secondaryCodes, programs, intl.locale]
    )
    const primaryCode = volunteer.volunteerInfo.program?.code
    const matchedViaSecondary =
        !!filterProgramCode &&
        filterProgramCode.trim() !== "" &&
        (!primaryCode || primaryCode.toUpperCase() !== filterProgramCode.toUpperCase()) &&
        secondaryCodes.some((code) => code.toUpperCase() === filterProgramCode.toUpperCase())

    const getVolunteerStatusColor = () => {
        if (volunteer.totalRequired == 0) return "gray"
        if (volunteer.totalWorked!! < volunteer.totalRequired!!) return "red"
        return "green"
    }

    const getVolunteerStatusText = () => {
        if (volunteer.totalRequired == 0) return "N/A"
        const hoursDiff = volunteer.totalRequired!! - volunteer.totalWorked!!
        if (hoursDiff > 0) return intl.formatMessage({ id: locales.statusMissedWeeks }, { count: hoursDiff })
        if (hoursDiff < 0) return intl.formatMessage({ id: locales.overtime }, { count: -hoursDiff })
        return intl.formatMessage({ id: locales.statusAllOk })
    }

    const statusColor = getVolunteerStatusColor()
    const statusText = getVolunteerStatusText()
    const contractUntil = formatContractEnd(latestContractEnd(volunteer.volunteerInfo.contracts))
    const isAssociated = hasActiveAssociatedContract(volunteer.volunteerInfo.contracts)
    const { data: curatorRows = [] } = useQuery({
        queryKey: ["program-curators"],
        queryFn: () => ProgramCuratorApiService.list(),
    })
    const isProgramCurator = curatorRows.some(
        (row) => row.username.toLowerCase() === volunteer.volunteerInfo.username.toLowerCase()
    )

    const getSquareColor = (weekNumber: number) => {
        const weekData = weekByNumber.get(weekNumber)
        if (!weekData) return "na"

        const isCurrentYear = dayjs().year() == year
        const isCurrentWeek = dayjs().isBetween(weekData.weekStart, weekData.weekEnd, "day", "[]")
        const hasReports = weekData.hoursWorked > 0
        const leaveDays = Number((weekData as { leaveDays?: number }).leaveDays ?? 0)

        if (weekFullyOnLeave(weekData.weekStart, weekData.weekEnd, leaveDays)) return "leave"
        if (weekData.hoursRequired === 0) return "na"
        if (isCurrentWeek && isCurrentYear && !hasReports) return "waiting"
        if (weekData.hoursWorked === 0) return "noReports"
        if (weekData.hoursWorked < weekData.hoursRequired) return "partialReports"
        if (weekData.hoursWorked > weekData.hoursRequired) return "overtimeReports"

        return "fullReports"
    }

    const queuedAt = dissolutionQueueOf(volunteer.volunteerInfo).dissolutionQueuedAt
    // Прошедшие недели без принятого отчёта: без отпуска и без текущей недели.
    const missedWeeks = volunteer.weeks.filter((week) => getSquareColor(week.week) === "noReports")

    const getSquareTooltip = (weekNumber: number) => {
        const weekData = weekByNumber.get(weekNumber)
        if (!weekData) return ""

        return intl.formatMessage(
            { id: locales.tooltipReports },
            {
                name: volunteer.volunteerInfo.fullName,
                hours: weekData.hoursWorked,
                hoursRequired: weekData.hoursRequired,
                hoursLabel: intl.formatMessage({ id: locales.hours }),
                from: dayjs(weekData.weekStart).format("DD.MM.YYYY"),
                to: dayjs(weekData.weekEnd).format("DD.MM.YYYY"),
                week: intl.formatMessage({ id: locales.tooltipWeek }, { num: weekNumber }),
            }
        )
    }

    const getSquareInfoLabel = (weekNumber: number) => {
        const weekData = weekByNumber.get(weekNumber)
        if (!weekData) return ""

        const color = getSquareColor(weekNumber)
        const params = {
            name: volunteer.volunteerInfo.fullName,
            from: dayjs(weekData.weekStart).format("DD.MM.YYYY"),
            to: dayjs(weekData.weekEnd).format("DD.MM.YYYY"),
            week: intl.formatMessage({ id: locales.tooltipWeek }, { num: weekNumber }),
        }

        if (color === "leave") {
            return intl.formatMessage(
                { id: locales.tooltipLeave },
                { ...params, hoursRequired: weekData.hoursRequired }
            )
        }
        if (color === "na") return intl.formatMessage({ id: locales.tooltipNA }, params)
        if (color === "waiting") return intl.formatMessage({ id: locales.tooltipWaiting }, params)

        return getSquareTooltip(weekNumber)
    }

    const openWeekReports = (weekNumber: number, newTab = false) => {
        if (!canOpenReports) return
        const weekData = weekByNumber.get(weekNumber)
        const info = weeks.find((w) => w.weekNumber === weekNumber)
        const from = weekData?.weekStart
            ? dayjs(weekData.weekStart).format("YYYY-MM-DD")
            : info?.date.format("YYYY-MM-DD")
        const to = weekData?.weekEnd
            ? dayjs(weekData.weekEnd).format("YYYY-MM-DD")
            : info?.date.add(6, "day").format("YYYY-MM-DD")
        if (!from || !to) return
        const url = heatmapReportsPath({
            login: volunteer.volunteerInfo.username,
            dateFrom: from,
            dateTo: to,
        })
        rememberHeatmapReturn()
        if (newTab) window.open(url, "_blank")
        else navigate(url)
    }

    return (
        <div className={classes.volunteerRow}>
            <div className={classes.volunteerInfo}>
                <div className={classes.volunteerHeader}>
                    <Flex align="center" gap="sm" style={{ minWidth: 0 }}>
                        {canManageActions && (
                            <Checkbox
                                checked={isSelected}
                                onChange={() => onVolunteerSelect(volunteer.volunteerInfo.id)}
                            />
                        )}

                        <Flex align="center" gap="sm" style={{ minWidth: 0, cursor: "default" }}>
                            <Avatar
                                size={28}
                                src={volunteer.volunteerInfo.avatar?.link}
                                name={volunteer.volunteerInfo.fullName}
                                style={{ cursor: "pointer" }}
                                onClick={() => window.open(`/profile/${volunteer.volunteerInfo.username}`, "_blank")}
                            />

                            <HoverCard shadow="md" position="right" withArrow>
                                <HoverCard.Target>
                                    <div style={{ minWidth: 0 }}>
                                        <Text
                                            size="sm"
                                            fw={500}
                                            className={`${classes.volunteerName} ${isSelected ? classes.selectedVolunteer : ""}`}
                                            style={{ cursor: "pointer" }}
                                            onClick={() => onVolunteerSelect(volunteer.volunteerInfo.id)}
                                        >
                                            {volunteer.volunteerInfo.fullName}
                                            {isProgramCurator && (
                                                <>
                                                    {" · "}
                                                    <Text span size="xs" c="teal">
                                                        <FormattedMessage id="pages.heat-map.curator" />
                                                    </Text>
                                                </>
                                            )}
                                        </Text>
                                        {isAssociated && (
                                            <Text size="xs" c="grape">
                                                <FormattedMessage id={locales.associatedBadge} />
                                                {" · "}
                                                <FormattedMessage id={locales.associatedHint} />
                                            </Text>
                                        )}
                                        {queuedAt && (
                                            <Text size="xs" c="red" fw={500}>
                                                <FormattedMessage
                                                    id={locales.queued}
                                                    values={{ date: dayjs(queuedAt).format("DD.MM.YYYY") }}
                                                />
                                            </Text>
                                        )}
                                        {missedWeeks.length > 0 && (
                                            <Text size="xs" c="orange">
                                                <FormattedMessage
                                                    id={locales.missedWeeks}
                                                    values={{ count: missedWeeks.length }}
                                                />
                                            </Text>
                                        )}
                                        {warningCount > 0 && (
                                            <Text size="xs" c={warningCount >= 3 ? "red" : "orange"}>
                                                <FormattedMessage id={locales.warnings} values={{ count: warningCount }} />
                                                {warningCount >= 2 && (
                                                    <>
                                                        {" · "}
                                                        <FormattedMessage id="pages.heat-map.watchlist" />
                                                    </>
                                                )}
                                            </Text>
                                        )}
                                        <Text size="xs" c="dimmed">
                                            {programDescription}
                                            {contractUntil && (
                                                <>
                                                    {programDescription ? " • " : ""}
                                                    <FormattedMessage
                                                        id={locales.contractUntil}
                                                        values={{ date: contractUntil }}
                                                    />
                                                </>
                                            )}
                                        </Text>
                                        {(secondaryLabels.length > 0 || matchedViaSecondary) && (
                                            <Flex gap={4} wrap="wrap" mt={2} align="center">
                                                {matchedViaSecondary && (
                                                    <Badge size="xs" color="teal" variant="filled">
                                                        <FormattedMessage id={locales.secondaryViaFilter} />
                                                    </Badge>
                                                )}
                                                {secondaryLabels.length > 0 && (
                                                    <Text size="xs" c="teal">
                                                        <FormattedMessage
                                                            id={locales.secondaryPrograms}
                                                            values={{ programs: secondaryLabels.join(", ") }}
                                                        />
                                                    </Text>
                                                )}
                                            </Flex>
                                        )}
                                    </div>
                                </HoverCard.Target>

                                <HoverCard.Dropdown>
                                    <Flex direction="column" gap="sm">
                                        <Text size="s" fw={600}>
                                            {volunteer.volunteerInfo.fullName}
                                        </Text>

                                        <Text size="xs">
                                            <FormattedMessage id={locales.totalHours} />: {volunteer.totalWorked} •{" "}
                                            <FormattedMessage id={locales.requiredHoursForPeriod} />:{" "}
                                            {volunteer.totalRequired}
                                        </Text>

                                        {secondaryLabels.length > 0 && (
                                            <Text size="xs" c="teal">
                                                <FormattedMessage
                                                    id={locales.secondaryPrograms}
                                                    values={{ programs: secondaryLabels.join(", ") }}
                                                />
                                            </Text>
                                        )}

                                        <Badge size="xs" color={statusColor} variant="light">
                                            {statusText}
                                        </Badge>

                                        {missedWeeks.length > 0 && (
                                            <Box maw={320}>
                                                <Text size="xs" fw={500} mb={4}>
                                                    <FormattedMessage
                                                        id={locales.missedWeeks}
                                                        values={{ count: missedWeeks.length }}
                                                    />
                                                </Text>
                                                <Flex
                                                    gap={4}
                                                    wrap="wrap"
                                                    style={{ maxHeight: 160, overflowY: "auto" }}
                                                >
                                                    {missedWeeks.map((week) => (
                                                        <Button
                                                            key={week.week}
                                                            size="compact-xs"
                                                            variant="light"
                                                            color="red"
                                                            disabled={!canOpenReports}
                                                            onClick={() => openWeekReports(week.week, true)}
                                                        >
                                                            {dayjs(week.weekStart).format("DD.MM")}–
                                                            {dayjs(week.weekEnd).format("DD.MM")}
                                                        </Button>
                                                    ))}
                                                </Flex>
                                            </Box>
                                        )}

                                        <Flex gap="xs">
                                            <Button
                                                variant="outline"
                                                leftSection={<IconUser size={16} />}
                                                onClick={() =>
                                                    window.open(
                                                        `/profile/${volunteer.volunteerInfo.username}`,
                                                        "_blank"
                                                    )
                                                }
                                            >
                                                <FormattedMessage id={locales.profile} />
                                            </Button>

                                            {canOpenReports && (
                                                <Button
                                                    variant="outline"
                                                    leftSection={<IconCheckupList size={16} />}
                                                    onClick={() => {
                                                        rememberHeatmapReturn()
                                                        window.open(
                                                            heatmapReportsPath({
                                                                login: volunteer.volunteerInfo.username,
                                                            }),
                                                            "_blank"
                                                        )
                                                    }}
                                                >
                                                    <FormattedMessage id={locales.reports} />
                                                </Button>
                                            )}
                                        </Flex>

                                        {canManageActions && onNotifyVolunteer && (
                                            <Button
                                                variant="light"
                                                leftSection={<IconBell size={16} />}
                                                onClick={() =>
                                                    onNotifyVolunteer(
                                                        volunteer.volunteerInfo.username,
                                                        volunteer.volunteerInfo.fullName
                                                    )
                                                }
                                            >
                                                <FormattedMessage id={locales.sendNotice} />
                                            </Button>
                                        )}
                                        {canManageActions && warningCount > 0 && (
                                            <Button
                                                variant="light"
                                                color="orange"
                                                leftSection={<IconUserOff size={16} />}
                                                loading={cancelling}
                                                onClick={() => cancelWarning()}
                                            >
                                                <FormattedMessage id={locales.cancelWarning} />
                                            </Button>
                                        )}
                                    </Flex>
                                </HoverCard.Dropdown>
                            </HoverCard>
                        </Flex>
                    </Flex>

                    <Badge size="xs" variant="filled" color={statusColor}>
                        {volunteer.totalRequired === 0 ? "N/A" : `${volunteer.totalWorked}/${volunteer.totalRequired}`}
                    </Badge>
                </div>
            </div>

            <div className={classes.weekSquares}>
                {weeks.map((week) => {
                    const tone = getSquareColor(week.weekNumber)
                    const weekData = weekByNumber.get(week.weekNumber)
                    const hours = weekData?.hoursWorked ?? 0
                    const mark =
                        tone === "leave"
                            ? "О"
                            : hours > 0
                              ? Number.isInteger(hours)
                                  ? String(hours)
                                  : String(Math.round(hours * 10) / 10)
                              : ""
                    return (
                    <HoverCard key={week.weekNumber} position="top" withArrow shadow="md" withinPortal>
                        <HoverCard.Target>
                            <Box
                                className={`${classes.weekSquare} ${classes[tone]}`}
                                style={{ cursor: canOpenReports ? "pointer" : "default" }}
                                title={
                                    canOpenReports
                                        ? intl.formatMessage({ id: locales.openWeek })
                                        : getSquareInfoLabel(week.weekNumber)
                                }
                                onClick={(e) => {
                                    e.stopPropagation()
                                    openWeekReports(week.weekNumber)
                                }}
                                onDoubleClick={(e) => {
                                    e.stopPropagation()
                                    openWeekReports(week.weekNumber)
                                }}
                            >
                                {mark ? <span className={classes.squareMark}>{mark}</span> : null}
                            </Box>
                        </HoverCard.Target>

                        <HoverCard.Dropdown>
                            <Text size="xs">{getSquareInfoLabel(week.weekNumber)}</Text>
                            {canOpenReports && (
                                <Button
                                    size="xs"
                                    mt={8}
                                    fullWidth
                                    onClick={() => openWeekReports(week.weekNumber)}
                                >
                                    <FormattedMessage id={locales.openWeek} />
                                </Button>
                            )}
                        </HoverCard.Dropdown>
                    </HoverCard>
                    )
                })}
            </div>
        </div>
    )
}

export const VolunteerRow = React.memo(VolunteerRowComponent)
