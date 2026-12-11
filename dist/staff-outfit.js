// Staff dogs wear a café uniform so they read as staff, not as the player cat or the rat customers:
// a cream shirt, dark trousers and shoes, and the game's cap and apron in their role colour.
import {staffRole} from './staff-roles.js?v=dog-staff1';
import {cleanLook} from './cat-customisation.js?v=cat-customiser9';
export const STAFF_ROLE_COLOURS={barista:'mustard',server:'blue',washer:'sage'};
const FURS=['ginger','cream','grey','chocolate','black','white'];
export function staffLook(person){
 const colour=STAFF_ROLE_COLOURS[staffRole(person)];
 return cleanLook({fur:FURS[(person?.face??0)%6],shirt:'cream',apron:colour,pants:'charcoal',shoes:'charcoal',accessory:'cap',cap:colour});
}
