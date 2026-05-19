import { createApp } from 'vue';
import { createRouter, createWebHistory } from 'vue-router';
import App from './App.vue';
import HomeView from './views/HomeView.vue';
import TemplatesView from './views/TemplatesView.vue';
const routes = [
    { path: '/', component: HomeView },
    { path: '/templates', component: TemplatesView },
];
const router = createRouter({
    history: createWebHistory(),
    routes,
});
createApp(App).use(router).mount('#app');
