import { Alert, Anchor, Badge, Flex, Text } from "@mantine/core"
import { IconAlertTriangle } from "@tabler/icons-react"
import { useQuery } from "@tanstack/react-query"
import dayjs from "dayjs"
import { FormattedMessage } from "react-intl"
import {
    fetchMaterialStatus,
    hasMaterialStatus,
    isReadableMaterialLink,
    materialOfficeLink,
} from "src/shared/report/material"
import { locales } from "./constants"

const DATE = "DD MMM YYYY"
/** Рабочие статусы без движения: две недели — внимание, месяц — просрочка (как в бэк-офисе). */
const statusColor = (status: string, days: number): string => {
    if (status === "Опубликовано") return "green"
    if (status === "Идея" || status === "К удалению") return "gray"
    return days >= 30 ? "red" : days >= 14 ? "yellow" : "blue"
}

const Warning = ({ id }: { id: string }) => (
    <Alert variant="light" color="orange" icon={<IconAlertTriangle size={16} />} py="xs">
        <Text size="sm">
            <FormattedMessage id={id} />
        </Text>
    </Alert>
)

/** Этап и сроки материала с russian.rs — чтобы принимающий видел, что с гайдом сейчас, не уходя с отчёта. */
export const MaterialStatusBox = ({ link, taskDate }: { link?: string | null; taskDate: string }) => {
    const hasStatus = !!link && hasMaterialStatus(link)
    const { data, isLoading, isError } = useQuery({
        queryKey: ["material-status", link],
        queryFn: () => fetchMaterialStatus(link!),
        enabled: hasStatus,
        retry: 1,
        staleTime: 60_000,
    })

    if (!link) return <Warning id={locales.materialNoLink} />
    if (!isReadableMaterialLink(link)) return <Warning id={locales.materialWrongLink} />
    if (!hasStatus) return null
    if (isLoading) return null
    if (isError || !data) return <Warning id={locales.materialError} />
    if (!data.found)
        return <Warning id={data.reason === "deleted" ? locales.materialDeleted : locales.materialClosed} />

    const overdue = !!data.due && data.status !== "Опубликовано" && dayjs(data.due).isBefore(dayjs(), "day")
    // Работа за неделю до даты задачи и позже: редактора видно по исправленным словам
    const from = dayjs(taskDate).subtract(7, "day")
    const work = (data.work ?? []).filter((row) => !dayjs(row.day).isBefore(from, "day"))
    const { item } = data
    const facts = [
        { id: locales.materialUpdated, value: data.updated },
        { id: locales.materialPublished, value: data.published },
        { id: locales.materialDue, value: data.due, red: overdue },
    ].filter((fact) => fact.value)

    return (
        <Flex direction="column" gap="xs">
            {item && (
                <Flex direction="column" gap={2}>
                    <Text size="sm" fw={600}>
                        <FormattedMessage
                            id={item.kind === "file" ? locales.materialFile : locales.materialReview}
                            values={{ verdict: item.verdict }}
                        />
                        {item.kind === "file" && (
                            <>
                                {": "}
                                <Anchor href={item.link} target="_blank" rel="noopener noreferrer" size="sm">
                                    {item.title}
                                </Anchor>
                            </>
                        )}
                    </Text>
                    <Text size="sm" c="dimmed">
                        <FormattedMessage
                            id={item.kind === "file" ? locales.materialFileFacts : locales.materialReviewFacts}
                            values={{
                                author: item.author,
                                date: dayjs(item.day).format(DATE),
                                words: item.words,
                                items: item.items,
                                done: item.done,
                            }}
                        />
                    </Text>
                </Flex>
            )}
            <Flex gap="sm" align="center" wrap="wrap">
                <Badge
                    color={statusColor(data.status, data.status_days)}
                    variant="light"
                    radius="md"
                    size="lg"
                    tt="none"
                >
                    {data.status}
                </Badge>
                <Text size="sm">
                    <FormattedMessage
                        id={data.status_exact ? locales.materialDays : locales.materialDaysAtLeast}
                        values={{ days: data.status_days }}
                    />
                </Text>
                <Anchor href={materialOfficeLink(data.id)} target="_blank" size="sm">
                    <FormattedMessage id={locales.materialOffice} />
                </Anchor>
            </Flex>
            <Flex gap="lg" rowGap={4} wrap="wrap">
                {facts.map((fact) => (
                    <Text key={fact.id} size="sm" c={fact.red ? "red" : "dimmed"}>
                        <FormattedMessage id={fact.id} values={{ date: dayjs(fact.value).format(DATE) }} />
                    </Text>
                ))}
            </Flex>
            {work.length > 0 && (
                <Flex direction="column" gap={2}>
                    {work.map((row) => (
                        <Text key={row.day + row.role} size="sm">
                            <FormattedMessage
                                id={locales.materialWork}
                                values={{
                                    date: dayjs(row.day).format(DATE),
                                    role: row.role,
                                    written: row.written,
                                    fixed: row.fixed,
                                }}
                            />
                        </Text>
                    ))}
                </Flex>
            )}
            {/* Заключение и таблица — работа помимо текста: сам текст мог и не меняться */}
            {!item && data.chars === 0 && <Warning id={locales.materialEmpty} />}
            {!item && data.chars > 0 && !!data.updated && dayjs(data.updated).isBefore(taskDate, "day") && (
                <Warning id={locales.materialStale} />
            )}
        </Flex>
    )
}
