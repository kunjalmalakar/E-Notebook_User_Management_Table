import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Pencil, Trash2, UserPlus, UserCircle, Search, RotateCcw } from 'lucide-react';
import './App.css';

const userSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
});

// The URL where your Node.js server is running
const API_URL = 'http://localhost:5000/api/users';

export default function App() {
  const [users, setUsers] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const { register, handleSubmit, reset, setValue, formState: { errors, isValid } } = useForm({
    resolver: zodResolver(userSchema),
    mode: "onChange"
  });

  // --- 1. FETCH USERS (READ) ---
  const fetchUsers = async () => {
    try {
      const response = await fetch(API_URL);
      const data = await response.json();
      setUsers(data);
    } catch (err) {
      console.error("Error fetching users:", err);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // --- 2. CREATE / UPDATE ---
  const onSubmit = async (data) => {
    try {
      if (editingId) {
        // UPDATE (PUT)
        const res = await fetch(`${API_URL}/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });
        if (res.ok) fetchUsers(); // Refresh list from DB
      } else {
        // CREATE (POST)
        const res = await fetch(API_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });
        if (res.ok) fetchUsers(); // Refresh list from DB
      }
      setEditingId(null);
      reset();
    } catch (err) {
      alert("Error saving user. Check if email is unique.");
    }
  };

  // --- 3. DELETE ---
  const handleDelete = async (user) => {
    if (window.confirm(`Delete ${user.name}?`)) {
      try {
        await fetch(`${API_URL}/${user._id}`, { method: 'DELETE' });
        fetchUsers(); // Refresh list
        if (editingId === user._id) { setEditingId(null); reset(); }
      } catch (err) {
        console.error("Error deleting:", err);
      }
    }
  };

  const startEdit = (user) => {
    setEditingId(user._id); // MongoDB uses _id
    setValue('name', user.name);
    setValue('email', user.email);
  };

  const filteredUsers = users.filter(user => 
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="container">
      <header className="header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <UserCircle size={36} color="#2563eb" />
          <h1>MERN Dashboard</h1>
        </div>
        <div className="search-container">
          <Search size={18} style={{ position: 'absolute', left: '10px', color: '#64748b' }} />
          <input 
            type="text" 
            className="search-input"
            placeholder="Search database..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      <section className={`form-section ${editingId ? 'editing' : ''}`}>
        <h3>{editingId ? "Edit Database Entry" : "Add to Database"}</h3>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="input-grid">
            <div>
              <input {...register("name")} className="input-field" placeholder="Full Name" />
              {errors.name && <span className="error-text">{errors.name.message}</span>}
            </div>
            <div>
              <input {...register("email")} className="input-field" placeholder="Email" />
              {errors.email && <span className="error-text">{errors.email.message}</span>}
            </div>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button type="submit" disabled={!isValid} className="btn btn-primary">
              {editingId ? <Pencil size={18}/> : <UserPlus size={18}/>}
              {editingId ? "Update DB" : "Save to DB"}
            </button>
            <button type="button" onClick={() => { setEditingId(null); reset(); }} className="btn btn-outline">
              <RotateCcw size={16} /> Reset
            </button>
          </div>
        </form>
      </section>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>NAME</th>
              <th>EMAIL</th>
              <th style={{ textAlign: 'right' }}>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.length > 0 ? (
              filteredUsers.map(user => (
                <tr key={user._id} className={editingId === user._id ? 'is-editing' : ''}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td style={{ textAlign: 'right' }}>
                    <button onClick={() => startEdit(user)} className="action-btn edit-icon"><Pencil size={18}/></button>
                    <button onClick={() => handleDelete(user)} className="action-btn delete-icon"><Trash2 size={18}/></button>
                  </td>
                </tr>
              ))
            ) : (
              <tr className="empty-row">
                <td colSpan="3">No data in MongoDB.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}