import React, { useEffect, useState } from 'react'
import Logo from './Logo'

type Tab = 'moduleA' | 'moduleB'

export default function Dashboard({ operator, onLogout }: { operator: string, onLogout: ()=>void }){
  const [tab, setTab] = useState<Tab>('moduleA')
  const [coords, setCoords] = useState<{lat:number,lon:number,acc?:number}|null>(null)
  const [geoStatus, setGeoStatus] = useState<'idle'|'requesting'|'allowed'|'denied'|'unsupported'>('idle')
  const [userMenuOpen, setUserMenuOpen] = useState(false)

  function requestGeo(){
    if(!navigator.geolocation){
      setGeoStatus('unsupported')
      return
    }
    setGeoStatus('requesting')
    navigator.geolocation.getCurrentPosition(pos=>{
      setCoords({lat: pos.coords.latitude, lon: pos.coords.longitude, acc: pos.coords.accuracy})
      setGeoStatus('allowed')
    },err=>{
      setCoords(null)
      setGeoStatus(err.code === 1 ? 'denied' : 'idle')
      console.warn('geo err', err)
    })
  }

  const [btDevices, setBtDevices] = useState<Array<{name:string,id:string,battery?:number}>>([])
  const [btStatus, setBtStatus] = useState<'idle'|'requesting'|'paired'|'denied'|'unsupported'|'error'>('idle')
  const supportsBluetooth = typeof navigator !== 'undefined' && !!(navigator as any).bluetooth
  const isMobile = typeof navigator !== 'undefined' && /Mobi|Android/i.test(navigator.userAgent)

  async function requestBluetooth(){
    const bluetooth = (navigator as any).bluetooth
    if(!bluetooth){
      setBtStatus('unsupported')
      return
    }

    setBtStatus('requesting')
    try {
      const device = await bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: ['battery_service']
      })

      let batteryLevel: number | undefined
      if(device.gatt){
        const server = await device.gatt.connect()
        if(server){
          const service = await server.getPrimaryService('battery_service')
          const characteristic = await service.getCharacteristic('battery_level')
          const value = await characteristic.readValue()
          batteryLevel = value.getUint8(0)
        }
      }

      setBtDevices(prev => {
        if(prev.some(item => item.id === device.id)) return prev
        return [...prev, {name: device.name || 'Unknown Device', id: device.id, battery: batteryLevel}]
      })
      setBtStatus('paired')
    } catch(err: any) {
      if(err?.name === 'NotAllowedError' || err?.name === 'SecurityError') {
        setBtStatus('denied')
      } else if(err?.name === 'NotFoundError' || err?.name === 'AbortError') {
        setBtStatus('idle')
      } else {
        setBtStatus('error')
        console.warn('bt err', err)
      }
    }
  }

  function changePassword(){
    const newPass = prompt('Enter new password:')
    if(!newPass) return
    const confirmPass = prompt('Confirm new password:')
    if(confirmPass !== newPass){
      alert('Passwords do not match. Try again.')
      return
    }
    alert('Password updated successfully.')
  }

  return (
    <div className="min-h-screen px-4 py-5 sm:px-6 sm:py-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center justify-between mb-4">
        <div className="flex items-center gap-4">
          <Logo size={72} />
          <div>
            <div className="font-semibold">DriveMate</div>
            <div className="text-xs text-gray-400">Hello <span className="font-mono">{operator}</span></div>
          </div>
        </div>

        <div className="relative">
          <button onClick={()=>setUserMenuOpen(open=>!open)} className="flex items-center gap-2 px-3 py-2 border border-gray-700 rounded bg-[#06151f] hover:bg-[#0b2433]">
            <span className="h-9 w-9 rounded-full bg-electric text-black flex items-center justify-center font-semibold">{operator.slice(0,1).toUpperCase()}</span>
            <span className="hidden sm:inline text-sm">{operator}</span>
          </button>
          {userMenuOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-[#021018] border border-gray-800 rounded shadow-lg z-10">
              <div className="p-3 border-b border-gray-800">
                <div className="text-xs text-gray-400">Signed in as</div>
                <div className="font-semibold">{operator}</div>
              </div>
              <button onClick={()=>{setUserMenuOpen(false); changePassword()}} className="w-full text-left px-3 py-2 hover:bg-[#081b29]">Change Password</button>
              <button onClick={()=>{setUserMenuOpen(false); onLogout()}} className="w-full text-left px-3 py-2 text-red-400 hover:bg-[#081b29]">Logout</button>
            </div>
          )}
        </div>
      </header>

      <nav className="mb-6">
        <div className="flex gap-3">
          <button onClick={()=>setTab('moduleA')} className={`px-3 py-2 rounded ${tab==='moduleA'?'bg-[#08121a]':'bg-transparent'}`}>Dashboard</button>
          <button onClick={()=>setTab('moduleB')} className={`px-3 py-2 rounded ${tab==='moduleB'?'bg-[#08121a]':'bg-transparent'}`}>Add Emergency Contacts</button>
        </div>
      </nav>

      <main>
        {tab === 'moduleA' && (
          <section className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <div className="glass p-4 rounded">
              <div className="flex justify-between items-center mb-3">
                <div className="font-semibold">GPS Location</div>
                <button onClick={requestGeo} className="text-xs px-2 py-1 bg-electric text-black rounded">Allow Location</button>
              </div>
              {coords ? (
                <div>
                  <div>Lat: {coords.lat.toFixed(6)}</div>
                  <div>Lon: {coords.lon.toFixed(6)}</div>
                  <div>Acc: {coords.acc?.toFixed(1)} m</div>
                  <div className="text-xs text-green-300 mt-2">Location access granted.</div>
                </div>
              ) : (
                <div className="text-sm text-amber-300">
                  {geoStatus === 'unsupported' && 'Geolocation is not available in your browser.'}
                  {geoStatus === 'denied' && 'Location permission denied. Please allow location access from your browser.'}
                  {geoStatus === 'requesting' && 'Requesting location access... Please allow the browser prompt.'}
                  {geoStatus === 'idle' && 'No coordinates. Press Allow Location to request access.'}
                </div>
              )}
            </div>

            <div className="glass p-4 rounded">
              <div className="flex justify-between items-center mb-3">
                <div className="font-semibold">Pair your DriveMate Module</div>
                <button onClick={requestBluetooth} className="text-xs px-2 py-1 bg-electric text-black rounded">Enable Bluetooth</button>
              </div>
              <div className="text-sm text-gray-300 mb-3">
                {supportsBluetooth
                  ? isMobile
                    ? 'Use a compatible mobile browser (Android Chrome/Edge) to pair Bluetooth devices.'
                    : 'Use a supported laptop browser (Chrome/Edge) to pair Bluetooth devices.'
                  : 'Bluetooth is not available in this browser. Emergency contact alerts still work on all devices.'}
              </div>
              {btDevices.length > 0 ? (
                <ul className="space-y-2 text-sm">
                  {btDevices.map(device => (
                    <li key={device.id} className="p-2 bg-[#071018] rounded">
                      <div>{device.name} — ID: {device.id}</div>
                      {device.battery !== undefined && <div className="text-xs text-gray-400">Battery: {device.battery}%</div>}
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="text-sm text-amber-300">
                  {btStatus === 'unsupported' && 'Bluetooth is not supported by this browser.'}
                  {btStatus === 'denied' && 'Bluetooth permission denied. Enable Bluetooth and try again.'}
                  {btStatus === 'requesting' && 'Requesting Bluetooth access... please allow the browser prompt.'}
                  {btStatus === 'paired' && 'Module paired. Nearby devices should now appear above.'}
                  {btStatus === 'error' && 'Bluetooth scan failed. Check that Bluetooth is on and retry.'}
                  {btStatus === 'idle' && 'No modules found yet. Press Enable Bluetooth to scan nearby devices.'}
                </div>
              )}
            </div>

            <div className="glass p-4 rounded">
              <div className="font-semibold">Regards</div>
              <div className="mt-2 text-sm mono">
                <div>Please drive safe and secure</div>
                <div>DriveMate is with you</div>
                <div>Enjoy your journey</div>
                <div>Drive better, arrive smarter</div>
              </div>
            </div>

            <div className="glass p-4 rounded">
              <div className="font-semibold">SSH Terminal</div>
              <Terminal coords={coords} />
            </div>
          </section>
        )}

        {tab === 'moduleB' && (
          <section className="glass p-4 rounded">
            <ContactsManager coords={coords} />
          </section>
        )}
      </main>
    </div>
  )
}

function Terminal({ coords }: { coords: {lat:number,lon:number,acc?:number}|null }){
  const [lines, setLines] = useState<string[]>(['DriveMate Shell — type "help"'])
  const [input, setInput] = useState('')

  function loadContacts(){
    try {
      return JSON.parse(localStorage.getItem('dm_contacts') || '[]') as Array<any>
    } catch {
      return []
    }
  }

  function run(cmd: string){
    const c = cmd.trim()
    if(!c) return
    if(c === 'help'){
      const contacts = loadContacts().filter(c=>c.notify)
      const contactCount = contacts.length
      const locationText = coords ? `Lat: ${coords.lat.toFixed(6)}, Lon: ${coords.lon.toFixed(6)}` : 'Location unavailable'
      const messageLines = [
        '> '+c,
        'HELP!! Sending alert to emergency contacts.',
        `Message: HELP!!`,
        `Location: ${locationText}`,
      ]
      if(contactCount === 0){
        messageLines.push('No emergency contacts configured.')
      } else {
        messageLines.push(`Notified ${contactCount} contact(s):`)
        contacts.forEach((contact, index) => {
          const destination = contact.email || contact.phone || contact.name || `Contact ${index+1}`
          messageLines.push(`- ${destination}`)
        })
      }
      setLines(l=>[...l, ...messageLines])
    } else if(c === 'temp') setLines(l=>[...l, '> '+c, 'SoC Temp: 48°C'])
    else if(c === 'sysinfo') setLines(l=>[...l, '> '+c, 'sys: DriveMate CM4 - Broadcom, 4GB LPDDR4'])
    else if(c === 'cpu') setLines(l=>[...l, '> '+c, 'cores: 4 - loads: 8%,6%,12%,10%'])
    else if(c === 'location-status'){
      const locationText = coords ? `GPS: LOCK, Lat: ${coords.lat.toFixed(6)}, Lon: ${coords.lon.toFixed(6)}` : 'GPS: n/a'
      setLines(l=>[...l, '> '+c, locationText])
    }
    else setLines(l=>[...l, '> '+c, 'command not found'])
  }

  return (
    <div>
      <div className="h-40 overflow-auto bg-[#051018] p-2 rounded mono text-sm text-gray-300">{lines.map((l,i)=>(<div key={i}>{l}</div>))}</div>
      <div className="flex gap-2 mt-2">
        <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key === 'Enter'){run(input); setInput('')}}} className="flex-1 p-2 bg-transparent border border-gray-700 rounded mono" />
        <button onClick={()=>{run(input); setInput('')}} className="px-3 py-2 bg-electric text-black rounded">Send</button>
      </div>
    </div>
  )
}

function ContactsManager({ coords }: { coords: {lat:number,lon:number,acc?:number}|null }){
  const [contacts, setContacts] = useState<any[]>(() => {
    try { return JSON.parse(localStorage.getItem('dm_contacts')||'[]') } catch { return [] }
  })
  const [form, setForm] = useState({name:'',role:'',phone:'',email:'',notify:true,priority:'Medium'})
  const [alertLog, setAlertLog] = useState<string[]>([])
  const [sendStatus, setSendStatus] = useState('')

  useEffect(()=>{ localStorage.setItem('dm_contacts', JSON.stringify(contacts)) },[contacts])

  function add(){ setContacts(c=>[...c, {...form, id:Date.now()}]); setForm({name:'',role:'',phone:'',email:'',notify:true,priority:'Medium'}) }
  function removeContact(id: number){ setContacts(c=>c.filter(contact=>contact.id !== id)) }

  async function simulateRpiSleepAlert(){
    if(!confirm('Allow DriveMate to send an alert message to emergency contacts?')){
      setSendStatus('Alert send canceled by user.')
      return
    }

    const activeContacts = contacts.filter(c=>c.notify)
    const locationText = coords ? `Lat: ${coords.lat.toFixed(6)}, Lon: ${coords.lon.toFixed(6)}` : 'Location unavailable'
    const lines = [
      'RPi signal received.',
      'Driver is sleeping.',
      `Location: ${locationText}`,
    ]

    if(activeContacts.length === 0){
      lines.push('No emergency contacts configured to receive the alert.')
      setAlertLog(lines)
      setSendStatus('No contacts available to send the alert.')
      return
    } else {
      lines.push(`Alert shared with ${activeContacts.length} emergency contact(s):`)
      activeContacts.forEach((contact:any, index:number)=>{
        const destination = contact.email || contact.phone || contact.name || `Contact ${index+1}`
        lines.push(`- ${destination}`)
      })
    }

    setAlertLog(lines)
    setSendStatus('Sending alert...')

    try {
      const response = await fetch('http://localhost:3001/api/send-alert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contacts: activeContacts,
          message: 'Driver is sleeping',
          location: locationText,
        }),
      })
      const result = await response.json()
      if(response.ok){
        setSendStatus(result.message || 'Alert sent successfully.')
      } else {
        setSendStatus(result.error || 'Failed to send alert.')
      }
    } catch (error: any) {
      setSendStatus(`Failed to send alert: ${error?.message || error}`)
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <div className="font-semibold">Add Emergency Contacts</div>
        <button onClick={simulateRpiSleepAlert} className="text-xs px-3 py-2 bg-electric text-black rounded">Simulate Sleep Alert</button>
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_auto]">
        <div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3">
            <input placeholder="Name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} className="p-2 bg-transparent border border-gray-700 rounded w-full" />
            <input placeholder="Role" value={form.role} onChange={e=>setForm({...form,role:e.target.value})} className="p-2 bg-transparent border border-gray-700 rounded w-full" />
            <input placeholder="Phone" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} className="p-2 bg-transparent border border-gray-700 rounded w-full" />
            <input placeholder="Email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} className="p-2 bg-transparent border border-gray-700 rounded w-full" />
          </div>
          <div className="flex gap-2 mb-3 items-center">
            <label className="flex items-center gap-2"><input type="checkbox" checked={form.notify} onChange={e=>setForm({...form,notify:e.target.checked})} /> Notify</label>
            <select value={form.priority} onChange={e=>setForm({...form,priority:e.target.value})} className="p-2 bg-transparent border border-gray-700 rounded">
              <option>High</option><option>Medium</option><option>Low</option>
            </select>
            <button onClick={add} className="ml-auto px-3 py-2 bg-electric text-black rounded">Add</button>
          </div>
        </div>

        <div className="space-y-2 text-sm">
          <div className="font-semibold mb-2">Saved Contacts</div>
          {contacts.length === 0 ? (
            <div className="p-3 bg-[#071018] rounded text-gray-400">No contacts added yet.</div>
          ) : (
            <ul className="space-y-2">
              {contacts.map(contact=> (
                <li key={contact.id} className="p-3 bg-[#071018] rounded flex flex-col gap-2">
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <div className="font-semibold">{contact.name || 'Unnamed'}</div>
                      <div className="text-xs text-gray-400">{contact.role || 'No role specified'}</div>
                    </div>
                    <button onClick={()=>removeContact(contact.id)} className="text-xs px-2 py-1 bg-red-500 text-white rounded">Delete</button>
                  </div>
                  <div className="text-xs text-gray-400">{contact.phone || 'No phone'} • {contact.email || 'No email'}</div>
                  <div className="text-xs">Notify: {contact.notify ? 'Yes' : 'No'} • Priority: {contact.priority}</div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="mt-4 bg-[#04121c] border border-gray-800 rounded p-4">
        <div className="font-semibold mb-2">RPi Sleep Alert Log</div>
        {alertLog.length === 0 ? (
          <div className="text-sm text-gray-400">No alert has been received yet. Press Simulate Sleep Alert to test sharing location and the sleep message.</div>
        ) : (
          <div className="text-sm space-y-1">
            {alertLog.map((line, index) => (
              <div key={index}>{line}</div>
            ))}
          </div>
        )}
        {sendStatus && <div className="mt-3 text-sm text-electric">{sendStatus}</div>}
      </div>
    </div>
  )
}

