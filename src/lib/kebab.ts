/** "driverId" becomes "driver-id", as all test ids are written. */
export const kebab = (name: string) => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
