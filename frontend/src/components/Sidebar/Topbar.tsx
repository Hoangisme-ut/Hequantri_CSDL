import { t } from "@/i18n/locale"
import { useQueryClient } from "@tanstack/react-query"
import { Link as RouterLink, useRouterState } from "@tanstack/react-router"
import { Bell, Moon, RefreshCw, Sun } from "lucide-react"

import { useTheme } from "@/components/theme-provider"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { SidebarTrigger } from "@/components/ui/sidebar"
import useAuth from "@/hooks/useAuth"
import { getInitials } from "@/utils"

const pageDetails: Record<string, { title: string; subtitle: string }> = {
  "/": { title: t("Overview"), subtitle: t("Smart Heritage administration") },
  "/sites": {
    title: t("Site Management"),
    subtitle: t("Manage heritage sites"),
  },
  "/items": {
    title: t("Artifact Management"),
    subtitle: t("Manage the artifact catalog"),
  },
  "/languages": {
    title: t("Language Management"),
    subtitle: t("Supported languages for heritage content"),
  },
  "/beacons": {
    title: t("Beacon Management"),
    subtitle: t("Monitor and assign beacons"),
  },
  "/analytics": {
    title: t("Analytics & Reports"),
    subtitle: t("Explore visitor and content activity"),
  },
  "/feedback": {
    title: t("Feedback Review"),
    subtitle: t("Review visitor submissions"),
  },
  "/visitors": {
    title: t("Visitors"),
    subtitle: t("Visitor records and heritage interactions"),
  },
  "/notifications": {
    title: t("Notifications"),
    subtitle: t("System alerts and updates"),
  },
  "/account": {
    title: t("Account"),
    subtitle: t("Your profile, security and personal preferences"),
  },
  "/settings": { title: t("Settings"), subtitle: t("Organisation settings") },
  "/admin": {
    title: t("Team & Roles"),
    subtitle: t("Manage staff access and role permissions"),
  },
}

export function Topbar({ preview = false }: { preview?: boolean }) {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  })
  const queryClient = useQueryClient()
  const { user: authenticatedUser, logout } = useAuth({ enabled: !preview })
  const user = preview
    ? { full_name: "Alex Morgan", email: "alex.morgan@example.org · DEMO" }
    : authenticatedUser
  const { resolvedTheme, setTheme } = useTheme()
  const normalisedPath = preview
    ? pathname.replace(/^\/preview/, "") || "/"
    : pathname
  const previewAliases: Record<string, string> = {
    "/artifacts": "/items",
    "/team": "/admin",
  }
  const page =
    pageDetails[previewAliases[normalisedPath] ?? normalisedPath] ??
    (normalisedPath.startsWith("/sites/") || normalisedPath === "/edit-site"
      ? {
          title: t("Site Details"),
          subtitle: t("Manage heritage site information"),
        }
      : pageDetails["/"])
  const initials = getInitials(user?.full_name || user?.email || t("Admin"))

  return (
    <header className="sticky top-0 z-20 flex min-h-16 items-center justify-between gap-4 border-b border-border/70 bg-background/95 px-3 backdrop-blur supports-[backdrop-filter]:bg-background/85 md:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <SidebarTrigger className="size-8 shrink-0 text-muted-foreground" />
        <div className="min-w-0">
          <h1 className="truncate text-lg font-semibold leading-tight md:text-xl">
            {page.title}
          </h1>
          <p className="truncate text-xs text-muted-foreground md:text-[13px]">
            {page.subtitle}
          </p>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <Button
          asChild
          variant="ghost"
          size="icon"
          className="size-9 rounded-lg bg-sidebar-accent/70 text-muted-foreground hover:text-foreground"
          aria-label={t("Notifications")}
        >
          <RouterLink
            to={
              (preview ? "/preview/notifications" : "/notifications") as never
            }
          >
            <Bell className="size-[18px]" />
          </RouterLink>
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-9 rounded-lg bg-sidebar-accent/70 text-muted-foreground hover:text-foreground"
          aria-label={t("Refresh data")}
          onClick={() => void queryClient.invalidateQueries()}
        >
          <RefreshCw className="size-[17px]" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-9 rounded-lg bg-sidebar-accent/70 text-muted-foreground hover:text-foreground"
          aria-label={t("Toggle appearance")}
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
        >
          {resolvedTheme === "dark" ? (
            <Sun className="size-[17px]" />
          ) : (
            <Moon className="size-[17px]" />
          )}
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="size-9 rounded-full bg-primary p-0 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
              aria-label={t("Open account menu")}
            >
              <Avatar className="size-9">
                <AvatarFallback className="bg-primary text-primary-foreground">
                  {initials}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <div className="px-2 py-1.5">
              <p className="truncate text-sm font-medium">
                {user?.full_name || t("Administrator")}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {user?.email}
              </p>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <RouterLink
                to={(preview ? "/preview/account" : "/account") as never}
              >
                {t("Account settings")}{" "}
              </RouterLink>
            </DropdownMenuItem>
            {preview ? (
              <DropdownMenuItem disabled>{t("DEMO preview")}</DropdownMenuItem>
            ) : (
              <DropdownMenuItem onClick={logout}>
                {t("Log out")}
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
