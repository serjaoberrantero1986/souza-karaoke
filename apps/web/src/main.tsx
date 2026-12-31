import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import '@karaoke/ui/styles.css';
import './styles.css';
import { WebApp } from './WebApp';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode><HashRouter><WebApp /></HashRouter></React.StrictMode>,
);
