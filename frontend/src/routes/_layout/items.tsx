import { t } from "@/i18n/locale"
import { createFileRoute } from "@tanstack/react-router"

import { ArtifactManagement } from "@/components/Artifacts/ArtifactManagement"

export const Route = createFileRoute("/_layout/items")({
  component: ArtifactManagement,
  head: () => ({
    meta: [{ title: t("Artifact Management - Smart Heritage") }],
  }),
})
