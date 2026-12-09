
import { LogOut } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { SidebarTrigger } from '@/components/ui/sidebar';

interface AppTopbarProps {
    username: string;
    role: string;
    onLogout: () => void;
}

export default function AppTopbar({
    username,
    role,
    onLogout,
}: AppTopbarProps) {
    return (
        <header className="flex h-16 shrink-0 items-center justify-between border-b bg-background px-4">
            <div className="flex items-center gap-3">
                <SidebarTrigger />

                <Separator orientation="vertical" className="h-6" />

                <div>
                    <h1 className="text-sm font-semibold">
                        Dashboard
                    </h1>
                    <p className="text-xs text-muted-foreground">
                        Ringkasan aktivitas toko
                    </p>
                </div>
            </div>

            <div className="flex items-center gap-3">
                <div className="hidden text-right sm:block">
                    <p className="text-sm font-medium">{username}</p>
                    <p className="text-xs text-muted-foreground">{role}</p>
                </div>

                <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={onLogout}
                    title="Logout"
                    aria-label="Logout"
                >
                    <LogOut className="size-4" />
                </Button>
            </div>
        </header>
    );
}
