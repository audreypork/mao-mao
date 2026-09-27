import {createMatchaCloseup} from './matcha-closeup.js';
import {createCoffeeCloseup} from './coffee-closeup.js?v=quiet1';
import {createSinkCloseup} from './sink-closeup.js?v=plunge1';
export function createStationCloseups(options){const coffee=createCoffeeCloseup(options),sink=createSinkCloseup(options),matcha=createMatchaCloseup(options);return{get active(){return coffee.active||sink.active||matcha.active},get washing(){return sink.washing},open(type){({coffee,sink,matcha}[type])?.open()},close(){if(coffee.active)coffee.close();if(sink.active)sink.close();if(matcha.active)matcha.close()}}}
