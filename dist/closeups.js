import {createMatchaCloseup} from './matcha-closeup.js?v=place-first1';
import {createCoffeeCloseup} from './coffee-closeup.js?v=context1';
import {createSinkCloseup} from './sink-closeup.js?v=reset-fix1';
import {createMilkCloseup} from './milk-closeup.js?v=context1';
export function createStationCloseups(options){const coffee=createCoffeeCloseup(options),sink=createSinkCloseup(options),matcha=createMatchaCloseup(options),milk=createMilkCloseup(options);return{get active(){return coffee.active||sink.active||milk.active||matcha.active},get washing(){return sink.washing},open(type){if(type==='fridge'||type==='milk')return milk.open(type);({coffee,sink,matcha}[type])?.open()},close(){if(coffee.active)coffee.close();if(sink.active)sink.close();if(milk.active)milk.close();if(matcha.active)matcha.close()}}}
