import { UserInfoDto } from "@rds-network/portal-api-axios"
import { hasPermission } from "src/shared/user/roles"

export const HEATMAP_MANAGER_ROLES = ["ADMIN", "ADMIN_VOLUNTEER", "MAIN_VOLUNTEER", "ADMIN_SSO"]

export const HEATMAP_VIEWER_ROLES = [...HEATMAP_MANAGER_ROLES, "INTERVIEWER"]

export const hasManagerHeatmapAccess = (user: UserInfoDto | null): boolean => {
    return hasPermission(user, HEATMAP_MANAGER_ROLES)
}

export const hasAccess = (user: UserInfoDto | null, isCurator = false): boolean => {
    return hasPermission(user, HEATMAP_VIEWER_ROLES) || isCurator
}
