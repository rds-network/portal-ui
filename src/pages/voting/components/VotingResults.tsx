import { FormattedMessage } from "react-intl"
import { VotingTopicDto } from "src/shared/api/VotingApiService"
import classes from "./VotingResults.module.scss"

/** Голоса по вариантам, от популярного к непопулярному. Администратор видит их и до закрытия голосования. */
export const VotingResults = ({ topic }: { topic: VotingTopicDto }) => {
    const total = topic.totalVotes ?? 0
    const options = [...topic.options].sort((a, b) => (b.voteCount ?? 0) - (a.voteCount ?? 0))
    const best = options[0]?.voteCount

    return (
        <ul className={classes.results}>
            {options.map((option) => {
                const count = option.voteCount ?? 0
                const percent = total ? Math.round((count / total) * 100) : 0
                return (
                    <li key={option.id} className={count > 0 && count === best ? classes.leader : undefined}>
                        {option.images[0] ? (
                            <img src={option.images[0].link} alt="" className={classes.image} loading="lazy" />
                        ) : (
                            <span className={classes.image} aria-hidden />
                        )}
                        <span className={classes.name}>{option.title}</span>
                        <span className={classes.count}>
                            <FormattedMessage id="pages.votingAdmin.result" values={{ count, percent }} />
                        </span>
                        <span className={classes.bar} aria-hidden>
                            <span style={{ width: `${percent}%` }} />
                        </span>
                        {option.description && <span className={classes.about}>{option.description}</span>}
                    </li>
                )
            })}
        </ul>
    )
}
