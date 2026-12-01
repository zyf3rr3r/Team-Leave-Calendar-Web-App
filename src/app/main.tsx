import { createRoot } from 'react-dom/client';
import { App } from './App';
import '../styles/app.css';

const container = document.getElementById('root');
if (!container) throw new Error('IDG Employee Portal requires a root element.');
createRoot(container).render(<App />);
