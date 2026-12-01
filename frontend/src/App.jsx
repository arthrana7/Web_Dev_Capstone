import{useEffect,useState}from'react';import{Routes,Route,Link,Navigate,useNavigate,useParams}from'react-router-dom';import{useAuth}from'./context/AuthContext';import{api}from'./services/api';
function Guard({children,roles}){const{user,loading}=useAuth();if(loading)return <main className="page"><p>Loading your workspace…</p></main>;if(!user)return <Navigate to="/login" replace/>;if(roles&&!roles.includes(user.role))return <Navigate to="/dashboard" replace/>;return children}
function Nav(){const{user,loading,logout}=useAuth();const go=useNavigate();const dashLabel=user?.role==='doctor'?'Doctor Dashboard':user?.role==='admin'?'Admin Panel':'Patient Dashboard';return <header className="top"><Link className="brand" to="/">doc<span>book</span><i>+</i></Link><nav><Link to="/">Home</Link><Link to="/doctors">Find a doctor</Link><Link to="/about">About</Link>{user?<><Link className="nav-dash" to="/dashboard">{dashLabel}</Link><span className="nav-user-pill" title={user.email}>{user.name?.split(' ')[0]} · <i>{user.role}</i></span><button className="nav-logout" type="button" onClick={async()=>{await logout();go('/')}}>Logout</button></>:!loading&&<><Link to="/login">Sign in</Link><Link className="nav-cta" to="/register">Create account</Link></>}</nav></header>}
function Home(){const{user}=useAuth();return <><section className="hero"><div><p className="eyebrow">HEALTHCARE, MADE HUMAN</p><h1>Good care starts<br/>with a <em>clear plan.</em></h1><p className="lead">Find the right specialist and book a time that works for you. Your next step toward feeling better can be simple.</p><div className="actions">{user?<><Link className="button" to="/dashboard">{user.role==='doctor'?'Go to Doctor Dashboard':user.role==='admin'?'Go to Admin Panel':'Go to Patient Dashboard'} <span>→</span></Link><Link className="textlink" to="/doctors">Find a doctor</Link></>:<><Link className="button" to="/doctors">Find a doctor <span>→</span></Link><Link className="textlink" to="/about">How DocBook works</Link></>}</div><div className="trust"><span>✓ Verified profiles</span><span>✓ Simple scheduling</span></div></div><div className="hero-panel"><div className="care-panel"><div className="panel-top"><span className="pulse"></span> YOUR CARE, IN FOCUS</div><div className="care-heading"><span>DOCBOOK / YOUR VISIT</span><b>A little more clarity<br/>at every step.</b></div><div className="care-step"><span>01</span><div><b>Choose a specialist</b><small>Explore approved doctor profiles</small></div><i>↗</i></div><div className="care-step"><span>02</span><div><b>Pick an open time</b><small>See current availability</small></div><i>↗</i></div><div className="care-step"><span>03</span><div><b>Keep your plans close</b><small>Review your appointments anytime</small></div><i>✓</i></div><div className="care-note"><span className="pulse"></span> Built around real schedules</div></div></div></section><section className="feature-band"><div><b>01</b><h3>Find your specialist</h3><p>Explore approved doctors by specialty and experience.</p></div><div><b>02</b><h3>Choose a time</h3><p>See open appointment slots based on real availability.</p></div><div><b>03</b><h3>Feel prepared</h3><p>Keep your appointments and care details in one place.</p></div></section></>}
function About(){const{user}=useAuth();return <main className="page narrow"><div className="quick-nav-bar"><Link to="/">← Home</Link>{user&&<Link to="/dashboard">Go to Dashboard →</Link>}</div><p className="eyebrow">ABOUT DOCBOOK</p><h1>Healthcare scheduling,<br/><em>with people in mind.</em></h1><p className="lead">DocBook helps patients connect with independent doctors through a clear, reliable appointment experience. Doctors manage their availability; patients choose from genuinely open times.</p><h2>Designed for better conversations</h2><p>Every profile, schedule and appointment is connected to a real account. We want the time before a visit to feel straightforward, so you can focus on the care itself.</p><div className="actions"><Link className="button" to="/doctors">Meet our doctors →</Link><Link className="textlink" to="/">Back to Home</Link></div></main>}
function AuthPage({mode}){const{user,login,register}=useAuth(),go=useNavigate(),[err,setErr]=useState(''),[busy,setBusy]=useState(false),[form,setForm]=useState({name:'',phone:'',role:'patient',email:'',password:'',confirmPassword:''});if(user)return <Navigate to="/dashboard" replace/>;function change(e){setForm(current=>({...current,[e.target.name]:e.target.value}))}async function submit(e){e.preventDefault();setErr('');setBusy(true);try{if(mode==='login'){const u=await login({email:form.email,password:form.password});go(u.role==='admin'?'/admin':`/${u.role}`)}else{if(form.password!==form.confirmPassword)throw Error('Passwords do not match');const u=await register(form);go(`/${u.role}`)}}catch(x){setErr(x.message)}finally{setBusy(false)}}return <main className="auth"><div className="auth-aside"><Link className="auth-home-link" to="/">← Back to Home</Link><p className="eyebrow">DOCBOOK ACCOUNT</p><h2>{mode==='login'?'Welcome back.':'A better way to plan your care.'}</h2><p>Securely access your appointments and care workspace.</p></div><form className="form" onSubmit={submit}><p className="eyebrow">{mode==='login'?'SIGN IN':'GET STARTED'}</p><h1>{mode==='login'?'Sign in':'Create your account'}</h1>{mode==='register'&&<><label>Full name<input name="name" value={form.name} onChange={change} required autoComplete="name"/></label><label>Phone number<input name="phone" value={form.phone} onChange={change} required autoComplete="tel"/></label><label>I am a<select name="role" value={form.role} onChange={change}><option value="patient">Patient</option><option value="doctor">Doctor</option></select></label></>}<label>Email address<input name="email" value={form.email} onChange={change} type="email" required autoComplete="email"/></label><label>Password<input name="password" value={form.password} onChange={change} type="password" required minLength="8" autoComplete={mode==='login'?'current-password':'new-password'}/></label>{mode==='register'&&<label>Confirm password<input name="confirmPassword" value={form.confirmPassword} onChange={change} type="password" required minLength="8"/></label>}{err&&<p className="error">{err}</p>}<button className="button full" disabled={busy}>{busy?'Please wait…':mode==='login'?'Sign in →':'Create account →'}</button><p className="form-foot">{mode==='login'?<>New to DocBook? <Link to="/register">Create an account</Link></>:<>Already registered? <Link to="/login">Sign in</Link></>}</p></form></main>}
function DoctorDirectory(){const{user}=useAuth();const[docs,setDocs]=useState([]),[error,setError]=useState(''),[specialty,setSpecialty]=useState(''),[loading,setLoading]=useState(true);useEffect(()=>{let active=true;const timer=setTimeout(()=>{setLoading(true);setError('');api(`/doctors${specialty.trim()?`?specialization=${encodeURIComponent(specialty.trim())}`:''}`).then(rows=>{if(active)setDocs(rows)}).catch(e=>{if(active)setError(e.message)}).finally(()=>{if(active)setLoading(false)})},220);return()=>{active=false;clearTimeout(timer)}},[specialty]);return <main className="page directory-page"><div className="quick-nav-bar"><Link to="/">← Home</Link>{user&&<Link to="/dashboard">Go to {user.role==='doctor'?'Doctor':user.role==='admin'?'Admin':'Patient'} Dashboard →</Link>}</div><p className="eyebrow">DOCBOOK DIRECTORY</p><h1>Find your doctor</h1><p className="lead">Browse verified specialists and choose care that fits.</p><div className="directory-tools"><label className="specialty-search-field"><span>Filter by specialty</span><div className="search-control"><span aria-hidden="true">⌕</span><input aria-label="Filter doctors by specialty" value={specialty} onChange={e=>setSpecialty(e.target.value)} placeholder="Search specialties, e.g. Cardiology"/>{specialty&&<button type="button" onClick={()=>setSpecialty('')} aria-label="Clear specialty search">×</button>}</div></label><p className="directory-count">{loading?'Searching doctors…':`${docs.length} ${docs.length===1?'doctor':'doctors'}`}</p></div>{error?<p className="error" role="alert">{error}</p>:loading?<div className="empty directory-loading"><span className="loading-dot"/><span>Finding available specialists…</span></div>:docs.length?<div className="doctor-grid">{docs.map(p=><article className="doctor-card" key={p._id}><div className="doctor-card-top"><div className="doctor-monogram">{p.user?.name?.split(' ').map(w=>w[0]).join('').slice(0,2)}</div><span className="verified-chip">✓ Verified</span></div><p className="eyebrow">{p.specialization||'GENERAL PRACTICE'}</p><h3>Dr. {p.user?.name}</h3><p className="doc-meta">{p.qualification||'Doctor'}{p.experience?` · ${p.experience} yrs exp`:''}</p>{p.clinicAddress&&<p className="doc-clinic">⌖ {p.clinicAddress}</p>}<div className="doc-fee-row"><span>Consultation fee</span><b>₹{p.consultationFee||'—'}</b></div><div className="card-foot card-actions-foot"><Link className="card-btn-secondary" to={`/doctors/${p.user?._id}`}>View profile</Link><Link className="card-btn-primary" to={`/book/${p.user?._id}`}>Book appointment →</Link></div></article>)}</div>:<div className="empty"><b>{specialty?'No doctors match that specialty':'No approved doctors to show yet'}</b><p>{specialty?'Try another specialty or clear your filter.':'Approved doctor profiles will appear here.'}</p></div>}</main>}
function DoctorDetails(){const{user}=useAuth();const{id}=useParams(),[p,setP]=useState(null),[err,setErr]=useState('');useEffect(()=>{api(`/doctors/${id}`).then(setP).catch(e=>setErr(e.message))},[id]);if(err)return <main className="page"><p className="error">{err}</p></main>;if(!p)return <main className="page"><p>Loading doctor profile…</p></main>;const days=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];const initials=p.user?.name?.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase()||'DR';return <main className="page doc-profile-page"><div className="quick-nav-bar"><Link to="/">← Home</Link><Link to="/doctors">Find a doctor</Link>{user&&<Link to="/dashboard">Dashboard →</Link>}</div><div className="booking-breadcrumb"><Link to="/doctors">Find a doctor</Link><span> / </span><span>Dr. {p.user?.name}</span></div><section className="doc-hero-card"><div className="doc-hero-left"><div className="doctor-monogram large doc-hero-avatar">{initials}</div><div><div className="doc-badges"><span className="spec-pill">{p.specialization||'SPECIALIST'}</span><span className="verified-chip">✓ Verified Doctor</span></div><h1>Dr. {p.user?.name}</h1><p className="doc-hero-sub">{p.qualification||'Medical Specialist'}{p.experience?` · ${p.experience} years experience`:''}</p></div></div><div className="doc-hero-cta"><div className="doc-hero-fee"><span>Consultation Fee</span><b>₹{p.consultationFee||0}</b></div><Link className="button" to={`/book/${id}`}>Book appointment →</Link></div></section><div className="doc-profile-grid"><div className="doc-profile-main"><article className="doc-section-card"><p className="eyebrow">ABOUT THE SPECIALIST</p><h2>Clinical focus &amp; care approach</h2><p className="doc-about-text">{p.about||'This doctor is ready to help you plan your care with clear, patient-first consultations.'}</p><div className="doc-highlights"><div><span>Experience</span><b>{p.experience||0} Years</b></div><div><span>Visit Duration</span><b>{p.appointmentDuration||30} Minutes</b></div><div><span>Daily Limit</span><b>Max 10 Visits/Day</b></div></div></article><article className="doc-section-card"><p className="eyebrow">WEEKLY SCHEDULE</p><h2>Consultation hours</h2><div className="doc-hours-list">{days.map(day=>{const ranges=p.weeklyAvailability?.[day]||[];return <div className={`doc-hour-row ${ranges.length?'open':'closed'}`} key={day}><b>{day}</b><span>{ranges.length?ranges.map(r=>`${r.start} – ${r.end}`).join(' · '):'Unavailable'}</span></div>})}</div></article></div><aside className="doc-profile-side"><div className="doc-side-card"><p className="eyebrow">CLINIC &amp; BOOKING</p><h3>Practice Details</h3><div className="doc-side-item"><span>Clinic Address</span><b>{p.clinicAddress||'Clinic address available upon booking'}</b></div><div className="doc-side-item"><span>Consultation Fee</span><b>₹{p.consultationFee||0}</b></div><div className="doc-side-item"><span>Slot Length</span><b>{p.appointmentDuration||30} minutes</b></div>{p.user?.phone&&<div className="doc-side-item"><span>Phone</span><b>{p.user.phone}</b></div>}<Link className="button full" to={`/book/${id}`}>Book an appointment →</Link><p className="doc-side-note">Live slot availability &amp; instant confirmation.</p></div></aside></div></main>}
function format12Hour(time){
  if(!time) return {text:'--:--',period:''};
  const [hRaw,mRaw]=time.split(':').map(Number);
  const period=hRaw>=12?'PM':'AM';
  const h12=hRaw%12||12;
  return {text:`${String(h12).padStart(2,'0')}:${String(mRaw).padStart(2,'0')}`,period};
}

function StylishCalendar({month,onMonthChange,selectedDate,onSelectDate,minDate,compact=false,fullDates=[],unavailableWeekdays=[]}){
  const today=new Date();
  today.setHours(0,0,0,0);
  const floorDate=minDate?new Date(`${minDate}T00:00:00`):today;
  const dateKey=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  const firstDay=new Date(month.getFullYear(),month.getMonth(),1);
  const offset=(firstDay.getDay()+6)%7;
  const daysInMonth=new Date(month.getFullYear(),month.getMonth()+1,0).getDate();
  const canGoBack=month.getFullYear()>floorDate.getFullYear()||month.getMonth()>floorDate.getMonth();
  const todayKey=dateKey(today);
  const fullSet=new Set(fullDates);
  const offSet=new Set(unavailableWeekdays);

  return (
    <div className={`stylish-calendar ${compact?'stylish-calendar-compact':''}`}>
      <div className="calendar-heading">
        <div>
          <p className="eyebrow">{compact?'SELECT DATE':'YOUR VISIT'}</p>
          <h2>{month.toLocaleDateString(undefined,{month:'long',year:'numeric'})}</h2>
        </div>
        <div className="month-controls">
          <button type="button" className="today-jump" onClick={()=>{
            const now=new Date();
            const nowKey=dateKey(now);
            onMonthChange(new Date(now.getFullYear(),now.getMonth(),1));
            if(now>=floorDate&&!fullSet.has(nowKey)&&!offSet.has(now.getDay())) onSelectDate(nowKey);
          }}>Today</button>
          <button type="button" aria-label="Previous month" disabled={!canGoBack} onClick={()=>onMonthChange(new Date(month.getFullYear(),month.getMonth()-1,1))}>‹</button>
          <button type="button" aria-label="Next month" onClick={()=>onMonthChange(new Date(month.getFullYear(),month.getMonth()+1,1))}>›</button>
        </div>
      </div>
      <div className="calendar-grid weekday-headings">
        {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=><span key={d}>{d}</span>)}
      </div>
      <div className="calendar-grid date-grid">
        {Array.from({length:offset},(_,i)=><span className="calendar-blank" key={`blank-${i}`}/>)}
        {Array.from({length:daysInMonth},(_,i)=>{
          const d=new Date(month.getFullYear(),month.getMonth(),i+1);
          const key=dateKey(d);
          const past=d<floorDate;
          const isFull=fullSet.has(key);
          const isOff=offSet.has(d.getDay());
          const blocked=past||isFull||isOff;
          const isToday=key===todayKey;
          const isChosen=selectedDate===key;
          const title=isFull?'Fully booked (10/10 appointments)':isOff?'Doctor unavailable on this day':past?'Past date':'Available to book';
          return (
            <button
              type="button"
              key={key}
              disabled={blocked}
              title={title}
              aria-pressed={isChosen}
              className={`${isChosen?'chosen':''} ${isToday?'is-today':''} ${blocked?'day-blocked':'day-available'}`}
              onClick={()=>onSelectDate(key)}
            >
              <span>{i+1}</span>
            </button>
          );
        })}
      </div>
      <div className={`calendar-legend ${compact?'calendar-legend-compact':''}`}>
        <span><b className="legend-sample legend-sample-dark">15</b> Dark date = Available</span>
        <span><b className="legend-sample legend-sample-light">16</b> Light date = Booked / No slots available</span>
        {!compact&&<span><i className="legend-selected"/> Selected</span>}
      </div>
    </div>
  );
}

function ClockPreview({time,label}){
  const hourAngle=time?(Number(time.slice(0,2))%12)*30+Number(time.slice(3))*.5:0;
  const minuteAngle=time?Number(time.slice(3))*6:0;
  const formatted=format12Hour(time);
  const hours=Array.from({length:12},(_,i)=>i+1);
  return (
    <div className="clock-wrap">
      <div className={`clock-face stylish-clock-face ${time?'clock-active':''}`}>
        <div className="clock-ticks" aria-hidden="true"/>
        <div className="clock-inner-ring" aria-hidden="true"/>
        {hours.map(n=>{
          const angle=n*30-90;
          const r=46;
          return (
            <span
              key={n}
              className="clock-n-ring"
              style={{left:`${50+r*Math.cos(angle*Math.PI/180)*0.78}%`,top:`${50+r*Math.sin(angle*Math.PI/180)*0.78}%`}}
            >
              {n}
            </span>
          );
        })}
        <i className="clock-hand hour-hand" style={{transform:`rotate(${hourAngle}deg)`}}/>
        <i className="clock-hand minute-hand" style={{transform:`rotate(${minuteAngle}deg)`}}/>
        <i className="clock-pin"/>
      </div>
      <div className="digital-time-pill">
        <b className="digital-time">{formatted.text}</b>
        {formatted.period&&<span className="digital-period">{formatted.period}</span>}
      </div>
      <small>{label||(time?'Selected appointment time':'Select an open slot')}</small>
    </div>
  );
}
function RescheduleModal({appointment,onClose,onSaved}){
  const[month,setMonth]=useState(()=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth(),1)});
  const[date,setDate]=useState('');
  const[slots,setSlots]=useState([]);
  const[monthMeta,setMonthMeta]=useState({fullDates:[],unavailableWeekdays:[]});
  const[selected,setSelected]=useState(null);
  const[loading,setLoading]=useState(false);
  const[saving,setSaving]=useState(false);
  const[error,setError]=useState('');
  const doctorId=appointment.doctor?._id||appointment.doctor;
  const today=new Date();
  const minDate=`${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;
  const monthKey=`${month.getFullYear()}-${String(month.getMonth()+1).padStart(2,'0')}`;

  useEffect(()=>{
    let active=true;
    api(`/doctors/${doctorId}/availability/month?month=${monthKey}`)
      .then(d=>{if(active)setMonthMeta({fullDates:d.fullDates||[],unavailableWeekdays:d.unavailableWeekdays||[]})})
      .catch(()=>{});
    return()=>{active=false};
  },[doctorId,monthKey]);

  useEffect(()=>{
    if(!date){setSlots([]);return}
    let active=true;
    setLoading(true);
    setSelected(null);
    setError('');
    api(`/doctors/${doctorId}/availability?date=${date}`)
      .then(d=>{if(active)setSlots(d.slots)})
      .catch(e=>{if(active){setSlots([]);setError(e.message)}})
      .finally(()=>{if(active)setLoading(false)});
    return()=>{active=false};
  },[date,doctorId]);

  async function save(){
    if(!selected)return;
    setSaving(true);
    setError('');
    try{
      const result=await api(`/appointments/${appointment._id}/reschedule`,{method:'PATCH',body:JSON.stringify({date,startTime:selected.startTime})});
      onSaved(result);
    }catch(e){
      setError(e.message);
    }finally{
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}>
      <section className="reschedule-modal" role="dialog" aria-modal="true" aria-labelledby="reschedule-title">
        <header className="modal-heading">
          <div>
            <p className="eyebrow">UPDATE YOUR VISIT</p>
            <h2 id="reschedule-title">Choose a new date &amp; time</h2>
            <p>Open times are checked against the doctor’s current schedule (max 10/day).</p>
          </div>
          <button className="modal-close" type="button" aria-label="Close" onClick={onClose}>×</button>
        </header>
        <div className="reschedule-controls">
          <div className="reschedule-calendar-box">
            <StylishCalendar
              month={month}
              onMonthChange={setMonth}
              selectedDate={date}
              onSelectDate={next=>{setDate(next);setError('')}}
              minDate={minDate}
              fullDates={monthMeta.fullDates}
              unavailableWeekdays={monthMeta.unavailableWeekdays}
              compact
            />
          </div>
          <div className="reschedule-clock">
            <ClockPreview time={selected?.startTime} label={selected?'Selected new time':'Choose an open slot'}/>
          </div>
        </div>
        <div className="reschedule-slots">
          <div className="slot-label">AVAILABLE APPOINTMENTS</div>
          {!date?<p className="modal-hint">Select a date on the calendar to load available times.</p>:loading?<p className="modal-hint">Checking live availability…</p>:slots.length?<div className="slot-list">{slots.map(slot=><button type="button" key={slot.startTime} aria-pressed={selected?.startTime===slot.startTime} className={selected?.startTime===slot.startTime?'selected-slot':''} onClick={()=>setSelected(slot)}><span>{slot.startTime}</span><small>{slot.endTime}</small></button>)}</div>:<p className="modal-hint">No open times on this date. Try another day.</p>}
        </div>
        {error&&<p className="error" role="alert">{error}</p>}
        <footer className="modal-footer">
          <button className="secondary-button" type="button" onClick={onClose}>Keep current booking</button>
          <button className="button" type="button" disabled={!selected||saving} onClick={save}>{saving?'Updating…':'Confirm new time →'}</button>
        </footer>
      </section>
    </div>
  );
}
function AppointmentBook(){const{id}=useParams();const[doctor,setDoctor]=useState(null),[month,setMonth]=useState(()=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth(),1)}),[date,setDate]=useState(''),[slots,setSlots]=useState([]),[monthMeta,setMonthMeta]=useState({fullDates:[],unavailableWeekdays:[]}),[loadingSlots,setLoadingSlots]=useState(false),[selected,setSelected]=useState(null),[busy,setBusy]=useState(false),[msg,setMsg]=useState('');const today=new Date();today.setHours(0,0,0,0);const monthKey=`${month.getFullYear()}-${String(month.getMonth()+1).padStart(2,'0')}`;const selectedDate=date?new Date(`${date}T12:00:00`):null;function loadMonth(){return api(`/doctors/${id}/availability/month?month=${monthKey}`).then(d=>setMonthMeta({fullDates:d.fullDates||[],unavailableWeekdays:d.unavailableWeekdays||[]})).catch(()=>{})}useEffect(()=>{let active=true;api(`/doctors/${id}`).then(p=>{if(active)setDoctor(p)}).catch(e=>{if(active)setMsg(e.message)});return()=>{active=false}},[id]);useEffect(()=>{let active=true;api(`/doctors/${id}/availability/month?month=${monthKey}`).then(d=>{if(active)setMonthMeta({fullDates:d.fullDates||[],unavailableWeekdays:d.unavailableWeekdays||[]})}).catch(()=>{});return()=>{active=false}},[id,monthKey]);useEffect(()=>{if(!date){setSlots([]);return}let active=true;setLoadingSlots(true);setSelected(null);setMsg('');api(`/doctors/${id}/availability?date=${date}`).then(d=>{if(active)setSlots(d.slots)}).catch(e=>{if(active){setSlots([]);setMsg(e.message)}}).finally(()=>{if(active)setLoadingSlots(false)});return()=>{active=false}},[date,id]);async function book(){if(!selected)return;setBusy(true);setMsg('');try{await api('/appointments',{method:'POST',body:JSON.stringify({doctorId:id,date,startTime:selected.startTime})});setMsg('Your appointment is booked. You can find it in your dashboard.');setSelected(null);const [d]=await Promise.all([api(`/doctors/${id}/availability?date=${date}`),loadMonth()]);setSlots(d.slots);if(d.isDayFull)setDate('')}catch(e){setMsg(e.message);try{const [d]=await Promise.all([api(`/doctors/${id}/availability?date=${date}`),loadMonth()]);setSlots(d.slots)}catch{}}finally{setBusy(false)}}return <Guard roles={['patient']}><main className="booking-page"><div className="booking-breadcrumb"><Link to="/">Home</Link><span> / </span><Link to="/doctors">Find a doctor</Link><span> / </span><Link to="/dashboard">Patient Dashboard</Link><span> / </span><span>Book appointment</span></div><div className="booking-title"><div><p className="eyebrow">APPOINTMENT BOOKING</p><h1>Choose care on your schedule.</h1><p className="lead">Select a date and a time that works for you. Only open appointment times are shown.</p></div><div className="secure-note"><span>✓</span> Private and secure</div></div>{msg&&<p className={msg.startsWith('Your appointment')?'success booking-message':'error booking-message'} role="status">{msg}</p>}<div className="booking-layout"><aside className="booking-aside"><p className="eyebrow">YOUR SPECIALIST</p>{doctor?<><div className="booking-doctor"><div className="doctor-monogram large">{doctor.user?.name?.split(' ').map(w=>w[0]).join('').slice(0,2)}</div><div><h2>Dr. {doctor.user?.name}</h2><span>{doctor.specialization||'Specialist'}</span></div></div><div className="booking-facts"><div><span>Qualification</span><b>{doctor.qualification||'Doctor'}</b></div><div><span>Experience</span><b>{doctor.experience||0} years</b></div><div><span>Consultation</span><b>₹{doctor.consultationFee||0}</b></div><div><span>Appointment</span><b>{doctor.appointmentDuration||30} minutes</b></div></div>{doctor.clinicAddress&&<div className="clinic-note"><span>⌖</span><div><small>CLINIC</small><p>{doctor.clinicAddress}</p></div></div>}</>:<p>Loading doctor details…</p>}<div className="booking-help"><b>Need to change your plans?</b><p>You can review or reschedule booked visits from your patient dashboard.</p></div></aside><section className="booking-card"><div className="booking-progress"><div className={date?'complete':'active'}><span>{date?'✓':'1'}</span><div><b>Choose a date</b><small>Pick a day for your visit</small></div></div><i></i><div className={selected?'active':''}><span>2</span><div><b>Choose a time</b><small>Select an open slot</small></div></div></div><div className="booking-main-grid"><section className="calendar-panel"><StylishCalendar month={month} onMonthChange={setMonth} selectedDate={date} onSelectDate={next=>{setDate(next);setMsg('')}} fullDates={monthMeta.fullDates} unavailableWeekdays={monthMeta.unavailableWeekdays}/></section><section className="time-panel"><div className="time-heading"><div><p className="eyebrow">OPEN TIMES</p><h2>{selectedDate?selectedDate.toLocaleDateString(undefined,{weekday:'long',month:'short',day:'numeric'}):'Select a date first'}</h2></div><span className="timezone">LOCAL TIME</span></div><div className="time-content"><ClockPreview time={selected?.startTime}/><div className="time-options">{!date?<div className="time-empty"><span className="small-clock">◷</span><b>Your available times<br/>will appear here</b><small>Choose a date on the calendar</small></div>:loadingSlots?<p className="slot-loading">Checking live availability…</p>:slots.length?<><p className="slot-label">AVAILABLE APPOINTMENTS</p><div className="slot-list">{slots.map(slot=><button type="button" key={slot.startTime} aria-pressed={selected?.startTime===slot.startTime} className={selected?.startTime===slot.startTime?'selected-slot':''} onClick={()=>setSelected(slot)}><span>{slot.startTime}</span><small>{slot.endTime}</small></button>)}</div></>:<div className="time-empty"><span className="small-clock">◷</span><b>No open times on this date</b><small>Try another day in the calendar</small></div>}</div></div></section></div><div className="booking-footer"><div><span className="confirm-icon">✓</span><div><b>{selected?'Ready to confirm your visit':'Your appointment is not booked yet'}</b><small>{selected&&selectedDate?`${selectedDate.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'})} at ${selected.startTime}`:'Choose a date and available time to continue'}</small></div></div><button className="button confirm-booking" disabled={!selected||busy} onClick={book}>{busy?'Booking…':'Confirm appointment'} <span>→</span></button></div></section></div></main></Guard>}
function Dashboard(){const{user}=useAuth();return <Guard><DashboardContent user={user}/></Guard>}
function DashboardContent({user}){const[rows,setRows]=useState([]),[summary,setSummary]=useState(null),[err,setErr]=useState(''),[rescheduleFor,setRescheduleFor]=useState(null);useEffect(()=>{const p=user.role==='admin'?api('/admin/dashboard').then(setSummary):api(user.role==='doctor'?'/doctors/me/dashboard':'/patients/dashboard').then(setSummary);api(user.role==='admin'?'/admin/appointments':'/appointments/my').then(setRows).catch(e=>setErr(e.message));p.catch(e=>setErr(e.message))},[user]);const title={patient:'Your care overview',doctor:'Your practice',admin:'Platform overview'}[user.role];let stats=[];if(summary){if(user.role==='admin')stats=[...(summary.users||[]).map(x=>[x.count,x.role+'s']),[summary.totalAppointments||0,'total appointments'],[summary.upcomingAppointments||0,'upcoming appointments'],...(summary.appointments||[]).map(x=>[x.count,x.status+' appointments'])];else if(user.role==='doctor')stats=[...(summary.stats||[]).map(x=>[x.count,x.status+' appointments']),[summary.upcomingAppointments||0,'upcoming appointments']];else{stats=(summary.counts||[]).map(x=>[x.count,x.status+' appointments']);if(summary.nextAppointment)stats.push([new Date(summary.nextAppointment.appointmentDate).toLocaleDateString(),'next appointment']);}}async function action(path,id){try{await api(`/appointments/${id}/${path}`,{method:'PATCH',body:'{}'});setRows(await api(user.role==='admin'?'/admin/appointments':'/appointments/my'))}catch(e){setErr(e.message)}}return <main className="page"><div className="quick-nav-bar"><Link to="/">← Home</Link>{user.role==='patient'&&<Link to="/doctors">Find &amp; Book a Doctor →</Link>}{user.role==='doctor'&&<a href="#availability">Manage Availability</a>}{user.role==='admin'&&<a href="#accounts">Manage Accounts</a>}</div><p className="eyebrow">{user.role.toUpperCase()} WORKSPACE</p><h1>{title}</h1><p className="lead">Welcome, {user.name}. Here’s what needs your attention.</p><div className="workspace"><aside className="side-nav"><span className="eyebrow">WORKSPACE</span><Link to="/">← Home</Link>{user.role==='patient'&&<><a href="#profile">My profile</a><Link to="/doctors">Find a doctor</Link><a href="#appointments">My appointments</a></>}{user.role==='doctor'&&<><a href="#profile">Professional profile</a><a href="#availability">Availability</a><a href="#appointments">Appointments</a><Link to="/doctors">Doctor directory</Link></>}{user.role==='admin'&&<><a href="#appointments">Appointments</a><a href="#accounts">Account management</a><Link to="/doctors">Doctor directory</Link></>}</aside><div className="workspace-body">{err&&<p className="error">{err}</p>}{summary&&<div className="stats">{stats.map(x=><div className="stat" key={x[1]}><b>{x[0]}</b><span>{x[1]}</span></div>)}</div>}{user.role==='admin'&&summary?.monthly?.length>0&&<section className="analytics"><h2>Appointments by month</h2><div className="month-bars">{summary.monthly.map(item=><div key={item.month}><div className="bar-track"><span style={{height:`${Math.max(6,item.count/Math.max(...summary.monthly.map(x=>x.count))*100)}%`}}/></div><b>{item.count}</b><small>{item.month}</small></div>)}</div></section>}{user.role==='patient'&&<PatientSettings/>}<section className="table-section" id="appointments"><div className="section-title"><h2>{user.role==='admin'?'All appointments':'Your appointments'}</h2>{user.role==='patient'&&<Link to="/doctors">Find a doctor →</Link>}</div>{rows.length?<div className="table-wrap"><table><thead><tr><th>Date</th><th>Time</th><th>{user.role==='doctor'?'Patient':'Doctor / patient'}</th><th>Status</th><th>Actions</th></tr></thead><tbody>{rows.map(a=><tr key={a._id}><td>{new Date(a.appointmentDate).toLocaleDateString()}</td><td>{a.startTime}</td><td>{user.role==='doctor'?a.patient?.name:user.role==='admin'?`${a.patient?.name} / ${a.doctor?.name}`:a.doctor?.name}</td><td><span className={`badge ${a.status}`}>{a.status}</span></td><td>{a.status==='booked'&&<>{user.role==='doctor'&&<button className="small-action" onClick={()=>action('complete',a._id)}>Complete</button>}{user.role==='patient'&&<button className="small-action" onClick={()=>setRescheduleFor(a)}>Reschedule</button>}<button className="small-action danger-text" onClick={()=>action('cancel',a._id)}>Cancel</button></>}</td></tr>)}</tbody></table></div>:<div className="empty"><b>No appointments yet</b><p>Your appointment list will appear here once you book or receive one.</p></div>}</section>{user.role==='doctor'&&<DoctorSettings/>}{user.role==='admin'&&<AdminUsers/>}{rescheduleFor&&<RescheduleModal appointment={rescheduleFor} onClose={()=>setRescheduleFor(null)} onSaved={async()=>{setRescheduleFor(null);setRows(await api('/appointments/my'))}}/>}</div></div></main>}
function PatientSettings(){
  const{setUser}=useAuth();
  const[profile,setProfile]=useState(null);
  const[editing,setEditing]=useState(false);
  const[saving,setSaving]=useState(false);
  const[form,setForm]=useState({name:'',phone:'',age:'',gender:'',bloodGroup:'',address:'',emergencyContact:''});
  const[notice,setNotice]=useState({type:'',text:''});

  function syncForm(u){
    setForm({
      name:u.name||'',
      phone:u.phone||'',
      age:u.age??'',
      gender:u.gender||'',
      bloodGroup:u.bloodGroup||'',
      address:u.address||'',
      emergencyContact:u.emergencyContact||''
    });
  }

  useEffect(()=>{
    api('/patients/profile')
      .then(d=>{setProfile(d.user);syncForm(d.user);})
      .catch(e=>setNotice({type:'error',text:e.message}));
  },[]);

  async function save(e){
    e.preventDefault();
    setSaving(true);
    setNotice({type:'',text:''});
    try{
      const payload={...form,age:form.age===''?null:Number(form.age)};
      const d=await api('/patients/profile',{method:'PUT',body:JSON.stringify(payload)});
      setProfile(d.user);
      setUser(d.user);
      syncForm(d.user);
      setEditing(false);
      setNotice({type:'success',text:'Profile updated successfully.'});
    }catch(x){
      setNotice({type:'error',text:x.message||'Failed to update profile'});
    }finally{
      setSaving(false);
    }
  }

  function change(e){
    setForm(current=>({...current,[e.target.name]:e.target.value}));
  }

  const initials=profile?.name?.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase()||'PT';

  return (
    <section className="settings patient-profile-card" id="profile">
      <div className="patient-profile-head">
        <div className="patient-identity">
          <div className="patient-avatar">{initials}</div>
          <div>
            <p className="eyebrow">PATIENT PROFILE</p>
            <h2>{profile?profile.name:'Loading profile…'}</h2>
            <small>{profile?.email||''}</small>
          </div>
        </div>
        {profile&&!editing&&(
          <button type="button" className="edit-profile-btn" onClick={()=>{syncForm(profile);setNotice({type:'',text:''});setEditing(true);}}>
            ✎ Edit Profile
          </button>
        )}
      </div>

      {notice.text&&<p className={notice.type==='error'?'error':'success'} role="status">{notice.text}</p>}

      {profile&&!editing&&(
        <div className="patient-info-grid">
          <div className="info-tile"><span>Phone</span><b>{profile.phone||'Not added'}</b></div>
          <div className="info-tile"><span>Age</span><b>{profile.age?`${profile.age} yrs`:'Not added'}</b></div>
          <div className="info-tile"><span>Gender</span><b>{profile.gender||'Not added'}</b></div>
          <div className="info-tile"><span>Blood Group</span><b>{profile.bloodGroup||'Not added'}</b></div>
          <div className="info-tile"><span>Emergency Contact</span><b>{profile.emergencyContact||'Not added'}</b></div>
          <div className="info-tile info-tile-wide"><span>Address / City</span><b>{profile.address||'Not added'}</b></div>
        </div>
      )}

      {profile&&editing&&(
        <form className="settings-grid patient-edit-form" onSubmit={save}>
          <label>Full name<input name="name" value={form.name} onChange={change} required/></label>
          <label>Phone number<input name="phone" value={form.phone} onChange={change} required/></label>
          <label>Age<input name="age" type="number" min="0" max="120" placeholder="e.g. 24" value={form.age} onChange={change}/></label>
          <label>Gender
            <select name="gender" value={form.gender} onChange={change}>
              <option value="">Select gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </label>
          <label>Blood group
            <select name="bloodGroup" value={form.bloodGroup} onChange={change}>
              <option value="">Select blood group</option>
              {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(bg=><option key={bg} value={bg}>{bg}</option>)}
            </select>
          </label>
          <label>Emergency contact<input name="emergencyContact" placeholder="Name or phone" value={form.emergencyContact} onChange={change}/></label>
          <label className="span-full">Address / City<input name="address" placeholder="e.g. Sector 18, Gurugram" value={form.address} onChange={change}/></label>
          <div className="patient-form-actions span-full">
            <button type="button" className="secondary-button" onClick={()=>{syncForm(profile);setEditing(false);}}>Cancel</button>
            <button className="button" type="submit" disabled={saving}>{saving?'Saving changes…':'Save Changes →'}</button>
          </div>
        </form>
      )}
    </section>
  );
}
function AnalogClockPicker({value,onChange,label}){
  const parse=value||'09:00';
  const initialHour=Number(parse.slice(0,2))||0,initialMinute=Number(parse.slice(3,5))||0;
  const[open,setOpen]=useState(false);
  const[mode,setMode]=useState('hour');
  const[hour,setHour]=useState(initialHour%12||12);
  const[minute,setMinute]=useState(Math.round(initialMinute/5)*5%60);
  const[period,setPeriod]=useState(initialHour>=12?'PM':'AM');
  const[dragging,setDragging]=useState(false);

  useEffect(()=>{
    if(open){
      const h=Number((value||'09:00').slice(0,2));
      const m=Number((value||'09:00').slice(3,5));
      setHour(h%12||12);
      setMinute(Math.round(m/5)*5%60);
      setPeriod(h>=12?'PM':'AM');
      setMode('hour');
      setDragging(false);
    }
  },[open,value]);

  function finish(){
    const hour24=(hour%12)+(period==='PM'?12:0);
    onChange(`${String(hour24).padStart(2,'0')}:${String(minute).padStart(2,'0')}`);
    setOpen(false);
  }

  function pointStyle(number,kind){
    const angle=(kind==='hour'?number%12:number/5)*30-90;
    const radius=87;
    return{
      left:`${128+radius*Math.cos(angle*Math.PI/180)}px`,
      top:`${128+radius*Math.sin(angle*Math.PI/180)}px`
    };
  }

  function pickFromPointer(e,advanceOnRelease=false){
    const rect=e.currentTarget.getBoundingClientRect();
    const cx=rect.left+rect.width/2;
    const cy=rect.top+rect.height/2;
    const dx=e.clientX-cx;
    const dy=e.clientY-cy;
    let deg=Math.atan2(dy,dx)*180/Math.PI+90;
    if(deg<0)deg+=360;
    const step=Math.round(deg/30)%12;
    if(mode==='hour'){
      const h=step===0?12:step;
      setHour(h);
      if(advanceOnRelease)setMode('minute');
    }else{
      setMinute(step*5);
    }
  }

  const selectedValue=mode==='hour'?hour:minute;
  const handAngle=mode==='hour'?(hour%12)*30:minute*6;
  const visibleNumbers=mode==='hour'?Array.from({length:12},(_,i)=>i+1):Array.from({length:12},(_,i)=>i*5);
  const formattedTrigger=format12Hour(value||'09:00');

  return (
    <>
      <button
        className="clock-trigger"
        type="button"
        aria-label={`Set ${label} time, current ${value||'09:00'}`}
        onClick={()=>setOpen(true)}
      >
        <span className="clock-trigger-dial" aria-hidden="true">
          <i className="mini-hand" style={{transform:`rotate(${((Number((value||'09:00').slice(0,2))%12)*30)}deg)`}}/>
        </span>
        <span className="clock-trigger-value">
          {value?`${formattedTrigger.text} ${formattedTrigger.period}`:'Set time'}
        </span>
        <span className="clock-trigger-caret">⌄</span>
      </button>

      {open&&(
        <div className="clock-picker-backdrop" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setOpen(false)}}>
          <section className="clock-picker" role="dialog" aria-modal="true" aria-label={`Choose ${label} time`}>
            <header className="clock-picker-head">
              <div>
                <span className="clock-picker-kicker">SET {label.toUpperCase()}</span>
                <div className="clock-digital">
                  <button type="button" className={mode==='hour'?'active-digit':''} onClick={()=>setMode('hour')}>{String(hour).padStart(2,'0')}</button>
                  <i>:</i>
                  <button type="button" className={mode==='minute'?'active-digit':''} onClick={()=>setMode('minute')}>{String(minute).padStart(2,'0')}</button>
                  <span className="clock-period">
                    <button type="button" className={period==='AM'?'period-active':''} onClick={()=>setPeriod('AM')}>AM</button>
                    <button type="button" className={period==='PM'?'period-active':''} onClick={()=>setPeriod('PM')}>PM</button>
                  </span>
                </div>
              </div>
              <button className="clock-picker-x" type="button" aria-label="Close clock picker" onClick={()=>setOpen(false)}>×</button>
            </header>

            <div className="clock-step-pills" role="tablist" aria-label="Clock selection step">
              <button type="button" role="tab" aria-selected={mode==='hour'} className={mode==='hour'?'step-active':''} onClick={()=>setMode('hour')}>
                <span>1</span> Hour
              </button>
              <span className="step-arrow">→</span>
              <button type="button" role="tab" aria-selected={mode==='minute'} className={mode==='minute'?'step-active':''} onClick={()=>setMode('minute')}>
                <span>2</span> Minute (5m)
              </button>
            </div>

            <div
              className={`real-clock-face ${mode==='minute'?'minute-mode':''}`}
              onPointerDown={e=>{
                if(e.target.closest('.dial-number'))return;
                setDragging(true);
                e.currentTarget.setPointerCapture?.(e.pointerId);
                pickFromPointer(e,false);
              }}
              onPointerMove={e=>{if(dragging)pickFromPointer(e,false)}}
              onPointerUp={e=>{
                if(dragging){
                  setDragging(false);
                  pickFromPointer(e,true);
                }
              }}
            >
              <span className="dial-ticks" aria-hidden="true"/>
              <span className="dial-ring"/>
              <div className={`dial-hand-wrap ${mode==='minute'?'minute-dial-hand':''}`} style={{transform:`rotate(${handAngle}deg)`}}>
                <i className="dial-hand"/>
                <i className="dial-hand-tip"/>
              </div>
              <i className="dial-pivot"/>
              {visibleNumbers.map(n=>(
                <button
                  key={`${mode}-${n}`}
                  type="button"
                  className={`dial-number ${selectedValue===n?'dial-selected':''}`}
                  style={pointStyle(n,mode)}
                  onClick={()=>{
                    if(mode==='hour'){
                      setHour(n);
                      setMode('minute');
                    }else{
                      setMinute(n);
                    }
                  }}
                >
                  {mode==='hour'?n:String(n).padStart(2,'0')}
                </button>
              ))}
            </div>

            <p className="clock-picker-hint">
              {mode==='hour'?'Step 1: Select hour (click or drag)':'Step 2: Select minutes in 5-minute steps'}
            </p>

            <footer className="clock-picker-actions">
              <button type="button" className="clock-cancel" onClick={()=>setOpen(false)}>Cancel</button>
              {mode==='hour'?(
                <button type="button" className="clock-done" onClick={()=>setMode('minute')}>Next: Minutes →</button>
              ):(
                <button type="button" className="clock-done" onClick={finish}>Set {String(hour).padStart(2,'0')}:{String(minute).padStart(2,'0')} {period}</button>
              )}
            </footer>
          </section>
        </div>
      )}
    </>
  );
}
function DoctorSettings(){const days=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],[profile,setProfile]=useState(null),[form,setForm]=useState({}),[hours,setHours]=useState({}),[notice,setNotice]=useState(''),[savingProfile,setSavingProfile]=useState(false),[savingHours,setSavingHours]=useState(false);useEffect(()=>{api('/doctors/me/profile').then(p=>{setProfile(p);setForm(Object.fromEntries(['specialization','qualification','experience','consultationFee','appointmentDuration','clinicAddress','about'].map(k=>[k,p[k]??''])));setHours(Object.fromEntries(days.map(d=>[d,(p.weeklyAvailability?.[d]||[]).map(r=>({start:r.start,end:r.end}))])))}).catch(e=>setNotice(e.message))},[]);function changeProfile(e){setForm(current=>({...current,[e.target.name]:e.target.value}))}function changeRange(day,index,field,value){setHours(current=>({...current,[day]:(current[day]||[]).map((range,i)=>i===index?{...range,[field]:value}:range)}))}function addRange(day){setHours(current=>{const ranges=current[day]||[];let start='09:00',end='13:00';if(ranges.length===1){start='14:00';end='18:00'}else if(ranges.length>1){start=ranges[ranges.length-1].end;const[h,m]=start.split(':').map(Number);const mins=Math.min(h*60+m+240,23*60+59);end=`${String(Math.floor(mins/60)).padStart(2,'0')}:${String(mins%60).padStart(2,'0')}`}return{...current,[day]:[...ranges,{start,end}]}})}function removeRange(day,index){setHours(current=>({...current,[day]:(current[day]||[]).filter((_,i)=>i!==index)}))}async function save(e){e.preventDefault();setSavingProfile(true);setNotice('');try{const d=await api('/doctors/profile',{method:'PUT',body:JSON.stringify({...form,experience:Number(form.experience),consultationFee:Number(form.consultationFee),appointmentDuration:Number(form.appointmentDuration)})});setProfile(d);setNotice('Profile saved successfully.')}catch(x){setNotice(x.message)}finally{setSavingProfile(false)}}async function saveHours(e){e.preventDefault();setSavingHours(true);setNotice('');const weeklyAvailability=Object.fromEntries(days.map(day=>[day,hours[day]||[]]));try{const d=await api('/doctors/availability',{method:'PUT',body:JSON.stringify({weeklyAvailability})});setProfile(d);setNotice('Weekly availability saved successfully.')}catch(x){setNotice(x.message)}finally{setSavingHours(false)}}return <><section className="settings" id="profile"><div className="settings-heading"><div><p className="eyebrow">PRACTICE DETAILS</p><h2>Professional profile</h2></div><span className="settings-marker">01</span></div>{profile&&<form className="settings-grid" onSubmit={save}>{['specialization','qualification','experience','consultationFee','appointmentDuration','clinicAddress','about'].map(k=><label key={k}>{k.replace(/[A-Z]/g,x=>' '+x).replace(/^./,x=>x.toUpperCase())}{k==='about'?<textarea name={k} rows={4} value={form[k]??''} onChange={changeProfile}/>:<input name={k} type={['experience','consultationFee','appointmentDuration'].includes(k)?'number':'text'} min={['experience','consultationFee'].includes(k)?0:k==='appointmentDuration'?15:undefined} max={k==='appointmentDuration'?120:undefined} value={form[k]??''} onChange={changeProfile}/> }</label>)}<button className="button" type="submit" disabled={savingProfile}>{savingProfile?'Saving…':'Save profile'}</button></form>}</section><section className="settings schedule-settings" id="availability"><div className="settings-heading"><div><p className="eyebrow">APPOINTMENT HOURS</p><h2>Weekly availability</h2><p>Har weekday ke liye ek ya zyada time ranges set karo. Time field click karne par system ka clock picker khulega.</p></div><span className="settings-marker">02</span></div>{profile&&<form onSubmit={saveHours}><div className="schedule-list">{days.map(day=>{const ranges=hours[day]||[];return <article className={`schedule-day ${ranges.length?'day-active':''}`} key={day}><div className="schedule-day-head"><div><span className="availability-dot"/><b>{day}</b><small>{ranges.length?ranges.length===1?'1 time range':`${ranges.length} time ranges`:'Unavailable'}</small></div><button type="button" className="add-range" onClick={()=>addRange(day)}>+ Add hours</button></div>{ranges.length>0&&<div className="range-list">{ranges.map((range,index)=><div className="time-range" key={`${day}-${index}`}><div className="time-field"><span>FROM</span><AnalogClockPicker label={`${day} start`} value={range.start} onChange={value=>changeRange(day,index,'start',value)}/></div><span className="range-dash">to</span><div className="time-field"><span>UNTIL</span><AnalogClockPicker label={`${day} end`} value={range.end} onChange={value=>changeRange(day,index,'end',value)}/></div><button className="remove-range" type="button" aria-label={`Remove ${day} range ${index+1}`} onClick={()=>removeRange(day,index)}>×</button></div>)}</div>}</article>})}</div><div className="schedule-footer"><p>Appointment duration: <b>{profile.appointmentDuration||30} minutes</b>. Slot conflicts are checked against saved appointments.</p><button className="button" type="submit" disabled={savingHours}>{savingHours?'Saving hours…':<>Save weekly hours <span>→</span></>}</button></div></form>}<p className="settings-notice" role="status" aria-live="polite">{notice}</p></section></>}
function AdminUsers(){const[users,setUsers]=useState([]);useEffect(()=>{api('/admin/users').then(setUsers).catch(()=>{})},[]);async function setActive(u){await api(`/admin/users/${u._id}/status`,{method:'PATCH',body:JSON.stringify({isActive:!u.isActive})});setUsers(await api('/admin/users'))}async function approve(id,approved){await api(`/admin/doctors/${id}/approve`,{method:'PATCH',body:JSON.stringify({approved})});}return <section className="table-section" id="accounts"><h2>Account management</h2><div className="table-wrap"><table><thead><tr><th>Name</th><th>Role</th><th>Email</th><th>Status</th><th>Action</th></tr></thead><tbody>{users.map(u=><tr key={u._id}><td>{u.name}</td><td>{u.role}</td><td>{u.email}</td><td>{u.isActive?'Active':'Disabled'}</td><td>{u.role==='doctor'&&<><button className="small-action" onClick={()=>approve(u._id,true)}>Approve</button><button className="small-action danger-text" onClick={()=>approve(u._id,false)}>Reject</button></>}{u.role!=='admin'&&<button className="small-action" onClick={()=>setActive(u)}>{u.isActive?'Disable':'Activate'}</button>}</td></tr>)}</tbody></table></div></section>}
function PatientHome(){return <Navigate to="/dashboard" replace/>}function DoctorHome(){return <Navigate to="/dashboard" replace/>}
export default function App(){return <><Nav/><Routes><Route path="/" element={<Home/>}/><Route path="/about" element={<About/>}/><Route path="/doctors" element={<DoctorDirectory/>}/><Route path="/doctors/:id" element={<DoctorDetails/>}/><Route path="/book/:id" element={<AppointmentBook/>}/><Route path="/login" element={<AuthPage mode="login"/>}/><Route path="/register" element={<AuthPage mode="register"/>}/><Route path="/dashboard" element={<Dashboard/>}/><Route path="/patient" element={<Guard roles={['patient']}><PatientHome/></Guard>}/><Route path="/doctor" element={<Guard roles={['doctor']}><DoctorHome/></Guard>}/><Route path="/admin" element={<Guard roles={['admin']}><Dashboard/></Guard>}/><Route path="*" element={<main className="page"><h1>Page not found</h1><Link to="/">Return home</Link></main>}/></Routes><footer><Link className="brand" to="/">doc<span>book</span><i>+</i></Link><span>Care, on your schedule.</span><span>© 2026 DocBook</span></footer></>}
