import {verifyAccess} from '../../workers/access.mjs'
export default defineEventHandler(async event=>{
 const host=getRequestURL(event,{xForwardedHost:false}).hostname
 const env=event.context.cloudflare?.env
 if(host!=='staging.michelnotary.com'&&env?.APP_ENV!=='staging')return
 setResponseHeader(event,'X-Robots-Tag','noindex, nofollow')
 setResponseHeader(event,'Cache-Control','no-store')
 if(host!=='staging.michelnotary.com'||env?.APP_ENV!=='staging')throw createError({statusCode:403})
 try{await verifyAccess(new Request(getRequestURL(event),{headers:getRequestHeaders(event) as HeadersInit}),env)}catch{throw createError({statusCode:401,statusMessage:'Unauthorized'})}
})
