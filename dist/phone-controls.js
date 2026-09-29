// Phone-specific controls: a small window or a touch-enabled laptop is not a phone.
export function isPhoneBrowser(nav){
 const ua=nav.userAgent??'';
 if(/iPad|Tablet|Android(?!.*Mobile)/i.test(ua))return false;
 return nav.userAgentData?.mobile===true||/iPhone|iPod|Android.*Mobile|Windows Phone/i.test(ua);
}
