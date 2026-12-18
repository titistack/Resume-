import {
  BarChart3,
  FolderKanban,
  LayoutDashboard,
  LifeBuoy,
  ListChecks,
  Package,
  Settings,
  ShoppingBag,
  Users,
  UsersRound,
  Wallet,
} from 'lucide-react';

export const NAV = [
  {
    section: 'sections.main',
    items: [{ to: '/', key: 'nav.overview', icon: LayoutDashboard, end: true }],
  },
  {
    section: 'sections.management',
    items: [
      { to: '/customers', key: 'nav.customers', icon: Users },
      { to: '/products', key: 'nav.products', icon: Package },
      { to: '/orders', key: 'nav.orders', icon: ShoppingBag },
      { to: '/transactions', key: 'nav.transactions', icon: Wallet },
    ],
  },
  {
    section: 'sections.workspace',
    items: [
      { to: '/projects', key: 'nav.projects', icon: FolderKanban },
      { to: '/tasks', key: 'nav.tasks', icon: ListChecks },
      { to: '/team', key: 'nav.team', icon: UsersRound },
    ],
  },
  {
    section: 'sections.insights',
    items: [{ to: '/reports', key: 'nav.reports', icon: BarChart3 }],
  },
  {
    section: 'sections.system',
    items: [
      { to: '/settings', key: 'nav.settings', icon: Settings },
      { to: '/help', key: 'nav.help', icon: LifeBuoy },
    ],
  },
];

export const flatNav = NAV.flatMap((section) => section.items);
