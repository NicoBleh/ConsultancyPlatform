'use client';

import { use, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation } from '@apollo/client/react';
import { gql } from '@apollo/client';
import { ArrowLeft, Download } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

const OFFER_QUERY = gql`
  query Offer($id: ID!) {
    offer(id: $id) {
      id
      title
      status
      totalAmount
      currency
      validUntil
      notes
      createdAt
      client { id companyName }
      items {
        type
        serviceName
        description
        quantity
        unitPrice
        subtotal
      }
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

export default function OfferPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router  = useRouter();

  const { data, loading, error } = useQuery<{ offer: any }>(OFFER_QUERY, { variables: { id } });

  const [downloading, setDownloading] = useState(false);

  async function handleDownload() {
    if (!offer) return;
    setDownloading(true);
    try {
      const { pdf }             = await import('@react-pdf/renderer');
      const { OfferDocument }   = await import('@/lib/offer-pdf');
      const blob = await pdf(<OfferDocument offer={offer} />).toBlob();
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement('a');
      a.href     = url;
      a.download = `offer-${offer.title.toLowerCase().replace(/\s+/g, '-')}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setDownloading(false);
    }
  }

  const [sendOffer, { loading: sending }] = useMutation<{ sendOffer: { status: string } }>(SEND_OFFER, {
    update(cache, { data }) {
      const updated = data?.sendOffer;
      if (!updated) return;
      cache.modify({
        id: cache.identify({ __typename: 'Offer', id }),
        fields: { status: () => updated.status },
      });
    },
  });

  const [convertOffer, { loading: converting }] = useMutation(CONVERT_OFFER, {
    onCompleted: () => router.push('/projects'),
  });

  const offer = data?.offer;

  return (
    <div className="max-w-3xl space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <Link href="/offers">
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            {loading ? (
              <Skeleton className="h-7 w-48" />
            ) : (
              <>
                <h1 className="text-2xl font-semibold text-zinc-900">{offer?.title}</h1>
                <p className="text-sm text-zinc-500 mt-0.5">{offer?.client?.companyName}</p>
              </>
            )}
          </div>
        </div>

        {offer && (
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleDownload} disabled={downloading}>
              <Download className="w-3.5 h-3.5 mr-1.5" />
              {downloading ? 'Generating…' : 'Download PDF'}
            </Button>
            <span className={`inline-flex items-center px-2.5 py-1 rounded text-xs font-medium ${statusColors[offer.status] ?? ''}`}>
              {offer.status}
            </span>
            {offer.status === 'draft' && (
              <Button size="sm" onClick={() => sendOffer({ variables: { id } })} disabled={sending}>
                {sending ? 'Sending…' : 'Send to client'}
              </Button>
            )}
            {offer.status === 'accepted' && (
              <Button size="sm" onClick={() => convertOffer({ variables: { id } })} disabled={converting}>
                {converting ? 'Converting…' : 'Convert to project'}
              </Button>
            )}
          </div>
        )}
      </div>

      {error && <p className="text-sm text-red-500">Failed to load offer: {error.message}</p>}

      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      ) : offer ? (
        <>
          {/* Meta */}
          <Card>
            <CardContent className="pt-6">
              <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <dt className="text-xs font-medium text-zinc-500 mb-1">Created</dt>
                  <dd className="text-sm text-zinc-900">{formatDate(offer.createdAt)}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-zinc-500 mb-1">Valid until</dt>
                  <dd className="text-sm text-zinc-900">{formatDate(offer.validUntil)}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-zinc-500 mb-1">Currency</dt>
                  <dd className="text-sm text-zinc-900">{offer.currency}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-zinc-500 mb-1">Total</dt>
                  <dd className="text-sm font-semibold text-zinc-900">{formatAmount(offer.totalAmount, offer.currency)}</dd>
                </div>
              </dl>
              {offer.notes && (
                <div className="mt-4 pt-4 border-t border-zinc-100">
                  <dt className="text-xs font-medium text-zinc-500 mb-1">Notes</dt>
                  <dd className="text-sm text-zinc-700 whitespace-pre-wrap">{offer.notes}</dd>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Line items */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Line items</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="text-right">Qty</TableHead>
                    <TableHead className="text-right">Unit price</TableHead>
                    <TableHead className="text-right">Subtotal</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {offer.items.map((item: any, i: number) => (
                    <TableRow key={i}>
                      <TableCell>
                        <p className="font-medium">{item.serviceName}</p>
                        {item.description && (
                          <p className="text-xs text-zinc-400 mt-0.5">{item.description}</p>
                        )}
                      </TableCell>
                      <TableCell className="text-zinc-500 capitalize">{item.type}</TableCell>
                      <TableCell className="text-right text-zinc-700">{item.quantity}</TableCell>
                      <TableCell className="text-right text-zinc-700">
                        {formatAmount(item.unitPrice, offer.currency)}
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        {formatAmount(item.subtotal, offer.currency)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <div className="flex justify-end px-4 py-3 border-t border-zinc-100">
                <div className="text-right">
                  <p className="text-xs text-zinc-500 mb-0.5">Total</p>
                  <p className="text-lg font-semibold text-zinc-900">
                    {formatAmount(offer.totalAmount, offer.currency)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      ) : null}
    </div>
  );
}
