import {
  skipToken,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"
import {
  Archive,
  Bell,
  CalendarDays,
  ChartNoAxesColumnIncreasing,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  FileSpreadsheet,
  FileText,
  Filter,
  LoaderCircle,
  MessageSquare,
  Search,
  Star,
  UsersRound,
} from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"
import type { FeedbackAdminStatus, FeedbackReviewPublic } from "@/client"
import { BeaconManagement } from "@/components/Beacons/BeaconManagement"
import {
  ApiPendingCard,
  EmptyState,
  MetricCard,
} from "@/components/Common/AdminPrimitives"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatLocale, t } from "@/i18n/locale"
import { analyticsService } from "@/services/analytics"
import {
  FeedbackConflictError,
  feedbackKeys,
  feedbackService,
} from "@/services/feedback"

function ScreenCard({
  title,
  icon: Icon,
  badge,
  children,
}: {
  title: string
  icon: typeof Archive
  badge?: string
  children: React.ReactNode
}) {
  return (
    <Card className="gap-0 overflow-hidden border-border/70 bg-card shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between gap-3 border-b border-border/70 px-4 py-3 md:px-5">
        <CardTitle className="flex items-center gap-2 text-sm">
          <Icon className="size-4 text-primary" />
          {title}
        </CardTitle>
        {badge && <Badge variant="secondary">{badge}</Badge>}
      </CardHeader>
      <CardContent className="p-0">{children}</CardContent>
    </Card>
  )
}

function DisabledFilter({ label }: { label: string }) {
  return (
    <Button variant="outline" disabled>
      <Filter />
      {label}
    </Button>
  )
}

export function BeaconManagementScreen() {
  return <BeaconManagement />
}

function getDateString(date: Date) {
  return date.toISOString().slice(0, 10)
}

function getDefaultDateRange() {
  const today = new Date()
  const thirtyDaysAgo = new Date(today)

  thirtyDaysAgo.setUTCDate(thirtyDaysAgo.getUTCDate() - 29)

  return {
    from: getDateString(thirtyDaysAgo),
    to: getDateString(today),
  }
}

function getDateRangeError(from: string, to: string): string | null {
  if (!from || !to) return t("Choose both dates.")

  const dates = [from, to].map((value) => new Date(`${value}T00:00:00Z`))
  if (
    [from, to].some(
      (value, index) =>
        !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
        value.startsWith("0000-") ||
        !Number.isFinite(dates[index].getTime()) ||
        getDateString(dates[index]) !== value,
    )
  ) {
    return "Enter valid dates in YYYY-MM-DD format."
  }
  if (from > to) return t("The start date must not be later than the end date.")
  if ((dates[1].getTime() - dates[0].getTime()) / 86400000 + 1 > 366) {
    return t("Choose a range of at most 366 days.")
  }
  return null
}

export function AnalyticsScreen() {
  const defaultRange = getDefaultDateRange()

  const [fromDate, setFromDate] = useState(defaultRange.from)
  const [toDate, setToDate] = useState(defaultRange.to)
  const [selectedSiteId, setSelectedSiteId] = useState("")
  const [isExportingPdf, setIsExportingPdf] = useState(false)

  const [isExportingExcel, setIsExportingExcel] = useState(false)

  // Kiểm tra đầy đủ khoảng ngày trước khi gọi API.
  const dateRangeError = getDateRangeError(fromDate, toDate)
  const isDateRangeInvalid = dateRangeError !== null
  const isDateRangeValid = !isDateRangeInvalid
  // Analytics API sử dụng khoảng thời gian UTC [from, to).
  // Ngày kết thúc được chuyển thành 00:00 UTC của ngày kế tiếp.
  const exclusiveEndDate = isDateRangeValid
    ? new Date(`${toDate}T00:00:00Z`)
    : null

  exclusiveEndDate?.setUTCDate(exclusiveEndDate.getUTCDate() + 1)

  const analyticsFilters = isDateRangeValid
    ? {
        from: `${fromDate}T00:00:00Z`,
        to: `${getDateString(exclusiveEndDate!)}T00:00:00Z`,
        site_id: selectedSiteId || undefined,
      }
    : null

  // Dashboard API sử dụng ngày bắt đầu và kết thúc inclusive.
  const dashboardFilters = isDateRangeValid
    ? {
        from_date: fromDate,
        to_date: toDate,
      }
    : null

  // Danh sách Site cho bộ lọc, không phụ thuộc Site đang chọn.
  const siteOptionsFilters = analyticsFilters
    ? {
        from: analyticsFilters.from,
        to: analyticsFilters.to,
        limit: 100,
      }
    : null

  const siteOptionsQuery = useQuery({
    queryKey: ["analytics", "site-options", siteOptionsFilters],
    queryFn: siteOptionsFilters
      ? () => analyticsService.sites(siteOptionsFilters)
      : skipToken,
  })
  // Analytics API
  const overviewQuery = useQuery({
    queryKey: ["analytics", "overview", analyticsFilters],
    queryFn: analyticsFilters
      ? () => analyticsService.overview(analyticsFilters)
      : skipToken,
  })

  const visitsQuery = useQuery({
    queryKey: ["analytics", "visits", analyticsFilters],
    queryFn: analyticsFilters
      ? () => analyticsService.visits(analyticsFilters)
      : skipToken,
  })

  const sitesQuery = useQuery({
    queryKey: ["analytics", "sites", analyticsFilters],
    queryFn: analyticsFilters
      ? () => analyticsService.sites(analyticsFilters)
      : skipToken,
  })

  const topArtifactsQuery = useQuery({
    queryKey: ["analytics", "top-artifacts", analyticsFilters],
    queryFn: analyticsFilters
      ? () =>
          analyticsService.topArtifacts({
            ...analyticsFilters,
            limit: 10,
          })
      : skipToken,
  })

  // Dashboard API
  const summaryQuery = useQuery({
    queryKey: ["analytics", "dashboard-summary", dashboardFilters],
    queryFn: dashboardFilters
      ? () => analyticsService.summary(dashboardFilters)
      : skipToken,
  })

  const languageQuery = useQuery({
    queryKey: ["analytics", "visits-by-language", dashboardFilters],
    queryFn: dashboardFilters
      ? () => analyticsService.visitsByLanguage(dashboardFilters)
      : skipToken,
  })

  const dailyVisits = visitsQuery.data ?? []
  const siteStats = sitesQuery.data ?? []
  const topArtifacts = topArtifactsQuery.data ?? []
  const siteOptions = siteOptionsQuery.data ?? []
  const languages = languageQuery.data?.data ?? []

  const maxDailyViews = Math.max(1, ...dailyVisits.map((item) => item.views))

  const numberFormat = new Intl.NumberFormat(formatLocale)

  const handleExportPdf = async () => {
    if (!analyticsFilters) return

    setIsExportingPdf(true)

    try {
      await analyticsService.exportPdf(analyticsFilters)
      toast.success(t("PDF report exported successfully."))
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : t("Unable to export PDF report."),
      )
    } finally {
      setIsExportingPdf(false)
    }
  }

  const handleExportExcel = async () => {
    if (!analyticsFilters) return

    setIsExportingExcel(true)

    try {
      await analyticsService.exportExcel(analyticsFilters)
      toast.success(t("Excel report exported successfully."))
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : t("Unable to export Excel report."),
      )
    } finally {
      setIsExportingExcel(false)
    }
  }

  return (
    <div className="flex flex-col gap-4 md:gap-5">
      {/* Date and Site filters */}
      <Card className="border-border/70 bg-card shadow-sm">
        <CardContent className="flex flex-wrap items-end gap-3 p-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="analytics-from"
              className="text-xs font-medium text-muted-foreground"
            >
              {t("From date")}{" "}
            </label>
            <Input
              id="analytics-from"
              type="date"
              value={fromDate}
              max={toDate}
              onChange={(event) => setFromDate(event.target.value)}
              className="w-[170px]"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="analytics-to"
              className="text-xs font-medium text-muted-foreground"
            >
              {t("To date")}{" "}
            </label>
            <Input
              id="analytics-to"
              type="date"
              value={toDate}
              min={fromDate}
              onChange={(event) => setToDate(event.target.value)}
              className="w-[170px]"
            />
          </div>

          <div className="flex min-w-[190px] flex-col gap-1.5">
            <label
              htmlFor="analytics-site"
              className="text-xs font-medium text-muted-foreground"
            >
              {t("Site")}{" "}
            </label>
            <select
              id="analytics-site"
              value={selectedSiteId}
              onChange={(event) => setSelectedSiteId(event.target.value)}
              className="h-9 rounded-md border border-input bg-background px-3 text-sm shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="">{t("All sites")}</option>
              {siteOptions.map((site) => (
                <option key={site.site_id} value={site.site_id}>
                  {site.name}
                </option>
              ))}
            </select>
          </div>

          <Button
            variant="outline"
            onClick={() => {
              setFromDate(defaultRange.from)
              setToDate(defaultRange.to)
              setSelectedSiteId("")
            }}
          >
            {t("Reset filters")}{" "}
          </Button>

          <Button
            variant="outline"
            disabled={isDateRangeInvalid || isExportingPdf || isExportingExcel}
            onClick={handleExportPdf}
            className="border-blue-500/40 text-blue-600 hover:bg-blue-500/10 dark:text-blue-400"
          >
            {isExportingPdf ? (
              <LoaderCircle className="animate-spin" />
            ) : (
              <FileText />
            )}
            {isExportingPdf ? t("Exporting PDF...") : t("Export PDF")}
          </Button>

          <Button
            variant="outline"
            disabled={isDateRangeInvalid || isExportingExcel || isExportingPdf}
            onClick={handleExportExcel}
            className="border-emerald-500/40 text-emerald-600 hover:bg-emerald-500/10 dark:text-emerald-400"
          >
            {isExportingExcel ? (
              <LoaderCircle className="animate-spin" />
            ) : (
              <FileSpreadsheet />
            )}
            {isExportingExcel ? t("Exporting Excel...") : t("Export Excel")}
          </Button>

          {siteOptionsQuery.isError && (
            <p className="w-full text-xs text-destructive">
              {t("Unable to load Site options:")}{" "}
              {siteOptionsQuery.error.message}
            </p>
          )}

          {isDateRangeInvalid && (
            <p role="alert" className="w-full text-xs text-destructive">
              {dateRangeError}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Overview metrics */}
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label={t("Content views")}
          value={
            overviewQuery.isPending
              ? "..."
              : overviewQuery.isError
                ? t("Error")
                : numberFormat.format(overviewQuery.data?.views ?? 0)
          }
          detail={t("Total recorded content views")}
          icon={UsersRound}
        />

        <MetricCard
          label={t("Unique users")}
          value={
            overviewQuery.isPending
              ? "..."
              : overviewQuery.isError
                ? t("Error")
                : numberFormat.format(overviewQuery.data?.unique_users ?? 0)
          }
          detail={t("Unique users in the selected period")}
          icon={UsersRound}
        />

        <MetricCard
          label={t("Artifacts viewed")}
          value={
            overviewQuery.isPending
              ? "..."
              : overviewQuery.isError
                ? t("Error")
                : numberFormat.format(overviewQuery.data?.artifacts_viewed ?? 0)
          }
          detail={t("Artifacts with recorded views")}
          icon={Archive}
        />

        <MetricCard
          label={t("Average rating")}
          value={
            summaryQuery.isPending
              ? "..."
              : summaryQuery.isError
                ? t("Error")
                : typeof summaryQuery.data?.ratings.average === "number"
                  ? `${summaryQuery.data.ratings.average.toFixed(1)}/5`
                  : "—"
          }
          detail={t("Overall rating, not date-filtered")}
          icon={Star}
        />
      </section>

      {/* Daily visits and language */}
      <div className="grid gap-4 xl:grid-cols-[1.35fr_0.85fr]">
        <ScreenCard
          title={t("Daily content views")}
          icon={ChartNoAxesColumnIncreasing}
          badge={t("{0} days", dailyVisits.length)}
        >
          {visitsQuery.isPending ? (
            <div className="p-6 text-center text-sm text-muted-foreground">
              {t("Loading daily analytics...")}{" "}
            </div>
          ) : visitsQuery.isError ? (
            <EmptyState
              title={t("Unable to load daily analytics")}
              description={visitsQuery.error.message}
              icon={CircleAlert}
            />
          ) : dailyVisits.length === 0 ? (
            <EmptyState
              title={t("No daily views")}
              description={t(
                "There are no recorded content views in this date range.",
              )}
              icon={ChartNoAxesColumnIncreasing}
            />
          ) : (
            <div className="space-y-4 p-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>{t("Daily views")}</span>
                <span>
                  {numberFormat.format(
                    dailyVisits.reduce((total, item) => total + item.views, 0),
                  )}{" "}
                  {t("total views")}{" "}
                </span>
              </div>

              <div className="flex h-48 items-end gap-1 overflow-x-auto border-b border-border/70 pb-1">
                {dailyVisits.map((item) => (
                  <div
                    key={item.date}
                    className="group flex h-full min-w-5 flex-1 flex-col items-center justify-end gap-1"
                    title={t(
                      "{0}: {1} views, {2} unique users",
                      item.date,
                      numberFormat.format(item.views),
                      numberFormat.format(item.unique_users),
                    )}
                  >
                    <div
                      className="w-full rounded-t-sm bg-primary/80 transition-colors group-hover:bg-primary"
                      style={{
                        height: `${Math.max(
                          3,
                          (item.views / maxDailyViews) * 100,
                        )}%`,
                      }}
                    />
                  </div>
                ))}
              </div>

              <div className="flex justify-between gap-2 text-[10px] text-muted-foreground">
                <span>{dailyVisits[0]?.date}</span>
                <span>{dailyVisits[dailyVisits.length - 1]?.date}</span>
              </div>

              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t("Date")}</TableHead>
                      <TableHead className="text-right">{t("Views")}</TableHead>
                      <TableHead className="text-right">
                        {t("Unique users")}
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {dailyVisits.map((item) => (
                      <TableRow key={item.date}>
                        <TableCell className="whitespace-nowrap">
                          {item.date}
                        </TableCell>
                        <TableCell className="text-right">
                          {numberFormat.format(item.views)}
                        </TableCell>
                        <TableCell className="text-right">
                          {numberFormat.format(item.unique_users)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </ScreenCard>

        <ScreenCard title={t("Visits by language")} icon={FileText}>
          {languageQuery.isPending ? (
            <div className="p-6 text-center text-sm text-muted-foreground">
              {t("Loading language statistics...")}{" "}
            </div>
          ) : languageQuery.isError ? (
            <EmptyState
              title={t("Unable to load language statistics")}
              description={languageQuery.error.message}
              icon={CircleAlert}
            />
          ) : languages.length === 0 ? (
            <EmptyState
              title={t("No language data")}
              description={t(
                "No language statistics are available for this period.",
              )}
              icon={FileText}
            />
          ) : (
            <div className="divide-y divide-border/70">
              {languages.map((item, index) => (
                <div
                  key={item.language_id ?? item.code ?? `language-${index}`}
                  className="flex items-center justify-between gap-3 px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {item.name || item.code || t("Unknown language")}
                    </p>
                    {item.code && (
                      <p className="text-xs text-muted-foreground">
                        {item.code}
                      </p>
                    )}
                  </div>
                  <span className="whitespace-nowrap text-sm font-semibold tabular-nums">
                    {numberFormat.format(item.count)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </ScreenCard>
      </div>

      {/* Site performance and inventory */}
      <div className="grid items-start gap-4 xl:grid-cols-[1.5fr_0.7fr]">
        <ScreenCard
          title={t("Performance by Site")}
          icon={CalendarDays}
          badge={t("{0} sites", siteStats.length)}
        >
          {sitesQuery.isPending ? (
            <div className="p-6 text-center text-sm text-muted-foreground">
              {t("Loading Site analytics...")}{" "}
            </div>
          ) : sitesQuery.isError ? (
            <EmptyState
              title={t("Unable to load Site analytics")}
              description={sitesQuery.error.message}
              icon={CircleAlert}
            />
          ) : siteStats.length === 0 ? (
            <EmptyState
              title={t("No Site analytics available")}
              description={t(
                "There are no recorded views for the selected filters.",
              )}
              icon={CalendarDays}
            />
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("Site name")}</TableHead>
                    <TableHead className="text-right">{t("Views")}</TableHead>
                    <TableHead className="text-right">
                      {t("Unique users")}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {siteStats.map((site) => (
                    <TableRow key={site.site_id}>
                      <TableCell>
                        <div className="min-w-[140px]">
                          <p className="font-medium">{site.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {site.site_id}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {numberFormat.format(site.views)}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {numberFormat.format(site.unique_users)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </ScreenCard>

        <ScreenCard title={t("Inventory Summary")} icon={Archive}>
          {summaryQuery.isPending ? (
            <div className="p-6 text-center text-sm text-muted-foreground">
              {t("Loading inventory summary...")}{" "}
            </div>
          ) : summaryQuery.isError ? (
            <EmptyState
              title={t("Unable to load inventory")}
              description={summaryQuery.error.message}
              icon={CircleAlert}
            />
          ) : (
            <div className="divide-y divide-border/70">
              {(
                [
                  [t("Sites"), summaryQuery.data.sites],
                  [t("Artifacts"), summaryQuery.data.artifacts],
                  [t("Beacons"), summaryQuery.data.beacons],
                ] as const
              ).map(([label, item]) => (
                <div
                  key={label}
                  className="flex items-center justify-between gap-3 px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-medium">{label}</p>
                    <p className="text-xs text-muted-foreground">
                      {numberFormat.format(item.active)} {t("Active")}
                    </p>
                  </div>
                  <p className="text-lg font-semibold tabular-nums">
                    {numberFormat.format(item.total)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </ScreenCard>
      </div>

      {/* Top artifacts */}
      <ScreenCard title={t("Top Artifacts")} icon={Archive} badge={t("Top 10")}>
        {topArtifactsQuery.isPending ? (
          <div className="p-6 text-center text-sm text-muted-foreground">
            {t("Loading top artifacts...")}{" "}
          </div>
        ) : topArtifactsQuery.isError ? (
          <EmptyState
            title={t("Unable to load top artifacts")}
            description={topArtifactsQuery.error.message}
            icon={CircleAlert}
          />
        ) : topArtifacts.length === 0 ? (
          <EmptyState
            title={t("No artifact views")}
            description={t(
              "No artifacts have recorded views in the selected period.",
            )}
            icon={Archive}
          />
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("Artifact code")}</TableHead>
                  <TableHead>{t("Artifact ID")}</TableHead>
                  <TableHead className="text-right">{t("Views")}</TableHead>
                  <TableHead className="text-right">
                    {t("Unique users")}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {topArtifacts.map((artifact) => (
                  <TableRow key={artifact.artifact_id}>
                    <TableCell className="font-medium">
                      {artifact.code}
                    </TableCell>
                    <TableCell className="max-w-[180px] truncate text-xs text-muted-foreground">
                      {artifact.artifact_id}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {numberFormat.format(artifact.views)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {numberFormat.format(artifact.unique_users)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </ScreenCard>

      <p className="text-xs text-muted-foreground">
        {t(
          "Analytics views represent recorded content-view events. They should not be interpreted as physical visitor counts. Average rating and inventory summary are provided by the Dashboard API; average rating is not filtered by the selected date range or Site.",
        )}{" "}
      </p>
    </div>
  )
}

type ModerationStatus = "pending" | "approved" | "hidden"

const PAGE_SIZE = 10

function formatFeedbackDate(value?: string | null) {
  if (!value) return "—"

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return "—"

  return date.toLocaleString(formatLocale, {
    dateStyle: "short",
    timeStyle: "short",
  })
}

function getStatusLabel(status?: string | null) {
  switch (status) {
    case "pending":
      return t("Pending")
    case "approved":
      return t("Approved")
    case "hidden":
      return t("Hidden")
    default:
      return t("Unknown")
  }
}

function FeedbackStatusBadge({ status }: { status?: string | null }) {
  return (
    <Badge
      variant={
        status === "approved"
          ? "default"
          : status === "hidden"
            ? "destructive"
            : "secondary"
      }
    >
      {getStatusLabel(status)}
    </Badge>
  )
}

export function FeedbackScreen() {
  const queryClient = useQueryClient()

  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<"all" | FeedbackAdminStatus>(
    "all",
  )
  const [page, setPage] = useState(0)
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const filters = {
    q: search.trim() || undefined,
    status: statusFilter === "all" ? undefined : statusFilter,
    skip: page * PAGE_SIZE,
    limit: PAGE_SIZE,
  }

  // Lấy danh sách phản hồi
  const feedbackQuery = useQuery({
    queryKey: feedbackKeys.list(filters),
    queryFn: () => feedbackService.list(filters),
  })

  // Moderate only the version currently displayed to the administrator.
  // Chỉ cập nhật phiên bản Feedback mà Admin đang xem.
  const moderationMutation = useMutation({
    mutationFn: ({
      id,
      status,
      expectedUpdatedAt,
    }: {
      id: string
      status: ModerationStatus
      expectedUpdatedAt: string | null
    }) =>
      feedbackService.updateStatus(id, {
        status,
        expected_updated_at: expectedUpdatedAt,
      }),

    retry: false,

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: feedbackKeys.all,
      })

      toast.success(t("Feedback status updated successfully."))
    },

    onError: async (error) => {
      await queryClient.invalidateQueries({
        queryKey: feedbackKeys.all,
      })

      if (
        error instanceof FeedbackConflictError ||
        (error instanceof Error &&
          error.message.includes(
            t("Feedback changed; reload before moderating"),
          ))
      ) {
        toast.warning(
          t(
            "Feedback has changed. The latest data has been reloaded. Please review it again.",
          ),
        )
        return
      }

      toast.error(
        error instanceof Error
          ? error.message
          : t("Unable to update feedback status."),
      )
    },
  })
  const requiresReview =
    moderationMutation.isError &&
    (moderationMutation.error instanceof FeedbackConflictError ||
      (moderationMutation.error instanceof Error &&
        moderationMutation.error.message.includes(
          t("Feedback changed; reload before moderating"),
        )))
  const moderationBlocked =
    moderationMutation.isPending ||
    requiresReview ||
    feedbackQuery.isFetching ||
    feedbackQuery.isError

  const feedbacks = feedbackQuery.data?.data ?? []
  const totalCount = feedbackQuery.data?.count ?? 0
  const totalPages = Math.ceil(totalCount / PAGE_SIZE)

  const selectedFeedback: FeedbackReviewPublic | null =
    feedbacks.find((item) => item.id === selectedId) ?? feedbacks[0] ?? null

  const pendingCount = feedbacks.filter(
    (item) => item.status === "pending",
  ).length

  const approvedCount = feedbacks.filter(
    (item) => item.status === "approved",
  ).length

  const hiddenCount = feedbacks.filter(
    (item) => item.status === "hidden",
  ).length

  function handleFilterChange(value: "all" | FeedbackAdminStatus) {
    setStatusFilter(value)
    setPage(0)
    setSelectedId(null)
    moderationMutation.reset()
  }

  function handleSearchChange(value: string) {
    setSearch(value)
    setPage(0)
    setSelectedId(null)
  }

  function handleModeration(status: ModerationStatus) {
    if (!selectedFeedback || moderationBlocked) return

    moderationMutation.mutate({
      id: selectedFeedback.id,
      status,
      expectedUpdatedAt: selectedFeedback.updated_at ?? null,
    })
  }
  return (
    <div className="flex flex-col gap-4 md:gap-5">
      {/* Search and filters */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[210px] flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

          <Input
            className="pl-9"
            placeholder={t("Search feedback...")}
            aria-label={t("Search feedback")}
            value={search}
            onChange={(event) => handleSearchChange(event.target.value)}
          />
        </div>

        <div className="flex flex-wrap gap-1 sm:ml-auto">
          {(
            [
              ["all", t("All")],
              ["pending", t("Pending")],
              ["approved", t("Approved")],
              ["hidden", t("Hidden")],
            ] as const
          ).map(([value, label]) => (
            <Button
              key={value}
              variant={statusFilter === value ? "default" : "outline"}
              size="sm"
              onClick={() => handleFilterChange(value)}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>

      {/* Summary */}
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <Badge variant="secondary">
          {pendingCount} {t("Pending")}
        </Badge>

        <Badge variant="secondary">
          {approvedCount} {t("Approved")}
        </Badge>

        <Badge variant="secondary">
          {hiddenCount} {t("Hidden")}
        </Badge>

        <span className="text-xs text-muted-foreground">
          {t("Showing")} {feedbacks.length} {t("of")} {totalCount}{" "}
          {t("matching submissions on this page")}{" "}
        </span>
      </div>

      {/* Main content */}
      <div className="grid items-start gap-4 xl:grid-cols-[1.05fr_0.95fr]">
        {/* Feedback table */}
        <ScreenCard
          title={t("Visitor Feedback")}
          icon={MessageSquare}
          badge={t("{0} submissions", totalCount)}
        >
          {feedbackQuery.isPending ? (
            <div className="p-6 text-center text-sm text-muted-foreground">
              {t("Loading feedback...")}{" "}
            </div>
          ) : feedbackQuery.isError ? (
            <EmptyState
              title={t("Unable to load feedback")}
              description={feedbackQuery.error.message}
              icon={CircleAlert}
            />
          ) : feedbacks.length === 0 ? (
            <EmptyState
              title={t("No feedback submissions")}
              description={t(
                "There are no feedback records matching your search or filter.",
              )}
              icon={MessageSquare}
            />
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t("Visitor")}</TableHead>
                      <TableHead>{t("Artifact / Site")}</TableHead>
                      <TableHead>{t("Rating")}</TableHead>
                      <TableHead>{t("Status")}</TableHead>
                      <TableHead>{t("Date")}</TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {feedbacks.map((feedback) => (
                      <TableRow
                        key={feedback.id}
                        onClick={() => setSelectedId(feedback.id)}
                        className={`cursor-pointer ${
                          selectedFeedback?.id === feedback.id ? "bg-muted" : ""
                        }`}
                      >
                        <TableCell>
                          <div className="min-w-[130px]">
                            <p className="font-medium">
                              {feedback.visitor_name || t("Anonymous")}
                            </p>
                            <p className="max-w-[160px] truncate text-xs text-muted-foreground">
                              {feedback.visitor_email}
                            </p>
                          </div>
                        </TableCell>

                        <TableCell>
                          <div className="min-w-[130px]">
                            <p className="font-medium">
                              {feedback.artifact_title ||
                                feedback.artifact_code}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {feedback.site_name}
                            </p>
                          </div>
                        </TableCell>

                        <TableCell>
                          <span className="whitespace-nowrap">
                            {feedback.rating}/5
                          </span>
                        </TableCell>

                        <TableCell>
                          <FeedbackStatusBadge status={feedback.status} />
                        </TableCell>

                        <TableCell className="whitespace-nowrap text-xs">
                          {formatFeedbackDate(feedback.created_at)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              <div className="flex items-center justify-between border-t border-border/70 px-4 py-3">
                <span className="text-xs text-muted-foreground">
                  {t("Page")} {page + 1} {t("of")} {Math.max(totalPages, 1)}
                </span>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page === 0 || feedbackQuery.isFetching}
                    onClick={() => {
                      setPage((current) => current - 1)
                      setSelectedId(null)
                    }}
                  >
                    <ChevronLeft />
                    {t("Previous")}{" "}
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    disabled={
                      page + 1 >= totalPages || feedbackQuery.isFetching
                    }
                    onClick={() => {
                      setPage((current) => current + 1)
                      setSelectedId(null)
                    }}
                  >
                    {t("Next")} <ChevronRight />
                  </Button>
                </div>
              </div>
            </>
          )}
        </ScreenCard>

        {/* Detail and moderation */}
        <div className="flex flex-col gap-4">
          <ScreenCard
            title={t("Submission Detail")}
            icon={FileText}
            badge={selectedFeedback ? t("Selected") : t("No selection")}
          >
            {!selectedFeedback ? (
              <EmptyState
                title={t("Select a submission")}
                description={t(
                  "Choose a feedback record to review its details.",
                )}
                icon={FileText}
              />
            ) : (
              <div className="flex flex-col gap-4 p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold">
                      {selectedFeedback.visitor_name || t("Anonymous")}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {selectedFeedback.visitor_email}
                    </p>
                  </div>

                  <FeedbackStatusBadge status={selectedFeedback.status} />
                </div>

                <div className="grid gap-3 rounded-lg border border-border/70 p-3 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-muted-foreground">
                      {t("Artifact")}
                    </p>
                    <p className="text-sm font-medium">
                      {selectedFeedback.artifact_title ||
                        selectedFeedback.artifact_code}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {selectedFeedback.artifact_code}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-muted-foreground">{t("Site")}</p>
                    <p className="text-sm font-medium">
                      {selectedFeedback.site_name}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-muted-foreground">
                      {t("Submitted at")}{" "}
                    </p>
                    <p className="text-sm">
                      {formatFeedbackDate(selectedFeedback.created_at)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-muted-foreground">
                      {t("Feedback ID")}
                    </p>
                    <p className="break-all text-xs">{selectedFeedback.id}</p>
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-xs font-medium text-muted-foreground">
                    {t("Rating")}{" "}
                  </p>

                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <Star
                        key={index}
                        className={`size-5 ${
                          index < selectedFeedback.rating
                            ? "fill-yellow-400 text-yellow-400"
                            : "text-muted-foreground"
                        }`}
                      />
                    ))}

                    <span className="ml-2 text-sm font-medium">
                      {selectedFeedback.rating}/5
                    </span>
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-xs font-medium text-muted-foreground">
                    {t("Comment")}{" "}
                  </p>

                  <div className="min-h-20 whitespace-pre-wrap rounded-lg bg-muted/50 p-3 text-sm">
                    {selectedFeedback.comment || t("No comment provided.")}
                  </div>
                </div>
              </div>
            )}
          </ScreenCard>

          <Card className="gap-0 border-border/70 bg-card shadow-sm">
            <CardHeader className="border-b border-border/70 px-5 py-3">
              <CardTitle className="text-sm">
                {t("Moderation actions")}
              </CardTitle>
            </CardHeader>

            <CardContent className="flex flex-wrap gap-2 p-4">
              <Button
                disabled={
                  selectedFeedback?.status === "approved" ||
                  !selectedFeedback ||
                  moderationBlocked
                }
                onClick={() => handleModeration("approved")}
              >
                {moderationMutation.isPending &&
                moderationMutation.variables?.status === "approved"
                  ? t("Approving...")
                  : t("Approve")}
              </Button>

              <Button
                variant="destructive"
                disabled={
                  selectedFeedback?.status === "hidden" ||
                  !selectedFeedback ||
                  moderationBlocked
                }
                onClick={() => handleModeration("hidden")}
              >
                {moderationMutation.isPending &&
                moderationMutation.variables?.status === "hidden"
                  ? t("Hiding...")
                  : t("Hide")}
              </Button>

              <Button
                variant="outline"
                disabled={
                  selectedFeedback?.status === "pending" ||
                  !selectedFeedback ||
                  moderationBlocked
                }
                onClick={() => handleModeration("pending")}
              >
                {moderationMutation.isPending &&
                moderationMutation.variables?.status === "pending"
                  ? t("Updating...")
                  : t("Set as Pending")}
              </Button>
            </CardContent>
          </Card>

          {moderationMutation.isError && (
            <p role="alert" className="text-sm text-destructive">
              {moderationMutation.error.message}
            </p>
          )}

          {requiresReview && (
            <Button
              variant="outline"
              disabled={
                !selectedFeedback ||
                feedbackQuery.isFetching ||
                feedbackQuery.isError
              }
              onClick={() => moderationMutation.reset()}
            >
              {t("I have read the updated feedback")}{" "}
            </Button>
          )}
          <p className="text-xs text-muted-foreground">
            {t(
              "Admin can change feedback status between Pending, Approved and Hidden. Only approved feedback is displayed publicly.",
            )}{" "}
          </p>
        </div>
      </div>
    </div>
  )
}

export function VisitorsScreen() {
  return (
    <div className="flex flex-col gap-4 md:gap-5">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[210px] flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder={t("Search visitors...")}
            aria-label={t("Search visitors")}
            disabled
          />
        </div>
        <DisabledFilter label={t("All sites")} />
        <Badge variant="secondary">{t("API pending")}</Badge>
      </div>
      <Card className="border-border/70 bg-card shadow-sm">
        <CardContent className="flex items-start gap-3 p-4">
          <CircleAlert className="mt-0.5 size-4 shrink-0 text-primary" />
          <div>
            <p className="text-sm font-semibold">
              {t("Visitor records are not available")}{" "}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {t(
                "The current API does not expose visitor profiles, individual visits or interaction history.",
              )}{" "}
            </p>
          </div>
        </CardContent>
      </Card>
      <div className="grid items-start gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="flex flex-col gap-4">
          <ScreenCard
            title={t("Visitor Directory")}
            icon={UsersRound}
            badge={t("No records")}
          >
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("Visitor")}</TableHead>
                    <TableHead>{t("Feedback site")}</TableHead>
                    <TableHead>{t("Submission")}</TableHead>
                    <TableHead>{t("Date")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody />
              </Table>
            </div>
            <EmptyState
              title={t("No visitor records")}
              description={t(
                "Visitor data will appear when an approved visitor data source is connected.",
              )}
              icon={UsersRound}
            />
          </ScreenCard>
          <ApiPendingCard
            title={t("Privacy & data context")}
            description={t(
              "Contact details and individual visit history require a defined data source and privacy scope.",
            )}
          />
        </div>
        <div className="flex flex-col gap-4">
          <ScreenCard
            title={t("Visitor details")}
            icon={UsersRound}
            badge={t("No selection")}
          >
            <EmptyState
              title={t("Select a visitor")}
              description={t(
                "Visitor details are shown after a record is available.",
              )}
              icon={UsersRound}
            />
          </ScreenCard>
          <ApiPendingCard
            title={t("Visit history & interactions")}
            description={t(
              "Visit timelines and content interactions are not available from the current API.",
            )}
          />
        </div>
      </div>
    </div>
  )
}

export function NotificationsScreen() {
  const [filter, setFilter] = useState(t("All"))
  return (
    <div className="flex flex-col gap-4 md:gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {[t("All"), t("Unread"), t("Read")].map((option) => (
            <Button
              key={option}
              variant={filter === option ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter(option)}
            >
              {option}
            </Button>
          ))}
        </div>
        <Button
          variant="outline"
          disabled
          title={t("There are no notifications to update")}
        >
          <Bell /> {t("Mark all as read")}{" "}
        </Button>
      </div>
      <div className="grid items-start gap-4 xl:grid-cols-[1.4fr_0.7fr]">
        <ScreenCard
          title={t("Activity Inbox")}
          icon={Bell}
          badge={t("0 unread")}
        >
          <EmptyState
            title={
              filter === t("All")
                ? t("No notifications available")
                : t("No {0} notifications", filter.toLocaleLowerCase())
            }
            description={t(
              "System alerts and read state are not available from the current API.",
            )}
            icon={Bell}
          />
          <div className="border-t border-border/70 px-5 py-3 text-xs text-muted-foreground">
            {t(
              "Notification delivery and personal read state are waiting for an API.",
            )}{" "}
          </div>
        </ScreenCard>
        <div className="flex flex-col gap-4">
          <ApiPendingCard
            title={t("At a glance")}
            description={t(
              "Connectivity, moderation and publication summaries are not available.",
            )}
          />
          <Card className="gap-0 border-border/70 bg-card shadow-sm">
            <CardHeader className="border-b border-border/70 px-5 py-3">
              <CardTitle className="text-sm">
                {t("Delivery preferences")}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-5">
              <p className="text-sm text-muted-foreground">
                {t(
                  "Choose which alerts and digests you receive in Account preferences.",
                )}{" "}
              </p>
              <Button className="mt-4" variant="outline" disabled>
                {t("Manage preferences")}{" "}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
