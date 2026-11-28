"use client"

import * as React from "react"
import { useTheme } from "next-themes"
import {
  BadgeCheckIcon,
  BellIcon,
  ChevronDownIcon,
  CreditCardIcon,
  HelpCircleIcon,
  LogOutIcon,
  MoonIcon,
  SearchIcon,
  SunIcon,
} from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"

export function SiteHeader() {
  const { resolvedTheme, setTheme } = useTheme()
  const searchInputRef = React.useRef<HTMLInputElement>(null)

  React.useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        searchInputRef.current?.focus()
      }
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  return (
    <header className="sticky top-0 z-40 flex h-14 shrink-0 items-center justify-between gap-4 border-b bg-sidebar px-4 transition-[width,height] ease-linear lg:px-6">
      <div className="flex items-center gap-2">
        <SidebarTrigger className="-ml-1" />
      </div>

      <div className="flex items-center gap-3">
        <div className="relative hidden items-center md:flex">
          <SearchIcon className="pointer-events-none absolute left-2.5 size-4 text-muted-foreground" />
          <Input
            ref={searchInputRef}
            type="search"
            placeholder="Search commands, metrics, records..."
            className="h-8 w-72 bg-muted/50 pr-12 pl-8 text-xs"
          />
          <kbd className="pointer-events-none absolute right-2 rounded border bg-background px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground shadow-xs">
            ⌘K
          </kbd>
        </div>

        <Separator
          orientation="vertical"
          className="hidden data-vertical:h-4 data-vertical:self-auto md:block"
        />

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            title="Help & Documentation"
            aria-label="Help & Documentation"
          >
            <HelpCircleIcon className="size-4 text-muted-foreground" />
          </Button>

          <Button
            variant="ghost"
            size="icon-sm"
            title="Toggle Theme"
            aria-label="Toggle Theme"
            onClick={() =>
              setTheme(resolvedTheme === "dark" ? "light" : "dark")
            }
          >
            <SunIcon className="size-4 text-muted-foreground dark:hidden" />
            <MoonIcon className="hidden size-4 text-muted-foreground dark:block" />
          </Button>

          <Button
            variant="ghost"
            size="icon-sm"
            className="relative"
            title="Notifications"
            aria-label="Notifications"
          >
            <BellIcon className="size-4 text-muted-foreground" />
            <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-violet-600 ring-2 ring-sidebar" />
          </Button>
        </div>

        <Separator
          orientation="vertical"
          className="data-vertical:h-4 data-vertical:self-auto"
        />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex items-center gap-2 rounded-lg px-1.5 py-1 text-left transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <Avatar>
                <AvatarImage src="/avatars/shadcn.jpg" alt="Sarah Lin" />
                <AvatarFallback>SL</AvatarFallback>
              </Avatar>
              <div className="hidden flex-col lg:flex">
                <span className="text-sm leading-tight font-semibold text-foreground">
                  Sarah Lin
                </span>
                <span className="text-xs leading-none text-muted-foreground">
                  Super Admin
                </span>
              </div>
              <ChevronDownIcon className="size-4 text-muted-foreground" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-0.5">
                <p className="text-sm font-medium">Sarah Lin</p>
                <p className="text-xs text-muted-foreground">Super Admin</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem>
                <BadgeCheckIcon />
                Account
              </DropdownMenuItem>
              <DropdownMenuItem>
                <CreditCardIcon />
                Billing
              </DropdownMenuItem>
              <DropdownMenuItem>
                <BellIcon />
                Notifications
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive">
              <LogOutIcon />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
