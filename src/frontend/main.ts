import '@picocss/pico';
import '@/frontend/styles/styles.css';
import App from './App.vue';
import { createApp } from 'vue';
import router from './router';
import Toast from 'vue-toastification';
import 'vue-toastification/dist/index.css';

const app = createApp(App);

app.use(router);
app.use(Toast, {
  position: 'bottom-center',
});
app.mount('#app');
