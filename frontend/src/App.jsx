import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function App(){
  const [lista, setLista] = useState([]);
  const [form, setForm] = useState({ nombre: '', fecha: '', motivo: ''});
  const [auth, setAuth] = useState({ username: '', password: '' });
  const [user, setUser] = useState(null);
  const apiBase = import.meta.env.VITE_API_BASE || 'http://localhost:4000';

  useEffect(()=> {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    if(token && userStr){
      setUser(JSON.parse(userStr));
      fetchList(token);
    }
  },[]);

  async function fetchList(token){
    try{
      const res = await axios.get(`${apiBase}/api/justificantes`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setLista(res.data);
    }catch(err){
      console.error(err);
    }
  }

  async function submit(e){
    e.preventDefault();
    const token = localStorage.getItem('token');
    if(!token){ alert('Inicia sesión primero'); return; }
    await axios.post(`${apiBase}/api/justificantes`, form, {
      headers: { Authorization: `Bearer ${token}` }
    });
    setForm({ nombre: '', fecha: '', motivo: ''});
    fetchList(token);
  }

  async function register(e){
    e.preventDefault();
    try{
      const res = await axios.post(`${apiBase}/api/auth/register`, { username: auth.username, password: auth.password });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      setUser(res.data.user);
      fetchList(res.data.token);
    }catch(err){
      alert(err.response?.data?.error || 'Error registro');
    }
  }

  async function login(e){
    e.preventDefault();
    try{
      const res = await axios.post(`${apiBase}/api/auth/login`, { username: auth.username, password: auth.password });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      setUser(res.data.user);
      fetchList(res.data.token);
    }catch(err){
      alert(err.response?.data?.error || 'Error login');
    }
  }

  function logout(){
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setLista([]);
  }

  return (
    <div style={{ maxWidth: 700, margin: '2rem auto', fontFamily: 'Arial, sans-serif'}}>
      <h1>JustificantesApp</h1>
      {!user ? (
        <div style={{ marginBottom: '1rem'}}>
          <h3>Registro</h3>
          <form onSubmit={register}>
            <input placeholder="Usuario" value={auth.username} onChange={e=>setAuth({...auth, username: e.target.value})} required />
            <input type="password" placeholder='Contraseña' value={auth.password} onChange={e=>setAuth({...auth, password: e.target.value})} required />
            <button type="submit">Registrar</button>
          </form>

          <h3>Login</h3>
          <form onSubmit={login}>
            <input placeholder="Usuario" value={auth.username} onChange={e=>setAuth({...auth, username: e.target.value})} required />
            <input type="password" placeholder='Contraseña' value={auth.password} onChange={e=>setAuth({...auth, password: e.target.value})} required />
            <button type="submit">Entrar</button>
          </form>
        </div>
      ) : (
        <div style={{ marginBottom: '1rem' }}>
          <p>Hola, <strong>{user.username}</strong> <button onClick={logout}>Cerrar sesión</button></p>
          <form onSubmit={submit} style={{ marginBottom: '1rem' }}>
            <input placeholder="Nombre del alumno" value={form.nombre} onChange={e=>setForm({...form, nombre: e.target.value})} required />
            <input type="date" value={form.fecha} onChange={e=>setForm({...form, fecha: e.target.value})} required />
            <input placeholder="Motivo" value={form.motivo} onChange={e=>setForm({...form, motivo: e.target.value})} required />
            <button type="submit">Enviar justificante</button>
          </form>
        </div>
      )}

      <h2>Lista de justificantes</h2>
      <ul>
        {lista.map(j => <li key={j.id}>{j.nombre} — {j.fecha} — {j.motivo} <small>({j.created_at})</small></li>)}
      </ul>
    </div>
  );
}
