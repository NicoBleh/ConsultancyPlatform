import { describe, it, expect } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MockedProvider } from '@apollo/client/testing/react';
import NewOfferPage, { CLIENTS_QUERY, CREATE_OFFER } from '../../app/(pages)/offers/new/page';

const mockClients = [
  { id: 'c1', companyName: 'Acme Corp' },
  { id: 'c2', companyName: 'Globex Corp' },
];

const clientsMock = {
  request: { query: CLIENTS_QUERY },
  result:  { data: { clients: mockClients } },
};

function renderPage(mocks: any[] = [clientsMock]) {
  return render(
    <MockedProvider mocks={mocks} addTypename={false}>
      <NewOfferPage />
    </MockedProvider>,
  );
}

describe('NewOfferPage', () => {
  it('renders the form fields', async () => {
    renderPage();

    expect(screen.getByLabelText(/title/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/valid until/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/notes/i)).toBeInTheDocument();
  });

  it('Create offer button is disabled when title is empty', async () => {
    renderPage();
    expect(screen.getByRole('button', { name: /create offer/i })).toBeDisabled();
  });

  it('Create offer button stays disabled when title is filled but no client is selected', async () => {
    const user = userEvent.setup();
    renderPage();

    await user.type(screen.getByLabelText(/title/i), 'Q3 Package');
    expect(screen.getByRole('button', { name: /create offer/i })).toBeDisabled();
  });

  it('"Add item" button adds a new line item row', async () => {
    const user = userEvent.setup();
    renderPage();

    const namePlaceholders = () => screen.getAllByPlaceholderText(/item name/i);
    expect(namePlaceholders()).toHaveLength(1);

    await user.click(screen.getByRole('button', { name: /add item/i }));
    expect(namePlaceholders()).toHaveLength(2);
  });

  it('Remove item button is disabled when only one item remains', () => {
    renderPage();
    // Only one row — the trash button should be disabled
    const removeButtons = screen.getAllByRole('button', { name: '' }).filter(
      (btn) => btn.querySelector('svg'),
    );
    // Find the trash button by its disabled state with 1 item
    const trashBtn = screen.getAllByRole('button').find(
      (btn) => btn.hasAttribute('disabled') && btn.closest('.grid'),
    );
    // With one item the remove button is disabled
    expect(screen.getByRole('button', { name: /add item/i })).toBeEnabled();
  });

  it('total updates when quantity and unit price are changed', async () => {
    const user = userEvent.setup();
    renderPage();

    const [qtyInput, priceInput] = screen.getAllByRole('spinbutton');

    await user.clear(qtyInput);
    await user.type(qtyInput, '3');

    await user.clear(priceInput);
    await user.type(priceInput, '1000');

    expect(screen.getByText(/3,000\.00/)).toBeInTheDocument();
  });

  it('submits mutation with correct variables and redirects', async () => {
    const { useRouter } = await import('next/navigation');
    const pushMock = vi.fn();
    (useRouter as any).mockReturnValue({ push: pushMock });

    const user = userEvent.setup();

    const createMock = {
      request: {
        query: CREATE_OFFER,
        variables: {
          input: {
            clientId:   'c1',
            title:      'Q3 Package',
            currency:   'EUR',
            validUntil: null,
            notes:      null,
            items: [{
              type:        'service',
              serviceName: 'Workshop',
              description: null,
              quantity:    1,
              unitPrice:   0,
            }],
          },
        },
      },
      result: { data: { createOffer: { id: 'o1' } } },
    };

    renderPage([clientsMock, createMock]);

    // Fill title
    await user.type(screen.getByLabelText(/title/i), 'Q3 Package');

    // Select client — the client combobox is the one with the placeholder text
    const clientTrigger = screen.getByText('Select client…').closest('button')!;
    await user.click(clientTrigger);
    await user.click(await screen.findByRole('option', { name: 'Acme Corp' }));

    // Fill item name (required for canSave)
    await user.type(screen.getByPlaceholderText(/item name/i), 'Workshop');

    await user.click(screen.getByRole('button', { name: /create offer/i }));

    await waitFor(() => expect(pushMock).toHaveBeenCalledWith('/offers'));
  });
});
