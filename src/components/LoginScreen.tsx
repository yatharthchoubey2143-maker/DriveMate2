import React, { useState } from 'react'
import Logo from './Logo'

export default function LoginScreen({ onUnlock }: { onUnlock: (operatorId: string) => void }){
  const [method, setMethod] = useState<'password'|'otp'>('password')
  const [name, setName] = useState('')
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [otpInput, setOtpInput] = useState('')
  const [sentOtp, setSentOtp] = useState('')
  const [message, setMessage] = useState('')
  const [sendingOtp, setSendingOtp] = useState(false)
  const [verifying, setVerifying] = useState(false)

  async function sendOtp(){
    if(!identifier.trim()){
      setMessage('Enter email or phone number first.')
      return
    }
    setSendingOtp(true)
    await new Promise(r=>setTimeout(r, 800))
    const otp = Math.floor(100000 + Math.random() * 900000).toString()
    setSentOtp(otp)
    setMessage(`OTP sent to ${identifier}. Use ${otp} to verify.`)
    setSendingOtp(false)
  }

  async function init(){
    if(!name.trim()){
      setMessage('Please enter your name.')
      return
    }
    if(!identifier.trim()){
      setMessage('Please enter email or phone number.')
      return
    }

    if(method === 'password'){
      if(!password.trim()){
        setMessage('Please enter your password.')
        return
      }
      setVerifying(true)
      await new Promise(r=>setTimeout(r, 900))
      setVerifying(false)
      setMessage('Password accepted. Logging in...')
      onUnlock(name.trim())
      return
    }

    if(method === 'otp'){
      if(!otpInput.trim()){
        setMessage('Enter the OTP you received.')
        return
      }
      if(otpInput !== sentOtp){
        setMessage('OTP mismatch. Please try again.')
        return
      }
      setVerifying(true)
      await new Promise(r=>setTimeout(r, 900))
      setVerifying(false)
      setMessage('OTP verified. Logging in...')
      onUnlock(name.trim())
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-2xl glass relative p-8 rounded-xl crt-scanlines">
        <div className="flex flex-col items-center gap-3 mb-6">
          <Logo size={112} />
          <div className="text-metal text-sm font-semibold">DRIVE SMARTER. ARRIVE BETTER.</div>
        </div>

        <div className="grid grid-cols-1 gap-6">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <button onClick={() => setMethod('password')} className={`px-4 py-2 rounded ${method === 'password' ? 'bg-electric text-black' : 'bg-[#08121a] text-gray-300'}`}>
                Password
              </button>
              <button onClick={() => setMethod('otp')} className={`px-4 py-2 rounded ${method === 'otp' ? 'bg-electric text-black' : 'bg-[#08121a] text-gray-300'}`}>
                OTP
              </button>
            </div>

            <label className="text-sm text-gray-300">Name</label>
            <input
              value={name}
              onChange={e=>setName(e.target.value)}
              placeholder="Enter your name"
              className="w-full mt-2 p-3 bg-transparent border border-gray-700 rounded-md"
            />

            <label className="text-sm text-gray-300 mt-4 block">Email or Phone</label>
            <input
              value={identifier}
              onChange={e=>setIdentifier(e.target.value)}
              placeholder="Enter email or phone number"
              className="w-full mt-2 p-3 bg-transparent border border-gray-700 rounded-md"
            />

            {method === 'password' ? (
              <div className="mt-6">
                <label className="text-sm text-gray-300">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={e=>setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full mt-2 p-3 bg-transparent border border-gray-700 rounded-md"
                />
              </div>
            ) : (
              <div className="mt-6 flex gap-3 items-end">
                <div className="flex-1">
                  <label className="text-sm text-gray-300">OTP Code</label>
                  <input
                    value={otpInput}
                    onChange={e=>setOtpInput(e.target.value)}
                    placeholder="Enter OTP"
                    className="w-full mt-2 p-3 bg-transparent border border-gray-700 rounded-md"
                  />
                </div>
                <button onClick={sendOtp} className="px-4 py-3 bg-electric text-black font-semibold rounded-md glow-accent">
                  {sendingOtp ? 'Sending...' : 'Send OTP'}
                </button>
              </div>
            )}

            <button onClick={init} className="mt-6 w-full py-3 bg-electric text-black font-semibold rounded-md glow-accent">
              {verifying ? 'Verifying...' : 'Login'}
            </button>

            {message && <div className="mt-4 text-sm text-amber-300">{message}</div>}
            <div className="mt-4 text-xs text-gray-400">Fill in email or phone, choose password or OTP, then log in. OTP will be sent to the provided contact.</div>
          </div>
        </div>
      </div>
    </div>
  )
}
