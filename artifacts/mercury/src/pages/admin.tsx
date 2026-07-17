import React, { useState } from "react";
import { Sidebar } from "@/components/sidebar";
import { useAdminListOrders, useGetAdminStats, useUpdateOrderStatus, getAdminListOrdersQueryKey, getGetAdminStatsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useUser } from "@clerk/react";
import { format } from "date-fns";
import { MoreHorizontal, Search, Filter, ShieldAlert, CheckCircle2, Clock, PlayCircle } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

export default function AdminPage() {
  const { user } = useUser();
  const isAdmin = user?.publicMetadata?.role === "admin";
  const [filterStatus, setFilterStatus] = useState<string | undefined>(undefined);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: stats, isLoading: statsLoading } = useGetAdminStats({
    query: { queryKey: getGetAdminStatsQueryKey(), enabled: isAdmin }
  });

  const { data: orders, isLoading: ordersLoading } = useAdminListOrders(
    // @ts-ignore - casting filter status
    { status: filterStatus as any },
    { query: { queryKey: getAdminListOrdersQueryKey({ status: filterStatus as any }), enabled: isAdmin } }
  );

  const updateStatus = useUpdateOrderStatus({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getAdminListOrdersQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetAdminStatsQueryKey() });
        toast({ title: "Status updated successfully" });
      },
      onError: () => {
        toast({ title: "Failed to update status", variant: "destructive" });
      }
    }
  });

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center p-8 bg-card border border-red-500/20 rounded-2xl max-w-md">
          <ShieldAlert className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-white mb-2">Access Denied</h1>
          <p className="text-white/60">You do not have administrator privileges to view this page.</p>
        </div>
      </div>
    );
  }

  const handleStatusChange = (id: number, status: 'pending' | 'in_progress' | 'completed') => {
    updateStatus.mutate({ id, data: { status } });
  };

  return (
    <Sidebar>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-white mb-2">Agency HQ</h1>
        <p className="text-white/50">Manage all client projects and track progress.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Total Orders", value: stats?.total || 0, icon: null, color: "text-white" },
          { label: "Pending", value: stats?.pending || 0, icon: Clock, color: "text-amber-400" },
          { label: "In Progress", value: stats?.inProgress || 0, icon: PlayCircle, color: "text-blue-400" },
          { label: "Completed", value: stats?.completed || 0, icon: CheckCircle2, color: "text-emerald-400" },
        ].map((s, i) => (
          <div key={i} className="bg-card border border-white/5 rounded-xl p-5">
            <div className="text-sm font-medium text-white/50 mb-2 flex items-center gap-2">
              {s.icon && <s.icon className={cn("w-4 h-4", s.color)} />}
              {s.label}
            </div>
            <div className={cn("text-3xl font-display font-bold", s.color)}>
              {statsLoading ? "..." : s.value}
            </div>
          </div>
        ))}
      </div>

      <div className="bg-card border border-white/5 rounded-xl overflow-hidden flex flex-col">
        {/* Toolbar */}
        <div className="p-4 border-b border-white/5 flex flex-col sm:flex-row gap-4 justify-between items-center bg-white/[0.01]">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <input 
              type="text" 
              placeholder="Search orders..." 
              className="w-full bg-background border border-white/10 rounded-lg h-9 pl-9 pr-4 text-sm text-white focus:outline-none focus:border-cyan-500/50"
            />
          </div>
          
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Filter className="w-4 h-4 text-white/50" />
            <select 
              className="bg-background border border-white/10 rounded-lg h-9 px-3 text-sm text-white focus:outline-none focus:border-cyan-500/50"
              value={filterStatus || ""}
              onChange={(e) => setFilterStatus(e.target.value || undefined)}
            >
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="uppercase tracking-wider text-xs font-semibold text-white/40 bg-white/[0.02]">
              <tr>
                <th className="px-6 py-4 border-b border-white/5">Order ID</th>
                <th className="px-6 py-4 border-b border-white/5">Client</th>
                <th className="px-6 py-4 border-b border-white/5">Project Type</th>
                <th className="px-6 py-4 border-b border-white/5">Status</th>
                <th className="px-6 py-4 border-b border-white/5">Date</th>
                <th className="px-6 py-4 border-b border-white/5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {ordersLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-white/50">Loading orders...</td>
                </tr>
              ) : orders?.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-white/50">No orders found.</td>
                </tr>
              ) : (
                orders?.map(order => (
                  <tr key={order.id} className="hover:bg-white/[0.01] transition-colors">
                    <td className="px-6 py-4 font-mono text-cyan-400">{order.orderId}</td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-white">{order.customerName}</div>
                      <div className="text-white/40 text-xs">{order.email}</div>
                    </td>
                    <td className="px-6 py-4 text-white/80">{order.websiteType}</td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        "inline-flex items-center px-2 py-1 rounded-md text-xs font-medium border",
                        order.status === 'pending' && "bg-amber-400/10 text-amber-400 border-amber-400/20",
                        order.status === 'in_progress' && "bg-blue-400/10 text-blue-400 border-blue-400/20",
                        order.status === 'completed' && "bg-emerald-400/10 text-emerald-400 border-emerald-400/20",
                      )}>
                        {order.status.replace('_', ' ').toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-white/50">{format(new Date(order.createdAt), 'MMM d, yyyy')}</td>
                    <td className="px-6 py-4 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger className="p-2 hover:bg-white/10 rounded-md transition-colors outline-none">
                          <MoreHorizontal className="w-4 h-4 text-white/70" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-40 bg-[#18181c] border-white/10 text-white">
                          <DropdownMenuLabel className="text-white/50">Update Status</DropdownMenuLabel>
                          <DropdownMenuSeparator className="bg-white/10" />
                          <DropdownMenuItem 
                            onClick={() => handleStatusChange(order.id, 'pending')}
                            disabled={order.status === 'pending' || updateStatus.isPending}
                            className="focus:bg-white/10 cursor-pointer"
                          >
                            Pending
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            onClick={() => handleStatusChange(order.id, 'in_progress')}
                            disabled={order.status === 'in_progress' || updateStatus.isPending}
                            className="focus:bg-white/10 cursor-pointer"
                          >
                            In Progress
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            onClick={() => handleStatusChange(order.id, 'completed')}
                            disabled={order.status === 'completed' || updateStatus.isPending}
                            className="focus:bg-white/10 cursor-pointer"
                          >
                            Completed
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Sidebar>
  );
}
