import { Badge, Flex, Input, Pagination, Skeleton, Switch, Text } from "@mantine/core"
import { ApplicationDto, PageRequest } from "@rds-network/portal-api-axios"
import { useQuery } from "@tanstack/react-query"
import dayjs from "dayjs"
import React, { useContext, useEffect, useMemo, useState } from "react"
import { FormattedMessage, useIntl } from "react-intl"
import { Link, useNavigate, useSearchParams } from "react-router"
import { UserContext } from "src/app/providers/UserContext"
import { allowedRoles } from "src/pages/applications/lib/roles"
import { PrivateApplicationApiService } from "src/shared/api/applications/PrivateApplicationApiService"
import { resolveUsers } from "src/shared/api/user/UserApiService"
import { setDocumentTitleByLocale } from "src/shared/hooks/useDocumentTitle"
import { ApplicationStatus, getApplicationStatusColor } from "src/shared/user/applications"
import { hasPermission } from "src/shared/user/roles"
import classes from "./ApplicationInteractionsPage.module.scss"

const PAGE_SIZE = 25
const DENIED_SCAN = 500

export const ApplicationInteractionsPage = () => {
    setDocumentTitleByLocale("pages.applications.interactions-title")
    const { user } = useContext(UserContext)
    const navigate = useNavigate()
    const intl = useIntl()
    const [searchParams, setSearchParams] = useSearchParams()
    const searchFromUrl = searchParams.get("search") || ""
    const onlyDenied = searchParams.get("denied") === "true"
    const requestedPage = Number(searchParams.get("page") || "1")
    const pageIndex = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage - 1 : 0
    const [searchQuery, setSearchQuery] = useState(searchFromUrl)

    useEffect(() => {
        setSearchQuery(searchFromUrl)
    }, [searchFromUrl])

    useEffect(() => {
        if (searchQuery.trim() === searchFromUrl) return
        const handler = setTimeout(() => {
            setSearchParams((previous) => {
                const params = new URLSearchParams(previous)
                if (searchQuery.trim()) params.set("search", searchQuery.trim())
                else params.delete("search")
                params.delete("page")
                return params
            })
        }, 400)
        return () => clearTimeout(handler)
    }, [searchQuery, searchFromUrl, setSearchParams])

    if (!hasPermission(user, allowedRoles)) {
        navigate("/unauthorized")
    }

    const pageRequest: PageRequest = {
        pageNumber: onlyDenied ? 0 : pageIndex,
        pageSize: onlyDenied ? DENIED_SCAN : PAGE_SIZE,
        sort: ["created;desc"],
    }

    const { data, isFetching } = useQuery({
        queryKey: ["application-interactions", searchFromUrl, pageRequest.pageNumber, pageRequest.pageSize, onlyDenied],
        queryFn: () =>
            PrivateApplicationApiService.getApplications(pageRequest, searchFromUrl, { showCompleted: true }).then(
                (response) => response.data
            ),
    })

    const applications = data?.content ?? []
    const withReason = useMemo(
        () => applications.filter((item) => !!item.refuseReason?.trim()),
        [applications]
    )
    const visible = onlyDenied ? withReason : applications
    const noteLogins = visible.flatMap((item) => (item.notes || []).map((note) => note.createdBy))
    const { data: users = {} } = resolveUsers(noteLogins)

    const totalPages = onlyDenied ? 1 : Math.max(1, data?.page.totalPages || 1)
    const currentPage = onlyDenied ? 1 : (data?.page.pageNumber || 0) + 1

    const setDenied = (checked: boolean) => {
        setSearchParams((previous) => {
            const params = new URLSearchParams(previous)
            if (checked) params.set("denied", "true")
            else params.delete("denied")
            params.delete("page")
            return params
        })
    }

    return (
        <Flex className={classes.root} direction="column" gap="lg">
            <div>
                <Text className={classes.title} variant="gradient">
                    <FormattedMessage id="pages.applications.interactions-title" />
                </Text>
                <Text size="sm" c="dimmed" mt={6} maw={720}>
                    <FormattedMessage id="pages.applications.interactions-lead" />
                </Text>
            </div>

            <Flex className={classes.filters} gap="md" align="center" wrap="wrap">
                <Input
                    aria-label={intl.formatMessage({ id: "pages.applications.search" })}
                    placeholder={intl.formatMessage({ id: "pages.applications.search" })}
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.currentTarget.value)}
                    className={classes.search}
                />
                <Switch
                    label={<FormattedMessage id="pages.applications.interactions-only-denied" />}
                    checked={onlyDenied}
                    onChange={(event) => setDenied(event.currentTarget.checked)}
                />
                {onlyDenied && (data?.page.totalElements || 0) > DENIED_SCAN && (
                    <Text size="xs" c="dimmed">
                        <FormattedMessage id="pages.applications.interactions-scan" />
                    </Text>
                )}
            </Flex>

            {isFetching && visible.length === 0 ? (
                <Flex direction="column" gap="md">
                    <Skeleton height={140} radius="md" />
                    <Skeleton height={140} radius="md" />
                </Flex>
            ) : visible.length === 0 ? (
                <Text c="dimmed">
                    <FormattedMessage id="pages.applications.interactions-empty" />
                </Text>
            ) : (
                <Flex direction="column" gap="md">
                    {visible.map((application) => (
                        <InteractionCard key={application.id} application={application} users={users} />
                    ))}
                </Flex>
            )}

            {totalPages > 1 && (
                <Pagination
                    total={totalPages}
                    value={currentPage}
                    onChange={(page) => {
                        setSearchParams((previous) => {
                            const params = new URLSearchParams(previous)
                            if (page > 1) params.set("page", String(page))
                            else params.delete("page")
                            return params
                        })
                    }}
                />
            )}
        </Flex>
    )
}

const InteractionCard = ({
    application,
    users,
}: {
    application: ApplicationDto
    users: Record<string, { fullName?: string }>
}) => {
    const notes = [...(application.notes || [])].sort(
        (a, b) => dayjs(b.createTime || 0).valueOf() - dayjs(a.createTime || 0).valueOf()
    )
    const reason = application.refuseReason?.trim()

    return (
        <article className={classes.card}>
            <Flex className={classes.cardTop} align="center" gap="sm" wrap="wrap">
                <Badge color={getApplicationStatusColor(application.status || "")} variant="light" radius="md">
                    <FormattedMessage id={`common.application-status.${application.status || ApplicationStatus.CREATED}`} />
                </Badge>
                <Text size="sm" c="dimmed">
                    {dayjs(application.created).format("DD MMM YYYY")}
                </Text>
                <Link className={classes.open} to={`/application/${application.id}`}>
                    <FormattedMessage id="pages.applications.interactions-open" />
                </Link>
            </Flex>
            <Text fw={700}>{application.name}</Text>
            <Text size="sm" c="dimmed">
                {application.email}
            </Text>

            <div className={classes.columns}>
                <section>
                    <Text size="xs" c="dimmed" fw={600} mb={6} tt="uppercase">
                        <FormattedMessage id="pages.applications.notes" />
                    </Text>
                    {notes.length === 0 ? (
                        <Text size="sm" c="dimmed">
                            <FormattedMessage id="pages.applications.interactions-none" />
                        </Text>
                    ) : (
                        <Flex direction="column" gap={8}>
                            {notes.map((note) => (
                                <div key={note.id}>
                                    <Text size="xs" c="dimmed">
                                        {[
                                            (note.createdBy && users[note.createdBy]?.fullName) || note.createdBy,
                                            note.createTime && dayjs(note.createTime).format("DD MMM YYYY, HH:mm"),
                                        ]
                                            .filter(Boolean)
                                            .join(" · ")}
                                    </Text>
                                    <Text size="sm" className={classes.noteText}>
                                        {note.text}
                                    </Text>
                                </div>
                            ))}
                        </Flex>
                    )}
                </section>
                <section className={reason ? classes.reason : classes.reasonEmpty}>
                    <Text size="xs" c="dimmed" fw={600} mb={6} tt="uppercase">
                        <FormattedMessage id="pages.applications.view.refuse-reason" />
                    </Text>
                    {reason ? (
                        <>
                            <Text size="sm" className={classes.noteText}>
                                {reason}
                            </Text>
                            <Text size="xs" c="dimmed" mt={6}>
                                <FormattedMessage id="pages.applications.view.refuse-reason-internal" />
                            </Text>
                        </>
                    ) : (
                        <Text size="sm" c="dimmed">
                            <FormattedMessage id="pages.applications.interactions-no-reason" />
                        </Text>
                    )}
                </section>
            </div>
        </article>
    )
}

export default ApplicationInteractionsPage
