import {needsGuidance} from './station-guidance.js?v=merged-perf2';
import {createMatchaCloseup} from './matcha-closeup.js?v=merged-perf2';
import {createCoffeeCloseup} from './coffee-closeup.js?v=merged-perf2';
import {createSinkCloseup} from './sink-closeup.js?v=merged-perf2';
import {createMilkCloseup} from './milk-closeup.js?v=merged-perf2';
export function createStationCloseups(options){let currentType=null;const coffee=createCoffeeCloseup(options),sink=createSinkCloseup(options),matcha=createMatchaCloseup(options),milk=createMilkCloseup(options);return{get type(){return currentType},get active(){return coffee.active||sink.active||milk.active||matcha.active},get onboarding(){return this.active&&needsGuidance('context-v1-'+currentType)},get washing(){return sink.washing},open(type){currentType=type;if(type==='fridge'||type==='milk')return milk.open(type);({coffee,sink,matcha}[type])?.open()},close(){if(coffee.active)coffee.close();if(sink.active)sink.close();if(milk.active)milk.close();if(matcha.active)matcha.close()}}}
