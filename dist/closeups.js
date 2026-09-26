import {createCoffeeCloseup} from './coffee-closeup.js?v=quiet1';
import {createSinkCloseup} from './sink-closeup.js?v=plunge1';
export function createStationCloseups(options){const coffee=createCoffeeCloseup(options),sink=createSinkCloseup(options);return{get active(){return coffee.active||sink.active},get washing(){return sink.washing},open(type){(type==='coffee'?coffee:sink).open()},close(){if(coffee.active)coffee.close();if(sink.active)sink.close()}}}
