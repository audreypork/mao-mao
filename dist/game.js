import {applyCanvasFont,fontsReady} from './fonts.js?v=fonts1';
import {cash} from './money-format.js?v=ext1';
import {createExterminatorVisit,exterminatorDue,forgiveDebt,settleDebt,debtSellables} from './exterminator.js?v=ext5';
await fontsReady;
import {settleTray,swapTrayDrinks,isTrayCup} from './tray.js?v=tray-strict1';
import {createFrameGate} from './performance-budget.js?v=performance1';
import {createVibe} from './vibe.js?v=vibe1';
import {staffSpecies,staffRole} from './staff-roles.js?v=dog-staff1';
import {staffLook} from './staff-outfit.js?v=staff-outfit1';
import {COUNTER_TOP,COUNTER_CUP_Y,CABINET_HEIGHT,CABINET_CENTER,CHARACTER_RADIUS,CUSTOMER_LANE_X,clearOfFurniture} from './counter-dimensions.js?v=counter-height2';
import {renderStaffBlockage} from './staff-blockage.js?v=staff-access1';
import {createStaffRangeArt} from './staff-range-art.js?v=staff-access1';
import {grantMachineRewards} from './machine-rewards.js?v=gift-check1';
import {animateSteam,createSteam} from './drink-steam.js?v=barista-handoff1';
import {createRecipeBook} from './recipe-book.js?v=unlock-book5';
import {upgradeRecipe} from './recipe-levels.js?v=levels1';
import {catPortrait,catReadingPortrait,ratPortrait,dirtyCupPortrait} from './cat-portrait.js?v=lesson-card5';
import {setMugCat,startMugSteam} from './start-mug.js?v=mug1';
import {createShiftSummary} from './shift-summary.js?v=ching1';
import {createUnlockTracker,trackerFill,TRACKER_STOPS} from './unlock-tracker.js?v=unlock-track3';
import {deliverIceDispenser} from './ice-dispenser.js?v=gift-check1';
import {iceDispenserArt} from './ice-dispenser-art.js?v=soft1';
import {bestShiftProfit,shiftProfit} from './progression.js?v=goals200';
import {completedShifts} from './shifts.js?v=barista-handoff1';
import {createDaylight,restingDaylight,DAYLIGHT_TIMING} from './daylight.js?v=sunset4';
import {cupWipe,clipboardWipe,ESPRESSO} from './cup-wipe.js?v=cup6';
import {closeRecruitment,staffAccessProblems,recruitCandidates,hireBarista,assignStaff,removeStaff,sitOutStaff,confirmStaff,staffMembers,staffInKitchen,staffStations,staffPosition,staffWorkArea,staffCollisionPositions,startStaffShift,endStaffShift,tickStaff} from './staff.js?v=hot-milk2';
import {syncFridgeState} from './fridge.js?v=machine-rewards1';
import {renderMachineContents,createMachineTimers} from './machine-render.js?v=milk-first1';
import {migrateMachines,bindMachineAliases,machineView,forMachines} from './machines.js?v=buy-another3';
import {purchaseMachine,canAddMachine,resaleValue,machineCatalogue,affordableUpgrades} from './machine-shop.js?v=reno-rb';
import {createMachinePopover} from './machine-pop.js?v=pop9';
import {iceLessonHint,iceLessonPaused} from './ice-onboarding.js?v=on-order1';
import {nearbyDrinkFixture} from './fridge-interaction.js?v=barista-handoff1';
import {facingPiece} from './interaction-target.js?v=facing1';
import {createOnboardingCompletion} from './onboarding-completion.js?v=barista-handoff1';
import {startCoffeeLesson,coffeeLessonPaused,coffeeLessonHint} from './coffee-onboarding.js?v=rat-cleanup1';
import {createCountertopSync} from './countertop-sync.js?v=soft1';
import {disposeModel} from './scene-resources.js?v=barista-handoff1';
import {createSaveStore,consumeGameLaunch,queueGameLaunch} from './save-games.js?v=tray-park2';
import {createSaveMenu} from './save-menu.js?v=save-when1';
const saveStore=createSaveStore({getItem:key=>localStorage.getItem(key),setItem:(key,value)=>localStorage.setItem(key,value)});
// The page reloads to load a save; note where the title music is so the next page carries on from there (opening-screen.js).
function keepMusicPlaying(){const track=window.maoTitleTrack;try{if(track&&!track.paused)sessionStorage.setItem('mao-music-resume',JSON.stringify({time:track.currentTime,at:Date.now()}))}catch{}}
const launchRequest=consumeGameLaunch({getItem:key=>sessionStorage.getItem(key),removeItem:key=>sessionStorage.removeItem(key)},saveStore);
const savedGame=launchRequest?.game??null;
let saveMenu=null,gameStarted=false,changingGame=false;
import {isDrink,isHotDrink,drinkColor,drinkName} from './drinks.js?v=matcha-heart2';
import {tickAutoMatcha} from './matcha.js?v=milk-first1';
import {createWrongOrderWatch} from './wrong-order.js?v=3';
import {matchaLessonHint,matchaLessonPaused} from './matcha-onboarding.js?v=milk-first2';
import {milkLessonHint,milkLessonPaused} from './milk-onboarding.js?v=on-order1';
import {createPauseMenu,createAudioSliders,createKeyBindings} from './pause-menu.js?v=recipes1';
import {canonicalKey,keyText,keyFor,moveLabel,actionLabel,keyLabel,onKeysChange} from './controls.js?v=keys2';
let pauseMenu=null,recipeBook=null;
import {deliverFriendFridge} from './friend-gift.js?v=goals15';
import {needsGuidance,finishGuidance,guidanceSnapshot,restoreGuidance} from './station-guidance.js?v=barista-handoff1';
import {createPatienceTip,PATIENCE_TIP_KIND} from './patience-tip.js?v=2';
import {createLessonMarker} from './lesson-marker.js?v=6';
import {createCloseupGlow} from './closeup-glow.js?v=lesson1';
import {binTipHint,createBinTipClock} from './bin-tip.js?v=1';
import {createLessonCard,lessonGoal,lessonCardModel} from './lesson-card.js?v=bin-tip2';
import {customerOrderArt} from './customer-order-art.js?v=barista-handoff1';
import {orderDrinkPortrait} from './order-drink-portrait.js?v=order-bubble1';
import {createOrderRail} from './order-rail.js?v=rail2';
import {outputArt} from './station-output.js?v=barista-handoff1';
import {createPhone} from './phone.js?v=hot-milk2';
import {createHiringCelebration,createStaffPose,renderPlayerPaw} from './hiring-celebration.js?v=profile-first-frame1';
let phone=null,machinePop=null,exterminator=null;
import {createMatchaUnlock} from './matcha-unlock.js?v=unlock-book1';
let matchaUnlock=null,shiftSummary=null;
import {steerJoystick} from './joystick-steering.js?v=barista-handoff1';
import {createTouchControls} from './touch.js?v=barista-handoff1';
import {inventoryItems,kitchenReady} from './inventory.js?v=place-sell1';
import {trayArt} from './tray-art.js?v=on-brand6';
import {createPlacementReturn,afterUnlock,roomFor,noRoomMessage} from './placement-return.js?v=place-first1';
import {upgradePortrait} from './shop-art.js?v=soft1';
import {applyKitchenEdit,moveUpgradeVote,agreedUpgrade} from './cooperation.js?v=counter-front1';
import {cupVisualKey} from './network-performance.js?v=milk-first1';
import {moveCharacter,clearOfPlayer,findPlayerSpawn} from './player-movement.js?v=worker-counter-wages1';
import {createMultiplayer} from './multiplayer.js?v=tray-cups1-solo1';
import {MULTIPLAYER_ENABLED} from './features.js?v=solo1';
import {stationKey,stationPatch,applyStationPatch,clone,validPose,makeLease,acceptsLease,recoverHeldItem} from './multiplayer-state.js?v=tray-cups1';
import {useStation} from './station-actions.js?v=tray-strict1';
import {applyCatLook,cleanLook} from './cat-customisation.js?v=cat-customiser11';
let multiplayer=null,localStationType=null,guestLease=null,remoteLease=null;
import {createEmotes} from './emotes.js?v=flop-fix2';
import {createIdle} from './idle.js?v=idle2';
import {milkCarton,milkJug} from './milk-art.js?v=soft1';
import {softBox,softCyl,softSlab} from './soft-shapes.js?v=soft1';
import {tickAutoMilk,takeFridgeMilk} from './milk.js?v=hot-milk2';
import * as THREE from 'three';
import {gardenTree,gardenChair} from './garden-art.js?v=barista-handoff1';
import {createStationCloseups} from './closeups.js?v=hot-milk2';
import {isExitKey} from './closeup-x.js?v=x1';
import {createCafeAudio} from './audio.js?v=clock1';
import {createCatBarista,createDogBarista,createBusinessMouseCustomer} from './character-art.js?v=blink-open2';
import {initialCustomers,tickCustomers,customerMood,CUSTOMER_PATIENCE} from './customers.js?v=hot-milk2';
import {customerRoute,avoidCustomers,CUSTOMER_GAP} from './customer-paths.js?v=no-overlap1';
import {earningsTarget,nextRoundNumber,restartRound,roundDuration,initialRound,startRound,tickRound,resetRoundCups} from './rounds.js?v=tray-park1';
import {initialUpgrades,purchaseUpgrade,SHOP_SECTIONS,assignTray,settleTrayOwner} from './upgrades.js?v=tray2';
import {createShop} from './shop.js?v=tray2';
import {createCatCustomisation} from './cat-customisation.js?v=cat-customiser11';
import {createCafeNaming,cleanCafeName} from './cafe-name.js?v=cafe-name13';
let cafeName=cleanCafeName(savedGame?.cafeName).trim();const cafeNaming=createCafeNaming({onCancel:()=>{gameStarted=false;clearInput();window.maoOpening.show()}});
let catCustomisation=null,touchControls=null;
const upgrades={...initialUpgrades(),...savedGame?.upgrades};let shop=null,dashRemaining=0,dashCooldown=0,dashX=0,dashZ=0;
const round=savedGame?.round??initialRound();round.target=earningsTarget(round.number||1);round.remaining=Math.min(90,round.remaining);
// Unlock tracker: the best profit it last showed, so the end-of-shift card can run the bar from there (old saves start where they are).
round.trackerSeen??=savedGame?.round?bestShiftProfit(round):0;
const unlockTracker=createUnlockTracker();unlockTracker.element.hidden=true;document.body.append(unlockTracker.element);let trackerAnimating=false;
import {coffeeSlots,sinkSlots,washTimerKey,initialStations,rotateCounterContents,availableStationCounters,stationAt,stationPlacement,moveStation,snapStationsToCounters,tickCoffee,tickAutoSink} from './stations.js?v=milk-first1';
import {stationArt} from './station-art.js?v=mystery-cup1';
import {createCupDirt} from './cup-model.js?v=mystery-cup1';
import {setKitchenExpanded,GRID,FOOTPRINT,CUSTOMER_ENTRY,clearDoorway,centerOf,clampedTileAt,kitchenTileAt,initialLayout,validatePlacement,movePiece,rotatePiece,fridgeBlockers,collisionBounds} from './layout.js?v=reno-rb';
const $=id=>document.getElementById(id), canvas=$('world');
const cafeAudio=createCafeAudio($('soundBtn'));
// Title music plays until the player leaves the opening screen; a resumed launch skips straight to the café.
if(!launchRequest){cafeAudio.setTitleScreen(true);$('loading')?.addEventListener('keydown',()=>cafeAudio.start())}
const lessonMarker=createLessonMarker(),lessonCard=createLessonCard(),kitchenTipCard=createLessonCard(),lessonGlow=createCloseupGlow(THREE);
// The lesson's current step sits right under the top-centre clock / TRAINING label (auds, Dec 11).
$('roundClock').append(lessonCard.element);lessonCard.element.classList.add('under-clock');
const patienceTip=createPatienceTip({isSeen:()=>!needsGuidance(PATIENCE_TIP_KIND),markSeen:()=>finishGuidance(PATIENCE_TIP_KIND)});
const onboardingCompletion=createOnboardingCompletion({notice:$('onboardingComplete'),clock:$('roundClock'),isSeen:()=>!needsGuidance('onboarding-complete'),markSeen:()=>finishGuidance('onboarding-complete')});
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'default'});
renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.25));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.35;
// Soft contact shadows + a gentle colour grade on the café view (auds, Dec 12).
const vibe=createVibe({THREE,renderer,preset:'gentle'});
const scene=new THREE.Scene();scene.background=new THREE.Color('#e6d3ba');scene.fog=new THREE.Fog('#e6d3ba',35,70);
const overheadCamera=new THREE.OrthographicCamera(-10,10,10,-10,.1,100);
const eyeCamera=new THREE.PerspectiveCamera(72,innerWidth/innerHeight,.04,100);
scene.add(eyeCamera);
let camera=overheadCamera,emotes=null;
const firstPerson={enabled:true,yaw:0,pitch:-.18,...savedGame?.camera};
// Reveal the whole cat during an emote, keeping the preferred view for afterwards.
// Stay overhead while the morning light comes up after Start, then drop into the cat's eyes.
function inFirstPerson(){return firstPerson.enabled&&round.phase==='playing'&&!edit.active&&!emotes?.active&&!morningRising()}
function morningRising(){return timeOfDay.animating&&timeOfDay.target==='day'}
function updateViewMode(){
 if((mouseLook.active||mouseLook.fallback)&&!canMouseLook())releaseMouseLook();
 const active=inFirstPerson();camera=active?eyeCamera:overheadCamera;roomEnclosure.visible=active;
 actor.visible=shadow.visible=!active;
 document.body.classList.toggle('first-person',active);
 if(active){eyeCamera.position.set(player.x,1.85,player.z);eyeCamera.rotation.set(firstPerson.pitch,firstPerson.yaw,0,'YXZ');eyeCamera.updateMatrixWorld();player.angle=firstPerson.yaw+Math.PI}
 for(const cup of cupModels){if(!cup.userData.held)continue;const parent=active?eyeCamera:actor;if(cup.parent!==parent)parent.add(cup);cup.position.set(...(active?[.32,-.48,-.72]:[0,.70,.40]));cup.rotation.set(0,0,0)}
}

const view={yaw:.68,pitch:.74,zoom:1,target:new THREE.Vector3(-1.25,.25,0)};
let viewport={width:innerWidth,height:innerHeight},ready=false,time=0,last=performance.now(),walkTime=0;
const mats={};
function mat(name,color,roughness=.8,metalness=0){return mats[name]??=(new THREE.MeshStandardMaterial({color,roughness,metalness}))}
const M={cream:mat('cream','#f5e9cb'),wall:mat('wall','#edcc9f'),trim:mat('trim','#bf885d'),wood:mat('wood','#bc794d'),woodDark:mat('woodDark','#79513b'),olive:mat('olive','#668571'),oliveDark:mat('oliveDark','#466859'),oliveLight:mat('oliveLight','#89a08a'),brass:mat('brass','#cba66a',.3,.65),red:mat('red','#953f38',.37),redDark:mat('redDark','#622e2c'),chrome:mat('chrome','#babdb3',.24,.72),black:mat('black','#333f3b'),tile:mat('tile','#f6ead3'),tile2:mat('tile2','#e5c9a6'),green:mat('green','#809c43'),leaf:mat('leaf','#466943'),terracotta:mat('terracotta','#b9674b'),white:mat('white','#ffefcf'),glass:mat('glass','#b4d9d1',.25),coffee:mat('coffee','#563321'),skin:mat('skin','#e6aa7f'),hair:mat('hair','#63402f'),shirt:mat('shirt','#f9e8c8'),apron:mat('apron','#647f9b'),shoe:mat('shoe','#654f3e')};
const counterPaint={main:M.olive.clone(),dark:M.oliveDark.clone()};
const colliders=[];
const layout=savedGame?.layout??initialLayout({unplaced:true}),furniture=new Map();clearDoorway(layout);
// auds (Dec 11, playtest): every counter starts in the kitchen; setup is only the tools.
let inventoryDrag=false,freeInventoryPosition=null;
let purchasePlacement=false,inventoryPointer=null;
const placementReturn=createPlacementReturn();
// Stations snap to the front of the counter they sit on, so they never rotate on their own.
const STATION_FACING_MESSAGE='Stations face the front of their counter. Rotate the counter to turn them.';
const edit={stationRotation:null,selectedStation:null,station:null,active:false,selected:null,dragging:false,candidate:null,offset:null};
function box(w,h,d,m,x=0,y=0,z=0,parent=scene){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh}
function cylinder(rt,rb,h,m,x=0,y=0,z=0,parent=scene,n=24){const mesh=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,n),m);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh}
function torus(r,t,m,x,y,z,parent=scene,arc=Math.PI*2){const mesh=new THREE.Mesh(new THREE.TorusGeometry(r,t,8,32,arc),m);mesh.position.set(x,y,z);mesh.castShadow=true;parent.add(mesh);return mesh}
function group(x=0,y=0,z=0,parent=scene){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g}
function pipe(points,r,m,parent=scene){const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));const mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,20,r,8,false),m);mesh.castShadow=true;parent.add(mesh);return mesh}
function label(text,size,color='#79513b',kind='heading',px=70){const c=document.createElement('canvas');c.width=768;c.height=192;const g=c.getContext('2d');g.fillStyle=color;applyCanvasFont(g,kind,px);g.textAlign='center';g.textBaseline='middle';g.fillText(text,384,98);const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;const mesh=new THREE.Mesh(new THREE.PlaneGeometry(size,size/4),new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}));return mesh}
const hemiLight=new THREE.HemisphereLight('#fff5da','#9d7960',2.4);scene.add(hemiLight);const sun=new THREE.DirectionalLight('#fff2cf',4);sun.position.set(-3,12,7);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:.1,far:35});sun.shadow.normalBias=.035;sun.shadow.bias=-.0001;sun.shadow.radius=4;scene.add(sun);const fill=new THREE.DirectionalLight('#d5e5dc',1.2);fill.position.set(7,6,-2);scene.add(fill);
// Sunset after a shift, a quick night when Start is pressed, then morning (auds, Dec 12).
const timeOfDay=createDaylight({THREE,scene,renderer,hemi:hemiLight,sun,fill,lampAt:[0,3.2,0]});timeOfDay.set(restingDaylight(round.phase,completedShifts(round)));let nightFalling=false,nightDone=false;
// A cutaway room built from actual 3D surfaces. All counters share collision bounds.
// The floor slab runs under the left and back walls and stops flush with the tiles at the front and right.
const WALL=.18,ROOM_W=GRID.columns*GRID.size,ROOM_D=GRID.rows*GRID.size,OUTER_W=ROOM_W+2*WALL,OUTER_D=ROOM_D+2*WALL,FRAME_W=ROOM_W+WALL,FRAME_D=ROOM_D+WALL,FRAME_X=GRID.minX-WALL+FRAME_W/2,FRAME_Z=GRID.minZ-WALL+FRAME_D/2,LEFT_WALL_X=GRID.minX-WALL/2,BACK_WALL_Z=GRID.minZ-WALL/2,FRONT_WALL_Z=GRID.minZ+ROOM_D+WALL/2,RIGHT_WALL_X=GRID.minX+ROOM_W+WALL/2,WALK_EDGE=.07;
timeOfDay.ground(box(200,.1,200,mat('ground','#e6d3ba'),0,-.67,0).material);const SLAB_BOTTOM=-.17,floorSlab=box(ROOM_W,.2,ROOM_D,M.wood,0,-.07,0),floorBase=box(ROOM_W-.02,.1,ROOM_D-.02,M.cream,0,.02,0);
for(let column=0;column<GRID.columns;column++)for(let row=0;row<GRID.rows;row++){const c=centerOf(column,row);box(GRID.size,.022,GRID.size,(column+row)%2?M.tile:M.tile2,c.x,.082,c.z)}
const tileHighlight=new THREE.Mesh(new THREE.PlaneGeometry(GRID.size-.04,GRID.size-.04),new THREE.MeshBasicMaterial({color:'#718f67',transparent:true,opacity:.45,side:THREE.DoubleSide,depthTest:false,depthWrite:false}));tileHighlight.rotation.x=-Math.PI/2;tileHighlight.renderOrder=3;tileHighlight.visible=false;scene.add(tileHighlight);
// Real geometry gives the selection a reliable thickness on every browser.
const selectionOutline=new THREE.Group();selectionOutline.visible=false;scene.add(selectionOutline);
const selectionEdges=new THREE.EdgesGeometry(new THREE.BoxGeometry(FOOTPRINT,1.15,FOOTPRINT));
const edgePositions=selectionEdges.attributes.position;
const selectionHalo=new THREE.MeshBasicMaterial({color:'#ffffff',depthTest:false,depthWrite:false,toneMapped:false});
const selectionBlue=new THREE.MeshBasicMaterial({color:'#168be0',depthTest:false,depthWrite:false,toneMapped:false});
for(let i=0;i<edgePositions.count;i+=2){const a=new THREE.Vector3().fromBufferAttribute(edgePositions,i),b=new THREE.Vector3().fromBufferAttribute(edgePositions,i+1),direction=new THREE.Vector3().subVectors(b,a),middle=new THREE.Vector3().addVectors(a,b).multiplyScalar(.5);
 for(const [radius,material,order] of [[.032,selectionHalo,4],[.019,selectionBlue,5]]){const edge=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,direction.length(),8),material);edge.position.copy(middle);edge.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),direction.clone().normalize());edge.renderOrder=order;selectionOutline.add(edge)}}
selectionEdges.dispose();


// Rounded walls: one soft-edged piece per wall, with the free top corner curved down
// and real openings cut for the window and the order hatches. Faces use the wall
// colour; the rounded rim (top, ends, bevels) uses the rim colour.
const WALL_STYLE={radius:.4,bevel:.05,rim:'#bf885d'};
const WALL_H=2.85,WINDOW_OPENING={x0:-1.3,x1:1.3,y0:1.55,y1:2.55},HATCH_TOP=2.05,HATCH_HALF=.715,HATCH_CENTERS=[centerOf(CUSTOMER_ENTRY.column,CUSTOMER_ENTRY.row).z,1.55];
const wallMaterials=[M.wall,mat('wallRim',WALL_STYLE.rim)];
function roundedWallGeometry(length,openings){
 const {radius,bevel:b}=WALL_STYLE,r=Math.min(radius,length/2,WALL_H/2),shape=new THREE.Shape();
 shape.moveTo(b,SLAB_BOTTOM+b);shape.lineTo(length-b,SLAB_BOTTOM+b);shape.lineTo(length-b,WALL_H-r);
 shape.absarc(length-r,WALL_H-r,r-b,0,Math.PI/2,false);shape.lineTo(b,WALL_H-b);shape.lineTo(b,SLAB_BOTTOM+b);
 for(const o of openings){const hole=new THREE.Path(),half=(o.u1-o.u0)/2;hole.moveTo(o.u0-b,o.v0-b);
  if(o.round){const r=o.round+b;hole.moveTo(o.u0-b+r,o.v0-b);hole.absarc(o.u0-b+r,o.v0-b+r,r,-Math.PI/2,-Math.PI,true);hole.lineTo(o.u0-b,o.v1+b-r);hole.absarc(o.u0-b+r,o.v1+b-r,r,Math.PI,Math.PI/2,true);hole.lineTo(o.u1+b-r,o.v1+b);hole.absarc(o.u1+b-r,o.v1+b-r,r,Math.PI/2,0,true);hole.lineTo(o.u1+b,o.v0-b+r);hole.absarc(o.u1+b-r,o.v0-b+r,r,0,-Math.PI/2,true);shape.holes.push(hole);continue}
  if(o.arch){hole.lineTo(o.u0-b,o.v1-half);hole.absarc(o.u0+half,o.v1-half,half+b,Math.PI,0,true)}else{hole.lineTo(o.u0-b,o.v1+b);hole.lineTo(o.u1+b,o.v1+b)}
  hole.lineTo(o.u1+b,o.v0-b);hole.lineTo(o.u0-b,o.v0-b);shape.holes.push(hole)}
 return new THREE.ExtrudeGeometry(shape,{depth:WALL-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:4,curveSegments:24});
}
function wallMesh(geometry){const mesh=new THREE.Mesh(geometry,wallMaterials);mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh);return mesh}
// Back wall: from the left wall's outer face to the right edge of the tiles.
const backWallStart=GRID.minX-WALL;
function backWallGeometry(){return roundedWallGeometry(GRID.minX+GRID.columns*GRID.size-backWallStart,[{u0:WINDOW_OPENING.x0-backWallStart,u1:WINDOW_OPENING.x1-backWallStart,v0:WINDOW_OPENING.y0,v1:WINDOW_OPENING.y1}])}
const backWall=wallMesh(backWallGeometry());backWall.position.set(backWallStart,0,BACK_WALL_Z-WALL/2+WALL_STYLE.bevel);
// Left wall: from the back wall's outer face to the front edge of the tiles; C1 serving opening.
const leftWallStart=GRID.minZ-WALL;
// The garden door sits between the returns hatch and the front corner.
const GARDEN_DOOR={z0:2.45,z1:3.5,top:2.2,floor:.093};
function leftWallGeometry(){return roundedWallGeometry(GRID.minZ+GRID.rows*GRID.size-leftWallStart,[{u0:HATCH_CENTERS[0]-HATCH_HALF-leftWallStart,u1:HATCH_CENTERS[1]+HATCH_HALF-leftWallStart,v0:COUNTER_TOP-.105,v1:HATCH_TOP},{u0:GARDEN_DOOR.z0-leftWallStart,u1:GARDEN_DOOR.z1-leftWallStart,v0:GARDEN_DOOR.floor+WALL_STYLE.bevel,v1:GARDEN_DOOR.top,arch:true}])}
const leftWall=wallMesh(leftWallGeometry());
leftWall.rotation.y=-Math.PI/2;leftWall.position.set(LEFT_WALL_X+WALL/2-WALL_STYLE.bevel,0,leftWallStart);
// Arched garden door, hinged at its front edge. Locked (closed, padlock) until a Garden upgrade is bought.
const gardenDoor=group(LEFT_WALL_X,GARDEN_DOOR.floor,GARDEN_DOOR.z1);
{const w=GARDEN_DOOR.z1-GARDEN_DOOR.z0-.03,h=GARDEN_DOOR.top-GARDEN_DOOR.floor-.015,shape=new THREE.Shape();
 shape.moveTo(0,0);shape.lineTo(w,0);shape.lineTo(w,h-w/2);shape.absarc(w/2,h-w/2,w/2,0,Math.PI,false);shape.lineTo(0,0);
 const panel=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:.04,bevelEnabled:true,bevelThickness:.012,bevelSize:.012,bevelSegments:3,curveSegments:24}),M.olive);
 panel.castShadow=panel.receiveShadow=true;panel.rotation.y=Math.PI/2;panel.position.set(WALL/2-.06,0,-.015);gardenDoor.add(panel);
 for(const x of [WALL/2+.04,-.02]){const knob=new THREE.Mesh(new THREE.SphereGeometry(.035,16,12),M.brass);knob.position.set(x,.95,-w+.11);gardenDoor.add(knob)}
 const lock=group(WALL/2+.05,.78,-w+.11,gardenDoor);box(.03,.11,.1,M.brass,0,0,0,lock);torus(.035,.011,M.chrome,0,.07,0,lock).rotation.y=Math.PI/2;gardenDoor.userData.lock=lock}
function syncGardenDoor(){const open=!!(upgrades.gardenExpansion||upgrades.gardenSeating||upgrades.gardenTrees);gardenDoor.rotation.y=open?1.25:0;gardenDoor.userData.lock.visible=!open}
// Every furniture piece occupies one square. Two drawers identify a counter module.
// Soft rounded counters (like the station close-ups). syncCountertops calls reshape so joined sides stay flush and seamless.
function buildCounter(){const g=group();g.userData.cabinet=box(1.46,CABINET_HEIGHT,1.40,counterPaint.main,0,CABINET_CENTER,0,g);g.userData.top=box(1.49,.13,1.49,M.cream,0,COUNTER_TOP-.065,0,g);g.userData.base=softPart(1.32,.12,1.32,counterPaint.dark,0,.16,0,g,.03);
 for(const oldY of [.43,.79]){const ratio=CABINET_HEIGHT/.91,y=.105+(oldY-.105)*ratio;softPart(1.37,.33*ratio,.03,counterPaint.dark,0,y,.707,g,.025);softPart(1.31,.275*ratio,.03,counterPaint.main,0,y,.727,g,.025);softPart(.34,.045,.06,M.brass,0,y+.058*ratio,.751,g,.02)}
 g.userData.reshape=({left,right,back,front,joined})=>{const {top,cabinet}=g.userData;
  top.geometry.dispose();top.geometry=softSlab(THREE,-left,right,-back,front,.13,.035,.12,joined);top.position.set(0,top.position.y,0);top.scale.set(1,1,1);
  // Same inset on every open side, so counters turned different ways still line up flush (auds, Dec 12: seam between cupboards).
  const side=(j,v,inset)=>j?v:inset;
  cabinet.geometry.dispose();cabinet.geometry=softSlab(THREE,-side(joined.left,left,.70),side(joined.right,right,.70),-side(joined.back,back,.70),side(joined.front,front,.70),CABINET_HEIGHT,.03,.08,joined);cabinet.position.set(0,cabinet.position.y,0);cabinet.scale.set(1,1,1);
  // The dark plinth runs on under joined neighbours too, so there's no notch at the floor.
  const {base}=g.userData;base.geometry.dispose();base.geometry=softSlab(THREE,-side(joined.left,left,.66),side(joined.right,right,.66),-side(joined.back,back,.66),side(joined.front,front,.66),.12,.03,.05,joined)};
 g.userData.reshape({left:.745,right:.745,back:.745,front:.745,joined:{}});
 return g;
}
function buildOrderCounter(id){const g=group(),out=id==='order-counter',paint=out?M.olive:mat('returnTerracotta','#b96e52');softPart(1.40,COUNTER_TOP-.235,.65,paint,0,(COUNTER_TOP-.025)/2,-.375,g,.06);softPart(1.49,.13,.745,M.cream,0,COUNTER_TOP-.065,-.375,g,.07);softPart(1.32,.12,.59,out?M.oliveDark:M.woodDark,0,.16,-.375,g,.03);return g}
// Swap a box's geometry for a soft rounded one.
function softPart(w,h,d,m,x,y,z,parent,r){const o=box(w,h,d,m,x,y,z,parent);o.geometry.dispose();o.geometry=softBox(THREE,w,h,d,r);return o}
// Rounded fridge to match the close-up (milk-closeup.js): soft cream body, small freezer door over the big door, brass handles.
function buildFridge(){const g=group();softPart(1.41,2.16,1.34,M.cream,0,1.17,-.025,g,.12);softPart(1.27,.6,.08,M.white,0,1.88,.65,g,.05);softPart(1.27,1.36,.08,M.white,0,.86,.65,g,.05);softPart(.07,.32,.08,M.brass,.48,1.74,.72,g,.03);softPart(.07,.6,.08,M.brass,.48,1.2,.72,g,.03);return g}
// Soft rounded bin: rounded base and rim edges, rounded pedal.
function softRound(r1,r2,h,m,x,y,z,parent,r){const o=cylinder(r1,r2,h,m,x,y,z,parent);o.geometry.dispose();o.geometry=softCyl(THREE,r1,r2,h,r);return o}
function buildBin(){const g=group();const enamel=mat('binEnamel','#526b79',.48);softRound(.40,.33,.73,enamel,0,.48,0,g,.06);softRound(.425,.425,.07,M.chrome,0,.87,0,g,.03);cylinder(.34,.34,.012,M.black,0,.912,0,g,40);torus(.38,.035,enamel,0,.925,0,g).rotation.x=Math.PI/2;softPart(.24,.06,.12,M.chrome,0,.18,.34,g,.03);return g}
for(const piece of layout){const model=piece.kind==='bin'?buildBin():piece.kind==='fridge'?buildFridge():piece.kind==='ice-dispenser'?iceDispenserArt({group,box,label,M}):piece.kind==='order-counter'?buildOrderCounter(piece.id):buildCounter();model.userData.pieceId=piece.id;model.traverse(child=>child.userData.pieceId=piece.id);furniture.set(piece.id,model)}
// Extend only joined edges to the grid midpoint. Outer edges keep their overhang.
const syncCounterModels=createCountertopSync();
function syncCountertops(){syncCounterModels(layout.filter(p=>p.kind==='counter'&&!p.stored).map(p=>furniture.get(p.id)),GRID.size)}
// Temporary per-mesh material overrides never modify shared kitchen materials.
const conflictMaterials=new Map();
const conflictMaterial=new THREE.MeshStandardMaterial({color:'#c54d45',roughness:.65,emissive:'#631911',emissiveIntensity:.16});
function clearPlacementConflicts(){for(const [mesh,material] of conflictMaterials)mesh.material=material;conflictMaterials.clear()}
function highlightPlacementConflicts(column,row,reason){clearPlacementConflicts();const candidate=layout.map(p=>p.id===edit.selected?{...p,...edit.candidate,column,row}:p);const ids=fridgeBlockers(candidate);if(reason&&!ids.length)ids.push(edit.selected);for(const id of ids){furniture.get(id)?.traverse(mesh=>{if(mesh.isMesh&&!mesh.userData.keepColor){conflictMaterials.set(mesh,mesh.material);mesh.material=conflictMaterial}})}}
function syncFurniture(){clearPlacementConflicts();for(const piece of layout){const p=centerOf(piece.column,piece.row),model=furniture.get(piece.id);model.visible=!piece.stored;model.position.set(p.x,0,p.z);model.rotation.y=piece.rotation*Math.PI/2}colliders.splice(0,colliders.length,...collisionBounds(layout));updateSelection()}
function updateSelection(){const p=layout.find(p=>p.id===edit.selected);selectionOutline.visible=edit.active&&!!p;if(p){const c=centerOf(p.column,p.row);selectionOutline.position.set(c.x,p.kind==='fridge'?1.15:p.kind==='bin'?.52:(COUNTER_TOP+.10)/2,c.z);selectionOutline.scale.set(p.kind==='bin'?.60:1,p.kind==='fridge'?1.94:p.kind==='bin'?.78:(COUNTER_TOP-.10)/1.15,p.kind==='bin'?.60:1)}$('rotatePiece').hidden=!edit.active||!!edit.selectedStation||!['fridge','ice-dispenser','counter','bin'].includes(p?.kind);if(edit.active&&edit.selectedStation)outlineSelectedStation()}

syncFurniture();
// Complete the room at eye level; keep the cutaway when viewing the layout overhead.
const roomEnclosure=group();roomEnclosure.visible=false;
const frontRoomWall=box(OUTER_W,2.85,WALL,M.wall,0,1.47,FRONT_WALL_Z,roomEnclosure);
const rightRoomWall=box(WALL,2.85,OUTER_D,M.wall,RIGHT_WALL_X,1.47,0,roomEnclosure);
const frontRoomCornice=box(OUTER_W,.16,.25,M.trim,0,2.91,FRONT_WALL_Z,roomEnclosure);
const rightRoomCornice=box(.25,.16,OUTER_D,M.trim,RIGHT_WALL_X,2.91,0,roomEnclosure);
const roomCeiling=box(OUTER_W,.12,OUTER_D,new THREE.MeshBasicMaterial({color:'#e6d6b8'}),0,3.05,0,roomEnclosure);
// Preserve the soft café lighting rather than blocking the scene's sun with the ceiling.
roomCeiling.castShadow=false;
function resizeEnclosure(){const extra=(GRID.columns-6)*GRID.size,extraZ=(GRID.rows-5)*GRID.size;
 for(const [mesh,width] of [[frontRoomWall,OUTER_W],[frontRoomCornice,OUTER_W],[roomCeiling,OUTER_W]]){mesh.scale.x=(width+extra)/width;mesh.position.x=extra/2}
 frontRoomWall.position.z=frontRoomCornice.position.z=FRONT_WALL_Z+extraZ;
 for(const mesh of [rightRoomWall,rightRoomCornice,roomCeiling]){mesh.scale.z=(OUTER_D+extraZ)/OUTER_D;mesh.position.z=extraZ/2}
 rightRoomWall.position.x=rightRoomCornice.position.x=RIGHT_WALL_X+extra;
}

// The C1 service hatch faces the customer side of the left wall.
const orderZ=centerOf(CUSTOMER_ENTRY.column,CUSTOMER_ENTRY.row).z;
const hatchWood=mat('hatchWood','#d9a473');
const hatch=group(LEFT_WALL_X,0,orderZ);hatch.rotation.y=Math.PI/2;
for(const x of [-HATCH_HALF+.0425,HATCH_HALF-.0425])box(.085,HATCH_TOP+.06-COUNTER_TOP,.27,hatchWood,x,(HATCH_TOP-.06+COUNTER_TOP)/2,0,hatch);
box(2*HATCH_HALF+.04,.09,.27,hatchWood,0,HATCH_TOP,0,hatch);
box(2*HATCH_HALF+.08,.40,.08,M.cream,0,HATCH_TOP+.1,WALL/2+.04,hatch);const orderSign=label('ORDER',2*HATCH_HALF+.02,'#294635','heading',160);orderSign.position.set(0,HATCH_TOP+.1,WALL/2+.085);orderSign.material.toneMapped=false;hatch.add(orderSign);
box(2*HATCH_HALF+.1,.12,.62,M.cream,0,COUNTER_TOP-.06,0,hatch);
// A five-row, two-column lawn, reserved for future outdoor upgrades.
const outdoor={rows:5,columns:3,size:GRID.size,minX:GRID.minX-WALL-3*GRID.size,minZ:GRID.minZ};
const gardenModels=group();
let renderedGardenShape=null;
function rebuildGarden(){
 const shape=JSON.stringify([upgrades.gardenExpansion,upgrades.gardenTrees,upgrades.gardenSeating,GRID.minX,GRID.minZ,GRID.size,GRID.rows]);
 if(shape===renderedGardenShape)return;
 renderedGardenShape=shape;
 const sharedMaterials=new Set(Object.values(mats));
 for(const child of [...gardenModels.children])disposeModel(child,sharedMaterials);
 outdoor.columns=upgrades.gardenExpansion?5:3; // 3 wide so rats coming and going can pass each other clear of the treesoutdoor.minX=GRID.minX-WALL-outdoor.columns*GRID.size;
 const width=outdoor.columns*GRID.size,cx=outdoor.minX+width/2;
 // Same thickness as the room slab and the same depth as the left wall, so both ends line up.
 const depth=FRAME_D+(GRID.rows-5)*GRID.size;
 box(width,.2,depth,mat('grassEdge','#6d854a'),cx,-.07,GRID.minZ-WALL+depth/2,gardenModels);
 for(let r=0;r<GRID.rows;r++)for(let c=0;c<outdoor.columns;c++)box(1.55,.045,depth/GRID.rows,mat('lawn'+((r+c)%2),(r+c)%2?'#a2b877':'#9db372'),outdoor.minX+(c+.5)*1.55,.065,GRID.minZ-WALL+(r+.5)*depth/GRID.rows,gardenModels);
 for(const [x,z] of (upgrades.gardenTrees?[[.6,-2.95],[.6,2.95],[1.8,-2.95],[.55,1.95]]:[[.7,-2.95],[.7,2.95]])){const tree=gardenTree();tree.position.set(outdoor.minX+x,0,z);gardenModels.add(tree)}
 if(upgrades.gardenSeating)for(let i=0;i<4;i++){const chair=gardenChair();chair.position.set(outdoor.minX+.70,0,-1.8+i*.95);chair.rotation.y=Math.PI/2;gardenModels.add(chair)}
}
rebuildGarden();syncGardenDoor();
function expandKitchen(){
 if(GRID.columns>6)return;setKitchenExpanded(true);resizeEnclosure();const extra=(GRID.columns-6)*GRID.size,extraZ=(GRID.rows-5)*GRID.size;
 for(const [mesh,width,depth] of [[floorBase,ROOM_W-.02,ROOM_D-.02],[floorSlab,ROOM_W,ROOM_D]]){mesh.scale.x=(width+extra)/width;mesh.position.x=extra/2;mesh.scale.z=(depth+extraZ)/depth;mesh.position.z=extraZ/2}
 backWall.geometry.dispose();backWall.geometry=backWallGeometry();leftWall.geometry.dispose();leftWall.geometry=leftWallGeometry();rebuildGarden();
 // Saves from the old 8-wide renovation can hold pieces in the 8th column: move each to the nearest open tile.
 for(const piece of layout)if(!piece.stored&&(piece.column>=GRID.columns||piece.row>=GRID.rows)){const tiles=[];for(let row=0;row<GRID.rows;row++)for(let column=0;column<GRID.columns;column++)tiles.push({column,row,d:Math.abs(column-piece.column)+Math.abs(row-piece.row)});tiles.sort((x,y)=>x.d-y.d);if(!tiles.some(t=>movePiece(layout,piece.id,t.column,t.row).ok))piece.stored=true}
 for(let column=0;column<GRID.columns;column++)for(let row=0;row<GRID.rows;row++)if(column>=6||row>=5){const c=centerOf(column,row);box(GRID.size,.022,GRID.size,(column+row)%2?M.tile:M.tile2,c.x,.082,c.z)}
}
const returnsHatch=group(LEFT_WALL_X,0,1.55);returnsHatch.rotation.y=Math.PI/2;
for(const x of [-HATCH_HALF+.0425,HATCH_HALF-.0425])box(.085,HATCH_TOP+.06-COUNTER_TOP,.27,hatchWood,x,(HATCH_TOP-.06+COUNTER_TOP)/2,0,returnsHatch);
box(2*HATCH_HALF+.04,.09,.27,hatchWood,0,HATCH_TOP,0,returnsHatch);box(2*HATCH_HALF+.1,.12,.62,M.cream,0,COUNTER_TOP-.06,0,returnsHatch);

// Shorter recessed window centered on the two middle grid columns.
const windowFrame=group(0,2.05,BACK_WALL_Z);
const recess=mat('windowRecess','#99704e');
for(const x of [-1.30,1.30]){box(.10,1.10,.28,recess,x,0,0,windowFrame);box(.065,1.065,.06,M.cream,x,0,.155,windowFrame)}
for(const y of [-.50,.50]){box(2.70,.10,.28,recess,0,y,0,windowFrame);box(2.66,.065,.06,M.cream,0,y,.155,windowFrame)}
box(.055,.96,.075,M.cream,0,0,.13,windowFrame);
box(2.81,.08,.37,M.cream,0,-.56,.085,windowFrame);
// A daylight gradient sits outside the opening and is visible through the glass.
const daylightCanvas=document.createElement('canvas');daylightCanvas.width=4;daylightCanvas.height=256;
const daylightContext=daylightCanvas.getContext('2d'),daylightGradient=daylightContext.createLinearGradient(0,0,0,256);
daylightGradient.addColorStop(0,'#a6cede');daylightGradient.addColorStop(.65,'#e6eee1');daylightGradient.addColorStop(1,'#bdcdb1');daylightContext.fillStyle=daylightGradient;daylightContext.fillRect(0,0,4,256);
const daylightTexture=new THREE.CanvasTexture(daylightCanvas);daylightTexture.colorSpace=THREE.SRGBColorSpace;
const daylight=new THREE.Mesh(new THREE.PlaneGeometry(2.62,1.02),new THREE.MeshBasicMaterial({map:daylightTexture}));daylight.position.set(0,0,-.18);windowFrame.add(daylight);timeOfDay.tint(daylight.material);
const windowGlass=new THREE.MeshPhysicalMaterial({color:'#e1f4f3',roughness:.07,metalness:0,transmission:.88,thickness:.035,ior:1.5,clearcoat:1,clearcoatRoughness:.06,side:THREE.DoubleSide});
for(const x of [-.646,.646]){const pane=new THREE.Mesh(new THREE.BoxGeometry(1.235,.90,.025),windowGlass);pane.position.set(x,0,.03);pane.castShadow=false;windowFrame.add(pane)}
// Small, solid latch on the frame instead of artificial diagonal shine strips.
box(.055,.15,.05,M.brass,.07,-.08,.19,windowFrame);
// Rounded character rigs share proportions while keeping humans distinct from the cat.
const barista=createCatBarista(),actor=barista.model,body=barista.body,limbs=barista.limbs,catTail=barista.tail;
emotes=createEmotes(barista);const idle=createIdle(barista);
actor.position.set(-.9,.10,2.53);scene.add(actor);
const shadow=new THREE.Mesh(new THREE.CircleGeometry(.29,32),new THREE.MeshBasicMaterial({color:'#443724',transparent:true,opacity:.11,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.105;scene.add(shadow);

const player={x:actor.position.x,z:actor.position.z,radius:.25,vx:0,vz:0,angle:0,...savedGame?.player};player.radius=CHARACTER_RADIUS;actor.position.set(player.x,.1,player.z);const keys=new Set();
function free(x,z,pad=player.radius){const edge=WALK_EDGE;if(x<GRID.minX+edge+pad||x>GRID.minX+GRID.columns*GRID.size-edge-pad||z<GRID.minZ+edge+pad||z>GRID.minZ+GRID.rows*GRID.size-edge-pad)return false;return clearOfFurniture(x,z,colliders,pad)}
function move(dx,dz){Object.assign(player,moveCharacter(player,dx,dz,free,[...(multiplayer?.connected?[remotePlayer]:[]),...staffCollisionPositions(countertops,layout,round.phase==='playing')]))}
function resetView(){view.zoom=1;resize()}
function updateCamera(){const camera=overheadCamera,d=20;camera.position.set(Math.sin(view.yaw)*Math.cos(view.pitch)*d,Math.sin(view.pitch)*d,Math.cos(view.yaw)*Math.cos(view.pitch)*d);camera.position.add(view.target);camera.lookAt(view.target)}
let rendererSizePending=true;
function resize(){const camera=overheadCamera;const rect=canvas.getBoundingClientRect();if(rect.width!==viewport.width||rect.height!==viewport.height)rendererSizePending=true;viewport={width:rect.width,height:rect.height};eyeCamera.aspect=viewport.width/viewport.height;eyeCamera.updateProjectionMatrix();const aspect=viewport.width/viewport.height;const added=(upgrades.kitchenExpansion?1:0)+(upgrades.gardenExpansion?1:0);view.target.x=-1.25+(upgrades.kitchenExpansion?.775:0)-(upgrades.gardenExpansion?1.55:0);view.target.z=upgrades.kitchenExpansion?.775:0;const half=Math.max(7.3+added*.9,(9.3+added*1.55)/aspect)/view.zoom;camera.left=-half*aspect;camera.right=half*aspect;camera.top=half;camera.bottom=-half;camera.updateProjectionMatrix();updateCamera()}
resize();window.addEventListener('resize',resize);
// ResizeObserver runs after animation frames. Defer buffer resizing until drawing
// so the browser never presents a cleared canvas during the inventory slide.
// The setup card floats over the right of the canvas; slide the kitchen left to stay centred in the open space.
let viewShift=0;
// auds (Dec 10): the room stays centred while the setup card is open, so the card reads as the thing to use.
function updateViewShift(){const target=0;viewShift=document.body.classList.contains('inventory-arrival')||Math.abs(target-viewShift)<.5?target:viewShift+(target-viewShift)*.2;if(viewShift>0)overheadCamera.setViewOffset(viewport.width,viewport.height,viewShift,0,viewport.width,viewport.height);else if(overheadCamera.view?.enabled)overheadCamera.clearViewOffset()}
function renderScene(){if(rendererSizePending){renderer.setSize(viewport.width,viewport.height,false);rendererSizePending=false}if(camera===overheadCamera)updateViewShift();vibe.render(scene,camera)}
new ResizeObserver(resize).observe(canvas);
const raycaster=new THREE.Raycaster(),plane=new THREE.Plane(new THREE.Vector3(0,1,0),-.10),pointer=new THREE.Vector2();let drag=null;
function floorPoint(clientX,clientY){const r=canvas.getBoundingClientRect();pointer.set((clientX-r.left)/r.width*2-1,-(clientY-r.top)/r.height*2+1);raycaster.setFromCamera(pointer,camera);const point=new THREE.Vector3();return raycaster.ray.intersectPlane(plane,point)}
function pickPiece(clientX,clientY){floorPoint(clientX,clientY);return raycaster.intersectObjects([...furniture.values()].filter(m=>m.visible),true)[0]?.object.userData.pieceId}
// Only round 0 shows the card, so a save loaded before the first shift (reload, Load) still teaches it.
let kitchenDragLearned=(savedGame?.round?.number??0)>0;
// Nothing already placed can be moved until every starter item is in; the "Move your counters" card unlocks it.
function firstSetupLocked(){return round.number===0&&!round.setupPlacementComplete}
const KITCHEN_TIP={goal:'Move your counters',text:'Drag them between shifts'};
function completeKitchenDrag(){cafeAudio.kitchenPlace();if(!kitchenDragLearned&&!inventoryOpen&&round.number===0&&kitchenReady(layout,countertops,round)){kitchenDragLearned=true;$('kitchenDragHint').hidden=true;kitchenTipCard.hide();cafeAudio.goalDone();updateRoundUI()}}
function kitchenTipPicture(){try{return{src:upgradePortrait({id:'counter'})}}catch{return null}}
function updateKitchenDragHint(){
 const hint=$('kitchenDragHint');hint.hidden=kitchenDragLearned||inventoryOpen||edit.dragging||!!edit.selected||!!edit.selectedStation||round.number!==0||!kitchenReady(layout,countertops,round)||!edit.active||!!phone?.active||!!shop?.active||!!catCustomisation?.active||!!pauseMenu?.active;
 if(hint.hidden){kitchenTipCard.hide();return}
 kitchenTipCard.show({...KITCHEN_TIP,picture:kitchenTipPicture()});placeKitchenTipCard();
}
// auds (Dec 10): the card sits on the floor just in front of the movable counter nearest your cat, so it reads as "move this one". Empty counters first, so the card never hides a machine.
function placeKitchenTipCard(){
 const card=kitchenTipCard.element;card.classList.add('beside-cat');
 const movable=layout.filter(p=>p.kind==='counter'&&!p.stored&&!p.fixed&&furniture.get(p.id)),empty=movable.filter(p=>!countertops.stations.some(st=>st.counter===p.id)),counters=empty.length?empty:movable;
 const near=counters.map(p=>({p,m:furniture.get(p.id)})).sort((a,b)=>Math.hypot(a.m.position.x-player.x,a.m.position.z-player.z)-Math.hypot(b.m.position.x-player.x,b.m.position.z-player.z))[0];
 const anchor=near?near.m.position:{x:player.x,y:0,z:player.z};
 const rect=canvas.getBoundingClientRect(),p=new THREE.Vector3(anchor.x,0,anchor.z+.9).project(camera);
 const x=rect.left+(p.x+1)*rect.width/2,y=rect.top+(1-p.y)*rect.height/2,w=card.offsetWidth,h=card.offsetHeight;
 const left=Math.max(16,Math.min(innerWidth-w-16,x-w/2)),top=Math.max(110,Math.min(innerHeight-h-140,y+10));
 card.style.left=left+'px';card.style.top=top+'px';
}
function updateMilkLessonHint(){
 const hint=$('milkLessonHint'),target=nearCounter(),station=countertops.stations.find(s=>s.counter===target?.id);
 const context={near:station?.type??station?.id??(target?.kind==='counter'?target?.id:target?.kind),extraHeld:remotePlayer.held};
 const step=coffeeLessonHint(countertops,context)??iceLessonHint(countertops,context)??milkLessonHint(countertops,{near:station?.type??station?.id??target?.kind,fridgeOpen:stationCloseups.type==='fridge'&&stationCloseups.active,extraHeld:remotePlayer.held})??matchaLessonHint(countertops,{near:station?.type??station?.id??target?.kind,fridgeOpen:stationCloseups.type==='fridge'&&stationCloseups.active})??(round.phase==='playing'?binTipHint(countertops,customers,{near:context.near,...binTipClock.tick(countertops,customers,performance.now())}):null);
 hint.hidden=!step||round.phase!=='playing'||edit.active||stationCloseups.active||!!phone?.active||!!shop?.active||!!catCustomisation?.active||!!pauseMenu?.active;
 if(!hint.hidden&&hint.textContent!==keyText(step.text))hint.textContent=keyText(step.text);
 updateLessonMarker(hint.hidden?null:step,context.near);
 const model=step?lessonCardModel(countertops,{near:context.near,moved:lessonMoved(),goal:lessonGoal(countertops),step}):null,id=model?.id??'';
 // The bin tip only ticks off when you actually used the bin (not when a Rat ends up ordering that drink).
 if(lessonLast.id&&id!==lessonLast.id&&(lessonLast.id!=='bin'||countertops.binLearned))lessonLast.pending={goal:keyText(lessonLast.title),text:'',picture:lessonLast.picture};
 if(model&&(id!==lessonLast.id||lessonLast.keys!==moveLabel()))lessonLast.picture=lessonCardPicture(model.picture);lessonLast.keys=moveLabel();lessonLast.id=id;if(model)lessonLast.title=model.title;
 if(lessonLast.pending&&round.phase==='playing'&&!edit.active&&!stationCloseups.active&&!phone?.active&&!shop?.active&&!catCustomisation?.active&&!pauseMenu?.active){lessonCard.complete(lessonLast.pending);cafeAudio.goalDone();lessonLast.pending=null}
 if(hint.hidden||!model){lessonCard.hide();return}lessonCard.show({goal:keyText(model.title),text:keyText(model.sub),picture:lessonLast.picture,stepPicture:model.id==='move'?{html:moveKeys(),wide:true}:null});
}
// The first card asks you to walk: it's done once you've moved a little (or picked something up).
function lessonMoved(){const lesson=countertops.coffeeLesson;if(!lesson||lesson.complete||lesson.moved)return true;lesson.start??={x:player.x,z:player.z};if(Math.hypot(player.x-lesson.start.x,player.z-lesson.start.z)>1.2||countertops.held)lesson.moved=true;return !!lesson.moved}
// The small picture beside the step line: the station/thing that step uses (the Rat for the window).
const lessonStepPictures=new Map();
function lessonStepPicture(target){if(!target||target==='counter')return null;const key=target==='order-counter'||target==='return-counter'?'rat':target;if(!lessonStepPictures.has(key))lessonStepPictures.set(key,lessonCardPicture(key));return lessonStepPictures.get(key)}
function lessonCardPicture(key){if(key==='wasd')return{html:wasdKeys()};if(key==='rat'){try{return{src:ratPortrait(0)}}catch{return null}}if(key==='dirty-cup'){try{return{src:dirtyCupPortrait()}}catch{return null}}return lessonPicture(key)}
// The goal the card last showed, so finishing it can tick it off (picture flips into a check, with a sound).
const binTipClock=createBinTipClock();
const lessonLast={id:'',title:'',picture:null,pending:null};
// Chunky keycaps that press down in turn, for the walking step.
// The "Move around" card's keys: big W/A/S/D caps with a little arrow under each letter (auds picked D, Dec 11).
const MOVE_ARROW=d=>`<i><svg viewBox="0 0 10 8" style="transform:rotate(${d}deg)"><path d="M5 0L10 8H0z" fill="currentColor"/></svg></i>`;
// Labels are the player's own move keys (controls.js).
function moveKeys(){return '<span class="move-keys">'+[['w','up',0],['a','left',-90],['s','down',180],['d','right',90]].map(([c,action,d])=>`<kbd class="k-${c}"><b>${actionLabel(action).replace(/[&<>"]/g,ch=>'&#'+ch.charCodeAt(0)+';')}</b>${MOVE_ARROW(d)}</kbd>`).join('')+'</span>'}
function wasdKeys(){const cap=(cls,action)=>`<kbd class="${cls}">${actionLabel(action).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';')}</kbd>`;return '<span class="wasd-keys">'+cap('k-w','up')+cap('k-a','left')+cap('k-s','down')+cap('k-d','right')+'</span>'}
// Shop portraits for stations; the serving windows show the drink from the order card.
function lessonPicture(target){if(!target||target==='counter')return null;if(target==='order-counter'||target==='return-counter')return{html:customerOrderArt(isDrink(countertops.held)?countertops.held:'coffee')};const machine=countertops.stations.find(m=>m.id===target||m.type===target);const id=machine?(machine.slots?(machine.type==='matcha'?'matcha':machine.type+(machine.level-1)):machine.id):target;try{return{src:upgradePortrait({id})}}catch{return null}}
// Points at the station the lesson hint names until the player is standing at it.
function lessonTargetPoint(target){if(!target||target==='counter')return null;const station=countertops.stations.find(s=>s.id===target||s.type===target);const piece=station?layout.find(p=>p.id===station.counter&&!p.stored):layout.find(p=>!p.stored&&p.id===target)??layout.find(p=>!p.stored&&p.kind===target);if(!piece)return null;const c=centerOf(piece.column,piece.row);if(piece.kind==='order-counter')c.x-=.375;return new THREE.Vector3(c.x,inFirstPerson()?1.85:2.1,c.z)}
// The thing to use glows (same golden glow as the close-ups); an edge arrow shows the way when it's off screen.
function lessonTargetModel(target){if(!target||target==='counter')return null;const station=countertops.stations.find(m=>m.id===target||m.type===target);if(station)return stationModels.get(station.id)??null;const piece=layout.find(p=>!p.stored&&p.id===target)??layout.find(p=>!p.stored&&p.kind===target);return piece?furniture.get(piece.id)??null:null}
function updateLessonMarker(step,near){const active=step&&step.target!==near;const model=active?lessonTargetModel(step.target):null;lessonGlow.update(model?[[model,.8]]:[],performance.now());const point=active?lessonTargetPoint(step.target):null;if(!point){lessonMarker.hide();return}point.project(camera);lessonMarker.show(point,canvas.getBoundingClientRect(),{edgeOnly:true,picture:lessonStepPicture(step.target)})}
function editMessage(message){$('arrangeMessage').textContent=message}
function placeSelected(column,row){if(!edit.active||!edit.selected)return false;const candidate=layout.map(p=>p.id===edit.selected?{...p,...edit.candidate}:p);const result=movePiece(candidate,edit.selected,column,row);if(!result.ok){editMessage(result.reason);syncFurniture();return false}const original=layout.find(p=>p.id===edit.selected),placed=candidate.find(p=>p.id===edit.selected);if(multiplayer?.role==='guest'){submitKitchenEdit({type:'piece',id:placed.id,column:placed.column,row:placed.row,rotation:placed.rotation});completeKitchenDrag();return true}rotateCounterContents(countertops,original.id,placed.rotation-original.rotation);Object.assign(original,placed);completeKitchenDrag();syncFurniture();editMessage('Drag counters and stations to rearrange your kitchen.');return true}
function previewHeldPiece(){const t=edit.candidate;if(!t)return;const candidate=layout.map(p=>p.id===edit.selected?{...p,...t}:p),piece=candidate.find(p=>p.id===edit.selected);const reason=validatePlacement(candidate,edit.selected,t.column,t.row),c=centerOf(t.column,t.row);tileHighlight.visible=true;tileHighlight.position.set(c.x,.116,c.z);tileHighlight.material.color.set(reason?'#b7614a':'#718f67');highlightPlacementConflicts(t.column,t.row,reason);const model=furniture.get(edit.selected);model.visible=true;model.position.set(c.x,.13,c.z);model.rotation.y=t.rotation*Math.PI/2;selectionOutline.position.set(c.x,(piece.kind==='fridge'?1.15:piece.kind==='bin'?.52:(COUNTER_TOP+.10)/2)+.13,c.z);editMessage(reason||(purchasePlacement?'Click to place in ':'Release to place in ')+String.fromCharCode(65+t.row)+(t.column+1)+'.')}

function cancelPieceDrag(){inventoryDrag=false;freeInventoryPosition=null;const heldPointer=inventoryPointer;inventoryPointer=null;if(heldPointer&&$('starterInventory').hasPointerCapture(heldPointer.id))$('starterInventory').releasePointerCapture(heldPointer.id);if(layout.find(p=>p.id===edit.selected)?.stored)edit.selected=null;if(countertops.stations.find(s=>s.id===edit.selectedStation)?.counter===null)edit.selectedStation=null;purchasePlacement=false;edit.stationRotation=null;edit.station=null;edit.dragging=false;edit.candidate=null;tileHighlight.visible=false;syncFurniture();drag=null;editMessage('Drag counters and stations to rearrange your kitchen.')}
let storageNoticeUntil=0,storageNoticeItem=null;
function storeSelectedItem(){
 if(!edit.active||round.phase==='playing')return;
 const id=edit.station??edit.selectedStation??edit.selected;if(!id)return;
 const result=planningCommand({command:'sell-item',id});
 if(!result.ok){$('itemStorageMessage').textContent=result.message;storageNoticeItem=id;storageNoticeUntil=performance.now()+3500;editMessage(result.message);return}
 cancelPieceDrag();edit.selected=null;edit.selectedStation=null;ensureNetworkModels();syncFurniture();syncStations();updateInventory();canvas.focus();
}
$('storePiece').onclick=storeSelectedItem;
function updateItemStorageControl(){
 const control=$('itemStorageControl'),message=$('itemStorageMessage');
 control.style.pointerEvents=edit.dragging?'none':'';
 const station=edit.station??edit.selectedStation,id=station??edit.selected;
 const piece=layout.find(p=>p.id===id),model=station?stationModels.get(station):furniture.get(id);
 control.hidden=!edit.active||!!phone?.active||!!shop?.active||!!catCustomisation?.active||!!pauseMenu?.active||!model?.visible||!!piece?.fixed;
 if(control.hidden)return;
 message.hidden=storageNoticeItem!==id||performance.now()>=storageNoticeUntil;
 // Both actions share one anchor above the selected item's top.
 const value=resaleValue(countertops.stations.find(s=>s.id===id)??piece);$('storePiece').textContent='Sell $'+value;$('storePiece').hidden=value<=0;
 $('rotatePiece').hidden=!!station||!['fridge','ice-dispenser','counter','bin'].includes(piece?.kind);
 model.updateWorldMatrix(true,false);
 const stationType=countertops.stations.find(m=>m.id===station)?.type??station;const height=station?(stationType==='coffee'?.87:stationType==='cups'?.40:.72):(piece?.kind==='counter'?1.25:piece?.kind==='bin'?1.1:2.3);
 const rect=canvas.getBoundingClientRect(),anchor=model.localToWorld(new THREE.Vector3(0,height,0)).project(camera);
 if(anchor.z< -1||anchor.z>1){control.hidden=true;return}
 const width=control.offsetWidth,heightPx=control.offsetHeight;
 control.style.left=Math.max(rect.left+8,Math.min(rect.right-width-8,rect.left+(anchor.x+1)*rect.width/2-width/2))+'px';
 control.style.top=Math.max(rect.top+8,Math.min(rect.bottom-heightPx-8,rect.top+(1-anchor.y)*rect.height/2-heightPx-8))+'px';
}
function rotateSelected(){if(edit.station||edit.active&&edit.selectedStation){editMessage(STATION_FACING_MESSAGE);canvas.focus();return}if(freeInventoryPosition){{freeInventoryPosition.rotation=(freeInventoryPosition.rotation+1)%4;furniture.get(edit.selected).rotation.y=freeInventoryPosition.rotation*Math.PI/2}return}const p=layout.find(p=>p.id===edit.selected);if(!edit.active||edit.station||!['fridge','ice-dispenser','counter','bin'].includes(p?.kind))return;if(edit.dragging){const t=edit.candidate||{column:p.column,row:p.row,rotation:p.rotation};edit.candidate={...t,rotation:(t.rotation+1)%4};drag.moved=true;previewHeldPiece();return}if(multiplayer?.role==='guest'){submitKitchenEdit({type:'piece',id:p.id,column:p.column,row:p.row,rotation:(p.rotation+1)%4});return}const result=rotatePiece(layout,p.id);if(!result.ok){editMessage(result.reason);canvas.focus();return}rotateCounterContents(countertops,p.id,1);syncFurniture();syncStations();editMessage('Piece rotated.');canvas.focus()}
function setArrange(active){if(active&&round.phase==='playing')return;clearInput();edit.station=null;edit.selectedStation=null;edit.active=active;edit.dragging=false;edit.candidate=null;tileHighlight.visible=false;actor.visible=shadow.visible=true;
 $('arrangeMessage').hidden=!active;if(!active)$('kitchenDragHint').hidden=true;
 if(active){editMessage('Drag counters and stations to rearrange your kitchen.')}else{edit.selected=null;let closest=null;for(let r=0;r<GRID.rows;r++)for(let c=0;c<GRID.columns;c++){const p=centerOf(c,r);if(free(p.x,p.z)){const d=Math.hypot(p.x-player.x,p.z-player.z);if(!closest||d<closest.d)closest={...p,d}}}if(!free(player.x,player.z)&&closest){player.x=closest.x;player.z=closest.z;actor.position.set(player.x,.10,player.z)}}updateSelection();canvas.focus()}
$('rotatePiece').onclick=rotateSelected;
let lastLookEscape=-Infinity;
const mouseLook={active:false,pending:false,fallback:false,x:null,y:null};
function mouseLookMessage(message=''){
 const hint=document.getElementById('mouseLookHint');hint.textContent=message;hint.hidden=!message;
}
function canMouseLook(){return !pauseMenu?.active&&!multiplayer?.active&&inFirstPerson()&&!stationCloseups.active&&!catCustomisation?.active&&!phone?.active&&!shop?.active&&!document.hidden}
function releaseMouseLook(){mouseLook.fallback=false;mouseLook.x=mouseLook.y=null;mouseLook.active=false;mouseLook.pending=false;canvas.classList.remove('mouse-look');mouseLookMessage();if(document.pointerLockElement===canvas)document.exitPointerLock()}
function failMouseLook(){
 if(document.pointerLockElement===canvas)return;
 mouseLook.pending=false;mouseLook.active=false;canvas.classList.remove('mouse-look');
 if(canMouseLook()){canvas.classList.add('mouse-look');mouseLook.fallback=true;mouseLook.x=mouseLook.y=null;mouseLookMessage()}
}
function captureMouseLook(){
 if(!canMouseLook()||document.pointerLockElement===canvas||mouseLook.pending||performance.now()-lastLookEscape<500)return;
 if(!canvas.requestPointerLock){failMouseLook();return}
 mouseLook.pending=true;
 // Prefer native capture; retain click-to-look when the browser rejects it.
 try{const request=canvas.requestPointerLock();request?.catch(()=>{if(mouseLook.pending)failMouseLook()})}catch{failMouseLook()}
}
// Mouse look: slower than before and eased. Mouse motion queues a turn that the camera catches up to over ~0.1s, which smooths out jittery mouse input without feeling floaty.
const MOUSE_LOOK_SENSITIVITY=.0024,MOUSE_LOOK_CATCH_UP=22,lookPending={x:0,y:0};
function queueLook(dx,dy){lookPending.x+=dx*MOUSE_LOOK_SENSITIVITY;lookPending.y+=dy*MOUSE_LOOK_SENSITIVITY}
function tickLookSmoothing(dt){
 if(!canMouseLook()){lookPending.x=lookPending.y=0;return}
 if(!lookPending.x&&!lookPending.y)return;
 const k=1-Math.exp(-dt*MOUSE_LOOK_CATCH_UP),x=lookPending.x*k,y=lookPending.y*k;
 lookPending.x-=x;lookPending.y-=y;
 if(Math.abs(lookPending.x)<1e-5&&Math.abs(lookPending.y)<1e-5){lookBy(x+lookPending.x,y+lookPending.y,1);lookPending.x=lookPending.y=0}else lookBy(x,y,1);
}
function lookBy(dx,dy,sensitivity=.0025){firstPerson.yaw-=dx*sensitivity;firstPerson.pitch=THREE.MathUtils.clamp(firstPerson.pitch-dy*sensitivity,-1.15,.8);player.angle=firstPerson.yaw+Math.PI}
document.addEventListener('mousemove',e=>{
 if(!canMouseLook())return;
 if(mouseLook.active&&document.pointerLockElement===canvas){queueLook(e.movementX,e.movementY);return}
 if(mouseLook.fallback&&e.target===canvas){
  if(mouseLook.x!==null)queueLook(e.clientX-mouseLook.x,e.clientY-mouseLook.y);
  mouseLook.x=e.clientX;mouseLook.y=e.clientY;
 }else if(mouseLook.fallback){mouseLook.x=mouseLook.y=null}
});
function tickCursorLook(dt){
 tickLookSmoothing(dt);
 if(!mouseLook.fallback||!canMouseLook()||mouseLook.x===null)return;
 const r=canvas.getBoundingClientRect(),edge=32;
 const turn=(value,min,max)=>value<min+edge?-(1-(value-min)/edge):value>max-edge?1-(max-value)/edge:0;
 lookBy(turn(mouseLook.x,r.left,r.right)*dt*1.8,turn(mouseLook.y,r.top,r.bottom)*dt*1.3,1);
}
canvas.addEventListener('mouseleave',()=>{mouseLook.x=mouseLook.y=null});
document.addEventListener('pointerlockerror',()=>{if(mouseLook.pending)failMouseLook()});
document.addEventListener('pointerlockchange',()=>{
 if(document.pointerLockElement===canvas){
  if(!mouseLook.pending||!canMouseLook()){releaseMouseLook();return}
  mouseLook.pending=false;mouseLook.fallback=false;mouseLook.x=mouseLook.y=null;mouseLook.active=true;drag=null;canvas.classList.add('mouse-look');mouseLookMessage();
 }else if(mouseLook.active){releaseMouseLook();pauseMenu?.open();if(!emotes?.active)clearInput();}else if(mouseLook.pending)failMouseLook();
});
window.addEventListener('keydown',e=>{if(e.key==='Escape'){lastLookEscape=performance.now();releaseMouseLook()}},{capture:true});
canvas.addEventListener('pointerdown',e=>{machinePop?.close();if(staffRangeArt.hovered&&!purchasePlacement&&e.button===0&&phone?.openStaff(staffRangeArt.hovered)){e.preventDefault();return}if(purchasePlacement){previewPurchase(e.clientX,e.clientY);finishPurchasePlacement();return;}if(inFirstPerson()&&e.pointerType==='mouse'){if(!canMouseLook())return;canvas.focus();if(e.button===0)captureMouseLook();return}if(drag)return;canvas.focus();drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};canvas.setPointerCapture(e.pointerId);
 if(edit.active){if(firstSetupLocked())return;if(pickStation(e.clientX,e.clientY))return;edit.selectedStation=null;const id=pickPiece(e.clientX,e.clientY);if(id&&!layout.find(p=>p.id===id).fixed){edit.selected=id;edit.dragging=true;edit.candidate=null;const p=layout.find(p=>p.id===id),c=centerOf(p.column,p.row),hit=floorPoint(e.clientX,e.clientY);edit.offset={x:c.x-hit.x,z:c.z-hit.z};updateSelection()}else{edit.selected=null;updateSelection()}}
});
canvas.addEventListener('pointermove',e=>{if(purchasePlacement){previewPurchase(e.clientX,e.clientY);return;}if(!drag||drag.id!==e.pointerId)return;if(inFirstPerson()&&!stationCloseups.active&&!catCustomisation.active&&!phone?.active&&!shop?.active){lookBy(e.clientX-drag.x,e.clientY-drag.y);drag.x=e.clientX;drag.y=e.clientY;return}if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>7)drag.moved=true;
 if(edit.active&&edit.dragging&&drag.moved){if(edit.station){previewStation(e.clientX,e.clientY);return}const hit=floorPoint(e.clientX,e.clientY);if(!hit)return;const t=clampedTileAt(hit.x+edit.offset.x,hit.z+edit.offset.z);edit.candidate={...t,rotation:edit.candidate?.rotation??layout.find(p=>p.id===edit.selected).rotation};previewHeldPiece()}
});
canvas.addEventListener('pointerup',e=>{if(purchasePlacement)return;if(!drag||drag.id!==e.pointerId)return;if(edit.active){if(edit.station){if(multiplayer?.role==='guest'){const station=countertops.stations.find(s=>s.id===edit.station);submitKitchenEdit({type:'station',id:station.id,counter:edit.candidate?.counter??station.counter,rotation:edit.stationRotation??station.rotation??0});if(drag.moved&&edit.candidate&&!stationPlacement(countertops,layout,station.id,edit.candidate.counter))completeKitchenDrag();cancelPieceDrag();return}const clickedStation=drag.moved?null:edit.station,accepted=!drag.moved||!edit.candidate||moveStation(countertops,layout,edit.station,edit.candidate.counter);if(accepted&&drag.moved&&edit.candidate)completeKitchenDrag();cancelPieceDrag();if(clickedStation)machinePop?.open(clickedStation);return}if(edit.dragging&&drag.moved&&edit.candidate)placeSelected(edit.candidate.column,edit.candidate.row);cancelPieceDrag();return}
 drag=null});
canvas.addEventListener('pointercancel',()=>{if(edit.active)cancelPieceDrag();else drag=null});canvas.addEventListener('contextmenu',e=>e.preventDefault());canvas.addEventListener('wheel',e=>{e.preventDefault();if(inFirstPerson())return;view.zoom=THREE.MathUtils.clamp(view.zoom-e.deltaY*.0006,.75,1.45);resize()},{passive:false});
function swapCarriedDrinks(){
 if(round.phase!=='playing'||edit.active||stationCloseups.active||guestLease||phone?.active||shop?.active||multiplayer?.active||onboardingPaused())return;
 if(multiplayer?.role==='guest'){if(multiplayer.connected)multiplayer.send({type:'swap-tray'});return}
 if(swapTrayDrinks(countertops))refreshCups();
}
function performAction(){
 if(onboardingPaused())return;
 if(multiplayer?.role==='guest'&&!multiplayer.connected)return;
 if(emotes?.active||catCustomisation?.active||round.phase!=='playing'||edit.active||stationCloseups.active||phone?.active||shop?.active||!!planning.vote||multiplayer?.active||guestLease)return;
 const target=nearCounter();if(!target)return;
 if(multiplayer?.role==='guest'){multiplayer.send({type:'action',pose:localPose(),onboarding:['coffee','sink','matcha','milk','fridge'].filter(type=>needsGuidance('context-v1-'+type))});return}
 const key=target.kind==='fridge'?'fridge':stationAt(countertops,target.id)?.id;
 if(remoteLease&&remoteLease.key===key){multiplayer.notice('Your friend is using this station');return}
 const heldBefore=countertops.held;const type=useStation(countertops,target,remotePlayer.held);refreshCups();if(target.kind==='bin'&&countertops.held!==heldBefore){cafeAudio.trash();if(isDrink(heldBefore))countertops.binLearned=true}if(type){localStationType=type;if(['coffee','matcha','sink'].includes(type))cafeAudio.stationUse();stationCloseups.open(type,key)}
}
window.addEventListener('keydown',e=>{if(saveMenu?.active||!gameStarted||recipeBook?.active)return;if(shiftSummary?.active||matchaUnlock?.active||catCustomisation?.active||phone?.active||shop?.active||exterminator?.active||!!planning.vote||multiplayer?.active)return;if(stationCloseups.active){if(e.key==='Escape'||isExitKey(e))stationCloseups.close();return}if(e.key==='Escape'){if(edit.active){if(edit.dragging)cancelPieceDrag();return}}if(onboardingPaused())return;if(['SELECT','INPUT','TEXTAREA'].includes(e.target.tagName)||e.target.isContentEditable)return;const k=canonicalKey(e.key);if(!k)return;if(k==='b'&&!e.repeat&&!edit.dragging){e.preventDefault();openRecipeBook();return}if(emotes.active&&['1','2','3','w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','f',' '].includes(k)){e.preventDefault();return}if(['1','2','3'].includes(k)&&!e.repeat&&!edit.dragging){e.preventDefault();clearInput();emotes.start(k==='1'?'cheer':k==='2'?'flop':'wink');updateViewMode();return}if(k==='v'&&!e.repeat){e.preventDefault();firstPerson.enabled=!firstPerson.enabled;clearInput(true);updateViewMode();captureMouseLook();return}if(edit.active&&k==='i'){e.preventDefault();if(!e.repeat)storeSelectedItem();return}if(edit.active&&k==='r'){e.preventDefault();if(!e.repeat)rotateSelected();return}if(e.code==='Space'){e.preventDefault();if(!e.repeat)performDash();return}if(k==='q'&&!e.repeat){e.preventDefault();swapCarriedDrinks();return}if(k==='f'){e.preventDefault();if(round.phase!=='playing')return;keys.add('f');if(!e.repeat)performAction();return}if(['arrowup','arrowleft','arrowdown','arrowright','w','a','s','d','r'].includes(k)){e.preventDefault();if(k==='r'){resetView();return}keys.add(k)}});
window.addEventListener('keyup',e=>keys.delete(canonicalKey(e.key)));
function clearInput(preserveEmote=false){touchControls?.reset();if(preserveEmote!==true)emotes?.cancel();releaseMouseLook();if(edit.dragging)cancelPieceDrag();keys.clear();dashRemaining=0;player.vx=player.vz=0;drag=null}window.addEventListener('blur',clearInput);document.addEventListener('visibilitychange',()=>{if(document.hidden)clearInput()});
// A waving cat turns to face the camera so the wave is aimed at the player.
function turnToCamera(dt){const diff=Math.atan2(Math.sin(view.yaw-player.angle),Math.cos(view.yaw-player.angle));player.angle+=diff*(1-Math.exp(-dt*14));actor.rotation.y=player.angle}
function updatePlayer(dt){
 if(emotes.snapshot?.kind==='cheer')turnToCamera(dt);
 if(emotes.update(dt))return;
 dashCooldown=Math.max(0,dashCooldown-dt);dashRemaining=Math.max(0,dashRemaining-dt);let ix=((keys.has('arrowright')||keys.has('d'))?1:0)-((keys.has('arrowleft')||keys.has('a'))?1:0),iz=((keys.has('arrowdown')||keys.has('s'))?1:0)-((keys.has('arrowup')||keys.has('w'))?1:0);ix+=touchControls?.x??0;iz+=touchControls?.y??0;let dx=0,dz=0;const speed=dashRemaining>0?8:4.41,len=Math.hypot(ix,iz);if(len>0){ix/=Math.max(1,len);iz/=Math.max(1,len);const yaw=inFirstPerson()?firstPerson.yaw:view.yaw;dx=Math.cos(yaw)*ix+Math.sin(yaw)*iz;dz=-Math.sin(yaw)*ix+Math.cos(yaw)*iz}
 if(inFirstPerson()&&Math.hypot(touchControls?.x??0,touchControls?.y??0)>0){
  const steering=steerJoystick(touchControls.x,touchControls.y,firstPerson.yaw,dt);
  dx=steering.dx;dz=steering.dz;firstPerson.yaw=steering.yaw;
 }
 if(dashRemaining>0){dx=dashX;dz=dashZ;}
 const smooth=1-Math.exp(-dt*(len>0?10.5:12));player.vx=THREE.MathUtils.lerp(player.vx,dx*speed,smooth);player.vz=THREE.MathUtils.lerp(player.vz,dz*speed,smooth);const ox=player.x,oz=player.z;move(player.vx*dt,player.vz*dt);const moved=Math.hypot(player.x-ox,player.z-oz)/Math.max(dt,.001);if(moved>.03){const targetAngle=Math.atan2(player.vx,player.vz);const difference=Math.atan2(Math.sin(targetAngle-player.angle),Math.cos(targetAngle-player.angle));player.angle+=difference*(1-Math.exp(-dt*15));walkTime+=dt*14.5}if(inFirstPerson())player.angle=firstPerson.yaw+Math.PI;actor.position.set(player.x,.10,player.z);actor.rotation.y=player.angle;const intensity=Math.min(1,moved/2);idle.update(dt,1-intensity);catTail.rotation.y+=Math.sin(walkTime)*intensity*.12;body.position.y=Math.abs(Math.sin(walkTime))*intensity*.055;body.rotation.z=Math.sin(walkTime)*intensity*.025;limbs.leftLeg.rotation.x=Math.sin(walkTime)*.55*intensity;limbs.rightLeg.rotation.x=-Math.sin(walkTime)*.55*intensity;limbs.leftArm.rotation.x=-Math.sin(walkTime)*.46*intensity;limbs.rightArm.rotation.x=Math.sin(walkTime)*.46*intensity;shadow.position.set(player.x,.11,player.z);shadow.scale.setScalar(1+Math.abs(Math.sin(walkTime))*.06*intensity)}

// Countertop contents are independent of the furniture placement model.
const countertops=savedGame?.kitchen??initialStations({unplaced:true}),stationModels=new Map(),cupModels=[];countertops.upgrades=upgrades;bindMachineAliases(migrateMachines(countertops,upgrades));snapStationsToCounters(countertops,layout);syncFridgeState(countertops,layout);
// Start buttons pop, then whoosh as their screen goes; the start-shift mug whooshes; main buttons (the hand-cut shapes in buttons.css, title mugs) get the strong click; every minor control (tabs, chevrons, swatches, toggles) gets the light click.
function buttonSound(button){if(button.matches('.mug-start'))return 'title';if(button.id==='openingSaved'||button.closest('.save-menu')&&button.textContent.trim()==='Load')return 'pop';if(button.matches('.cafe-naming-start')||button.matches('.cat-done')&&button.textContent.trim()==='Start')return 'start';if(button.matches('#startRound'))return 'key';if(button.matches('.mug,.btn')||getComputedStyle(button).getPropertyValue('--btn-tilt').trim())return 'click';return 'select'}
document.addEventListener('click',e=>{const pressed=e.target?.closest?.('button');if(!pressed||pressed.disabled||pressed.id==='soundBtn')return;const kind=buttonSound(pressed);cafeAudio.buttonPress(kind);
 if(kind==='start'||kind==='title')setTimeout(()=>{if(!pressed.isConnected||!pressed.getClientRects().length||pressed.closest('dialog:not([open]),[hidden]'))cafeAudio.buttonPress('whoosh')},kind==='title'?360:320)},true);
// Hovering the title menu's Start and Load mugs gives a light cup clink (once per entry, not on every child element).
document.addEventListener('pointerover',e=>{const mug=e.target?.closest?.('.mug-start,#openingSaved');if(!mug||mug.disabled||mug.contains(e.relatedTarget))return;cafeAudio.menuHover()});
const stationCloseups=createStationCloseups({onCoffeeSound:kind=>cafeAudio.coffeeAction(kind),onFridgeDoor:kind=>cafeAudio.fridgeDoor(kind),onWhisk:on=>cafeAudio.matchaWhisk(on),stopCoffeeSounds:()=>cafeAudio.stopCoffeeSounds(),onPerfectShot:()=>{if(round.phase==='playing')countertops.perfectShots=(countertops.perfectShots??0)+1},state:countertops,refresh:refreshCups,clearInput,focusGame:()=>{finishStationVisit();canvas.focus();captureMouseLook()}});
const art=stationArt({THREE,group,box,cylinder,torus,pipe,M,mat,label});
for(const station of countertops.stations){const model=art.station(station.type??station.id);model.traverse(m=>m.userData.stationId=station.id);stationModels.set(station.id,model)}
function carriedItem(kind){return kind==='milk'?milkCarton():kind==='mystery'?art.cup(false,true,'mystery'):art.cup(kind==='dirty',isDrink(kind),kind)}
// The first-shift lesson's abandoned coffee shows as a murky mystery drink.
const mysteryLook=(kind,carried=false)=>kind==='coffee'&&(carried?['picked']:['waiting','ready','picked']).includes(countertops.coffeeLesson?.trash)&&!countertops.coffeeLesson?.complete?'mystery':kind;
// Carrying two cups on the serving tray: a small keycap chip above the tray says which key swaps them (auds, Dec 11).
const traySwap=document.createElement('button');traySwap.id='swapTray';traySwap.hidden=true;traySwap.type='button';traySwap.innerHTML='<kbd></kbd><span>Swap cups</span>';traySwap.onclick=swapCarriedDrinks;document.body.append(traySwap);
const syncSwapKey=()=>{traySwap.querySelector('kbd').textContent=actionLabel('swap')};syncSwapKey();onKeysChange(()=>{syncSwapKey();refreshCups()});
function carriedLoad(held,spare=null){
 if(!spare&&(!upgrades.tray||!isTrayCup(held)))return carriedItem(mysteryLook(held,true));
 return trayLoad(held,spare);
}
// The serving tray with up to two cups on it (the cat's, or a server dog's when you gave it the tray).
function trayLoad(held,spare=null){
 const load=new THREE.Group();load.add(trayArt(THREE,{wood:mat('trayWood','#c98f5e',.7),rim:mat('trayRim','#a8724a',.7)}));
 // The left spot is the action side (the cup F works with), marked by an up-arrow sticker the cup sits on (auds, Dec 12).
 // A spare cup, or one set aside with Swap, sits on the right.
 load.add(traySticker());
 for(const [i,kind] of [held,spare].entries()){if(!kind)continue;const cup=carriedItem(mysteryLook(kind,true));cup.position.set(i? .24:-.24,.035,0);load.add(cup)}return load;
}
function traySticker(){
 // Soft rounded triangle pointing forward (up the screen in first person), flat on the tray floor under the left cup.
 const r=.025,pts=[[0,.15],[-.12,-.06],[.12,-.06]],shape=new THREE.Shape();
 pts.forEach(([x,y],i)=>{const [px,py]=pts[(i+2)%3],[nx,ny]=pts[(i+1)%3],a=Math.hypot(px-x,py-y),b=Math.hypot(nx-x,ny-y),sx=x+(px-x)/a*r,sy=y+(py-y)/a*r,ex=x+(nx-x)/b*r,ey=y+(ny-y)/b*r;if(i)shape.lineTo(sx,sy);else shape.moveTo(sx,sy);shape.quadraticCurveTo(x,y,ex,ey)});
 shape.closePath();const geometry=new THREE.ShapeGeometry(shape,6);geometry.rotateX(-Math.PI/2);
 const sticker=new THREE.Mesh(geometry,mat('traySticker','#6f9a64',.85));sticker.position.set(-.24,.0345,0);return sticker;
}
let renderedCupShape=null;
function refreshCups(){
 settleTray(countertops);traySwap.hidden=!(countertops.trayDrink||(upgrades.tray&&isTrayCup(countertops.held)));traySwap.setAttribute('aria-label','Swap cups ('+actionLabel('swap')+'). Holding '+drinkName(countertops.held)+', tray '+drinkName(countertops.trayDrink));
 const shape=cupVisualKey(countertops);
 if(shape===renderedCupShape)return;
 renderedCupShape=shape;
 const sharedMaterials=new Set(Object.values(mats));
 for(const model of cupModels)disposeModel(model,sharedMaterials);
 cupModels.length=0;
 for(const holder of countertops.stations.filter(s=>(s.type??s.id)==='cups'))for(let i=0;i<(holder.cups??0);i++){const c=art.cup();stationModels.get(holder.id).add(c);c.position.set(((i%3)-1)*.32,.08,i<3?.18:-.20);c.rotation.y=-Math.PI/2;c.traverse(m=>m.userData.stationId=holder.id);cupModels.push(c)}
 for(const [id,kind] of Object.entries(countertops.loose)){const c=carriedItem(kind);furniture.get(id).add(c);const service=layout.find(p=>p.id===id).kind==='order-counter';c.position.set(0,COUNTER_CUP_Y,service?-.375:0);c.traverse(m=>m.userData.looseCup=true);cupModels.push(c)}
 for(let i=0;i<countertops.returns.length;i++){const kind=countertops.returns[i],c=carriedItem(mysteryLook(kind));furniture.get('return-counter').add(c);c.position.set((i-1)*.42,COUNTER_CUP_Y,-.375);c.traverse(m=>m.userData.looseCup=true);cupModels.push(c)}
 renderMachineContents({kitchen:countertops,models:stationModels,art,milkJug,items:cupModels});
 if(countertops.held||countertops.trayDrink){const c=carriedLoad(countertops.held,countertops.trayDrink);actor.add(c);c.userData.held=true;c.position.set(0,.70,.40);cupModels.push(c)}
}
// Cut both the stone top and cabinet shell so the water is genuinely recessed.
function hollowCounterGeometry(width,height,depth,hole){const shape=new THREE.Shape();shape.moveTo(-width/2,-depth/2);shape.lineTo(width/2,-depth/2);shape.lineTo(width/2,depth/2);shape.lineTo(-width/2,depth/2);shape.closePath();const opening=new THREE.Path();opening.moveTo(-hole/2,-hole/2);opening.lineTo(-hole/2,hole/2);opening.lineTo(hole/2,hole/2);opening.lineTo(hole/2,-hole/2);opening.closePath();shape.holes.push(opening);const geometry=new THREE.ExtrudeGeometry(shape,{depth:height,bevelEnabled:false});geometry.rotateX(-Math.PI/2);geometry.translate(0,-height/2,0);return geometry}
const sinkTopGeometry=hollowCounterGeometry(1.49,.13,1.49,.97),sinkCabinetGeometry=hollowCounterGeometry(1.46,CABINET_HEIGHT,1.40,1.04);
function syncSinkOpening(){const targets=new Set(countertops.stations.filter(s=>s.type==='sink').map(s=>edit.station===s.id&&edit.candidate?edit.candidate.counter:s.counter));for(const p of layout){if(p.kind!=='counter')continue;const model=furniture.get(p.id);for(const [key,geometry] of [['top',sinkTopGeometry],['cabinet',sinkCabinetGeometry]]){const mesh=model.userData[key];mesh.userData.solidGeometry??=mesh.geometry;mesh.geometry=targets.has(p.id)?geometry:mesh.userData.solidGeometry}}}
function syncStations(){syncFridgeState(countertops,layout);snapStationsToCounters(countertops,layout);for(const station of countertops.stations){const model=stationModels.get(station.id);art.setLevel(model,station.slots?station.level-1:0);model.visible=!!station.counter||(edit.station===station.id&&(!!edit.candidate||!!freeInventoryPosition));if(!model.visible)continue;stationModels.get(station.id).rotation.y=(edit.station===station.id?(edit.stationRotation??station.rotation??0):(station.rotation??0))*Math.PI/2;if(edit.station===station.id&&(edit.candidate||freeInventoryPosition))continue;const base=furniture.get(station.counter),counter=layout.find(p=>p.id===station.counter);stationModels.get(station.id).rotation.y+=base.rotation.y-(counter.rotation??0)*Math.PI/2;stationModels.get(station.id).position.set(base.position.x,base.position.y+COUNTER_CUP_Y,base.position.z)}}
function outlineSelectedStation(){if(freeInventoryPosition){selectionOutline.visible=false;return}if(!edit.active||!edit.selectedStation)return;const model=stationModels.get(edit.selectedStation);if(!model)return;const type=countertops.stations.find(m=>m.id===edit.selectedStation)?.type;const height=type==='coffee'?.87:type==='sink'?.72:.40;selectionOutline.visible=true;selectionOutline.scale.set(.80,height/1.15,.73);selectionOutline.position.set(model.position.x,model.position.y+height/2,model.position.z)}
function pickStation(x,y){floorPoint(x,y);const hits=raycaster.intersectObjects([...stationModels.values(),...furniture.values()].filter(m=>m.visible),true);const hit=hits[0]?.object;if(hit?.userData.looseCup){edit.selectedStation=null;edit.selected=null;updateSelection();return true}const id=hit?.userData.stationId;if(!id)return false;edit.station=id;edit.stationRotation=countertops.stations.find(s=>s.id===id).rotation??0;edit.selectedStation=id;edit.selected=null;edit.dragging=true;edit.candidate=null;updateSelection();const model=stationModels.get(id);selectionOutline.visible=true;selectionOutline.scale.set(.78,.70,.70);selectionOutline.position.set(model.position.x,COUNTER_CUP_Y+.405,model.position.z);return true}
function previewStation(x,y,tile=null){floorPoint(x,y);const hit=raycaster.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),-COUNTER_CUP_Y),new THREE.Vector3());if(!hit)return;const t=tile??clampedTileAt(hit.x,hit.z),c=centerOf(t.column,t.row),counter=layout.find(p=>!p.stored&&p.column===t.column&&p.row===t.row);edit.candidate={counter:counter?.id};if(Number.isInteger(counter?.rotation))edit.stationRotation=counter.rotation;const reason=stationPlacement(countertops,layout,edit.station,counter?.id);clearPlacementConflicts();const model=stationModels.get(edit.station);model.visible=true;model.position.set(c.x,COUNTER_CUP_Y+.135,c.z);if(reason)model.traverse(mesh=>{if(mesh.isMesh){conflictMaterials.set(mesh,mesh.material);mesh.material=conflictMaterial}});selectionOutline.position.set(c.x,COUNTER_CUP_Y+.535,c.z);tileHighlight.visible=true;tileHighlight.position.set(c.x,(COUNTER_TOP+.015),c.z);tileHighlight.material.color.set(reason?'#b7614a':'#718f67');editMessage(reason||(purchasePlacement?'Click to place station.':'Release to place station.'))}
function nearCounter(){return facingPiece(layout,player)??nearbyDrinkFixture(layout,player,countertops)}
function washingInRange(){if(round.phase==='playing'&&upgrades.sink>=1&&sinkSlots(countertops).some(key=>countertops[key]==='dirty'))return true;if(edit.active||!keys.has('f')||(countertops.sinkCup!=='dirty'||countertops.held)||Math.hypot(player.vx,player.vz)>.15)return false;const sink=countertops.stations.find(s=>s.type==='sink'),target=nearCounter();if(!sink||target?.id!==sink.counter)return false;const c=centerOf(target.column,target.row),angle=(sink.rotation??0)*Math.PI/2,dx=player.x-c.x,dz=player.z-c.z;return dx*Math.sin(angle)+dz*Math.cos(angle)>.70&&Math.abs(dx*Math.cos(angle)-dz*Math.sin(angle))<.80}
const washBubbles=group(0,0,0,stationModels.get('sink'));
const bubbleMaterial=new THREE.MeshPhysicalMaterial({color:'#e5f7ff',transparent:true,opacity:.72,roughness:.16,metalness:0,clearcoat:1,depthWrite:false});
for(let i=0;i<18;i++){const bubble=new THREE.Mesh(new THREE.SphereGeometry(.025+(i%4)*.009,12,8),bubbleMaterial);washBubbles.add(bubble)}
function updateWashBubbles(){washBubbles.visible=!edit.active&&sinkSlots(countertops).some(key=>countertops[key]==='dirty')&&washingInRange();if(!washBubbles.visible)return;washBubbles.children.forEach((bubble,i)=>{const phase=(time*1.6+i*.173)%1;const angle=i*2.4;bubble.position.set(Math.cos(angle)*(.10+(i%3)*.09),-.055+phase*.21,Math.sin(angle)*(.10+(i%4)*.06));bubble.scale.setScalar(Math.sin(phase*Math.PI)*.8+.25)})}
function placeStationTimer(el,id,index,dual,height){
 const model=stationModels.get(id),v=new THREE.Vector3(model.position.x,model.position.y+height,model.position.z).project(camera);
 if(v.z>1||v.z< -1){el.hidden=true;return}
 const count=typeof dual==='number'?dual:dual?2:1;const offset=(index-(count-1)/2)*60;
 el.style.left=Math.max(40,Math.min(viewport.width-40,(v.x+1)*viewport.width/2+offset))+'px';el.style.top=Math.max(80,(1-v.y)*innerHeight/2)+'px';
}
const machineTimers=createMachineTimers({kitchen:countertops,place:placeStationTimer,outputArt,hidden:()=>edit.active});
const customers=savedGame?.customers??initialCustomers();customers.roundNumber??=round.number||1;
function performDash(){if(onboardingPaused()||emotes?.active||catCustomisation?.active||!upgrades.dash||dashCooldown>0||round.phase!=='playing'||edit.active||stationCloseups.active||phone?.active||shop?.active)return;dashX=Math.sin(player.angle);dashZ=Math.cos(player.angle);dashRemaining=.22;dashCooldown=3}
function spareCounterTile(){const candidate={id:'counter-extra',kind:'counter',rotation:0,column:0,row:0};for(let row=1;row<GRID.rows;row++)for(let column=0;column<GRID.columns;column++){const c=centerOf(column,row);if(Math.hypot(c.x-player.x,c.z-player.z)<1.3)continue;if(!validatePlacement([...layout,candidate],candidate.id,column,row))return{column,row}}return null}
function applyUpgrade(id){if(id==='kitchen-expand'){expandKitchen();resize()}if(id.startsWith('garden-')){rebuildGarden();syncGardenDoor();resize()}if(id==='counter'){const tile=spareCounterTile(),piece={id:'counter-extra',kind:'counter',rotation:0,...tile,stored:true};layout.push(piece);const model=buildCounter();model.userData.pieceId=piece.id;model.traverse(child=>child.userData.pieceId=piece.id);furniture.set(piece.id,model);syncFurniture()}counterPaint.main.color.set(upgrades.paint==='terracotta'?'#ba765e':'#668571');counterPaint.dark.color.set(upgrades.paint==='terracotta'?'#8c513f':'#466859');if(id.startsWith('apron-'))catCustomisation.setApron(upgrades.apron);resetRoundCups(countertops);refreshCups()}
// Preview an inventory item before committing its placement.
function previewPurchase(x,y){
 // Stations land on the worktop; floor projection selects a different tile
 // behind it in the angled camera, even when the cursor is over the counter.
 let hit=floorPoint(x,y);
 if(edit.station)hit=raycaster.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),-COUNTER_CUP_Y),new THREE.Vector3());
 const tile=hit&&kitchenTileAt(hit.x,hit.z);
 const rotation=freeInventoryPosition?.rotation??edit.candidate?.rotation??layout.find(p=>p.id===edit.selected)?.rotation??0;
 if(inventoryDrag&&!tile){
  edit.candidate=null;freeInventoryPosition={rotation};tileHighlight.visible=false;selectionOutline.visible=false;clearPlacementConflicts();
  const model=edit.station?stationModels.get(edit.station):furniture.get(edit.selected);
  model.visible=!!hit;if(hit){model.position.set(hit.x,edit.station?COUNTER_CUP_Y+.135:.13,hit.z);model.rotation.y=(edit.station?(edit.stationRotation??0):rotation)*Math.PI/2}
  editMessage('Drag into the kitchen to place.');return;
 }
 freeInventoryPosition=null;
 if(edit.station){previewStation(x,y,inventoryDrag?tile:null);return}
 if(!hit)return;
 edit.candidate={...(inventoryDrag?tile:clampedTileAt(hit.x,hit.z)),rotation};updateSelection();previewHeldPiece();
}
function finishPurchasePlacement(){
 if(!edit.candidate)return;
 if(edit.station){if(stationPlacement(countertops,layout,edit.station,edit.candidate.counter))return;if(multiplayer?.role==='guest'){if(submitKitchenEdit({type:'station',id:edit.station,counter:edit.candidate.counter,rotation:edit.stationRotation??0}))completeKitchenDrag();cancelPieceDrag();return}if(!moveStation(countertops,layout,edit.station,edit.candidate.counter))return;completeKitchenDrag()}
 else{const candidate=layout.map(p=>p.id===edit.selected?{...p,...edit.candidate}:p);if(validatePlacement(candidate,edit.selected,edit.candidate.column,edit.candidate.row))return;if(!placeSelected(edit.candidate.column,edit.candidate.row))return;}
 cancelPieceDrag();refreshCups();
}
// Unplaced records are only an in-progress placement queue, never storage.
function openPurchasedInventory(id){clearInput();updateInventory()}
let inventorySignature='',inventoryOpen=false,starterCounterPlaced=false;
function holdInventoryItem(item,event){
 if(!edit.active||round.phase==='playing')return false;
 clearInput();inventoryDrag=round.number===0&&!round.setupPlacementComplete;freeInventoryPosition=null;edit.candidate=null;edit.selected=null;edit.selectedStation=null;
 purchasePlacement=true;edit.dragging=true;edit.offset={x:0,z:0};drag={id:null,x:event.clientX,y:event.clientY,moved:true};
 if(item.type==='station'){edit.station=edit.selectedStation=item.id;edit.stationRotation=countertops.stations.find(s=>s.id===item.id).rotation??0}
 else edit.selected=item.id;
 updateSelection();updateViewMode();camera.updateMatrixWorld();previewPurchase(event.clientX,event.clientY);canvas.focus();return true;
}
function addInventoryButton(item){
 const button=document.createElement('button');button.dataset.item=item.id;button.setAttribute('aria-label','Place '+item.title.toLowerCase());
 const img=document.createElement('img');img.alt='';const machine=countertops.stations.find(m=>m.id===item.id);img.src=upgradePortrait({id:machine?.slots?(machine.type==='matcha'?(machine.level>1?'matcha-auto':'matcha'):machine.type+(machine.level-1)):item.art});const name=document.createElement('span');name.className='setup-name';name.textContent=item.title;const tick=document.createElement('i');tick.className='setup-tick';tick.setAttribute('aria-hidden','true');button.append(img,name,tick);
 img.draggable=false;button.style.touchAction='none';
 button.addEventListener('pointerdown',event=>{
  if(event.button!==0||inventoryPointer||button.disabled)return;
  event.preventDefault();if(!holdInventoryItem(item,event))return;
  inventoryPointer={id:event.pointerId,x:event.clientX,y:event.clientY,moved:false};
  $('starterInventory').setPointerCapture(event.pointerId);
 });
 $('inventoryItems').append(button);
}
$('starterInventory').addEventListener('pointermove',event=>{
 if(event.pointerId!==inventoryPointer?.id)return;
 event.preventDefault();if(Math.hypot(event.clientX-inventoryPointer.x,event.clientY-inventoryPointer.y)>7)inventoryPointer.moved=true;
 previewPurchase(event.clientX,event.clientY);
});
$('starterInventory').addEventListener('pointerup',event=>{
 if(event.pointerId!==inventoryPointer?.id)return;
 event.preventDefault();
 if((inventoryPointer.moved||Math.hypot(event.clientX-inventoryPointer.x,event.clientY-inventoryPointer.y)>7)&&document.elementFromPoint(event.clientX,event.clientY)===canvas){previewPurchase(event.clientX,event.clientY);finishPurchasePlacement()}
 cancelPieceDrag();
});
for(const type of ['pointercancel','lostpointercapture'])$('starterInventory').addEventListener(type,event=>{if(event.pointerId===inventoryPointer?.id)cancelPieceDrag()});
$('sellPlacement').onclick=storeSelectedItem;
function updateInventory(){
 const unavailable=!edit.active||round.phase==='playing'||!!catCustomisation?.active||!!phone?.active||!!shop?.active||!!multiplayer?.active||!!shiftSummary?.active||!!matchaUnlock?.active||!!pauseMenu?.active;
 const pending=inventoryItems(layout,countertops),panel=$('placementPrompt'),tray=$('starterInventory');
 const setup=round.number===0&&!round.setupPlacementComplete;
 if(setup&&!unavailable&&!pending.length&&$('inventoryItems').children.length)setupListDoneUntil=Date.now()+SETUP_LIST_LINGER;
 const lingering=!unavailable&&Date.now()<setupListDoneUntil;
 inventoryOpen=setup&&!unavailable&&pending.length>0;
 tray.hidden=!(inventoryOpen||lingering);tray.inert=!inventoryOpen;
 if(!lingering&&!inventoryOpen&&!setup&&setupListDoneUntil){setupListDoneUntil=0;$('inventoryItems').replaceChildren()}
 if(document.body.classList.contains('inventory-open')!==inventoryOpen){document.body.classList.toggle('inventory-open',inventoryOpen);resize()}
 $('inventoryCounterHint').hidden=!inventoryOpen||edit.dragging;
 if(setup){
  panel.hidden=true;
  // Playtest (Dec 11): the last tool placed stayed selected, which hid the "Move your counters" card until you clicked away.
  if(!unavailable&&!pending.length){if(!round.setupPlacementComplete&&!edit.dragging){edit.selected=null;edit.selectedStation=null;updateSelection()}round.setupPlacementComplete=true}
  for(const button of $('inventoryItems').children){const done=!pending.some(item=>item.id===button.dataset.item);button.classList.toggle('done',done);button.disabled=done}
  if(!inventoryOpen)return;
  for(const item of pending)if(![...$('inventoryItems').children].some(button=>button.dataset.item===item.id))addInventoryButton(item);
  return;
 }
 panel.hidden=unavailable||!pending.length;if(panel.hidden)return;
 const current=pending.find(item=>item.id===(edit.station??edit.selected))??pending[0];
 const room=purchasePlacement||edit.dragging||roomFor({item:current,layout,kitchen:countertops,grid:GRID,validatePlacement,stationPlacement});
 $('placementName').textContent=room?'Place '+current.title.toLowerCase():noRoomMessage(current);
 $('placementHint').textContent=current.type==='station'?'Click a counter. It faces the counter front':'Click a spot in your café. Press R to rotate';
 panel.classList.toggle('no-room',!room);
 const owned=countertops.stations.find(s=>s.id===current.id)??layout.find(p=>p.id===current.id);
 $('sellPlacement').textContent='Sell $'+resaleValue(owned);
 // Free rewards cannot be sold, so only offer Sell when it can work.
 $('sellPlacement').hidden=resaleValue(owned)<=0;
if(room&&!purchasePlacement&&!edit.dragging){const rect=canvas.getBoundingClientRect();holdInventoryItem(current,{clientX:rect.left+rect.width/2,clientY:rect.top+rect.height/2})}
}
// The first setup is a clipboard to-do list: placed tools stay listed with a tick, and the board
// lingers for a moment once the last one is in so the player sees the list finished.
let setupListDoneUntil=0;const SETUP_LIST_LINGER=1100;
const planning={open:false,doneRound:savedGame?.doneRound??0,tab:'Stations',vote:null,revision:0,purchase:null};
let syncingPlanning=false,lastPlanningRevision=-1,purchaseSerial=0,lastPurchaseSerial=0;
function submitKitchenEdit(edit){
 if(round.phase==='playing')return false;
 if(multiplayer?.role==='guest'){if(multiplayer.connected)multiplayer.send({type:'planning',command:'edit',edit,round:round.number});return true}
 const result=applyKitchenEdit(layout,countertops,edit);if(result.ok){syncFurniture();syncStations()}else editMessage(result.reason);return result.ok;
}
function voteLooks(){return multiplayer?.role==='guest'?{host:remotePlayer.look,guest:catCustomisation?.look}:{host:catCustomisation?.look,guest:remotePlayer.look}}
function refreshPlanning(){planning.revision++;shop?.setVote(planning.vote,voteLooks(),multiplayer?.role??'host')}
function setSharedShop(open){
 planning.open=open;
 syncingPlanning=true;
 if(open){if(phone?.active)phone.close();setArrange(true);clearInput();document.body.classList.add('shop-open');if(!shop.active)shop.open(round)}else if(shop.active)shop.close();
 syncingPlanning=false;refreshPlanning();
}
function planningCommand(data,role=multiplayer?.role??'host'){
 if(role==='guest'&&multiplayer?.role==='guest'){if(!multiplayer.connected)return{ok:false,message:'Reconnect to your café first.'};multiplayer.send({type:'planning',round:round.number,...data});return{ok:true,pending:true}}
 if((round.phase==='playing'&&!['assign-barista','confirm-staff'].includes(data.command))||(data.round!==undefined&&data.round!==round.number))return{ok:false,message:'Shop between shifts.'};
 if(data.command==='sell-item'){const result=buyNow('machine:sell:'+data.id,null,role);if(result.ok)refreshPlanning();return result}
 if(data.command==='skip-recruitment'){const result=closeRecruitment(countertops,round);if(result.ok)refreshPlanning();return result}
 if(data.command==='hire-barista'){const result=hireBarista(countertops,round,customers.money,data.candidateId,data.machineId);if(result.ok){cafeAudio.purchase();refreshPlanning()}return result}
 if(data.command==='assign-barista'){const result=assignStaff(countertops,round,data.id,data.machineId);if(result.ok)refreshPlanning();return result}
 if(data.command==='remove-staff'){const result=removeStaff(countertops,round,data.id);if(result.ok)refreshPlanning();return result}
 if(data.command==='sit-out-staff'){const result=sitOutStaff(countertops,round,data.id,data.sittingOut!==false);if(result.ok)refreshPlanning();return result}
 if(data.command==='confirm-staff'){const result=confirmStaff(countertops,round,customers.money);if(result.ok)refreshPlanning();return result}
 if(data.command==='friend-gift'){
  const result=deliverFriendFridge(layout,round,countertops);
  if(result.delivered){ensureNetworkModels();syncFurniture();syncStations();refreshPlanning()}
  return result;
 }
 if(data.command==='edit'){
  const e=data.edit;if(!e||planning.open)return;
  if(edit.dragging&&(e.id===edit.selected||e.id===edit.station||e.counter===edit.selected)){multiplayer?.send({type:'notice',text:'Your friend is moving that piece.'});return}
  submitKitchenEdit(e);return;
 }
 if(data.command==='open'){setSharedShop(true);return}
 if(data.command==='close'){if(data.done)planning.doneRound=round.number;setSharedShop(false);phone?.update();return}
 if(data.command==='tab'&&SHOP_SECTIONS.includes(data.tab)){planning.tab=data.tab;shop.setTab(data.tab);refreshPlanning();return}
 if(data.command==='propose'){
  if(!planning.open)return{ok:false,message:'Open upgrades first.'};
  const check=data.item?.startsWith('machine:')?purchaseMachine(clone(countertops),{money:customers.money},data.item,clone(layout),nextRoundNumber(round),bestShiftProfit(round)):purchaseUpgrade(clone(upgrades),{money:customers.money},data.item,!!spareCounterTile(),availableStationCounters(countertops,layout).length>0,bestShiftProfit(round));
  if(!check.ok)return check;
  planning.vote=moveUpgradeVote(planning.vote,data.item,role,round.number);
  const agreed=agreedUpgrade(planning.vote);
  if(agreed&&multiplayer?.connected){planning.vote=null;const result=buyNow(agreed,null,role);refreshPlanning();return result}
  refreshPlanning();return{ok:true};
 }

}
function buyNow(id,event,proposer='host'){
 if(round.phase==='playing')return{ok:false,message:'Shop between shifts.'};
 const target=id==='matcha'?availableStationCounters(countertops,layout)[0]:null;
 const result=id.startsWith('machine:')?purchaseMachine(countertops,customers,id,layout,nextRoundNumber(round),bestShiftProfit(round)):purchaseUpgrade(upgrades,customers,id,id!=='counter'||!!spareCounterTile(),id!=='matcha'||!!target,bestShiftProfit(round));
 if(!result.ok)return result;
 if(id==='matcha'){countertops.stations.push({id:'matcha',rotation:0,counter:null,purchasedRound:nextRoundNumber(round)});const model=art.station('matcha');model.traverse(m=>m.userData.stationId='matcha');stationModels.set('matcha',model);syncStations()}
 bindMachineAliases(migrateMachines(countertops,upgrades));ensureNetworkModels();syncStations();
 applyUpgrade(id);displayedMoney=customers.money;$('moneyAmount').textContent=cash(customers.money);dashCooldown=0;
 if(result.cost>0)cafeAudio.purchase();
 planning.purchase={serial:++purchaseSerial,id:result.machineId??id,proposer,cost:result.cost,sold:result.sold};
 if(id==='counter'||id==='matcha'||id.startsWith('machine:new:'))queueMicrotask(()=>{setSharedShop(false);if(proposer!=='guest'){placementReturn.start();openPurchasedInventory(result.machineId??id)}});
 return result;
}
// auds (Dec 12): who carries the serving tray: you, or one of your server dogs.
const trayOwners=()=>[{id:'player',name:'You',portrait:catPortrait(catCustomisation.look,'cat')},...staffMembers(countertops).filter(p=>staffRole(p)==='server').map(p=>({id:p.id,name:p.name,role:'Server',portrait:catPortrait(staffLook(p),staffSpecies(p))}))];
shop=createShop({kitchen:countertops,upgrades,wallet:customers,tray:{owners:trayOwners,owner:()=>{settleTrayOwner(upgrades,staffMembers(countertops));return upgrades.trayOwner??'player'},assign:id=>{const ok=round.phase!=='playing'&&assignTray(upgrades,id);if(ok)refreshCups();return ok}},getRound:()=>nextRoundNumber(round),getProfit:()=>bestShiftProfit(round),getLayout:()=>layout,canBuy:id=>id!=='matcha'||upgrades.matcha||availableStationCounters(countertops,layout).length>0,
 onBuy:(id,event)=>multiplayer?.connected?planningCommand({command:'propose',item:id}):buyNow(id,event),
 onTab:tab=>{if(!syncingPlanning)planningCommand({command:'tab',tab})},
 onClose:reason=>{document.body.classList.remove('shop-open');setArrange(true);if(!syncingPlanning)planningCommand({command:'close',done:reason==='done'});phone?.update()}
});
function openUpgradeShop(){placementReturn.cancel();if(round.phase==='playing'||shop.active||exterminator?.active)return;planningCommand({command:'open'})}
function applyPlanning(next){
 if(!next||catCustomisation?.active)return;
 if(next.revision!==lastPlanningRevision){
  lastPlanningRevision=next.revision;planning.doneRound=next.doneRound??0;syncingPlanning=true;
  if(next.open&&!shop.active){if(phone?.active)phone.close();setArrange(true);clearInput();document.body.classList.add('shop-open');shop.open(round)}
  if(!next.open&&shop.active)shop.close();
  shop.setTab(next.tab);shop.setVote(next.vote,voteLooks(),'guest');syncingPlanning=false;
 }
 const purchase=next.purchase;
 if(purchase&&purchase.serial!==lastPurchaseSerial){const initial=lastPurchaseSerial<0;lastPurchaseSerial=purchase.serial;if(!initial){if(purchase.cost>0)cafeAudio.purchase();if(purchase.proposer==='guest'&&!purchase.sold)openPurchasedInventory(purchase.id)}}
}
$('openShop').onclick=openUpgradeShop;
machinePop=createMachinePopover({THREE,camera,canvas,getItem:id=>machineCatalogue(countertops,nextRoundNumber(round),bestShiftProfit(round),layout).find(i=>i.ownedMachine&&!i.stack&&i.sellId===id)??null,getAnchor:id=>{const model=stationModels.get(id);return model?.visible?model.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0,.72,0)):null},onBuy:(id,event)=>buyNow(id,event)});
exterminator=createExterminatorVisit({camera,canvas,getMoney:()=>customers.money,
 getSellables:()=>debtSellables(machineCatalogue(countertops,nextRoundNumber(round),bestShiftProfit(round),layout)),
 getAnchor:id=>{const model=stationModels.get(id)??furniture.get(id);return model?.visible?model.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0,stationModels.has(id)?1.15:1.05,0)):null},
 onSell:id=>{const result=buyNow('machine:sell:'+id);if(result.ok){syncFurniture();syncStations();updateInventory();updateRoundUI()}return result},
 onForgive:()=>{forgiveDebt(round,customers);updateRoundUI()},
 onSettled:()=>{settleDebt(round,customers);updateInventory();updateRoundUI()},
 getCafeName:()=>cafeName,onSpeak:i=>cafeAudio.cloverSpeak(i,1.3),onStopSpeaking:()=>cafeAudio.stopCloverSpeech()});
// A day that ended below $0 brings the exterminator before the next shift.
function visitExterminator(next){if(multiplayer?.role==='guest')return false;const due=exterminatorDue(round,customers.money);if(!due)return false;clearInput();machinePop?.close();if(shop?.active)shop.close();return exterminator.start(due,next)}
let guestCustomised=false;
catCustomisation=createCatCustomisation({barista,initialLook:savedGame?.look,onOpen:()=>{stationCloseups.close();if(edit.active)setArrange(false);clearInput()},onClose:({firstLaunch})=>{clearInput();if(firstLaunch&&multiplayer?.invited)guestCustomised=true;if(round.phase!=='playing')setArrange(true);if(firstLaunch&&round.phase!=='playing'){document.body.classList.add('inventory-arrival');updateInventory();resize();requestAnimationFrame(()=>requestAnimationFrame(()=>document.body.classList.remove('inventory-arrival')))}if(firstLaunch){cafeAudio.setTitleScreen(false);emotes.start('cheer');updateViewMode()}},onChange:look=>{upgrades.apron=look.apron}});
function deliverFridgeWithoutCall(){if(multiplayer?.role==='guest')return;const delivered=grantMachineRewards(countertops,layout,round);if(delivered){ensureNetworkModels();syncFurniture();syncStations();updateInventory()}}
function beginRound(staffConfirmed=false){if(shiftSummary?.active||phone?.active||shop?.active||matchaUnlock?.active||exterminator?.active)return;if(visitExterminator())return;if(!kitchenReady(layout,countertops,round)){editMessage('Place or sell your new items before opening your café.');return}if(multiplayer?.role==='guest'||!!planning.vote)return;if(round.phase==='playing')return;if(purchasePlacement){editMessage('Place or sell this item first.');return;}settleTrayOwner(upgrades,staffMembers(countertops));const staffBlocked=staffAccessProblems(countertops,layout)[0];if(staffBlocked){editMessage(staffBlockedText(staffBlocked));updateRoundUI();return}if(bestShiftProfit(round)>=100&&staffConfirmed!==true){phone.prepareShift();return}if(nightFalling)return;if(!multiplayer?.connected&&!nightDone){nightFalling=true;document.body.classList.add('night-falling');if(edit.dragging)cancelPieceDrag();setArrange(false);clearInput();const back=timeOfDay.target;
// Start: night, then the sun comes up from the east, and right as the dawn light lands (long shadows) the
// coffee cup loads the shift in (auds, Dec 12: picked that exact moment in the clip; the rest of the sunrise was too long).
cafeAudio.nightClock();timeOfDay.toNight().then(()=>{timeOfDay.toDay();setTimeout(()=>cupWipe(()=>{nightFalling=false;document.body.classList.remove('night-falling');nightDone=true;try{beginRound(true)}finally{nightDone=false}timeOfDay.set(round.phase==='playing'?'day':back);renderScene()},{color:ESPRESSO}),DAYLIGHT_TIMING.hold+DAYLIGHT_TIMING.toDawn+150)});return}if(edit.dragging)cancelPieceDrag();syncFurniture();setArrange(false);clearInput();if(multiplayer?.connected)placeRemotePlayer();const shiftCosts=startStaffShift(countertops,customers,layout);const money=customers.money;resetRoundCups(countertops);syncFridgeState(countertops,layout);Object.assign(customers,initialCustomers(countertops,nextRoundNumber(round)),{money});remotePlayer.held=null;remotePlayer.trayDrink=null;remoteLease=null;recoveredItems.length=0;refreshCups();setSharedShop(false);startRound(round,money,shiftCosts);startCoffeeLesson(countertops,round);refreshCups();cafeAudio.roundCue('start');updateRoundUI();canvas.focus();if(matchMedia('(pointer:fine)').matches)captureMouseLook()};
$('startRound').onclick=beginRound;startMugSteam($('startRound'));
function recipeTrainingPaused(){return round.phase==='playing'&&(coffeeLessonPaused(countertops,customers)||iceLessonPaused(countertops,customers)||milkLessonPaused(countertops,customers)||matchaLessonPaused(countertops,customers))}
function onboardingPaused(){return round.phase==='playing'&&(stationCloseups.onboarding||!!(multiplayer?.role==='guest'?round.onboardingPaused:remoteLease?.onboarding))}
function updateRoundGoal(){
 const playing=round.phase==='playing',goal=earningsTarget(round.number),earned=round.earned??0,met=shiftProfit(round)>=goal;
 const setText=(id,text)=>{if($(id).textContent!==text)$(id).textContent=text};
 $('roundGoal').hidden=!playing;
 $('roundGoal').classList.toggle('goal-met',met);
 // Staff salaries come out of the shift first: the count is profit, so it starts at minus the wages.
 const wages=Math.max(0,round.shiftCosts??0),profit=earned-wages,percent=value=>Math.round(Math.max(0,Math.min(1,value))*1000)/10+'%';
 $('roundGoal').setAttribute('aria-label',(wages?'$'+profit+' profit after $'+wages+' salaries; ':'$'+earned+' in sales; ')+'$'+goal+' target.');
 setText('roundGoalCount',(profit<0?'−$':'$')+Math.abs(profit).toLocaleString('en-AU'));
 $('roundGoalCount').classList.toggle('goal-negative',profit<0);
 setText('roundGoalTarget','$'+goal.toLocaleString('en-AU'));
 $('roundWageTrack').hidden=!wages;
 const wageTrack=percent(wages/(wages+goal||1)),wageFill=percent(wages?earned/wages:1),fill=percent(goal>0?profit/goal:1);
 if($('roundWageTrack').style.width!==wageTrack)$('roundWageTrack').style.width=wageTrack;
 if($('roundWageBar').style.width!==wageFill)$('roundWageBar').style.width=wageFill;
 $('roundWageTrack').classList.toggle('paid',earned>=wages);
 if($('roundGoalBar').style.width!==fill)$('roundGoalBar').style.width=fill;
 setText('roundShiftLabel','Shift '+(completedShifts(round)+1));const shiftTarget=earningsTarget(nextRoundNumber(round));setText('roundShiftTarget','$'+shiftTarget);$('roundShiftTarget').parentElement.setAttribute('aria-label','Target $'+shiftTarget);
 document.body.classList.toggle('round-playing',playing);
}
function returnToUpgradesAfterPlacement(){if(placementReturn.due({placing:!kitchenReady(layout,countertops,round)||purchasePlacement||edit.dragging,blocked:round.phase==='playing'||!!phone?.active||!!shop?.active||!!matchaUnlock?.active||!!shiftSummary?.active||!!pauseMenu?.active||!!saveMenu?.active||!!catCustomisation?.active}))openUpgradeShop()}
// updateRoundUI runs every frame, so only recheck staff access when the kitchen or team changes.
let staffAccessKey='',staffAccessResult=[];
const staffBlockedText=p=>`${p.name} ${p.message.replace(/^Can't/,"can't").replace(/^No room to stand at my station!$/,'has no room at their station').replace(/!$/,'')}. Move things so they can get there`;
function cachedStaffAccessProblem(){const key=JSON.stringify([layout.map(p=>[p.id,p.column,p.row,p.rotation,!!p.stored]),countertops.stations.map(m=>[m.id,m.counter,m.rotation]),staffMembers(countertops).map(p=>[p.id,p.machineId,p.present,p.scheduled,p.sittingOut])]);if(key!==staffAccessKey){staffAccessKey=key;staffAccessResult=staffAccessProblems(countertops,layout)}return staffAccessResult}
function updateUnlockTracker(){const el=unlockTracker.element;el.hidden=!gameStarted||round.phase==='playing';if(el.hidden||trackerAnimating||shiftSummary?.active)return;const best=bestShiftProfit(round);if(unlockTracker.value!==best)unlockTracker.show(best)}
function updateRoundUI(){updateRoundGoal();updateUnlockTracker();setMugCat($('startRound'),catCustomisation?.look);phone?.update();updateInventory();returnToUpgradesAfterPlacement();const ready=kitchenReady(layout,countertops,round),staffBlocked=ready&&round.phase!=='playing'&&multiplayer?.role!=='guest'?cachedStaffAccessProblem()[0]??null:null;document.body.classList.toggle('first-setup',!ready&&completedShifts(round)===0&&round.phase!=='playing');$('startRound').disabled=!ready||!!staffBlocked;
 // A dog that can't get to its station or cups blocks the shift; hovering the mug says who and why.
 if(staffBlocked){$('startRound').dataset.blocked='';$('startBlockedTip').textContent=staffBlockedText(staffBlocked)}else delete $('startRound').dataset.blocked;
 // auds (Dec 11, playtest): the first Start shift only appears once you've moved a counter, so nobody skips the "Move your counters" card.
 const waitForDrag=round.number===0&&round.phase!=='playing'&&!kitchenDragLearned;$('startRound').hidden=false;if(waitForDrag)$('startRound').disabled=true;const startLabel='Start shift '+(completedShifts(round)+1);$('startRound').title=staffBlocked?'':waitForDrag&&ready?'Move a counter first':ready?startLabel:'Place or sell your new items first';$('startRound').setAttribute('aria-label',startLabel);$('startRound').classList.toggle('ready-to-play',ready&&!staffBlocked&&!waitForDrag&&round.number===0&&round.phase!=='playing'&&!edit.dragging&&!catCustomisation?.active&&!phone?.active&&!shop?.active&&!planning.vote&&!multiplayer?.active&&multiplayer?.role!=='guest');const playing=round.phase==='playing';$('openShop').hidden=false;$('openShop').disabled=playing||!!phone?.active||!!shop?.active;$('openShop').title=playing?'Upgrades open between shifts':'Upgrades';{const ready=!playing&&!shop?.active&&affordableUpgrades(countertops,customers.money,nextRoundNumber(round),bestShiftProfit(round),layout).length>0;$('openShop').querySelector('.upgrade-arrow').hidden=!ready;$('openShop').setAttribute('aria-label',ready?'Open upgrades, you can afford an upgrade':'Open upgrades')}$('roundPanel').hidden=playing;$('roundClock').hidden=!playing;const seconds=Math.max(0,Math.ceil(round.remaining));$('clockPie').style.setProperty('--left',Math.max(0,Math.min(1,round.remaining/roundDuration(round.number))));$('roundClockTime').textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');const paused=onboardingPaused()||recipeTrainingPaused();document.body.classList.toggle('milk-training',recipeTrainingPaused());$('roundClock').setAttribute('aria-label',(paused?'Paused for station onboarding. ':'')+seconds+' seconds remaining');$('roundClock').classList.toggle('urgent',seconds<=15&&!paused);$('roundClock').classList.toggle('paused',paused);$('trainingSign').hidden=!paused;if(paused){const cat=$('trainingCat'),key=JSON.stringify(catCustomisation.look);if(cat.dataset.look!==key){cat.dataset.look=key;try{cat.src=catReadingPortrait(catCustomisation.look)}catch{}}}document.body.classList.toggle('between-rounds',!playing)}
// The real 3D mug with the ordered drink; the flat drawing is only a fallback if WebGL can't make the picture.
function orderDrinkArt(drink){try{return '<img src="'+orderDrinkPortrait(THREE,kind=>art.cup(false,true,kind),drink)+'" alt="">'}catch{return customerOrderArt(drink)}}
function createOrderBubble(element=document.createElement('div')){
 element.className='customer-order';element.removeAttribute('role');element.hidden=true;
 element.innerHTML='<div class="order-items"></div><span class="patience-meter"><i></i></span>';
 if(!element.parentNode)document.body.append(element);
 return element;
}
const orderBadge=createOrderBubble($('customerOrder')),nextOrderBubble=createOrderBubble();
function updateOrderBubble(bubble,person,model,{next=false,hidden=false}={}){
 bubble.hidden=hidden||!person||!model?.visible;if(bubble.hidden)return;
 const point=new THREE.Vector3(model.position.x,inFirstPerson()?2.05:2.68,model.position.z).project(camera);
 if(point.z>1||point.z< -1||Math.abs(point.x)>1||Math.abs(point.y)>1){bubble.hidden=true;return}
 const mood=customerMood(person),items=person.items??[person.order??'coffee'],art=bubble.querySelector('.order-items'),signature=items.join(',');
 if(art.dataset.items!==signature){art.dataset.items=signature;art.innerHTML=items.map(drink=>'<span title="'+drinkName(drink)+'">'+orderDrinkArt(drink)+'</span>').join('')}
 bubble.dataset.drink=items[0];bubble.dataset.mood=mood.range;bubble.classList.toggle('multi-order',items.length>1);bubble.style.setProperty('--order-count',items.length);
 const meter=bubble.querySelector('.patience-meter');meter.style.visibility=next?'hidden':'visible';meter.querySelector('i').style.width=(mood.remaining/mood.patience*100)+'%';
 bubble.setAttribute('aria-label',(next?'Next order: ':'')+items.map(drinkName).join(', ')+(next?'': ' remaining; '+(person.delivered??0)+' served: '+mood.range+', '+Math.ceil(mood.remaining)+' seconds remaining'));
 const rect=canvas.getBoundingClientRect(),margin=bubble.offsetWidth/2+12;
 bubble.style.left=(rect.left+Math.max(margin,Math.min(rect.width-margin,(point.x+1)*rect.width/2)))+'px';bubble.style.top=(rect.top+Math.max(118,(1-point.y)*rect.height/2))+'px';
}
// auds: bottom-right ticket rail so you always know what to make now and next, even facing the kitchen.
const orderRail=createOrderRail({drinkArt:orderDrinkArt,sound:kind=>cafeAudio.orderTicket(kind)});
function updateOrderRail(){
 const person=customers.people[customers.active],up=customers.upcoming,order=p=>p?.items??(p?.order?[p.order]:null);
 const nowItems=person&&['arriving','waiting'].includes(person.phase)?order(person):null,mood=nowItems?customerMood(person):null,nextItems=order(up);
 orderRail.update(nowItems?{person,items:nowItems,fill:mood.remaining/mood.patience,mood:mood.range}:null,nextItems?{person:up,items:nextItems}:null,{hidden:edit.active||!!phone?.active||!!shop?.active||!!catCustomisation?.active||!!pauseMenu?.active||!!shiftSummary?.active});
}
const angryBadges=[];
function angryBadge(){const el=document.createElement('div');el.className='customer-angry';el.textContent='😠';el.hidden=true;document.body.append(el);return el}
let displayedMoney=0,payingCustomer=0;
function updateMoney(){$('moneyAmount').classList.toggle('is-debt',customers.money<0);const badge=$('moneyGain');badge.hidden=edit.active||round.phase!=='playing';if(customers.money!==displayedMoney){const gain=customers.money-displayedMoney;displayedMoney=customers.money;payingCustomer=customers.paidBy;$('moneyAmount').textContent=cash(displayedMoney);badge.textContent=(gain<0?'−$':'+$')+Math.abs(gain);badge.getAnimations().forEach(animation=>animation.cancel());badge.animate([{opacity:1,transform:'translate(-50%,-100%)'},{opacity:0,transform:'translate(-50%,calc(-100% - 24px))'}],{duration:1400,easing:'ease-out',fill:'forwards'});}const model=customerModels[payingCustomer].model,v=new THREE.Vector3(model.position.x,2.56,model.position.z).project(camera);if(inFirstPerson()&&(v.z>1||v.z< -1||Math.abs(v.x)>1||Math.abs(v.y)>1)){badge.hidden=true;return}badge.style.left=Math.max(90,Math.min(viewport.width-90,(v.x+1)*viewport.width/2))+'px';badge.style.top=(Math.max(65,(1-v.y)*innerHeight/2)-55)+'px';}

const customerOffsets=[];
const customerModels=[];
// The garden can hold more than 4 rats when some are lined up at a full returns hatch (customers.js fitCustomerSpots).
function ensureCustomerModels(count){while(customerModels.length<count){customerModels.push(makeCustomerModel(customerModels.length));customerOffsets.push([0,0]);angryBadges.push(angryBadge())}}
ensureCustomerModels(customers.people.length);
function makeCustomerModel(index){const rig=createBusinessMouseCustomer(index),model=rig.model;scene.add(model);const drink=art.cup(false,true);model.add(drink);drink.position.set(0,.68,.40);drink.visible=false;const dirt=createCupDirt(THREE);dirt.visible=false;drink.add(dirt);return{model,drink,dirt,limbs:rig.limbs,update:rig.update}}
const staffRigs=new Map();
const staffRangeArt=createStaffRangeArt({scene,canvas,getCamera:()=>camera,getWorkers:()=>[...staffRigs].filter(([,entry])=>entry.rig.model.visible).map(([id,entry])=>({id,model:entry.rig.model,name:staffMembers(countertops).find(p=>p.id===id)?.name})),getArea:id=>{const person=staffMembers(countertops).find(p=>p.id===id);return person?staffWorkArea(countertops,layout,person):null},getLayout:()=>layout,getOccluders:()=>[...furniture.values()].filter(m=>m.visible)});

// auds (Dec 12): switching a dog off (or back on) makes them vanish (or appear) in a soft cream poof.
const staffPoofs=[];const poofGeometry=new THREE.SphereGeometry(.2,16,12);
function staffPoof(x,z){const puffs=[];for(let i=0;i<9;i++){const a=i/9*Math.PI*2+Math.random()*.4,m=new THREE.Mesh(poofGeometry,new THREE.MeshStandardMaterial({color:i%3?'#fffaf0':'#f3e8d2',roughness:1,transparent:true,depthWrite:false}));m.position.set(x,.35+Math.random()*.5,z);scene.add(m);puffs.push({m,dx:Math.cos(a)*(.55+Math.random()*.3),dz:Math.sin(a)*(.55+Math.random()*.3),dy:.25+Math.random()*.35,size:.7+Math.random()*.6})}staffPoofs.push({puffs,start:time})}
function updateStaffPoofs(dt){for(let i=staffPoofs.length-1;i>=0;i--){const poof=staffPoofs[i],t=(time-poof.start)/.7;
 if(t>=1){for(const {m} of poof.puffs){scene.remove(m);m.material.dispose()}staffPoofs.splice(i,1);continue}
 const out=1-Math.pow(1-Math.min(1,t*1.6),3);for(const p of poof.puffs){p.m.position.x+=p.dx*dt*(1-out);p.m.position.z+=p.dz*dt*(1-out);p.m.position.y+=p.dy*dt;p.m.scale.setScalar(p.size*(.35+out*.9)*(1-Math.pow(t,3)*.6));p.m.material.opacity=1-Math.pow(t,1.6)}}}
function updateStaff(dt){
 updateStaffPoofs(dt);
 const team=staffMembers(countertops),used=[];
 for(const [id,entry] of staffRigs)if(!team.some(p=>p.id===id)){scene.remove(entry.rig.model);disposeModel(entry.rig.model,new Set(Object.values(mats)));entry.bubble?.remove();staffRigs.delete(id)}
 for(const person of team){if(!staffInKitchen(person)){const hidden=staffRigs.get(person.id);if(hidden){hidden.bubble.hidden=true;
  // Shrink away inside the poof, then stay hidden.
  // Wait until the phone is put away, so you actually see them go.
  if(hidden.vanished==null&&phone?.active)continue;
  if(hidden.rig.model.visible&&hidden.vanished==null&&person.sittingOut){hidden.vanished=time;staffPoof(hidden.rig.model.position.x,hidden.rig.model.position.z)}
  const t=hidden.vanished==null?1:(time-hidden.vanished)/.22;if(t<1)hidden.rig.model.scale.setScalar(Math.max(.01,1-t*t));else hidden.rig.model.visible=false}continue;}let entry=staffRigs.get(person.id);
 if(entry?.vanished!=null&&phone?.active)continue; // switched back on: pop in once the phone is away
 if(entry?.vanished!=null){entry.vanished=null;entry.arrived=time;entry.poofIn=true}if(!entry){const rig=staffSpecies(person)==='cat'?createCatBarista():createDogBarista();applyCatLook(rig,staffLook(person));scene.add(rig.model);const bubble=document.createElement('div');bubble.className='staff-blocked-bubble';bubble.setAttribute('role','status');bubble.hidden=true;document.body.append(bubble);entry={rig,bubble,arrived:time};staffRigs.set(person.id,entry)}
 const at=round.phase==='playing'&&person.motion?person.motion:staffPosition(countertops,layout,{...person,machineId:person.displayMachineId??person.machineId},used);entry.rig.model.visible=!!at;if(!at){entry.bubble.hidden=true;continue}used.push(at);if(entry.poofIn){entry.poofIn=false;staffPoof(at.x,at.z)}
 const bubblePoint=new THREE.Vector3(at.x,2.2,at.z).project(camera);// Between shifts, a dog that can't reach part of its job says so over its head while you rearrange.
 const setupProblem=round.phase!=='playing'?cachedStaffAccessProblem().find(p=>p.id===person.id):null;if(round.phase!=='playing')person.blocked=setupProblem?.message??null;
 entry.bubble.hidden=!person.blocked||(round.phase!=='playing'?!setupProblem||!!shiftSummary?.active||!!shop?.active:edit.active)||!!phone?.active||bubblePoint.z>1||bubblePoint.z< -1||Math.abs(bubblePoint.x)>1||Math.abs(bubblePoint.y)>1;renderStaffBlockage(entry.bubble,person);entry.bubble.setAttribute('aria-label',person.name+': '+(person.blocked??''));entry.bubble.style.left=((bubblePoint.x+1)*viewport.width/2)+'px';entry.bubble.style.top=((1-bubblePoint.y)*innerHeight/2)+'px';
 const progress=Math.min(1,(time-entry.arrived)/.35);entry.rig.model.scale.setScalar(Math.max(.01,1-Math.pow(1-progress,3)));entry.rig.model.position.set(at.x,.10+Math.sin(progress*Math.PI)*.18,at.z);entry.rig.model.rotation.y=at.angle;
 // auds (Dec 12): a server you gave the serving tray always holds it, with up to two cups on it in a shift.
 const working=round.phase==='playing'&&person.onDuty,gait=working&&person.moving?Math.sin(time*12):0,tray=upgrades.trayOwner===person.id,carrying=working&&!!person.held||tray;
 entry.rig.limbs.leftLeg.rotation.x=gait*.5;entry.rig.limbs.rightLeg.rotation.x=-gait*.5;entry.rig.body.position.y=Math.abs(gait)*.04;
 entry.rig.limbs.leftArm.rotation.x=carrying?-.7:-gait*.4;entry.rig.limbs.rightArm.rotation.x=carrying?-.7:gait*.4;
 entry.rig.update(dt);entry.rig.tail.rotation.y=Math.sin(time*3)*.14;
 const held=working&&person.held?(person.task?.phase==='steam'?'steaming-milk':person.held):null,spare=working?person.spare?.cup??null:null,load=tray?JSON.stringify(['tray',held,spare]):held;
 if(entry.held!==load){if(entry.item){entry.rig.model.remove(entry.item);disposeModel(entry.item,new Set(Object.values(mats)))}entry.held=load;entry.item=tray?trayLoad(held,spare):held?(held==='steaming-milk'?milkJug():carriedItem(mysteryLook(held,true))):null;if(entry.item){entry.item.scale.setScalar(held==='steaming-milk'?.65:1);entry.rig.model.add(entry.item);entry.item.position.set(0,.70,.40)}}
 if(entry.item){entry.item.rotation.z=person.task?.phase==='steam'?Math.sin(time*3)*.07:0;if(held==='steaming-milk')entry.item.userData.foam.visible=(person.task.remaining??3)<1}

 }
}

function updateCustomers(dt){if(round.phase!=='playing'){orderRail.clear();nextOrderBubble.hidden=true;customerModels.forEach(c=>c.model.visible=false);angryBadges.forEach(el=>el.hidden=true);$('customerOrder').hidden=true;return}
 ensureCustomerModels(customers.people.length);
 const firstQueued=customers.people.findIndex(p=>p.phase==='queued'),sipSpot=i=>[upgrades.gardenSeating?outdoor.minX+.70:-6.65,-1.8+i*.95];
 const routes=customers.people.map((p,i)=>customerRoute(p,i,{laneX:CUSTOMER_LANE_X,sipSpot}));
 // The next customer only steps up to the start spot once the one in front has walked clear of it.
 const startClear=routes.every((r,i)=>r.phase!=='arriving'||Math.hypot(customerModels[i].model.position.x-CUSTOMER_LANE_X,customerModels[i].model.position.z-routes[firstQueued]?.pos[1])>=CUSTOMER_GAP+.2);
 const shown=routes.map((r,i)=>!edit.active&&(r.phase!=='queued'||(i===firstQueued&&(startClear||customerModels[i].model.visible))));
 const spots=avoidCustomers(routes.map((r,i)=>shown[i]?r:null),customerOffsets.slice(0,routes.length),dt,CUSTOMER_LANE_X);
 for(let i=customers.people.length;i<customerModels.length;i++){customerModels[i].model.visible=false;angryBadges[i].hidden=true}
 for(let i=0;i<customers.people.length;i++){const customer=customerModels[i],p=customers.people[i],route=routes[i],spot=spots[i]??route.pos,before=customer.model.position,step=[spot[0]-before.x,spot[1]-before.z],stepping=customer.model.visible&&shown[i]&&Math.hypot(...step)>Math.max(.0015,dt*.25),moving=route.moving||stepping,dir=Math.hypot(...step)>1e-4?step:route.dir;
 customer.model.visible=shown[i];
 customer.model.position.set(spot[0],.10,spot[1]);customer.model.rotation.y=moving&&Math.hypot(...dir)>1e-6?Math.atan2(dir[0],dir[1]):Math.PI/2;customer.model.children[0].position.y=moving?Math.abs(Math.sin(time*11))*.035:0;const seated=upgrades.gardenSeating&&p.phase==='drinking';customer.limbs.leftLeg.rotation.x=seated?-Math.PI/2:moving?Math.sin(time*11)*.40:0;customer.limbs.rightLeg.rotation.x=seated?-Math.PI/2:moving?-Math.sin(time*11)*.40:0;customer.model.position.y=seated?.164:.10;const holding=['walking','drinking','returning'].includes(p.phase);customer.drink.visible=holding;const empty=p.phase==='returning';const contents=customer.drink.userData.cupContents;contents.setCup(p.order);contents.visible=!empty&&contents.children.length>0;customer.dirt.visible=empty;customer.drink.traverse(m=>{if(m.userData.steam)m.visible=!empty&&isHotDrink(p.order)});customer.drink.position.y=.68+(p.phase==='drinking'?Math.sin(p.elapsed*7)*.035:0);customer.limbs.leftArm.rotation.x=holding?-1.1:0;customer.limbs.rightArm.rotation.x=holding?-1.1:0;customer.update(dt);}
 updateOrderBubble(nextOrderBubble,customers.upcoming,customerModels[customers.people.findIndex(p=>p.phase==='queued')]?.model,{next:true,hidden:edit.active||stationCloseups.active||!!phone?.active||!!shop?.active||catCustomisation.active});
 for(let i=0;i<customers.people.length;i++){const el=angryBadges[i];el.hidden=edit.active||customers.people[i].phase!=='angry';if(!el.hidden){const model=customerModels[i].model,v=new THREE.Vector3(model.position.x,inFirstPerson()?2.05:2.68,model.position.z).project(camera);el.hidden=inFirstPerson()&&(v.z>1||v.z< -1||Math.abs(v.x)>1||Math.abs(v.y)>1);el.style.left=((v.x+1)*viewport.width/2)+'px';el.style.top=((1-v.y)*innerHeight/2)+'px'}}
 updateOrderBubble(orderBadge,customers.people[customers.active],customerModels[customers.active]?.model,{hidden:edit.active||customers.active<0});
 updateWrongOrder();
 updateOrderRail();
 updatePatienceTip();}
// auds: a wrong drink on the window makes the rat squeak and shake, and the wrong cup in the bubble gets a red outline (no text).
const wrongWatch=createWrongOrderWatch(),wrongShow={index:-1,until:0,timer:0};
function updateWrongOrder(){
 const wrong=round.phase==='playing'?wrongWatch.check(customers.people[customers.active],countertops.loose['order-counter']):null;
 if(wrong){cafeAudio.wrongOrder?.();wrongShow.index=customers.active;wrongShow.until=time+.6;
  const items=[...orderBadge.querySelectorAll('.order-items>span')];items.forEach((el,i)=>el.classList.toggle('wrong-item',i===wrong.index));
  orderBadge.classList.remove('is-wrong');void orderBadge.offsetWidth;orderBadge.classList.add('is-wrong');
  clearTimeout(wrongShow.timer);wrongShow.timer=setTimeout(()=>{orderBadge.classList.remove('is-wrong');orderBadge.querySelectorAll('.wrong-item').forEach(el=>el.classList.remove('wrong-item'))},2600)}
 customerModels.forEach((c,i)=>{c.model.rotation.z=i===wrongShow.index&&time<wrongShow.until?Math.sin(time*48)*.09*(wrongShow.until-time)/.6:0});
}
// Points at the first rat whose patience is really ticking, once per saved game.
let patienceTipTime=0;
function updatePatienceTip(){const now=performance.now(),dt=patienceTipTime?Math.min(.5,(now-patienceTipTime)/1000):0;patienceTipTime=now;const person=customers.people[customers.active],waiting=round.phase==='playing'&&person?.phase==='waiting';
 // auds: only once the bar has actually turned red.
 const eligible=waiting&&customerMood(person).range==='unhappy'&&!orderBadge.hidden&&$('onboardingComplete').hidden&&!recipeTrainingPaused()&&!edit.active&&!stationCloseups.active&&!phone?.active&&!shop?.active&&!pauseMenu?.active&&!catCustomisation.active&&!document.hidden;
 patienceTip.update({eligible,personKey:waiting?customers.active+':'+customers.served:null,anchor:eligible?orderBadge.querySelector('.patience-meter').getBoundingClientRect():null,dt})}

// The host owns all shared state. The guest owns only movement and a leased close-up.
const remotePlayer={x:.65,z:2.53,angle:0,held:null,trayDrink:null,look:null,moving:false};
let correctionSerial=0,lastCorrection=0;
let remoteEmotes=null,remoteRig=null,remoteItem=null,remoteItemKind=null,remoteLabel=null,remoteLook='',remotePoseAt=0,receivedWorld=false;
const recoveredItems=[];
function localPose(){return{x:player.x,z:player.z,angle:player.angle,moving:!onboardingPaused()&&!stationCloseups.active&&!guestLease&&Math.hypot(player.vx,player.vz)>.2,look:catCustomisation.look,emote:emotes.snapshot}}
function sharedSnapshot(){return{round:{...clone(round),onboardingPaused:onboardingPaused()},customers:clone(customers),upgrades:clone(upgrades),layout:clone(layout),kitchen:clone(countertops),host:{...localPose(),held:countertops.held,trayDrink:countertops.trayDrink},guest:clone(remotePlayer),lease:clone(remoteLease),planning:clone(planning)}}
function finishStationVisit(){
 if(multiplayer?.role==='guest'&&guestLease){guestLease.ending=true;sendStationProgress(true)}
 localStationType=null;
}
function sendStationProgress(release=false){if(!guestLease||!multiplayer?.connected)return;multiplayer.send({type:'station',token:guestLease.token,round:guestLease.round,patch:stationPatch(countertops,guestLease.type,guestLease.key),held:countertops.held,onboarding:stationCloseups.onboarding,release})}
function correctRemotePosition(){remotePlayer.correction={serial:++correctionSerial,x:remotePlayer.x,z:remotePlayer.z}}
function placeRemotePlayer(){
 const candidates=[];for(let row=0;row<GRID.rows;row++)for(let column=0;column<GRID.columns;column++)candidates.push(centerOf(column,row));
 const at=findPlayerSpawn(remotePlayer,player,free,candidates);if(at){remotePlayer.x=at.x;remotePlayer.z=at.z;correctRemotePosition()}
}
function acceptRemotePose(p){
 if(onboardingPaused()){remotePlayer.moving=false;correctRemotePosition();return false}
 if(!validPose(p))return false;
 const now=performance.now(),dt=remotePoseAt?Math.min(1,(now-remotePoseAt)/1000):1;
 const distance=Math.hypot(p.x-remotePlayer.x,p.z-remotePlayer.z);
 if(distance<12*dt+.6)Object.assign(remotePlayer,moveCharacter(remotePlayer,p.x-remotePlayer.x,p.z-remotePlayer.z,free,[player,...staffCollisionPositions(countertops,layout,round.phase==='playing')]));
 if(Math.hypot(p.x-remotePlayer.x,p.z-remotePlayer.z)>.005)correctRemotePosition();
 remoteEmotes.sync(p.emote);remotePlayer.emote=remoteEmotes.snapshot;remotePlayer.angle=p.angle;remotePlayer.moving=!!p.moving;remotePlayer.look=cleanLook(p.look);remotePoseAt=now;return true;
}
function acceptRemoteAction(data){
 if(onboardingPaused()||round.phase!=='playing'||remoteLease||!acceptRemotePose(data.pose))return;
 const saved={x:player.x,z:player.z,angle:player.angle,held:countertops.held,trayDrink:countertops.trayDrink};
 let type=null;
 try{
  player.x=remotePlayer.x;player.z=remotePlayer.z;player.angle=remotePlayer.angle;countertops.held=remotePlayer.held;countertops.trayDrink=remotePlayer.trayDrink;
  const target=nearCounter();if(!target)return;
  const key=target.kind==='fridge'?'fridge':stationAt(countertops,target.id)?.id;
  if(localStationType&&stationCloseups.machineId===key){multiplayer.send({type:'notice',text:'Your friend is using this station'});return}
  countertops.held=remotePlayer.held;countertops.trayDrink=remotePlayer.trayDrink;type=useStation(countertops,target,saved.held);remotePlayer.held=countertops.held;remotePlayer.trayDrink=countertops.trayDrink;
  if(type){
   remoteLease=makeLease(type,round.number,key);
   remoteLease.onboarding=Array.isArray(data.onboarding)&&data.onboarding.includes(type);
   // Station updates replace movement packets, so clear the last walking pose now.
   remotePlayer.moving=false;remotePlayer.emote=null;remoteEmotes.cancel();
  }
 }finally{player.x=saved.x;player.z=saved.z;player.angle=saved.angle;countertops.held=saved.held;countertops.trayDrink=saved.trayDrink;countertops.guestTrayDrink=remotePlayer.trayDrink;refreshCups()}
 multiplayer.send({type:'snapshot',state:sharedSnapshot()});
 if(type)multiplayer.send({type:'open-station',lease:clone(remoteLease)});
}
function acceptRemoteStation(data){
 if(round.phase!=='playing'||!acceptsLease(remoteLease,data,round.number))return;
 if(stationCloseups.onboarding&&!remoteLease.onboarding){if(data.release)remoteLease=null;return}
 if(typeof data.onboarding==='boolean')remoteLease.onboarding=data.onboarding;
 const before=cupVisualKey(countertops);if(!applyStationPatch(countertops,remoteLease.type,data.patch,remoteLease.key))return;
 // These two gestures can put an item in the operator's hands; no other station may do so.
 if(remoteLease.type==='fridge'&&data.held==='milk'&&!remotePlayer.held){const view={held:remotePlayer.held,fridgePlaced:countertops.fridgePlaced};if(takeFridgeMilk(view))remotePlayer.held=view.held}
 if(remoteLease.type==='matcha'&&isDrink(data.held)&&!machineView(countertops,remoteLease.key).matcha)remotePlayer.held=data.held;
 if(data.release)remoteLease=null;
 if(before!==cupVisualKey(countertops))refreshCups();if(data.release)multiplayer.send({type:'snapshot',state:sharedSnapshot()});
}
function ensureNetworkModels(){
 for(const piece of layout){if(furniture.has(piece.id))continue;const model=piece.kind==='bin'?buildBin():piece.kind==='fridge'?buildFridge():piece.kind==='ice-dispenser'?iceDispenserArt({group,box,label,M}):piece.kind==='order-counter'?buildOrderCounter(piece.id):buildCounter();model.traverse(child=>child.userData.pieceId=piece.id);furniture.set(piece.id,model)}
 for(const [id,model] of furniture)if(!layout.some(p=>p.id===id)){model.removeFromParent();furniture.delete(id)}
 for(const [id,model] of stationModels)if(!countertops.stations.some(s=>s.id===id)){model.removeFromParent();stationModels.delete(id)}
 for(const station of countertops.stations){if(stationModels.has(station.id))continue;const model=art.station(station.type??station.id);model.traverse(child=>child.userData.stationId=station.id);stationModels.set(station.id,model)}
 if(upgrades.kitchenExpansion)expandKitchen();
 counterPaint.main.color.set(upgrades.paint==='terracotta'?'#ba765e':'#668571');counterPaint.dark.color.set(upgrades.paint==='terracotta'?'#8c513f':'#466859');
}
let lastWorldShape='',lastCupShape='';
function applyWorld(s){
 if(!s||!s.round||!s.kitchen||!Array.isArray(s.layout)||!s.customers||!s.upgrades)return;
 const changedRound=round.number!==s.round.number||round.phase!==s.round.phase;
 const completedRound=receivedWorld&&round.phase==='playing'&&s.round.phase==='finished';
 if(changedRound&&receivedWorld)cafeAudio.roundCue(s.round.phase==='playing'?'start':'end');
 if(changedRound){if(s.round.phase==='playing')shiftSummary?.close();if(edit.dragging||purchasePlacement)cancelPieceDrag();guestLease=null;stationCloseups.close();clearInput()}
 const retained=guestLease?stationPatch(countertops,guestLease.type,guestLease.key):null,held=countertops.held;
 Object.assign(round,s.round);Object.assign(upgrades,s.upgrades);Object.assign(customers,s.customers);
 layout.splice(0,layout.length,...s.layout);Object.assign(countertops,s.kitchen);countertops.upgrades=upgrades;bindMachineAliases(countertops);countertops.held=s.guest.held;countertops.trayDrink=s.guest.trayDrink??null;
 if(guestLease&&s.lease?.token===guestLease.token){applyStationPatch(countertops,guestLease.type,retained,guestLease.key);countertops.held=held}else if(guestLease?.ending){guestLease=null}
 Object.assign(remotePlayer,s.host);remoteEmotes.sync(s.host.emote);
 const correction=s.guest.correction;
 if(correction&&correction.serial>lastCorrection){lastCorrection=correction.serial;player.x=correction.x;player.z=correction.z;player.vx=player.vz=0;actor.position.set(player.x,.1,player.z)}
 const shape=JSON.stringify([layout,countertops.stations.map(({cups,slots,milk,milkSupply,matchaMilk,...station})=>station),upgrades]);
 if(shape!==lastWorldShape){lastWorldShape=shape;ensureNetworkModels();syncFurniture();rebuildGarden();syncGardenDoor();resize()}
 if(changedRound||!receivedWorld){setArrange(round.phase!=='playing');if(!receivedWorld){player.x=s.guest.x;player.z=s.guest.z;actor.position.set(player.x,.1,player.z)}receivedWorld=true}
 if(lastPurchaseSerial<0)lastPurchaseSerial=s.planning?.purchase?.serial??0;applyPlanning(s.planning);
 const cupShape=cupVisualKey(countertops);
 if(cupShape!==lastCupShape){lastCupShape=cupShape;refreshCups()}
 if(completedRound)showShiftSummary();
}
function updateRemoteCat(dt){
 if(!remoteRig)return;remoteRig.model.visible=!!multiplayer?.connected;
 if(!remoteRig.model.visible){remoteEmotes.cancel();remoteLabel.hidden=true;return}
 const model=remoteRig.model,t=1-Math.exp(-dt*18);model.position.x=THREE.MathUtils.lerp(model.position.x,remotePlayer.x,t);model.position.z=THREE.MathUtils.lerp(model.position.z,remotePlayer.z,t);if(!free(model.position.x,model.position.z)){model.position.x=remotePlayer.x;model.position.z=remotePlayer.z}model.rotation.y+=Math.atan2(Math.sin(remotePlayer.angle-model.rotation.y),Math.cos(remotePlayer.angle-model.rotation.y))*t;
 if(!clearOfPlayer(model.position.x,model.position.z,player)&&clearOfPlayer(remotePlayer.x,remotePlayer.z,player)){model.position.x=remotePlayer.x;model.position.z=remotePlayer.z}
 const look=JSON.stringify(remotePlayer.look);if(look!==remoteLook){remoteLook=look;applyCatLook(remoteRig,cleanLook(remotePlayer.look))}
 if(!remoteEmotes.update(dt)){const gait=remotePlayer.moving&&!remoteLease?Math.sin(time*14.5):0;remoteRig.body.position.y=Math.abs(gait)*.055;remoteRig.limbs.leftLeg.rotation.x=gait*.55;remoteRig.limbs.rightLeg.rotation.x=-gait*.55;remoteRig.limbs.leftArm.rotation.x=-gait*.46;remoteRig.limbs.rightArm.rotation.x=gait*.46;}remoteRig.update(dt);remoteRig.accessory.update(dt);
 const loadKey=JSON.stringify([remotePlayer.held,remotePlayer.trayDrink]);if(remoteItemKind!==loadKey){if(remoteItem)disposeModel(remoteItem,new Set(Object.values(mats)));remoteItem=null;remoteItemKind=loadKey;if(remotePlayer.held){remoteItem=carriedLoad(remotePlayer.held,remotePlayer.trayDrink);model.add(remoteItem);remoteItem.position.set(0,.70,.40)}}
 const at=new THREE.Vector3(model.position.x,2.15,model.position.z).project(camera);remoteLabel.hidden=at.z< -1||at.z>1||Math.abs(at.x)>1||Math.abs(at.y)>1;remoteLabel.style.left=((at.x+1)*viewport.width/2)+'px';remoteLabel.style.top=((1-at.y)*innerHeight/2)+'px';
}
function initialiseMultiplayer(){
 remoteRig=createCatBarista();remoteEmotes=createEmotes(remoteRig);remoteRig.model.position.set(remotePlayer.x,.1,remotePlayer.z);remoteRig.model.visible=false;scene.add(remoteRig.model);
 remoteLabel=document.createElement('div');remoteLabel.className='mp-player-label';remoteLabel.textContent='Friend';remoteLabel.hidden=true;document.body.append(remoteLabel);
 multiplayer=createMultiplayer({enabled:MULTIPLAYER_ENABLED,clearInput,focus:()=>canvas.focus(),snapshot:sharedSnapshot,
  preparing(role){if(!gameStarted){gameStarted=true;window.maoOpening.dismiss()}lastPlanningRevision=-1;lastPurchaseSerial=-1;receivedWorld=false;document.body.classList.toggle('multiplayer-guest',role==='guest');if(role==='guest'){clearInput();setArrange(true)}},
  connected(role){if(role==='host'){remotePoseAt=0;remotePlayer.held=null;remotePlayer.trayDrink=null;remoteLease=null;remotePlayer.x=.65;remotePlayer.z=2.53;placeRemotePlayer();}else if(!guestCustomised){catCustomisation.open({firstLaunch:true,doneLabel:'Join café'})}},
  disconnected(role){pauseMenu?.setRemote(false);planning.vote=null;refreshPlanning();if(role==='host'){recoverHeldItem(countertops,remotePlayer,recoveredItems);remoteLease=null}else{guestLease=null;stationCloseups.close();clearInput()}},
  message(data){
   if(data.type==='pause'){pauseMenu?.setRemote(data.paused);return}
   if(pauseMenu?.active&&['pose','action','planning'].includes(data.type))return;
   if(multiplayer.role==='host'){if(data.type==='swap-tray'&&round.phase==='playing'&&!remoteLease&&!onboardingPaused()){if(swapTrayDrinks(remotePlayer,upgrades))countertops.guestTrayDrink=remotePlayer.trayDrink;multiplayer.send({type:'snapshot',state:sharedSnapshot()});return}if(data.type==='pose'&&!remoteLease)acceptRemotePose(data.pose);if(data.type==='action')acceptRemoteAction(data);if(data.type==='station')acceptRemoteStation(data);if(data.type==='planning'){const result=planningCommand(data,'guest');if(result?.ok===false)multiplayer.send({type:'notice',text:result.message})}return}
   if(data.type==='snapshot')applyWorld(data.state);
   if(data.type==='open-station'&&data.lease?.round===round.number&&round.phase==='playing'&&['coffee','sink','matcha','milk','fridge'].includes(data.lease.type)){guestLease=data.lease;localStationType=data.lease.type;stationCloseups.open(data.lease.type,data.lease.key)}
   if(data.type==='notice')multiplayer.notice(data.text);
  }
 });
 document.body.classList.toggle('multiplayer-guest',multiplayer.role==='guest');
 let networkLast=performance.now(),stationLast=0;
 const networkTimer=setInterval(()=>{const now=performance.now(),dt=Math.min(5,(now-networkLast)/1000);networkLast=now;if(!multiplayer.connected)return;if(multiplayer.role==='host'){tickWorld(dt);multiplayer.send({type:'snapshot',state:sharedSnapshot()})}else{if(guestLease&&!guestLease.ending){if(now-stationLast>=100){stationLast=now;sendStationProgress()}}else if(!guestLease)multiplayer.send({type:'pose',pose:localPose()})}},50);
 window.addEventListener('pagehide',()=>clearInterval(networkTimer));
}

function showShiftSummary(){clearInput();if(document.pointerLockElement)document.exitPointerLock();shiftSummary.show(round,customers);liftUnlockTracker()}
// End of shift: the tracker sits above the summary card; once the total is stamped the bar runs to your new best and passed circles pop to a check.
function liftUnlockTracker(){
 const el=unlockTracker.element,card=document.querySelector('dialog.shift-summary[open]');if(!card||!el.showPopover)return;
 if(!card.dataset.trackerHooked){card.dataset.trackerHooked='1';card.addEventListener('close',dropUnlockTracker)}
 const from=Math.min(round.trackerSeen??0,bestShiftProfit(round)),to=bestShiftProfit(round);
 // auds (Dec 12): only show the tracker on the summary when this shift reached a new target.
 if(trackerFill(to)<=trackerFill(from)&&!(from<TRACKER_STOPS[0].at&&to>=TRACKER_STOPS[0].at)){round.trackerSeen=to;return}
 el.hidden=false;unlockTracker.show(from);const place=()=>{const top=card.getBoundingClientRect().top;el.style.setProperty('--over-card-top',Math.max(12,top-64)+'px')};place();
 try{if(!el.matches(':popover-open'))el.showPopover()}catch{}
 requestAnimationFrame?.(place);
 if(globalThis.matchMedia?.('(prefers-reduced-motion:reduce)').matches||to<=from){unlockTracker.show(to);round.trackerSeen=to;return}
 trackerAnimating=true;trackerPending={from,to};
}
let trackerPending=null;
function runUnlockTracker(){if(!trackerPending)return;const {from,to}=trackerPending;trackerPending=null;unlockTracker.animate(from,to,{onDone:()=>{trackerAnimating=false;round.trackerSeen=to}})}
function dropUnlockTracker(){const el=unlockTracker.element;unlockTracker.stop();if(trackerPending){round.trackerSeen=trackerPending.to;trackerPending=null}trackerAnimating=false;round.trackerSeen=Math.max(round.trackerSeen??0,bestShiftProfit(round));try{if(el.matches(':popover-open'))el.hidePopover()}catch{}unlockTracker.show(bestShiftProfit(round))}
// Unlocks are celebrated, placed, and only then followed by the Upgrades screen.
shiftSummary=createShiftSummary({onOK:()=>{const next=()=>{if(!matchaUnlock?.show(round))openUpgradeShop()};if(!visitExterminator(next))next()},onTally:(step,kind)=>{if(kind==='stamp')setTimeout(runUnlockTracker,350);else cafeAudio.tallyPop(step,kind)},onStamp:(profit,hitIn)=>cafeAudio.stampHit(profit,hitIn),onGoal:()=>cafeAudio.goalDone(),createCelebration:options=>createHiringCelebration({...options,getSpecies:()=>'cat',portrait:person=>catPortrait(person.look,'cat')}),getPlayer:()=>({name:'You',look:catCustomisation.look})});
matchaUnlock=createMatchaUnlock({ownsMachine:id=>!!countertops.machineUnlocks?.[id]||layout.some(p=>p.kind===id)||countertops.stations.some(m=>(m.type??m.id)===id),portrait:id=>upgradePortrait({id}),openBook:(newRecipes,onDone)=>recipeBook.open({newRecipes,onDone}),onCelebrate:()=>{clearInput();if(document.pointerLockElement)document.exitPointerLock();cafeAudio.purchase()},
 onDone:()=>afterUnlock({pendingItems:multiplayer?.role==='guest'?0:inventoryItems(layout,countertops).length,startPlacing:()=>{placementReturn.start();setArrange(true);updateInventory()},openUpgrades:openUpgradeShop})});
phone=createPhone({savedState:savedGame?.phone,getState:()=>({round,money:customers.money,members:staffMembers(countertops),candidates:recruitCandidates(countertops,round),hiredThisShift:countertops.staff?.hiredRound===countertops.staff?.shortlistRound,recruitmentDone:countertops.staff?.hiredRound===countertops.staff?.shortlistRound||countertops.staff?.selectionRound===countertops.staff?.shortlistRound,stations:[...staffStations(countertops),...staffStations(countertops,'server'),...staffStations(countertops,'washer')],busy:!gameStarted||!!shiftSummary?.active||!!matchaUnlock?.active||placementReturn.pending||!!saveMenu?.active||(multiplayer?.role==='guest'&&!multiplayer.connected)||!!shop?.active||!!catCustomisation?.active||!!multiplayer?.active||!!pauseMenu?.active||stationCloseups.active}),portrait:person=>catPortrait(staffLook(person),staffSpecies(person)),onPause:()=>{clearInput();if(document.pointerLockElement)document.exitPointerLock()},onRing:()=>cafeAudio.phoneRing(),onStopRing:()=>cafeAudio.stopPhoneRing(),onSpeak:i=>cafeAudio.cloverSpeak(i),onStopSpeaking:()=>cafeAudio.stopCloverSpeech(),onJob:(id,machineId)=>planningCommand({command:'assign-barista',id,machineId}),onStartShift:()=>beginRound(true),onSkip:()=>planningCommand({command:'skip-recruitment'}),createProfilePose:options=>createStaffPose({...options,getLook:staffLook,portrait:person=>catPortrait(staffLook(person),staffSpecies(person))}),createCelebration:options=>createHiringCelebration({...options,getLook:staffLook,portrait:person=>catPortrait(staffLook(person),staffSpecies(person)),profile:false}),onHire:(candidateId,machineId)=>planningCommand({command:'hire-barista',candidateId,machineId}),onRemove:id=>planningCommand({command:'remove-staff',id}),onSitOut:(id,sittingOut)=>planningCommand({command:'sit-out-staff',id,sittingOut}),onDone:()=>planningCommand({command:'confirm-staff'}),paw:(()=>{let key='',src='';return()=>{const look=catCustomisation?.look??{},k=JSON.stringify(look);if(k!==key){key=k;src=renderPlayerPaw(look)}return src}})()});

touchControls=createTouchControls({onAction:performAction,onDash:performDash});
refreshCups();syncStations();
pauseMenu=createPauseMenu({
 canOpen:()=>gameStarted&&!cafeNaming.active&&!saveMenu?.active&&$('loading').hidden&&!catCustomisation.active&&!shop?.active&&!stationCloseups?.active&&!phone?.active,
 onPause:()=>{showGoalOverPause();stationCloseups.close();if(edit.dragging)cancelPieceDrag();clearInput();cafeAudio.stopPhoneRing();syncShiftMusic(true)},
 getMode:()=>round.phase==='playing'?'playing':'setup',
 isMuted:()=>cafeAudio.muted,
 onToggleAudio:()=>cafeAudio.toggleSound(),
 getVolume:kind=>kind==='music'?cafeAudio.musicVolume:cafeAudio.sfxVolume,
 setVolume:(kind,value)=>cafeAudio.setVolume(kind,value),
 previewSfx:()=>cafeAudio.kitchenPlace(),
 multiplayer:MULTIPLAYER_ENABLED,
 onMultiplayer:()=>multiplayer.open(),
 hasUnsavedProgress,
 onExit:()=>{changingGame=true;sessionStorage.removeItem('purr-game-launch');keepMusicPlaying();location.assign(location.pathname)},
 canSave:()=>round.phase!=='playing'&&canSaveGame(),
 onSave:()=>openSavedGames(),
 canRestart:()=>round.phase==='playing'&&multiplayer?.role!=='guest',
 onRestart:()=>{if(multiplayer?.role==='guest'||!restartRound(round,customers,countertops))return false;remoteLease=null;guestLease=null;remotePlayer.held=null;remotePlayer.trayDrink=null;recoveredItems.length=0;Object.assign(customers,initialCustomers(countertops,round.number),{money:round.startingMoney});displayedMoney=customers.money;$('moneyAmount').textContent=cash(customers.money);setArrange(true);clearInput();refreshCups();timeOfDay.set(restingDaylight(round.phase,completedShifts(round)));updateRoundUI();return true},
 onResume:()=>{clearInput();last=performance.now()},
 onChange:paused=>{if(multiplayer?.connected)multiplayer.send({type:'pause',paused})},
 onRecipes:()=>recipeBook.open(),
 covered:()=>!!recipeBook?.active
});
// Recipe book (auds, Dec 2026): every drink with its steps. Between shifts it opens straight away;
// during a shift it opens over the pause menu so the clock stops, and closing it goes back to the shift.
recipeBook=createRecipeBook({
 getKitchen:()=>countertops,
 getMoney:()=>customers.money,
 canUpgrade:()=>round.phase!=='playing'&&!multiplayer?.connected,
 onUpgrade:kind=>{if(round.phase==='playing')return{ok:false};const result=upgradeRecipe(countertops,customers,kind);if(result.ok){displayedMoney=customers.money;$('moneyAmount').textContent='$'+customers.money;cafeAudio.purchase()}return result},
 drinkPicture:kind=>orderDrinkPortrait(THREE,k=>art.cup(false,true,k),kind,320),
 stationPicture:step=>{const machine=countertops.stations.find(m=>m.type===step);const id=step==='cups'?'cups':step==='milk'?'fridge':step==='ice'?'ice-dispenser':step==='matcha'?(machine?.level>1?'matcha-auto':'matcha'):'coffee'+Math.max(0,(machine?.level??2)-1);return upgradePortrait({id})},
 drinkName,isHot:isHotDrink,THREE,steam:{createSteam,animateSteam},
 onOpen:()=>{clearInput();if(document.pointerLockElement)document.exitPointerLock()},
 onClose:()=>{clearInput();last=performance.now()}
});
function openRecipeBook(){
 if(!gameStarted||recipeBook.active||cafeNaming.active||saveMenu?.active||catCustomisation?.active||shop?.active||phone?.active||shiftSummary?.active||matchaUnlock?.active)return;
 if(round.phase==='playing'){if(pauseMenu.active)return recipeBook.open();pauseMenu.open();if(pauseMenu.active)recipeBook.open({onDone:()=>pauseMenu.resume()});return}
 recipeBook.open();
}
$('openRecipes').onclick=openRecipeBook;
// The shift counter stays above the pause blur so players can hover its Salaries / Target bars.
const goalHome=$('roundGoal').nextSibling;
function showGoalOverPause(){const menu=document.querySelector('dialog.pause-settings');if(menu&&round.phase==='playing')menu.append($('roundGoal'))}
document.querySelector('dialog.pause-settings')?.addEventListener('close',()=>{if($('roundGoal').parentElement!==document.body)document.body.insertBefore($('roundGoal'),goalHome)});
$('openSettings').onclick=()=>pauseMenu.open();
// Screen-reader text and lesson keycaps follow the player's key bindings (dist/controls.js).
{const world=$('world'),label=world?.getAttribute('aria-label')??'';const syncKeyText=()=>{world?.setAttribute('aria-label',keyText(label));lessonLast.keys=''};syncKeyText();onKeysChange(syncKeyText)}
initialiseMultiplayer();
function gameSnapshot(){
 const kitchen=clone(countertops);delete kitchen.upgrades;
 return{round:clone(round),upgrades:clone(upgrades),layout:clone(layout),kitchen,customers:clone(customers),player:{x:player.x,z:player.z,angle:player.angle},camera:{...firstPerson},look:catCustomisation.look,...(cafeName?{cafeName}:{}),doneRound:planning.doneRound,phone:phone.snapshot,learned:guidanceSnapshot()};
}
// What a save keeps, minus where the cat stands and looks: walking around isn't progress.
let savedProgress=null;
function progressKey(game=gameSnapshot()){const{player:_p,camera:_c,...rest}=game;return JSON.stringify(rest)}
function hasUnsavedProgress(){return round.phase==='playing'||savedProgress===null||progressKey()!==savedProgress}
function canSaveGame(){return gameStarted&&round.phase!=='playing'&&!changingGame&&!multiplayer?.connected&&multiplayer?.role!=='guest'&&!catCustomisation?.active}
function openSavedGames(){
 if(!gameStarted||round.phase==='playing'||catCustomisation?.active||phone?.active||shop?.active||multiplayer?.active)return;
 if(multiplayer?.connected||multiplayer?.role==='guest'){editMessage('Saved games are available in solo play. Leave the co-op room first.');return}
 pauseMenu?.resume();saveMenu.open();
}
saveMenu=createSaveMenu({store:saveStore,getGame:gameSnapshot,canSave:canSaveGame,canLoad:()=>!gameStarted||canSaveGame(),
 onOpen:()=>{stationCloseups.close();if(edit.dragging)cancelPieceDrag();clearInput();cafeAudio.stopPhoneRing()},
 onClose:()=>{clearInput();last=performance.now()},
 onSaved:game=>{savedProgress=progressKey(game)},
 onLaunch:(type,slot)=>{
  if(gameStarted&&!canSaveGame())throw Error('Load your game during kitchen preparation, between shifts.');
  if(type==='load')saveStore.load(slot);
  queueGameLaunch(sessionStorage,type,slot);changingGame=true;keepMusicPlaying();location.reload();
 }
});
window.maoOpening.onPlay=()=>{
 clearInput();
 // A new café keeps the title music through naming and the cat customiser; it fades once the player arrives.
 if(savedGame||multiplayer.invited)cafeAudio.setTitleScreen(false);
 if(multiplayer.invited){gameStarted=true;multiplayer.initialise();return}
 gameStarted=true;
 if(savedGame){deliverFridgeWithoutCall();restoreGuidance(savedGame.learned);ensureNetworkModels();syncFurniture();syncStations();refreshCups();setArrange(round.phase!=='playing');displayedMoney=customers.money;$('moneyAmount').textContent=cash(customers.money);updateRoundUI();renderScene();savedProgress=progressKey();if(round.phase!=='playing')setTimeout(()=>visitExterminator(),900)}
 else cafeNaming.open(cafeName).then(name=>{cafeName=name;clearInput();catCustomisation.open({firstLaunch:true})});
};

window.maoOpening.resume=!!launchRequest;
window.maoOpening.hasSaves=()=>saveStore.list().some(slot=>!!slot.entry);
window.maoOpening.onSaved=()=>saveMenu.open({initial:true});
window.maoOpening.onMultiplayer=()=>{multiplayer.open()};
if(!MULTIPLAYER_ENABLED)document.getElementById('openingMultiplayer')?.remove();
// Title screen gear: the same paper as the pause menu, with Audio and Controls.
window.maoOpening.onAudio=()=>{
 const settings=document.createElement('dialog');settings.className='pause-settings title-settings';settings.setAttribute('aria-label','Settings');
 settings.innerHTML='<div class="pause-card"><div class="pause-main"><button type="button" class="pause-audio">Audio</button><button type="button" class="pause-keys">Controls</button></div><div class="pause-audio-panel" hidden><button type="button" class="audio-back" aria-label="Back"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M14.7 3.3a1.6 1.6 0 0 1 2.3 2.2L10.6 12l6.4 6.5a1.6 1.6 0 1 1-2.3 2.2l-7.5-7.6a1.6 1.6 0 0 1 0-2.2z"/></svg></button></div><div class="pause-keys-panel" hidden><button type="button" class="audio-back" aria-label="Back"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M14.7 3.3a1.6 1.6 0 0 1 2.3 2.2L10.6 12l6.4 6.5a1.6 1.6 0 1 1-2.3 2.2l-7.5-7.6a1.6 1.6 0 0 1 0-2.2z"/></svg></button></div></div>';
 const main=settings.querySelector('.pause-main'),audioPanel=settings.querySelector('.pause-audio-panel'),keysPanel=settings.querySelector('.pause-keys-panel');
 const sliders=createAudioSliders({getVolume:kind=>kind==='music'?cafeAudio.musicVolume:cafeAudio.sfxVolume,setVolume:(kind,value)=>{cafeAudio.start();cafeAudio.setVolume(kind,value)},preview:()=>cafeAudio.kitchenPlace()});
 const keyBindings=createKeyBindings();audioPanel.prepend(sliders);keysPanel.prepend(keyBindings);
 let panel=null;
 const show=(next,focus)=>{panel=next;main.hidden=!!next;audioPanel.hidden=next!==audioPanel;keysPanel.hidden=next!==keysPanel;keyBindings.stop();settings.setAttribute('aria-label',next===audioPanel?'Audio':next===keysPanel?'Controls':'Settings');focus?.focus()};
 settings.querySelector('.pause-audio').onclick=()=>{show(audioPanel);sliders.inputs[0].focus()};
 settings.querySelector('.pause-keys').onclick=()=>{show(keysPanel);keyBindings.focusFirst()};
 audioPanel.querySelector('.audio-back').onclick=()=>show(null,settings.querySelector('.pause-audio'));
 keysPanel.querySelector('.audio-back').onclick=()=>show(null,settings.querySelector('.pause-keys'));
 settings.addEventListener('keydown',e=>{if(keyBindings.handleKey(e))return;if(e.key==='Escape'&&panel){e.preventDefault();show(null,settings.querySelector(panel===audioPanel?'.pause-audio':'.pause-keys'))}});
 settings.onclose=()=>settings.remove();document.body.append(settings);settings.showModal();settings.querySelector('.pause-audio').focus();
};
function tickWorld(dt){
 if(pauseMenu?.active||phone?.active||onboardingPaused())return;
 if(!gameStarted||saveMenu?.active)return;
 if(multiplayer?.role==='guest'||round.phase!=='playing')return;
 const step=Math.min(dt,round.remaining);
 const coffeeChanged=forMachines(countertops,'coffee',view=>tickCoffee(view,step),remoteLease?.key),milkChanged=forMachines(countertops,'coffee',view=>tickAutoMilk(view,step),remoteLease?.key);if(coffeeChanged||milkChanged)refreshCups();
 if(forMachines(countertops,'sink',view=>tickAutoSink(view,step),remoteLease?.key))refreshCups();
 if(forMachines(countertops,'matcha',view=>tickAutoMatcha(view,step),remoteLease?.key))refreshCups();
 if(tickStaff(countertops,customers,step,[remoteLease?.key,stationCloseups.active?stationCloseups.machineId:null],remotePlayer.held,layout,[player,...(multiplayer?.connected?[remotePlayer]:[])]))refreshCups();
 if(!onboardingPaused()&&tickCustomers(customers,countertops,step,remotePlayer.held,recipeTrainingPaused()))refreshCups();
 if(recoveredItems.length&&countertops.returns.length<3){countertops.returns.push(recoveredItems.shift());refreshCups()}
 if(tickRound(round,dt,customers.money,onboardingPaused()||recipeTrainingPaused(),customers.served)){endStaffShift(countertops,customers);deliverFridgeWithoutCall();cafeAudio.roundCue('end');remoteLease=null;stationCloseups.close();clearInput();remotePlayer.held=null;remotePlayer.trayDrink=null;resetRoundCups(countertops);refreshCups();
  // The shift ends with a clipboard-shaped wipe into the summary, the sunset already settling behind it.
  if(document.pointerLockElement)document.exitPointerLock();clipboardWipe(()=>{timeOfDay.toSunset();showShiftSummary()})}
}
// Rearranging onto an occupied square should never leave a cat inside a counter.
function keepPlayersOutOfFurniture(){
 if(!edit.active)return;
 if(!free(player.x,player.z)){
  const candidates=[];for(let row=0;row<GRID.rows;row++)for(let column=0;column<GRID.columns;column++)candidates.push(centerOf(column,row));
  const at=findPlayerSpawn(player,multiplayer?.connected?remotePlayer:null,free,candidates);
  if(at){player.x=at.x;player.z=at.z;player.vx=player.vz=0;actor.position.set(player.x,.1,player.z);shadow.position.set(player.x,.11,player.z)}
 }
 if(multiplayer?.role==='host'&&multiplayer.connected&&!free(remotePlayer.x,remotePlayer.z))placeRemotePlayer();
}
const frameDue=createFrameGate(60),menuDue=createFrameGate(10);
let trainingPauseActive=false;
function syncTrainingPause(){const paused=onboardingPaused();if(paused&&!trainingPauseActive){clearInput();if(stationCloseups.active&&!stationCloseups.onboarding)stationCloseups.close()}trainingPauseActive=paused}
// Shift music keeps playing at the machines, on calls and in menus; only the pause and save menus stop it.
// The shift summary keeps the jazz going, softer and at normal speed; it hands back to the title track when closed.
function syncShiftMusic(paused){const summary=!!shiftSummary?.active;cafeAudio.shiftMusic(gameStarted&&(round.phase==='playing'||summary),round.remaining,paused||!!pauseMenu?.active||!!saveMenu?.active,summary&&round.phase!=='playing')}
function frame(now){if(pauseMenu?.active||saveMenu?.active){last=now;touchControls.update(false);cafeAudio.update(countertops,customers,false,false,true);requestAnimationFrame(frame);return}
 if(document.hidden){last=now;requestAnimationFrame(frame);return}
 const covered=ready&&!catCustomisation.active&&(!gameStarted||phone?.active||shop?.active||shiftSummary?.active||matchaUnlock?.active||(edit.active&&(multiplayer?.active||!!planning.vote)));
 if(covered){last=now;if(timeOfDay.update())renderScene();syncShiftMusic(false);if(menuDue(now)){touchControls.update(false);cafeAudio.update(countertops,customers,false,false,true);updateRoundUI()}requestAnimationFrame(frame);return}
 if(!frameDue(now)){requestAnimationFrame(frame);return}
 syncTrainingPause();touchControls.update(!onboardingPaused()&&round.phase==='playing'&&!edit.active&&!document.hidden&&!catCustomisation.active&&!stationCloseups.active&&!phone?.active&&!shop?.active&&!planning.vote&&!multiplayer?.active&&!emotes.active);touchControls.setDash(upgrades.dash,dashCooldown);const dt=Math.min(.04,(now-last)/1000);last=now;time+=dt;tickCursorLook(dt);
 if(gameStarted&&!edit.dragging&&!document.hidden&&!catCustomisation.active){keepPlayersOutOfFurniture();if(!onboardingPaused()&&!stationCloseups.active&&!phone?.active&&!shop?.active&&!planning.vote&&!multiplayer?.active&&(multiplayer?.role!=='guest'||multiplayer.connected))updatePlayer(dt)}
 if(multiplayer?.connected){/* Network heartbeat advances the host clock, including during close-ups. */}
 else if(!edit.active&&!document.hidden&&!catCustomisation.active)tickWorld(dt);
 syncShiftMusic(false);cafeAudio.sinkWater(stationCloseups.active&&stationCloseups.type==='sink'&&!document.hidden);cafeAudio.update(countertops,customers,Math.hypot(player.vx,player.vz)>.3,stationCloseups.washing||washingInRange(),edit.active||document.hidden||catCustomisation.active);barista.update(dt);barista.accessory.update(dt);syncCountertops();syncStations();syncSinkOpening();outlineSelectedStation();if(machinePop?.active&&(!edit.active||round.phase==='playing'||shop?.active||phone?.active||catCustomisation.active||stationCloseups.active))machinePop.close();machinePop?.update();exterminator?.update();updateViewMode();updateRemoteCat(dt);machineTimers.update();updateWashBubbles();updateCustomers(dt);updateStaff(dt);staffRangeArt.update(edit.active&&round.phase!=='playing'&&!document.hidden&&!catCustomisation.active&&!stationCloseups.active&&!phone?.active&&!shop?.active&&!drag&&!pauseMenu?.active);animateSteam(scene,time);updateMoney();updateRoundUI();onboardingCompletion.update({kitchen:countertops,roundNumber:round.number,playing:gameStarted&&round.phase==='playing',blocked:document.hidden||edit.active||stationCloseups.active||!!phone?.active||!!shop?.active||catCustomisation.active||!!multiplayer?.active||onboardingPaused()||recipeTrainingPaused(),dt});if(round.phase==='playing')timeOfDay.follow(1-round.remaining/roundDuration(round.number));timeOfDay.update();if(!stationCloseups.active)renderScene();updateKitchenDragHint();updateMilkLessonHint();updateItemStorageControl();if(!ready){ready=true;window.maoOpening.ready()}requestAnimationFrame(frame)}requestAnimationFrame(frame);
// Agent tools can inspect state and arrange furniture; character movement requires keyboard input.
if(document.modelContext?.registerTool){const lifecycle=new AbortController();const register=tool=>{try{Promise.resolve(document.modelContext.registerTool(tool,{signal:lifecycle.signal})).catch(()=>{})}catch{}};register({name:'read_kitchen_state',description:'Read the barista position and current camera angle in the 3D kitchen.',inputSchema:{type:'object',properties:{},additionalProperties:false},annotations:{readOnlyHint:true},execute:()=>({multiplayer:{role:multiplayer?.role,connected:multiplayer?.connected,remote:clone(remotePlayer),station:localStationType,guestLease:guestLease?.type,remoteLease:remoteLease?.type},position:{x:+player.x.toFixed(2),z:+player.z.toFixed(2)},walking:Math.hypot(player.vx,player.vz)>.03,camera:{mode:inFirstPerson()?'first-person':'isometric',yaw:inFirstPerson()?firstPerson.yaw:view.yaw,pitch:inFirstPerson()?firstPerson.pitch:view.pitch,zoom:view.zoom,mouseCaptured:document.pointerLockElement===canvas,mouseLook:mouseLook.active},arranging:edit.active,customerEntry:CUSTOMER_ENTRY,grid:{columns:GRID.columns,rows:GRID.rows},outdoor:{...outdoor},pieces:layout.map(p=>({...p})),countertops:JSON.parse(JSON.stringify(countertops)),customers:{...customers},round:{...round},upgrades:{...upgrades}})});register({name:'set_kitchen_arrange_mode',description:'Enter or leave kitchen arrangement mode. Players can walk while furniture is arranged.',inputSchema:{type:'object',properties:{active:{type:'boolean'}},required:['active'],additionalProperties:false},execute:input=>{if(typeof input?.active!=='boolean')throw Error('Provide a boolean active value.');setArrange(input.active);return{arranging:edit.active}}});
window.addEventListener('pagehide',()=>lifecycle.abort())}
