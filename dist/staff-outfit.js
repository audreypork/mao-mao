// Staff dogs wear a café uniform so they read as staff, not as the player cat or the rat customers:
// a cream shirt, dark apron and trousers, plus a head bandana tied on top, which the player can't wear.
import {cleanLook} from './cat-customisation.js?v=cat-customiser9';
export const STAFF_COLOUR='denim';
const FURS=['ginger','cream','grey','chocolate','black','white'];
const WEAR='neck-bandana';
export function staffLook(person){
 return cleanLook({fur:FURS[(person?.face??0)%6],shirt:'cream',apron:'charcoal',pants:'charcoal',shoes:'charcoal',accessory:'none',wear:WEAR,wearColour:STAFF_COLOUR});
}
