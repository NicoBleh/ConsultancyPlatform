'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation } from '@apollo/client/react';
import { gql } from '@apollo/client';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

const OFFERS_QUERY = gql`
  query Offers {
    offers {
      id
      title
      status
      totalAmount
      currency
      validUntil
      client { id companyName }
    }
  }
`;

const SEND_OFFER = gql`
  mutation SendOffer($id: ID!) {
    sendOffer(id: $id) { id status }
  }
`;

const CONVERT_OFFER = gql`
  mutation ConvertOffer($id: ID!) {
    convertOfferToProject(id: $id) { id }
  }
`;

const statusColors: Record<string, string> = {
  draft:    'bg-zinc-100 text-zinc-700',
  sent:     'bg-yellow-100 text-yellow-800',
  accepted: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
};

function formatDate(v: string | null | undefined) {
  if (!v) return '—';
  return new Date(v).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatAmount(amount: number, currency: string) {
  return `${currency} ${amount.toLocaleString('en', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export default function OffersPage() {
  const router = useRouter();
  const { data, loading, error } = useQuery<{ offers: any[] }>(OFFERS_QUERY);

  const [sendOffer]    = useMutation<{ sendOffer: { status: string } }>(SEND_OFFER);
  const [convertOffer] = useMutation(CONVERT_OFFER, {
    onCompleted: () => router.push('/projects'),
  });

  const offers = data?.offers ?? [];

  async function handleSend(id: string) {
    await sendOffer({
      variables: { id },
      update(cache, { data }) {
        const updated = data?.sendOffer;
        if (!updated) return;
        cache.modify({
          id: cache.identify({ __typename: 'Offer', id }),
          fields: { status: () => updated.status },
        });
      },
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900">Offers</h1>
          <p className="text-sm text-zinc-500 mt-1">
            {offers.length} offer{offers.length !== 1 ? 's' : ''}
          </p>
        </div>
        <Link href="/offers/new">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            New Offer
          </Button>
        </Link>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3">
              {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}
            </div>
          ) : error ? (
            <p className="p-6 text-sm text-red-500">Failed to load offers: {error.message}</p>
          ) : offers.length === 0 ? (
            <p className="p-6 text-sm text-zinc-400">No offers yet. Create your first offer to get started.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Valid until</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {offers.map((o: any) => (
                  <TableRow key={o.id}>
                    <TableCell className="font-medium">
                      <Link href={`/offers/${o.id}`} className="hover:underline">{o.title}</Link>
                    </TableCell>
                    <TableCell className="text-zinc-500">{o.client?.companyName}</TableCell>
                    <TableCell className="text-zinc-700">{formatAmount(o.totalAmount, o.currency)}</TableCell>
                    <TableCell className="text-zinc-500">{formatDate(o.validUntil)}</TableCell>
                    <TableCell>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${statusColors[o.status] ?? ''}`}>
                        {o.status}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      {o.status === 'draft' && (
                        <Button size="sm" variant="outline" onClick={() => handleSend(o.id)}>
                          Send
                        </Button>
                      )}
                      {o.status === 'accepted' && (
                        <Button size="sm" variant="outline" onClick={() => convertOffer({ variables: { id: o.id } })}>
                          Convert to project
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
