import {createMilkChoice} from './milk-choice.js';
import {milkChoicePending} from './milk.js';
import {machineView} from './machines.js';
import {needsGuidance} from './station-guidance.js?v=merged-perf2';
import {createMatchaCloseup} from './matcha-closeup.js?v=merged-perf2';
import {createCoffeeCloseup} from './coffee-closeup.js?v=merged-perf2';
import {createSinkCloseup} from './sink-closeup.js?v=merged-perf2';
import {createMilkCloseup} from './milk-closeup.js?v=merged-perf2';
export function createStationCloseups(options){let currentType=null,currentId=null;const kitchen=options.state;options={...options,state:new Proxy(kitchen,{get(target,key){return currentId&&currentId!=='fridge'?machineView(kitchen,currentId)[key]:target[key]},set(target,key,value){if(currentId&&currentId!=='fridge')machineView(kitchen,currentId)[key]=value;else target[key]=value;return true}})};const coffee=createCoffeeCloseup(options),sink=createSinkCloseup(options),matcha=createMatchaCloseup(options),milk=createMilkCloseup(options),milkChoice=createMilkChoice(options);return{get machineId(){return currentId},get type(){return currentType},get active(){return coffee.active||sink.active||milk.active||milkChoice.active||matcha.active},get onboarding(){return this.active&&needsGuidance('context-v1-'+currentType)},get washing(){return sink.washing},open(type,id=type){currentType=type;currentId=id;if(type==='milk'&&milkChoicePending(options.state))return milkChoice.open();if(type==='fridge'||type==='milk')return milk.open(type);({coffee,sink,matcha}[type])?.open()},close(){if(milkChoice.active)milkChoice.close();if(coffee.active)coffee.close();if(sink.active)sink.close();if(milk.active)milk.close();if(matcha.active)matcha.close()}}}
