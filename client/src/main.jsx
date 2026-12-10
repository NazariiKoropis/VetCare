// External libraries
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

// Components
import App from '@/App.jsx'

// Local modules & styles
import './style.css'

createRoot(document.getElementById('root')).render(
	<StrictMode>
		<App />
	</StrictMode>
)
