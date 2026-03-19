import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
} from '@react-pdf/renderer';

const styles = StyleSheet.create({
  page: {
    fontFamily: 'Helvetica',
    fontSize: 10,
    color: '#18181b',
    paddingHorizontal: 48,
    paddingVertical: 48,
  },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 36,
  },
  logo: { fontSize: 16, fontFamily: 'Helvetica-Bold' },
  headerRight: { alignItems: 'flex-end' },
  offerLabel: { fontSize: 20, fontFamily: 'Helvetica-Bold', color: '#18181b' },
  offerMeta: { fontSize: 9, color: '#71717a', marginTop: 4 },

  // Parties
  parties: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 32 },
  party: { width: '45%' },
  partyLabel: { fontSize: 8, color: '#71717a', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 },
  partyName: { fontSize: 11, fontFamily: 'Helvetica-Bold' },

  // Meta row
  metaRow: {
    flexDirection: 'row',
    gap: 24,
    backgroundColor: '#f4f4f5',
    borderRadius: 4,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 24,
  },
  metaItem: { flex: 1 },
  metaLabel: { fontSize: 8, color: '#71717a', marginBottom: 2 },
  metaValue: { fontSize: 10 },

  // Table
  tableHeader: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#e4e4e7',
    paddingBottom: 6,
    marginBottom: 4,
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: '#f4f4f5',
  },
  colName:     { flex: 3 },
  colType:     { flex: 1.2 },
  colQty:      { flex: 0.8, textAlign: 'right' },
  colPrice:    { flex: 1.3, textAlign: 'right' },
  colSubtotal: { flex: 1.3, textAlign: 'right' },
  th: { fontSize: 8, color: '#71717a', fontFamily: 'Helvetica-Bold' },
  td: { fontSize: 10 },
  tdMuted: { fontSize: 8, color: '#71717a', marginTop: 2 },

  // Total
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#e4e4e7',
  },
  totalLabel: { fontSize: 10, color: '#71717a', marginRight: 24 },
  totalValue: { fontSize: 13, fontFamily: 'Helvetica-Bold' },

  // Notes
  notesSection: { marginTop: 32 },
  notesLabel: { fontSize: 8, color: '#71717a', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 },
  notesText: { fontSize: 10, color: '#3f3f46', lineHeight: 1.5 },
});

function fmt(amount: number, currency: string) {
  return `${currency} ${amount.toLocaleString('en', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function fmtDate(v: string | null | undefined) {
  if (!v) return '—';
  return new Date(v).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function OfferDocument({ offer }: { offer: any }) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.logo}>Consultancy</Text>
          <View style={styles.headerRight}>
            <Text style={styles.offerLabel}>OFFER</Text>
            <Text style={styles.offerMeta}>Created {fmtDate(offer.createdAt)}</Text>
          </View>
        </View>

        {/* Parties */}
        <View style={styles.parties}>
          <View style={styles.party}>
            <Text style={styles.partyLabel}>Prepared for</Text>
            <Text style={styles.partyName}>{offer.client?.companyName}</Text>
          </View>
        </View>

        {/* Meta */}
        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Title</Text>
            <Text style={styles.metaValue}>{offer.title}</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Valid until</Text>
            <Text style={styles.metaValue}>{fmtDate(offer.validUntil)}</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Currency</Text>
            <Text style={styles.metaValue}>{offer.currency}</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Status</Text>
            <Text style={styles.metaValue}>{offer.status}</Text>
          </View>
        </View>

        {/* Line items */}
        <View style={styles.tableHeader}>
          <Text style={[styles.th, styles.colName]}>Item</Text>
          <Text style={[styles.th, styles.colType]}>Type</Text>
          <Text style={[styles.th, styles.colQty]}>Qty</Text>
          <Text style={[styles.th, styles.colPrice]}>Unit price</Text>
          <Text style={[styles.th, styles.colSubtotal]}>Subtotal</Text>
        </View>

        {offer.items.map((item: any, i: number) => (
          <View key={i} style={styles.tableRow}>
            <View style={styles.colName}>
              <Text style={styles.td}>{item.serviceName}</Text>
              {item.description ? <Text style={styles.tdMuted}>{item.description}</Text> : null}
            </View>
            <Text style={[styles.td, styles.colType, { textTransform: 'capitalize' }]}>{item.type}</Text>
            <Text style={[styles.td, styles.colQty]}>{item.quantity}</Text>
            <Text style={[styles.td, styles.colPrice]}>{fmt(item.unitPrice, offer.currency)}</Text>
            <Text style={[styles.td, styles.colSubtotal]}>{fmt(item.subtotal, offer.currency)}</Text>
          </View>
        ))}

        {/* Total */}
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>{fmt(offer.totalAmount, offer.currency)}</Text>
        </View>

        {/* Notes */}
        {offer.notes ? (
          <View style={styles.notesSection}>
            <Text style={styles.notesLabel}>Notes</Text>
            <Text style={styles.notesText}>{offer.notes}</Text>
          </View>
        ) : null}

      </Page>
    </Document>
  );
}
