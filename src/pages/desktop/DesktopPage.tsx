import { Badge, Button, Flex, Modal, Select, Text, Textarea, TextInput, Title, Avatar } from "@mantine/core"
import { DateInput } from "@mantine/dates"
import { useForm } from "@mantine/form"
import { notifications } from "@mantine/notifications"
import { IconExternalLink, IconPlus } from "@tabler/icons-react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import dayjs from "dayjs"
import React, { useContext, useEffect, useMemo, useState } from "react"
import { FormattedMessage, useIntl } from "react-intl"
import { Link, useNavigate } from "react-router"
import { UserContext } from "src/app/providers/UserContext"
import { CurrentUserHeatmap } from "src/pages/reportsPersonal/heatmap/CurrentUserHeatmap"
import { defaultFilter, defaultPage, defaultPageResponse } from "src/pages/reportsPersonal/lib/constants"
import { defaultUser } from "src/pages/reports/lib/defaults"
import { AchievementsApiService } from "src/shared/api/AchievementsApiService"
import {
    isYearReviewPromoted,
    yearReviewDefaultYear,
    YearReviewApiService,
} from "src/shared/api/YearReviewApiService"
import { CustomerReportApiService } from "src/shared/api/CustomerReportApiService"
import { InboxApiService, InboxThreadDto } from "src/shared/api/InboxApiService"
import {
    PortalEventApiService,
    PortalEventDto,
    PortalEventType,
    PortalEventWriteRequest,
} from "src/shared/api/PortalEventApiService"
import { ProgramCuratorApiService } from "src/shared/api/ProgramCuratorApiService"
import { PrivateApplicationApiService } from "src/shared/api/applications/PrivateApplicationApiService"
import { ReportApiService } from "src/shared/api/ReportApiService"
import { WorkAssignmentApiService } from "src/shared/api/WorkAssignmentApiService"
import { resolveUsers } from "src/shared/api/user/UserApiService"
import { ekomapaLocationLabel, isEkomapaMapUrl, normalizeEventLocation } from "src/shared/ekomapa/eventLocation"
import { setDocumentTitleByLocale } from "src/shared/hooks/useDocumentTitle"
import { useProgramProjectFilter } from "src/shared/hooks/useProgramProjectFilter"
import { SuccessNotification } from "src/shared/notifications/SuccessNotification"
import { getSpentTimeFromReport } from "src/shared/report/timeSpent"
import { ReportCard } from "src/shared/ui/reportCard/ReportCard"
import { hasPermission, UserGroup } from "src/shared/user/roles"
import { getLocalizedName } from "src/shared/utils/getLocalName"
import { DesktopEventsPanel } from "./DesktopEventsPanel"
import classes from "./DesktopPage.module.scss"

const STATUS_COLOR: Record<string, string> = {
    TODO: "gray",
    DOING: "blue",
    REVIEW: "yellow",
    REDO: "orange",
    DONE: "green",
}

const ACTIVE_TASK_STATUSES = new Set(["TODO", "DOING", "REVIEW", "REDO"])
const MANAGER_ROLES = [UserGroup.ADMIN, UserGroup.ADMIN_VOLUNTEER, UserGroup.ADMIN_SSO, UserGroup.MAIN_VOLUNTEER]
const APPLICATIONS_STAFF_ROLES = [UserGroup.ADMIN_VOLUNTEER, UserGroup.INTERVIEWER]

const isReportInboxKind = (kind?: string | null) =>
    kind === "REPORT_CUSTOMER" || kind === "REPORT_DECISION"

const reportIdFromBody = (body?: string | null) =>
    body?.match(/\/report\/([0-9a-fA-F-]{36})/)?.[1] ?? null

const openInboxThread = (item: InboxThreadDto) => {
    const reportId = item.reportId || reportIdFromBody(item.lastBody)
    if (isReportInboxKind(item.kind) && reportId) {
        return `/report/${reportId}`
    }
    return `/messages?thread=${encodeURIComponent(item.id)}`
}

export const DesktopPage: React.FC = () => {
    setDocumentTitleByLocale("pages.desktop.title")
    const { user } = useContext(UserContext)
    const intl = useIntl()
    const navigate = useNavigate()
    const queryClient = useQueryClient()
    const { programs, projects } = useProgramProjectFilter(null, null)
    const [reportsTab, setReportsTab] = useState<"new" | "all" | "prolongations">("new")
    const [eventOpen, setEventOpen] = useState(false)
    const [editingEventId, setEditingEventId] = useState<string | null>(null)
    const [viewingEvent, setViewingEvent] = useState<PortalEventDto | null>(null)

    const { data: curatorMe } = useQuery({
        queryKey: ["program-curators", "me"],
        queryFn: () => ProgramCuratorApiService.me(),
        enabled: !!user,
    })
    const canManageEvents = hasPermission(user, MANAGER_ROLES) || !!curatorMe?.curator
    const isAdminDesktop = hasPermission(user, MANAGER_ROLES)
    const canViewApplications = hasPermission(user, APPLICATIONS_STAFF_ROLES)

    useEffect(() => {
        if (!canViewApplications && reportsTab === "prolongations") {
            setReportsTab("new")
        }
    }, [canViewApplications, reportsTab])

    const reportFilter = useMemo(
        () => ({
            ...defaultFilter,
            login: isAdminDesktop ? null : user?.username || null,
        }),
        [user?.username, isAdminDesktop]
    )

    const { data: reportsResponse } = useQuery({
        enabled: !!user?.username,
        queryKey: ["desktop-reports", isAdminDesktop ? "all" : user?.username],
        initialData: { page: defaultPageResponse, content: [] },
        queryFn: () =>
            ReportApiService.getReports({ ...defaultPage, pageSize: 2 }, reportFilter).then((r) => r.data),
    })

    const reports = reportsResponse.content

    const { data: newReportsResponse } = useQuery({
        enabled: isAdminDesktop && !!user?.username,
        queryKey: ["desktop-reports", "new"],
        initialData: { page: defaultPageResponse, content: [] },
        queryFn: () =>
            ReportApiService.getReports(
                { ...defaultPage, pageSize: 8 },
                { ...defaultFilter, login: null, status: "CREATED" }
            ).then((r) => r.data),
    })
    const newReports = newReportsResponse.content

    const { data: prolongations = [] } = useQuery({
        enabled: isAdminDesktop && !!user && canViewApplications,
        queryKey: ["desktop-prolongations"],
        queryFn: () =>
            PrivateApplicationApiService.getApplications(
                { pageNumber: 0, pageSize: 500, sort: ["created;desc"] },
                "",
                { showCompleted: false }
            ).then((response) =>
                (response.data.content || []).filter((item) => item.type === "PROLONGATION")
            ),
    })

    const { data: assignments = [] } = useQuery({
        queryKey: ["work-assignments"],
        queryFn: () => WorkAssignmentApiService.list(),
        enabled: !isAdminDesktop,
    })

    const { data: reviewReports = [] } = useQuery({
        queryKey: ["customer-reports", "desktop", "CREATED"],
        queryFn: () => CustomerReportApiService.list("CREATED", 0, 4).then((page) => page.content),
        enabled: isAdminDesktop && !!user,
    })

    const { data: achievements } = useQuery({
        queryKey: ["achievements", "me"],
        queryFn: () => AchievementsApiService.me(),
        staleTime: 60_000,
        enabled: !!user,
    })

    const reviewYear = yearReviewDefaultYear()
    const { data: yearReview } = useQuery({
        queryKey: ["year-review", reviewYear],
        queryFn: () => YearReviewApiService.get(reviewYear),
        staleTime: 60_000,
        enabled: !!user,
    })
    const yearReviewReady = isYearReviewPromoted() && !!yearReview?.ready

    const monthEarned = useMemo(() => {
        if (!achievements?.recent?.length) return 0
        const start = dayjs().startOf("month")
        return achievements.recent
            .filter((ev) => dayjs(ev.createdAt).isAfter(start) || dayjs(ev.createdAt).isSame(start, "day"))
            .reduce((sum, ev) => sum + (ev.points || 0), 0)
    }, [achievements?.recent])

    const unlockedBadges = useMemo(
        () => (achievements?.achievements ?? []).filter((a) => a.unlocked).slice(0, 6),
        [achievements?.achievements]
    )

    const myTasks = useMemo(() => {
        if (isAdminDesktop) return []
        return assignments
            .filter(
                (item) =>
                    item.assignee === user?.username && ACTIVE_TASK_STATUSES.has(String(item.status).toUpperCase())
            )
            .sort((a, b) => dayjs(b.createTime).valueOf() - dayjs(a.createTime).valueOf())
            .slice(0, 4)
    }, [assignments, user?.username, isAdminDesktop])

    const { data: threads = [] } = useQuery({
        queryKey: ["inbox"],
        queryFn: () => InboxApiService.list(),
    })

    const recentMessages = useMemo(() => {
        const sorted = [...threads].sort((a, b) => {
            if (a.unread !== b.unread) return a.unread ? -1 : 1
            return dayjs(b.createTime).valueOf() - dayjs(a.createTime).valueOf()
        })
        return sorted.slice(0, 8)
    }, [threads])

    const messageLogins = useMemo(
        () =>
            recentMessages
                .flatMap((item) => [item.counterpart, item.createdBy, item.recipient].filter(Boolean) as string[])
                .filter((login, index, all) => all.indexOf(login) === index),
        [recentMessages]
    )
    const { data: users = {} } = resolveUsers(
        [
            ...reports.flatMap((report) => [report.user, report.moderator].filter(Boolean) as string[]),
            ...newReports.flatMap((report) => [report.user, report.moderator].filter(Boolean) as string[]),
            ...reviewReports.flatMap((report) => [report.user, report.moderator].filter(Boolean) as string[]),
            ...messageLogins,
        ].filter((login, index, all) => all.indexOf(login) === index)
    )
    const { data: events = [] } = useQuery({
        queryKey: ["portal-events", "upcoming"],
        queryFn: () => PortalEventApiService.list(true, 60),
    })

    const eventForm = useForm({
        initialValues: {
            title: "",
            description: "",
            startsAt: null as Date | null,
            time: "12:00",
            location: "",
            type: "MEETING" as PortalEventType,
            programCode: curatorMe?.programs?.[0] || "",
        },
        validate: {
            title: (value) =>
                value.trim().length < 3 ? intl.formatMessage({ id: "pages.desktop.eventRequired" }) : null,
            startsAt: (value) => (!value ? intl.formatMessage({ id: "pages.desktop.eventRequired" }) : null),
        },
    })

    const closeEventModal = () => {
        setEventOpen(false)
        setEditingEventId(null)
        eventForm.reset()
    }

    const openCreateEvent = () => {
        setEditingEventId(null)
        eventForm.setValues({
            title: "",
            description: "",
            startsAt: null,
            time: "12:00",
            location: "",
            type: "MEETING",
            programCode: curatorMe?.programs?.[0] || "",
        })
        setEventOpen(true)
    }

    const openEditEvent = (event: PortalEventDto) => {
        const start = dayjs(event.startsAt)
        setEditingEventId(event.id)
        eventForm.setValues({
            title: event.title,
            description: event.description || "",
            startsAt: start.toDate(),
            time: start.format("HH:mm"),
            location: event.location || "",
            type: event.type,
            programCode: event.programCode || curatorMe?.programs?.[0] || "",
        })
        setEventOpen(true)
    }

    const buildEventPayload = (): PortalEventWriteRequest | null => {
        const result = eventForm.validate()
        if (result.hasErrors || !eventForm.values.startsAt) return null
        return {
            title: eventForm.values.title.trim(),
            description: eventForm.values.description.trim() || null,
            startsAt: dayjs(eventForm.values.startsAt)
                .hour(Number((eventForm.values.time || "12:00").split(":")[0] || 12))
                .minute(Number((eventForm.values.time || "12:00").split(":")[1] || 0))
                .second(0)
                .toISOString(),
            location: normalizeEventLocation(eventForm.values.location) || null,
            type: eventForm.values.type,
            programCode: eventForm.values.programCode || curatorMe?.programs?.[0] || null,
        }
    }

    const { mutate: createEvent, isPending: creatingEvent } = useMutation({
        mutationFn: PortalEventApiService.create,
        onSuccess: () => {
            notifications.show(
                SuccessNotification(
                    <Text size="sm">
                        <FormattedMessage id="pages.desktop.eventCreated" />
                    </Text>,
                    null
                )
            )
            closeEventModal()
            queryClient.invalidateQueries({ queryKey: ["portal-events"] })
        },
    })

    const { mutate: updateEvent, isPending: updatingEvent } = useMutation({
        mutationFn: ({ id, payload }: { id: string; payload: PortalEventWriteRequest }) =>
            PortalEventApiService.update(id, payload),
        onSuccess: () => {
            notifications.show(
                SuccessNotification(
                    <Text size="sm">
                        <FormattedMessage id="pages.desktop.eventUpdated" />
                    </Text>,
                    null
                )
            )
            closeEventModal()
            queryClient.invalidateQueries({ queryKey: ["portal-events"] })
        },
    })

    const firstName =
        (user?.fullName || (user as { name?: string } | null)?.name || "")
            .trim()
            .split(/\s+/)[0] || ""
    const todayLabel = dayjs().format("dddd, D MMMM YYYY")

    return (
        <Flex className={classes.root} direction="column" data-tour-id="desktop-root">
            <div className={classes.header}>
                <div>
                    <Title order={1} className={classes.title}>
                        <FormattedMessage
                            id="pages.desktop.greeting"
                            values={{ name: firstName || intl.formatMessage({ id: "pages.desktop.title" }) }}
                        />
                    </Title>
                    <Text className={classes.subtitle}>{todayLabel}</Text>
                </div>
                <Button
                    color="ocean.7"
                    leftSection={<IconPlus size={16} />}
                    onClick={() => navigate("/report/create")}
                    data-tour-id="desktop-new-report"
                >
                    <FormattedMessage id="pages.my-reports.new-report" />
                </Button>
            </div>

            <div className={classes.grid}>
                <section className={`${classes.card} ${classes.tasksCard}`} data-tour-id="desktop-tasks">
                    <div className={classes.splitPane}>
                        <div
                            className={classes.splitHalf}
                            data-tour-id={isAdminDesktop ? "desktop-review-half" : "desktop-tasks-half"}
                        >
                            <div className={classes.cardHeader}>
                                <Title order={2} className={classes.cardTitle}>
                                    <FormattedMessage
                                        id={
                                            isAdminDesktop
                                                ? "pages.desktop.review"
                                                : "pages.desktop.tasks"
                                        }
                                    />
                                </Title>
                                <Link
                                    className={classes.cardLink}
                                    to={isAdminDesktop ? "/reports/review" : "/tasks"}
                                >
                                    <FormattedMessage
                                        id={
                                            isAdminDesktop
                                                ? "pages.desktop.openReview"
                                                : "pages.desktop.openBoard"
                                        }
                                    />
                                </Link>
                            </div>
                            <div className={classes.listScroll}>
                                {isAdminDesktop ? (
                                    <>
                                        {reviewReports.length === 0 && (
                                            <Text className={classes.empty}>
                                                <FormattedMessage id="pages.desktop.reviewEmpty" />
                                            </Text>
                                        )}
                                        {reviewReports.map((report) => {
                                            const volunteer =
                                                (report.user && users[report.user]) ||
                                                defaultUser(report.user || "")
                                            const program = programs.find((p) => p.code === report.program)
                                            return (
                                                <button
                                                    key={report.id}
                                                    type="button"
                                                    className={`${classes.row} ${classes.rowNew}`}
                                                    onClick={() => navigate(`/report/${report.id}`)}
                                                >
                                                    <div className={classes.rowBody}>
                                                        <Text fw={600} lineClamp={1}>
                                                            {volunteer.fullName || report.user || "—"}
                                                        </Text>
                                                        <Text className={classes.rowMeta} lineClamp={1}>
                                                            {program
                                                                ? getLocalizedName(program, intl.locale)
                                                                : report.program || "—"}
                                                            {" · "}
                                                            {getSpentTimeFromReport(report, intl)}
                                                        </Text>
                                                    </div>
                                                    <Badge color="blue" variant="light" radius="md" size="sm">
                                                        <FormattedMessage id="common.report-status.CREATED" />
                                                    </Badge>
                                                </button>
                                            )
                                        })}
                                    </>
                                ) : (
                                    <>
                                        {myTasks.length === 0 && (
                                            <Text className={classes.empty}>
                                                <FormattedMessage id="pages.desktop.tasksEmpty" />
                                            </Text>
                                        )}
                                        {myTasks.map((task) => {
                                            const status = String(task.status).toUpperCase()
                                            const isNew =
                                                status === "TODO" ||
                                                dayjs().diff(dayjs(task.createTime), "hour") < 48
                                            return (
                                                <button
                                                    key={task.id}
                                                    type="button"
                                                    className={`${classes.row} ${isNew ? classes.rowNew : ""}`}
                                                    onClick={() => navigate("/tasks")}
                                                >
                                                    <div className={classes.rowBody}>
                                                        <Text fw={600} lineClamp={1}>
                                                            {task.title}
                                                        </Text>
                                                        <Text className={classes.rowMeta} lineClamp={1}>
                                                            {task.customerName || task.customer || "—"}
                                                            {task.dueDate
                                                                ? ` · ${dayjs(task.dueDate).format("DD MMM")}`
                                                                : ""}
                                                        </Text>
                                                    </div>
                                                    <Badge
                                                        color={STATUS_COLOR[status] || "gray"}
                                                        variant="light"
                                                        radius="md"
                                                        size="sm"
                                                    >
                                                        <FormattedMessage
                                                            id={`pages.tasks.status.${status}`}
                                                            defaultMessage={String(task.status)}
                                                        />
                                                    </Badge>
                                                </button>
                                            )
                                        })}
                                    </>
                                )}
                            </div>
                        </div>

                        <div className={classes.splitDivider} aria-hidden />

                        <div
                            className={`${classes.splitHalf} ${yearReviewReady ? classes.pointsHalfFestive : ""}`}
                            data-tour-id="desktop-points-half"
                        >
                            <div className={classes.cardHeader}>
                                <Title order={2} className={classes.cardTitle}>
                                    <FormattedMessage id="pages.desktop.points" />
                                </Title>
                                <Link className={classes.cardLink} to="/achievements">
                                    <FormattedMessage id="pages.desktop.openPoints" />
                                </Link>
                            </div>
                            {yearReviewReady && (
                                <button
                                    type="button"
                                    className={classes.yearReviewStrip}
                                    onClick={() => navigate(`/my/year-review/${reviewYear}`)}
                                >
                                    <span className={classes.yearReviewStripText}>
                                        <span className={classes.yearReviewStripTitle}>
                                            <FormattedMessage
                                                id="pages.desktop.yearReviewTitle"
                                                values={{ year: reviewYear }}
                                            />
                                        </span>
                                        <span className={classes.yearReviewStripHint}>
                                            <FormattedMessage id="pages.desktop.yearReviewHint" />
                                        </span>
                                    </span>
                                    <span className={classes.yearReviewStripCta}>
                                        <FormattedMessage id="pages.desktop.yearReviewOpen" />
                                    </span>
                                </button>
                            )}
                            <button
                                type="button"
                                className={classes.pointsBody}
                                onClick={() => navigate("/achievements")}
                            >
                                <div className={classes.pointsBalance}>
                                    <Text className={classes.pointsValue}>
                                        {achievements?.balance ?? "—"}
                                    </Text>
                                    <Text className={classes.pointsUnit}>
                                        <FormattedMessage id="pages.desktop.pointsUnit" />
                                    </Text>
                                </div>
                                <div className={classes.pointsMetaRow}>
                                    <Text className={classes.pointsMeta}>
                                        <FormattedMessage
                                            id="pages.desktop.pointsMonth"
                                            values={{ points: monthEarned }}
                                        />
                                    </Text>
                                    <Text className={classes.pointsMeta}>
                                        <FormattedMessage
                                            id="pages.desktop.pointsBadges"
                                            values={{
                                                unlocked: achievements?.unlockedCount ?? 0,
                                                total: achievements?.totalCount ?? 0,
                                            }}
                                        />
                                    </Text>
                                </div>
                                {unlockedBadges.length > 0 ? (
                                    <div className={classes.badgeDots} aria-hidden>
                                        {unlockedBadges.map((badge) => (
                                            <span
                                                key={badge.id}
                                                className={classes.badgeDot}
                                                title={badge.title}
                                            />
                                        ))}
                                    </div>
                                ) : (
                                    <Text className={classes.empty}>
                                        <FormattedMessage id="pages.desktop.pointsEmpty" />
                                    </Text>
                                )}
                            </button>
                        </div>
                    </div>
                </section>

                <section className={`${classes.card} ${classes.messagesCard}`} data-tour-id="desktop-messages">
                    <div className={classes.cardHeader}>
                        <Title order={2} className={classes.cardTitle}>
                            <FormattedMessage id="pages.desktop.messages" />
                        </Title>
                        <Link className={classes.cardLink} to="/messages">
                            <FormattedMessage id="pages.desktop.allMessages" />
                        </Link>
                    </div>
                    <div className={classes.listScroll}>
                        {recentMessages.length === 0 && (
                            <Text className={classes.empty}>
                                <FormattedMessage id="pages.messages.empty" />
                            </Text>
                        )}
                        {recentMessages.map((item) => {
                            const login =
                                item.counterpart || item.createdBy || item.recipient || ""
                            const person = login ? users[login] : undefined
                            const name =
                                item.counterpartName ||
                                item.recipientName ||
                                person?.fullName ||
                                item.counterpart ||
                                item.recipient ||
                                item.createdBy ||
                                "—"
                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    className={`${classes.row} ${classes.messageRow}`}
                                    onClick={() => navigate(openInboxThread(item))}
                                >
                                    <Avatar
                                        radius="xl"
                                        size={42}
                                        color="initials"
                                        name={name}
                                        src={person?.avatar?.link}
                                    />
                                    <div className={classes.rowBody}>
                                        <div className={classes.messageHead}>
                                            <Text className={classes.messageName} lineClamp={1}>
                                                {name}
                                            </Text>
                                            <Text className={classes.messageTime}>
                                                {dayjs(item.createTime).format("DD.MM HH:mm")}
                                            </Text>
                                        </div>
                                        <Text className={classes.messageSubject} lineClamp={1}>
                                            {item.subject}
                                        </Text>
                                        <Text className={classes.rowMeta} lineClamp={2}>
                                            {item.lastBody || "—"}
                                        </Text>
                                    </div>
                                    {item.unread ? <span className={classes.unreadDot} /> : null}
                                </button>
                            )
                        })}
                    </div>
                </section>

                <section className={`${classes.card} ${classes.reportsCard}`} data-tour-id="desktop-reports">
                    <div className={classes.cardHeader}>
                        {isAdminDesktop ? (
                            <div className={classes.tabs}>
                                <button
                                    type="button"
                                    className={`${classes.tab} ${reportsTab === "new" ? classes.tabActive : ""}`}
                                    onClick={() => setReportsTab("new")}
                                >
                                    <FormattedMessage id="pages.desktop.reportsNew" />
                                    {(newReportsResponse.page?.totalElements ?? 0) > 0 && (
                                        <span className={classes.tabCount}>{newReportsResponse.page.totalElements}</span>
                                    )}
                                </button>
                                <button
                                    type="button"
                                    className={`${classes.tab} ${reportsTab === "all" ? classes.tabActive : ""}`}
                                    onClick={() => setReportsTab("all")}
                                >
                                    <FormattedMessage id="pages.desktop.reportsAdmin" />
                                </button>
                                {canViewApplications && (
                                    <button
                                        type="button"
                                        className={`${classes.tab} ${reportsTab === "prolongations" ? classes.tabActive : ""}`}
                                        onClick={() => setReportsTab("prolongations")}
                                    >
                                        <FormattedMessage id="pages.desktop.prolongations" />
                                        {prolongations.length > 0 && (
                                            <span className={classes.tabCount}>{prolongations.length}</span>
                                        )}
                                    </button>
                                )}
                            </div>
                        ) : (
                            <Title order={2} className={classes.cardTitle}>
                                <FormattedMessage id="pages.desktop.reports" />
                            </Title>
                        )}
                        <Link
                            className={classes.cardLink}
                            to={
                                reportsTab === "prolongations"
                                    ? "/applications"
                                    : isAdminDesktop
                                      ? reportsTab === "new"
                                          ? "/reports/review"
                                          : "/reports"
                                      : "/reports/personal"
                            }
                        >
                            <FormattedMessage
                                id={
                                    reportsTab === "prolongations"
                                        ? "pages.desktop.allApplications"
                                        : isAdminDesktop
                                          ? reportsTab === "new"
                                              ? "pages.desktop.openReview"
                                              : "pages.desktop.allReportsAdmin"
                                          : "pages.desktop.allReports"
                                }
                            />
                        </Link>
                    </div>
                    <div className={classes.listScroll}>
                        {isAdminDesktop && reportsTab === "prolongations" && prolongations.length === 0 && (
                            <Text className={classes.empty}>
                                <FormattedMessage id="pages.desktop.prolongationsEmpty" />
                            </Text>
                        )}
                        {isAdminDesktop &&
                            reportsTab === "prolongations" &&
                            prolongations.map((application) => (
                                <div
                                    key={application.id}
                                    className={classes.row}
                                    role="link"
                                    onClick={() => navigate(`/application/${application.id}`)}
                                >
                                    <div className={classes.rowBody}>
                                        <Text className={classes.messageName} lineClamp={1}>
                                            {application.name}
                                        </Text>
                                        <Text className={classes.rowMeta} lineClamp={1}>
                                            {application.email}
                                            {" · "}
                                            <FormattedMessage
                                                id={`common.application-status.${application.status}`}
                                            />
                                            {application.created
                                                ? ` · ${dayjs(application.created).format("DD MMM YYYY")}`
                                                : ""}
                                        </Text>
                                    </div>
                                    {application.email && (
                                        <Link
                                            className={classes.cardLink}
                                            to={`/volunteers/heatmap?search=${encodeURIComponent(application.email)}`}
                                            onClick={(event) => event.stopPropagation()}
                                        >
                                            <FormattedMessage id="pages.profile.openHeatmap" />
                                        </Link>
                                    )}
                                </div>
                            ))}
                        {reportsTab !== "prolongations" &&
                            (isAdminDesktop && reportsTab === "new" ? newReports : reports).length === 0 && (
                            <Text className={classes.empty}>
                                <FormattedMessage
                                    id={
                                        isAdminDesktop && reportsTab === "new"
                                            ? "pages.desktop.reportsNewEmpty"
                                            : "pages.my-reports.empty-reports"
                                    }
                                />
                            </Text>
                        )}
                        {reportsTab !== "prolongations" &&
                            (isAdminDesktop && reportsTab === "new" ? newReports : reports).map((report) => {
                            const creator =
                                (report.user && users[report.user]) || user || defaultUser(report.user || "")
                            const program = programs.find((p) => p.code === report.program)
                            const project = projects.find((p) => p.code === report.project)
                            return (
                                <ReportCard
                                    key={report.id}
                                    report={report}
                                    creator={creator}
                                    moderator={
                                        report.moderator
                                            ? users[report.moderator] || defaultUser(report.moderator)
                                            : null
                                    }
                                    programName={
                                        program
                                            ? getLocalizedName(program, intl.locale)
                                            : intl.formatMessage({ id: "pages.user-list.no-program" })
                                    }
                                    projectName={
                                        project
                                            ? getLocalizedName(project, intl.locale)
                                            : intl.formatMessage({ id: "pages.user-list.no-project" })
                                    }
                                    currentUser={user}
                                    hideVolunteer={!isAdminDesktop}
                                    onOpen={() => navigate(`/report/${report.id}`)}
                                />
                            )
                        })}
                    </div>
                </section>

                <div className={classes.eventsSlot} data-tour-id="desktop-events">
                    <DesktopEventsPanel
                        events={events}
                        canManage={canManageEvents}
                        onAdd={openCreateEvent}
                        onEdit={openEditEvent}
                        onView={setViewingEvent}
                    />
                </div>

                <section className={classes.heatmap}>
                    <CurrentUserHeatmap compact />
                </section>
            </div>

            <Modal
                opened={!!viewingEvent}
                onClose={() => setViewingEvent(null)}
                title={viewingEvent?.title || ""}
            >
                {viewingEvent && (
                    <Flex direction="column" gap="sm">
                        <Badge
                            color={
                                viewingEvent.type === "SUBBOTNIK"
                                    ? "teal"
                                    : viewingEvent.type === "CALL"
                                      ? "blue"
                                      : viewingEvent.type === "MEETING"
                                        ? "violet"
                                        : viewingEvent.type === "LECTURE"
                                          ? "cyan"
                                          : "gray"
                            }
                            variant="light"
                            w="fit-content"
                        >
                            <FormattedMessage
                                id={`pages.desktop.eventType.${viewingEvent.type}`}
                                defaultMessage={viewingEvent.type}
                            />
                        </Badge>
                        <Text size="sm" fw={600}>
                            {dayjs(viewingEvent.startsAt).format("D MMMM YYYY, HH:mm")}
                        </Text>
                        {(ekomapaLocationLabel(viewingEvent.location) || viewingEvent.location) && (
                            <div>
                                <Text size="xs" c="dimmed">
                                    <FormattedMessage id="pages.desktop.eventWhere" />
                                </Text>
                                {viewingEvent.location &&
                                (/^https?:\/\//i.test(viewingEvent.location) ||
                                    isEkomapaMapUrl(viewingEvent.location)) ? (
                                    <a
                                        href={
                                            viewingEvent.location.startsWith("http")
                                                ? viewingEvent.location
                                                : `https://${viewingEvent.location}`
                                        }
                                        target="_blank"
                                        rel="noreferrer"
                                    >
                                        {ekomapaLocationLabel(viewingEvent.location) ||
                                            viewingEvent.location}
                                    </a>
                                ) : (
                                    <Text size="sm">
                                        {ekomapaLocationLabel(viewingEvent.location) ||
                                            viewingEvent.location}
                                    </Text>
                                )}
                            </div>
                        )}
                        {viewingEvent.description ? (
                            <Text size="sm" style={{ whiteSpace: "pre-wrap" }}>
                                {viewingEvent.description}
                            </Text>
                        ) : (
                            <Text size="sm" c="dimmed">
                                <FormattedMessage id="pages.desktop.eventNoDescription" />
                            </Text>
                        )}
                        {canManageEvents && (
                            <Button
                                variant="light"
                                onClick={() => {
                                    const event = viewingEvent
                                    setViewingEvent(null)
                                    openEditEvent(event)
                                }}
                            >
                                <FormattedMessage id="pages.desktop.editEvent" />
                            </Button>
                        )}
                    </Flex>
                )}
            </Modal>

            <Modal
                opened={eventOpen}
                onClose={closeEventModal}
                title={
                    <FormattedMessage
                        id={editingEventId ? "pages.desktop.editEvent" : "pages.desktop.addEvent"}
                    />
                }
            >
                <Flex direction="column" gap="sm">
                    <TextInput
                        label={<FormattedMessage id="pages.desktop.eventTitle" />}
                        {...eventForm.getInputProps("title")}
                    />
                    <Select
                        label={<FormattedMessage id="pages.desktop.eventTypeLabel" />}
                        data={[
                            { value: "CALL", label: intl.formatMessage({ id: "pages.desktop.eventType.CALL" }) },
                            {
                                value: "SUBBOTNIK",
                                label: intl.formatMessage({ id: "pages.desktop.eventType.SUBBOTNIK" }),
                            },
                            {
                                value: "MEETING",
                                label: intl.formatMessage({ id: "pages.desktop.eventType.MEETING" }),
                            },
                            {
                                value: "LECTURE",
                                label: intl.formatMessage({ id: "pages.desktop.eventType.LECTURE" }),
                            },
                            { value: "OTHER", label: intl.formatMessage({ id: "pages.desktop.eventType.OTHER" }) },
                        ]}
                        {...eventForm.getInputProps("type")}
                    />
                    <DateInput
                        label={<FormattedMessage id="pages.desktop.eventWhen" />}
                        valueFormat="DD.MM.YYYY"
                        {...eventForm.getInputProps("startsAt")}
                    />
                    <TextInput
                        label={<FormattedMessage id="pages.desktop.eventTime" />}
                        placeholder="14:00"
                        value={eventForm.values.time}
                        onChange={(e) => eventForm.setFieldValue("time", e.currentTarget.value)}
                    />
                    <TextInput
                        label={<FormattedMessage id="pages.desktop.eventWhere" />}
                        description={<FormattedMessage id="pages.desktop.eventWhereHint" />}
                        placeholder="EKO-237  или  https://ekomapa.rs/map?trash_point=237"
                        rightSection={
                            <a
                                href="https://ekomapa.rs/map"
                                target="_blank"
                                rel="noreferrer"
                                title={intl.formatMessage({ id: "pages.desktop.openEkomapa" })}
                                style={{ display: "flex", color: "var(--portal-accent)" }}
                            >
                                <IconExternalLink size={16} />
                            </a>
                        }
                        {...eventForm.getInputProps("location")}
                        onBlur={(e) => {
                            eventForm.getInputProps("location").onBlur?.(e)
                            const next = normalizeEventLocation(e.currentTarget.value)
                            if (next !== e.currentTarget.value) {
                                eventForm.setFieldValue("location", next)
                            }
                        }}
                    />
                    {isEkomapaMapUrl(eventForm.values.location) && (
                        <Text size="xs" c="dimmed">
                            <FormattedMessage
                                id="pages.desktop.eventWhereResolved"
                                values={{
                                    code: ekomapaLocationLabel(eventForm.values.location) || "",
                                }}
                            />
                        </Text>
                    )}
                    <Textarea
                        label={<FormattedMessage id="pages.desktop.eventDescription" />}
                        minRows={3}
                        {...eventForm.getInputProps("description")}
                    />
                    <Button
                        loading={creatingEvent || updatingEvent}
                        onClick={() => {
                            const payload = buildEventPayload()
                            if (!payload) return
                            if (editingEventId) {
                                updateEvent({ id: editingEventId, payload })
                            } else {
                                createEvent(payload)
                            }
                        }}
                    >
                        <FormattedMessage id="pages.desktop.saveEvent" />
                    </Button>
                </Flex>
            </Modal>
        </Flex>
    )
}

export default DesktopPage
