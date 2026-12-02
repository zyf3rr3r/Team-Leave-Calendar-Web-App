import '@fontsource/manrope/400.css';
import '@fontsource/manrope/500.css';
import '@fontsource/manrope/600.css';
import '@fontsource/manrope/700.css';
import '@fontsource/manrope/800.css';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import '../styles/app.css';

const container = document.getElementById('root');
if (!container) throw new Error('IDG Shared Calendar Portal requires a root element.');
createRoot(container).render(<App />);
