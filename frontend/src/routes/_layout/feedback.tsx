import { createFileRoute } from "@tanstack/react-router"
import { FeedbackScreen } from "@/components/Admin/FeatureScreens"
import { t } from "@/i18n/locale"

export const Route = createFileRoute("/_layout/feedback")({
  component: FeedbackScreen,
  head: () => ({ meta: [{ title: t("Feedback Review - Smart Heritage") }] }),
})
