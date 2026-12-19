import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { supabase } from "./lib/supabase";

type OrderItem={product_id:string;product_name:string;team:string;season:string|null;kit_type:string|null;product_image:string|null;back_image:string|null;size:string;quantity:number;version:string;customize:boolean;custom_name:string|null;custom_number:string|null;custom_font:string|null;custom_preview_url:string|null;league_badges:number;delivery_location:string;unit_price:number;line_total:number};
type OrderRow={id:string;order_number:string;customer_name:string;customer_email:string|null;customer_phone:string;delivery_address:string;subtotal:number;delivery_fee:number;total:number;status:"new"|"confirmed"|"sourcing"|"ready"|"delivered"|"cancelled";payment_status:"unpaid"|"deposit_paid"|"paid"|"refunded";items:OrderItem[];created_at:string};
const statuses:OrderRow["status"][]=["new","confirmed","sourcing","ready","delivered","cancelled"];
const paymentStatuses:OrderRow["payment_status"][]=["unpaid","deposit_paid","paid","refunded"];
const money=(n:number)=>new Intl.NumberFormat("en-NG",{style:"currency",currency:"NGN",maximumFractionDigits:0}).format(Number(n)||0);
const panel:CSSProperties={background:"#fff",border:"1px solid #e5e9e3",borderRadius:16,padding:16};
const field:CSSProperties={padding:"10px 12px",border:"1px solid #dce2da",borderRadius:10,background:"#fff",font:"inherit",maxWidth:"100%"};
const statusLabel=(s:string)=>s.replace(/_/g," ").replace(/\b\w/g,x=>x.toUpperCase());
export function OrdersManager(){
 const[orders,setOrders]=useState<OrderRow[]>([]);const[loading,setLoading]=useState(true);const[error,setError]=useState("");const[query,setQuery]=useState("");const[filter,setFilter]=useState("all");const[busy,setBusy]=useState("");
 const load=async()=>{setLoading(true);setError("");const{data,error}=await supabase.from("orders").select("*").order("created_at",{ascending:false}).limit(200);if(error){setError(error.message);setLoading(false);return;}setOrders((data||[]) as OrderRow[]);setLoading(false);};
 useEffect(()=>{void load()},[]);
 const filtered=useMemo(()=>orders.filter(o=>(filter==="all"||o.status===filter||o.payment_status===filter)&&[o.order_number,o.customer_name,o.customer_phone,o.customer_email||""].join(" ").toLowerCase().includes(query.toLowerCase())),[orders,filter,query]);
 const newCount=orders.filter(o=>o.status==="new").length;const unpaidCount=orders.filter(o=>o.payment_status==="unpaid").length;const paidTotal=orders.filter(o=>o.payment_status==="paid"&&o.status!=="cancelled").reduce((sum,o)=>sum+Number(o.total),0);
 const update=async(id:string,fieldName:"status"|"payment_status",value:string)=>{setBusy(id+fieldName);setError("");const{data,error}=await supabase.from("orders").update({[fieldName]:value}).eq("id",id).select().single();if(error){setError(error.message);setBusy("");return;}setOrders(old=>old.map(o=>o.id===id?data as OrderRow:o));setBusy("");};
 return <section style={{display:"grid",gap:14}}>
  <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(145px,1fr))",gap:10}}>
   <div style={panel}><small style={{color:"#697269"}}>Orders saved</small><h2 style={{margin:"5px 0"}}>{orders.length}</h2></div>
   <div style={panel}><small style={{color:"#697269"}}>New orders</small><h2 style={{margin:"5px 0"}}>{newCount}</h2></div>
   <div style={panel}><small style={{color:"#697269"}}>Awaiting payment</small><h2 style={{margin:"5px 0"}}>{unpaidCount}</h2></div>
   <div style={panel}><small style={{color:"#697269"}}>Marked as paid</small><h2 style={{margin:"5px 0"}}>{money(paidTotal)}</h2></div>
  </div>
  <div style={{...panel,display:"flex",gap:10,flexWrap:"wrap",alignItems:"center"}}>
   <input aria-label="Search orders" placeholder="Search order number, customer or phone…" value={query} onChange={e=>setQuery(e.target.value)} style={{...field,flex:"1 1 240px"}}/>
   <select aria-label="Filter orders" value={filter} onChange={e=>setFilter(e.target.value)} style={field}><option value="all">All orders</option>{statuses.map(s=><option key={s} value={s}>{statusLabel(s)}</option>)}{paymentStatuses.map(s=><option key={s} value={s}>{statusLabel(s)}</option>)}</select>
   <button className="button secondaryButton" type="button" onClick={()=>void load()} disabled={loading}>Refresh</button>
  </div>
  {error&&<div className="notice" role="alert">{error}</div>}
  {loading?<div style={panel}>Loading saved orders…</div>:filtered.length===0?<div style={panel}><strong>No orders found.</strong><p style={{marginBottom:0,color:"#687168"}}>New website orders will appear here after customers submit checkout.</p></div>:filtered.map(order=><article key={order.id} style={{...panel,display:"grid",gap:14}}>
   <div style={{display:"flex",justifyContent:"space-between",gap:12,flexWrap:"wrap",alignItems:"start"}}><div><p style={{margin:"0 0 4px",fontSize:11,fontWeight:800,letterSpacing:".08em",color:"#687168"}}>JM980 ORDER</p><h3 style={{margin:"0 0 4px"}}>{order.order_number}</h3><small style={{color:"#697269"}}>{new Date(order.created_at).toLocaleString("en-NG",{dateStyle:"medium",timeStyle:"short"})}</small></div><strong style={{fontSize:19}}>{money(Number(order.total))}</strong></div>
   <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(190px,1fr))",gap:12}}>
    <div><b>{order.customer_name}</b><p style={{margin:"4px 0",fontSize:13}}>{order.customer_phone}</p><p style={{margin:"4px 0",fontSize:13}}>{order.customer_email||"No email provided"}</p><p style={{margin:"4px 0",fontSize:13,color:"#687168"}}>{order.delivery_address}</p></div>
    <div style={{display:"grid",gap:8,alignContent:"start"}}><label style={{display:"grid",gap:4,fontSize:12,fontWeight:700}}>Order progress<select value={order.status} disabled={busy===order.id+"status"} onChange={e=>void update(order.id,"status",e.target.value)} style={field}>{statuses.map(s=><option key={s} value={s}>{statusLabel(s)}</option>)}</select></label><label style={{display:"grid",gap:4,fontSize:12,fontWeight:700}}>Payment status<select value={order.payment_status} disabled={busy===order.id+"payment_status"} onChange={e=>void update(order.id,"payment_status",e.target.value)} style={field}>{paymentStatuses.map(s=><option key={s} value={s}>{statusLabel(s)}</option>)}</select></label></div>
   </div>
   <div style={{display:"grid",gap:10}}>{(order.items||[]).map((item,i)=><div key={order.id+"-"+i} style={{display:"grid",gridTemplateColumns:"76px minmax(0,1fr)",gap:12,paddingTop:10,borderTop:"1px solid #edf0ec"}}>
    <img src={item.customize&&item.custom_preview_url?item.custom_preview_url:(item.product_image||item.back_image||"")} alt={item.product_name} style={{width:76,height:84,objectFit:"contain",background:"#f5f6f3",borderRadius:9}}/>
    <div><b>{item.product_name}</b><p style={{margin:"3px 0",fontSize:12,color:"#657065"}}>{item.season||"Season not specified"} · {item.kit_type||"Kit not specified"} · Size {item.size} · Qty {item.quantity}</p><p style={{margin:"3px 0",fontSize:12}}>{item.version} · {item.customize?("Customized back: "+item.custom_name+" #"+item.custom_number+" ("+item.custom_font+")"):"Plain"} · League badges: {item.league_badges}</p><p style={{margin:"3px 0",fontSize:12,color:"#657065"}}>Delivery: {item.delivery_location}</p><b style={{fontSize:13}}>{money(Number(item.line_total))}</b>{item.customize&&item.custom_preview_url&&<p style={{margin:"5px 0"}}><a href={item.custom_preview_url} target="_blank" rel="noreferrer">Open customized preview</a></p>}</div>
   </div>)}</div>
   <div style={{display:"flex",justifyContent:"space-between",gap:12,flexWrap:"wrap",borderTop:"1px solid #edf0ec",paddingTop:10,fontSize:13}}><span>Subtotal {money(Number(order.subtotal))} · Delivery fee {money(Number(order.delivery_fee))}</span><b>{statusLabel(order.status)} · {statusLabel(order.payment_status)}</b></div>
  </article>)}
 </section>;
}
