import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import './index.css'
import App from './App.jsx'

const app = (
  <StrictMode>
    <BrowserRouter>
      <HelmetProvider>
        <App />
      </HelmetProvider>
    </BrowserRouter>
  </StrictMode>
)

// Leave the complete document in place while its route module loads. The build
// browser starts with an empty shell. Real visits arrive with the article intact.
const root = document.getElementById('root')
if (root.querySelector('article[data-post-slug], main.film')) hydrateRoot(root, app)
else createRoot(root).render(app)
