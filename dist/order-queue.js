// Only the current customer and one confirmed preview can be prepared ahead.
export function preparationCustomers(customers){
 const active=customers.people.map((customer,index)=>({customer,index})).filter(({customer})=>['waiting','arriving'].includes(customer.phase)&&!customer.lesson);
 active.sort((a,b)=>(b.index===customers.active)-(a.index===customers.active));
 if(customers.upcoming?.order&&!customers.upcoming.lesson)active.push({customer:customers.upcoming,index:customers.people.length});
 return active;
}
