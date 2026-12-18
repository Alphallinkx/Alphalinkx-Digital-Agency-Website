import { networkInterfaces } from 'node:os';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);

if (!process.env.DEV_LAN_HOST) {
  const addresses = Object.values(networkInterfaces()).flat();
  const lanAddress = addresses.find(entry =>
    entry.family === 'IPv4' && !entry.internal &&
    /^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(entry.address),
  );
  if (lanAddress) {
    process.env.DEV_LAN_HOST = lanAddress.address;
  }
}

process.env.PORT ??= '3000';

const nextCli = import.meta.resolve('next/dist/bin/next');
process.argv = [process.execPath, fileURLToPath(nextCli), ...args];
await import(nextCli);
