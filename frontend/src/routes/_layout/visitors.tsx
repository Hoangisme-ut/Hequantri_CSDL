import { createFileRoute } from "@tanstack/react-router"
import { VisitorsScreen } from "@/components/Admin/FeatureScreens"
import { t } from "@/i18n/locale"

export const Route = createFileRoute("/_layout/visitors")({
  component: VisitorsScreen,
  head: () => ({ meta: [{ title: t("Visitors - Smart Heritage") }] }),
})
