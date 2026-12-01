export const staffRole=person=>['server','washer'].includes(person?.role)?person.role:'barista';
export const staffRoleName=person=>({barista:'Barista',server:'Server',washer:'Washer'})[staffRole(person)];
export const staffRoleDescription=person=>({barista:'Prepares hot drinks at a machine',server:'Collects drinks, finishes iced orders and serves customers',washer:'Empties used cups, washes and restocks the cup tray'})[staffRole(person)];
export const staffSpecies=person=>staffRole(person)==='barista'?'dog':'cat';
