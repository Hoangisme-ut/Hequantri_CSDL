import { t } from "@/i18n/locale"
import {
  Archive,
  Bell,
  ChartNoAxesColumnIncreasing,
  CircleHelp,
  Languages,
  MapPin,
  MessageSquare,
  Radio,
  Settings,
  UserCircle,
  Users,
  UsersRound,
} from "lucide-react"

import { Logo } from "@/components/Common/Logo"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
} from "@/components/ui/sidebar"
import useAuth from "@/hooks/useAuth"
import { type Item, Main } from "./Main"
import { User } from "./User"

const navItems: Item[] = [
  {
    icon: ChartNoAxesColumnIncreasing,
    title: t("Overview"),
    path: "/",
    section: t("Navigation"),
  },
  {
    icon: MapPin,
    title: t("Site Management"),
    path: "/sites",
    section: t("Navigation"),
  },
  {
    icon: Archive,
    title: t("Artifact Management"),
    path: "/items",
    section: t("Navigation"),
  },
  {
    icon: Languages,
    title: t("Languages"),
    path: "/languages",
    section: t("Navigation"),
  },
  {
    icon: Radio,
    title: t("Beacon Management"),
    path: "/beacons",
    section: t("Navigation"),
  },
  {
    icon: ChartNoAxesColumnIncreasing,
    title: t("Analytics & Reports"),
    path: "/analytics",
    section: t("Navigation"),
  },
  {
    icon: MessageSquare,
    title: t("Feedback Review"),
    path: "/feedback",
    section: t("Navigation"),
  },
  {
    icon: UsersRound,
    title: t("Visitors"),
    path: "/visitors",
    section: t("Navigation"),
  },
]

const adminItems: Item[] = [
  {
    icon: Settings,
    title: t("Settings"),
    path: "/settings",
    section: t("Administration"),
  },
  {
    icon: CircleHelp,
    title: t("Help & Documentation"),
    path: "#help",
    section: t("Administration"),
    disabled: true,
  },
]

const superuserItems: Item[] = [
  {
    icon: Users,
    title: t("Team & Roles"),
    path: "/admin",
    section: t("Administration"),
  },
]

const previewItems: Item[] = [
  {
    icon: ChartNoAxesColumnIncreasing,
    title: t("Overview"),
    path: "/preview",
    section: t("Navigation"),
  },
  {
    icon: MapPin,
    title: t("Site Management"),
    path: "/preview/sites",
    section: t("Navigation"),
  },
  {
    icon: MapPin,
    title: t("Edit Site"),
    path: "/preview/edit-site",
    section: t("Navigation"),
  },
  {
    icon: Archive,
    title: t("Artifact Management"),
    path: "/preview/artifacts",
    section: t("Navigation"),
  },
  {
    icon: Radio,
    title: t("Beacon Management"),
    path: "/preview/beacons",
    section: t("Navigation"),
  },
  {
    icon: ChartNoAxesColumnIncreasing,
    title: t("Analytics & Reports"),
    path: "/preview/analytics",
    section: t("Navigation"),
  },
  {
    icon: MessageSquare,
    title: t("Feedback Review"),
    path: "/preview/feedback",
    section: t("Navigation"),
  },
  {
    icon: UsersRound,
    title: t("Visitors"),
    path: "/preview/visitors",
    section: t("Navigation"),
  },
  {
    icon: Bell,
    title: t("Notifications"),
    path: "/preview/notifications",
    section: t("Navigation"),
  },
  {
    icon: Users,
    title: t("Team & Roles"),
    path: "/preview/team",
    section: t("Administration"),
  },
  {
    icon: Settings,
    title: t("Settings"),
    path: "/preview/settings",
    section: t("Administration"),
  },
  {
    icon: UserCircle,
    title: t("Account"),
    path: "/preview/account",
    section: t("Administration"),
  },
]

export function AppSidebar({ preview = false }: { preview?: boolean }) {
  const { user: authenticatedUser } = useAuth({ enabled: !preview })
  const currentUser = preview
    ? {
        full_name: "Alex Morgan",
        email: "alex.morgan@example.org · DEMO",
        is_superuser: true,
        role_name: "admin",
      }
    : authenticatedUser

  const isAdmin = currentUser?.role_name === "admin"
  const isSuperuser = currentUser?.is_superuser === true

  const items = preview
    ? previewItems
    : isAdmin
      ? [...navItems, ...adminItems, ...(isSuperuser ? superuserItems : [])]
      : []

  return (
    <Sidebar collapsible="icon" className="border-r-0">
      <SidebarHeader className="px-4 py-4 group-data-[collapsible=icon]:px-0 group-data-[collapsible=icon]:items-center">
        <Logo variant="responsive" />
      </SidebarHeader>
      <SidebarContent>
        <Main items={items} />
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border px-2 py-3">
        <User user={currentUser} preview={preview} />
      </SidebarFooter>
    </Sidebar>
  )
}

export default AppSidebar
