import { defineConfig } from '@playwright/test';
export default defineConfig({testDir:'./e2e',timeout:30000,workers:1,reporter:'list',use:{baseURL:'http://localhost:3000',headless:true,launchOptions:process.env.PLAYWRIGHT_BROWSER_PATH?{executablePath:process.env.PLAYWRIGHT_BROWSER_PATH}:undefined}});
