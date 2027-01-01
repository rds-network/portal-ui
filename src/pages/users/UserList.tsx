import {
    Avatar,
    Badge,
    Button,
    CloseButton,
    Collapse,
    Flex,
    Input,
    Pagination,
    Paper,
    Switch,
    Table,
    Text,
    Title,
} from "@mantine/core"
import { useMediaQuery } from "@mantine/hooks"
import { ContractDto, PageRequest, UserSearchFilter } from "@rds-network/portal-api-axios"
import {
    IconDownload,
    IconFilterEdit,
    IconFilterOff,
    IconPencil,
    IconPlus,
    IconSearch,
    IconUfo,
} from "@tabler/icons-react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import dayjs from "dayjs"
import React, { useContext, useEffect, useState } from "react"
import { FormattedMessage } from "react-intl"
import { useNavigate, useSearchParams } from "react-router"
import { UserContext } from "src/app/providers/UserContext"
import { defaultFilter, defaultPage, defaultPageResponse } from "src/pages/users/lib/defaults"
import { allowedRoles } from "src/pages/users/lib/roles"
import { UserMenu } from "src/pages/users/userMenu/UserMenu"
import { VolunteersDashboard } from "src/pages/users/VolunteersDashboard"
import {
    lastSeenOf,
    reportBlockOf,
    reportControllerNameOf,
    UserAccountApiService,
    UserApiService,
} from "src/shared/api/user/UserApiService"
import { setDocumentTitleByLocale } from "src/shared/hooks/useDocumentTitle"
import { useProgramProjectFilter } from "src/shared/hooks/useProgramProjectFilter"
import { NO_PROGRAM_CODE, NO_PROJECT_CODE } from "src/shared/constants/Shared"
import { notifications } from "@mantine/notifications"
import { useIntl } from "react-intl"
import { ContractDrawer } from "src/pages/profile/contract/ContractDrawer"
import { ProgramTransferModal } from "src/pages/profile/ProgramTransferModal"
import { ProgramSelectInline } from "src/pages/profile/select/ProgramSelect"
import { ProjectSelectInline } from "src/pages/profile/select/ProjectSelect"
import { ErrorNotification } from "src/shared/notifications/ErrorNotification"
import { SuccessNotification } from "src/shared/notifications/SuccessNotification"
import { ProgramFilter, ProjectFilter } from "src/shared/ui/filter"
import { hasPermission, UserGroup } from "src/shared/user/roles"
import { locales } from "./lib/locales"
import classes from "./UserList.module.scss"
import { UserRow } from "src/pages/users/userRow/UserRow"

export const UserList = () => {
    setDocumentTitleByLocale(locales.title)

    const { user, setUser } = useContext(UserContext)
    const navigate = useNavigate()
    const queryClient = useQueryClient()
    const [searchParams, setSearchParams] = useSearchParams()

    const [search, setSearch] = useState(searchParams.get("search") || "")
    const [debouncedSearch, setDebouncedSearch] = useState(search)
    const [exportLoading, setExportLoading] = useState(false)
    const [drawerOpened, setDrawerOpened] = useState(false)
    const [selectedUserId, setSelectedUserId] = useState<number | null>(null)
    const [transferTarget, setTransferTarget] = useState<{ id: number; programCode: string } | null>(null)
    const [selectedProgram, setSelectedProgram] = useState<string | null>(searchParams.get("program") || null)
    const [selectedProject, setSelectedProject] = useState<string | null>(searchParams.get("project") || null)
    const showDeactivated = searchParams.get("deactivated") === "1"
    const onlyReportBlocked = searchParams.get("reportBlocked") === "1"

    const baseFilter: UserSearchFilter = showDeactivated ? {} : { ...defaultFilter, onlyActive: true }
    // reportBlocked ещё не в сгенерированном UserSearchFilter — бэкенд принимает поле как есть.
    const filter: UserSearchFilter = onlyReportBlocked
        ? ({ ...baseFilter, reportBlocked: true } as UserSearchFilter)
        : baseFilter

    const { programs, projects, visiblePrograms, visibleProjects } = useProgramProjectFilter(
        selectedProgram,
        selectedProject
    )

    const handleProgramChange = (newProgram: string | null) => {
        const programChanged = newProgram !== selectedProgram

        setSelectedProgram(newProgram)

        let nextProject = selectedProject

        if (programChanged) {
            nextProject = null
            setSelectedProject(null)

            setPageRequest((prev) => ({ ...prev, pageNumber: 0 }))
        }

        const pageNumber = programChanged ? 0 : pageRequest.pageNumber || 0
        updateUrlParams(debouncedSearch, newProgram, nextProject, pageNumber, showDeactivated)
    }

    const handleProjectChange = (newProject: string | null) => {
        const projectChanged = newProject !== selectedProject
        let nextProgram = selectedProgram

        if (newProject && newProject !== NO_PROJECT_CODE) {
            const project =
                visibleProjects.find((p) => p.code === newProject) ?? projects.find((p) => p.code === newProject)

            if (project) {
                const owningProgramCode =
                    project.programCode ?? programs.find((pr) => (pr.projectCodes ?? []).includes(project.code))?.code

                if (owningProgramCode) {
                    nextProgram = owningProgramCode.toUpperCase()
                }
            }
        }

        setSelectedProject(newProject)
        setSelectedProgram(nextProgram)

        if (projectChanged) {
            setPageRequest((prev) => ({ ...prev, pageNumber: 0 }))
        }

        const pageNumber = projectChanged ? 0 : pageRequest.pageNumber || 0
        updateUrlParams(debouncedSearch, nextProgram, newProject, pageNumber, showDeactivated)
    }

    const isMobile = useMediaQuery("(max-width: 1360px)")
    const [filtersOpened, setFiltersOpened] = useState(false)

    const [pageRequest, setPageRequest] = useState<PageRequest>({
        ...defaultPage,
        pageNumber: Math.max(0, parseInt(searchParams.get("page") || "1") - 1),
        pageSize: isMobile ? 10 : 25,
    })

    // Ref для скролла к началу списка
    const listStartRef = React.useRef<HTMLDivElement>(null)

    const intl = useIntl()

    useEffect(() => {
        const savedState = localStorage.getItem("userListState")
        const currentSearch = window.location.search

        const isFromProfile = currentSearch === "" || currentSearch === "?"

        if (savedState && isFromProfile && savedState !== currentSearch) {
            localStorage.removeItem("userListState")
            window.history.replaceState(null, "", "/users" + savedState)
            window.location.reload()
        } else if (!isFromProfile) {
            localStorage.removeItem("userListState")
        }
    }, [])

    // Функция для синхронизации состояния с URL параметрами
    const syncStateFromUrl = () => {
        const urlSearch = searchParams.get("search") || ""
        const urlProgram = searchParams.get("program") || null
        const urlProject = searchParams.get("project") || null
        const urlPageFromUser = parseInt(searchParams.get("page") || "1")
        const urlPage = urlPageFromUser > 0 ? urlPageFromUser - 1 : 0

        setSearch(urlSearch)
        setDebouncedSearch(urlSearch)
        setSelectedProgram(urlProgram)
        setSelectedProject(urlProject)
        setPageRequest((prev) => ({ ...prev, pageNumber: urlPage }))
    }

    // Эффект для обработки навигации назад/вперед браузера
    useEffect(() => {
        const handlePopState = () => {
            syncStateFromUrl()
        }

        window.addEventListener("popstate", handlePopState)
        return () => window.removeEventListener("popstate", handlePopState)
    }, [searchParams])

    // Функция для обновления URL параметров
    const updateUrlParams = (
        newSearch: string,
        newProgram: string | null,
        newProject: string | null,
        newPage: number = 0,
        newShowDeactivated: boolean = showDeactivated,
        newReportBlocked: boolean = onlyReportBlocked
    ) => {
        const params = new URLSearchParams()

        if (newSearch.trim()) {
            params.set("search", newSearch.trim())
        }

        if (newProgram !== null) {
            params.set("program", newProgram)
        }

        if (newProject) {
            params.set("project", newProject)
        }

        if (newShowDeactivated) {
            params.set("deactivated", "1")
        }

        if (newReportBlocked) {
            params.set("reportBlocked", "1")
        }

        if (newPage > 0) {
            const userPageNumber = newPage + 1
            params.set("page", userPageNumber.toString())
        }

        setSearchParams(params)
    }

    const canManagePrograms = () =>
        hasPermission(user, [UserGroup.ADMIN_SSO, UserGroup.ADMIN_VOLUNTEER, UserGroup.ADMIN, UserGroup.MAIN_VOLUNTEER])
    const canFirstAssignProgram = (programCode?: string | null) => canManagePrograms() && !programCode
    const canTransferProgram = (programCode?: string | null) => canManagePrograms() && !!programCode

    const canEditProject = (targetUserId: number) => {
        // Админы могут редактировать проекты всех пользователей
        // Обычные пользователи могут редактировать только свой проект
        if (hasPermission(user, [UserGroup.ADMIN_SSO, UserGroup.ADMIN_VOLUNTEER])) {
            return true
        }
        return targetUserId === user?.id
    }

    const { mutate: updateUserProgram } = useMutation({
        mutationFn: async ({ userId, program }: { userId: string; program: string | null }) => {
            if (!program) return UserAccountApiService.clearProgram(parseInt(userId))
            const response = await UserApiService.setProgram(parseInt(userId), program)
            return response.data
        },
        onSuccess: () => {
            notifications.show(
                SuccessNotification(
                    <Text size="sm">
                        <FormattedMessage id="pages.profile.profileUpdated" />
                    </Text>,
                    null
                )
            )
            queryClient.invalidateQueries({ queryKey: ["searchUsers"] })
            queryClient.invalidateQueries({ queryKey: ["volunteers-dashboard"] })
        },
        onError: () => {
            notifications.show(
                ErrorNotification(
                    <Text size="sm">
                        <FormattedMessage id="pages.profile.updateError" />
                    </Text>
                )
            )
        },
    })

    const { mutate: transferUserProgram, isPending: transferringProgram } = useMutation({
        mutationFn: async (values: {
            userId: number
            toProgramCode: string
            reason: string
            keepSecondary: boolean
        }) =>
            UserAccountApiService.transferProgram(values.userId, {
                toProgramCode: values.toProgramCode,
                reason: values.reason || null,
                keepSecondary: values.keepSecondary,
            }),
        onSuccess: () => {
            setTransferTarget(null)
            notifications.show(
                SuccessNotification(
                    <Text size="sm">
                        <FormattedMessage id="pages.profile.profileUpdated" />
                    </Text>,
                    null
                )
            )
            queryClient.invalidateQueries({ queryKey: ["searchUsers"] })
            queryClient.invalidateQueries({ queryKey: ["volunteers-dashboard"] })
        },
        onError: () => {
            notifications.show(
                ErrorNotification(
                    <Text size="sm">
                        <FormattedMessage id="pages.profile.updateError" />
                    </Text>
                )
            )
        },
    })

    const { mutate: updateUserProject } = useMutation({
        mutationFn: async ({ userId, project }: { userId: string; project: string | null }) => {
            if (!project) return UserAccountApiService.clearProject(parseInt(userId))
            const response = await UserApiService.setProject(parseInt(userId), project)
            return response.data
        },
        onSuccess: () => {
            notifications.show(
                SuccessNotification(
                    <Text size="sm">
                        <FormattedMessage id="pages.profile.profileUpdated" />
                    </Text>,
                    null
                )
            )
            queryClient.invalidateQueries({ queryKey: ["searchUsers"] })
            queryClient.invalidateQueries({ queryKey: ["volunteers-dashboard"] })
        },
        onError: () => {
            notifications.show(
                ErrorNotification(
                    <Text size="sm">
                        <FormattedMessage id="pages.profile.updateError" />
                    </Text>
                )
            )
        },
    })

    const handleExport = async () => {
        setExportLoading(true)
        try {
            let project: string | undefined = undefined
            if (selectedProject) {
                project = selectedProject === NO_PROJECT_CODE ? "" : selectedProject
            }
            const exportFilter = {
                ...filter,
                program: selectedProgram === NO_PROGRAM_CODE ? "" : selectedProgram,
                project,
            }
            const pageSize = 1000
            const firstResponse = await UserApiService.searchUsers(
                debouncedSearch,
                { pageNumber: 0, pageSize, sort: defaultPage.sort },
                exportFilter
            )
            const firstData = firstResponse.data
            const totalPages = firstData.page?.totalPages ?? 1
            const users = [...(firstData.content || [])]
            if (totalPages > 1) {
                const rest = await Promise.all(
                    Array.from({ length: totalPages - 1 }, (_, i) =>
                        UserApiService.searchUsers(
                            debouncedSearch,
                            { pageNumber: i + 1, pageSize, sort: defaultPage.sort },
                            exportFilter
                        ).then((r) => r.data.content || [])
                    )
                )
                for (const chunk of rest) users.push(...chunk)
            }

            const headers = [
                intl.formatMessage({ id: locales.exportColFullName }),
                intl.formatMessage({ id: locales.exportColContractStart }),
                intl.formatMessage({ id: locales.exportColContractEnd }),
                intl.formatMessage({ id: locales.exportColAddress }),
                intl.formatMessage({ id: locales.exportColEmail }),
            ]
            const escape = (raw: string): string => {
                const val = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw
                return `"${val.replace(/"/g, '""')}"`
            }
            const fmtDate = (d?: string) => (d ? dayjs(d).format("DD.MM.YYYY") : "")
            const csvLines = [
                headers.map(escape).join(","),
                ...users.map((u) => {
                    const contract = getLastContract(u.contracts)
                    return [
                        u.fullName,
                        fmtDate(contract?.startDate),
                        fmtDate(contract?.endDate),
                        u.address ?? "",
                        u.email,
                    ]
                        .map(escape)
                        .join(",")
                }),
            ]
            const csv = "﻿" + csvLines.join("\r\n")
            const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
            const url = URL.createObjectURL(blob)
            const a = document.createElement("a")
            a.href = url
            a.download = `volunteers_${dayjs().format("DD-MM-YYYY")}.csv`
            a.click()
            URL.revokeObjectURL(url)
        } catch {
            notifications.show(
                ErrorNotification(
                    <Text size="sm">
                        <FormattedMessage id={locales.exportError} />
                    </Text>
                )
            )
        } finally {
            setExportLoading(false)
        }
    }

    const { mutate: updateContracts } = useMutation({
        mutationFn: async ({ userId, contracts }: { userId: number; contracts: ContractDto[] }) => {
            return UserApiService.updateContracts(userId, contracts)
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["searchUsers"] })
        },
    })

    useEffect(() => {
        const handler = setTimeout(() => {
            const trimmedSearch = search.trim()
            const searchChanged = trimmedSearch !== debouncedSearch

            setDebouncedSearch(trimmedSearch)
            if (searchChanged) {
                setPageRequest((prev) => ({ ...prev, pageNumber: 0 }))
            }
        }, 500)
        return () => clearTimeout(handler)
    }, [search])

    // Эффект для обновления URL при изменении debouncedSearch
    useEffect(() => {
        updateUrlParams(debouncedSearch, selectedProgram, selectedProject, pageRequest.pageNumber || 0, showDeactivated)
    }, [debouncedSearch])

    // Эффект для обновления URL при изменении страницы
    useEffect(() => {
        const pageNumber = pageRequest.pageNumber || 0
        updateUrlParams(debouncedSearch, selectedProgram, selectedProject, pageNumber, showDeactivated)
    }, [pageRequest.pageNumber])

    // Эффект для обновления размера страницы при изменении типа устройства
    useEffect(() => {
        const newPageSize = isMobile ? 10 : 25
        if (pageRequest.pageSize !== newPageSize) {
            setPageRequest((prev) => ({ ...prev, pageSize: newPageSize }))
        }
    }, [isMobile])

    // Эффект для скролла при смене страницы в мобильной версии
    useEffect(() => {
        if (isMobile && pageRequest.pageNumber !== undefined) {
            if (listStartRef.current) {
                listStartRef.current.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                })
            } else {
                window.scrollTo({ top: 0, behavior: "smooth" })
            }
        }
    }, [pageRequest.pageNumber, isMobile])

    if (!hasPermission(user, allowedRoles)) {
        navigate("/unauthorized")
    }

    const {
        data: { content, page },
        isFetching,
    } = useQuery({
        initialData: { content: [], page: defaultPageResponse },
        queryKey: [
            "searchUsers",
            debouncedSearch,
            pageRequest,
            filter,
            selectedProgram,
            selectedProject,
            showDeactivated,
            onlyReportBlocked,
        ],
        queryFn: () => {
            let project: string | undefined = undefined
            if (selectedProject) {
                if (selectedProject === NO_PROJECT_CODE) {
                    project = "" // Пустая строка для фильтра "без проекта"
                } else {
                    project = selectedProject // Код проекта
                }
            }
            const filterWithProgram = {
                ...filter,
                program: selectedProgram === NO_PROGRAM_CODE ? "" : selectedProgram,
                project,
            }
            return UserApiService.searchUsers(debouncedSearch, pageRequest, filterWithProgram).then((response) => {
                return response.data
            })
        },
    })

    const rows = content.map((rowUser) => (
        <UserRow
            key={rowUser.id}
            user={rowUser}
            canFirstAssignProgram={canFirstAssignProgram(rowUser.program?.code)}
            canTransferProgram={canTransferProgram(rowUser.program?.code)}
            canEditProject={canEditProject}
            updateUserProgram={updateUserProgram}
            updateUserProject={updateUserProject}
            onRequestTransfer={(id, programCode) => setTransferTarget({ id, programCode })}
            intl={intl}
            navigate={navigate}
            setDrawerOpened={setDrawerOpened}
            setSelectedUserId={setSelectedUserId}
        />
    ))

    // Карточки для мобильной версии
    const cards = content.map((user) => {
        const lastContract = getLastContract(user.contracts)
        return (
            <Paper
                key={user.id}
                shadow="xs"
                p="sm"
                className={`${classes.mobileCard} ${!user.active ? classes.deactivatedCard : ""}`}
                style={{ cursor: "pointer" }}
                onClick={() => {
                    localStorage.setItem("userListState", window.location.search)
                    navigate(`/profile/${user.username}`)
                }}
            >
                <Flex align="center" columnGap={12}>
                    <Avatar size={44} src={user.avatar?.link} name={user.fullName} className={classes.avatar} />
                    <Flex direction="column" style={{ flex: 1, minWidth: 0 }}>
                        <Text fw={500} style={{ overflowWrap: "anywhere" }}>
                            {user.fullName}
                        </Text>
                        <Text size="sm" c="dimmed" truncate="end" title={user.email}>
                            {user.email}
                        </Text>
                        <Text size="xs" c="dimmed">
                            <FormattedMessage id="pages.profile.props.lastSeen" />
                            {": "}
                            {lastSeenOf(user)
                                ? dayjs(lastSeenOf(user)).format("DD MMM YYYY, HH:mm")
                                : intl.formatMessage({ id: "pages.profile.props.lastSeenNever" })}
                        </Text>
                    </Flex>
                    {!user.active && (
                        <Badge color="red" radius="md" variant="light">
                            <FormattedMessage id={locales.deactivated} />
                        </Badge>
                    )}
                    <div className={classes.menuWrapper} onClick={(e) => e.stopPropagation()}>
                        <UserMenu user={user} />
                    </div>
                </Flex>
                {(reportBlockOf(user).reportBlocked || reportControllerNameOf(user)) && (
                    <Flex mt="xs" gap={4} wrap="wrap">
                        {reportBlockOf(user).reportBlocked && (
                            <Badge size="sm" color="red" radius="md" variant="filled">
                                <FormattedMessage id={locales.reportBlockedShort} />
                            </Badge>
                        )}
                        {reportControllerNameOf(user) && (
                            <Badge size="sm" color="teal" radius="md" variant="light">
                                <FormattedMessage
                                    id={locales.reportControllerBadge}
                                    values={{ name: reportControllerNameOf(user) }}
                                />
                            </Badge>
                        )}
                    </Flex>
                )}
                <Flex mt="xs" gap={4} wrap="wrap">
                    {user.groups.map((group) => (
                        <Badge key={group} size="xs" color="blue" variant="light">
                            <FormattedMessage id={`common.roles.${group}`} />
                        </Badge>
                    ))}
                </Flex>
                <Flex mt="xs" direction="column" rowGap={6} onClick={(e) => e.stopPropagation()}>
                    <ProgramSelectInline
                        value={user.program?.code}
                        canEdit={canFirstAssignProgram(user.program?.code)}
                        locale={intl.locale}
                        onChange={(program) => {
                            updateUserProgram({ userId: String(user.id), program })
                        }}
                    />
                    {canTransferProgram(user.program?.code) && (
                        <Button
                            variant="light"
                            size="xs"
                            onClick={() =>
                                setTransferTarget({ id: user.id, programCode: user.program!.code })
                            }
                        >
                            <FormattedMessage id="pages.profile.programTransfer" />
                        </Button>
                    )}
                    <ProjectSelectInline
                        value={user.project?.code}
                        canEdit={canEditProject(user.id)}
                        locale={intl.locale}
                        onChange={(project) => {
                            updateUserProject({ userId: String(user.id), project })
                        }}
                    />
                    <Button
                        variant="light"
                        fullWidth
                        color={lastContract ? "blue" : "gray"}
                        rightSection={lastContract ? <IconPencil size={14} /> : <IconPlus size={14} />}
                        onClick={(e) => {
                            e.stopPropagation()
                            setSelectedUserId(user.id)
                            setDrawerOpened(true)
                        }}
                        size="compact-sm"
                        fw={lastContract ? undefined : 500}
                    >
                        {lastContract ? (
                            dayjs(lastContract.endDate).format("DD MMM YYYY")
                        ) : (
                            <FormattedMessage id="pages.profile.contract.button" />
                        )}
                    </Button>
                </Flex>
            </Paper>
        )
    })

    const activeFiltersCountMemo = React.useMemo(() => {
        let count = 0
        if ((debouncedSearch || "").trim()) count += 1
        if (selectedProgram !== null) count += 1
        if (selectedProject !== null) count += 1
        if (showDeactivated) count += 1
        if (onlyReportBlocked) count += 1
        return count
    }, [debouncedSearch, selectedProgram, selectedProject, showDeactivated, onlyReportBlocked])

    const resetFilters = () => {
        setSearch("")
        setDebouncedSearch("")
        setSelectedProgram(null)
        setSelectedProject(null)
        setPageRequest((prev) => ({ ...prev, pageNumber: 0 }))
        updateUrlParams("", null, null, 0, false, false)
    }

    const handleShowDeactivatedChange = () => {
        setPageRequest((prev) => ({ ...prev, pageNumber: 0 }))
        updateUrlParams(debouncedSearch, selectedProgram, selectedProject, 0, !showDeactivated)
    }

    const handleReportBlockedChange = () => {
        setPageRequest((prev) => ({ ...prev, pageNumber: 0 }))
        updateUrlParams(debouncedSearch, selectedProgram, selectedProject, 0, showDeactivated, !onlyReportBlocked)
    }

    const selectedUser = selectedUserId ? content.find((u) => u.id === selectedUserId) : null

    const searchInput = (
        <Input
            aria-label={intl.formatMessage({ id: locales.search })}
            placeholder={intl.formatMessage({ id: locales.search })}
            leftSection={<IconSearch size={18} aria-hidden="true" />}
            leftSectionPointerEvents="none"
            value={search}
            onChange={(event) => setSearch(event.currentTarget.value)}
            rightSectionPointerEvents="all"
            size="sm"
            radius="md"
            rightSection={
                <CloseButton
                    aria-label="Clear input"
                    onClick={() => setSearch("")}
                    style={{ display: search ? undefined : "none" }}
                />
            }
            className={classes.searchInput}
        />
    )

    const secondaryControls = (
        <Flex className={classes.secondaryControls}>
            <Switch
                label={<FormattedMessage id={locales.showDeactivated} />}
                checked={showDeactivated}
                onChange={handleShowDeactivatedChange}
                size="sm"
                className={classes.deactivatedSwitch}
            />
            <Switch
                label={<FormattedMessage id={locales.showReportBlocked} />}
                checked={onlyReportBlocked}
                onChange={handleReportBlockedChange}
                size="sm"
                color="red"
                className={classes.deactivatedSwitch}
            />
            <Button
                variant="light"
                size="compact-sm"
                radius="md"
                leftSection={<IconDownload size={16} aria-hidden="true" />}
                loading={exportLoading}
                onClick={handleExport}
                className={classes.exportButton}
            >
                <FormattedMessage id={locales.exportButton} />
            </Button>
            <Button
                variant="subtle"
                size="compact-sm"
                radius="md"
                leftSection={<IconFilterOff size={16} aria-hidden="true" />}
                onClick={resetFilters}
                disabled={activeFiltersCountMemo === 0 && !search}
                className={classes.resetButton}
            >
                <FormattedMessage id={locales.resetFilters} />
            </Button>
        </Flex>
    )

    return (
        <Flex className={classes.root}>
            <Flex direction="column" gap={24} miw={0}>
                <Title order={1} className={classes.title}>
                    <FormattedMessage id={locales.title} />
                </Title>

                <VolunteersDashboard
                    showDeactivated={showDeactivated}
                    activeProgram={selectedProgram}
                    activeProject={selectedProject}
                    onSelectProgram={handleProgramChange}
                    onSelectProject={handleProjectChange}
                    reportBlockedActive={onlyReportBlocked}
                    onToggleReportBlocked={handleReportBlockedChange}
                />

                <div ref={listStartRef} />
                {isMobile ? (
                    <Flex direction="column" className={classes.filterPanel}>
                        <Button
                            variant="light"
                            size="sm"
                            color="green"
                            onClick={() => setFiltersOpened((v) => !v)}
                            leftSection={<IconFilterEdit size={16} />}
                        >
                            <FormattedMessage id="common.filters" defaultMessage="Фильтры" />
                            {activeFiltersCountMemo > 0 && (
                                <Badge ml={8} size="sm" variant="light" color="blue">
                                    {activeFiltersCountMemo}
                                </Badge>
                            )}
                        </Button>
                        <Collapse in={filtersOpened} style={{ marginTop: 8 }}>
                            <Flex direction="column" gap={8}>
                                {searchInput}
                                <ProgramFilter
                                    value={selectedProgram}
                                    onChange={handleProgramChange}
                                    programsOverride={visiblePrograms}
                                />
                                <ProjectFilter
                                    value={selectedProject}
                                    onChange={handleProjectChange}
                                    projectsOverride={visibleProjects}
                                />
                                {secondaryControls}
                            </Flex>
                        </Collapse>
                    </Flex>
                ) : (
                    <Flex direction="column" className={classes.filterPanel}>
                        <Flex className={classes.filters} wrap="wrap">
                            {searchInput}
                            <ProgramFilter
                                value={selectedProgram}
                                onChange={handleProgramChange}
                                programsOverride={visiblePrograms}
                            />
                            <ProjectFilter
                                value={selectedProject}
                                onChange={handleProjectChange}
                                projectsOverride={visibleProjects}
                            />
                        </Flex>
                        {secondaryControls}
                    </Flex>
                )}
                {isMobile ? (
                    <Flex direction="column" rowGap={8} className={classes.mobileList}>
                        {cards}
                    </Flex>
                ) : (
                    <Table stickyHeader highlightOnHover className={classes.table}>
                        <Table.Thead>
                            <Table.Tr>
                                <Table.Th className={classes.columnName}>
                                    <FormattedMessage id={locales.fullNameEmail} />
                                </Table.Th>
                                <Table.Th className={classes.columnRoles}>
                                    <FormattedMessage id={locales.roles} />
                                </Table.Th>
                                <Table.Th className={classes.columnProgram}>
                                    <FormattedMessage id={locales.program} />
                                </Table.Th>
                                <Table.Th className={classes.columnProject}>
                                    <FormattedMessage id={locales.project} />
                                </Table.Th>
                                <Table.Th>
                                    <FormattedMessage id="pages.profile.props.lastSeen" />
                                </Table.Th>
                                <Table.Th className={classes.columnContractDue}>
                                    <FormattedMessage id={locales.contractDue} />
                                </Table.Th>
                                <Table.Th />
                            </Table.Tr>
                        </Table.Thead>
                        <Table.Tbody>{rows}</Table.Tbody>
                    </Table>
                )}
                {page.totalElements == 0 && (
                    <Flex className={classes.emptyState}>
                        <IconUfo size={48} />
                        <Text>
                            <FormattedMessage id={locales.empty} />
                        </Text>
                        {/^\s*(EVO[-#\s]?\d+|https?:\/\/\S*\/v\/EVO[-#\s]?\d+)\s*$/i.test(debouncedSearch) && (
                            <Text size="sm" c="dimmed" maw={420} ta="center">
                                <FormattedMessage
                                    id="pages.user-list.empty-evo"
                                    defaultMessage="Код EVO ещё не привязан к аккаунту на портале. После синхронизации с Экомапой (portal:sync-ekomapa-ids) поиск по EVO заработает. Пока ищите по имени или email."
                                />
                            </Text>
                        )}
                    </Flex>
                )}
            </Flex>
            {page.totalPages > 1 && (
                <Flex className={classes.pagination}>
                    <Pagination
                        total={page.totalPages}
                        value={pageRequest.pageNumber ? pageRequest.pageNumber + 1 : 1}
                        disabled={isFetching}
                        onChange={(newPage) => {
                            const pageNumber = newPage - 1
                            setPageRequest({ ...pageRequest, pageNumber })
                        }}
                        siblings={isMobile ? 0 : 1}
                    />
                    <Text c="dimmed">
                        <FormattedMessage id={locales.total} values={{ total: page.totalElements }} />
                    </Text>
                </Flex>
            )}

            {selectedUser && (
                <ContractDrawer
                    opened={drawerOpened}
                    onClose={() => {
                        setDrawerOpened(false)
                        setSelectedUserId(null)
                    }}
                    onSuccess={() => {
                        setDrawerOpened(false)
                        setSelectedUserId(null)
                        queryClient.invalidateQueries({ queryKey: ["searchUsers"] })
                    }}
                    userId={selectedUser.id}
                    contracts={selectedUser.contracts || []}
                />
            )}
            <ProgramTransferModal
                opened={!!transferTarget}
                onClose={() => setTransferTarget(null)}
                programs={programs}
                currentProgramCode={transferTarget?.programCode}
                locale={intl.locale}
                loading={transferringProgram}
                onSubmit={(values) => {
                    if (!transferTarget) return
                    transferUserProgram({
                        userId: transferTarget.id,
                        toProgramCode: values.toProgramCode,
                        reason: values.reason,
                        keepSecondary: values.keepSecondary,
                    })
                }}
            />
        </Flex>
    )
}

const getLastContract = (contracts: ContractDto[] | undefined): ContractDto | undefined => {
    if (!contracts || contracts.length < 1) return undefined
    return contracts.reduce((max, c) => (new Date(c.endDate) > new Date(max.endDate) ? c : max), contracts[0])
}

const getLastContractDate = (contracts: ContractDto[] | undefined): string => {
    const last = getLastContract(contracts)
    return last ? dayjs(last.endDate).format("DD MMM YYYY") : ""
}

export default UserList
