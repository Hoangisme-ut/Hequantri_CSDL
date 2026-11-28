import { t } from "@/i18n/locale"
import { createFileRoute } from "@tanstack/react-router"

import { AnalyticsScreen } from "@/components/Admin/FeatureScreens"

export const Route = createFileRoute("/_layout/analytics")({
  component: AnalyticsScreen,
  head: () => ({
    meta: [{ title: t("Analytics & Reports - Smart Heritage") }],
  }),
})
