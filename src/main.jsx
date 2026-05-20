import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { AuthProvider } from './authContext.jsx'
import ProjectRoutes from './Routes.jsx'
import { BrowserRouter } from 'react-router-dom'
import CodeHubChatbot from './components/ChatBot'

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <AuthProvider>
      <ProjectRoutes />
      <CodeHubChatbot />
    </AuthProvider>
  </BrowserRouter>
)