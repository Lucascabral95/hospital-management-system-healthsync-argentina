const fs = require('fs');
const path = require('path');

const shared = {
  limit: Number(process.env.NG_APP_LIMIT) || 10,
  localStorage: process.env.NG_APP_LOCAL_STORAGE_KEY || 'tokenAccess',
  emailMine: process.env.NG_APP_EMAIL_MINE || 'Lucassimple1995@hotmail.com',
  themeDarkMode: process.env.NG_APP_THEME_DARK_MODE || 'healthsync-dark',
  themeLightMode: process.env.NG_APP_THEME_LIGHT_MODE || 'healthsync',
};

const prod = {
  url_project: process.env.NG_APP_URL_PROJECT || 'https://hospital-management-system-1-0-0.onrender.com/api/v1',
  webSocketUrl: process.env.NG_APP_WEBSOCKET_URL || 'wss://hospital-management-system-1-0-0.onrender.com',
};

const dev = {
  url_project: process.env.NG_APP_URL_PROJECT || 'http://localhost:4000/api/v1',
  webSocketUrl: process.env.NG_APP_WEBSOCKET_URL || 'ws://localhost:4000',
};

const toFileContent = (env) => `export const environment = {
  url_project: '${env.url_project}',
  webSocketUrl: '${env.webSocketUrl}',
  limit: ${env.limit},
  localStorage: '${env.localStorage}',
  emailMine: '${env.emailMine}',
  themeDarkMode: '${env.themeDarkMode}',
  themeLightMode: '${env.themeLightMode}',
};
`;

const environmentsDir = path.join(__dirname, '..', 'src', 'environments');
fs.mkdirSync(environmentsDir, { recursive: true });

const targets = [
  { fileName: 'environment.ts', env: { ...shared, ...prod } },
  { fileName: 'environment.development.ts', env: { ...shared, ...dev } },
];

for (const { fileName, env } of targets) {
  const filePath = path.join(environmentsDir, fileName);
  if (fs.existsSync(filePath)) {
    console.log(`scripts/generate-env.js: ${fileName} already exists locally, leaving it untouched.`);
    continue;
  }
  fs.writeFileSync(filePath, toFileContent(env));
  console.log(`scripts/generate-env.js: generated ${fileName}`);
}
