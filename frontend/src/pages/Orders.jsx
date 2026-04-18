import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ordersAPI } from '../utils/api';

const STAGES = ['Inquiry','Quotation','Sales Order','Delivery','Goods Issue','Invoice','Payment'];
const PRIORITIES = ['Low','Medium','High','Urgent'];

function fmt(n) { return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n); }
function fmtDate(d) { return d ? new Date(d).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' }) : '—'; }

export default function Orders() {
  const [orders, setOrders]   = useState([]);
  const [total, setTotal]     = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage]       = useState(1);
  const [search, setSearch]   = useState('');
  const [stageFilter, setStageFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const s = searchParams.get('stage');
    if (s) setStageFilter(s);
  }, []);

  const load = useCallback(() => {
    setLoading(true);
    ordersAPI.getAll({ page, limit: 12, search, stage: stageFilter, priority: priorityFilter })
      .then(r => { setOrders(r.data.orders); setTotal(r.data.total); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [page, search, stageFilter, priorityFilter]);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (!confirm('Delete this order?')) return;
    await ordersAPI.delete(id);
    load();
  };

  return (
    <>
      <div className="page-header">
        <div>
          <div className="page-title">All Orders</div>
          <div className="page-sub">{total} orders total</div>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/orders/new')}>+ New Order</button>
      </div>
      <div className="page-body">
        {/* Filters */}
        <div className="filters-bar">
          <div className="search-input">
            <span className="search-icon">⌕</span>
            <input className="form-input" placeholder="Search order, customer, company..."
              value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
          </div>
          <select className="form-input" style={{width:'160px'}} value={stageFilter} onChange={e => { setStageFilter(e.target.value); setPage(1); }}>
            <option value="">All Stages</option>
            {STAGES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select className="form-input" style={{width:'140px'}} value={priorityFilter} onChange={e => { setPriorityFilter(e.target.value); setPage(1); }}>
            <option value="">All Priority</option>
            {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
          {(stageFilter || priorityFilter || search) &&
            <button className="btn btn-ghost btn-sm" onClick={() => { setSearch(''); setStageFilter(''); setPriorityFilter(''); setPage(1); }}>Clear</button>}
        </div>

        <div className="card" style={{padding:0}}>
          {loading
            ? <div className="empty-state"><div className="empty-icon">⟳</div><div className="empty-text">Loading...</div></div>
            : orders.length === 0
              ? <div className="empty-state">
                  <div className="empty-icon">📋</div>
                  <div className="empty-text">No orders found</div>
                  <div className="empty-sub">Try adjusting your filters or create a new order</div>
                </div>
              : <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Order #</th>
                        <th>Customer</th>
                        <th>Company</th>
                        <th>Stage</th>
                        <th>Priority</th>
                        <th>Amount</th>
                        <th>Created</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map(o => (
                        <tr key={o._id} onClick={() => navigate(`/orders/${o._id}`)} style={{cursor:'pointer'}}>
                          <td><span className="mono" style={{color:'var(--accent)',fontSize:'12px'}}>{o.orderNumber}</span></td>
                          <td style={{fontWeight:'500'}}>{o.customer?.name}</td>
                          <td style={{color:'var(--text2)'}}>{o.customer?.company || '—'}</td>
                          <td><span className={`stage-pill stage-${o.stage.replace(' ','-')}`}>{o.stage}</span></td>
                          <td><span className={`stage-pill priority-${o.priority}`}>{o.priority}</span></td>
                          <td style={{fontFamily:'var(--mono)',fontSize:'12px'}}>{fmt(o.totalAmount)}</td>
                          <td style={{color:'var(--text3)',fontSize:'12px'}}>{fmtDate(o.createdAt)}</td>
                          <td>
                            <button className="btn btn-danger btn-sm" onClick={e => handleDelete(e, o._id)}>✕</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
          }
        </div>

        {/* Pagination */}
        {total > 12 && (
          <div style={{display:'flex',justifyContent:'center',gap:'8px',marginTop:'16px',alignItems:'center'}}>
            <button className="btn btn-ghost btn-sm" disabled={page===1} onClick={() => setPage(p=>p-1)}>← Prev</button>
            <span style={{fontSize:'13px',color:'var(--text3)'}}>Page {page} of {Math.ceil(total/12)}</span>
            <button className="btn btn-ghost btn-sm" disabled={page>=Math.ceil(total/12)} onClick={() => setPage(p=>p+1)}>Next →</button>
          </div>
        )}
      </div>
    </>
  );
}
