import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import configureStore from 'redux-mock-store';
import Dashboard from '../../Dashboard.jsx';

const mockStore = configureStore([]);

test('renders Total Donors card', () => {
  const store = mockStore({ donors: { items: [], status: 'idle' } });
  render(
    <Provider store={store}>
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    </Provider>
  );
  expect(screen.getByText(/Total Donors/i)).toBeInTheDocument();
});