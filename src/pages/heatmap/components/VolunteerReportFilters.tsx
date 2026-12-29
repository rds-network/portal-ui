import { Box, Button, Flex, Input, Paper, Select, Text } from "@mantine/core"
import { ProgramDto, ProjectDto } from "@rds-network/portal-api-axios"
import { IconCalendarWeek, IconFilter, IconSearch, IconX } from "@tabler/icons-react"
import dayjs from "dayjs"
import React from "react"
import { FormattedMessage, useIntl } from "react-intl"
import { ProgramFilter, ProjectFilter } from "src/shared/ui/filter"
import { locales } from "../lib/locales"
import classes from "./VolunteerReportFilters.module.scss"

export type HeatmapContractScope = "ACTIVE_TODAY" | "YEAR_OVERLAP"
export type HeatmapQueueFilter = "ALL" | "ONLY" | "HIDE"
export type HeatmapSortOrder = "MULTI_FIRST" | "HOURS_GAP"

interface VolunteerReportFiltersProps {
    search: string
    onSearchChange: (value: string) => void
    selectedProgram: string | null
    onProgramChange: (value: string | null) => void
    selectedProject: string | null
    onProjectChange: (value: string | null) => void
    year: string
    onYearChange: (value: string) => void
    contractScope: HeatmapContractScope
    onContractScopeChange: (value: HeatmapContractScope) => void
    queueFilter: HeatmapQueueFilter
    onQueueFilterChange: (value: HeatmapQueueFilter) => void
    sortOrder: HeatmapSortOrder
    onSortOrderChange: (value: HeatmapSortOrder) => void
    onReset: () => void
    programsOverride?: ProgramDto[]
    projectsOverride?: ProjectDto[]
    includeNoProgram?: boolean
    programClearable?: boolean
}

export const VolunteerReportFilters: React.FC<VolunteerReportFiltersProps> = ({
    search,
    onSearchChange,
    selectedProgram,
    onProgramChange,
    selectedProject,
    onProjectChange,
    year,
    onYearChange,
    contractScope,
    onContractScopeChange,
    queueFilter,
    onQueueFilterChange,
    sortOrder,
    onSortOrderChange,
    onReset,
    programsOverride,
    projectsOverride,
    includeNoProgram = true,
    programClearable = true,
}) => {
    const intl = useIntl()
    const hasActiveFilters =
        search ||
        selectedProgram ||
        selectedProject ||
        year !== dayjs().year().toString() ||
        contractScope !== "ACTIVE_TODAY" ||
        queueFilter !== "ALL" ||
        sortOrder !== "MULTI_FIRST"
    const MIN_YEAR = 2024

    return (
        <Paper withBorder p="md" className={classes.filtersContainer}>
            <Flex direction="column" gap="md">
                <Flex align="center" gap="sm">
                    <IconFilter size={20} />
                    <Text fw={500}>
                        <FormattedMessage id={locales.filters} />
                    </Text>
                    {hasActiveFilters && (
                        <Button
                            variant="subtle"
                            size="xs"
                            leftSection={<IconX size={14} />}
                            onClick={onReset}
                            color="gray"
                        >
                            <FormattedMessage id={locales.reset} />
                        </Button>
                    )}
                </Flex>
                <Flex gap="md" wrap="wrap" align="flex-end">
                    <Box className={classes.filterItem}>
                        <Input
                            placeholder={intl.formatMessage({ id: locales.search })}
                            value={search}
                            onChange={(event) => onSearchChange(event.currentTarget.value)}
                            leftSection={<IconSearch size={16} />}
                            className={classes.searchInput}
                        />
                    </Box>
                    <Box className={classes.filterItem}>
                        <ProgramFilter
                            value={selectedProgram}
                            onChange={onProgramChange}
                            placeholder={intl.formatMessage({ id: locales.program })}
                            programsOverride={programsOverride}
                            includeNoProgram={includeNoProgram}
                            clearable={programClearable}
                        />
                    </Box>
                    <Box className={classes.filterItem}>
                        <ProjectFilter
                            value={selectedProject}
                            onChange={onProjectChange}
                            placeholder={intl.formatMessage({ id: locales.project })}
                            projectsOverride={projectsOverride}
                        />
                    </Box>
                    <Box className={classes.filterItem}>
                        <Select
                            placeholder={dayjs().year().toString()}
                            value={year}
                            onChange={(value) => onYearChange(value || dayjs().year().toString())}
                            data={[...Array(dayjs().year() - MIN_YEAR + 1).keys()].map((i) => ({
                                value: (MIN_YEAR + i).toString(),
                                label: (MIN_YEAR + i).toString(),
                            }))}
                            leftSection={<IconCalendarWeek size={16} />}
                            className={classes.yearSelect}
                        />
                    </Box>
                    <Box className={classes.filterItem}>
                        <Select
                            label={intl.formatMessage({ id: locales.contractScope })}
                            value={contractScope}
                            onChange={(value) =>
                                onContractScopeChange(
                                    value === "YEAR_OVERLAP" ? "YEAR_OVERLAP" : "ACTIVE_TODAY"
                                )
                            }
                            data={[
                                {
                                    value: "ACTIVE_TODAY",
                                    label: intl.formatMessage({ id: locales.contractScopeActive }),
                                },
                                {
                                    value: "YEAR_OVERLAP",
                                    label: intl.formatMessage({ id: locales.contractScopeYear }),
                                },
                            ]}
                            allowDeselect={false}
                            className={classes.yearSelect}
                        />
                    </Box>
                    <Box className={classes.filterItem}>
                        <Select
                            label={intl.formatMessage({ id: locales.queueFilter })}
                            value={queueFilter}
                            onChange={(value) =>
                                onQueueFilterChange(value === "ONLY" || value === "HIDE" ? value : "ALL")
                            }
                            data={[
                                { value: "ALL", label: intl.formatMessage({ id: locales.queueFilterAll }) },
                                { value: "ONLY", label: intl.formatMessage({ id: locales.queueFilterOnly }) },
                                { value: "HIDE", label: intl.formatMessage({ id: locales.queueFilterHide }) },
                            ]}
                            allowDeselect={false}
                            className={classes.yearSelect}
                        />
                    </Box>
                    <Box className={classes.filterItem}>
                        <Select
                            label={intl.formatMessage({ id: locales.sortOrder })}
                            value={sortOrder}
                            onChange={(value) =>
                                onSortOrderChange(value === "HOURS_GAP" ? "HOURS_GAP" : "MULTI_FIRST")
                            }
                            data={[
                                {
                                    value: "MULTI_FIRST",
                                    label: intl.formatMessage({ id: locales.sortMultiFirst }),
                                },
                                {
                                    value: "HOURS_GAP",
                                    label: intl.formatMessage({ id: locales.sortHoursGap }),
                                },
                            ]}
                            allowDeselect={false}
                            className={classes.yearSelect}
                        />
                    </Box>
                </Flex>
            </Flex>
        </Paper>
    )
}
