import { Button, Card, Flex, Pagination, Select, Text } from "@mantine/core"
import { IconBell, IconMail } from "@tabler/icons-react"
import { useQuery } from "@tanstack/react-query"
import dayjs from "dayjs"
import React, { useCallback, useContext, useEffect, useMemo, useState } from "react"
import { FormattedMessage } from "react-intl"
import { useNavigate, useSearchParams } from "react-router"
import { UserContext } from "src/app/providers/UserContext"
import { InboxApiService } from "src/shared/api/InboxApiService"
import { ProgramCuratorApiService } from "src/shared/api/ProgramCuratorApiService"
import { ReportHeatMapApiService } from "src/shared/api/ReportHeatMapApiService"
import { NO_PROGRAM_CODE, NO_PROJECT_CODE } from "src/shared/constants/Shared"
import { heatmapTemplates } from "src/shared/email/templates"
import { setDocumentTitleByLocale } from "src/shared/hooks/useDocumentTitle"
import { useProgramProjectFilter } from "src/shared/hooks/useProgramProjectFilter"
import { InboxNotifyModal } from "src/shared/ui/inbox/InboxNotifyModal"
import { EmailDrawer } from "src/shared/ui/emailModal/EmailDrawer"
import {
    HeatmapContractScope,
    HeatmapQueueFilter,
    HeatmapSortOrder,
    VolunteerReportFilters,
} from "./components/VolunteerReportFilters"
import { VolunteerReportHeatmap } from "./components/VolunteerReportHeatmap"
import { defaultPageResponse } from "./lib/defaults"
import { locales } from "./lib/locales"
import { hasAccess, hasManagerHeatmapAccess } from "./lib/roles"
import { secondaryProgramCodesOf } from "src/shared/api/user/UserApiService"
import classes from "./VolunteerHeatmapPage.module.scss"

const FILTER_KEY = "heatmapFilterState"

type SavedHeatmapFilter = {
    search?: string
    program?: string | null
    project?: string | null
    year?: string
    contractScope?: HeatmapContractScope
    queueFilter?: HeatmapQueueFilter
    page?: string
    pageSize?: string
}

function readSavedFilters(): SavedHeatmapFilter | null {
    try {
        const raw = localStorage.getItem(FILTER_KEY)
        return raw ? (JSON.parse(raw) as SavedHeatmapFilter) : null
    } catch {
        return null
    }
}

export const VolunteerHeatmapPage: React.FC = () => {
    const { user } = useContext(UserContext)
    const [searchParams, setSearchParams] = useSearchParams()
    const navigate = useNavigate()
    const savedFilters = !searchParams.toString() ? readSavedFilters() : null

    setDocumentTitleByLocale(locales.title)

    const { data: curatorMe, isFetched: curatorMeFetched } = useQuery({
        queryKey: ["program-curators", "me"],
        queryFn: () => ProgramCuratorApiService.me(),
        enabled: !!user,
    })

    const isManager = hasManagerHeatmapAccess(user)
    const isCurator = !!curatorMe?.curator
    const isCuratorOnly = !hasAccess(user) && isCurator
    const curatorPrograms = curatorMe?.programs || []

    useEffect(() => {
        if (!user || !curatorMeFetched) return
        if (!hasAccess(user, isCurator)) {
            navigate("/unauthorized", { replace: true })
        }
    }, [user, navigate, curatorMeFetched, isCurator])

    // --- фильтры / состояние ---

    const [search, setSearch] = useState(searchParams.get("search") || savedFilters?.search || "")
    const [debouncedSearch, setDebouncedSearch] = useState(search)

    const [selectedProgram, setSelectedProgram] = useState<string | null>(
        searchParams.get("program") || savedFilters?.program || null
    )
    const [selectedProject, setSelectedProject] = useState<string | null>(
        searchParams.get("project") || savedFilters?.project || null
    )
    const { programs, projects, visiblePrograms, visibleProjects } = useProgramProjectFilter(
        selectedProgram,
        selectedProject
    )
    const curatorVisiblePrograms = useMemo(
        () =>
            isCuratorOnly
                ? visiblePrograms.filter((program) =>
                      curatorPrograms.some((code) => code.toUpperCase() === program.code.toUpperCase())
                  )
                : visiblePrograms,
        [isCuratorOnly, visiblePrograms, curatorPrograms]
    )
    const [filterYear, setFilterYear] = useState<string>(
        searchParams.get("year") || savedFilters?.year || dayjs().year().toString()
    )
    const [contractScope, setContractScope] = useState<HeatmapContractScope>(() => {
        const fromUrl = searchParams.get("contractScope")
        if (fromUrl === "YEAR_OVERLAP" || fromUrl === "ACTIVE_TODAY") return fromUrl
        if (savedFilters?.contractScope === "YEAR_OVERLAP") return "YEAR_OVERLAP"
        return "ACTIVE_TODAY"
    })
    // Очередь на расторжение видна по умолчанию: договор у этих людей ещё действует.
    const [queueFilter, setQueueFilter] = useState<HeatmapQueueFilter>(() => {
        const value = searchParams.get("queue") || savedFilters?.queueFilter
        return value === "ONLY" || value === "HIDE" ? value : "ALL"
    })
    const [sortOrder, setSortOrder] = useState<HeatmapSortOrder>(() => {
        const fromUrl = searchParams.get("sort")
        if (fromUrl === "HOURS_GAP" || fromUrl === "MULTI_FIRST") return fromUrl
        return "MULTI_FIRST"
    })

    const [selectedVolunteers, setSelectedVolunteers] = useState<Set<number>>(() => new Set())
    const [emailDrawerOpen, setEmailDrawerOpen] = useState(false)
    const [notifyOpen, setNotifyOpen] = useState(false)
    const [notifyRecipients, setNotifyRecipients] = useState<{ username: string; name: string }[]>([])

    const [pageRequest, setPageRequest] = useState({
        pageNumber: Math.max(0, parseInt(searchParams.get("page") || savedFilters?.page || "1") - 1),
        pageSize: Number(savedFilters?.pageSize || 10),
    })

    useEffect(() => {
        if (!isCuratorOnly || curatorPrograms.length === 0) return
        const allowed = new Set(curatorPrograms.map((code) => code.toUpperCase()))
        if (selectedProgram && allowed.has(selectedProgram.toUpperCase())) return
        setSelectedProgram(curatorPrograms[0].toUpperCase())
        setSelectedProject(null)
        setPageRequest((prev) => ({ ...prev, pageNumber: 0 }))
    }, [isCuratorOnly, curatorPrograms.join(",")])

    const handleProgramChange = (newProgram: string | null) => {
        if (isCuratorOnly) {
            if (!newProgram) return
            const allowed = curatorPrograms.some((code) => code.toUpperCase() === newProgram.toUpperCase())
            if (!allowed) return
        }

        const programChanged = newProgram !== selectedProgram

        setSelectedProgram(newProgram)

        if (programChanged) {
            setSelectedProject(null)
            setPageRequest((prev) => ({ ...prev, pageNumber: 0 }))
        }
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

        if (isCuratorOnly && nextProgram) {
            const allowed = curatorPrograms.some((code) => code.toUpperCase() === nextProgram!.toUpperCase())
            if (!allowed) return
        }

        setSelectedProject(newProject)
        setSelectedProgram(nextProgram)

        if (projectChanged) {
            setPageRequest((prev) => ({ ...prev, pageNumber: 0 }))
        }
    }

    // --- дебаунс поиска ---

    useEffect(() => {
        const trimmed = search.trim()
        const id = window.setTimeout(() => {
            setDebouncedSearch((prev) => {
                // если строка реально изменилась — сбросить страницу
                if (prev !== trimmed) {
                    setPageRequest((prevPage) => ({ ...prevPage, pageNumber: 0 }))
                }
                return trimmed
            })
        }, 400)

        return () => {
            window.clearTimeout(id)
        }
    }, [search])

    // --- синхронизация URL-параметров с состоянием ---
    useEffect(() => {
        const params = new URLSearchParams()

        if (debouncedSearch) params.set("search", debouncedSearch)
        if (selectedProgram) params.set("program", selectedProgram)
        if (selectedProject) params.set("project", selectedProject)
        if (filterYear) params.set("year", filterYear)
        if (contractScope !== "ACTIVE_TODAY") params.set("contractScope", contractScope)
        if (queueFilter !== "ALL") params.set("queue", queueFilter)
        if (sortOrder !== "MULTI_FIRST") params.set("sort", sortOrder)
        if (pageRequest.pageNumber > 0) {
            params.set("page", String(pageRequest.pageNumber + 1))
        }

        setSearchParams(params, { replace: true })
        localStorage.setItem(
            FILTER_KEY,
            JSON.stringify({
                search: debouncedSearch,
                program: selectedProgram,
                project: selectedProject,
                year: filterYear,
                contractScope,
                queueFilter,
                page: params.get("page") || "1",
                pageSize: String(pageRequest.pageSize),
            })
        )
        // при смене фильтров / страницы сбрасываем выбранных волонтёров
        setSelectedVolunteers(new Set())
    }, [
        debouncedSearch,
        selectedProgram,
        selectedProject,
        filterYear,
        contractScope,
        queueFilter,
        sortOrder,
        pageRequest.pageNumber,
        pageRequest.pageSize,
        setSearchParams,
    ])

    const heatmapReady = !isCuratorOnly || !!selectedProgram

    // --- запрос данных ---

    const { data: volunteerData } = useQuery({
        queryKey: [
            "volunteerReports",
            debouncedSearch,
            pageRequest.pageNumber,
            pageRequest.pageSize,
            selectedProgram,
            selectedProject,
            filterYear,
            contractScope,
            queueFilter,
            isCuratorOnly,
        ],
        enabled: heatmapReady,
        queryFn: () =>
            ReportHeatMapApiService.getVolunteerHeatMap(debouncedSearch, pageRequest, {
                program: selectedProgram === NO_PROGRAM_CODE ? "" : selectedProgram || undefined,
                project: selectedProject === NO_PROJECT_CODE ? "" : selectedProject || undefined,
                year: Number(filterYear),
                // OpenAPI 1.50+ — cast until @rds-network/portal-api-axios is bumped
                contractScope,
                excludeDissolutionQueued: queueFilter === "HIDE",
                onlyDissolutionQueued: queueFilter === "ONLY" || undefined,
                // Curators: backend also forces this; send explicitly for roster = primary|secondary
                includeSecondaryPrograms: isCuratorOnly || undefined,
            } as Parameters<typeof ReportHeatMapApiService.getVolunteerHeatMap>[2]).then(
                (response) => response.data
            ),
        placeholderData: { content: [], page: defaultPageResponse },
        staleTime: 5 * 60 * 1000,
        gcTime: 10 * 60 * 1000,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        refetchOnMount: false,
    })

    const sortedVolunteers = useMemo(() => {
        const list = [...(volunteerData?.content ?? [])]
        const hoursGap = (item: (typeof list)[number]) =>
            (item.totalRequired ?? 0) - (item.totalWorked ?? 0)
        list.sort((a, b) => {
            if (sortOrder === "MULTI_FIRST") {
                const aSec = secondaryProgramCodesOf(a.volunteerInfo).length
                const bSec = secondaryProgramCodesOf(b.volunteerInfo).length
                const aMulti = aSec > 0 ? 1 : 0
                const bMulti = bSec > 0 ? 1 : 0
                if (aMulti !== bMulti) return bMulti - aMulti
                if (aSec !== bSec) return bSec - aSec
            }
            return hoursGap(b) - hoursGap(a)
        })
        return list
    }, [volunteerData?.content, sortOrder])

    const heatmapUsernames = sortedVolunteers.map((item) => item.volunteerInfo.username)
    const { data: warningCounts = {} } = useQuery({
        queryKey: ["overdue-counts", heatmapUsernames.join(",")],
        queryFn: () => InboxApiService.overdueCounts(heatmapUsernames),
        enabled: isManager && heatmapUsernames.length > 0,
    })

    // --- обработчики, мемоизированные чтобы не триггерить лишние рендеры ---

    const handleVolunteerSelect = useCallback((volunteerId: number) => {
        setSelectedVolunteers((prev) => {
            const next = new Set(prev)
            if (next.has(volunteerId)) {
                next.delete(volunteerId)
            } else {
                next.add(volunteerId)
            }
            return next
        })
    }, [])

    const handleResetFilters = useCallback(() => {
        localStorage.removeItem(FILTER_KEY)
        setSearch("")
        setSelectedProgram(isCuratorOnly && curatorPrograms[0] ? curatorPrograms[0].toUpperCase() : null)
        setSelectedProject(null)
        setFilterYear(dayjs().year().toString())
        setContractScope("ACTIVE_TODAY")
        setQueueFilter("ALL")
        setSortOrder("MULTI_FIRST")
        setPageRequest((prev) => ({ ...prev, pageNumber: 0 }))
    }, [isCuratorOnly, curatorPrograms])

    const handlePageSizeChange = useCallback((value: string | null) => {
        if (!value) return
        setPageRequest((pr) => ({
            ...pr,
            pageNumber: 0,
            pageSize: Number(value),
        }))
    }, [])

    const handlePageChange = useCallback((page: number) => {
        setPageRequest((pr) => ({ ...pr, pageNumber: page - 1 }))
    }, [])

    const selectedPeople = useMemo(
        () =>
            (volunteerData?.content ?? [])
                .filter((v) => selectedVolunteers.has(v.volunteerInfo.id))
                .map((v) => ({
                    username: v.volunteerInfo.username,
                    name: v.volunteerInfo.fullName,
                    email: v.volunteerInfo.email,
                })),
        [volunteerData?.content, selectedVolunteers]
    )

    const openNotify = (people: { username: string; name: string }[]) => {
        setNotifyRecipients(people)
        setNotifyOpen(true)
    }

    const emailRecipients = useMemo(
        () =>
            selectedPeople.map((v) => ({
                name: v.name,
                email: v.email,
            })),
        [selectedPeople]
    )

    const totalVolunteers = volunteerData?.page.totalElements ?? 0
    const totalPages = volunteerData?.page.totalPages ?? 1
    const currentPage = (pageRequest.pageNumber ?? 0) + 1

    return (
        <Flex className={classes.root}>
            <Flex direction="column" gap="lg">
                <Text size="xl" fw={700}>
                    <FormattedMessage id={locales.title} />
                </Text>
                <Text size="sm" c="dimmed">
                    <FormattedMessage id={locales.description} />
                </Text>

                <VolunteerReportFilters
                    search={search}
                    onSearchChange={setSearch}
                    selectedProgram={selectedProgram}
                    onProgramChange={handleProgramChange}
                    selectedProject={selectedProject}
                    onProjectChange={handleProjectChange}
                    year={filterYear}
                    onYearChange={setFilterYear}
                    contractScope={contractScope}
                    onContractScopeChange={(value) => {
                        setContractScope(value)
                        setPageRequest((prev) => ({ ...prev, pageNumber: 0 }))
                    }}
                    queueFilter={queueFilter}
                    onQueueFilterChange={(value) => {
                        setQueueFilter(value)
                        setPageRequest((prev) => ({ ...prev, pageNumber: 0 }))
                    }}
                    sortOrder={sortOrder}
                    onSortOrderChange={setSortOrder}
                    onReset={handleResetFilters}
                    programsOverride={curatorVisiblePrograms}
                    projectsOverride={visibleProjects}
                    includeNoProgram={!isCuratorOnly}
                    programClearable={!isCuratorOnly}
                />

                <Card withBorder p="lg">
                    <VolunteerReportHeatmap
                        volunteers={sortedVolunteers}
                        year={Number(filterYear)}
                        onVolunteerSelect={handleVolunteerSelect}
                        selectedVolunteers={selectedVolunteers}
                        totalVolunteers={totalVolunteers}
                        onNotifyVolunteer={isManager ? (username, name) => openNotify([{ username, name }]) : undefined}
                        warningCounts={warningCounts}
                        canManageActions={isManager}
                        canOpenReports={isManager}
                        filterProgramCode={
                            selectedProgram && selectedProgram !== NO_PROGRAM_CODE ? selectedProgram : null
                        }
                    />

                    <Flex justify="space-between" align="center" mt="md" gap="md" wrap="wrap">
                        {isManager && (
                            <Flex justify="space-between" align="center" wrap="wrap" gap="md" mb="sm">
                                <Button
                                    leftSection={<IconMail size={16} />}
                                    disabled={selectedVolunteers.size === 0}
                                    onClick={() => setEmailDrawerOpen(true)}
                                >
                                    <FormattedMessage id={locales.sendMessage} />
                                </Button>
                                <Button
                                    variant="light"
                                    leftSection={<IconBell size={16} />}
                                    disabled={selectedVolunteers.size === 0}
                                    onClick={() => openNotify(selectedPeople)}
                                >
                                    <FormattedMessage id={locales.sendNotice} />
                                </Button>
                            </Flex>
                        )}

                        <Flex gap="md" align="center" ml={isManager ? undefined : "auto"}>
                            <Select
                                size="sm"
                                aria-label="Per page"
                                value={String(pageRequest.pageSize)}
                                data={[
                                    { value: "10", label: "10" },
                                    { value: "25", label: "25" },
                                    {
                                        value: "50",
                                        label: "50",
                                    },
                                ]}
                                onChange={handlePageSizeChange}
                                w={100}
                            />
                            <Pagination total={totalPages} value={currentPage} onChange={handlePageChange} />
                        </Flex>
                    </Flex>

                    {isManager && (
                        <>
                            <EmailDrawer
                                opened={emailDrawerOpen}
                                close={() => setEmailDrawerOpen(false)}
                                templates={heatmapTemplates}
                                recipients={emailRecipients}
                            />
                            <InboxNotifyModal
                                opened={notifyOpen}
                                close={() => setNotifyOpen(false)}
                                recipients={notifyRecipients}
                            />
                        </>
                    )}
                </Card>
            </Flex>
        </Flex>
    )
}

export default VolunteerHeatmapPage
