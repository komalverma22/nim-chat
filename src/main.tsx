import { createRoot } from 'react-dom/client';
import App, { type Saved } from './App';
import './index.css';

const start = (saved: Saved) => createRoot(document.getElementById('root')!).render(<App saved={saved ?? {}} />);
const hot = (window as any).claude?.hot;
if (hot?.ready) hot.ready(start); else start(hot?.data ?? {});
