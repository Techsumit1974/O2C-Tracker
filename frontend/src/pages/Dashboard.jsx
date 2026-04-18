import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { dashboardAPI } from '../utils/api';

const STAGES = ['Inquiry','Quotation','Sales Order','Delivery','Goods Issue','Invoice','Payment'];
const STAGE_COLORS = {
  'Inquiry':'#94a3b8','Quotation':'#c084fc','Sales Order':'#60a5fa',
  'Delivery':'#2dd4bf','Goods Issue':'#facc15','Invoice':'#fb923c','Payment':'#4ade80'
};

function fmt(n) { return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n); }

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    dashboardAPI.get().then(r => setData(r.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="empty-state"><div className="empty-icon">⟳</div><div className="empty-text">Loading dashboard...</div></div>;

  const stageMap = {};
  data?.byStage?.forEach(s => { stageMap[s._id] = s; });

  return (
    <>
      <div className="page-header">
        <div>
          <div className="page-title">Dashboard</div>
          <div className="page-sub">O2C pipeline overview — real-time</div>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/orders/new')}>+ New Order</button>
      </div>
      <div className="page-body">

        {/* KPI Cards */}
        <div className="stats-grid">
          <div className="stat-card blue">
            <div className="stat-label">Total Orders</div>
            <div className="stat-value">{data?.total || 0}</div>
            <div className="stat-sub">All time</div>
          </div>
          <div className="stat-card green">
            <div className="stat-label">Revenue Collected</div>
            <div className="stat-value" style={{fontSize:'18px',paddingTop:'4px'}}>{fmt(data?.totalRevenue || 0)}</div>
            <div className="stat-sub">Paid orders</div>
          </div>
          <div className="stat-card amber">
            <div className="stat-label">Avg DSO</div>
            <div className="stat-value">{data?.dso || 0}<span style={{fontSize:'14px',color:'var(--text3)'}}> days</span></div>
            <div className="stat-sub">Days Sales Outstanding</div>
          </div>
          <div className="stat-card purple">
            <div className="stat-label">Completed</div>
            <div className="stat-value">{stageMap['Payment']?.count || 0}</div>
            <div className="stat-sub">Fully paid orders</div>
          </div>
        </div>

        {/* Stage Pipeline */}
        <div className="card" style={{marginBottom:'20px'}}>
          <div className="section-header">
            <div className="section-title">O2C Pipeline</div>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(7,1fr)',gap:'8px'}}>
            {STAGES.map(s => {
              const info = stageMap[s] || { count: 0 };
              return (
                <div key={s} onClick={() => navigate(`/orders?stage=${s}`)}
                  style={{background:'var(--bg3)',border:`1px solid var(--border)`,borderTop:`3px solid ${STAGE_COLORS[s]}`,borderRadius:'var(--r)',padding:'12px 10px',cursor:'pointer',transition:'border-color 0.15s'}}
                  onMouseEnter={e => e.currentTarget.style.borderColor=STAGE_COLORS[s]}
                  onMouseLeave={e => e.currentTarget.style.borderColor='var(--border)'}>
                  <div style={{fontSize:'11px',color:'var(--text3)',marginBottom:'8px',lineHeight:'1.3'}}>{s}</div>
                  <div style={{fontSize:'22px',fontWeight:'600',fontFamily:'var(--mono)',color:STAGE_COLORS[s]}}>{info.count}</div>
                  {info.revenue > 0 && <div style={{fontSize:'10px',color:'var(--text3)',marginTop:'4px'}}>{fmt(info.revenue)}</div>}
                </div>
              );
            })}
          </div>
        </div>

        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'20px'}}>
          {/* Recent Orders */}
          <div className="card">
            <div className="section-header">
              <div className="section-title">Recent Orders</div>
              <button className="btn btn-ghost btn-sm" onClick={() => navigate('/orders')}>View all</button>
            </div>
            {data?.recentOrders?.length === 0
              ? <div className="empty-state" style={{padding:'24px'}}><div className="empty-text">No orders yet</div></div>
              : data?.recentOrders?.map(o => (
                <div key={o._id} onClick={() => navigate(`/orders/${o._id}`)}
                  style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'10px 0',borderBottom:'1px solid var(--border)',cursor:'pointer'}}
                  onMouseEnter={e => e.currentTarget.style.opacity='0.8'}
                  onMouseLeave={e => e.currentTarget.style.opacity='1'}>
                  <div>
                    <div style={{fontSize:'13px',fontWeight:'500',fontFamily:'var(--mono)',color:'var(--accent)'}}>{o.orderNumber}</div>
                    <div style={{fontSize:'12px',color:'var(--text3)',marginTop:'2px'}}>{o.customer?.name} · {o.customer?.company}</div>
                  </div>
                  <span className={`stage-pill stage-${o.stage.replace(' ','-')}`}>{o.stage}</span>
                </div>
              ))}
          </div>

          {/* Priority breakdown */}
          <div className="card">
            <div className="section-header">
              <div className="section-title">By Priority</div>
            </div>
            {['Urgent','High','Medium','Low'].map(p => {
              const info = data?.byPriority?.find(x => x._id === p) || { count: 0 };
              const pct = data?.total ? Math.round((info.count / data.total) * 100) : 0;
              const colors = { Urgent:'var(--red)', High:'var(--amber)', Medium:'var(--accent)', Low:'var(--text3)' };
              return (
                <div key={p} style={{marginBottom:'14px'}}>
                  <div style={{display:'flex',justifyContent:'space-between',marginBottom:'5px'}}>
                    <span style={{fontSize:'12px',color:'var(--text2)'}}>{p}</span>
                    <span style={{fontSize:'12px',fontFamily:'var(--mono)',color:'var(--text)'}}>{info.count} <span style={{color:'var(--text3)'}}>({pct}%)</span></span>
                  </div>
                  <div style={{height:'4px',background:'var(--bg3)',borderRadius:'4px',overflow:'hidden'}}>
                    <div style={{height:'100%',width:`${pct}%`,background:colors[p],borderRadius:'4px',transition:'width 0.5s'}}></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}
