"use client";

import { ChevronDown, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { MobileNavSuspense } from "@/components/layout/nav-suspense";
import { UserMenu } from "@/components/layout/user-menu";
import { BrandLogo } from "@/components/shared/brand-logo";
import { Container } from "@/components/shared/container";
import { LinkButton } from "@/components/shared/link-button";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";

const exploreLinks = [
  { href: "/explore", label: "All subjects" },
  { href: "/categories", label: "Categories" },
  { href: "/practice", label: "Practice" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/notes", label: "Notes" },
  { href: "/bookmarks", label: "Bookmarks" },
  { href: "/admin", label: "Admin" },
];

const programLinks = [
  { href: "/roadmaps", label: "Career roadmaps" },
  { href: "/interview", label: "Interview prep" },
  { href: "/dashboard", label: "Student dashboard" },
];

export function PrepBenchHeader() {
  const [query, setQuery] = useState("");

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/95 backdrop-blur-md">
      <Container className="flex h-[72px] items-center gap-3 lg:gap-5">
        <BrandLogo />

        <div className="hidden min-w-0 flex-1 items-center gap-3 md:flex">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button className="shrink-0 gap-1 rounded-lg px-4 shadow-sm" />
              }
            >
              Explore
              <ChevronDown className="size-4 opacity-80" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-52">
              {exploreLinks.map((link) => (
                <DropdownMenuItem
                  key={link.href}
                  nativeButton={false}
                  render={<Link href={link.href} />}
                >
                  {link.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <div className="relative flex min-w-0 max-w-xl flex-1 items-center">
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search subjects, topics, or skills"
              className="h-11 rounded-xl border-border/80 bg-card pr-12 shadow-sm"
              aria-label="Search"
            />
            <Button
              type="button"
              size="icon"
              className="absolute top-1/2 right-1 size-9 -translate-y-1/2 rounded-lg"
              aria-label="Search"
            >
              <Search className="size-4" />
            </Button>
          </div>
        </div>

        <nav
          className="ml-auto hidden shrink-0 items-center gap-1.5 lg:flex"
          aria-label="Primary"
        >
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button variant="ghost" className="gap-1 px-2.5 text-foreground" />
              }
            >
              Programs
              <ChevronDown className="size-4 opacity-70" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              {programLinks.map((link) => (
                <DropdownMenuItem
                  key={link.href}
                  nativeButton={false}
                  render={<Link href={link.href} />}
                >
                  {link.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <LinkButton href="/categories" variant="ghost" className="px-2.5">
            Find your interest
          </LinkButton>
          <Button variant="outline" type="button" size="sm">
            Log in
          </Button>
          <Button type="button" size="sm">
            Join for free
          </Button>
          <ThemeToggle />
          <UserMenu />
        </nav>

        <div className="ml-auto flex items-center gap-1 lg:hidden">
          <MobileNavSuspense />
        </div>
      </Container>
    </header>
  );
}