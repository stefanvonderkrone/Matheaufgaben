import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { IndexPage } from './pages/index_page';
import { SheetFrame } from './sheet_frame';
import { sheets } from './sheets';

const router = createBrowserRouter([
  {
    path: '/',
    element: <IndexPage />,
  },
  ...sheets.map((sheet) => ({
    path: sheet.path,
    element: <SheetFrame key={sheet.path} sheet={sheet} />,
  })),
], {
  basename: '/',
});

export function App() {
  return <RouterProvider router={router} />;
}
