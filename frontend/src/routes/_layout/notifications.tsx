import { createFileRoute } from "@tanstack/react-router"
import { NotificationsScreen } from "@/components/Admin/FeatureScreens"
import { t } from "@/i18n/locale"

export const Route = createFileRoute("/_layout/notifications")({
  component: NotificationsScreen,
  head: () => ({ meta: [{ title: t("Notifications - Smart Heritage") }] }),
})
