// A classic double telephone ring: sustained dual tones with a rapid bell-like trill.
export function phoneRingtoneSamples(sampleRate){
 const samples=new Float32Array(Math.ceil(sampleRate*1.1));
 for(let i=0;i<samples.length;i++){
  const t=i/sampleRate,burst=t<.42?t:t>=.62&&t<1.04?t-.62:-1;
  if(burst<0)continue;
  const envelope=Math.min(1,burst/.008,(.42-burst)/.025);
  const trill=.72+.28*Math.cos(2*Math.PI*20*t);
  const bell=.36*Math.sin(2*Math.PI*440*t)+.36*Math.sin(2*Math.PI*480*t)+.10*Math.sin(2*Math.PI*880*t)+.10*Math.sin(2*Math.PI*960*t);
  samples[i]=bell*trill*envelope;
 }
 return samples;
}
