import{createContext,useContext,useEffect,useState}from'react';import{api,authApi,getRefreshToken,setAccessToken,setRefreshToken}from'../services/api';const Auth=createContext(null);export const useAuth=()=>useContext(Auth);
export function AuthProvider({children}){
  const[user,setUser]=useState(()=>{try{const raw=localStorage.getItem('docbook_user');return raw?JSON.parse(raw):null}catch{return null}});
  const[loading,setLoading]=useState(true);
  function persistUser(u){setUser(u);if(u)localStorage.setItem('docbook_user',JSON.stringify(u));else localStorage.removeItem('docbook_user');}
  useEffect(()=>{
    const hasToken=Boolean(localStorage.getItem('docbook_token'));
    const rt=getRefreshToken();
    const tryRefresh=()=>api('/auth/refresh',{method:'POST',body:JSON.stringify(rt?{refreshToken:rt}:{})}).then(d=>{setAccessToken(d.accessToken);if(d.refreshToken)setRefreshToken(d.refreshToken);return authApi.me()}).then(d=>persistUser(d.user));
    if(hasToken){
      authApi.me().then(d=>persistUser(d.user)).catch(err=>{
        if(err?.status===401||err?.status===403){
          return tryRefresh().catch(rErr=>{if(rErr?.status===401||rErr?.status===403){setAccessToken('');setRefreshToken('');persistUser(null);}});
        }
      }).finally(()=>setLoading(false));
    }else if(rt){
      tryRefresh().catch(rErr=>{if(rErr?.status===401||rErr?.status===403){setAccessToken('');setRefreshToken('');persistUser(null);}}).finally(()=>setLoading(false));
    }else{
      setLoading(false);
    }
  },[]);
  async function login(form){const d=await authApi.login(form);setAccessToken(d.accessToken);if(d.refreshToken)setRefreshToken(d.refreshToken);persistUser(d.user);return d.user}
  async function register(form){const d=await authApi.register(form);setAccessToken(d.accessToken);if(d.refreshToken)setRefreshToken(d.refreshToken);persistUser(d.user);return d.user}
  async function logout(){try{await authApi.logout()}finally{setAccessToken('');setRefreshToken('');persistUser(null)}}
  return <Auth.Provider value={{user,setUser:persistUser,loading,login,register,logout}}>{children}</Auth.Provider>
}
