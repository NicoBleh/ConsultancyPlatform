import { ApolloClient, InMemoryCache, createHttpLink } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';

const httpLink = createHttpLink({
  uri: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/graphql',
});

const authLink = setContext(async (_, { headers }) => {
  // Clerk token is injected server-side via getToken(); on the client
  // the Clerk SDK handles the Authorization header via useAuth().
  return { headers };
});

export const apolloClient = new ApolloClient({
  link: authLink.concat(httpLink),
  cache: new InMemoryCache(),
});
