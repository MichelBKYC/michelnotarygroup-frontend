import {readServiceCatalog} from '../utils/serviceCatalog'
export default defineEventHandler(async event=>{
 setResponseHeader(event,'Cache-Control','no-store')
 return {services:await readServiceCatalog(event)}
})
