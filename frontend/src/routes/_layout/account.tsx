import { t } from "@/i18n/locale"
import { createFileRoute } from "@tanstack/react-router"
import { LockKeyhole, ShieldCheck, UserRound } from "lucide-react"
import { useState } from "react"

import { useTheme } from "@/components/theme-provider"
import ChangePassword from "@/components/UserSettings/ChangePassword"
import DeleteAccount from "@/components/UserSettings/DeleteAccount"
import UserInformation from "@/components/UserSettings/UserInformation"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import useAuth from "@/hooks/useAuth"
import { getInitials } from "@/utils"

export const Route = createFileRoute("/_layout/account")({
  component: Account,
  head: () => ({ meta: [{ title: t("Account - Smart Heritage") }] }),
})

function Account() {
  const { user } = useAuth()
  const { resolvedTheme, setTheme } = useTheme()
  const [timezone, setTimezone] = useState("")
  const [dateFormat, setDateFormat] = useState("")
  const [emailAlerts, setEmailAlerts] = useState(false)
  const [weeklyDigest, setWeeklyDigest] = useState(false)
  const initials = getInitials(user?.full_name || user?.email || t("User"))

  return (
    <div className="grid items-start gap-4 xl:grid-cols-[1.55fr_0.95fr]">
      <div className="flex flex-col gap-4">
        <Card className="gap-0 border-border/70 bg-card shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between border-b border-border/70 px-5 py-3">
            <CardTitle className="text-sm">{t("Profile")}</CardTitle>
            <Badge variant="secondary">{t("Account")}</Badge>
          </CardHeader>
          <CardContent className="grid gap-4 p-5 sm:grid-cols-[auto_1fr]">
            <div className="flex size-14 items-center justify-center rounded-full bg-primary text-lg font-bold text-primary-foreground">
              {initials}
            </div>
            <div className="min-w-0">
              <div className="mb-3">
                <p className="truncate text-lg font-semibold">
                  {user?.full_name || t("Name not provided")}
                </p>
                <Badge variant={user?.is_superuser ? "default" : "secondary"}>
                  {user?.is_superuser ? t("Administrator") : t("User")}
                </Badge>
              </div>
              <dl className="grid gap-2 text-sm sm:grid-cols-[120px_1fr]">
                <dt className="text-muted-foreground">Email</dt>
                <dd className="break-all">
                  {user?.email ?? t("Loading account…")}
                </dd>
                <dt className="text-muted-foreground">{t("Site access")}</dt>
                <dd className="text-muted-foreground">
                  {t("Not provided by the current account API")}{" "}
                </dd>
                <dt className="text-muted-foreground">{t("Organisation")}</dt>
                <dd className="text-muted-foreground">
                  {t("Not provided by the current account API")}{" "}
                </dd>
              </dl>
            </div>
            <div className="sm:col-span-2">
              <UserInformation />
            </div>
          </CardContent>
        </Card>

        <Card className="gap-0 border-border/70 bg-card shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between border-b border-border/70 px-5 py-3">
            <CardTitle className="text-sm">
              {t("Password & security")}
            </CardTitle>
            <ShieldCheck className="size-4 text-primary" />
          </CardHeader>
          <CardContent className="grid gap-5 p-5 lg:grid-cols-[1.2fr_0.8fr]">
            <ChangePassword />
            <div className="rounded-lg border border-border/70 bg-background/15 p-4">
              <div className="flex items-center gap-2 font-medium">
                <LockKeyhole className="size-4 text-primary" />
                {t("Two-step verification")}{" "}
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                {t(
                  "Two-step verification is not available in the current account API.",
                )}{" "}
              </p>
              <Button className="mt-3" variant="outline" disabled>
                {t("Set up verification")}{" "}
              </Button>
            </div>
          </CardContent>
        </Card>
        <DeleteAccount />
      </div>

      <div className="flex flex-col gap-4">
        <Card className="gap-0 border-border/70 bg-card shadow-sm">
          <CardHeader className="border-b border-border/70 px-5 py-3">
            <CardTitle className="text-sm">
              {t("Personal preferences")}
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 p-5">
            <Badge variant="secondary" className="w-fit">
              {t("Local preview")}{" "}
            </Badge>
            <p className="text-sm">
              {t("Console language")}:{" "}
              {document.documentElement.lang === "vi"
                ? "Tiếng Việt"
                : "English"}
            </p>
            <label className="grid gap-1.5 text-sm font-medium">
              {t("Time zone")}{" "}
              <select
                className="h-9 rounded-md border border-input bg-background/25 px-3 text-sm font-normal"
                value={timezone}
                onChange={(event) => setTimezone(event.target.value)}
              >
                <option value="">{t("Choose time zone")}</option>
                <option value="utc">UTC</option>
                <option value="local">{t("Device time zone")}</option>
              </select>
            </label>
            <label className="grid gap-1.5 text-sm font-medium">
              {t("Date format")}{" "}
              <select
                className="h-9 rounded-md border border-input bg-background/25 px-3 text-sm font-normal"
                value={dateFormat}
                onChange={(event) => setDateFormat(event.target.value)}
              >
                <option value="">{t("Choose date format")}</option>
                <option value="dmy">DD MMM YYYY</option>
                <option value="mdy">MMM DD, YYYY</option>
                <option value="iso">YYYY-MM-DD</option>
              </select>
            </label>
            <div className="grid gap-2 text-sm">
              <p className="font-medium">{t("Appearance")}</p>
              <div className="flex gap-2">
                <Button
                  variant={resolvedTheme === "light" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setTheme("light")}
                >
                  {t("Light")}{" "}
                </Button>
                <Button
                  variant={resolvedTheme === "dark" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setTheme("dark")}
                >
                  {t("Dark")}{" "}
                </Button>
              </div>
            </div>
            <label className="flex items-start justify-between gap-3 text-sm">
              <span>
                <span className="block font-medium">
                  {t("Email notifications")}
                </span>
                <span className="text-xs text-muted-foreground">
                  {t("Alert delivery preferences are not connected.")}{" "}
                </span>
              </span>
              <input
                type="checkbox"
                checked={emailAlerts}
                onChange={(event) => setEmailAlerts(event.target.checked)}
                aria-label={t("Email notifications")}
              />
            </label>
            <label className="flex items-start justify-between gap-3 text-sm">
              <span>
                <span className="block font-medium">
                  {t("Weekly report digest")}
                </span>
                <span className="text-xs text-muted-foreground">
                  {t("Digest delivery preferences are not connected.")}{" "}
                </span>
              </span>
              <input
                type="checkbox"
                checked={weeklyDigest}
                onChange={(event) => setWeeklyDigest(event.target.checked)}
                aria-label={t("Weekly report digest")}
              />
            </label>
            <Button
              disabled
              title={t("Personal preference persistence is not available")}
            >
              {t("Save preferences")}{" "}
            </Button>
            <p className="text-xs text-muted-foreground">
              {t(
                "Time zone, date format and notification selections are local UI drafts only.",
              )}{" "}
            </p>
          </CardContent>
        </Card>
        <Card className="gap-0 border-border/70 bg-card shadow-sm">
          <CardHeader className="border-b border-border/70 px-5 py-3">
            <CardTitle className="flex items-center gap-2 text-sm">
              <UserRound className="size-4 text-primary" />
              {t("Your access")}{" "}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-5 text-sm text-muted-foreground">
            {t(
              "Your role is determined by the account API's administrator flag. Site-scoped access details are not available.",
            )}{" "}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
