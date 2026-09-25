export const COFFEE_PRICE=5;
export function initialCustomers(){return{phase:'arriving',elapsed:0,active:0,served:0,money:0}}
export function tickCustomers(customers,kitchen,dt){customers.elapsed+=Math.max(0,dt);let changed=false;
 if(customers.phase==='arriving'&&customers.elapsed>=1.7){customers.phase='waiting';customers.elapsed=0}
 if(customers.phase==='waiting'&&kitchen.loose['order-counter']==='coffee'){delete kitchen.loose['order-counter'];kitchen.servingBusy=true;customers.money+=COFFEE_PRICE;customers.phase='drinking';customers.elapsed=0;changed=true}
 if(customers.phase==='drinking'&&customers.elapsed>=1.8){kitchen.loose['order-counter']='dirty';kitchen.servingBusy=false;customers.phase='leaving';customers.elapsed=0;customers.served++;changed=true}
 if(customers.phase==='leaving'&&customers.elapsed>=2){customers.active=1-customers.active;customers.phase='arriving';customers.elapsed=0}
 return changed;
}
