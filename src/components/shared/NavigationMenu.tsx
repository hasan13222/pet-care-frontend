"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, House, UserCheck, Users } from "lucide-react";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "@/components/ui/navigation-menu";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Home", Icon: House },
  { href: "/explore", label: "Explore", Icon: Compass },
  { href: "/followers", label: "Followers", Icon: Users },
  { href: "/following", label: "Following", Icon: UserCheck },
];

/** Without a login these links only lead back to the login page. */
const pagesWithoutMenu = ["/login", "/signup", "/reset-password"];

/** In the header on wide screens, a bar at the bottom on phones. */
export function NavigationMenuComp() {
  const pathname = usePathname();
  if (pagesWithoutMenu.includes(pathname)) {
    return null;
  }
  return (
    <NavigationMenu className="fixed inset-x-0 bottom-0 max-w-none border-t border-line bg-white pb-[env(safe-area-inset-bottom)] sm:static sm:max-w-max sm:border-0 sm:bg-transparent sm:pb-0 [&>div]:w-full">
      <NavigationMenuList className="space-x-0 sm:gap-1">
        {links.map(({ href, label, Icon }) => {
          const isActive = pathname === href;
          return (
            <NavigationMenuItem key={href} className="flex-1">
              <NavigationMenuLink asChild active={isActive}>
                <Link
                  href={href}
                  className={cn(
                    "flex h-14 flex-col items-center justify-center gap-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary sm:h-10 sm:flex-row sm:gap-2 sm:rounded-md sm:px-3 sm:text-sm",
                    isActive
                      ? "text-primary sm:bg-primary-soft"
                      : "text-muted hover:text-primary sm:hover:bg-primary-soft"
                  )}
                >
                  <Icon aria-hidden className="h-5 w-5 sm:h-4 sm:w-4" />
                  {label}
                </Link>
              </NavigationMenuLink>
            </NavigationMenuItem>
          );
        })}
      </NavigationMenuList>
    </NavigationMenu>
  );
}
