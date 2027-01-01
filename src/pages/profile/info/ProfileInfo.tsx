import { Anchor, Badge, Button, Container, Drawer, Flex, Modal, MultiSelect, Select, Text, Textarea, TextInput, Tooltip } from "@mantine/core"
import { DateInput } from "@mantine/dates"
import { useForm, zodResolver } from "@mantine/form"
import { useDisclosure } from "@mantine/hooks"
import { notifications } from "@mantine/notifications"
import { GenderEnumDto, UserInfoDto, UserInfoUpdateRequest } from "@rds-network/portal-api-axios"
import {
    IconBrandTelegram,
    IconBuildings,
    IconDeviceFloppy,
    IconGenderMale,
    IconGift,
    IconClock,
    IconHome,
    IconInfoCircle,
    IconMail,
    IconMapPin,
    IconMap,
    IconIdBadge,
    IconPencil,
    IconPhone,
    IconUserSearch,
} from "@tabler/icons-react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import dayjs from "dayjs"
import { useContext, useEffect, useMemo, useState } from "react"
import { FormattedMessage, useIntl } from "react-intl"
import { Link } from "react-router"
import { UserContext } from "src/app/providers/UserContext"
import commonClasses from "src/app/styles/private.module.scss"
import { ProfileAvatar } from "src/pages/profile/avatar/ProfileAvatar"
import { MupLetterModal } from "src/pages/profile/MupLetterModal"
import { UserMenu } from "src/pages/users/userMenu/UserMenu"
import { AchievementsApiService } from "src/shared/api/AchievementsApiService"
import { ImpersonationApiService } from "src/shared/api/ImpersonationApiService"
import { InboxApiService } from "src/shared/api/InboxApiService"
import { ProgramCuratorApiService } from "src/shared/api/ProgramCuratorApiService"
import { CitiesApiService } from "src/shared/api/CitiesApiService"
import {
    reportBlockOf,
    reportControllerNameOf,
    reportControlOf,
    lastSeenOf,
    mupLetterOf,
    dissolutionQueueOf,
    isAutoDissolution,
    secondaryProgramCodesOf,
    UserAccountApiService,
    UserApiService,
} from "src/shared/api/user/UserApiService"
import { UserSearch } from "src/shared/ui/userSearch/UserSearch"
import { Locale } from "src/shared/constants/Locales"
import { useProgramProjectFilter } from "src/shared/hooks/useProgramProjectFilter"
import { ErrorNotification } from "src/shared/notifications/ErrorNotification"
import { SuccessNotification } from "src/shared/notifications/SuccessNotification"
import { CitySelect } from "src/shared/ui/citySelect/CitySelect"
import { TextPropertyBox } from "src/shared/ui/propertyBox/TextPropertyBox"
import { HEATMAP_VIEWER_ROLES } from "src/pages/heatmap/lib/roles"
import { hasPermission, UserGroup } from "src/shared/user/roles"
import { getFullAddress } from "src/shared/utils/getFullAddress"
import { getLocalizedName } from "src/shared/utils/getLocalName"
import { z } from "zod"
import { ProgramTransferModal } from "../ProgramTransferModal"
import { ProgramSelectInline } from "../select/ProgramSelect"
import { ProjectSelectInline } from "../select/ProjectSelect"
import classes from "./ProfileInfo.module.scss"
import { IDBadge } from "src/shared/ui/badges/IDBadge"
import { VolunteerIDCard } from "src/pages/profile/idCard/VolunteerIDCard"

interface ProfileInfoProps {
    userInfo: UserInfoDto | undefined
    onUserInfoUpdate?: (userInfo: UserInfoDto) => void
    showSensitiveData?: boolean | undefined
}

export const ProfileInfo = ({ userInfo, onUserInfoUpdate, showSensitiveData }: ProfileInfoProps) => {
    const { user: currentUser, setUser } = useContext(UserContext)
    const queryClient = useQueryClient()
    const [opened, { open, close }] = useDisclosure(false)
    const [idCardOpened, { open: openIDCard, close: closeIDCard }] = useDisclosure(false)
    const [mupOpened, { open: openMup, close: closeMup }] = useDisclosure(false)
    const [controlModalOpen, setControlModalOpen] = useState(false)
    const [controllerLogin, setControllerLogin] = useState<string | null>(null)
    const [controlReason, setControlReason] = useState("")
    const [warningModalOpen, setWarningModalOpen] = useState(false)
    const [warningReason, setWarningReason] = useState("")
    const [transferOpen, setTransferOpen] = useState(false)
    const intl = useIntl()
    const locale = intl.locale as Locale

    const { data: cities = [] } = useQuery({
        queryKey: ["cities"],
        queryFn: () => CitiesApiService.getCities().then((response) => response.data),
    })

    const { data: warningCount = 0 } = useQuery({
        queryKey: ["overdue-warnings", userInfo?.username],
        queryFn: () => InboxApiService.overdueWarnings(userInfo!.username),
        enabled: !!userInfo?.username && !!showSensitiveData,
    })

    const { data: gratitude } = useQuery({
        queryKey: ["achievements", "gratitude", userInfo?.username],
        queryFn: () => AchievementsApiService.gratitude(userInfo!.username),
        enabled: !!userInfo?.username,
        staleTime: 60_000,
    })

    const { data: impersonation } = useQuery({
        queryKey: ["impersonation-status"],
        queryFn: () => ImpersonationApiService.status(),
        enabled: !!currentUser,
        staleTime: 5 * 60 * 1000,
    })

    const canImpersonateProfile =
        (!!impersonation?.canImpersonate ||
            hasPermission(currentUser, [UserGroup.ADMIN_SSO, UserGroup.ADMIN_VOLUNTEER])) &&
        !impersonation?.active &&
        !!userInfo?.username &&
        userInfo.username.toLowerCase() !==
            (impersonation?.realUsername ?? currentUser?.username ?? "").toLowerCase() &&
        !(userInfo.groups ?? []).includes(UserGroup.ADMIN_SSO)

    const { mutate: startImpersonation, isPending: isStartingImpersonation } = useMutation({
        mutationFn: async () => {
            await ImpersonationApiService.start(userInfo!.username)
            const account = await UserApiService.getCurrentAccount()
            setUser(account.data)
            await queryClient.invalidateQueries()
            return account.data
        },
        onSuccess: () => {
            window.location.assign("/")
        },
    })

    const { mutate: issueWarning, isPending: issuingWarning } = useMutation({
        mutationFn: () =>
            InboxApiService.issueOverdueWarning(userInfo!.username, {
                reason: warningReason.trim() || undefined,
            }),
        onSuccess: (result) => {
            setWarningModalOpen(false)
            setWarningReason("")
            queryClient.invalidateQueries({ queryKey: ["overdue-warnings", userInfo?.username] })
            notifications.show(
                SuccessNotification(
                    <Text size="sm">
                        <FormattedMessage
                            id="pages.profile.issueWarningDone"
                            values={{ count: result.warningCount }}
                        />
                    </Text>,
                    null
                )
            )
        },
    })

    const { mutate: enqueueDissolution, isPending: enqueueingDissolution } = useMutation({
        mutationFn: () => UserAccountApiService.enqueueDissolution(userInfo!.id),
        onSuccess: (updated) => {
            onUserInfoUpdate?.(updated)
            queryClient.invalidateQueries({ queryKey: ["getInfo", userInfo?.username] })
            queryClient.invalidateQueries({ queryKey: ["dissolution-queue"] })
            queryClient.invalidateQueries({ queryKey: ["report-overdue"] })
            notifications.show(
                SuccessNotification(
                    <Text size="sm">
                        <FormattedMessage id="pages.profile.dissolutionQueuedDone" />
                    </Text>,
                    null
                )
            )
        },
    })

    const { mutate: dequeueDissolution, isPending: dequeueingDissolution } = useMutation({
        mutationFn: () => UserAccountApiService.dequeueDissolution(userInfo!.id),
        onSuccess: (updated) => {
            onUserInfoUpdate?.(updated)
            queryClient.invalidateQueries({ queryKey: ["getInfo", userInfo?.username] })
            queryClient.invalidateQueries({ queryKey: ["dissolution-queue"] })
            queryClient.invalidateQueries({ queryKey: ["report-overdue"] })
            notifications.show(
                SuccessNotification(
                    <Text size="sm">
                        <FormattedMessage id="pages.profile.dissolutionDequeuedDone" />
                    </Text>,
                    null
                )
            )
        },
    })

    const { data: curatorRows = [] } = useQuery({
        queryKey: ["program-curators"],
        queryFn: () => ProgramCuratorApiService.list(),
        enabled: !!userInfo?.username,
    })
    const curatorPrograms = curatorRows
        .filter((row) => row.username.toLowerCase() === (userInfo?.username || "").toLowerCase())
        .map((row) => getLocalizedName({ nameRu: row.programNameRu, nameEn: row.programNameEn, nameSr: row.programNameSr }, locale))

    const validationSchema = z.object({
        city: z
            .string()
            .max(100, intl.formatMessage({ id: "pages.profile.validation.maxLetters" }, { count: 100 }))
            .refine(
                (val) => !val || !cities.length || cities.some((c) => c.name === val || c.nameCyrillic === val),
                intl.formatMessage({ id: "pages.profile.validation.cityNotInList" })
            )
            .or(z.literal("")),
        postalCode: z
            .string()
            .regex(/^\d{5}$/, intl.formatMessage({ id: "pages.profile.validation.invalidPostalCode" }))
            .optional()
            .or(z.literal("")),
        address: z
            .string()
            .max(200, intl.formatMessage({ id: "pages.profile.validation.maxLetters" }, { count: 200 }))
            .optional()
            .or(z.literal("")),
        birthDate: z
            .string()
            .refine(
                (val) => {
                    const date = dayjs(val, "YYYY-MM-DD", true)
                    return date.isValid() && date.isBefore(dayjs()) && date.isAfter(dayjs().subtract(120, "years"))
                },
                intl.formatMessage({ id: "pages.profile.validation.invalidBirthDate" })
            )
            .refine(
                (val) => {
                    const date = dayjs(val, "YYYY-MM-DD", true)
                    return date.isBefore(dayjs().subtract(18, "years"))
                },
                intl.formatMessage({ id: "pages.profile.validation.tooYoung" })
            )
            .optional()
            .or(z.literal("")),
        telegram: z
            .string()
            .regex(/^[a-zA-Z][a-zA-Z0-9_]*$/, intl.formatMessage({ id: "pages.profile.validation.invalidTelegram" }))
            .max(32, intl.formatMessage({ id: "pages.profile.validation.maxLetters" }, { count: 32 }))
            .optional()
            .or(z.literal("")),
        phone: z
            .string()
            .regex(/^\+?\d{10,15}$/, intl.formatMessage({ id: "pages.profile.validation.invalidPhone" }))
            .optional()
            .or(z.literal("")),
    })

    const form = useForm({
        initialValues: {
            city: userInfo?.city || "",
            postalCode: userInfo?.postalCode || "",
            address: userInfo?.address || "",
            birthDate: userInfo?.birthDate || "",
            telegram: userInfo?.telegram || "",
            phone: userInfo?.phone || "",
            gender: (userInfo?.gender as string) || "",
        },
        validate: zodResolver(validationSchema),
    })

    if (!userInfo) return null

    const onClickSave = async () => {
        const formValues = form.values

        if (form.validate().hasErrors) {
            return
        }

        const updateData: UserInfoUpdateRequest = {}
        if (formValues.city?.trim()) updateData.city = formValues.city.trim()
        if (formValues.postalCode?.trim()) updateData.postalCode = formValues.postalCode.trim()
        if (formValues.address?.trim()) updateData.address = formValues.address.trim()
        if (formValues.birthDate?.trim()) updateData.birthDate = formValues.birthDate.trim()
        if (formValues.telegram?.trim()) updateData.telegram = formValues.telegram.trim()
        if (formValues.phone?.trim()) updateData.phone = formValues.phone.trim()
        if (formValues.gender?.trim()) updateData.gender = formValues.gender as GenderEnumDto

        updateProfile(updateData)
    }

    const { mutate: updateProfile, isPending } = useMutation({
        mutationFn: async (data: UserInfoUpdateRequest) => {
            const targetUsername = userInfo.username

            const response = await UserApiService.updateInfo(targetUsername, data)
            return response.data
        },
        onSuccess: async (data) => {
            if (userInfo?.username === currentUser?.username) {
                setUser(data)
            }

            if (onUserInfoUpdate) {
                onUserInfoUpdate(data)
            }

            notifications.show(
                SuccessNotification(
                    <Text size="sm">
                        <FormattedMessage id="pages.profile.profileUpdated" />
                    </Text>,
                    null
                )
            )
            close()
        },
        onError: () => {
            notifications.show(
                ErrorNotification(
                    <Text size="sm">
                        <FormattedMessage id="pages.profile.updateError" />
                    </Text>
                )
            )
        },
    })

    const { mutateAsync: updateProgram } = useMutation({
        mutationFn: async (program: string | null) => {
            if (!program) return UserAccountApiService.clearProgram(userInfo.id)
            const response = await UserApiService.setProgram(userInfo.id, program)
            return response.data
        },
        onSuccess: async (data) => {
            if (userInfo?.username === currentUser?.username) {
                setUser(data)
            }

            if (onUserInfoUpdate) {
                onUserInfoUpdate(data)
            }

            notifications.show(
                SuccessNotification(
                    <Text size="sm">
                        <FormattedMessage id="pages.profile.profileUpdated" />
                    </Text>,
                    null
                )
            )
        },
        onError: () => {
            notifications.show(
                ErrorNotification(
                    <Text size="sm">
                        <FormattedMessage id="pages.profile.updateError" />
                    </Text>
                )
            )
        },
    })

    const { mutateAsync: transferProgram, isPending: isTransferring } = useMutation({
        mutationFn: async (values: { toProgramCode: string; reason: string; keepSecondary: boolean }) =>
            UserAccountApiService.transferProgram(userInfo!.id, {
                toProgramCode: values.toProgramCode,
                reason: values.reason || null,
                keepSecondary: values.keepSecondary,
            }),
        onSuccess: async (data) => {
            setTransferOpen(false)
            if (userInfo?.username === currentUser?.username) {
                setUser(data)
            }
            onUserInfoUpdate?.(data)
            queryClient.invalidateQueries({ queryKey: ["program-transfers", userInfo?.id] })
            notifications.show(
                SuccessNotification(
                    <Text size="sm">
                        <FormattedMessage id="pages.profile.profileUpdated" />
                    </Text>,
                    null
                )
            )
        },
        onError: () => {
            notifications.show(
                ErrorNotification(
                    <Text size="sm">
                        <FormattedMessage id="pages.profile.updateError" />
                    </Text>
                )
            )
        },
    })

    const { mutate: updateReportController, isPending: isUpdatingController } = useMutation({
        mutationFn: async (payload: { login: string | null; reason?: string }) =>
            payload.login === null
                ? UserAccountApiService.clearReportController(userInfo.id)
                : UserAccountApiService.setReportController(userInfo.id, payload.login, payload.reason),
        onSuccess: (data) => {
            if (userInfo?.username === currentUser?.username) {
                setUser(data)
            }
            onUserInfoUpdate?.(data)
            setControlModalOpen(false)
            setControllerLogin(null)
            setControlReason("")
            queryClient.invalidateQueries({ queryKey: ["controlled-by-me"] })
            notifications.show(
                SuccessNotification(
                    <Text size="sm">
                        <FormattedMessage id="pages.profile.profileUpdated" />
                    </Text>,
                    null
                )
            )
        },
        onError: () => {
            notifications.show(
                ErrorNotification(
                    <Text size="sm">
                        <FormattedMessage id="pages.profile.updateError" />
                    </Text>
                )
            )
        },
    })

    const secondaryFromUser = secondaryProgramCodesOf(userInfo)
    const [selectedSecondary, setSelectedSecondary] = useState<string[]>(secondaryFromUser)

    useEffect(() => {
        setSelectedSecondary(secondaryFromUser)
    }, [secondaryFromUser.join("|")])

    const { mutateAsync: updateSecondaryPrograms, isPending: isUpdatingSecondary } = useMutation({
        mutationFn: (codes: string[]) => UserAccountApiService.setSecondaryPrograms(userInfo!.id, codes),
        onSuccess: async (codes) => {
            setSelectedSecondary(codes)
            const refreshed = await UserApiService.getInfo(userInfo!.username).then((r) => r.data)
            if (userInfo?.username === currentUser?.username) {
                setUser(refreshed)
            }
            onUserInfoUpdate?.(refreshed)
            notifications.show(
                SuccessNotification(
                    <Text size="sm">
                        <FormattedMessage id="pages.profile.profileUpdated" />
                    </Text>,
                    null
                )
            )
        },
        onError: () => {
            setSelectedSecondary(secondaryFromUser)
            notifications.show(
                ErrorNotification(
                    <Text size="sm">
                        <FormattedMessage id="pages.profile.updateError" />
                    </Text>
                )
            )
        },
    })

    const { mutateAsync: updateProject } = useMutation({
        mutationFn: async (project: string | null) => {
            if (!project) return UserAccountApiService.clearProject(userInfo.id)
            const response = await UserApiService.setProject(userInfo.id, project)
            return response.data
        },
        onSuccess: async (data) => {
            if (userInfo?.username === currentUser?.username) {
                setUser(data)
            }

            if (onUserInfoUpdate) {
                onUserInfoUpdate(data)
            }

            notifications.show(
                SuccessNotification(
                    <Text size="sm">
                        <FormattedMessage id="pages.profile.profileUpdated" />
                    </Text>,
                    null
                )
            )
        },
        onError: () => {
            notifications.show(
                ErrorNotification(
                    <Text size="sm">
                        <FormattedMessage id="pages.profile.updateError" />
                    </Text>
                )
            )
        },
    })

    const iconTelegram = <IconBrandTelegram size={16} />
    const iconPhone = <IconPhone size={16} />
    const iconHome = <IconHome size={16} />
    const iconCity = <IconBuildings size={16} />
    const iconMap = <IconMapPin size={16} />
    const iconBirthday = <IconGift size={16} />
    const [isSyncing, setIsSyncing] = useState(false)
    const programValue = userInfo?.program?.code ?? null
    const projectValue = userInfo?.project?.code ?? null

    const [selectedProgram, setSelectedProgram] = useState<string | null>(programValue)
    const [selectedProject, setSelectedProject] = useState<string | null>(projectValue)

    useEffect(() => {
        if (selectedProgram !== programValue) {
            setSelectedProgram(programValue)
        }
        if (selectedProject !== projectValue) {
            setSelectedProject(projectValue)
        }
    }, [programValue, projectValue])

    const { programs, visiblePrograms, visibleProjects } = useProgramProjectFilter(selectedProgram, selectedProject)

    const secondaryOptions = useMemo(
        () =>
            programs
                .filter((program) => !programValue || program.code.toUpperCase() !== programValue.toUpperCase())
                .map((program) => ({
                    value: program.code,
                    label: getLocalizedName(program, locale),
                })),
        [programs, programValue, locale]
    )

    const reportBlock = reportBlockOf(userInfo)
    const reportBlockedByName = reportBlock.reportBlockedByFullName || reportBlock.reportBlockedBy || ""
    const reportControllerName = reportControllerNameOf(userInfo)
    const reportControl = reportControlOf(userInfo)
    const mupLetter = mupLetterOf(userInfo)
    const mupLetterSentLabel = mupLetter.mupLetterSentAt
        ? dayjs(mupLetter.mupLetterSentAt).format("DD.MM.YYYY")
        : ""
    const dissolutionQueue = dissolutionQueueOf(userInfo)
    const dissolutionQueued = !!dissolutionQueue.dissolutionQueuedAt
    const dissolutionQueuedLabel = dissolutionQueue.dissolutionQueuedAt
        ? dayjs(dissolutionQueue.dissolutionQueuedAt).format("DD.MM.YYYY")
        : ""
    const reportControllerAtLabel = reportControl.reportControllerAt
        ? dayjs(reportControl.reportControllerAt).format("DD.MM.YYYY HH:mm")
        : ""

    // Первичное назначение: админ или свой профиль без программы.
    // Смена уже назначенной — только через перевод (менеджер / куратор текущей программы).
    const isAdmin = hasPermission(currentUser, [UserGroup.ADMIN_SSO, UserGroup.ADMIN_VOLUNTEER])
    const isProgramManager = hasPermission(currentUser, [
        UserGroup.ADMIN,
        UserGroup.ADMIN_SSO,
        UserGroup.ADMIN_VOLUNTEER,
        UserGroup.MAIN_VOLUNTEER,
    ])
    const isOwnProfile = userInfo?.id === currentUser?.id
    const canManageDissolution = isProgramManager
    const hasProgram = !!programValue

    const canEditProgram = !hasProgram && (isAdmin || isOwnProfile)
    const canEditSecondary = isAdmin
    const canOpenHeatmap =
        hasPermission(currentUser, HEATMAP_VIEWER_ROLES) ||
        !!curatorRows.some((row) => row.username.toLowerCase() === (currentUser?.username || "").toLowerCase())

    // Пользователи могут редактировать только свой проект или админы
    const canEditProject = isOwnProfile || isAdmin

    // Разрешаем менять пол своему профилю и админам
    const canEditGender = isAdmin || isOwnProfile

    // Контроль назначают менеджеры и куратор программы волонтера — точную проверку делает бэкенд.
    const isCuratorOfThisProgram = curatorRows.some(
        (row) =>
            row.username.toLowerCase() === (currentUser?.username || "").toLowerCase() &&
            !!programValue &&
            row.programCode.toUpperCase() === programValue.toUpperCase()
    )
    const canTransferProgram = hasProgram && (isProgramManager || isCuratorOfThisProgram)
    const canViewProgramTransfers = canTransferProgram || isOwnProfile
    const { data: programTransfers = [] } = useQuery({
        queryKey: ["program-transfers", userInfo?.id],
        queryFn: () => UserAccountApiService.listProgramTransfers(userInfo!.id),
        enabled: !!userInfo?.id && canViewProgramTransfers,
        staleTime: 60_000,
    })
    const canManageReportControl =
        !!showSensitiveData &&
        !isOwnProfile &&
        (isProgramManager || isCuratorOfThisProgram)
    const mupCitizenship =
        (
            userInfo as UserInfoDto & {
                residencePermits?: { nationality?: string }[]
            }
        )?.residencePermits?.find((permit) => permit.nationality)?.nationality || ""
    const latestContractStart = userInfo?.contracts
        ?.map((contract) => contract.startDate)
        .filter((value): value is string => !!value)
        .sort()
        .at(-1)
    const mupPeriodFrom = latestContractStart ? dayjs(latestContractStart).format("DD.MM.YYYY") : ""

    const handleProgramChange = async (programCode: string | null) => {
        if (isSyncing) return

        const prevProgram = selectedProgram
        const prevProject = selectedProject

        setSelectedProgram(programCode)
        setSelectedProject(null)
        try {
            await updateProgram(programCode)
        } catch {
            setSelectedProgram(prevProgram)
            setSelectedProject(prevProject)
        }
    }

    const handleProjectChange = async (projectCode: string | null) => {
        if (isSyncing) return

        const prevProject = selectedProject

        setSelectedProject(projectCode)
        try {
            await updateProject(projectCode)
        } catch {
            setSelectedProject(prevProject)
        }
    }

    // Если выбрали программу, а текущий проект к ней не относится очищаем проект
    useEffect(() => {
        if (!selectedProgram || !selectedProject) return

        const normalizedSelectedProgram = selectedProgram.toUpperCase()

        const program = programs.find((p) => p.code.toUpperCase() === normalizedSelectedProgram)
        const allowed = program?.projectCodes ?? []

        if (!allowed.includes(selectedProject)) {
            setIsSyncing(true)
            setSelectedProject(null)
            setIsSyncing(false)
        }
    }, [selectedProgram, selectedProject, programs])

    return (
        <Flex direction="column" className={classes.infoContainer}>
            <Flex justify="space-between">
                <ProfileAvatar link={userInfo?.avatar?.link} editable={currentUser?.username === userInfo?.username} />

                <Flex gap="xs">
                    {!userInfo?.active && (
                        <Badge color="red" radius="md" variant="light">
                            <FormattedMessage id="pages.profile.deactivated" />
                        </Badge>
                    )}
                    {mupLetterSentLabel && (
                        <Badge color="grape" radius="md" variant="light">
                            <FormattedMessage
                                id="pages.profile.mupNotified"
                                values={{ date: mupLetterSentLabel }}
                            />
                        </Badge>
                    )}
                    {dissolutionQueued && !mupLetterSentLabel && canManageDissolution && (
                        <Badge
                            color={isAutoDissolution(dissolutionQueue.dissolutionQueuedBy) ? "blue" : "orange"}
                            radius="md"
                            variant="light"
                        >
                            <FormattedMessage
                                id={
                                    isAutoDissolution(dissolutionQueue.dissolutionQueuedBy)
                                        ? "pages.profile.absencesOverLimit"
                                        : "pages.profile.dissolutionQueued"
                                }
                                values={{ date: dissolutionQueuedLabel }}
                            />
                        </Badge>
                    )}
                    {dissolutionQueued &&
                        !mupLetterSentLabel &&
                        isOwnProfile &&
                        !canManageDissolution &&
                        isAutoDissolution(dissolutionQueue.dissolutionQueuedBy) && (
                        <Badge color="blue" radius="md" variant="light">
                            <FormattedMessage id="pages.profile.absencesOverLimit" />
                        </Badge>
                    )}
                    {warningCount > 0 && (
                        <Tooltip label={<FormattedMessage id="pages.profile.warningsHint" />}>
                            <Badge color={warningCount >= 3 ? "red" : "orange"} radius="md" variant="light">
                                <FormattedMessage id="pages.profile.warnings" values={{ count: warningCount }} />
                            </Badge>
                        </Tooltip>
                    )}
                    {warningCount >= 2 && (
                        <Badge color="dark" radius="md">
                            <FormattedMessage id="pages.profile.watchlist" />
                        </Badge>
                    )}
                    {reportBlock.reportBlocked && (
                        <Tooltip
                            multiline
                            w={320}
                            label={
                                reportBlock.reportBlockedReason || (
                                    <FormattedMessage id="pages.profile.reportBlockedHint" />
                                )
                            }
                        >
                            <Badge color="red" radius="md" variant="filled">
                                <FormattedMessage
                                    id="pages.profile.reportBlocked"
                                    values={{ name: reportBlockedByName }}
                                />
                            </Badge>
                        </Tooltip>
                    )}
                    {!!reportControllerName && (
                        <Flex direction="column" gap={2}>
                            <Tooltip
                                multiline
                                w={320}
                                label={
                                    reportControl.reportControllerReason || (
                                        <FormattedMessage id="pages.profile.reportControlHint" />
                                    )
                                }
                            >
                                <Badge color="teal" radius="md" variant="filled">
                                    <FormattedMessage
                                        id="pages.profile.reportControl"
                                        values={{ name: reportControllerName }}
                                    />
                                </Badge>
                            </Tooltip>
                            {(reportControl.reportControllerReason || reportControllerAtLabel) && (
                                <Text size="xs" c="dimmed" maw={280}>
                                    {reportControl.reportControllerReason}
                                    {reportControl.reportControllerReason && reportControllerAtLabel ? " · " : ""}
                                    {reportControllerAtLabel}
                                </Text>
                            )}
                        </Flex>
                    )}

                    {showSensitiveData && userInfo?.id !== currentUser?.id && (
                        <UserMenu user={userInfo} type="profile" onChanged={onUserInfoUpdate} />
                    )}
                </Flex>
            </Flex>
            <Text className={classes.userName}>{userInfo?.fullName}</Text>
            {showSensitiveData && (
                <Flex align="center" gap={6} mt={4}>
                    <IconClock size={16} />
                    <Text size="sm" fw={600}>
                        <FormattedMessage id="pages.profile.props.lastSeen" />
                        {": "}
                        {lastSeenOf(userInfo)
                            ? dayjs(lastSeenOf(userInfo)).format("DD MMM YYYY, HH:mm")
                            : intl.formatMessage({ id: "pages.profile.props.lastSeenNever" })}
                    </Text>
                </Flex>
            )}
            {((gratitude?.curator ?? 0) > 0 || (gratitude?.manager ?? 0) > 0) && (
                <Flex gap={6} wrap="wrap" mt={8}>
                    {(gratitude?.curator ?? 0) > 0 && (
                        <Badge color="teal" radius="md" variant="light">
                            <FormattedMessage id="pages.profile.curatorGratitude" />
                            {(gratitude?.curator ?? 0) > 1 ? ` · ${gratitude?.curator}` : ""}
                        </Badge>
                    )}
                    {(gratitude?.manager ?? 0) > 0 && (
                        <Badge color="yellow" radius="md" variant="light">
                            <FormattedMessage id="pages.profile.managerGratitude" />
                            {(gratitude?.manager ?? 0) > 1 ? ` · ${gratitude?.manager}` : ""}
                        </Badge>
                    )}
                </Flex>
            )}
            {curatorPrograms.length > 0 && (
                <Badge color="teal" radius="md" variant="light" mt={6} w="fit-content">
                    <FormattedMessage
                        id="pages.profile.curator"
                        values={{ programs: curatorPrograms.join(", ") }}
                    />
                </Badge>
            )}
            <IDBadge id={userInfo.id} />
            <Text size="sm" fw={500} mt={4}>
                <FormattedMessage id="pages.profile.primaryProgram" />
            </Text>
            <ProgramSelectInline
                value={selectedProgram}
                canEdit={canEditProgram}
                locale={locale}
                onChange={handleProgramChange}
                programsOverride={visiblePrograms}
            />
            {canTransferProgram && (
                <Button variant="light" size="xs" mt={6} w="fit-content" onClick={() => setTransferOpen(true)}>
                    <FormattedMessage id="pages.profile.programTransfer" />
                </Button>
            )}
            {canViewProgramTransfers && (
                <Flex direction="column" gap={4} mt="xs">
                    <Text size="sm" fw={500}>
                        <FormattedMessage id="pages.profile.programTransferHistory" />
                    </Text>
                    {programTransfers.length === 0 ? (
                        <Text size="sm" c="dimmed">
                            <FormattedMessage id="pages.profile.programTransferEmpty" />
                        </Text>
                    ) : (
                        programTransfers.slice(0, 5).map((item) => (
                            <Text key={item.id} size="xs" c="dimmed">
                                {dayjs(item.changedAt).format("DD.MM.YYYY")} ·{" "}
                                <FormattedMessage
                                    id="pages.profile.programTransferFromTo"
                                    values={{
                                        from: item.fromProgramCode || "—",
                                        to: item.toProgramCode,
                                    }}
                                />
                                {item.reason ? ` · ${item.reason}` : ""} · {item.changedBy}
                            </Text>
                        ))
                    )}
                </Flex>
            )}
            <ProgramTransferModal
                opened={transferOpen}
                onClose={() => setTransferOpen(false)}
                programs={visiblePrograms}
                currentProgramCode={selectedProgram}
                locale={locale}
                loading={isTransferring}
                onSubmit={(values) => {
                    void transferProgram(values)
                }}
            />
            <Text size="sm" fw={500} mt="xs">
                <FormattedMessage id="pages.profile.secondaryPrograms" />
            </Text>
            {canEditSecondary ? (
                <MultiSelect
                    data={secondaryOptions}
                    value={selectedSecondary}
                    onChange={(codes) => {
                        setSelectedSecondary(codes)
                        void updateSecondaryPrograms(codes)
                    }}
                    searchable
                    clearable
                    disabled={isUpdatingSecondary}
                    placeholder={intl.formatMessage({ id: "pages.profile.secondaryProgramsPlaceholder" })}
                    mt={4}
                />
            ) : (
                <Text size="sm" c="dimmed" mt={4}>
                    {selectedSecondary.length
                        ? selectedSecondary
                              .map((code) => {
                                  const program = programs.find((p) => p.code === code)
                                  return program ? getLocalizedName(program, locale) : code
                              })
                              .join(", ")
                        : "—"}
                </Text>
            )}
            <ProjectSelectInline
                value={selectedProject}
                canEdit={canEditProject}
                locale={locale}
                onChange={handleProjectChange}
                projectsOverride={visibleProjects}
            />
            {canOpenHeatmap && userInfo?.username && (
                <Anchor
                    component={Link}
                    to={`/volunteers/heatmap?search=${encodeURIComponent(userInfo.username)}`}
                    size="sm"
                    mt="xs"
                    style={{ display: "inline-flex", alignItems: "center", gap: 6, width: "fit-content" }}
                >
                    <IconMap size={16} />
                    <FormattedMessage id="pages.profile.openHeatmap" />
                </Anchor>
            )}
            {canManageReportControl && (
                <Flex direction="column" gap={6} mt="xs">
                    <Text size="sm" fw={500}>
                        <FormattedMessage id="pages.profile.reportControlLabel" />
                    </Text>
                    {reportControllerName ? (
                        <Flex direction="column" gap={4}>
                            <Flex align="center" gap={8} wrap="wrap">
                                <Badge color="teal" radius="md" variant="light">
                                    {reportControllerName}
                                </Badge>
                                <Button
                                    size="compact-xs"
                                    variant="subtle"
                                    color="red"
                                    loading={isUpdatingController}
                                    onClick={() => updateReportController({ login: null })}
                                >
                                    <FormattedMessage id="pages.profile.reportControlClear" />
                                </Button>
                            </Flex>
                            {(reportControl.reportControllerReason || reportControllerAtLabel) && (
                                <Text size="xs" c="dimmed">
                                    {reportControl.reportControllerReason}
                                    {reportControl.reportControllerReason && reportControllerAtLabel ? " · " : ""}
                                    {reportControllerAtLabel}
                                </Text>
                            )}
                        </Flex>
                    ) : (
                        <Button
                            size="compact-sm"
                            variant="light"
                            color="teal"
                            onClick={() => setControlModalOpen(true)}
                        >
                            <FormattedMessage id="pages.profile.reportControlAssign" />
                        </Button>
                    )}
                    <Modal
                        centered
                        opened={controlModalOpen}
                        onClose={() => setControlModalOpen(false)}
                        title={<FormattedMessage id="pages.profile.reportControlLabel" />}
                    >
                        <Text size="sm" c="dimmed">
                            <FormattedMessage id="pages.profile.reportControlDescription" />
                        </Text>
                        <UserSearch
                            label={<FormattedMessage id="pages.profile.reportControlLabel" />}
                            onUserChange={(picked) => setControllerLogin(picked?.username ?? null)}
                        />
                        <Textarea
                            mt="md"
                            minRows={3}
                            maxRows={6}
                            value={controlReason}
                            placeholder={intl.formatMessage({ id: "pages.profile.reportControlReasonPlaceholder" })}
                            onChange={(event) => setControlReason(event.currentTarget.value)}
                        />
                        <Flex mt="md" gap="sm" justify="flex-end">
                            <Button variant="outline" onClick={() => setControlModalOpen(false)}>
                                <FormattedMessage id="pages.user-list.report-block-cancel" />
                            </Button>
                            <Button
                                color="teal"
                                disabled={!controllerLogin}
                                loading={isUpdatingController}
                                onClick={() =>
                                    controllerLogin &&
                                    updateReportController({ login: controllerLogin, reason: controlReason })
                                }
                            >
                                <FormattedMessage id="pages.user-list.report-controller-submit" />
                            </Button>
                        </Flex>
                    </Modal>
                </Flex>
            )}
            <Container className={commonClasses.divider} />
            <TextPropertyBox
                name={"pages.profile.props.address"}
                value={
                    showSensitiveData
                        ? getFullAddress(userInfo?.postalCode, userInfo?.city, userInfo?.address)
                        : userInfo?.city
                }
                icon={<IconHome size={18} />}
                className={classes.propertyBox}
            />
            {showSensitiveData && (
                <TextPropertyBox
                    name={"pages.profile.props.gender"}
                    value={
                        userInfo?.gender
                            ? intl.formatMessage({ id: `pages.profile.props.gender.${userInfo.gender.toLowerCase()}` })
                            : intl.formatMessage({ id: "pages.profile.props.gender.notSelected" })
                    }
                    icon={<IconGenderMale size={18} />}
                    className={classes.propertyBox}
                />
            )}
            <TextPropertyBox
                name={"pages.profile.props.birthDate"}
                value={
                    showSensitiveData
                        ? dayjs(userInfo?.birthDate).format("DD MMMM YYYY")
                        : dayjs(userInfo?.birthDate).format("DD MMMM")
                }
                icon={<IconGift size={18} />}
                className={classes.propertyBox}
            />
            <Container className={commonClasses.divider} />
            {showSensitiveData && (
                <TextPropertyBox
                    name={"pages.profile.props.email"}
                    value={userInfo?.email}
                    icon={<IconMail size={18} />}
                    href={`mailto:${userInfo?.email}`}
                    className={classes.propertyBox}
                />
            )}
            <TextPropertyBox
                name={"pages.profile.props.telegram"}
                value={userInfo?.telegram}
                icon={<IconBrandTelegram size={18} />}
                href={`https://t.me/${userInfo?.telegram}`}
                className={classes.propertyBox}
            />
            {showSensitiveData && (
                <TextPropertyBox
                    name={"pages.profile.props.phone"}
                    value={userInfo?.phone}
                    icon={<IconPhone size={18} />}
                    className={classes.propertyBox}
                />
            )}
            {userInfo.active && (
                <Button
                    onClick={openIDCard}
                    className={classes.button}
                    variant="light"
                    color="teal"
                    rightSection={<IconIdBadge size={14} />}
                >
                    <FormattedMessage id={"pages.profile.buttons.idCard"} />
                </Button>
            )}
            {(userInfo?.id === currentUser?.id ||
                hasPermission(currentUser, [UserGroup.ADMIN_SSO, UserGroup.ADMIN_VOLUNTEER])) && (
                <Button
                    onClick={open}
                    className={classes.button}
                    variant="outline"
                    rightSection={<IconPencil size={14} />}
                >
                    <FormattedMessage id={"pages.profile.buttons.edit"} />
                </Button>
            )}
            {canImpersonateProfile && (
                <Button
                    onClick={() => startImpersonation()}
                    className={classes.button}
                    variant="outline"
                    loading={isStartingImpersonation}
                    rightSection={<IconUserSearch size={14} />}
                >
                    <FormattedMessage id="pages.user-list.menu-impersonate" />
                </Button>
            )}
            {hasPermission(currentUser, [UserGroup.ADMIN, UserGroup.ADMIN_SSO]) &&
                userInfo?.username && (
                    <>
                        <Button
                            onClick={openMup}
                            className={classes.button}
                            variant="outline"
                            rightSection={<IconMail size={14} />}
                        >
                            <FormattedMessage id="pages.mup.open" />
                        </Button>
                        <MupLetterModal
                            opened={mupOpened}
                            close={closeMup}
                            username={userInfo.username}
                            fullName={userInfo.fullName || ""}
                            birthDate={userInfo.birthDate ? dayjs(userInfo.birthDate).format("DD.MM.YYYY") : ""}
                            citizenship={mupCitizenship}
                            address={getFullAddress(userInfo.postalCode, userInfo.city, userInfo.address)}
                            phone={userInfo.phone || ""}
                            email={userInfo.email || ""}
                            periodFrom={mupPeriodFrom}
                        />
                    </>
                )}
            {hasPermission(currentUser, [
                UserGroup.ADMIN_VOLUNTEER,
                UserGroup.MAIN_VOLUNTEER,
                UserGroup.ADMIN,
                UserGroup.ADMIN_SSO,
            ]) &&
                userInfo?.id &&
                !isOwnProfile &&
                !mupLetterSentLabel &&
                (dissolutionQueued ? (
                    <Button
                        onClick={() => dequeueDissolution()}
                        className={classes.button}
                        variant="outline"
                        color="gray"
                        loading={dequeueingDissolution}
                    >
                        <FormattedMessage id="pages.profile.dissolutionDequeue" />
                    </Button>
                ) : (
                    <Button
                        onClick={() => enqueueDissolution()}
                        className={classes.button}
                        variant="outline"
                        color="orange"
                        loading={enqueueingDissolution}
                    >
                        <FormattedMessage id="pages.profile.dissolutionEnqueue" />
                    </Button>
                ))}
            {hasPermission(currentUser, [UserGroup.ADMIN_VOLUNTEER, UserGroup.MAIN_VOLUNTEER, UserGroup.ADMIN]) &&
                userInfo?.username &&
                !isOwnProfile &&
                warningCount < 3 && (
                    <>
                        <Button
                            onClick={() => setWarningModalOpen(true)}
                            className={classes.button}
                            variant="outline"
                            color="orange"
                        >
                            <FormattedMessage
                                id="pages.profile.issueWarning"
                                values={{ count: warningCount }}
                            />
                        </Button>
                        <Modal
                            opened={warningModalOpen}
                            onClose={() => setWarningModalOpen(false)}
                            title={<FormattedMessage id="pages.profile.issueWarningTitle" />}
                            centered
                        >
                            <Flex direction="column" gap="sm">
                                <Text size="sm">
                                    <FormattedMessage
                                        id="pages.profile.issueWarningHint"
                                        values={{ next: warningCount + 1 }}
                                    />
                                </Text>
                                <Textarea
                                    label={<FormattedMessage id="pages.profile.issueWarningReason" />}
                                    minRows={2}
                                    value={warningReason}
                                    onChange={(e) => setWarningReason(e.currentTarget.value)}
                                />
                                <Button loading={issuingWarning} color="orange" onClick={() => issueWarning()}>
                                    <FormattedMessage id="pages.profile.issueWarningConfirm" />
                                </Button>
                            </Flex>
                        </Modal>
                    </>
                )}
            <Modal
                opened={idCardOpened}
                onClose={closeIDCard}
                title={<FormattedMessage id="pages.profile.idCard.title" />}
                centered
                size="auto"
            >
                <VolunteerIDCard userInfo={userInfo} />
            </Modal>
            <Drawer opened={opened} onClose={close} title={<FormattedMessage id="pages.profile.documentTitle" />}>
                <form
                    onSubmit={(e) => {
                        e.preventDefault()
                        onClickSave()
                    }}
                >
                    <Flex direction="column" gap="md">
                        <CitySelect
                            leftSection={iconCity}
                            label={<FormattedMessage id="pages.profile.props.city" />}
                            withAsterisk
                            {...form.getInputProps("city")}
                        />
                        <TextInput
                            leftSection={iconMap}
                            label={<FormattedMessage id="pages.profile.props.postalCode" />}
                            {...form.getInputProps("postalCode")}
                        />
                        <TextInput
                            leftSection={iconHome}
                            label={<FormattedMessage id="pages.profile.props.address" />}
                            {...form.getInputProps("address")}
                        />
                        <DateInput
                            leftSection={iconBirthday}
                            valueFormat="DD MMMM YYYY"
                            label={<FormattedMessage id="pages.profile.props.birthDate" />}
                            value={form.values.birthDate ? dayjs(form.values.birthDate).toDate() : null}
                            onChange={(date) => {
                                form.setFieldValue("birthDate", date ? dayjs(date).format("YYYY-MM-DD") : "")
                            }}
                            error={form.errors.birthDate}
                            clearable
                        />
                        <TextInput
                            leftSection={iconTelegram}
                            label={<FormattedMessage id="pages.profile.props.telegram" />}
                            {...form.getInputProps("telegram")}
                        />
                        <TextInput
                            leftSection={iconPhone}
                            label={<FormattedMessage id="pages.profile.props.phone" />}
                            {...form.getInputProps("phone")}
                        />
                        <Select
                            leftSection={<IconGenderMale size={16} />}
                            label={
                                <Flex align="center" gap={6}>
                                    <FormattedMessage id="pages.profile.props.gender" />
                                    <Tooltip
                                        label={intl.formatMessage({ id: "pages.profile.props.gender.hint" })}
                                        multiline
                                        withArrow
                                        w={380}
                                        events={{ hover: true, focus: true, touch: true }}
                                        withinPortal
                                    >
                                        <span
                                            tabIndex={0}
                                            role="button"
                                            aria-label={intl.formatMessage({ id: "pages.profile.props.gender.hint" })}
                                            style={{ display: "inline-flex" }}
                                            onMouseDown={(e) => e.preventDefault()}
                                            onTouchStart={(e) => e.preventDefault()}
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            <IconInfoCircle size={14} />
                                        </span>
                                    </Tooltip>
                                </Flex>
                            }
                            data={[
                                {
                                    value: GenderEnumDto.Male,
                                    label: intl.formatMessage({ id: "pages.profile.props.gender.male" }),
                                },
                                {
                                    value: GenderEnumDto.Female,
                                    label: intl.formatMessage({ id: "pages.profile.props.gender.female" }),
                                },
                            ]}
                            disabled={!canEditGender}
                            {...form.getInputProps("gender")}
                        />
                        <Button type="submit" loading={isPending} rightSection={<IconDeviceFloppy size={14} />}>
                            <FormattedMessage id="pages.profile.buttons.save" />
                        </Button>
                    </Flex>
                </form>
            </Drawer>
        </Flex>
    )
}
