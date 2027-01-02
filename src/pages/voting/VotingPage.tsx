import { Badge, Button, Flex, Text, Title } from "@mantine/core"
import { notifications } from "@mantine/notifications"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import React, { useEffect, useMemo, useState } from "react"
import { FormattedMessage, useIntl } from "react-intl"
import { Link, useParams } from "react-router"
import { VotingApiService, VotingTopicDto } from "src/shared/api/VotingApiService"
import { setDocumentTitleByLocale } from "src/shared/hooks/useDocumentTitle"
import { SuccessNotification } from "src/shared/notifications/SuccessNotification"
import { ImageCarousel } from "./components/ImageCarousel"
import { VotingSummary } from "./components/VotingSummary"
import classes from "./VotingPage.module.scss"

const TopicCard: React.FC<{ topic: VotingTopicDto; compact?: boolean }> = ({ topic, compact }) => {
    const intl = useIntl()
    const queryClient = useQueryClient()
    const [selected, setSelected] = useState<string[]>(topic.myOptionIds ?? [])

    useEffect(() => {
        setSelected(topic.myOptionIds ?? [])
    }, [topic.id, topic.myOptionIds])

    const multi = topic.voteMode === "MULTI"
    const myVotes = topic.options
        .filter((option) => topic.myOptionIds?.includes(option.id))
        .map((option) => `«${option.title}»`)
    const maxCount = useMemo(
        () => Math.max(1, ...(topic.options.map((o) => o.voteCount ?? 0) || [1])),
        [topic.options]
    )

    const voteMutation = useMutation({
        mutationFn: () => VotingApiService.vote(topic.id, selected),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["voting"] })
            notifications.show(
                SuccessNotification(
                    <Text size="sm">
                        <FormattedMessage id="pages.voting.voteSaved" />
                    </Text>,
                    null
                )
            )
        },
        onError: () => {
            notifications.show({
                color: "red",
                message: intl.formatMessage({ id: "pages.voting.voteFailed" }),
            })
        },
    })

    const toggle = (optionId: string) => {
        if (!topic.open) return
        if (multi) {
            setSelected((prev) =>
                prev.includes(optionId) ? prev.filter((id) => id !== optionId) : [...prev, optionId]
            )
        } else {
            setSelected([optionId])
        }
    }

    return (
        <div className={classes.topicCard}>
            <Flex justify="space-between" align="flex-start" gap="sm" wrap="wrap">
                <div>
                    <Title order={3}>{topic.title}</Title>
                    {topic.description && (
                        <Text size="sm" c="dimmed" mt={4}>
                            {topic.description}
                        </Text>
                    )}
                </div>
                <Flex gap={6} wrap="wrap">
                    <Badge color={topic.open ? "teal" : "gray"}>
                        <FormattedMessage id={topic.open ? "pages.voting.open" : "pages.voting.closed"} />
                    </Badge>
                    <Badge variant="light">
                        <FormattedMessage
                            id={multi ? "pages.voting.modeMulti" : "pages.voting.modeSingle"}
                        />
                    </Badge>
                    {topic.resultsVisible && topic.totalVotes != null && (
                        <Badge variant="outline">
                            <FormattedMessage
                                id="pages.voting.totalVotes"
                                values={{ count: topic.totalVotes }}
                            />
                        </Badge>
                    )}
                </Flex>
            </Flex>

            <div className={classes.state}>
                {myVotes.length > 0 ? (
                    <Text size="sm">
                        <FormattedMessage
                            id={topic.open ? "pages.voting.myVoteOpen" : "pages.voting.myVote"}
                            values={{ name: myVotes.join(", ") }}
                        />
                    </Text>
                ) : (
                    topic.open && (
                        <Text size="sm">
                            <FormattedMessage id={multi ? "pages.voting.howToMulti" : "pages.voting.howTo"} />
                        </Text>
                    )
                )}
                {topic.resultsVisible ? (
                    <div>
                        <Text fw={600}>
                            <FormattedMessage id={topic.open ? "pages.voting.resultsNow" : "pages.voting.results"} />
                        </Text>
                        <VotingSummary topic={topic} />
                    </div>
                ) : (
                    <Text size="sm" c="dimmed">
                        <FormattedMessage id="pages.voting.resultsHidden" />
                    </Text>
                )}
            </div>

            {compact ? (
                <Button component={Link} to={`/voting/${topic.id}`} variant="light">
                    <FormattedMessage id="pages.voting.openTopic" />
                </Button>
            ) : (
                <>
                    <div className={classes.optionsGrid}>
                        {topic.options.map((option) => {
                            const isSelected = selected.includes(option.id)
                            return (
                                <button
                                    key={option.id}
                                    type="button"
                                    className={`${classes.optionCard} ${isSelected ? classes.optionSelected : ""} ${
                                        !topic.open ? classes.optionDisabled : ""
                                    }`}
                                    onClick={() => toggle(option.id)}
                                >
                                    <ImageCarousel images={option.images} alt={option.title} />
                                    <Text fw={600} size="sm">
                                        {option.title}
                                    </Text>
                                    {option.description && (
                                        <Text size="xs" c="dimmed">
                                            {option.description}
                                        </Text>
                                    )}
                                    {topic.resultsVisible && option.voteCount != null && (
                                        <>
                                            <Text size="xs">
                                                <FormattedMessage
                                                    id="pages.voting.optionVotes"
                                                    values={{ count: option.voteCount }}
                                                />
                                            </Text>
                                            <div className={classes.bar}>
                                                <div
                                                    className={classes.barFill}
                                                    style={{
                                                        width: `${Math.round((option.voteCount / maxCount) * 100)}%`,
                                                    }}
                                                />
                                            </div>
                                        </>
                                    )}
                                </button>
                            )
                        })}
                    </div>

                    {topic.open && (
                        <Flex justify="flex-end">
                            <Button
                                disabled={selected.length === 0 || voteMutation.isPending}
                                loading={voteMutation.isPending}
                                onClick={() => voteMutation.mutate()}
                            >
                                <FormattedMessage id="pages.voting.submit" />
                            </Button>
                        </Flex>
                    )}
                </>
            )}
        </div>
    )
}

const VotingPage: React.FC = () => {
    const { id } = useParams<{ id?: string }>()
    setDocumentTitleByLocale("pages.voting.title")

    const { data: topics = [], isFetching } = useQuery({
        queryKey: ["voting"],
        queryFn: () => VotingApiService.list(),
    })

    const topic = id ? topics.find((t) => t.id === id) : null

    const { data: detail } = useQuery({
        queryKey: ["voting", id],
        queryFn: () => VotingApiService.get(id!),
        enabled: !!id && !topic,
    })

    const shown = id ? detail ?? topic : null

    return (
        <Flex className={classes.root} direction="column">
            <div>
                <Title order={2}>
                    <FormattedMessage id="pages.voting.title" />
                </Title>
                <Text size="sm" c="dimmed">
                    <FormattedMessage id="pages.voting.description" />
                </Text>
            </div>

            {id ? (
                shown ? (
                    <>
                        <Button component={Link} to="/voting" variant="subtle" w="fit-content">
                            <FormattedMessage id="pages.voting.back" />
                        </Button>
                        <TopicCard topic={shown} />
                    </>
                ) : (
                    <Text c="dimmed">
                        <FormattedMessage id={isFetching ? "pages.voting.loading" : "pages.voting.empty"} />
                    </Text>
                )
            ) : topics.length === 0 ? (
                <Text c="dimmed">
                    <FormattedMessage id={isFetching ? "pages.voting.loading" : "pages.voting.empty"} />
                </Text>
            ) : (
                <div className={classes.list}>
                    {topics.map((item) => (
                        <TopicCard key={item.id} topic={item} compact />
                    ))}
                </div>
            )}
        </Flex>
    )
}

export default VotingPage
