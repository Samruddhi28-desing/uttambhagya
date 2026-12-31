import {Routes} from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home/home').then((m) => m.HomePage),
  },
  {
    path: 'collections',
    loadComponent: () =>
      import('./pages/collections/collections').then((m) => m.CollectionsPage),
  },
  {
    path: 'collections/:slug',
    loadComponent: () =>
      import('./pages/collections/collections').then((m) => m.CollectionsPage),
  },
  {
    path: 'featured',
    loadComponent: () =>
      import('./pages/featured/featured').then((m) => m.FeaturedPage),
  },
  {
    path: 'offers',
    loadComponent: () =>
      import('./pages/offers/offers').then((m) => m.OffersPage),
  },
  {
    path: 'why-us',
    loadComponent: () =>
      import('./pages/why-us/why-us').then((m) => m.WhyUsPage),
  },
  {
    path: 'gallery',
    loadComponent: () =>
      import('./pages/gallery/gallery').then((m) => m.GalleryPage),
  },
  {
    path: 'testimonials',
    loadComponent: () =>
      import('./pages/testimonials/testimonials').then((m) => m.TestimonialsPage),
  },
  {
    path: 'product/:id',
    loadComponent: () =>
      import('./pages/product-detail/product-detail').then((m) => m.ProductDetailPage),
  },
  {
    path: 'about',
    loadComponent: () => import('./pages/about/about').then((m) => m.AboutPage),
  },
  {
    path: 'location',
    loadComponent: () =>
      import('./pages/location/location').then((m) => m.LocationPage),
  },
  {
    path: 'contact',
    loadComponent: () =>
      import('./pages/contact/contact').then((m) => m.ContactPage),
  },
  {
    path: 'owner-rates',
    loadComponent: () =>
      import('./pages/owner-rates/owner-rates').then((m) => m.OwnerRatesPage),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
