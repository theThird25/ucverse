
import { NavLink, Link } from "react-router-dom";

import {
  LayoutDashboard,
  Shirt,
  Warehouse,
  Package,
  Users,
  BadgeCheck,
  ChartNoAxesCombined,
  Settings,
  ArrowUpRight,
} from "lucide-react";

const navigationGroups = [
  {
    label: "Workspace",
    items: [
      {
        label: "Overview",
        path: "/admin/dashboard",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    label: "Store management",
    items: [
      {
        label: "Products",
        path: "/admin/products",
        icon: Shirt,
      },
      {
        label: "Inventory",
        path: "/admin/inventory",
        icon: Warehouse,
      },
      {
        label: "Orders",
        path: "/admin/orders",
        icon: Package,
      },
    ],
  },
  {
    label: "Customers",
    items: [
      {
        label: "Customers",
        path: "/admin/customers",
        icon: Users,
      },
      {
        label: "Student verification",
        path: "/admin/verification",
        icon: BadgeCheck,
      },
    ],
  },
  {
    label: "Administration",
    items: [
      {
        label: "Reports",
        path: "/admin/reports",
        icon: ChartNoAxesCombined,
      },
      {
        label: "Settings",
        path: "/admin/settings",
        icon: Settings,
      },
    ],
  },
];

interface AdminSidebarProps {
  onNavigate?: () => void;
}

export default function AdminSidebar({
  onNavigate,
}: AdminSidebarProps) {
  return (
    <div className="flex h-full flex-col">

      {/* Workspace identity */}
      <div className="mb-8 flex items-center gap-3">

        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-foreground text-lg font-black text-background">
          U.
        </div>

        <div>
          <p className="text-sm font-bold">
            UCverse
          </p>

          <p className="mt-1 text-xs text-muted-foreground">
            Administration
          </p>
        </div>

      </div>

      {/* Navigation */}
      <nav
        aria-label="Admin navigation"
        className="space-y-7"
      >

        {navigationGroups.map((group) => (
          <div key={group.label}>

            <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
              {group.label}
            </p>

            <div className="space-y-1">

              {group.items.map((item) => {
                const Icon = item.icon;

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      `flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-foreground text-background"
                          : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                      }`
                    }
                  >
                    <Icon className="size-[18px] shrink-0" />

                    <span>{item.label}</span>
                  </NavLink>
                );
              })}

            </div>

          </div>
        ))}

      </nav>

      {/* Storefront link */}
      <div className="mt-auto pt-10">

        <div className="border-t pt-5">

          <Link
            to="/"
            onClick={onNavigate}
            className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium hover:bg-secondary"
          >
            <ArrowUpRight className="size-4" />
            View storefront
          </Link>

          <p className="mt-4 px-3 text-[11px] text-muted-foreground">
            UCverse Admin Portal
          </p>

        </div>

      </div>

    </div>
  );
}
