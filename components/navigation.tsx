"use client"

import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import { useTheme } from "next-themes"
import { ChevronDown, Download, Menu, Moon, Sun, X } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

type NavLink = { label: string; href: string; anchor?: string; external?: boolean }

const publicRoutes: NavLink[] = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Experience", href: "/experience" },
  { label: "Skills", href: "/skills" },
  { label: "Projects", href: "/projects" },
  { label: "Certifications", href: "/certifications" },
  { label: "Gallery", href: "/gallery" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
]

const primaryPaths = new Set(["/", "/about", "/experience", "/projects", "/contact"])
const cvUrl = "https://drive.google.com/drive/folders/11gfMOdsckoZaRyZvVU75R3ZdVn9-BOWG?usp=sharing"

export function Navigation({ menuItems, initials = "CP" }: { menuItems?: NavLink[]; initials?: string } = {}) {
  const pathname = usePathname()
  const { theme, setTheme } = useTheme()
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => setIsOpen(false), [pathname])

  const configuredLabels = new Map(
    (menuItems ?? [])
      .filter((item) => !item.external && item.href.startsWith("/"))
      .map((item) => [item.href.split("#")[0], item.label]),
  )
  const links = publicRoutes.map((route) => ({
    ...route,
    label: configuredLabels.get(route.href) || route.label,
  }))
  const primaryLinks = links.filter((link) => primaryPaths.has(link.href))
  const moreLinks = links.filter((link) => !primaryPaths.has(link.href))

  const themeButton = mounted ? (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
    >
      {theme === "dark" ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
    </Button>
  ) : null

  const cvButton = (
    <Button variant="outline" size="sm" className="gap-2" asChild>
      <a href={cvUrl} target="_blank" rel="noopener noreferrer" aria-label="View CV on Google Drive (opens in a new tab)">
        <Download aria-hidden="true" />
        View CV
      </a>
    </Button>
  )

  return (
    <header className={`fixed inset-x-0 top-0 z-50 border-b border-border bg-background/95 transition-shadow ${scrolled ? "shadow-sm backdrop-blur" : ""}`}>
      <nav aria-label="Main navigation" className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 lg:px-8">
        <Link href="/" className="shrink-0 text-lg font-semibold tracking-tight text-foreground" aria-label="Chiranjivi Poudel, home">
          {initials.slice(0, 2)}<span className="text-primary">.</span>
        </Link>

        <ul className="hidden items-center gap-1 lg:flex">
          {primaryLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={pathname === link.href ? "page" : undefined}
                className={`rounded-md px-3 py-2 text-sm transition-colors hover:text-foreground ${pathname === link.href ? "font-medium text-primary" : "text-muted-foreground"}`}
              >
                {link.label}
              </Link>
            </li>
          ))}
          <li>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="gap-1 text-muted-foreground" aria-label="More pages">
                  More <ChevronDown aria-hidden="true" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {moreLinks.map((link) => (
                  <DropdownMenuItem key={link.href} asChild>
                    <Link href={link.href} aria-current={pathname === link.href ? "page" : undefined}>
                      {link.label}
                    </Link>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </li>
        </ul>

        <div className="hidden items-center gap-2 lg:flex">
          {themeButton}
          {cvButton}
        </div>

        <div className="flex items-center gap-1 lg:hidden">
          {themeButton}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsOpen((open) => !open)}
            aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={isOpen}
            aria-controls="mobile-navigation"
          >
            {isOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </Button>
        </div>
      </nav>

      <div id="mobile-navigation" hidden={!isOpen} className="max-h-[80vh] overflow-y-auto border-t border-border bg-background px-4 pb-5 pt-3 lg:hidden">
        <ul className="flex flex-col gap-1">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={pathname === link.href ? "page" : undefined}
                className={`block rounded-md px-3 py-2.5 text-sm transition-colors hover:bg-muted ${pathname === link.href ? "font-medium text-primary" : "text-foreground"}`}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-4 border-t border-border pt-4">{cvButton}</div>
      </div>
    </header>
  )
}
