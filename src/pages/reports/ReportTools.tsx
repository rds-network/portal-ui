import { Alert, Anchor, Button, Flex, Loader, Modal, Text } from "@mantine/core"
import { notifications } from "@mantine/notifications"
import { ProgramDto, ProjectDto, ReportFilter } from "@rds-network/portal-api-axios"
import { IconDownload, IconSparkles } from "@tabler/icons-react"
import dayjs from "dayjs"
import { useState } from "react"
import { FormattedMessage, useIntl } from "react-intl"
import { ReportReview, ReportReviewFinding, reviewReports } from "src/shared/api/ReportReviewApiService"
import { ErrorNotification } from "src/shared/notifications/ErrorNotification"
import { getLocalizedName } from "src/shared/utils/getLocalName"
import { downloadCsv, exportReports } from "./lib/exportReports"
import { locales } from "./lib/locales"

const KINDS: ReportReviewFinding["kind"][] = ["WAITING", "NOT_FIXED", "WRONG_LINK", "NO_PROOF", "REPEATED"]
const SHOWN = 8

const Findings = ({ kind, rows }: { kind: ReportReviewFinding["kind"]; rows: ReportReviewFinding[] }) => {
    const [all, setAll] = useState(false)
    const byDays = kind === "WAITING" || kind === "NOT_FIXED"
    return (
        <Flex direction="column" gap={4}>
            <Text fw={600} size="sm">
                <FormattedMessage id={`${locales.reviewKind}.${kind}`} /> · {rows.length}
            </Text>
            {(all ? rows : rows.slice(0, SHOWN)).map((row, index) => (
                <Text size="sm" key={row.reportId + index}>
                    <Anchor href={`/report/${row.reportId}`} target="_blank" size="sm">
                        {row.fullName}
                    </Anchor>{" "}
                    <Text span c="dimmed" size="sm">
                        {byDays ? (
                            <FormattedMessage id={locales.reviewDays} values={{ days: Number(row.detail) }} />
                        ) : (
                            row.detail
                        )}
                    </Text>
                </Text>
            ))}
            {!all && rows.length > SHOWN && (
                <Anchor component="button" type="button" size="sm" ta="left" onClick={() => setAll(true)}>
                    <FormattedMessage id={locales.reviewMore} values={{ count: rows.length - SHOWN }} />
                </Anchor>
            )}
        </Flex>
    )
}

/** Выгрузка и обзор ИИ по тем же фильтрам, что и список отчётов. */
export const ReportTools = ({
    filter,
    programs,
    projects,
}: {
    filter: ReportFilter
    programs: ProgramDto[]
    projects: ProjectDto[]
}) => {
    const intl = useIntl()
    const [progress, setProgress] = useState<string | null>(null)
    const [opened, setOpened] = useState(false)
    const [loading, setLoading] = useState(false)
    const [review, setReview] = useState<ReportReview | null>(null)

    const nameOf = (list: (ProgramDto | ProjectDto)[]) => (code?: string | null) => {
        const item = list.find((row) => row.code === code)
        return item ? getLocalizedName(item, intl.locale) : (code ?? "")
    }

    const onExport = async () => {
        setProgress("")
        try {
            const { csv } = await exportReports(
                filter,
                {
                    status: (code) => (code ? intl.formatMessage({ id: `common.report-status.${code}` }) : ""),
                    program: nameOf(programs),
                    project: nameOf(projects),
                },
                (done, total) => setProgress(total > 1 ? `${done}/${total}` : "")
            )
            downloadCsv(csv, `Отчёты ${dayjs().format("YYYY-MM-DD")}.csv`)
        } catch {
            notifications.show(
                ErrorNotification(<Text size="sm">{intl.formatMessage({ id: locales.exportFailed })}</Text>)
            )
        } finally {
            setProgress(null)
        }
    }

    const onReview = async () => {
        setOpened(true)
        setLoading(true)
        setReview(null)
        try {
            setReview(await reviewReports(filter))
        } catch {
            setOpened(false)
        } finally {
            setLoading(false)
        }
    }

    return (
        <Flex gap="sm" wrap="wrap">
            <Button
                variant="light"
                size="sm"
                leftSection={<IconSparkles size={16} />}
                onClick={onReview}
                loading={loading}
            >
                <FormattedMessage id={locales.review} />
            </Button>
            <Button
                variant="light"
                size="sm"
                leftSection={progress === null ? <IconDownload size={16} /> : <Loader size={14} />}
                onClick={onExport}
                disabled={progress !== null}
            >
                <FormattedMessage id={progress === null ? locales.export : locales.exporting} />
                {progress ? ` ${progress}` : ""}
            </Button>
            <Modal
                opened={opened}
                onClose={() => setOpened(false)}
                size="lg"
                title={<FormattedMessage id={locales.review} />}
            >
                {!review ? (
                    <Flex align="center" gap="sm" py="lg">
                        <Loader size={18} />
                        <Text size="sm">
                            <FormattedMessage id={locales.reviewLoading} />
                        </Text>
                    </Flex>
                ) : review.reviewed === 0 ? (
                    <Text size="sm">
                        <FormattedMessage id={locales.empty} />
                    </Text>
                ) : (
                    <Flex direction="column" gap="md">
                        <Text size="sm" c="dimmed">
                            <FormattedMessage
                                id={review.total > review.reviewed ? locales.reviewScopePart : locales.reviewScope}
                                values={{
                                    reports: review.reviewed,
                                    people: review.people,
                                    hours: Math.round(review.minutes / 60),
                                }}
                            />
                        </Text>
                        {review.summary ? (
                            <Text size="sm" style={{ whiteSpace: "pre-line", overflowWrap: "anywhere" }}>
                                {review.summary}
                            </Text>
                        ) : (
                            <Alert color="orange" variant="light">
                                <FormattedMessage id={locales.reviewNoAi} />
                            </Alert>
                        )}
                        {KINDS.map((kind) => [kind, review.findings.filter((row) => row.kind === kind)] as const)
                            .filter(([, rows]) => rows.length > 0)
                            .map(([kind, rows]) => (
                                <Findings key={kind} kind={kind} rows={rows} />
                            ))}
                        <Text size="xs" c="dimmed">
                            <FormattedMessage id={locales.reviewNote} />
                        </Text>
                    </Flex>
                )}
            </Modal>
        </Flex>
    )
}
