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

export default function App() {
  // --- STATE ---
  const [users, setUsers] = useState(() => {
    const saved = localStorage.getItem('v2-user-list');
    return saved ? JSON.parse(saved) : [];
  });
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const { register, handleSubmit, reset, setValue, formState: { errors, isValid } } = useForm({
    resolver: zodResolver(userSchema),
    mode: "onChange"
  });

  // --- PERSISTENCE ---
  useEffect(() => {
    localStorage.setItem('v2-user-list', JSON.stringify(users));
  }, [users]);

  // --- CRUD OPERATIONS ---
  const onSubmit = (data) => {
    if (editingId) {
      setUsers(users.map(u => u.id === editingId ? { ...data, id: editingId } : u));
      setEditingId(null);
    } else {
      setUsers([...users, { ...data, id: Date.now() }]);
    }
    reset();
  };

  const startEdit = (user) => {
    setEditingId(user.id);
    setValue('name', user.name);
    setValue('email', user.email);
  };

  const handleDelete = (user) => {
    // REQUIREMENT: Delete Confirmation
    const confirmed = window.confirm(`Are you sure you want to delete ${user.name}?`);
    
    if (confirmed) {
      setUsers(users.filter(u => u.id !== user.id));
      
      // Safety: If deleting the user currently being edited, reset the form
      if (editingId === user.id) {
        setEditingId(null);
        reset();
      }
    }
  };

  // --- FILTER LOGIC ---
  const filteredUsers = users.filter(user => 
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="container">
      <header className="header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <UserCircle size={36} color="#2563eb" />
          <h1>Admin Dashboard</h1>
        </div>
        <div className="search-container">
          <Search size={18} style={{ position: 'absolute', left: '10px', color: '#64748b' }} />
          <input 
            type="text" 
            className="search-input"
            placeholder="Search users..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      {/* FORM SECTION */}
      <section className={`form-section ${editingId ? 'editing' : ''}`}>
        <h3>{editingId ? "Edit Existing User" : "Add New User"}</h3>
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
              {editingId ? "Save Changes" : "Create User"}
            </button>
            {(editingId || isValid) && (
              <button 
                type="button" 
                onClick={() => { setEditingId(null); reset(); }} 
                className="btn btn-outline"
              >
                <RotateCcw size={16} /> Reset
              </button>
            )}
          </div>
        </form>
      </section>

      {/* TABLE SECTION */}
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
                <tr key={user.id} className={editingId === user.id ? 'is-editing' : ''}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td style={{ textAlign: 'right' }}>
                    <button 
                      onClick={() => startEdit(user)} 
                      className="action-btn edit-icon"
                      title="Edit User"
                    >
                      <Pencil size={18}/>
                    </button>
                    <button 
                      onClick={() => handleDelete(user)} 
                      className="action-btn delete-icon"
                      title="Delete User"
                    >
                      <Trash2 size={18}/>
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr className="empty-row">
                <td colSpan="3">
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                    <UserCircle size={40} style={{ opacity: 0.2 }} />
                    <span>No users found. Start by adding one above!</span>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}