'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation } from '@apollo/client/react';
import { gql } from '@apollo/client';
import { Plus, Trash2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export const CLIENTS_QUERY = gql`
  query ClientsForNewOffer {
    clients { id companyName }
  }
`;

export const CREATE_OFFER = gql`
  mutation CreateOffer($input: CreateOfferInput!) {
    createOffer(input: $input) { id }
  }
`;

type LineItem = {
  type: string;
  serviceName: string;
  description: string;
  quantity: number;
  unitPrice: number;
};

const SERVICE_TYPES = ['service', 'report', 'recommendation', 'document'] as const;
const CURRENCIES    = ['EUR', 'GBP', 'USD', 'CHF'] as const;

function emptyItem(): LineItem {
  return { type: 'service', serviceName: '', description: '', quantity: 1, unitPrice: 0 };
}

export default function NewOfferPage() {
  const router = useRouter();

  const { data: clientsData, loading: loadingClients } = useQuery<{
    clients: { id: string; companyName: string }[];
  }>(CLIENTS_QUERY);

  const [createOffer, { loading: submitting }] = useMutation(CREATE_OFFER);

  const [clientId,   setClientId]   = useState('');
  const [title,      setTitle]      = useState('');
  const [currency,   setCurrency]   = useState('EUR');
  const [validUntil, setValidUntil] = useState('');
  const [notes,      setNotes]      = useState('');
  const [items,      setItems]      = useState<LineItem[]>([emptyItem()]);

  function updateItem(index: number, patch: Partial<LineItem>) {
    setItems((prev) => prev.map((item, i) => i === index ? { ...item, ...patch } : item));
  }

  function addItem()             { setItems((prev) => [...prev, emptyItem()]); }
  function removeItem(i: number) { setItems((prev) => prev.filter((_, idx) => idx !== i)); }

  const total    = items.reduce((sum, it) => sum + it.quantity * it.unitPrice, 0);
  const canSave  = clientId && title.trim() && items.every((it) => it.serviceName.trim() && it.quantity > 0);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSave) return;
    await createOffer({
      variables: {
        input: {
          clientId,
          title:      title.trim(),
          currency,
          validUntil: validUntil ? new Date(validUntil).toISOString() : null,
          notes:      notes.trim() || null,
          items: items.map(({ type, serviceName, description, quantity, unitPrice }) => ({
            type,
            serviceName:  serviceName.trim(),
            description:  description.trim() || null,
            quantity,
            unitPrice,
          })),
        },
      },
    });
    router.push('/offers');
  }

  return (
    <div className="max-w-3xl space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/offers">
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900">New Offer</h1>
          <p className="text-sm text-zinc-500 mt-0.5">Create a new offer for a client</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Details card */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Client</Label>
                <Select value={clientId} onValueChange={(v) => setClientId(v ?? '')} disabled={loadingClients}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select client…" />
                  </SelectTrigger>
                  <SelectContent>
                    {(clientsData?.clients ?? []).map((c) => (
                      <SelectItem key={c.id} value={c.id}>{c.companyName}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  placeholder="Q3 Consulting Package"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Currency</Label>
                <Select value={currency} onValueChange={(v) => setCurrency(v ?? 'EUR')}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CURRENCIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="validUntil">Valid until</Label>
                <Input
                  id="validUntil"
                  type="date"
                  value={validUntil}
                  onChange={(e) => setValidUntil(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                placeholder="Optional notes for the client…"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Line items card */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Line items</CardTitle>
            <Button type="button" variant="outline" size="sm" onClick={addItem}>
              <Plus className="w-3.5 h-3.5 mr-1" /> Add item
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {/* Column headers */}
            <div className="grid grid-cols-[1fr_130px_80px_100px_32px] gap-2 px-0.5">
              <span className="text-xs font-medium text-zinc-500">Name</span>
              <span className="text-xs font-medium text-zinc-500">Type</span>
              <span className="text-xs font-medium text-zinc-500">Qty</span>
              <span className="text-xs font-medium text-zinc-500">Unit price</span>
              <span />
            </div>

            {items.map((item, i) => (
              <div key={i} className="grid grid-cols-[1fr_130px_80px_100px_32px] gap-2 items-center">
                <Input
                  placeholder="Item name"
                  value={item.serviceName}
                  onChange={(e) => updateItem(i, { serviceName: e.target.value })}
                />
                <Select value={item.type} onValueChange={(v) => updateItem(i, { type: v ?? 'service' })}>
                  <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {SERVICE_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Input
                  type="number"
                  min={0.01}
                  step={0.01}
                  value={item.quantity}
                  onChange={(e) => updateItem(i, { quantity: parseFloat(e.target.value) || 0 })}
                />
                <Input
                  type="number"
                  min={0}
                  step={0.01}
                  value={item.unitPrice}
                  onChange={(e) => updateItem(i, { unitPrice: parseFloat(e.target.value) || 0 })}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Remove item"
                  className="h-9 w-8 text-zinc-400 hover:text-red-500"
                  onClick={() => removeItem(i)}
                  disabled={items.length === 1}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            ))}

            <div className="flex justify-end pt-2 border-t border-zinc-100">
              <div className="text-right">
                <p className="text-xs text-zinc-500 mb-0.5">Total</p>
                <p className="text-lg font-semibold text-zinc-900">
                  {currency} {total.toLocaleString('en', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex justify-end gap-3">
          <Link href="/offers">
            <Button type="button" variant="outline">Cancel</Button>
          </Link>
          <Button type="submit" disabled={submitting || !canSave}>
            {submitting ? 'Creating…' : 'Create offer'}
          </Button>
        </div>
      </form>
    </div>
  );
}
