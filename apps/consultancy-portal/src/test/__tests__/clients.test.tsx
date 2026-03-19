import { describe, it, expect } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MockedProvider } from '@apollo/client/testing/react';
import ClientsPage, { CLIENTS_QUERY, CREATE_CLIENT_MUTATION } from '../../app/(pages)/clients/page';

const mockClients = [
  { id: '1', companyName: 'Acme Corp',   status: 'active',   onboardedAt: null },
  { id: '2', companyName: 'Globex Corp', status: 'inactive', onboardedAt: null },
];

function renderPage(mocks: any[]) {
  return render(
    <MockedProvider mocks={mocks} addTypename={false}>
      <ClientsPage />
    </MockedProvider>,
  );
}

describe('ClientsPage', () => {
  it('shows skeletons while loading', () => {
    renderPage([{ request: { query: CLIENTS_QUERY }, result: { data: { clients: [] } } }]);
    // Skeletons render before the query resolves — no table head visible yet
    expect(screen.queryByRole('columnheader', { name: /company/i })).not.toBeInTheDocument();
  });

  it('renders clients in a table once loaded', async () => {
    renderPage([{ request: { query: CLIENTS_QUERY }, result: { data: { clients: mockClients } } }]);

    expect(await screen.findByText('Acme Corp')).toBeInTheDocument();
    expect(screen.getByText('Globex Corp')).toBeInTheDocument();
    expect(screen.getByText('2 clients')).toBeInTheDocument();
  });

  it('shows empty state when there are no clients', async () => {
    renderPage([{ request: { query: CLIENTS_QUERY }, result: { data: { clients: [] } } }]);

    expect(await screen.findByText(/no clients yet/i)).toBeInTheDocument();
  });

  it('opens the New Client dialog when button is clicked', async () => {
    const user = userEvent.setup();
    renderPage([{ request: { query: CLIENTS_QUERY }, result: { data: { clients: [] } } }]);

    await screen.findByText(/no clients yet/i);
    await user.click(screen.getByRole('button', { name: /new client/i }));

    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(screen.getByLabelText(/company name/i)).toBeInTheDocument();
  });

  it('keeps Create button disabled when company name is empty', async () => {
    const user = userEvent.setup();
    renderPage([{ request: { query: CLIENTS_QUERY }, result: { data: { clients: [] } } }]);

    await screen.findByText(/no clients yet/i);
    await user.click(screen.getByRole('button', { name: /new client/i }));
    await screen.findByRole('dialog');

    expect(screen.getByRole('button', { name: /^create$/i })).toBeDisabled();
  });

  it('submits the mutation and closes the dialog', async () => {
    const user = userEvent.setup();
    const newClient = { id: '3', companyName: 'New Co', status: 'active', onboardedAt: null };

    const mocks = [
      { request: { query: CLIENTS_QUERY }, result: { data: { clients: [] } } },
      {
        request: {
          query:     CREATE_CLIENT_MUTATION,
          variables: { input: { companyName: 'New Co' } },
        },
        result: { data: { createClient: newClient } },
      },
    ];

    renderPage(mocks);
    await screen.findByText(/no clients yet/i);

    await user.click(screen.getByRole('button', { name: /new client/i }));
    await screen.findByRole('dialog');

    await user.type(screen.getByLabelText(/company name/i), 'New Co');
    await user.click(screen.getByRole('button', { name: /^create$/i }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });
});
