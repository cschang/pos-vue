import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import ElementPlus from 'element-plus';
import 'element-plus/dist/index.css';
import * as ElementPlusIconsVue from '@element-plus/icons-vue';
import router from './router';
import { useMainStore } from './stores/useStore';

const app = createApp(App);
const pinia = createPinia();

app.use(pinia);
app.use(router);
app.use(ElementPlus);

for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component);
}

// Bootstrap Icons & Bootstrap CSS (CDN 方式，與 React 版相同)
// 在 index.html 中的 <head> 內加入 CDN 連結

// 初始化 store
const store = useMainStore();
store.initialize().then(() => {
  app.mount('#app');
});