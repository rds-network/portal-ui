import { Button, Checkbox, Divider, Flex, Loader, Text } from "@mantine/core"
import { useForm, zodResolver } from "@mantine/form"
import { useQuery } from "@tanstack/react-query"
import parse from "html-react-parser"
import { type ReactNode, useState } from "react"
import { FormattedMessage, useIntl } from "react-intl"
import ReactMarkdown from "react-markdown"
import { JoinGuide } from "src/pages/application/terms/JoinGuide"
import { locales } from "src/pages/application/terms/libs/locales"
import { ApplicationJoinApiService } from "src/shared/api/ApplicationJoinApiService"
import { z } from "zod"
import classes from "./Terms.module.scss"

interface TermsProps {
    onAccepted: () => void
}

function blank(value: string | null | undefined): boolean {
    return !value || !value.trim()
}

export const Terms = ({ onAccepted }: TermsProps) => {
    const intl = useIntl()
    const [accepted, setAccepted] = useState(false)

    const { data: cms, isLoading } = useQuery({
        queryKey: ["public-application-join"],
        queryFn: () => ApplicationJoinApiService.getPublic(),
        staleTime: 60_000,
        retry: 1,
    })

    const requiredMessage = { message: intl.formatMessage({ id: locales.required }) }
    const validationSchema = z.object({
        agree1: z.boolean(requiredMessage),
        agree2: z.boolean(requiredMessage),
    })

    const form = useForm({
        mode: "uncontrolled",
        validate: zodResolver(validationSchema),
        onValuesChange: (values) => {
            setAccepted(values["agree1"] && values["agree2"])
        },
    })

    // Until someone saves the page in the admin panel, the API returns Russian defaults for every
    // language. Those are skipped so that en/sr visitors see their own texts.
    const saved = cms?.updatedAt ? cms : null
    const title = !blank(saved?.title) ? saved!.title : null
    const body = !blank(saved?.body) ? saved!.body : null
    const agree1 = !blank(saved?.agree1Label) ? saved!.agree1Label : null
    const agree2 = !blank(saved?.agree2Label) ? saved!.agree2Label : null
    const button = !blank(saved?.buttonLabel) ? saved!.buttonLabel : null

    if (isLoading) {
        return (
            <Flex className={classes.root} justify="center" py="xl">
                <Loader />
            </Flex>
        )
    }

    const consent = (
        <div className={classes.consent}>
            <Checkbox
                key={form.key("agree1")}
                {...form.getInputProps("agree1")}
                label={parse(agree1 ?? intl.formatMessage({ id: locales.agree1 }))}
                size="md"
                radius="xs"
            />
            <Checkbox
                key={form.key("agree2")}
                {...form.getInputProps("agree2")}
                label={parse(agree2 ?? intl.formatMessage({ id: locales.agree2 }))}
                size="md"
                radius="xs"
            />
            <Button
                className={classes.button}
                disabled={!accepted}
                color="#1b3bb8"
                size="lg"
                radius="md"
                onClick={() => onAccepted()}
            >
                {button ?? <FormattedMessage id={locales.buttonApplication} />}
            </Button>
        </div>
    )

    // A body saved in the admin panel replaces the built-in guide.
    if (!body) return <JoinGuide title={title}>{consent}</JoinGuide>

    return (
        <Flex className={classes.root}>
            <Text className={classes.title}>{title ?? <FormattedMessage id={locales.title} />}</Text>
            <ReactMarkdown
                components={{
                    a: ({ href, children }: { href?: string; children?: ReactNode }) => (
                        <a href={href} target="_blank" rel="noopener noreferrer">
                            {children}
                        </a>
                    ),
                }}
            >
                {body}
            </ReactMarkdown>
            <Divider my="md" />
            {consent}
        </Flex>
    )
}
