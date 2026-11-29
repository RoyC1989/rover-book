import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { fetchJson } from './api/http';
import { createRovers } from './rovers';
import './styles.css';

// The concrete data sources are wired up here, once (dependency inversion).
const rovers = createRovers(fetchJson);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App rovers={rovers} />
  </StrictMode>,
);
