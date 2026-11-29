import { BrowserRouter, Route, Routes } from 'react-router';
import type { Rover } from './rovers';
import { Layout } from './components/Layout';
import { NotFound } from './components/NotFound';
import { RoverPage } from './components/RoverPage';
import { RoverTiles } from './components/RoverTiles';

/** The routes, without a router, so tests can wrap them in a MemoryRouter. */
export function AppRoutes({ rovers }: { rovers: Rover[] }) {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<RoverTiles rovers={rovers} />} />
        <Route path=":roverId" element={<RoverPage rovers={rovers} />} />
        <Route path=":roverId/sol/:sol" element={<RoverPage rovers={rovers} />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export function App({ rovers }: { rovers: Rover[] }) {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <AppRoutes rovers={rovers} />
    </BrowserRouter>
  );
}
