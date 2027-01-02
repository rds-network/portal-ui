import { Text } from "@mantine/core"
import { FormattedMessage } from "react-intl"
import { VotingTopicDto } from "src/shared/api/VotingApiService"
import classes from "./VotingResults.module.scss"

/** Голоса по вариантам, от популярного к непопулярному. Администратор видит их и до закрытия голосования. */
export const VotingResults = ({ topic }: { topic: VotingTopicDto }) => {
    const total = topic.totalVotes ?? 0
    if (total === 0)
        return (
            <Text size="sm" c="dimmed">
                <FormattedMessage id="pages.votingAdmin.noVotes" />
            </Text>
        )

    const options = [...topic.options].sort((a, b) => (b.voteCount ?? 0) - (a.voteCount ?? 0))
    const best = options[0].voteCount

    return (
        <ul className={classes.results}>
            {options.map((option) => {
                const count = option.voteCount ?? 0
                const percent = Math.round((count / total) * 100)
                return (
                    <li key={option.id} className={count === best ? classes.leader : undefined}>
                        <span className={classes.name}>{option.title}</span>
                        <span className={classes.count}>
                            <FormattedMessage id="pages.votingAdmin.result" values={{ count, percent }} />
                        </span>
                        <span className={classes.bar} aria-hidden>
                            <span style={{ width: `${percent}%` }} />
                        </span>
                    </li>
                )
            })}
        </ul>
    )
}
