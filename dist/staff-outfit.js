// Staff dogs wear a café uniform so they read as staff, not as the player cat or the rat customers:
// a cream shirt, dark apron and trousers, plus a dotted bow tie, which the player can't wear.
import {cleanLook} from './cat-customisation.js?v=cat-customiser12';
export const STAFF_COLOUR='denim';
const FURS=['ginger','cream','grey','chocolate','black','white'];
export function staffLook(person){
 return cleanLook({fur:FURS[(person?.face??0)%6],shirt:'cream',apron:'charcoal',pants:'charcoal',shoes:'charcoal',accessory:'none',wear:'bow-tie',wearColour:STAFF_COLOUR});
}
