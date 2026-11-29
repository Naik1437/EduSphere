import { defineConfig } from '@playwright/test';
export default defineConfig({testDir:'./e2e',timeout:30000,workers:1,reporter:'list',use:{baseURL:'http://localhost:3000',headless:true,launchOptions:{executablePath:process.env.PLAYWRIGHT_BROWSER_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'}}});
