const BASE=import.meta.env.VITE_API_URL||'http://localhost:5188/api';
let accessToken=localStorage.getItem('docbook_token')||'';
export const setAccessToken=t=>{accessToken=t||'';if(accessToken)localStorage.setItem('docbook_token',accessToken);else localStorage.removeItem('docbook_token');};
export const setRefreshToken=t=>{if(t)localStorage.setItem('docbook_refresh',t);else localStorage.removeItem('docbook_refresh');};
export const getRefreshToken=()=>localStorage.getItem('docbook_refresh')||'';
export async function api(path,options={}){
  const headers={...(options.body?{'Content-Type':'application/json'}:{}),...(accessToken?{Authorization:`Bearer ${accessToken}`}:{}),...(options.headers||{})};
  let response=await fetch(`${BASE}${path}`,{...options,headers,credentials:'include'});
  if(response.status===401&&!path.startsWith('/auth/')){
    const rt=getRefreshToken();
    const refreshed=await fetch(`${BASE}/auth/refresh`,{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify(rt?{refreshToken:rt}:{})});
    if(refreshed.ok){
      const data=await refreshed.json();
      setAccessToken(data.data.accessToken);
      if(data.data.refreshToken)setRefreshToken(data.data.refreshToken);
      headers.Authorization=`Bearer ${data.data.accessToken}`;
      response=await fetch(`${BASE}${path}`,{...options,headers,credentials:'include'});
    }
  }
  const data=await response.json().catch(()=>({message:'Unexpected server response'}));
  if(!response.ok){const err=new Error(data.message||'Request failed');err.status=response.status;throw err;}
  return data.data;
}
export const authApi={
  login:body=>api('/auth/login',{method:'POST',body:JSON.stringify(body)}),
  register:body=>api('/auth/register',{method:'POST',body:JSON.stringify(body)}),
  me:()=>api('/auth/me'),
  logout:()=>api('/auth/logout',{method:'POST',body:JSON.stringify({refreshToken:getRefreshToken()})})
};
