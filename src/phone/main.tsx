import { createRoot } from 'react-dom/client';
import PhoneApp from './PhoneApp';
import type { Saved } from './useNim';
import './phone.css';

const start = (saved: Saved) => createRoot(document.getElementById('root')!).render(<PhoneApp saved={saved ?? {}} />);
const hot = (window as any).claude?.hot;
if (hot?.ready) hot.ready(start); else start(hot?.data ?? {});
