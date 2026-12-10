import {
    LayoutDashboard,
    ShoppingCart,
    Package,
    Users,
    ChartNoAxesCombined,
    Settings,
    CalendarClock,
    History,
} from 'lucide-react';

import { NavLink, useLocation } from 'react-router-dom';

import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarRail,
} from '@/components/ui/sidebar';

import logoMark from '@/assets/images/logo_secondary.svg';

const mainMenu = [
    {
        title: 'Dashboard',
        url: '/dashboard',
        icon: LayoutDashboard,
        enabled: true,
    },
    {
        title: 'Shifts',
        url: '/shifts',
        icon: CalendarClock,
        enabled: true,
    },
    {
        title: 'Transaksi',
        url: '/transactions',
        icon: ShoppingCart,
        enabled: true,
    },
    {
        title: 'Riwayat Transaksi',
        url: '/transactions/history',
        icon: History,
        enabled: true,
    },
    {
        title: 'Produk',
        url: '/products',
        icon: Package,
        enabled: false,
    },
    {
        title: 'Pelanggan',
        url: '/customers',
        icon: Users,
        enabled: false,
    },
    {
        title: 'Laporan',
        url: '/reports',
        icon: ChartNoAxesCombined,
        enabled: false,
    },
];


export default function AppSidebar() {
    const location = useLocation();
    return (
        <Sidebar collapsible="icon" side="left" variant="sidebar">
            <SidebarHeader className="h-16 justify-center border-b border-sidebar-border px-4">
                <div className="flex items-center gap-3 overflow-hidden">
                    <div
                        className="h-8 w-8 bg-[#ff8f44]"
                        style={{
                            mask: `url("${logoMark}") center / contain no-repeat`,
                            WebkitMask: `url("${logoMark}") center / contain no-repeat`,
                            maskMode: 'alpha',
                        }}
                    />

                    <div className="min-w-0 group-data-[collapsible=icon]:hidden">
                        <p className="truncate text-sm font-bold text-sidebar-foreground">
                            JagoCashier
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                            Point of Sale
                        </p>
                    </div>
                </div>
            </SidebarHeader>

            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupLabel>Menu Utama</SidebarGroupLabel>

                    <SidebarGroupContent>
                        <SidebarMenu>

                            {mainMenu.map((item) => (
                                <SidebarMenuItem key={item.url}>
                                    <SidebarMenuButton
                                        isActive={item.enabled && location.pathname === item.url}
                                        render={
                                            item.enabled ? (
                                                <NavLink to={item.url} end>
                                                    <item.icon className="size-4 shrink-0" />
                                                    <span>{item.title}</span>
                                                </NavLink>
                                            ) : undefined
                                        }
                                        tooltip={item.title}
                                        disabled={!item.enabled}
                                    >
                                        {!item.enabled && (
                                            <>
                                                <item.icon className="size-4 shrink-0" />
                                                <span>{item.title}</span>
                                            </>
                                        )}
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            ))}

                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>

                <SidebarGroup>
                    <SidebarGroupLabel>Preferensi</SidebarGroupLabel>

                    <SidebarGroupContent>
                        <SidebarMenu>
                            <SidebarMenuItem>
                                <SidebarMenuButton
                                    tooltip="Pengaturan"
                                    disabled
                                >
                                    <Settings className="size-4 shrink-0" />
                                    <span>Pengaturan</span>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>

            <SidebarFooter className="border-t border-sidebar-border p-3">
                <p className="truncate text-xs text-muted-foreground group-data-[collapsible=icon]:hidden">
                    JagoCashier Desktop
                </p>
            </SidebarFooter>

            <SidebarRail />
        </Sidebar>
    );
}
