import { defineConfig } from 'vite';
import { resolve } from 'path';

const pagina = (ruta: string) => resolve(__dirname, `src/pages/${ruta}`);

export default defineConfig({
    build: {
        rollupOptions: {
            input: {
                index:           resolve(__dirname, 'index.html'),
                login:           pagina('auth/login/login.html'),
                register:        pagina('auth/register/register.html'),
                storeHome:       pagina('store/home/home.html'),
                productDetail:   pagina('store/productDetail/productDetail.html'),
                cart:            pagina('store/cart/cart.html'),
                clientOrders:    pagina('client/orders/orders.html'),
                adminHome:       pagina('admin/adminHome/adminHome.html'),
                adminCategories: pagina('admin/categories/categories.html'),
                adminProducts:   pagina('admin/products/products.html'),
                adminOrders:     pagina('admin/orders/orders.html'),
            },
        },
    },
});
