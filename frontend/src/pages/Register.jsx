import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { auth } from '../api';

function Register({ onLogin }) {
  const [form, setForm] = useState({ email: '', password: '', firstName: '', lastName: '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const validate = () => {
    const e = {};
    if (!form.email) e.email = 'Email jest wymagany';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Nieprawidłowy email';
    if (!form.password) e.password = 'Hasło jest wymagane';
    else if (form.password.length < 6) e.password = 'Hasło min. 6 znaków';
    if (!form.firstName) e.firstName = 'Imię jest wymagane';
    if (!form.lastName) e.lastName = 'Nazwisko jest wymagane';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    
    try {
      const res = await auth.register(form);
      onLogin({ email: res.data.email, firstName: res.data.firstName }, res.data.token);
      navigate('/');
    } catch (err) {
      const data = err.response?.data;
      if (typeof data === 'object') {
        setErrors(data);
      } else {
        setError(data || 'Błąd rejestracji');
      }
    }
  };

  return (
    <div className="auth-container">
      <div className="card">
        <h2>Rejestracja</h2>
        
        {error && <div className="error-box">{error}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Imię</label>
            <input
              type="text"
              value={form.firstName}
              onChange={e => setForm({...form, firstName: e.target.value})}
              placeholder="Jan"
            />
            {errors.firstName && <div className="error">{errors.firstName}</div>}
          </div>
          
          <div className="form-group">
            <label>Nazwisko</label>
            <input
              type="text"
              value={form.lastName}
              onChange={e => setForm({...form, lastName: e.target.value})}
              placeholder="Kowalski"
            />
            {errors.lastName && <div className="error">{errors.lastName}</div>}
          </div>
          
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={form.email}
              onChange={e => setForm({...form, email: e.target.value})}
              placeholder="jan@example.com"
            />
            {errors.email && <div className="error">{errors.email}</div>}
          </div>
          
          <div className="form-group">
            <label>Hasło</label>
            <input
              type="password"
              value={form.password}
              onChange={e => setForm({...form, password: e.target.value})}
              placeholder="min. 6 znaków"
            />
            {errors.password && <div className="error">{errors.password}</div>}
          </div>
          
          <button type="submit" className="btn btn-primary" style={{width: '100%'}}>
            Zarejestruj się
          </button>
        </form>
        
        <p className="text-center mt-16">
          Masz konto? <Link to="/login" className="link">Zaloguj się</Link>
        </p>
      </div>
    </div>
  );
}

export default Register;
