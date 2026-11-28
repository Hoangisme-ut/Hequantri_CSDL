import { t } from "@/i18n/locale"
import {
  Archive,
  BarChart3,
  Bell,
  MapPin,
  MessageSquare,
  Radio,
  Shield,
  UsersRound,
} from "lucide-react"

import { MetricCard } from "@/components/Common/AdminPrimitives"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

export type PreviewScreenName =
  | "sites"
  | "edit-site"
  | "artifacts"
  | "beacons"
  | "analytics"
  | "feedback"
  | "visitors"
  | "notifications"
  | "account"
  | "settings"
  | "team"

const sites = [
  [
    "Yorkshire Museum",
    "York, North Yorkshire",
    "2",
    "BCN-001, BCN-002",
    t("Active"),
  ],
  [
    "St Mary's Abbey",
    "York, North Yorkshire",
    "2",
    "BCN-003, BCN-004",
    t("Active"),
  ],
  [
    "Clifford's Tower",
    "York, North Yorkshire",
    "2",
    "BCN-005, BCN-006",
    t("Active"),
  ],
]
const artifacts = [
  [
    "ART-001",
    t("Roman oil lamp"),
    "Yorkshire Museum",
    t("Published"),
    "BCN-001",
  ],
  [
    "ART-002",
    t("Viking brooch"),
    "Yorkshire Museum",
    t("Published"),
    "BCN-002",
  ],
  ["ART-003", t("Stone capital"), "St Mary's Abbey", t("Published"), "BCN-003"],
  [
    "ART-004",
    t("Abbey floor tile"),
    "St Mary's Abbey",
    t("Published"),
    "BCN-004",
  ],
  ["ART-005", t("Silver penny"), "Clifford's Tower", t("Draft"), "BCN-005"],
]
const beacons = [
  [
    "BCN-001",
    "Yorkshire Museum",
    "ART-001 · Roman oil lamp",
    t("Assigned"),
    t("Online"),
  ],
  [
    "BCN-002",
    "Yorkshire Museum",
    "ART-002 · Viking brooch",
    t("Assigned"),
    t("Online"),
  ],
  [
    "BCN-003",
    "St Mary's Abbey",
    "ART-003 · Stone capital",
    t("Assigned"),
    t("Online"),
  ],
  [
    "BCN-004",
    "St Mary's Abbey",
    "ART-004 · Abbey floor tile",
    t("Assigned"),
    t("Offline"),
  ],
  ["BCN-007", t("— No site —"), t("Unassigned"), t("Unassigned"), t("Unknown")],
]
const feedback = [
  [
    "FB-026",
    "Mila Patel",
    "ART-001 · Yorkshire Museum",
    t("Pending"),
    "15 Sep 2026",
  ],
  [
    "FB-025",
    "James Wright",
    "ART-003 · St Mary's Abbey",
    t("Pending"),
    "14 Sep 2026",
  ],
  [
    "FB-023",
    "Oliver Chen",
    "ART-002 · Yorkshire Museum",
    t("Approved"),
    "11 Sep 2026",
  ],
]
const visitors = [
  ["Mila Patel", "Yorkshire Museum", "FB-026", "15 Sep 2026"],
  ["James Wright", "St Mary's Abbey", "FB-025", "14 Sep 2026"],
  ["Emma Wilson", "Clifford's Tower", "FB-024", "13 Sep 2026"],
]
const staff = [
  ["Alex Morgan · DEMO", t("Administrator"), t("All 3 sites"), t("Active")],
  ["Priya Shah · DEMO", t("Editor"), "Yorkshire Museum", t("Active")],
  ["Ben Carter · DEMO", t("Viewer"), "St Mary's Abbey", t("Active")],
  ["Nora Ellis · DEMO", t("Editor"), "Clifford's Tower", t("Invited")],
]

const catalog: Record<
  PreviewScreenName,
  { title: string; subtitle: string; headers: string[]; rows: string[][] }
> = {
  sites: {
    title: t("Site Inventory"),
    subtitle: t("Three heritage sites · demo records"),
    headers: [
      t("Site name"),
      t("Location"),
      t("Artifacts"),
      t("Beacons"),
      t("Lifecycle"),
    ],
    rows: sites,
  },
  artifacts: {
    title: t("Artifacts"),
    subtitle: t("Artifact catalog · demo records"),
    headers: ["ID", t("Artifact name"), t("Site"), t("Status"), t("Beacon")],
    rows: artifacts,
  },
  beacons: {
    title: t("Beacon Inventory"),
    subtitle: t("Connectivity and assignments · demo records"),
    headers: [
      t("Beacon ID"),
      t("Site"),
      t("Artifact"),
      t("Assignment"),
      t("Connectivity"),
    ],
    rows: beacons,
  },
  feedback: {
    title: t("Visitor Feedback"),
    subtitle: t("Moderation queue · demo records"),
    headers: ["ID", t("Visitor"), t("Artifact / Site"), t("Status"), t("Date")],
    rows: feedback,
  },
  visitors: {
    title: t("Visitor Directory"),
    subtitle: t("Sample visitor records · demo only"),
    headers: [t("Visitor"), t("Feedback site"), t("Submission"), t("Date")],
    rows: visitors,
  },
  team: {
    title: t("Staff Directory"),
    subtitle: t("Example team configuration · demo only"),
    headers: [t("Name"), t("Role"), t("Site scope"), t("Status")],
    rows: staff,
  },
  "edit-site": {
    title: t("Edit Site · Yorkshire Museum"),
    subtitle: t("Site details · demo values"),
    headers: [t("Field"), t("Value")],
    rows: [
      [t("Site ID"), "YM-001"],
      [t("Address"), "Museum Gardens, York"],
      ["County / region", "North Yorkshire"],
      [t("Country"), t("United Kingdom")],
      [t("Lifecycle"), t("Active")],
      [
        t("Description"),
        t(
          "A museum in the heart of York with Roman, Viking and medieval collections.",
        ),
      ],
    ],
  },
  analytics: {
    title: t("Analytics & Reports"),
    subtitle: t("September 2026 · demo metrics"),
    headers: [
      t("Site name"),
      t("Visits"),
      t("Content views"),
      t("Interactions"),
      t("Visit share"),
    ],
    rows: [
      ["Yorkshire Museum", "6,240", "8,232", "2,160", "50%"],
      ["St Mary's Abbey", "3,820", "5,660", "1,340", "31%"],
      ["Clifford's Tower", "2,420", "4,748", "820", "19%"],
    ],
  },
  notifications: {
    title: t("Activity Inbox"),
    subtitle: t("System alerts · demo only"),
    headers: [t("Alert"), t("Context"), t("Date"), t("State")],
    rows: [
      [
        "Beacon BCN-004 offline",
        "St Mary's Abbey · ART-004",
        "15 Sep 2026",
        t("Unread"),
      ],
      [
        t("3 feedback submissions pending"),
        "FB-026, FB-025, FB-024",
        "15 Sep 2026",
        t("Unread"),
      ],
      [
        t("2 artifacts in draft"),
        "ART-005 and ART-006",
        "10 Sep 2026",
        t("Unread"),
      ],
    ],
  },
  account: {
    title: t("Account"),
    subtitle: t("Profile and preferences · demo only"),
    headers: [t("Preference"), t("Value")],
    rows: [
      [t("Name"), "Alex Morgan"],
      ["Email", "alex.morgan@example.org · DEMO"],
      [t("Role"), t("Administrator")],
      [t("Site access"), t("All 3 sites · DEMO")],
      [t("Language"), t("English (United Kingdom)")],
      [t("Time zone"), "Europe/London"],
    ],
  },
  settings: {
    title: t("Settings"),
    subtitle: t("Organisation preferences · demo only"),
    headers: [t("Category"), t("Preview values")],
    rows: [
      [t("General"), "Smart Heritage · Europe/London"],
      [t("Languages"), t("English · French · German")],
      [t("Reports"), t("Monthly · All sites")],
      [t("Notifications"), t("Beacon alerts · Feedback moderation")],
      [t("Security"), t("Two-step verification policy")],
    ],
  },
}

function Panel({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <Card className="gap-0 overflow-hidden border-border/70 bg-card shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between border-b border-border/70 px-4 py-3 md:px-5">
        <CardTitle className="text-sm">{title}</CardTitle>
        <Badge variant="secondary">DEMO</Badge>
      </CardHeader>
      <CardContent className="p-4 md:p-5">{children}</CardContent>
    </Card>
  )
}

function DemoTable({ headers, rows }: { headers: string[]; rows: string[][] }) {
  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            {headers.map((header) => (
              <TableHead key={header}>{header}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row[0]}>
              {row.map((cell, index) => (
                <TableCell
                  key={`${row[0]}-${index}`}
                  className={
                    index === 0 ? "font-medium" : "text-muted-foreground"
                  }
                >
                  {cell}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

export function PreviewScreen({ screen = "overview" }: { screen?: string }) {
  if (screen === "overview") return <Overview />
  const content = catalog[screen as PreviewScreenName]
  if (!content)
    return (
      <Panel title={t("Screen not found")}>
        <p className="text-sm text-muted-foreground">
          {t("Choose a screen from the Preview sidebar.")}{" "}
        </p>
      </Panel>
    )

  return (
    <div className="flex flex-col gap-4 md:gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">{content.title}</h2>
          <p className="text-sm text-muted-foreground">{content.subtitle}</p>
        </div>
        <Badge className="bg-amber-500 text-slate-950 hover:bg-amber-500">
          {t("DEMO DATA")}{" "}
        </Badge>
      </div>
      {screen === "artifacts" && (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            label={t("Total")}
            value="6"
            detail={t("Illustrative artifacts")}
            icon={Archive}
          />
          <MetricCard
            label={t("Published")}
            value="4"
            detail={t("Demo state")}
            icon={Archive}
          />
          <MetricCard
            label={t("Draft")}
            value="2"
            detail={t("Demo state")}
            icon={Archive}
          />
          <MetricCard
            label={t("Sites")}
            value="3"
            detail={t("Demo network")}
            icon={MapPin}
          />
        </div>
      )}
      {screen === "beacons" && (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            label={t("Total beacons")}
            value="8"
            detail={t("Demo inventory")}
            icon={Radio}
          />
          <MetricCard
            label={t("Online")}
            value="5"
            detail={t("Illustrative status")}
            icon={Radio}
          />
          <MetricCard
            label={t("Offline")}
            value="1"
            detail="BCN-004 · DEMO"
            icon={Radio}
          />
          <MetricCard
            label={t("Unassigned")}
            value="2"
            detail={t("Demo assignments")}
            icon={Radio}
          />
        </div>
      )}
      {screen === "analytics" && (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            label={t("Total visits")}
            value="12,480"
            detail={t("Demo · Sep 2026")}
            icon={UsersRound}
          />
          <MetricCard
            label={t("Artifact views")}
            value="13,240"
            detail={t("Demo · Sep 2026")}
            icon={Archive}
          />
          <MetricCard
            label={t("Interactions")}
            value="4,320"
            detail={t("Demo · Sep 2026")}
            icon={BarChart3}
          />
          <MetricCard
            label={t("Content views")}
            value="18,640"
            detail={t("Demo · Sep 2026")}
            icon={MessageSquare}
          />
        </div>
      )}
      <Panel title={content.title}>
        <DemoTable headers={content.headers} rows={content.rows} />
      </Panel>
      {screen === "edit-site" && (
        <Panel title={t("Site image")}>
          <div className="flex h-36 items-center justify-center rounded-lg border border-dashed border-border text-sm text-muted-foreground">
            {t("Image preview unavailable in this demo")}{" "}
          </div>
        </Panel>
      )}
      {screen === "feedback" && (
        <Panel title={t("Submission detail")}>
          <p className="text-sm text-muted-foreground">
            {t(
              "Select a demo submission to review the illustrated visitor context. Moderation is disabled in Preview.",
            )}{" "}
          </p>
        </Panel>
      )}
      {screen === "visitors" && (
        <Panel title={t("Privacy & data context")}>
          <p className="text-sm text-muted-foreground">
            {t(
              "These illustrative records are not real visitor identities or visit totals.",
            )}{" "}
          </p>
        </Panel>
      )}
      {screen === "notifications" && (
        <Panel title={t("At a glance")}>
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <Bell className="size-4 text-primary" />
            {t(
              "Connectivity and moderation summaries use demo data only.",
            )}{" "}
          </div>
        </Panel>
      )}
      {screen === "team" && (
        <Panel title={t("Role permission matrix")}>
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <Shield className="size-4 text-primary" />
            {t(
              "Permissions and example staff are illustrative and do not represent account records.",
            )}{" "}
          </div>
        </Panel>
      )}
      {screen === "account" && (
        <Panel title={t("Password & security")}>
          <p className="text-sm text-muted-foreground">
            {t(
              "Security changes are disabled in Preview. No account API is called.",
            )}{" "}
          </p>
        </Panel>
      )}
      {screen === "settings" && (
        <Panel title={t("Configuration status")}>
          <p className="text-sm text-muted-foreground">
            {t(
              "Preference values are illustrative; saving is disabled in Preview.",
            )}{" "}
          </p>
        </Panel>
      )}
    </div>
  )
}

function Overview() {
  return (
    <div className="flex flex-col gap-4 md:gap-5">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label={t("Active sites")}
          value="3"
          detail={t("All active · DEMO")}
          icon={MapPin}
        />
        <MetricCard
          label={t("Artifacts")}
          value="6"
          detail={t("4 published · 2 draft · DEMO")}
          icon={Archive}
        />
        <MetricCard
          label={t("Beacons")}
          value="8"
          detail={t("5 online · 1 offline · DEMO")}
          icon={Radio}
        />
        <MetricCard
          label={t("Feedback")}
          value="6"
          detail={t("3 pending · DEMO")}
          icon={MessageSquare}
        />
      </div>
      <div className="grid gap-4 xl:grid-cols-[1.25fr_0.75fr]">
        <Panel title={t("Site Overview")}>
          <DemoTable
            headers={[
              t("Site name"),
              t("Artifacts"),
              t("Beacons"),
              t("Lifecycle"),
            ]}
            rows={sites.map(([name, , , beacon, state]) => [
              name,
              "2",
              beacon,
              state,
            ])}
          />
        </Panel>
        <Panel title={t("Beacon Status")}>
          <DemoTable
            headers={[t("Beacon"), t("Site"), t("Status")]}
            rows={beacons
              .slice(0, 4)
              .map(([id, site, , , state]) => [id, site, state])}
          />
        </Panel>
      </div>
      <div className="grid gap-4 xl:grid-cols-3">
        <Panel title={t("Analytics Snapshot")}>
          <div className="space-y-3 text-sm">
            {[
              [t("Total visits"), "12,480"],
              [t("Artifact views"), "13,240"],
              [t("Interactions"), "4,320"],
            ].map(([label, value]) => (
              <div className="flex justify-between" key={label}>
                <span className="text-muted-foreground">
                  {label} {t("· DEMO")}
                </span>
                <strong>{value}</strong>
              </div>
            ))}
          </div>
        </Panel>
        <Panel title={t("Recent Alerts")}>
          <p className="text-sm">BCN-004 offline · St Mary's Abbey</p>
          <p className="mt-2 text-xs text-muted-foreground">
            {t("Illustrative alert · DEMO")}{" "}
          </p>
        </Panel>
        <Panel title={t("Feedback Review")}>
          <p className="text-sm">{t("3 pending submissions · DEMO")}</p>
          <p className="mt-2 text-xs text-muted-foreground">
            {t("Demo summary only")}{" "}
          </p>
        </Panel>
      </div>
    </div>
  )
}
