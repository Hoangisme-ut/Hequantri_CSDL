import { formatLocale, t } from "@/i18n/locale"
import { Pencil, Radio, Trash2 } from "lucide-react"

import type { BeaconPublic } from "@/client"
import { EmptyState } from "@/components/Common/AdminPrimitives"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { Site } from "@/services/sites"

interface BeaconListProps {
  beacons: BeaconPublic[]
  sites: Site[]
  artifactLabels: Record<string, string>
  isLoading?: boolean
  onEdit: (beacon: BeaconPublic) => void
  onDeactivate: (beacon: BeaconPublic) => void
  deactivatingBeaconId?: string | null
}

function formatLastSeen(value?: string | null) {
  if (!value) return t("Never")

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return value

  return date.toLocaleString(formatLocale)
}

function formatBattery(value?: number | null) {
  if (value == null) return t("Unknown")
  return `${value}%`
}

export function BeaconList({
  beacons,
  sites,
  artifactLabels,
  isLoading = false,
  onEdit,
  onDeactivate,
  deactivatingBeaconId = null,
}: BeaconListProps) {
  const siteNames = new Map(sites.map((site) => [site.id, site.name]))

  if (isLoading) {
    return (
      <div className="p-8 text-center text-sm text-muted-foreground">
        {t("Loading beacons...")}{" "}
      </div>
    )
  }

  if (beacons.length === 0) {
    return (
      <EmptyState
        title={t("No beacons found")}
        description={t("Add a beacon or adjust your search and filters.")}
        icon={Radio}
      />
    )
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t("Proximity UUID")}</TableHead>
            <TableHead>Major / Minor</TableHead>
            <TableHead>{t("Site")}</TableHead>
            <TableHead>{t("Artifact")}</TableHead>
            <TableHead>{t("Battery")}</TableHead>
            <TableHead>{t("Last seen")}</TableHead>
            <TableHead>{t("Status")}</TableHead>
            <TableHead className="text-right">{t("Actions")}</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {beacons.map((beacon) => {
            const isActive = beacon.is_active ?? false
            const isDeactivating = deactivatingBeaconId === beacon.id

            return (
              <TableRow key={beacon.id}>
                <TableCell
                  className="max-w-[220px] truncate font-mono text-xs"
                  title={beacon.proximity_uuid}
                >
                  {beacon.proximity_uuid}
                </TableCell>

                <TableCell className="whitespace-nowrap">
                  {beacon.major} / {beacon.minor}
                </TableCell>

                <TableCell>
                  {siteNames.get(beacon.site_id) ?? (
                    <span className="text-muted-foreground">
                      {t("Unknown site")}
                    </span>
                  )}
                </TableCell>

                <TableCell>
                  {beacon.artifact_id ? (
                    (artifactLabels[beacon.artifact_id] ?? (
                      <span className="text-muted-foreground">
                        {t("Artifact")} {beacon.artifact_id}
                      </span>
                    ))
                  ) : (
                    <span className="text-muted-foreground">
                      {t("Unassigned")}
                    </span>
                  )}
                </TableCell>

                <TableCell>{formatBattery(beacon.battery_level)}</TableCell>

                <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                  {formatLastSeen(beacon.last_seen_at)}
                </TableCell>

                <TableCell>
                  <Badge variant={isActive ? "default" : "secondary"}>
                    {isActive ? t("Active") : t("Inactive")}
                  </Badge>
                </TableCell>

                <TableCell>
                  <div className="flex justify-end gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={t("Edit beacon")}
                      title={t("Edit beacon")}
                      onClick={() => onEdit(beacon)}
                    >
                      <Pencil className="size-4" />
                    </Button>

                    {isActive && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={t("Deactivate beacon")}
                        title={t("Deactivate beacon")}
                        disabled={isDeactivating}
                        onClick={() => onDeactivate(beacon)}
                      >
                        <Trash2 className="size-4 text-destructive" />
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
