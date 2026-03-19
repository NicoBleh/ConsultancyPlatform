'use client';

import { useQuery } from '@apollo/client/react';
import { gql } from '@apollo/client';
import { Users, FolderKanban, FileText, Receipt } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

const DASHBOARD_QUERY = gql`
  query Dashboard {
    clients {
      id
      companyName
      status
    }
    projects {
      id
      title
      status
      startDate
      client { id companyName }
    }
    offers {
      id
      title
      status
      totalAmount
      currency
      createdAt
      client { id companyName }
    }
  }
`;

const statusColors: Record<string, string> = {
  active:   'bg-green-100 text-green-800',
  draft:    'bg-zinc-100 text-zinc-700',
  complete: 'bg-blue-100 text-blue-800',
  sent:     'bg-yellow-100 text-yellow-800',
  accepted: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
  inactive: 'bg-zinc-100 text-zinc-500',
};

function StatCard({
  title,
  value,
  icon: Icon,
  loading,
}: {
  title: string;
  value: number;
  icon: React.ElementType;
  loading: boolean;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-zinc-500">{title}</CardTitle>
        <Icon className="w-4 h-4 text-zinc-400" />
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="h-8 w-16" />
        ) : (
          <p className="text-3xl font-semibold text-zinc-900">{value}</p>
        )}
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const { data, loading, error } = useQuery<{
    clients: any[];
    projects: any[];
    offers: any[];
  }>(DASHBOARD_QUERY);

  const clients  = data?.clients  ?? [];
  const projects = data?.projects ?? [];
  const offers   = data?.offers   ?? [];

  const activeClients   = clients.filter((c: any) => c.status === 'active').length;
  const activeProjects  = projects.filter((p: any) => p.status === 'active').length;
  const openOffers      = offers.filter((o: any) => ['draft', 'sent'].includes(o.status)).length;
  const recentProjects  = [...projects].slice(0, 5);
  const recentOffers    = [...offers].slice(0, 5);

  if (error) {
    return (
      <div className="text-sm text-red-500">
        Failed to load dashboard: {error.message}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-900">Dashboard</h1>
        <p className="text-sm text-zinc-500 mt-1">Welcome back. Here's what's happening.</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard title="Active Clients"   value={activeClients}  icon={Users}          loading={loading} />
        <StatCard title="Active Projects"  value={activeProjects} icon={FolderKanban}   loading={loading} />
        <StatCard title="Open Offers"      value={openOffers}     icon={FileText}       loading={loading} />
        <StatCard title="Total Clients"    value={clients.length} icon={Receipt}        loading={loading} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Recent projects */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent Projects</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="p-6 space-y-3">
                {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-5 w-full" />)}
              </div>
            ) : recentProjects.length === 0 ? (
              <p className="p-6 text-sm text-zinc-400">No projects yet.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Project</TableHead>
                    <TableHead>Client</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentProjects.map((p: any) => (
                    <TableRow key={p.id}>
                      <TableCell className="font-medium">{p.title}</TableCell>
                      <TableCell className="text-zinc-500">{p.client?.companyName}</TableCell>
                      <TableCell>
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${statusColors[p.status] ?? ''}`}>
                          {p.status}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Recent offers */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent Offers</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="p-6 space-y-3">
                {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-5 w-full" />)}
              </div>
            ) : recentOffers.length === 0 ? (
              <p className="p-6 text-sm text-zinc-400">No offers yet.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Offer</TableHead>
                    <TableHead>Client</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentOffers.map((o: any) => (
                    <TableRow key={o.id}>
                      <TableCell className="font-medium max-w-[160px] truncate">{o.title}</TableCell>
                      <TableCell className="text-zinc-500">{o.client?.companyName}</TableCell>
                      <TableCell className="text-zinc-700">
                        {o.currency} {o.totalAmount.toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${statusColors[o.status] ?? ''}`}>
                          {o.status}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
