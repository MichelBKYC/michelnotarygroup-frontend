type Service = {id:string;name:string;description:string;documents:string[];details:string;priceCents:number;imageKey:string;detailIconPath:string;homeDescription:string;homeIcon:string;enabled:boolean;featured:boolean;displayOrder:number}
export function useServiceCatalog(){
 const services=useState<Service[]>('service-catalog',()=>[])
 const status=useState('service-catalog-status',()=> 'idle')
 async function load(){
 if(status.value==='loading'||status.value==='ready')return
 status.value='loading'
 try{const data=await $fetch<{services:Service[]}>('/api/catalog');services.value=data.services;status.value='ready'}catch{status.value='error'}
 }
 onMounted(load)
 return {services,status,load}
}
