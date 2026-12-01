import { Button, Checkbox, Flex, Modal, Select, Text, Textarea } from "@mantine/core"
import { useForm, zodResolver } from "@mantine/form"
import { ProgramDto } from "@rds-network/portal-api-axios"
import { useIntl } from "react-intl"
import { getLocalizedName } from "src/shared/utils/getLocalName"
import { z } from "zod"

type ProgramTransferModalProps = {
    opened: boolean
    onClose: () => void
    programs: ProgramDto[]
    currentProgramCode: string | null | undefined
    locale: string
    loading?: boolean
    onSubmit: (values: { toProgramCode: string; reason: string; keepSecondary: boolean }) => void
}

export const ProgramTransferModal = ({
    opened,
    onClose,
    programs,
    currentProgramCode,
    locale,
    loading,
    onSubmit,
}: ProgramTransferModalProps) => {
    const intl = useIntl()
    const schema = z.object({
        toProgramCode: z.string().min(1),
        reason: z.string().max(1000),
        keepSecondary: z.boolean(),
    })
    const form = useForm({
        initialValues: {
            toProgramCode: "",
            reason: "",
            keepSecondary: false,
        },
        validate: zodResolver(schema),
    })

    const options = programs
        .filter((program) => !currentProgramCode || program.code.toUpperCase() !== currentProgramCode.toUpperCase())
        .map((program) => ({
            value: program.code,
            label: getLocalizedName(program, locale),
        }))

    return (
        <Modal
            opened={opened}
            onClose={onClose}
            title={intl.formatMessage({ id: "pages.profile.programTransferTitle" })}
            centered
        >
            <form
                onSubmit={form.onSubmit((values) =>
                    onSubmit({
                        toProgramCode: values.toProgramCode,
                        reason: values.reason.trim(),
                        keepSecondary: values.keepSecondary,
                    })
                )}
            >
                <Flex direction="column" gap="sm">
                    <Text size="sm" c="dimmed">
                        {intl.formatMessage({ id: "pages.profile.programTransferHint" })}
                    </Text>
                    <Select
                        label={intl.formatMessage({ id: "pages.profile.programTransferTo" })}
                        data={options}
                        searchable
                        required
                        {...form.getInputProps("toProgramCode")}
                    />
                    <Textarea
                        label={intl.formatMessage({ id: "pages.profile.programTransferReason" })}
                        maxLength={1000}
                        autosize
                        minRows={2}
                        {...form.getInputProps("reason")}
                    />
                    <Checkbox
                        label={intl.formatMessage({ id: "pages.profile.programTransferKeepSecondary" })}
                        {...form.getInputProps("keepSecondary", { type: "checkbox" })}
                    />
                    <Flex justify="flex-end" gap="sm" mt="sm">
                        <Button variant="default" onClick={onClose} disabled={loading}>
                            {intl.formatMessage({ id: "pages.profile.programTransferCancel" })}
                        </Button>
                        <Button type="submit" loading={loading}>
                            {intl.formatMessage({ id: "pages.profile.programTransferSubmit" })}
                        </Button>
                    </Flex>
                </Flex>
            </form>
        </Modal>
    )
}
