const learned=new Set();
export function needsGuidance(kind){try{return !learned.has(kind)&&localStorage.getItem('purr-learned-'+kind)!=='1'}catch{return !learned.has(kind)}}
export function finishGuidance(kind){learned.add(kind);try{localStorage.setItem('purr-learned-'+kind,'1')}catch{}}
