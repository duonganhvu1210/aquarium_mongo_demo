import React, { useEffect, useState } from 'react'

const API = 'http://127.0.0.1:5000'

async function apiGet(p){ const r=await fetch(API+p); return r.json() }
async function apiPost(p,b){ const r=await fetch(API+p,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}); return r.json() }
async function apiPut(p,b){ const r=await fetch(API+p,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}); return r.json() }
async function apiDelete(p){ const r=await fetch(API+p,{method:'DELETE'}); return r.json() }

function RowActions({ onEdit, onDelete }) {
  return (
    <div style={{ display:'flex', gap:8 }}>
      <button onClick={onEdit}>Edit</button>
      <button onClick={onDelete} style={{ background:'#ef4444', color:'#fff' }}>Delete</button>
    </div>
  )
}

function FishTab(){
  const [list,setList]=useState([])
  const [form,setForm]=useState({name:'',species:'',price:''})
  const [editingId,setEditingId]=useState(null)

  const load=async()=> setList(await apiGet('/api/fish'))
  useEffect(()=>{ load() },[])

  const onSubmit=async(e)=>{
    e.preventDefault()
    const payload={...form, price: parseFloat(form.price || 0)}
    if(editingId){ await apiPut(`/api/fish/${editingId}`, payload); setEditingId(null) }
    else { await apiPost('/api/fish', payload) }
    setForm({name:'',species:'',price:''})
    load()
  }
  const onEdit=(it)=>{ setEditingId(it.id); setForm({name:it.name, species:it.species, price:it.price}) }
  const onDelete=async(id)=>{ await apiDelete(`/api/fish/${id}`); load() }

  return (
    <div>
      <form onSubmit={onSubmit}>
        <input placeholder="Name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required/>
        <input placeholder="Species" value={form.species} onChange={e=>setForm({...form,species:e.target.value})} required/>
        <input placeholder="Price" type="number" step="0.01" value={form.price} onChange={e=>setForm({...form,price:e.target.value})}/>
        <button className="primary" type="submit">{editingId?'Update':'Add'}</button>
      </form>
      <table>
        <thead><tr><th>ID</th><th>Name</th><th>Species</th><th className="right">Price</th><th>Action</th></tr></thead>
        <tbody>
          {list.map(it=>(
            <tr key={it.id}>
              <td>{it.id}</td>
              <td>{it.name}</td>
              <td>{it.species}</td>
              <td className="right">${Number(it.price||0).toFixed(2)}</td>
              <td><RowActions onEdit={()=>onEdit(it)} onDelete={()=>onDelete(it.id)}/></td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="muted">Gợi ý: Betta, Guppy, Goldfish,…</p>
    </div>
  )
}

function AccessoriesTab(){
  const [list,setList]=useState([])
  const [form,setForm]=useState({name:'',category:'filter',price:''})
  const [editingId,setEditingId]=useState(null)

  const load=async()=> setList(await apiGet('/api/accessories'))
  useEffect(()=>{ load() },[])

  const onSubmit=async(e)=>{
    e.preventDefault()
    const payload={...form, price: parseFloat(form.price || 0)}
    if(editingId){ await apiPut(`/api/accessories/${editingId}`, payload); setEditingId(null) }
    else { await apiPost('/api/accessories', payload) }
    setForm({name:'',category:'filter',price:''})
    load()
  }
  const onEdit=(it)=>{ setEditingId(it.id); setForm({name:it.name, category:it.category, price:it.price}) }
  const onDelete=async(id)=>{ await apiDelete(`/api/accessories/${id}`); load() }

  return (
    <div>
      <form onSubmit={onSubmit}>
        <input placeholder="Name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required/>
        <select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>
          <option value="filter">Filter</option>
          <option value="heater">Heater</option>
          <option value="light">Light</option>
          <option value="decor">Decor</option>
          <option value="food">Food</option>
        </select>
        <input placeholder="Price" type="number" step="0.01" value={form.price} onChange={e=>setForm({...form,price:e.target.value})}/>
        <button className="primary" type="submit">{editingId?'Update':'Add'}</button>
      </form>
      <table>
        <thead><tr><th>ID</th><th>Name</th><th>Category</th><th className="right">Price</th><th>Action</th></tr></thead>
        <tbody>
          {list.map(it=>(
            <tr key={it.id}>
              <td>{it.id}</td>
              <td>{it.name}</td>
              <td>{it.category}</td>
              <td className="right">${Number(it.price||0).toFixed(2)}</td>
              <td><RowActions onEdit={()=>onEdit(it)} onDelete={()=>onDelete(it.id)}/></td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="muted">Gợi ý: Sponge Filter, LED Light, Cave Decor,…</p>
    </div>
  )
}

export default function App(){
  const [tab,setTab]=useState('fish')
  return (
    <>
      <header><h1>Aquarium Shop (MongoDB)</h1></header>
      <div className="container">
        <div className="tabs">
          <div className={`tab ${tab==='fish'?'active':''}`} onClick={()=>setTab('fish')}>Fish</div>
          <div className={`tab ${tab==='acc'?'active':''}`} onClick={()=>setTab('acc')}>Accessories</div>
        </div>
        {tab==='fish' ? <FishTab/> : <AccessoriesTab/>}
      </div>
    </>
  )
}
