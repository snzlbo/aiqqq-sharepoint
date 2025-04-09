import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import HomePage from './pages/HomePage'
import ChatPage from './pages/ChatPage'
import './App.css'
// import ChatLogPage from './pages/ChatLogPage'
import ChatLogListPage from './pages/ChatLogListPage'
import ChatLogDetailPage from './pages/ChatLogDetailPage'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/chat/:id" element={<ChatPage />} />
        <Route path="/chatlogs/:id" element={<ChatLogListPage />} />
        <Route
          path="/chatlog/:conversationId"
          element={<ChatLogDetailPage />}
        />
      </Routes>
    </Router>
  )
}

export default App
