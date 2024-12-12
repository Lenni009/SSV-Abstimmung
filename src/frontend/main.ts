import '@picocss/pico';
import '@/frontend/styles/styles.css';
import App from './App.vue';
import { createApp } from 'vue';

const appElementId = 'app';
const appElement = document.getElementById(appElementId);

if (appElement) {
  const app = createApp(App);

  // css selector where the app should be mounted
  app.mount(appElement);
}
