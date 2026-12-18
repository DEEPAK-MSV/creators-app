import React from 'react';
import ReactDOM from 'react-dom/client';
import {
  createBrowserRouter,
  createHashRouter,
  RouterProvider,
} from 'react-router-dom';
import './styles/tokens.css';
import './styles/global.css';
import App from './app/App';

// GitHub Pages serves static files without history rewrites.
const createRouter =
  import.meta.env.BASE_URL === '/' ? createBrowserRouter : createHashRouter;
const router = createRouter([{ path: '*', element: <App /> }]);
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>,
);
