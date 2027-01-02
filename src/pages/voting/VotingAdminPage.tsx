import {
    ActionIcon,
    Badge,
    Button,
    Checkbox,
    FileButton,
    Flex,
    Modal,
    NumberInput,
    SegmentedControl,
    Text,
    TextInput,
    Textarea,
    Title,
} from "@mantine/core"
import { useForm } from "@mantine/form"
import { notifications } from "@mantine/notifications"
import { IconPlus, IconTrash, IconUpload, IconX } from "@tabler/icons-react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import React, { useState } from "react"
import { FormattedMessage, useIntl } from "react-intl"
import { FilesApiService } from "src/shared/api/FilesApiService"
import {
    AdminVotingApiService,
    VotingTopicDto,
    VotingTopicWriteRequest,
} from "src/shared/api/VotingApiService"
import { setDocumentTitleByLocale } from "src/shared/hooks/useDocumentTitle"
import { SuccessNotification } from "src/shared/notifications/SuccessNotification"
import { VotingResults } from "./components/VotingResults"
import { VotingSummary } from "./components/VotingSummary"
import classes from "./VotingAdminPage.module.scss"

type OptionForm = {
    id?: string
    title: string
    description: string
    sortOrder: number
    active: boolean
    fileIds: string[]
    previews: { id: string; link: string }[]
}

type FormValues = {
    title: string
    description: string
    active: boolean
    voteMode: string
    resultsVisibility: string
    sortOrder: number
    options: OptionForm[]
}

const emptyOption = (sortOrder: number): OptionForm => ({
    title: "",
    description: "",
    sortOrder,
    active: true,
    fileIds: [],
    previews: [],
})

const VotingAdminPage: React.FC = () => {
    const intl = useIntl()
    const queryClient = useQueryClient()
    const [open, setOpen] = useState(false)
    const [edit, setEdit] = useState<VotingTopicDto | null>(null)
    const [uploadingOption, setUploadingOption] = useState<number | null>(null)

    setDocumentTitleByLocale("pages.votingAdmin.title")

    const form = useForm<FormValues>({
        initialValues: {
            title: "",
            description: "",
            active: true,
            voteMode: "SINGLE",
            resultsVisibility: "AFTER_CLOSE",
            sortOrder: 0,
            options: [emptyOption(0), emptyOption(1)],
        },
        validate: {
            title: (v) =>
                v.trim().length < 2 ? intl.formatMessage({ id: "pages.votingAdmin.required" }) : null,
            options: {
                title: (v) =>
                    v.trim().length < 1 ? intl.formatMessage({ id: "pages.votingAdmin.required" }) : null,
            },
        },
    })

    const { data: items = [], isFetching } = useQuery({
        queryKey: ["admin-voting"],
        queryFn: () => AdminVotingApiService.list(),
    })

    const refresh = () => queryClient.invalidateQueries({ queryKey: ["admin-voting"] })

    const saveMutation = useMutation({
        mutationFn: async (values: FormValues) => {
            const body: VotingTopicWriteRequest = {
                title: values.title.trim(),
                description: values.description.trim() || null,
                active: values.active,
                voteMode: values.voteMode,
                resultsVisibility: values.resultsVisibility,
                sortOrder: values.sortOrder,
                options: values.options.map((opt, index) => ({
                    id: opt.id || null,
                    title: opt.title.trim(),
                    description: opt.description.trim() || null,
                    sortOrder: opt.sortOrder ?? index,
                    active: opt.active,
                    fileIds: opt.fileIds,
                })),
            }
            if (edit) return AdminVotingApiService.update(edit.id, body)
            return AdminVotingApiService.create(body)
        },
        onSuccess: () => {
            refresh()
            setOpen(false)
            setEdit(null)
            notifications.show(
                SuccessNotification(
                    <Text size="sm">
                        <FormattedMessage id="pages.votingAdmin.saved" />
                    </Text>,
                    null
                )
            )
        },
        onError: () => {
            notifications.show({
                color: "red",
                message: intl.formatMessage({ id: "pages.votingAdmin.saveFailed" }),
            })
        },
    })

    const closeMutation = useMutation({
        mutationFn: (id: string) => AdminVotingApiService.close(id),
        onSuccess: refresh,
    })

    const deleteMutation = useMutation({
        mutationFn: (id: string) => AdminVotingApiService.remove(id),
        onSuccess: refresh,
    })

    const openCreate = () => {
        setEdit(null)
        form.setValues({
            title: "",
            description: "",
            active: true,
            voteMode: "SINGLE",
            resultsVisibility: "AFTER_CLOSE",
            sortOrder: 0,
            options: [emptyOption(0), emptyOption(1)],
        })
        setOpen(true)
    }

    const openEdit = (topic: VotingTopicDto) => {
        setEdit(topic)
        form.setValues({
            title: topic.title,
            description: topic.description ?? "",
            active: topic.active,
            voteMode: topic.voteMode,
            resultsVisibility: topic.resultsVisibility,
            sortOrder: topic.sortOrder,
            options: topic.options.map((opt, index) => ({
                id: opt.id,
                title: opt.title,
                description: opt.description ?? "",
                sortOrder: opt.sortOrder ?? index,
                active: opt.active,
                fileIds: opt.images.map((img) => img.id),
                previews: opt.images.map((img) => ({ id: img.id, link: img.link })),
            })),
        })
        setOpen(true)
    }

    const uploadImage = async (optionIndex: number, file: File | null) => {
        if (!file) return
        setUploadingOption(optionIndex)
        try {
            const resp = await FilesApiService.uploadFile(file)
            const id = resp.data?.id
            const link = resp.data?.link
            if (!id || !link) return
            const options = [...form.values.options]
            const option = { ...options[optionIndex] }
            option.fileIds = [...option.fileIds, id]
            option.previews = [...option.previews, { id, link }]
            options[optionIndex] = option
            form.setFieldValue("options", options)
        } finally {
            setUploadingOption(null)
        }
    }

    const removeImage = (optionIndex: number, fileId: string) => {
        const options = [...form.values.options]
        const option = { ...options[optionIndex] }
        option.fileIds = option.fileIds.filter((id) => id !== fileId)
        option.previews = option.previews.filter((p) => p.id !== fileId)
        options[optionIndex] = option
        form.setFieldValue("options", options)
    }

    return (
        <Flex className={classes.root} direction="column">
            <Flex justify="space-between" align="flex-start" gap="md" wrap="wrap">
                <div>
                    <Title order={2}>
                        <FormattedMessage id="pages.votingAdmin.title" />
                    </Title>
                    <Text size="sm" c="dimmed">
                        <FormattedMessage id="pages.votingAdmin.description" />
                    </Text>
                </div>
                <Button leftSection={<IconPlus size={16} />} onClick={openCreate}>
                    <FormattedMessage id="pages.votingAdmin.create" />
                </Button>
            </Flex>

            {items.length === 0 ? (
                <Text c="dimmed">
                    <FormattedMessage id={isFetching ? "pages.voting.loading" : "pages.voting.empty"} />
                </Text>
            ) : (
                <div className={classes.list}>
                    {items.map((topic) => (
                        <div key={topic.id} className={classes.row}>
                            <div className={classes.about}>
                                <Text fw={600}>{topic.title}</Text>
                                {topic.description && (
                                    <Text size="sm" c="dimmed">
                                        {topic.description}
                                    </Text>
                                )}
                                <Flex gap={6} mt={4} wrap="wrap">
                                    <Badge color={topic.open ? "teal" : "gray"} size="sm">
                                        <FormattedMessage
                                            id={topic.open ? "pages.voting.open" : "pages.voting.closed"}
                                        />
                                    </Badge>
                                    <Badge size="sm" variant="light">
                                        <FormattedMessage
                                            id={
                                                topic.voteMode === "MULTI"
                                                    ? "pages.voting.modeMulti"
                                                    : "pages.voting.modeSingle"
                                            }
                                        />
                                    </Badge>
                                    <Badge size="sm" variant="outline">
                                        <FormattedMessage
                                            id={
                                                topic.resultsVisibility === "LIVE"
                                                    ? "pages.votingAdmin.badgeLive"
                                                    : "pages.votingAdmin.badgeAfterClose"
                                            }
                                        />
                                    </Badge>
                                    <Badge size="sm" variant="dot">
                                        <FormattedMessage
                                            id="pages.votingAdmin.optionsCount"
                                            values={{ count: topic.options.length }}
                                        />
                                    </Badge>
                                    {topic.totalVotes != null && (
                                        <Badge size="sm" variant="outline">
                                            <FormattedMessage
                                                id="pages.voting.totalVotes"
                                                values={{ count: topic.totalVotes }}
                                            />
                                        </Badge>
                                    )}
                                </Flex>
                            </div>
                            <Flex gap="xs" wrap="wrap">
                                <Button size="xs" variant="light" onClick={() => openEdit(topic)}>
                                    <FormattedMessage id="pages.votingAdmin.edit" />
                                </Button>
                                {topic.open && (
                                    <Button
                                        size="xs"
                                        variant="outline"
                                        loading={closeMutation.isPending}
                                        onClick={() => closeMutation.mutate(topic.id)}
                                    >
                                        <FormattedMessage id="pages.votingAdmin.close" />
                                    </Button>
                                )}
                                <Button
                                    size="xs"
                                    color="red"
                                    variant="light"
                                    loading={deleteMutation.isPending}
                                    onClick={() => deleteMutation.mutate(topic.id)}
                                >
                                    <FormattedMessage id="pages.votingAdmin.delete" />
                                </Button>
                            </Flex>
                            <div className={classes.results}>
                                <div>
                                    <Text fw={600}>
                                        <FormattedMessage
                                            id={topic.open ? "pages.voting.resultsNow" : "pages.voting.results"}
                                        />
                                    </Text>
                                    <VotingSummary topic={topic} />
                                </div>
                                <VotingResults topic={topic} />
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <Modal
                opened={open}
                onClose={() => setOpen(false)}
                title={
                    <FormattedMessage
                        id={edit ? "pages.votingAdmin.editTitle" : "pages.votingAdmin.createTitle"}
                    />
                }
                size="xl"
            >
                <form
                    onSubmit={form.onSubmit((values) => {
                        if (values.options.length < 1) return
                        saveMutation.mutate(values)
                    })}
                >
                    <Flex direction="column" gap="sm">
                        <TextInput
                            label={intl.formatMessage({ id: "pages.votingAdmin.fieldTitle" })}
                            {...form.getInputProps("title")}
                        />
                        <Textarea
                            label={intl.formatMessage({ id: "pages.votingAdmin.fieldDescription" })}
                            minRows={2}
                            {...form.getInputProps("description")}
                        />
                        <Text size="sm" fw={500}>
                            <FormattedMessage id="pages.votingAdmin.fieldVoteMode" />
                        </Text>
                        <SegmentedControl
                            value={form.values.voteMode}
                            onChange={(v) => form.setFieldValue("voteMode", v)}
                            data={[
                                {
                                    value: "SINGLE",
                                    label: intl.formatMessage({ id: "pages.voting.modeSingle" }),
                                },
                                {
                                    value: "MULTI",
                                    label: intl.formatMessage({ id: "pages.voting.modeMulti" }),
                                },
                            ]}
                        />
                        <Text size="sm" fw={500}>
                            <FormattedMessage id="pages.votingAdmin.fieldResults" />
                        </Text>
                        <SegmentedControl
                            value={form.values.resultsVisibility}
                            onChange={(v) => form.setFieldValue("resultsVisibility", v)}
                            data={[
                                {
                                    value: "LIVE",
                                    label: intl.formatMessage({ id: "pages.votingAdmin.resultsLive" }),
                                },
                                {
                                    value: "AFTER_CLOSE",
                                    label: intl.formatMessage({ id: "pages.votingAdmin.resultsAfterClose" }),
                                },
                            ]}
                        />
                        <NumberInput
                            label={intl.formatMessage({ id: "pages.votingAdmin.fieldSort" })}
                            {...form.getInputProps("sortOrder")}
                        />
                        <Checkbox
                            label={intl.formatMessage({ id: "pages.votingAdmin.fieldActive" })}
                            {...form.getInputProps("active", { type: "checkbox" })}
                        />

                        <Flex justify="space-between" align="center" mt="sm">
                            <Text fw={600}>
                                <FormattedMessage id="pages.votingAdmin.options" />
                            </Text>
                            <Button
                                size="xs"
                                variant="light"
                                leftSection={<IconPlus size={14} />}
                                onClick={() =>
                                    form.insertListItem("options", emptyOption(form.values.options.length))
                                }
                            >
                                <FormattedMessage id="pages.votingAdmin.addOption" />
                            </Button>
                        </Flex>

                        {form.values.options.map((option, index) => (
                            <div key={option.id ?? index} className={classes.optionEditor}>
                                <Flex justify="space-between" align="center">
                                    <Text size="sm" fw={600}>
                                        <FormattedMessage
                                            id="pages.votingAdmin.optionN"
                                            values={{ n: index + 1 }}
                                        />
                                    </Text>
                                    <ActionIcon
                                        color="red"
                                        variant="subtle"
                                        disabled={form.values.options.length <= 1}
                                        onClick={() => form.removeListItem("options", index)}
                                    >
                                        <IconTrash size={16} />
                                    </ActionIcon>
                                </Flex>
                                <TextInput
                                    label={intl.formatMessage({ id: "pages.votingAdmin.optionTitle" })}
                                    {...form.getInputProps(`options.${index}.title`)}
                                />
                                <Textarea
                                    label={intl.formatMessage({ id: "pages.votingAdmin.optionDescription" })}
                                    minRows={2}
                                    {...form.getInputProps(`options.${index}.description`)}
                                />
                                <div className={classes.thumbs}>
                                    {option.previews.map((preview) => (
                                        <div key={preview.id} className={classes.thumb}>
                                            <img
                                                src={preview.link}
                                                alt=""
                                                className={classes.thumbImg}
                                            />
                                            <ActionIcon
                                                className={classes.thumbRemove}
                                                size="xs"
                                                color="dark"
                                                variant="filled"
                                                onClick={() => removeImage(index, preview.id)}
                                            >
                                                <IconX size={12} />
                                            </ActionIcon>
                                        </div>
                                    ))}
                                    <FileButton
                                        onChange={(file) => uploadImage(index, file)}
                                        accept="image/*"
                                    >
                                        {(props) => (
                                            <Button
                                                {...props}
                                                size="xs"
                                                variant="light"
                                                leftSection={<IconUpload size={14} />}
                                                loading={uploadingOption === index}
                                            >
                                                <FormattedMessage id="pages.votingAdmin.upload" />
                                            </Button>
                                        )}
                                    </FileButton>
                                </div>
                            </div>
                        ))}

                        <Flex justify="flex-end" gap="sm" mt="md">
                            <Button variant="default" onClick={() => setOpen(false)}>
                                <FormattedMessage id="pages.votingAdmin.cancel" />
                            </Button>
                            <Button type="submit" loading={saveMutation.isPending}>
                                <FormattedMessage id="pages.votingAdmin.save" />
                            </Button>
                        </Flex>
                    </Flex>
                </form>
            </Modal>
        </Flex>
    )
}

export default VotingAdminPage
