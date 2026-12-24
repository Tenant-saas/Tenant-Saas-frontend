import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { products } from '../../mock-data/index.js';
import { useToast } from '../../hooks/useToast.jsx';
import Button from '../Button.jsx';
import DashboardCard from '../DashboardCard.jsx';
import Icon from '../Icon.jsx';
import Input from '../Input.jsx';

export default function PosView({ screen }) {
  const navigate = useNavigate();
  const { push } = useToast();
  const [cart, setCart] = useState([{ ...products[0], qty: 1 }]);
  const [cash, setCash] = useState('1000');
  const base = `/${screen.panel}/point-of-sale`;
  const total = useMemo(() => cart.reduce((sum, item) => sum + item.price * item.qty, 0), [cart]);

  function addProduct(product) {
    setCart((current) => {
      const existing = current.find((item) => item.id === product.id);
      if (existing) return current.map((item) => (item.id === product.id ? { ...item, qty: item.qty + 1 } : item));
      return [...current, { ...product, qty: 1 }];
    });
    push(`${product.name} added to cart`);
  }

  if (screen.screen.toLowerCase() === 'product search') {
    return (
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {products.map((product) => (
          <button
            key={product.id}
            type="button"
            onClick={() => {
              addProduct(product);
              navigate(`${base}/cart`);
            }}
            className="rounded-2xl border border-line bg-white p-5 text-left hover:border-brand"
          >
            <div className="mb-6 flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
              <Icon name="package" className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-semibold text-ink">{product.name}</h3>
            <p className="mt-1 text-sm text-muted">SKU • {product.sku}</p>
            <p className="mt-6 font-semibold text-brand">SAR {product.price} +</p>
          </button>
        ))}
      </div>
    );
  }

  if (screen.screen.toLowerCase() === 'cart') {
    return (
      <DashboardCard title="Cart">
        <div className="space-y-3">
          {cart.map((item) => (
            <div key={item.id} className="flex items-center justify-between border-b border-line py-3 text-sm">
              <div>
                <p className="font-medium text-ink">{item.name}</p>
                <p className="text-muted">{item.sku}</p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-white text-base font-semibold text-ink hover:bg-canvas"
                  onClick={() => setCart((current) => current.map((row) => (row.id === item.id ? { ...row, qty: Math.max(1, row.qty - 1) } : row)))}
                >
                  −
                </button>
                <span className="min-w-4 text-center font-semibold text-ink">{item.qty}</span>
                <button
                  type="button"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-white text-base font-semibold text-ink hover:bg-canvas"
                  onClick={() => setCart((current) => current.map((row) => (row.id === item.id ? { ...row, qty: row.qty + 1 } : row)))}
                >
                  +
                </button>
                <span className="w-24 text-right">SAR {item.price * item.qty}</span>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 flex items-center justify-between">
          <p className="font-semibold">Total SAR {total}</p>
          <Button onClick={() => navigate(`${base}/payment`)}>Checkout →</Button>
        </div>
      </DashboardCard>
    );
  }

  if (screen.screen.toLowerCase() === 'payment') {
    return (
      <DashboardCard title="Payment">
        <p className="mb-4 text-sm text-muted">Amount due: SAR {total}</p>
        <Input label="Cash tendered" value={cash} onChange={(event) => setCash(event.target.value)} />
        <div className="mt-4">
          <Button
            onClick={() => {
              push('Payment recorded in demo state');
              navigate(`${base}/receipt`);
            }}
          >
            Take payment →
          </Button>
        </div>
      </DashboardCard>
    );
  }

  if (screen.screen.toLowerCase().includes('register')) {
    return (
      <DashboardCard title={screen.screen}>
        <div className="grid gap-4 md:grid-cols-2">
          <Input label="Register" defaultValue="Register 01" />
          <Input label="Opening float" defaultValue="SAR 500" />
        </div>
        <div className="mt-4">
          <Button onClick={() => navigate(`${base}/product-search`)}>Start shift →</Button>
        </div>
      </DashboardCard>
    );
  }

  return (
    <DashboardCard title={screen.screen}>
      <p className="text-sm text-muted">Continue the cashier workflow from product search.</p>
      <Link to={`${base}/product-search`} className="mt-4 inline-flex text-sm font-semibold text-brand">
        Open product search →
      </Link>
    </DashboardCard>
  );
}
