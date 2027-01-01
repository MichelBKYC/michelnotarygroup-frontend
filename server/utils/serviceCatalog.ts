import initial from '../../content/initial-catalog.json'
import {visibleServices} from '../../shared/catalog.mjs'
export async function readServiceCatalog(event: any){
 const host=getRequestURL(event,{xForwardedHost:false}).hostname
 const env=event.context.cloudflare?.env
 const staging=host==='staging.michelnotary.com'
 const production=['michelnotary.com','www.michelnotary.com'].includes(host)
 if((staging&&env?.APP_ENV!=='staging')||(production&&env?.APP_ENV!=='production'))throw createError({statusCode:403})
 if(!staging&&!production)throw createError({statusCode:403})
 const bucket=staging?env?.CATALOG_STAGING:env?.CATALOG_PRODUCTION
 if(!bucket)throw createError({statusCode:503,statusMessage:'Catalog unavailable'})
 const obj=await bucket.get('published.json')
 return visibleServices(obj?await obj.json():initial)
}
