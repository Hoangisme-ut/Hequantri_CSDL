import { t } from "@/i18n/locale"
import { createFileRoute } from "@tanstack/react-router"

import { BeaconManagementScreen } from "@/components/Admin/FeatureScreens"

export const Route = createFileRoute("/_layout/beacons")({
  component: BeaconManagementScreen,
  head: () => ({ meta: [{ title: t("Beacon Management - Smart Heritage") }] }),
})
