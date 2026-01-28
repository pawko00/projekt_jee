import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { auth } from '../api';

function Login({ onLogin }) {
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const validate = () => {
    const e = {};
    if (!form.email) e.email = 'Email jest wymagany';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Nieprawidłowy email';
    if (!form.password) e.password = 'Hasło jest wymagane';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    
    try {
      const res = await auth.login(form);
      onLogin({ email: res.data.email, firstName: res.data.firstName }, res.data.token);
      navigate('/');
    } catch (err) {
      setError(err.response?.data || 'Błąd logowania');
    }
  };

  return (
    <div className="auth-container">
      <div className="card">
        <h2>Logowanie</h2>
        
        {error && <div className="error-box">{typeof error === 'string' ? error : 'Błąd logowania'}</div>}
        
        <form onSubmit={handleSubmit}>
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
              placeholder="••••••"
            />
            {errors.password && <div className="error">{errors.password}</div>}
          </div>
          
          <button type="submit" className="btn btn-primary" style={{width: '100%'}}>
            Zaloguj się
          </button>
        </form>
        
        <p className="text-center mt-16">
          Nie masz konta? <Link to="/register" className="link">Zarejestruj się</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
