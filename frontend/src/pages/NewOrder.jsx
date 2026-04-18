import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ordersAPI } from '../utils/api';

const empty = { materialCode: '', description: '', quantity: 1, unitPrice: 0 };

export default function NewOrder() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const [form, setForm] = useState({
    customer: { name: '', email: '', phone: '', company: '', address: '' },
    items: [{ ...empty }],
    priority: 'Medium',
    notes: '',
    stage: 'Inquiry',
  });

  const setCustomer = (k, v) => setForm(f => ({ ...f, customer: { ...f.customer, [k]: v } }));
  const setItem = (i, k, v) => setForm(f => {
    const items = [...f.items];
    items[i] = { ...items[i], [k]: k === 'quantity' || k === 'unitPrice' ? Number(v) : v };
    return { ...f, items };
  });
  const addItem    = () => setForm(f => ({ ...f, items: [...f.items, { ...empty }] }));
  const removeItem = i  => setForm(f => ({ ...f, items: f.items.filter((_, idx) => idx !== i) }));

  const total = form.items.reduce((s, i) => s + (i.quantity * i.unitPrice), 0);
  const fmt   = n => new Intl.NumberFormat('en-IN', { style:'currency', currency:'INR', maximumFractionDigits:0 }).format(n);

  const submit = async e => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const { data } = await ordersAPI.create(form);
      navigate(`/orders/${data._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create order');
    } finally { setLoading(false); }
  };

  return (
    <>
      <div className="page-header">
        <div>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/orders')} style={{marginBottom:'8px'}}>← Back</button>
          <div className="page-title">New Order</div>
          <div className="page-sub">Create a new O2C sales order</div>
        </div>
      </div>
      <div className="page-body">
        <form onSubmit={submit}>
          {error && <div style={{color:'var(--red)',fontSize:'13px',marginBottom:'16px',padding:'10px 14px',background:'rgba(239,68,68,0.08)',borderRadius:'var(--r)',border:'1px solid rgba(239,68,68,0.2)'}}>{error}</div>}

          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'20px',marginBottom:'20px'}}>
            {/* Customer */}
            <div className="card">
              <div className="detail-section-title">Customer Information</div>
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input className="form-input" placeholder="Customer name" required
                  value={form.customer.name} onChange={e => setCustomer('name', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Email *</label>
                <input className="form-input" type="email" placeholder="customer@email.com" required
                  value={form.customer.email} onChange={e => setCustomer('email', e.target.value)} />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <input className="form-input" placeholder="+91 98765 43210"
                    value={form.customer.phone} onChange={e => setCustomer('phone', e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Company</label>
                  <input className="form-input" placeholder="Company name"
                    value={form.customer.company} onChange={e => setCustomer('company', e.target.value)} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Address</label>
                <input className="form-input" placeholder="Billing address"
                  value={form.customer.address} onChange={e => setCustomer('address', e.target.value)} />
              </div>
            </div>

            {/* Order settings */}
            <div className="card">
              <div className="detail-section-title">Order Settings</div>
              <div className="form-group">
                <label className="form-label">Priority</label>
                <select className="form-input" value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}>
                  {['Low','Medium','High','Urgent'].map(p => <option key={p}>{p}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Initial Stage</label>
                <select className="form-input" value={form.stage} onChange={e => setForm(f => ({ ...f, stage: e.target.value }))}>
                  {['Inquiry','Quotation','Sales Order'].map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Notes</label>
                <textarea className="form-input" rows="4" placeholder="Internal notes, special instructions..."
                  value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} style={{resize:'vertical'}} />
              </div>
              <div style={{background:'var(--bg3)',borderRadius:'var(--r)',padding:'12px 14px',marginTop:'8px'}}>
                <div style={{fontSize:'11px',color:'var(--text3)',marginBottom:'4px',textTransform:'uppercase',letterSpacing:'0.06em'}}>Order Total</div>
                <div style={{fontSize:'22px',fontWeight:'700',fontFamily:'var(--mono)',color:'var(--green)'}}>{fmt(total)}</div>
              </div>
            </div>
          </div>

          {/* Items */}
          <div className="card" style={{marginBottom:'20px',padding:0}}>
            <div style={{padding:'14px 18px',borderBottom:'1px solid var(--border)',display:'flex',alignItems:'center',justifyContent:'space-between'}}>
              <div className="detail-section-title" style={{marginBottom:0}}>Order Items</div>
              <button type="button" className="btn btn-ghost btn-sm" onClick={addItem}>+ Add Item</button>
            </div>
            <div style={{padding:'16px 18px'}}>
              {form.items.map((item, i) => (
                <div key={i} style={{display:'grid',gridTemplateColumns:'120px 1fr 80px 120px auto',gap:'10px',marginBottom:'10px',alignItems:'end'}}>
                  <div className="form-group" style={{marginBottom:0}}>
                    {i === 0 && <label className="form-label">Material Code</label>}
                    <input className="form-input" placeholder="MAT-001" required
                      value={item.materialCode} onChange={e => setItem(i,'materialCode',e.target.value)} />
                  </div>
                  <div className="form-group" style={{marginBottom:0}}>
                    {i === 0 && <label className="form-label">Description</label>}
                    <input className="form-input" placeholder="Item description" required
                      value={item.description} onChange={e => setItem(i,'description',e.target.value)} />
                  </div>
                  <div className="form-group" style={{marginBottom:0}}>
                    {i === 0 && <label className="form-label">Qty</label>}
                    <input className="form-input" type="number" min="1" required
                      value={item.quantity} onChange={e => setItem(i,'quantity',e.target.value)} />
                  </div>
                  <div className="form-group" style={{marginBottom:0}}>
                    {i === 0 && <label className="form-label">Unit Price (₹)</label>}
                    <input className="form-input" type="number" min="0" required
                      value={item.unitPrice} onChange={e => setItem(i,'unitPrice',e.target.value)} />
                  </div>
                  <div style={{marginTop: i === 0 ? '18px' : '0'}}>
                    {form.items.length > 1
                      ? <button type="button" className="btn btn-danger btn-sm" onClick={() => removeItem(i)}>✕</button>
                      : <div style={{width:'44px'}}></div>
                    }
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{display:'flex',gap:'12px',justifyContent:'flex-end'}}>
            <button type="button" className="btn btn-ghost" onClick={() => navigate('/orders')}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading} style={{minWidth:'140px',justifyContent:'center'}}>
              {loading ? 'Creating...' : 'Create Order'}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
