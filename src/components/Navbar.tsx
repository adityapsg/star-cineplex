import {useState} from "react";
import type {FormEvent} from "react";
import {Link,useNavigate} from "react-router-dom";
import {Search,Ticket,Menu,X} from "lucide-react";
export default function Navbar(){
 const [open,setOpen]=useState(false),[query,setQuery]=useState(""),[searching,setSearching]=useState(false);const navigate=useNavigate();
 const submit=(e:FormEvent)=>{e.preventDefault();navigate(`/?q=${encodeURIComponent(query)}`);setSearching(false);setOpen(false)};
 return <header className="navbar"><div className="nav-inner"><Link to="/" className="logo"><span className="logo-mark">S</span><span>STAR<span className="logo-light">CINEPLEX</span><small>THE BIG SCREEN EXPERIENCE</small></span></Link><nav className={open?"nav-links open":"nav-links"}><a href="/#now-showing" onClick={()=>setOpen(false)}>Now Showing</a><a href="/#coming-soon" onClick={()=>setOpen(false)}>Coming Soon</a><a href="/#experience" onClick={()=>setOpen(false)}>Experience</a></nav><div className="nav-actions">{searching?<form className="nav-search" onSubmit={submit}><input autoFocus placeholder="Search movies..." value={query} onChange={e=>setQuery(e.target.value)}/><button aria-label="Search"><Search size={18}/></button></form>:<button className="nav-icon" aria-label="Search movies" onClick={()=>setSearching(true)}><Search/></button>}<Link to="/my-tickets" className="my-tickets"><Ticket size={17}/> My tickets</Link><button className="mobile-menu" onClick={()=>setOpen(!open)} aria-label="Toggle menu">{open?<X/>:<Menu/>}</button></div></div></header>
}
