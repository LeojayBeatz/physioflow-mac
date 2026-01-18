import { useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard,
  Dumbbell,
  Users,
  LogOut,
  Menu,
  X,
  Settings,
  Activity,
} from "lucide-react";

export function DashboardLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { signOut, user } = useAuth();

  const userName = user?.user_metadata?.full_name;
  const userSpecialty = user?.user_metadata?.specialty;

  const handleLogout = async () => {
    try {
      await signOut();
      navigate("/login");
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  const navItems = [
    { label: "Dashboard", icon: LayoutDashboard, path: "/" },
    { label: "Pacientes", icon: Users, path: "/patients" },
    { label: "Exercícios", icon: Dumbbell, path: "/exercises" },
    { label: "Perfil", icon: Settings, path: "/profile" },
  ];

  return (
    <div className="flex h-[100dvh] w-full bg-background overflow-hidden relative">
      {/* Sidebar - Desktop */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50 w-64 bg-sidebar border-r border-sidebar-border transform transition-transform duration-200 ease-in-out
          lg:static lg:translate-x-0
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        <div className="h-full flex flex-col">
          {/* Logo / Header */}
          <div className="h-16 flex items-center justify-between px-6 border-b border-sidebar-border">
            <div className="flex items-center gap-2 font-bold text-xl text-foreground">
              <Activity className="w-8 h-8 text-teal-500" />
              <span className="font-sans tracking-tight">PhysioFlow</span>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-sidebar-foreground/60 hover:text-sidebar-foreground"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation */}
          <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`
                      flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer
                      ${isActive
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                    }
                    `}
                >
                  <item.icon className="w-4 h-4" />
                  {item.label}
                </Link>
              );
            })}
          </div>

          {/* User Footer */}
          <div className="p-4 border-t border-sidebar-border flex items-center justify-between gap-2">
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-semibold truncate text-sidebar-foreground">
                {userName || "Fisioterapeuta"}
              </p>
              <p className="text-xs text-sidebar-foreground/60 truncate">
                {userSpecialty || "Fisioterapeuta"}
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleLogout}
              className="text-sidebar-foreground hover:text-primary hover:bg-sidebar-accent"
              title="Sair"
            >
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Mobile Bar */}
        <header className=" lg:hidden h-14 bg-background border-b border-border flex items-center justify-between px-4 shrink-0">
          <button
            onClick={() => setSidebarOpen(true)}
            className="text-foreground hover:text-primary transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center rounded-md"
          >
            <Menu className="w-6 h-6" />
          </button>
          <span className="font-semibold text-lg flex items-center gap-2">
            <Activity className="w-5 h-5 text-teal-500" />
            PhysioFlow
          </span>
          <div className="w-6" /> {/* Spacer for centering if needed */}
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto bg-background px-4 py-4 lg:p-6 pb-20 lg:pb-6">
          <Outlet />
        </main>
      </div>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}

