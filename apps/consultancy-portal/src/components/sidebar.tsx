'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { UserButton } from '@clerk/nextjs';
import {
  LayoutDashboard,
  Users,
  FolderKanban,
  FileText,
  Wrench,
  Receipt,
  MessageSquare,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';

const navItems = [
  { href: '/dashboard',          label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/dashboard/clients',  label: 'Clients',   icon: Users },
  { href: '/dashboard/projects', label: 'Projects',  icon: FolderKanban },
  { href: '/dashboard/offers',   label: 'Offers',    icon: FileText },
  { href: '/dashboard/services', label: 'Services',  icon: Wrench },
  { href: '/dashboard/invoices', label: 'Invoices',  icon: Receipt },
  { href: '/dashboard/messages', label: 'Messages',  icon: MessageSquare },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex flex-col w-60 min-h-screen bg-white border-r border-zinc-200 px-3 py-4 shrink-0">
      {/* Logo */}
      <div className="px-3 mb-6">
        <span className="text-lg font-semibold tracking-tight text-zinc-900">
          Consultancy
        </span>
      </div>

      {/* Nav */}
      <nav className="flex flex-col gap-0.5 flex-1">
        {navItems.map(({ href, label, icon: Icon, exact }) => {
          const isActive = exact ? pathname === href : pathname === href || pathname.startsWith(href + '/');
          return (
          <Link
            key={href}
            href={href}
            className={cn(
              'flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors',
              isActive
                ? 'bg-zinc-100 text-zinc-900'
                : 'text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900',
            )}
          >
            <Icon className="w-4 h-4 shrink-0" />
            {label}
          </Link>
          );
        })}
      </nav>

      <Separator className="my-3" />

      {/* User */}
      <div className="flex items-center gap-3 px-3 py-2">
        <UserButton />
        <span className="text-sm text-zinc-600 truncate">Account</span>
      </div>
    </aside>
  );
}
