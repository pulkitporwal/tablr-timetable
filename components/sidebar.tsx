"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Home,
  Calendar,
  CalendarDays,
  Users,
  BookOpen,
  Clock,
  FileText,
  Settings,
  UserCheck,
  CreditCard,
  GraduationCap,
  PlusCircle,
  UserPlus,
  Building,
  Building2,
  ChevronDown,
  ChevronRight,
  Menu,
  X,
  LayoutDashboard,
  LampFloor,
  Crown,
  Shield,
  LogOut,
  FileQuestion,
  ClipboardCheck,
  Award,
  CalendarRange,
  MapPin,
  DoorOpen,
  Archive
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { useState, useEffect, useMemo } from "react"
import { signOut, useSession } from "next-auth/react"
import { useAuthStore } from "@/lib/store/auth-store"

const menuItems = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    permission: "dashboard.access",
  },

  {
    title: "Timetables",
    href: "#",
    icon: Calendar,
    permission: "weekly_timetable.read",
    children: [
      {
        title: "Weekly Timetables",
        href: "/dashboard/weekly-timetable",
        permission: "weekly_timetable.read",
      },
      {
        title: "Add Weekly Timetable",
        href: "/dashboard/weekly-timetable/create",
        permission: "weekly_timetable.create",
      },
      // {
      //   title: "Monthly Timetables",
      //   href: "/dashboard/monthly-timetable",
      //   permission: "monthly_calendar.read",
      // },
      // {
      //   title: "Add Monthly Timetable",
      //   href: "/dashboard/monthly-timetable/create",
      //   permission: "monthly_calendar.create",
      // },
      // {
      //   title: "Monthly Calendar",
      //   href: "/dashboard/monthly-calendar",
      //   permission: "monthly_calendar.read",
      // },
      // {
      //   title: "Add Calendar Event",
      //   href: "/dashboard/monthly-calendar/create",
      //   permission: "monthly_calendar.create",
      // },
      // {
      //   title: "Holidays",
      //   href: "/dashboard/holidays",
      //   permission: "holidays.read",
      // },
      // {
      //   title: "Add Holiday",
      //   href: "/dashboard/holidays/create",
      //   permission: "holidays.create",
      // },
      // {
      //   title: "Holiday Timetables",
      //   href: "/dashboard/holiday-timetable",
      //   permission: "holiday_timetable.read",
      // },
      // {
      //   title: "Add Holiday Timetable",
      //   href: "/dashboard/holiday-timetable/create",
      //   permission: "holiday_timetable.create",
      // },
      // {
      //   title: "Holiday Groups",
      //   href: "/dashboard/holiday-groups",
      //   permission: "holiday_groups.read",
      // },
      // {
      //   title: "Add Holiday Group",
      //   href: "/dashboard/holiday-groups/create",
      //   permission: "holiday_groups.create",
      // },
      {
        title: "Timeslots",
        href: "/dashboard/timeslots",
        permission: "timeslots.read",
      },
      {
        title: "Add Timeslot",
        href: "/dashboard/timeslots/create",
        permission: "timeslots.create",
      },
    ]
  },

  {
    title: "Programs",
    href: "#",
    icon: Building2,
    permission: "programs.read",
    children: [
      {
        title: "All Programs",
        href: "/dashboard/programs",
        permission: "programs.read",
      },
      {
        title: "Add Program",
        href: "/dashboard/programs/create",
        permission: "programs.create",
      },
    ]
  },

  {
    title: "Courses",
    href: "#",
    icon: BookOpen,
    permission: "courses.read",
    children: [
      {
        title: "All Courses",
        href: "/dashboard/courses",
        permission: "courses.read",
      },
      {
        title: "Add Course",
        href: "/dashboard/courses/create",
        permission: "courses.create",
      },
    ]
  },

  {
    title: "Faculty",
    href: "#",
    icon: Users,
    permission: "faculty.read",
    children: [
      {
        title: "All Faculty",
        href: "/dashboard/faculty",
        permission: "faculty.read",
      },
      {
        title: "Add Faculty",
        href: "/dashboard/faculty/create",
        permission: "faculty.create",
      },
    ]
  },

  // {
  //   title: "Syllabus",
  //   href: "#",
  //   icon: FileText,
  //   permission: "syllabus.read",
  //   children: [
  //     {
  //       title: "All Syllabus",
  //       href: "/dashboard/syllabus",
  //       permission: "syllabus.read",
  //     },
  //     {
  //       title: "Add Syllabus",
  //       href: "/dashboard/syllabus/create",
  //       permission: "syllabus.create",
  //     },
  //   ]
  // },

  // {
  //   title: "Examination",
  //   href: "#",
  //   icon: Award,
  //   permission: "examination.read_papers",
  //   children: [
  //     {
  //       title: "All Question Papers",
  //       href: "/dashboard/examination/question-papers",
  //       permission: "examination.read_papers",
  //     },
  //     {
  //       title: "Create Question Paper",
  //       href: "/dashboard/examination/question-papers/create",
  //       permission: "examination.create_papers",
  //     },
  //     {
  //       title: "Answer Sheet Evaluation",
  //       href: "/dashboard/examination/evaluation",
  //       permission: "examination.evaluate",
  //     },
  //     {
  //       title: "Evaluate Answer Sheets",
  //       href: "/dashboard/examination/evaluate",
  //       permission: "examination.evaluate",
  //     },
  //     {
  //       title: "View Results/Marksheet",
  //       href: "/dashboard/examination/results",
  //       permission: "examination.view_results",
  //     },
  //     {
  //       title: "Schedule Exam Timetable",
  //       href: "/dashboard/examination/schedule",
  //       permission: "examination.schedule",
  //     },
  //     {
  //       title: "View Exam Timetable",
  //       href: "/dashboard/examination/timetable",
  //       permission: "examination.view_timetable",
  //     },
  //     {
  //       title: "View Seating Arrangement",
  //       href: "/dashboard/examination/seating",
  //       permission: "examination.view_seating",
  //     },
  //     {
  //       title: "Create Seating Arrangement",
  //       href: "/dashboard/examination/seating/create",
  //       permission: "examination.create_seating",
  //     },
  //   ]
  // },

  // {
  //   title: "Resources",
  //   href: "#",
  //   icon: Archive,
  //   permission: "resources.read",
  //   children: [
  //     {
  //       title: "View Classrooms",
  //       href: "/dashboard/resources/classrooms",
  //       permission: "resources.read_classrooms",
  //     },
  //     {
  //       title: "Add Classroom",
  //       href: "/dashboard/resources/classrooms/create",
  //       permission: "resources.create_classrooms",
  //     },
  //     {
  //       title: "All Resources",
  //       href: "/dashboard/resources",
  //       permission: "resources.read",
  //     },
  //     {
  //       title: "Add Resource",
  //       href: "/dashboard/resources/create",
  //       permission: "resources.create",
  //     },
  //   ]
  // },

  // {
  //   title: "Settings",
  //   href: "/dashboard/settings",
  //   icon: Settings,
  //   permission: "settings.manage",
  // },
];


export function Sidebar() {
  const pathname = usePathname()
  const { user, permissions, isLoading, hasPermissions, clearAuth } = useAuthStore()
  const [expandedItems, setExpandedItems] = useState<string[]>([])

  const filteredMenuItems = useMemo(() => {
    if (isLoading) return [] // Don't render anything while loading

    return menuItems.filter(item => {
      // Allow items with no permission requirement
      if (item.permission === null) return true
      // Check if user has the required permission
      return hasPermissions([item.permission])
    }).map(item => {
      // Filter children if they exist
      if (item.children) {
        return {
          ...item,
          children: item.children.filter(child =>
            child.permission === null || hasPermissions([child.permission])
          )
        }
      }
      return item
    })
  }, [isLoading, hasPermissions, permissions])

  const handleSignOut = () => {
    clearAuth()
    signOut()
  }

  const isActive = (href: string) => {
    if (href === "/dashboard") {
      return pathname === href
    }
    return pathname.startsWith(href)
  }

  const toggleExpanded = (title: string) => {
    setExpandedItems(prev =>
      prev.includes(title)
        ? prev.filter(item => item !== title)
        : [...prev, title]
    )
  }

  // Auto-expand parent if any child is active
  useEffect(() => {
    const activeParents: string[] = []
    filteredMenuItems.forEach(item => {
      if (item.children) {
        const hasActiveChild = item.children.some(child => pathname === child.href)
        if (hasActiveChild) {
          activeParents.push(item.title)
        }
      }
    })
    setExpandedItems(activeParents)
  }, [pathname, filteredMenuItems])

  return (
    <div className="hidden md:flex h-full w-56 flex-col border-r bg-background">
      <div className="flex h-16 items-center px-6">
        <Link href="/dashboard" className="flex items-center gap-2">
          <span className="text-lg font-semibold pt-4">
            <img src="/logo.svg" alt="tablr." className="w-24" />
          </span>
        </Link>
      </div>

      {/* While loading permissions */}
      {isLoading ? (
        <div className="px-4 space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
      ) : (
        <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
          {filteredMenuItems.map((item) => {
            const Icon = item.icon
            const hasChildren = item.children && item.children.length > 0
            const isExpanded = expandedItems.includes(item.title)

            return (
              <div key={item.title}>
                {/* Parent menu item */}
                <button
                  onClick={() => (hasChildren ? toggleExpanded(item.title) : null)}
                  className={cn(
                    "flex w-full items-center justify-between px-3 py-2 rounded-md text-sm font-medium transition",
                    isActive(item.href)
                      ? "bg-primary/10 text-primary"
                      : "hover:bg-muted"
                  )}
                >
                  <Link
                    href={item.href}
                    className="flex items-center gap-2 flex-1"
                  >
                    <Icon className="h-4 w-4" />
                    {item.title}
                  </Link>

                  {hasChildren &&
                    (isExpanded ? (
                      <ChevronDown className="h-4 w-4" />
                    ) : (
                      <ChevronRight className="h-4 w-4" />
                    ))}
                </button>

                {/* Child items */}
                {hasChildren && isExpanded && (
                  <div className="ml-6 mt-1 space-y-1">
                    {item.children.map((child) => (
                      <Link
                        key={child.title}
                        href={child.href}
                        className={cn(
                          "flex items-center gap-2 px-3 py-2 rounded-md text-sm transition",
                          isActive(child.href)
                            ? "bg-primary/10 text-primary"
                            : "hover:bg-muted"
                        )}
                      >
                        • {child.title}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </nav>
      )}

      {/* Logout button */}
      <div className="p-4">
        <button
          onClick={handleSignOut}
          className="flex w-full items-center gap-2 px-3 py-2 rounded-md text-sm font-medium hover:bg-muted"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </div>
  )
}
