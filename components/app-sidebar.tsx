"use client"

import * as React from "react"

import { NavMain, type NavItem } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"
import { TeamSwitcher } from "@/components/team-switcher"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar"
import {
  ActivityIcon,
  AudioLinesIcon,
  BarChart3Icon,
  CloudCogIcon,
  CloudIcon,
  CreditCardIcon,
  FlameIcon,
  GalleryVerticalEndIcon,
  HeadsetIcon,
  HistoryIcon,
  LayoutDashboardIcon,
  MonitorSmartphoneIcon,
  PlugIcon,
  ReceiptTextIcon,
  SettingsIcon,
  ShieldIcon,
  TerminalIcon,
  UserCogIcon,
  UsersIcon,
  WalletIcon,
  WebhookIcon,
} from "lucide-react"

// This is sample data.
const data = {
  user: {
    name: "shadcn",
    email: "m@example.com",
    avatar: "/avatars/shadcn.jpg",
  },
  teams: [
    {
      name: "Acme Inc",
      logo: <GalleryVerticalEndIcon />,
      plan: "Enterprise",
    },
    {
      name: "Acme Corp.",
      logo: <AudioLinesIcon />,
      plan: "Startup",
    },
    {
      name: "Evil Corp.",
      logo: <TerminalIcon />,
      plan: "Free",
    },
  ],
  navGroups: [
    {
      label: "Overview",
      items: [
        {
          title: "Dashboard",
          url: "/dashboard",
          icon: <LayoutDashboardIcon />,
        },
      ],
    },
    {
      label: "Business Management",
      items: [
        {
          title: "Customers",
          url: "/customers",
          icon: <UsersIcon />,
        },
        {
          title: "Subscriptions",
          url: "/subscriptions",
          icon: <CreditCardIcon />,
        },
        {
          title: "Transactions",
          url: "/transactions",
          icon: <ReceiptTextIcon />,
        },
        {
          title: "Devices",
          url: "/devices",
          icon: <MonitorSmartphoneIcon />,
        },
        {
          title: "Support",
          url: "/support",
          icon: <HeadsetIcon />,
        },
      ],
    },
    {
      label: "System Monitoring",
      items: [
        {
          title: "System Overview",
          url: "/system-overview",
          icon: <ActivityIcon />,
        },
        {
          title: "Firebase",
          url: "/firebase",
          icon: <FlameIcon />,
        },
        {
          title: "Cloudflare R2",
          url: "/cloudflare-r2",
          icon: <CloudIcon />,
        },
        {
          title: "Webhook Logs",
          url: "/webhook-logs",
          icon: <WebhookIcon />,
        },
        {
          title: "System Analytics",
          url: "/system-analytics",
          icon: <BarChart3Icon />,
        },
        {
          title: "Audit Logs",
          url: "/audit-logs",
          icon: <HistoryIcon />,
        },
      ],
    },
    {
      label: "Integrations",
      items: [
        {
          title: "Payment Gateway",
          url: "/payment-gateway",
          icon: <WalletIcon />,
        },
        {
          title: "Cloud Services",
          url: "/cloud-services",
          icon: <CloudCogIcon />,
        },
        {
          title: "API & Integrations",
          url: "/api-integrations",
          icon: <PlugIcon />,
        },
      ],
    },
    {
      label: "Administration",
      items: [
        {
          title: "Users & Roles",
          url: "/users-roles",
          icon: <UserCogIcon />,
        },
        {
          title: "Permissions",
          url: "/permissions",
          icon: <ShieldIcon />,
        },
        {
          title: "Settings",
          url: "/settings",
          icon: <SettingsIcon />,
        },
      ],
    },
  ] satisfies { label: string; items: NavItem[] }[],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={data.teams} />
      </SidebarHeader>
      <SidebarContent>
        {data.navGroups.map((group) => (
          <NavMain key={group.label} label={group.label} items={group.items} />
        ))}
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
