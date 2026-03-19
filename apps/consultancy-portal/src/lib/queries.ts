import { gql } from '@apollo/client';

export const DASHBOARD_QUERY = gql`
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
      endDate
      client {
        id
        companyName
      }
    }
    offers {
      id
      title
      status
      totalAmount
      currency
      createdAt
      client {
        id
        companyName
      }
    }
    invoices: projects {
      id
    }
  }
`;

export const PROJECTS_QUERY = gql`
  query Projects($clientId: ID) {
    projects(clientId: $clientId) {
      id
      title
      status
      startDate
      endDate
      client {
        id
        companyName
      }
    }
  }
`;

export const CLIENTS_QUERY = gql`
  query Clients {
    clients {
      id
      companyName
      status
      onboardedAt
    }
  }
`;

export const OFFERS_QUERY = gql`
  query Offers($clientId: ID) {
    offers(clientId: $clientId) {
      id
      title
      status
      totalAmount
      currency
      validUntil
      createdAt
      client {
        id
        companyName
      }
    }
  }
`;
