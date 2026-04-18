import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ordersAPI } from '../utils/api';

const STAGES = ['Inquiry','Quotation','Sales Order','Delivery','Goods Issue','Invoice','Payment'];
function fmt(n) { return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n||0); }
function fmtDate(d) { return d ? new Date(d).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' }) : '—'; }

export default function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [advancing, setAdvancing] = useState(false);
  const [note, setNote]       = useState('');
  const [toast, setToast]     = useState('');

  const load = () => ordersAPI.getOne(id).then(r => setOrder(r.data)).catch(console.error).finally(() => setLoading(false));
  useEffect(() => { load(); }, [id]);

  const showToast = (msg, type='success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(''), 3000);
  };

  const advance = async () => {
    setAdvancing(true);
    try {
      await ordersAPI.advance(id, { note });
      setNote('');
      await load();
      showToast('Stage advanced successfully!');
    } catch (e) {
      showToast(e.response?.data?.message || 'Error advancing stage', 'error');
    } finally { setAdvancing(false); }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this order permanently?')) return;
    await ordersAPI.delete(id);
    navigate('/orders');
  };

  if (loading) return <div className="empty-state"><div className="empty-icon">⟳</div><div className="empty-text">Loading order...</div></div>;
  if (!order)  return <div className="empty-state"><div className="empty-text">Order not found</div></div>;

  const stageIdx   = STAGES.indexOf(order.stage);
  const isFinal    = stageIdx === STAGES.length - 1;
  const nextStage  = isFinal ? null : STAGES[stageIdx + 1];

  return (
    <>
      {toast && <div className={`toast ${toast.type}`}>{toast.msg}</div>}
      <div className="page-header">
        <div>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/orders')} style={{marginBottom:'8px'}}>← Back</button>
          <div className="page-title mono" style={{color:'var(--accent)'}}>{order.orderNumber}</div>
          <div className="page-sub">{order.customer?.name} · {order.customer?.company}</div>
        </div>
        <div style={{display:'flex',gap:'10px'}}>
          <span className={`stage-pill stage-${order.stage.replace(' ','-')}`} style={{fontSize:'12px',padding:'5px 14px'}}>{order.stage}</span>
          <span className={`stage-pill priority-${order.priority}`} style={{fontSize:'12px',padding:'5px 14px'}}>{order.priority}</span>
          <button className="btn btn-danger btn-sm" onClick={handleDelete}>Delete</button>
        </div>
      </div>
      <div className="page-body">

        {/* Pipeline progress */}
        <div className="pipeline" style={{marginBottom:'24px'}}>
          {STAGES.map((s, i) => (
            <div key={s} className={`pipeline-stage ${i < stageIdx ? 'done' : i === stageIdx ? 'current' : ''}`}>
              <div style={{fontSize:'9px',marginBottom:'3px'}}>{i+1}</div>
              {s}
            </div>
          ))}
        </div>

        <div style={{display:'grid',gridTemplateColumns:'1fr 340px',gap:'20px'}}>
          <div style={{display:'flex',flexDirection:'column',gap:'20px'}}>

            {/* Customer info */}
            <div className="card">
              <div className="detail-section-title">Customer Information</div>
              <div className="form-row">
                <div>
                  {[['Name',order.customer?.name],['Email',order.customer?.email],['Phone',order.customer?.phone||'—']].map(([k,v])=>(
                    <div key={k} className="detail-row"><span className="detail-key">{k}</span><span className="detail-val">{v}</span></div>
                  ))}
                </div>
                <div>
                  {[['Company',order.customer?.company||'—'],['Address',order.customer?.address||'—'],['Created By',order.createdBy?.name||'—']].map(([k,v])=>(
                    <div key={k} className="detail-row"><span className="detail-key">{k}</span><span className="detail-val">{v}</span></div>
                  ))}
                </div>
              </div>
            </div>

            {/* Items */}
            <div className="card" style={{padding:0}}>
              <div style={{padding:'14px 18px 12px',borderBottom:'1px solid var(--border)'}}>
                <div className="detail-section-title" style={{marginBottom:0}}>Order Items</div>
              </div>
              <table>
                <thead>
                  <tr>
                    <th>Material</th><th>Description</th>
                    <th className="text-right">Qty</th>
                    <th className="text-right">Unit Price</th>
                    <th className="text-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items?.map((item, i) => (
                    <tr key={i}>
                      <td className="mono" style={{fontSize:'12px',color:'var(--accent)'}}>{item.materialCode}</td>
                      <td>{item.description}</td>
                      <td className="text-right mono">{item.quantity}</td>
                      <td className="text-right mono">{fmt(item.unitPrice)}</td>
                      <td className="text-right mono" style={{fontWeight:'600'}}>{fmt(item.totalPrice)}</td>
                    </tr>
                  ))}
                  <tr>
                    <td colSpan="4" style={{textAlign:'right',fontWeight:'600',color:'var(--text2)',paddingTop:'14px'}}>Grand Total</td>
                    <td className="text-right mono" style={{fontWeight:'700',fontSize:'15px',color:'var(--green)',paddingTop:'14px'}}>{fmt(order.totalAmount)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Notes */}
            {order.notes && (
              <div className="card">
                <div className="detail-section-title">Notes</div>
                <p style={{fontSize:'13px',color:'var(--text2)',lineHeight:'1.6'}}>{order.notes}</p>
              </div>
            )}
          </div>

          <div style={{display:'flex',flexDirection:'column',gap:'20px'}}>
            {/* Advance stage */}
            {!isFinal && (
              <div className="card">
                <div className="detail-section-title">Advance Stage</div>
                <p style={{fontSize:'12px',color:'var(--text3)',marginBottom:'14px'}}>
                  Move this order from <strong style={{color:'var(--text2)'}}>{order.stage}</strong> → <strong style={{color:'var(--accent)'}}>{nextStage}</strong>
                </p>
                <div className="form-group">
                  <label className="form-label">Note (optional)</label>
                  <textarea className="form-input" rows="3" placeholder="Add a note for this stage transition..."
                    value={note} onChange={e => setNote(e.target.value)} style={{resize:'vertical'}} />
                </div>
                <button className="btn btn-success" style={{width:'100%',justifyContent:'center'}} onClick={advance} disabled={advancing}>
                  {advancing ? 'Advancing...' : `→ Advance to ${nextStage}`}
                </button>
              </div>
            )}
            {isFinal && (
              <div className="card" style={{textAlign:'center',padding:'24px'}}>
                <div style={{fontSize:'32px',marginBottom:'8px'}}>✓</div>
                <div style={{fontSize:'14px',fontWeight:'600',color:'var(--green)'}}>Order Complete</div>
                <div style={{fontSize:'12px',color:'var(--text3)',marginTop:'6px'}}>Payment received. O2C cycle closed.</div>
              </div>
            )}

            {/* Timeline */}
            <div className="card">
              <div className="detail-section-title">Stage History</div>
              <ul className="timeline">
                {order.stageHistory?.map((h, i) => (
                  <li key={i} className={i === order.stageHistory.length - 1 ? 'current' : 'done'}>
                    <div className="tl-stage">{h.stage}</div>
                    <div className="tl-date">{fmtDate(h.updatedAt)}</div>
                    {h.note && <div className="tl-note">{h.note}</div>}
                  </li>
                ))}
              </ul>
            </div>

            {/* Key dates */}
            <div className="card">
              <div className="detail-section-title">Key Dates</div>
              {[
                ['Order Created', order.createdAt],
                ['Quotation Date', order.quotationDate],
                ['Delivery Date', order.deliveryDate],
                ['Invoice Date', order.invoiceDate],
                ['Payment Date', order.paymentDate],
              ].map(([k, v]) => (
                <div key={k} className="detail-row">
                  <span className="detail-key">{k}</span>
                  <span className="detail-val" style={{fontSize:'11px'}}>{fmtDate(v)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
