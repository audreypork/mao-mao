// Cash as players read it: "$1,200", and "−$40" in the red (never "$-40").
export const cash=value=>{const n=Math.round(Number(value)||0);return (n<0?'−$':'$')+Math.abs(n).toLocaleString('en-AU')};
