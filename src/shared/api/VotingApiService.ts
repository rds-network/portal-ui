import { RequestHttp } from "src/shared/http/RequestHttp"

export type VotingImageDto = {
    id: string
    name: string
    link: string
}

export type VotingOptionDto = {
    id: string
    title: string
    description?: string | null
    sortOrder: number
    active: boolean
    images: VotingImageDto[]
    voteCount?: number | null
}

export type VotingTopicDto = {
    id: string
    title: string
    description?: string | null
    active: boolean
    open: boolean
    voteMode: "SINGLE" | "MULTI" | string
    resultsVisibility: "LIVE" | "AFTER_CLOSE" | string
    startsAt?: string | null
    endsAt?: string | null
    sortOrder: number
    options: VotingOptionDto[]
    myOptionIds?: string[]
    totalVotes?: number | null
    resultsVisible?: boolean
}

export type VotingOptionWriteRequest = {
    id?: string | null
    title: string
    description?: string | null
    sortOrder: number
    active: boolean
    fileIds: string[]
}

export type VotingTopicWriteRequest = {
    title: string
    description?: string | null
    active: boolean
    voteMode: string
    resultsVisibility: string
    startsAt?: string | null
    endsAt?: string | null
    sortOrder: number
    options: VotingOptionWriteRequest[]
}

const alive = (status: number) => status === 200 || status === 204 || status === 404 || status >= 500

export const VotingApiService = {
    async list(): Promise<VotingTopicDto[]> {
        const response = await RequestHttp.get<VotingTopicDto[]>("/voting", { validateStatus: alive })
        if (response.status !== 200) return []
        return response.data ?? []
    },

    async get(id: string): Promise<VotingTopicDto | null> {
        const response = await RequestHttp.get<VotingTopicDto>(`/voting/${id}`, { validateStatus: alive })
        if (response.status !== 200) return null
        return response.data
    },

    async vote(id: string, optionIds: string[]): Promise<VotingTopicDto> {
        const response = await RequestHttp.post<VotingTopicDto>(`/voting/${id}/vote`, { optionIds })
        return response.data
    },
}

export const AdminVotingApiService = {
    async list(): Promise<VotingTopicDto[]> {
        const response = await RequestHttp.get<VotingTopicDto[]>("/admin/voting", { validateStatus: alive })
        if (response.status !== 200) return []
        return response.data ?? []
    },

    async get(id: string): Promise<VotingTopicDto | null> {
        const response = await RequestHttp.get<VotingTopicDto>(`/admin/voting/${id}`, { validateStatus: alive })
        if (response.status !== 200) return null
        return response.data
    },

    async create(body: VotingTopicWriteRequest): Promise<VotingTopicDto> {
        const response = await RequestHttp.post<VotingTopicDto>("/admin/voting", body)
        return response.data
    },

    async update(id: string, body: VotingTopicWriteRequest): Promise<VotingTopicDto> {
        const response = await RequestHttp.patch<VotingTopicDto>(`/admin/voting/${id}`, body)
        return response.data
    },

    async close(id: string): Promise<VotingTopicDto> {
        const response = await RequestHttp.post<VotingTopicDto>(`/admin/voting/${id}/close`)
        return response.data
    },

    async remove(id: string): Promise<void> {
        await RequestHttp.delete(`/admin/voting/${id}`, { validateStatus: alive })
    },
}
