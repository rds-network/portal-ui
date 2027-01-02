import { Text } from "@mantine/core"
import { FormattedMessage } from "react-intl"
import { VotingTopicDto } from "src/shared/api/VotingApiService"

/** Итог одной фразой: кто лидирует или победил и сколько голосов набрал. */
export const VotingSummary = ({ topic }: { topic: VotingTopicDto }) => {
    const total = topic.totalVotes ?? 0
    if (total === 0)
        return (
            <Text size="sm" c="dimmed">
                <FormattedMessage id="pages.votingAdmin.noVotes" />
            </Text>
        )

    const count = Math.max(...topic.options.map((option) => option.voteCount ?? 0))
    const leaders = topic.options.filter((option) => option.voteCount === count)
    const id = leaders.length > 1 ? "pages.voting.tie" : topic.open ? "pages.voting.leading" : "pages.voting.winner"

    return (
        <Text size="sm">
            <FormattedMessage
                id={id}
                values={{ name: leaders.map((option) => `«${option.title}»`).join(", "), count, total }}
            />
        </Text>
    )
}
