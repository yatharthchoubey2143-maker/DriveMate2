import React, { useState } from 'react'
import LoginScreen from './components/LoginScreen'
import Dashboard from './components/Dashboard'

export default function App(){
  const [operator, setOperator] = useState<string | null>(null)

  if(!operator) return <LoginScreen onUnlock={(id)=>setOperator(id)} />

  return <Dashboard operator={operator} onLogout={()=>setOperator(null)} />
}
