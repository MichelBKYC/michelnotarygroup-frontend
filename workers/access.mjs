// Cloudflare Access verification. Fail closed on configuration or key errors.
const decode=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const parse=s=>JSON.parse(new TextDecoder().decode(decode(s)));
export async function verifyAccess(request,env){
 const issuer=env.ACCESS_TEAM_DOMAIN;
 if(!/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(issuer||'')||!env.ACCESS_AUD) throw Error('Missing Access configuration');
 const token=request.headers.get('Cf-Access-Jwt-Assertion')||'';
 if(token.length>16384) throw Error('Invalid token');
 const parts=token.split('.'); if(parts.length!==3) throw Error('Invalid token');
 const [h,p,s]=parts,header=parse(h),claims=parse(p);
 if(header.alg!=='RS256'||typeof header.kid!=='string') throw Error('Invalid algorithm');
 const now=Math.floor(Date.now()/1000);
 if(claims.iss!==issuer||!Array.isArray(claims.aud)||!claims.aud.includes(env.ACCESS_AUD)||!Number.isFinite(claims.exp)||claims.exp<=now||(claims.nbf!==undefined&&(!Number.isFinite(claims.nbf)||claims.nbf>now))||typeof claims.email!=='string'||!claims.email||typeof claims.sub!=='string'||!claims.sub) throw Error('Invalid claims');
 const response=await fetch(issuer+'/cdn-cgi/access/certs'); if(!response.ok) throw Error('Key lookup failed');
 const {keys}=await response.json(); const jwk=keys.find(k=>k.kid===header.kid&&k.kty==='RSA');
 if(!jwk) throw Error('Unknown key');
 const key=await crypto.subtle.importKey('jwk',jwk,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
 if(!await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,decode(s),new TextEncoder().encode(h+'.'+p))) throw Error('Invalid signature');
 return {email:claims.email,sub:claims.sub};
}
