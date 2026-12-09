
import { NavLink, Link } from "react-router-dom";

import {
  LayoutDashboard,
  UserRound,
  Package,
  BadgeCheck,
  MapPin,
  Heart,
  ShieldCheck,
  ArrowUpRight,
} from "lucide-react";

const navigation = [
  {
    label: "Overview",
    path: "/account/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "My profile",
    path: "/account/profile",
    icon: UserRound,
  },
  {
    label: "My orders",
    path: "/account/orders",
    icon: Package,
  },
  {
    label: "Student verification",
    path: "/account/verification",
    icon: BadgeCheck,
  },
  {
    label: "Saved addresses",
    path: "/account/addresses",
    icon: MapPin,
  },
  {
    label: "Favourites",
    path: "/account/favorites",
    icon: Heart,
  },
  {
    label: "Account security",
    path: "/account/security",
    icon: ShieldCheck,
  },
];

interface AccountSidebarProps {
  onNavigate?: () => void;
}

export default function AccountSidebar({
  onNavigate,
}: AccountSidebarProps) {
  return (
    <div className="flex h-full flex-col">

      <div className="mb-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          Customer portal
        </p>

        <h2 className="mt-2 text-xl font-bold tracking-tight">
          My account
        </h2>
      </div>

      <nav
        aria-label="Account navigation"
        className="space-y-1.5"
      >
        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onNavigate}
              className={({ isActive }) =>
                `flex min-h-12 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`
              }
            >
              <Icon className="size-[18px] shrink-0" />

              <span>
                {item.label}
              </span>
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-8 border-t pt-6">

        <Link
          to="/shop"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium hover:bg-secondary"
        >
          <ArrowUpRight className="size-[18px]" />
          Back to store
        </Link>

      </div>

      <div className="mt-auto pt-10">
        <p className="text-xs leading-relaxed text-muted-foreground">
          Your campus.
          <br />
          Your identity.
          <br />
          Your universe.
        </p>
      </div>

    </div>
  );
}
