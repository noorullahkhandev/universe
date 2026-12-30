// import dns from "node:dns";
// dns.setServers(["8.8.8.8", "8.8.4.4"]);




import dns from 'node:dns';

// Use the Google DNS workaround locally only.
// Vercel should use its own runtime DNS configuration.
if (process.env.VERCEL !== '1') {
  dns.setServers(['8.8.8.8', '8.8.4.4']);
}
