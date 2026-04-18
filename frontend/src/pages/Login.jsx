import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../utils/api';

export default function Login() {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'sales_rep' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handle = e => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async e => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const { data } = isRegister
        ? await authAPI.register(form)
        : await authAPI.login(form);
      login(data);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="logo-big">O2C TRACKER</div>
          <div className="logo-name">Order-to-Cash</div>
          <div className="logo-tagline">SAP SD — Complete Sales Cycle</div>
        </div>
        <form onSubmit={submit}>
          {isRegister && (
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input className="form-input" name="name" placeholder="John Doe" value={form.name} onChange={handle} required />
            </div>
          )}
          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-input" name="email" type="email" placeholder="you@company.com" value={form.email} onChange={handle} required />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-input" name="password" type="password" placeholder="••••••••" value={form.password} onChange={handle} required />
          </div>
          {isRegister && (
            <div className="form-group">
              <label className="form-label">Role</label>
              <select className="form-input" name="role" value={form.role} onChange={handle}>
                <option value="sales_rep">Sales Rep</option>
                <option value="finance">Finance</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          )}
          {error && <div style={{color:'var(--red)',fontSize:'12px',marginBottom:'14px',padding:'8px 12px',background:'rgba(239,68,68,0.08)',borderRadius:'var(--r)',border:'1px solid rgba(239,68,68,0.2)'}}>{error}</div>}
          <button className="btn btn-primary" style={{width:'100%',justifyContent:'center',padding:'10px'}} disabled={loading}>
            {loading ? 'Please wait...' : isRegister ? 'Create Account' : 'Sign In'}
          </button>
        </form>
        <div style={{textAlign:'center',marginTop:'18px',fontSize:'13px',color:'var(--text3)'}}>
          {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button onClick={() => { setIsRegister(!isRegister); setError(''); }}
            style={{background:'none',border:'none',color:'var(--accent)',cursor:'pointer',fontSize:'13px'}}>
            {isRegister ? 'Sign In' : 'Register'}
          </button>
        </div>
        <div style={{marginTop:'24px',padding:'14px',background:'var(--bg3)',borderRadius:'var(--r)',fontSize:'12px',color:'var(--text3)',lineHeight:'1.6'}}>
          <strong style={{color:'var(--text2)'}}>Demo credentials:</strong><br/>
          Email: admin@o2c.com &nbsp;|&nbsp; Password: admin123
        </div>
      </div>
    </div>
  );
}
