import { lazy } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router';
import { Layout } from './components/layout/Layout';
import { policies } from './content/site';
import Home from './pages/Home';

const Shop = lazy(() => import('./pages/Shop'));
const About = lazy(() => import('./pages/About'));
const Ingredients = lazy(() => import('./pages/Ingredients'));
const Faq = lazy(() => import('./pages/Faq'));
const Contact = lazy(() => import('./pages/Contact'));
const Track = lazy(() => import('./pages/Track'));
const Cart = lazy(() => import('./pages/Cart'));
const Checkout = lazy(() => import('./pages/Checkout'));
const OrderStatus = lazy(() => import('./pages/OrderStatus'));
const Legal = lazy(() => import('./pages/Legal'));
const NotFound = lazy(() => import('./pages/Simple').then((m) => ({ default: m.NotFound })));
const PaymentFailed = lazy(() => import('./pages/Simple').then((m) => ({ default: m.PaymentFailed })));

/** Legacy URLs (/home, /protein-powder) keep working: redirect home, preserving query and hash. */
function ToHome() {
  const { search, hash } = useLocation();
  return <Navigate to={{ pathname: '/', search, hash }} replace />;
}

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/about" element={<About />} />
        <Route path="/our-story" element={<Navigate to="/about#our-story" replace />} />
        <Route path="/ingredients" element={<Ingredients />} />
        <Route path="/nutrition" element={<Navigate to="/ingredients#nutrition" replace />} />
        <Route path="/faq" element={<Faq />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/track" element={<Track />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/order/:token" element={<OrderStatus />} />
        <Route path="/payment-failed" element={<PaymentFailed />} />
        <Route path={policies.shipping} element={<Legal doc="shipping" />} />
        <Route path={policies.refund} element={<Legal doc="refund" />} />
        <Route path={policies.privacy} element={<Legal doc="privacy" />} />
        <Route path={policies.terms} element={<Legal doc="terms" />} />
        <Route path="/home" element={<ToHome />} />
        <Route path="/protein-powder" element={<ToHome />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route element={<Layout chrome={false} />}>
        <Route path="/checkout" element={<Checkout />} />
      </Route>
    </Routes>
  );
}
